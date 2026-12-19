"""Fixtures: a scripted fake Theragun behind the real link, coordinator and entities.

Only two things are faked: ``establish_connection`` (returns a ``FakeGun`` client) and the Bluetooth
device lookup. Everything above that is the real code. Timing constants are shrunk, and the
production values are kept in ``PRODUCTION`` for tests that assert them.
"""

from __future__ import annotations

import asyncio
import time
from unittest.mock import patch

from bleak.backends.device import BLEDevice
from bleak.backends.scanner import AdvertisementData
from homeassistant.components.bluetooth import BluetoothServiceInfoBleak
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant.common import MockConfigEntry

from custom_components.therafree import link as link_module
from custom_components.therafree import protocol
from custom_components.therafree.const import CONF_LOCAL_NAME, DOMAIN

ADDRESS = "01:B6:EC:DF:11:AD"
STATUS_RUNNING = bytes.fromhex("bbf510100106c700000000000006d6000000002b")
VERSION = bytes.fromhex("bbc3201000000000021a0100014300090f00001a")

PRODUCTION = {
    name: getattr(link_module, name)
    for name in ("BACKOFF", "STANDBY_LIMIT", "QUIET_AFTER_SAFETY", "CONNECT_TIMEOUT", "POLL_RUNNING", "POLL_STANDBY")
}


def reply(cmd: int, data: bytes) -> bytes:
    return bytes((0xBB, protocol.checksum(cmd, data), cmd, len(data))) + data


def status_frame(state: int = 1, *, setpoint: int = 1750, live: int = 1735, force: int = 0, battery: int = 43, charging: bool = False) -> bytes:
    data = bytearray(16)
    data[0] = state
    data[1:3] = live.to_bytes(2, "big")
    data[3:5] = force.to_bytes(2, "big")
    data[9:11] = setpoint.to_bytes(2, "big")
    data[15] = battery | (0x80 if charging else 0)
    return reply(0x10, bytes(data))


def make_service_info(
    name: str = "Mini+", address: str = ADDRESS, rssi: int = -85, age: float = 0.0
) -> BluetoothServiceInfoBleak:
    device = BLEDevice(address=address, name=name, details={})
    return BluetoothServiceInfoBleak(
        name=name,
        address=address,
        rssi=rssi,
        manufacturer_data={},
        service_data={},
        service_uuids=[protocol.SERVICE_UUID, "0000fee7-0000-1000-8000-00805f9b34fb"],
        source="local",
        device=device,
        advertisement=AdvertisementData(
            local_name=name,
            manufacturer_data={},
            service_data={},
            service_uuids=[protocol.SERVICE_UUID],
            rssi=rssi,
            platform_data=((),),
            tx_power=-127,
        ),
        connectable=True,
        time=time.monotonic() - age,
        tx_power=-127,
    )


ACK = bytes.fromhex("bb020200")


