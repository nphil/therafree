"""Runtime state of one gun: link, latest status, usage accounting and listeners.

Push-based (no polling): the link calls in on every status reply, four times a second while the motor
runs. Entity listeners are called only when something an entity shows has changed; live RPM and force
are never entity states, they go to the WebSocket subscription only. Also the one place that sends
control commands (``async_set_rpm``).
"""

from __future__ import annotations

from datetime import datetime, timedelta
import logging
from typing import Any

from bleak.exc import BleakError

from homeassistant.components import bluetooth
from homeassistant.components.bluetooth import MONOTONIC_TIME, BluetoothCallbackMatcher, BluetoothServiceInfoBleak
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.event import async_call_later, async_track_time_change, async_track_time_interval
from homeassistant.util import dt as dt_util

from . import protocol, shutdown
from .const import (
    CONF_CHARGE_THRESHOLD,
    CONF_LOCAL_NAME,
    DEFAULT_CHARGE_THRESHOLD,
    DOMAIN,
    MANUFACTURER,
    force_full_scale_for,
    model_for,
    title_for,
)
from .link import QUIET_AFTER_SAFETY, SHUTDOWN_TIMEOUT, NotConnected, ReplyTimeout, TheraLink
from .pressure import ForceSmoother
from .usage import UsageTracker

_LOGGER = logging.getLogger(__name__)

SWITCHED_ON_WINDOW = 60.0  # an advertisement this recent means the gun is on
LAST_SEEN_STEP = 60.0  # publish "last seen" at most this often
SIGNAL_STEP = 5  # publish signal changes of at least this many dBm
# Home Assistant calls an advertisement callback only when the advertisement's content changes. The gun's never
# does, so a gun switched back on while Home Assistant still remembers its last advertisement produces no callback
# at all. Its history is updated for every advertisement, so it is looked at this often instead.
ADV_CHECK = 2.0
ADV_FRESH = 10.0  # an advertisement from the history this recent means the gun is advertising now

type TheraConfigEntry = ConfigEntry[TheraCoordinator]


