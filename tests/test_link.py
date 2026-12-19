"""Link policy against the real coordinator: backoff, standby safety, drops, release, shutdown latch."""

import asyncio
from datetime import timedelta
import time
from unittest.mock import patch

from bleak.exc import BleakError
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant.common import async_fire_time_changed

from custom_components.therafree import shutdown
from custom_components.therafree.const import DOMAIN
from custom_components.therafree.coordinator import ADV_CHECK

from .conftest import ADDRESS, PRODUCTION, make_service_info, setup_entry, wait_until


def advert(coordinator) -> None:
    coordinator._on_advertisement(make_service_info(), None)


def job_names(hass: HomeAssistant) -> list[str]:
    return [j.job.name for j in hass._shutdown_jobs]


def state_of(hass: HomeAssistant, key: str, domain: str = "sensor") -> str:
    entity_id = er.async_get(hass).async_get_entity_id(domain, DOMAIN, f"{ADDRESS}_{key}")
    assert entity_id, key
    return hass.states.get(entity_id).state


async def test_production_policy_values():
    assert PRODUCTION["BACKOFF"] == (30.0, 60.0, 120.0)
    assert PRODUCTION["STANDBY_LIMIT"] == 300.0
    assert PRODUCTION["QUIET_AFTER_SAFETY"] == 120.0
    assert PRODUCTION["CONNECT_TIMEOUT"] == 10.0
    assert (PRODUCTION["POLL_RUNNING"], PRODUCTION["POLL_STANDBY"]) == (0.25, 3.0)


async def test_setup_returns_when_radio_hangs(hass, entry, connector):
    connector.hang = True
    started = time.monotonic()
    coordinator = await setup_entry(hass, entry)
    assert time.monotonic() - started < 2
    advert(coordinator)
    assert coordinator.link.busy and coordinator.switched_on
    assert state_of(hass, "switched_on", "binary_sensor") == "on"
    await wait_until(lambda: coordinator.link.failures == 1)  # the 10 s bound (shrunk) fired
    assert coordinator.link.quiet_for > 0


async def test_stale_replayed_advertisement_is_ignored(hass, entry, connector):
    """A cached advertisement replayed at start-up must not switch the gun on or connect."""
    coordinator = await setup_entry(hass, entry)
    coordinator._on_advertisement(make_service_info(age=125.0), None)
    await asyncio.sleep(0.05)
    assert not coordinator.switched_on and not coordinator.link.busy
    assert connector.calls == 0
    assert coordinator.last_seen is None


async def test_session_populates_state(hass, entry, connector):
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.status is not None)
    await hass.async_block_till_done()
    assert state_of(hass, "battery") == "43"
    assert state_of(hass, "running", "binary_sensor") == "on"
    assert state_of(hass, "speed") == "1"
    assert state_of(hass, "percussions") == "1750"
    assert state_of(hass, "charging", "binary_sensor") == "off"
    device = dr.async_get(hass).async_get_devices(identifiers={(DOMAIN, ADDRESS)})[0]
    assert device.sw_version == "3.2.3" and device.manufacturer == "Therabody"
    assert device.model == "Theragun mini (2nd gen)"
    assert 0x20 in connector.gun.requests and connector.gun.requests.count(0x20) == 1


async def test_backoff_then_reset(hass, entry, connector):
    connector.error = BleakError("no")
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.link.failures == 1)
    advert(coordinator)  # inside the 0.3 s backoff: ignored
    await asyncio.sleep(0.05)
    assert connector.calls == 1
    await asyncio.sleep(0.3)
    advert(coordinator)
    await wait_until(lambda: coordinator.link.failures == 2)
    assert 0.3 < coordinator.link.quiet_for <= 0.6  # second step
    await asyncio.sleep(0.65)
    connector.error = None
    advert(coordinator)
    await wait_until(lambda: coordinator.connected)
    assert coordinator.link.failures == 0 and connector.calls == 3


async def test_backoff_caps_at_last_step(hass, entry, connector):
    connector.error = BleakError("no")
    coordinator = await setup_entry(hass, entry)
    for expected in (1, 2, 3, 4):
        await asyncio.sleep(coordinator.link.quiet_for + 0.02)
        advert(coordinator)
        await wait_until(lambda: coordinator.link.failures == expected)
    assert 0.6 < coordinator.link.quiet_for <= 0.9


async def test_standby_for_limit_disconnects_and_stays_away(hass, entry, connector):
    connector.gun.state = 0
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.connected)
    await wait_until(lambda: connector.gun.disconnects == 1)  # after STANDBY_LIMIT
    await wait_until(lambda: not coordinator.connected)
    advert(coordinator)  # inside the quiet time
    await asyncio.sleep(0.1)
    assert connector.calls == 1
    await asyncio.sleep(0.5)
    advert(coordinator)
    await wait_until(lambda: connector.calls == 2)
    assert coordinator.link.failures == 0  # a safety disconnect is not a fault


async def test_running_never_triggers_standby_disconnect(hass, entry, connector):
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.connected)
    await asyncio.sleep(0.6)  # twice the shrunk limit
    assert coordinator.connected and connector.gun.disconnects == 0


