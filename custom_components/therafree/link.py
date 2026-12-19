"""The BLE session manager: at most one connection, only while the gun is switched on.

A Theragun advertises only while it is on and goes silent a few minutes after the motor stops, so
nothing here keeps a link open for its own sake. An advertisement while not connected (and not
latched for shutdown, and outside a backoff) starts one session in a background task:

connect (bounded) -> notify on FFE1 -> version once -> status every 0.25 s running / 3 s standby.

Exactly one request is in flight at a time: status polls and control frames take the same lock, so a slow
proxy never builds a queue and a control frame never overlaps a poll.

The session ends when the device drops the link (it went to sleep), on ``release``, on shutdown, after
too many unanswered requests, or by the safety rule: five minutes of continuous standby disconnects
and ignores advertisements for two minutes, so this integration can never keep the gun awake.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable, Coroutine
import contextlib
import logging
import time
from typing import Any

from bleak import BleakClient
from bleak.exc import BleakError
import bleak_retry_connector
from bleak_retry_connector import establish_connection

from homeassistant.components import bluetooth
from homeassistant.core import HomeAssistant

from . import protocol

_LOGGER = logging.getLogger(__name__)

CONNECT_TIMEOUT = 10.0  # one connect (with its retries) may not take longer
STEP_TIMEOUT = 10.0  # start_notify
REPLY_TIMEOUT = 3.0
BACKOFF = (30.0, 60.0, 120.0)  # after failed connects; the last value is the cap
POLL_RUNNING = 0.25  # live rpm and force for the card; the gun answers in about 0.2 s through a proxy
POLL_STANDBY = 3.0  # short: the gun is on for minutes at a time, and a press should show quickly
STANDBY_LIMIT = 300.0  # continuous standby that triggers the safety disconnect
QUIET_AFTER_SAFETY = 120.0  # also the default quiet time of release_link
RECONNECT_GAP = 5.0  # minimum pause after any session, so a flapping gun is not hammered
MAX_MISSED_REPLIES = 3
TEARDOWN_TIMEOUT = 5.0
SHUTDOWN_TIMEOUT = 8.0


class NotConnected(Exception):
    """The session cannot start (no device visible, or the link is stopping)."""


class ReplyTimeout(Exception):
    """The gun did not answer a request in time."""


class TheraLink:
    """One gun's BLE link policy."""

    def __init__(
        self,
        hass: HomeAssistant,
        address: str,
        name: str,
        *,
        spawn: Callable[[Coroutine[Any, Any, None], str], asyncio.Task[None]],
        is_latched: Callable[[], bool],
        on_status: Callable[[protocol.Status], None],
        on_version: Callable[[str], None],
        on_link: Callable[[bool, bool], None],
    ) -> None:
        """``on_link(connected, dropped_by_device)`` fires when a session starts and ends."""
        self.hass = hass
        self.address = address
        self.name = name
        self._spawn = spawn
        self._is_latched = is_latched
        self._on_status = on_status
        self._on_version = on_version
        self._on_link = on_link

        self.connected = False
        self.failures = 0
        self._stopped = False
        self._not_before = 0.0
        self._task: asyncio.Task[None] | None = None
        self._wake = asyncio.Event()  # the session must end
        self._nudge = asyncio.Event()  # the poll loop should not sleep any longer (the session ending, or a control frame done)
        self._io = asyncio.Lock()  # one request in flight
        self._dropped = False
        self._pending: tuple[int, asyncio.Future[protocol.Frame]] | None = None
        self._client: BleakClient | None = None
        self._last_device: Any = None

    # ------------------------------------------------------------------ entry points ----
    @property
    def busy(self) -> bool:
        """A session (connecting or connected) is in progress."""
        return self._task is not None and not self._task.done()

    @property
    def quiet_for(self) -> float:
        """Seconds left before an advertisement may start a session again."""
        return max(self._not_before - time.monotonic(), 0.0)

    def on_advertisement(self, device: Any = None) -> None:
        """An advertisement was heard: start a session if policy allows."""
        if device is not None:
            self._last_device = device
        if self.busy or self._stopped or self._is_latched():
            return
        if time.monotonic() < self._not_before:
            return
        self._wake = asyncio.Event()
        self._nudge = asyncio.Event()
        self._dropped = False
        self._task = self._spawn(self._run(), f"therafree link {self.address}")

    def release(self, quiet: float = QUIET_AFTER_SAFETY) -> None:
        """Disconnect now and stay away for ``quiet`` seconds."""
        self._not_before = max(self._not_before, time.monotonic() + quiet)
        self._end_session()

    def _end_session(self) -> None:
        """Ask the session to end now; a request waiting for its reply (a control frame) fails at once."""
        self._wake.set()
        self._nudge.set()
        pending = self._pending
        if pending is not None and not pending[1].done():
            pending[1].set_exception(NotConnected("the link is closing"))

    async def async_set_rpm(self, rpm: int) -> None:
        """Send a control frame (0 stops the motor) and wait for the gun's acknowledgement.

        Waits its turn behind a status request, never overlaps one, and asks for a status read right after the
        acknowledgement. Raises ``NotConnected`` when there is no live session (or the link is stopping),
        ``ReplyTimeout`` when the gun does not acknowledge, ``BleakError`` when the write fails.
        """
        data = protocol.encode_control(rpm)[4:]
        self._check_usable()
        client = self._client
        async with self._io:
            if client is not self._client:
                raise NotConnected("the link changed while the command waited")
            self._check_usable()
            await self._request(client, protocol.CMD_CONTROL, data)
        self._nudge.set()

    def _check_usable(self) -> None:
        if not self.connected or self._client is None or self._wake.is_set() or self._stopped or self._is_latched():
            raise NotConnected("the gun is not connected")

    async def async_stop(self, timeout: float = SHUTDOWN_TIMEOUT) -> None:
        """Release the link for good (unload or shutdown); bounded, never raises."""
        self._stopped = True
        self._end_session()
        task = self._task
        if task is None or task.done():
            return
        try:
            async with asyncio.timeout(timeout):
                while not task.done():
                    if self._client is None:
                        task.cancel()  # still connecting: cancel instead of waiting for the timeout
                    await asyncio.wait({task}, timeout=0.2)
        except TimeoutError:
            task.cancel()
            _LOGGER.warning("Link to %s did not release within %.0f s", self.name, timeout)
        except Exception:  # noqa: BLE001 - shutdown must never raise
            _LOGGER.warning("Releasing link to %s failed", self.name, exc_info=True)

    # ------------------------------------------------------------------ the session -----
    def _fail(self, err: BaseException) -> None:
        self.failures += 1
        delay = BACKOFF[min(self.failures - 1, len(BACKOFF) - 1)]
        self._not_before = time.monotonic() + delay
        _LOGGER.debug("Connect to %s failed (%s); next try in %.0f s", self.name, repr(err), delay)

    async def _run(self) -> None:
        client: BleakClient | None = None
        announced = False
        try:
            try:
                client = await self._connect()
            except asyncio.CancelledError:
                raise
            except (TimeoutError, BleakError, NotConnected, OSError) as err:
                self._fail(err)
                return
            self._client = client
            if self._stopped or self._is_latched():
                return
            self.failures = 0
            self.connected = True
            announced = True
            self._on_link(True, False)
            await self._poll(client)
        except asyncio.CancelledError:
            raise
        except NotConnected:
            pass  # the session was ended (the gun hung up, release, shutdown) while a request waited for its reply
        except (BleakError, ReplyTimeout, TimeoutError, OSError) as err:
            if not self._dropped:
                self._fail(err)
        except Exception:  # noqa: BLE001 - a session bug must not kill the integration
            _LOGGER.exception("Unexpected error in the link to %s", self.name)
        finally:
            self.connected = False
            self._not_before = max(self._not_before, time.monotonic() + RECONNECT_GAP)
            dropped = self._dropped
            if client is not None:
                await self._teardown(client, skip=dropped)
            self._client = None
            if announced:
                self._on_link(False, dropped)

    async def _connect(self) -> BleakClient:
        device = bluetooth.async_ble_device_from_address(self.hass, self.address, connectable=True)
        device = device or self._last_device
        if device is None:
            raise NotConnected("the gun is not visible to any Bluetooth adapter or proxy")

        def current() -> Any:
            found = bluetooth.async_ble_device_from_address(self.hass, self.address, connectable=True)
            return found or self._last_device or device

        def disconnected(_client: BleakClient) -> None:
            self._dropped = True
            self._end_session()

        async with asyncio.timeout(CONNECT_TIMEOUT):
            client = await establish_connection(
                bleak_retry_connector.BleakClientWithServiceCache,
                device,
                self.name,
                disconnected_callback=disconnected,
                max_attempts=3,
                ble_device_callback=current,
            )
        return client

    async def _poll(self, client: BleakClient) -> None:
        async with self._io:
            async with asyncio.timeout(STEP_TIMEOUT):
                await client.start_notify(protocol.CHAR_NOTIFY, self._on_notify)
            try:
                await self._request(client, protocol.CMD_VERSION)
            except ReplyTimeout:
                _LOGGER.debug("No version reply from %s", self.name)
        standby_since = time.monotonic()
        missed = 0
        while not (self._wake.is_set() or self._stopped or self._is_latched()):
            started = time.monotonic()
            try:
                async with self._io:
                    frame = await self._request(client, protocol.CMD_STATUS)
            except ReplyTimeout:
                missed += 1
                if missed >= MAX_MISSED_REPLIES:
                    raise
                continue
            missed = 0
            status = protocol.parse_status(frame)
            now = time.monotonic()
            if status.running:
                standby_since = now
            elif now - standby_since >= STANDBY_LIMIT:
                _LOGGER.info("%s stayed in standby for %.0f s; releasing the link", self.name, STANDBY_LIMIT)
                self._not_before = now + QUIET_AFTER_SAFETY
                return
            # A period, not a gap: a reply that took 0.2 s leaves 0.05 s of a 0.25 s poll. Never more than one request out.
            period = POLL_RUNNING if status.running else POLL_STANDBY
            with contextlib.suppress(TimeoutError):
                await asyncio.wait_for(self._nudge.wait(), max(period - (time.monotonic() - started), 0.0))
            self._nudge.clear()

    async def _request(self, client: BleakClient, cmd: int, data: bytes = b"") -> protocol.Frame:
        """One request and its reply. The caller holds ``self._io``."""
        future: asyncio.Future[protocol.Frame] = asyncio.get_running_loop().create_future()
        self._pending = (cmd, future)
        try:
            await client.write_gatt_char(protocol.CHAR_WRITE, protocol.encode_request(cmd, data), response=False)
            async with asyncio.timeout(REPLY_TIMEOUT):
                return await future
        except TimeoutError as err:
            raise ReplyTimeout(cmd) from err
        finally:
            self._pending = None

    def _on_notify(self, _char: Any, data: bytearray) -> None:
        try:
            frame = protocol.decode_reply(bytes(data))
        except protocol.FrameError as err:
            _LOGGER.debug("Ignoring bad frame from %s: %s (%s)", self.name, err, bytes(data).hex())
            return
        try:
            if frame.cmd == protocol.CMD_STATUS:
                self._on_status(protocol.parse_status(frame))
            elif frame.cmd == protocol.CMD_VERSION:
                self._on_version(protocol.parse_version(frame))
        except protocol.FrameError as err:
            _LOGGER.debug("Ignoring bad %#x frame from %s: %s", frame.cmd, self.name, err)
            return
        pending = self._pending
        if pending and pending[0] == frame.cmd and not pending[1].done():
            pending[1].set_result(frame)

    async def _teardown(self, client: BleakClient, *, skip: bool) -> None:
        """Disconnect; bounded, shielded, never raises."""

        async def _go() -> None:
            try:
                async with asyncio.timeout(TEARDOWN_TIMEOUT):
                    if not skip:
                        await client.disconnect()
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug("Disconnect from %s: %r", self.name, err)

        await asyncio.shield(asyncio.ensure_future(_go()))