class TheraCoordinator:
    """State and wiring for one config entry."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.address: str = entry.unique_id or entry.data["address"]
        self.local_name: str | None = entry.data.get(CONF_LOCAL_NAME)
        self.link = TheraLink(
            hass,
            self.address,
            entry.title,
            spawn=lambda coro, name: entry.async_create_background_task(hass, coro, name),
            is_latched=lambda: shutdown.in_progress(hass),
            on_status=self._on_status,
            on_version=self._on_version,
            on_link=self._on_link,
        )
        self.usage = UsageTracker()
        self.force = ForceSmoother()
        self.status: protocol.Status | None = None
        self.connected = False
        self.battery: int | None = None
        self.charging: bool | None = None
        self.firmware: str | None = None
        self.last_seen: datetime | None = None
        self.rssi: int | None = None
        self.last_rpm: int | None = None  # the speed Motor turns on at: last used this session, or restored
        self._entity_signature: tuple[Any, ...] | None = None
        self._last_adv: float | None = None  # loop.time() of the last advertisement
        self._last_adv_info_time: float | None = None  # ``time`` of the last advertisement handled
        self._off_timer: CALLBACK_TYPE | None = None
        self._listeners: dict[int, CALLBACK_TYPE] = {}
        self._live_listeners: dict[int, CALLBACK_TYPE] = {}
        self._counter = 0
        self._unsubs: list[CALLBACK_TYPE] = []

    # ------------------------------------------------------------------ lifecycle -------
    @callback
    def async_start(self) -> None:
        """Register callbacks; never waits for the radio."""
        self._unsubs.append(
            bluetooth.async_register_callback(
                self.hass,
                self._on_advertisement,
                BluetoothCallbackMatcher(address=self.address, connectable=True),
                bluetooth.BluetoothScanningMode.PASSIVE,
            )
        )
        self._unsubs.append(
            async_track_time_change(self.hass, self._on_midnight, hour=0, minute=0, second=0)
        )
        self._unsubs.append(
            async_track_time_interval(
                self.hass, self._on_adv_check, timedelta(seconds=ADV_CHECK), name="therafree advertisement check"
            )
        )
        if bluetooth.async_address_present(self.hass, self.address, connectable=True):
            info = bluetooth.async_last_service_info(self.hass, self.address, connectable=True)
            if info is not None:
                self._on_advertisement(info, None)

    async def async_shutdown_job(self) -> None:
        """Stage-1 shutdown job: latch first, then release the link (bounded, never raises)."""
        shutdown.begin(self.hass)
        started = self.hass.loop.time()
        try:
            await self.link.async_stop(SHUTDOWN_TIMEOUT)
        except Exception:  # noqa: BLE001
            _LOGGER.warning("Releasing the link to %s failed", self.entry.title, exc_info=True)
        else:
            _LOGGER.info("Released BLE link to %s at shutdown in %.2f s", self.entry.title, self.hass.loop.time() - started)

    async def async_unload(self) -> None:
        """Stop everything this entry started."""
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        if self._off_timer:
            self._off_timer()
            self._off_timer = None
        await self.link.async_stop()

    # ------------------------------------------------------------------ properties ------
    @property
    def title(self) -> str:
        return self.entry.title or title_for(self.local_name)

    @property
    def device_info(self) -> DeviceInfo:
        return DeviceInfo(
            identifiers={(DOMAIN, self.address)},
            connections={(dr.CONNECTION_BLUETOOTH, self.address)},
            manufacturer=MANUFACTURER,
            model=model_for(self.local_name),
            name=self.title,
            sw_version=self.firmware,
        )

    @property
    def switched_on(self) -> bool:
        if self.connected:
            return True
        if self._last_adv is None:
            return False
        return self.hass.loop.time() - self._last_adv <= SWITCHED_ON_WINDOW

    @property
    def running(self) -> bool:
        return self.connected and self.status is not None and self.status.running

    @property
    def speed_level(self) -> int | None:
        return self.status.speed_level if self.running and self.status else None

    @property
    def setpoint_rpm(self) -> int | None:
        return self.status.setpoint_rpm if self.running and self.status else None

    @property
    def start_rpm(self) -> int:
        """The speed the motor starts at when switched on from Home Assistant."""
        return self.last_rpm or protocol.DEFAULT_RPM

    @property
    def force_full_scale(self) -> int:
        """Pounds of force that fill the pressure meter (the Therabody app's scale for this model)."""
        return force_full_scale_for(self.local_name)

    @property
    def charge_threshold(self) -> int:
        return int(self.entry.options.get(CONF_CHARGE_THRESHOLD, DEFAULT_CHARGE_THRESHOLD))

    @property
    def needs_charge(self) -> bool | None:
        return None if self.battery is None else self.battery < self.charge_threshold

    @property
    def used_today_minutes(self) -> int | None:
        if self.usage.day is None:
            return None
        return round(self.usage.today_seconds / 60)

    # ------------------------------------------------------------------ restore --------
    def restore_battery(self, value: int) -> None:
        if self.battery is None:
            self.battery = value
            self._notify()  # Needs charge is derived from it

    def restore_last_rpm(self, value: Any) -> None:
        if self.last_rpm is None and isinstance(value, int) and protocol.MIN_RPM <= value <= protocol.MAX_RPM:
            self.last_rpm = value

    def restore_last_seen(self, value: datetime) -> None:
        if self.last_seen is None:
            self.last_seen = value

    # ------------------------------------------------------------------ listeners ------
    @callback
    def async_add_listener(self, update: CALLBACK_TYPE) -> CALLBACK_TYPE:
        """Entity listener (called after any change)."""
        self._counter += 1
        key = self._counter
        self._listeners[key] = update

        @callback
        def remove() -> None:
            self._listeners.pop(key, None)

        return remove

    @callback
    def async_add_live_listener(self, update: CALLBACK_TYPE) -> CALLBACK_TYPE:
        """WebSocket listener: called on every status reply and link change."""
        self._counter += 1
        key = self._counter
        self._live_listeners[key] = update

        @callback
        def remove() -> None:
            self._live_listeners.pop(key, None)

        return remove

    @callback
    def _notify(self) -> None:
        for update in list(self._listeners.values()):
            update()
        self._notify_live()

    @callback
    def _notify_live(self) -> None:
        for update in list(self._live_listeners.values()):
            update()

    def snapshot(self) -> dict[str, Any]:
        """The live payload of ``therafree/subscribe``."""
        status = self.status if self.connected else None
        return {
            "connected": self.connected,
            "switched_on": self.switched_on,
            "state": status.state_name if status else None,
            "speed_level": status.speed_level if status and status.running else None,
            "setpoint_rpm": status.setpoint_rpm if status else None,
            "live_rpm": status.live_rpm if status else None,
            "force": self.force.value if status and status.running else None,  # smoothed, whole pounds
            "force_raw": status.force if status else None,
            "battery": self.battery,
            "charging": status.charging if status else None,
            "last_seen": self.last_seen.isoformat() if self.last_seen else None,
            # What the card needs to draw the meter and the controls (the same whether or not the gun is connected).
            "force_full_scale": self.force_full_scale,
            "rpm_min": protocol.MIN_RPM,
            "rpm_max": protocol.MAX_RPM,
            "rpm_step": protocol.RPM_STEP,
            "rpm_presets": list(protocol.SPEED_SETPOINTS),
            "last_rpm": self.start_rpm,
        }

    # ------------------------------------------------------------------ inputs ---------
    @callback
    def _on_advertisement(self, info: BluetoothServiceInfoBleak, _change: Any) -> None:
        # Home Assistant replays the last cached advertisement when the callback is registered
        # (start-up, reload). One older than the window says nothing about the gun being on now.
        age = max(MONOTONIC_TIME() - info.time, 0.0)
        if age > SWITCHED_ON_WINDOW:
            return
        self._last_adv_info_time = info.time
        changed = not self.switched_on
        self._last_adv = self.hass.loop.time() - age
        self._arm_off_timer()
        now = dt_util.utcnow() - timedelta(seconds=age)
        if self.last_seen is None or (now - self.last_seen).total_seconds() >= LAST_SEEN_STEP:
            self.last_seen = now
            changed = True
        if self.rssi is None or abs(info.rssi - self.rssi) >= SIGNAL_STEP:
            self.rssi = info.rssi
            changed = True
        if changed:
            self._notify()
        self.link.on_advertisement(info.device)

    @callback
    def _on_adv_check(self, _now: datetime) -> None:
        """Pick up advertisements Home Assistant did not call back for (unchanged content)."""
        info = bluetooth.async_last_service_info(self.hass, self.address, connectable=True)
        if info is None or info.time == self._last_adv_info_time or MONOTONIC_TIME() - info.time > ADV_FRESH:
            return
        self._on_advertisement(info, None)

    @callback
    def _arm_off_timer(self) -> None:
        if self._off_timer:
            self._off_timer()
        self._off_timer = async_call_later(self.hass, SWITCHED_ON_WINDOW + 1, self._on_off_timer)

    @callback
    def _on_off_timer(self, _now: datetime) -> None:
        self._off_timer = None
        if not self.switched_on:
            self._notify()

    @callback
    def _on_link(self, connected: bool, dropped: bool) -> None:
        self.connected = connected
        self._entity_signature = None  # the first reply of a new session always reaches the entities
        now = dt_util.now()
        if connected:
            self.last_seen = dt_util.utcnow()
        else:
            self.usage.end(now)
            self.status = None
            self.force.reset()
            if dropped:
                # The gun hung up: it went to sleep. A later advertisement turns it back on.
                self._last_adv = None
        self._notify()

    @callback
    def _on_status(self, status: protocol.Status) -> None:
        self.status = status
        self.battery = status.battery
        self.charging = status.charging
        # A connected gun often stops advertising, so a reply is the freshest sighting.
        now_utc = dt_util.utcnow()
        if self.last_seen is None or (now_utc - self.last_seen).total_seconds() >= LAST_SEEN_STEP:
            self.last_seen = now_utc
        if status.running and protocol.MIN_RPM <= status.setpoint_rpm <= protocol.MAX_RPM:
            self.last_rpm = status.setpoint_rpm
        if status.running:
            self.force.add(status.force)
        else:
            self.force.reset()
        self.usage.update(status.running, dt_util.now())
        # Replies come four times a second while running; entities hear about it only when what they show changed.
        signature = (
            status.state,
            status.setpoint_rpm,
            status.battery,
            status.charging,
            self.last_seen,
            self.used_today_minutes,
            self.usage.last_session_seconds,
            self.usage.last_used,
        )
        if signature != self._entity_signature:
            self._entity_signature = signature
            self._notify()
        else:
            self._notify_live()

    @callback
    def _on_version(self, version: str) -> None:
        if version == self.firmware:
            return
        self.firmware = version
        registry = dr.async_get(self.hass)
        for device in registry.async_get_devices(
            identifiers={(DOMAIN, self.address)}, config_entry_id=self.entry.entry_id
        ):
            registry.async_update_device(device.id, sw_version=version)

    @callback
    def _on_midnight(self, now: datetime) -> None:
        self.usage.update(self.usage.running, dt_util.as_local(now))
        self._notify()

    async def async_set_rpm(self, rpm: int) -> None:
        """Set the motor speed; ``0`` stops it. Raises ``HomeAssistantError`` when the gun cannot be reached."""
        try:
            await self.link.async_set_rpm(rpm)
        except NotConnected as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="not_connected") from err
        except ReplyTimeout as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="no_reply") from err
        except (BleakError, OSError) as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN, translation_key="send_failed", translation_placeholders={"error": str(err)}
            ) from err
        if rpm:
            self.last_rpm = rpm

    @callback
    def async_release_link(self) -> None:
        """Disconnect now and stay away (service ``release_link``)."""
        self.link.release(QUIET_AFTER_SAFETY)