async def test_device_drop_switches_everything_off(hass, entry, connector):
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.running)
    connector.gun.drop()
    await wait_until(lambda: not coordinator.connected)
    await hass.async_block_till_done()
    assert state_of(hass, "switched_on", "binary_sensor") == "off"
    assert state_of(hass, "running", "binary_sensor") == "off"
    assert state_of(hass, "speed") == "unknown"
    assert state_of(hass, "charging", "binary_sensor") == "unavailable"
    assert state_of(hass, "battery") == "43"  # last known stays
    assert float(state_of(hass, "last_session")) >= 0
    assert coordinator.usage.last_session_seconds is not None
    advert(coordinator)  # switched on again
    await wait_until(lambda: coordinator.connected)
    assert connector.calls == 2


async def test_switched_on_again_without_a_callback(hass, entry, connector):
    """Home Assistant does not call back for an advertisement with unchanged content: the history check must
    reconnect a gun switched back on after it hung up, and must ignore the old advertisement that is still there."""
    coordinator = await setup_entry(hass, entry)
    first = make_service_info()
    coordinator._on_advertisement(first, None)
    await wait_until(lambda: coordinator.running)
    connector.gun.drop()
    await wait_until(lambda: not coordinator.connected)
    latest = first
    with patch(
        "custom_components.therafree.coordinator.bluetooth.async_last_service_info", side_effect=lambda *_a, **_k: latest
    ):
        async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=ADV_CHECK + 1))
        await hass.async_block_till_done()
        assert not coordinator.switched_on and connector.calls == 1  # the advertisement from before the drop
        latest = make_service_info()  # the gun advertises again, same content
        async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=2 * ADV_CHECK + 2))
        await wait_until(lambda: coordinator.connected)
    assert coordinator.switched_on and connector.calls == 2


async def test_unanswered_requests_end_the_session_with_backoff(hass, entry, connector):
    connector.gun.answer = False
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.connected)
    await wait_until(lambda: not coordinator.connected)
    assert coordinator.link.failures == 1 and connector.gun.disconnects == 1


async def test_release_link_service(hass, entry, connector):
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.connected)
    await hass.services.async_call(DOMAIN, "release_link", blocking=True)
    await wait_until(lambda: not coordinator.connected)
    assert connector.gun.disconnects == 1
    advert(coordinator)
    await asyncio.sleep(0.1)
    assert connector.calls == 1  # quiet time
    await asyncio.sleep(0.5)
    advert(coordinator)
    await wait_until(lambda: connector.calls == 2)


async def test_shutdown_job_registered_before_first_await(hass, entry, connector, monkeypatch):
    seen: list[list[str]] = []
    original = hass.config_entries.async_forward_entry_setups

    async def spy(*args, **kwargs):
        seen.append(job_names(hass))
        return await original(*args, **kwargs)

    monkeypatch.setattr(hass.config_entries, "async_forward_entry_setups", spy)
    await setup_entry(hass, entry)
    assert any("release BLE link" in name for name in seen[0])
    assert any("shutdown latch" in name for name in seen[0])


async def test_job_removed_on_unload_domain_latch_survives(hass, entry, connector):
    await setup_entry(hass, entry)
    names = lambda: job_names(hass)  # noqa: E731
    assert any("release BLE link" in n for n in names())
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert not any("release BLE link" in n for n in names())
    assert any("shutdown latch" in n for n in names())


async def test_shutdown_releases_and_latches(hass, entry, connector):
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.connected)
    job = next(j for j in hass._shutdown_jobs if "release BLE link" in j.job.name)
    await hass.async_run_hass_job(job.job)
    assert shutdown.in_progress(hass)
    assert connector.gun.disconnects == 1 and not coordinator.connected
    assert coordinator.link.failures == 0
    calls = connector.calls
    advert(coordinator)
    coordinator.link.release(0)
    await asyncio.sleep(0.1)
    assert connector.calls == calls and not coordinator.link.busy
    # setup and reload are refused after the latch
    await hass.config_entries.async_reload(entry.entry_id)
    assert entry.state is ConfigEntryState.SETUP_RETRY


async def test_shutdown_during_connect_is_bounded(hass, entry, connector):
    connector.hang = True
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    assert coordinator.link.busy
    started = time.monotonic()
    await coordinator.async_shutdown_job()
    assert time.monotonic() - started < 1
    assert not coordinator.link.busy


async def test_hanging_disconnect_is_bounded(hass, entry, connector):
    async def hang() -> None:
        await asyncio.sleep(3600)

    connector.gun.disconnect = hang
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.connected)
    started = time.monotonic()
    await coordinator.async_shutdown_job()
    assert time.monotonic() - started < 2
    assert not coordinator.link.busy


async def test_raising_disconnect_is_swallowed(hass, entry, connector, caplog):
    async def boom() -> None:
        raise BleakError("boom")

    connector.gun.disconnect = boom
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.connected)
    await coordinator.async_shutdown_job()
    assert not coordinator.link.busy
    assert "Released BLE link" in caplog.text


async def test_release_then_shutdown_leaves_nothing_reconnecting(hass, entry, connector):
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.connected)
    await hass.services.async_call(DOMAIN, "release_link", blocking=True)
    await coordinator.async_shutdown_job()
    calls = connector.calls
    await asyncio.sleep(0.7)
    advert(coordinator)
    await asyncio.sleep(0.1)
    assert connector.calls == calls and not coordinator.link.busy