class FakeGun:
    """The client a connect returns: answers 0x10 and 0x20 from a script, and acknowledges 0x02 control frames."""

    def __init__(self) -> None:
        self.state = 1
        self.setpoint = 1750
        self.battery = 43
        self.charging = False
        self.live = 1735
        self.force = 0
        self.vary = False  # live rpm and force change on every status reply
        self.reply_delay = 0.0  # a slow proxy
        self.answer = True
        self.ack = True
        self.controls: list[bytes] = []  # every control frame written, whole
        self.in_flight = 0
        self.max_in_flight = 0
        self.status_writes = 0
        self.handler = None
        self.disconnected_callback = None
        self.disconnects = 0
        self.requests: list[int] = []
        self.timers: list[asyncio.TimerHandle] = []

    def cancel_timers(self) -> None:
        """Drop replies still on their way (a test that ends with a slow reply in flight)."""
        for timer in self.timers:
            timer.cancel()

    async def start_notify(self, _char, handler) -> None:
        self.handler = handler

    async def write_gatt_char(self, _char, data, response=False) -> None:
        cmd = data[2]
        self.requests.append(cmd)
        self.in_flight += 1
        self.max_in_flight = max(self.max_in_flight, self.in_flight)
        if not self.answer:
            return
        if cmd == 0x10:
            self.status_writes += 1
            if self.vary:
                self.live += 1
                self.force = (self.force + 1) % 20
            frame = status_frame(
                self.state, setpoint=self.setpoint, live=self.live, force=self.force, battery=self.battery, charging=self.charging
            )
        elif cmd == 0x20:
            frame = VERSION
        elif cmd == 0x02:
            self.controls.append(bytes(data))
            if not self.ack:
                return
            rpm = (data[8] << 8) | data[9]
            self.state, self.setpoint = (1, rpm) if rpm else (0, 0)
            frame = ACK
        else:
            return
        self.timers.append(asyncio.get_running_loop().call_later(self.reply_delay, self._reply, bytearray(frame)))

    def _reply(self, frame: bytearray) -> None:
        self.in_flight -= 1
        self.handler(None, frame)

    async def disconnect(self) -> None:
        self.disconnects += 1

    def drop(self) -> None:
        """The gun hangs up (it went to sleep)."""
        if self.disconnected_callback:
            self.disconnected_callback(self)


class Connector:
    """Replacement for ``establish_connection``."""

    def __init__(self) -> None:
        self.gun = FakeGun()
        self.calls = 0
        self.error: Exception | None = None
        self.hang = False
        self.clients: list[FakeGun] = []

    async def __call__(self, _cls, _device, _name, disconnected_callback=None, **_kw):
        self.calls += 1
        if self.hang:
            await asyncio.sleep(3600)
        if self.error:
            raise self.error
        client = self.gun
        client.disconnected_callback = disconnected_callback
        self.clients.append(client)
        return client


@pytest.fixture(autouse=True)
def _prevent_real_bluetooth(mock_bluetooth: None) -> None:
    """The manifest depends on bluetooth_adapters; never probe real adapters."""


@pytest.fixture(autouse=True)
def _fast_timing(monkeypatch: pytest.MonkeyPatch) -> None:
    for name, value in {
        "CONNECT_TIMEOUT": 0.3,
        "STEP_TIMEOUT": 0.3,
        "REPLY_TIMEOUT": 0.2,
        "BACKOFF": (0.3, 0.6, 0.9),
        "POLL_RUNNING": 0.02,
        "POLL_STANDBY": 0.02,
        "STANDBY_LIMIT": 0.3,
        "QUIET_AFTER_SAFETY": 0.5,
        "RECONNECT_GAP": 0.0,
        "TEARDOWN_TIMEOUT": 0.3,
    }.items():
        monkeypatch.setattr(link_module, name, value)
    monkeypatch.setattr("custom_components.therafree.coordinator.QUIET_AFTER_SAFETY", 0.5)


@pytest.fixture
def connector():
    c = Connector()
    device = BLEDevice(address=ADDRESS, name="Mini+", details={})
    with (
        patch.object(link_module, "establish_connection", c),
        patch.object(link_module.bluetooth, "async_ble_device_from_address", return_value=device),
    ):
        yield c
    for gun in (c.gun, *c.clients):
        gun.cancel_timers()


@pytest.fixture
def entry(hass: HomeAssistant) -> MockConfigEntry:
    e = MockConfigEntry(
        domain=DOMAIN,
        unique_id=ADDRESS,
        title="Theragun mini",
        data={"address": ADDRESS, CONF_LOCAL_NAME: "Mini+"},
    )
    e.add_to_hass(hass)
    return e


async def setup_entry(hass: HomeAssistant, entry: MockConfigEntry):
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.LOADED
    return entry.runtime_data


async def wait_until(predicate, timeout: float = 3.0) -> None:
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if predicate():
            return
        await asyncio.sleep(0.01)
    raise AssertionError("condition not reached in time")

