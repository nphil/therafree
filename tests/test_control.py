"""Control: the speed number and the motor switch, the control frame on the wire, polling cadence, serialization."""

import asyncio

from homeassistant.core import State
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant.common import mock_restore_cache_with_extra_data

from custom_components.therafree import link as link_module
from custom_components.therafree import protocol
from custom_components.therafree.const import DOMAIN, force_full_scale_for

from .conftest import ADDRESS, setup_entry, wait_until
from .test_link import advert, state_of


def ids(hass):
    registry = er.async_get(hass)
    return (
        registry.async_get_entity_id("number", DOMAIN, f"{ADDRESS}_set_speed"),
        registry.async_get_entity_id("switch", DOMAIN, f"{ADDRESS}_motor"),
    )


async def connect(hass, entry, connector, **gun):
    for name, value in gun.items():
        setattr(connector.gun, name, value)
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.status is not None)
    await hass.async_block_till_done()
    return coordinator


async def set_speed(hass, rpm):
    number, _ = ids(hass)
    await hass.services.async_call("number", "set_value", {"entity_id": number, "value": rpm}, blocking=True)


async def switch(hass, service):
    _, motor = ids(hass)
    await hass.services.async_call("switch", service, {"entity_id": motor}, blocking=True)


async def test_controls_are_unavailable_until_connected_and_never_actuate(hass, entry, connector):
    coordinator = await setup_entry(hass, entry)
    number, motor = ids(hass)
    assert hass.states.get(number).state == "unavailable" and hass.states.get(motor).state == "unavailable"
    advert(coordinator)
    await wait_until(lambda: coordinator.status is not None)
    await hass.async_block_till_done()
    assert hass.states.get(number).state == "1750" and hass.states.get(motor).state == "on"
    connector.gun.drop()
    await wait_until(lambda: not coordinator.connected)
    await hass.async_block_till_done()
    assert hass.states.get(number).state == "unavailable" and hass.states.get(motor).state == "unavailable"
    advert(coordinator)
    await wait_until(lambda: coordinator.connected)
    await hass.async_block_till_done()
    assert connector.gun.controls == []  # becoming (un)available never sent anything


async def test_number_attributes_and_stopped_state(hass, entry, connector):
    await connect(hass, entry, connector, state=0, setpoint=0)
    number, motor = ids(hass)
    state = hass.states.get(number)
    assert state.state == "unknown"  # stopped: no setpoint
    assert (state.attributes["min"], state.attributes["max"], state.attributes["step"]) == (1750, 2400, 50)
    assert state.attributes["mode"] == "slider" and state.attributes["unit_of_measurement"] == "rpm"
    assert hass.states.get(motor).state == "off"


async def test_setting_speed_sends_the_frame_waits_for_the_ack_and_reads_status(hass, entry, connector):
    coordinator = await connect(hass, entry, connector)
    gun = connector.gun
    before = gun.status_writes
    await set_speed(hass, 2100)
    assert gun.controls == [protocol.encode_control(2100)]
    await wait_until(lambda: coordinator.setpoint_rpm == 2100)
    await hass.async_block_till_done()
    assert state_of(hass, "percussions") == "2100" and state_of(hass, "speed") == "2"
    assert hass.states.get(ids(hass)[0]).state == "2100"
    assert gun.status_writes > before


async def test_setting_speed_while_idle_starts_the_motor(hass, entry, connector):
    coordinator = await connect(hass, entry, connector, state=0, setpoint=0)
    await set_speed(hass, 1900)
    await wait_until(lambda: coordinator.running)
    await hass.async_block_till_done()
    assert connector.gun.controls == [protocol.encode_control(1900)]
    assert hass.states.get(ids(hass)[1]).state == "on"


async def test_number_snaps_to_the_step(hass, entry, connector):
    await connect(hass, entry, connector)
    await set_speed(hass, 1910)
    assert connector.gun.controls == [protocol.encode_control(1900)]


async def test_motor_off_sends_zero_and_stops(hass, entry, connector):
    coordinator = await connect(hass, entry, connector)
    await switch(hass, "turn_off")
    assert connector.gun.controls == [protocol.encode_control(0)]
    await wait_until(lambda: not coordinator.running)
    await hass.async_block_till_done()
    _, motor = ids(hass)
    assert hass.states.get(motor).state == "off" and state_of(hass, "running", "binary_sensor") == "off"
    assert hass.states.get(ids(hass)[0]).state == "unknown"


async def test_motor_on_uses_the_last_speed_used(hass, entry, connector):
    coordinator = await connect(hass, entry, connector)
    await set_speed(hass, 2250)
    await switch(hass, "turn_off")
    await wait_until(lambda: not coordinator.running)
    await switch(hass, "turn_on")
    assert connector.gun.controls[-1] == protocol.encode_control(2250)
    await wait_until(lambda: coordinator.setpoint_rpm == 2250)


async def test_motor_on_follows_a_speed_chosen_with_the_gun_button(hass, entry, connector):
    coordinator = await connect(hass, entry, connector, setpoint=2400)
    await switch(hass, "turn_off")
    await wait_until(lambda: not coordinator.running)
    await switch(hass, "turn_on")
    assert connector.gun.controls[-1] == protocol.encode_control(2400)


async def test_motor_on_defaults_to_the_lowest_speed(hass, entry, connector):
    coordinator = await connect(hass, entry, connector, state=0, setpoint=0)
    assert coordinator.last_rpm is None
    await switch(hass, "turn_on")
    assert connector.gun.controls == [protocol.encode_control(1750)]


async def test_motor_on_while_running_sends_nothing(hass, entry, connector):
    await connect(hass, entry, connector)
    await switch(hass, "turn_on")
    assert connector.gun.controls == []


async def test_last_speed_is_remembered_across_restarts(hass, entry, connector):
    registry = er.async_get(hass)
    motor = registry.async_get_or_create("switch", DOMAIN, f"{ADDRESS}_motor", config_entry=entry).entity_id
    mock_restore_cache_with_extra_data(hass, [(State(motor, "off"), {"last_rpm": 2300})])
    coordinator = await connect(hass, entry, connector, state=0, setpoint=0)
    assert coordinator.last_rpm == 2300
    await switch(hass, "turn_on")
    assert connector.gun.controls == [protocol.encode_control(2300)]
    entity = hass.data["entity_components"]["switch"].get_entity(motor)
    assert entity.extra_restore_state_data.as_dict() == {"last_rpm": 2300}


async def test_not_connected_raises_a_translated_error(hass, entry, connector):
    coordinator = await setup_entry(hass, entry)
    with pytest.raises(HomeAssistantError) as raised:
        await coordinator.async_set_rpm(1900)
    assert raised.value.translation_key == "not_connected" and raised.value.translation_domain == DOMAIN
    assert connector.gun.controls == [] and connector.calls == 0


async def test_dropped_link_raises_not_connected(hass, entry, connector):
    coordinator = await connect(hass, entry, connector)
    connector.gun.drop()
    await wait_until(lambda: not coordinator.connected)
    with pytest.raises(HomeAssistantError) as raised:
        await coordinator.async_set_rpm(1900)
    assert raised.value.translation_key == "not_connected"


async def test_unacknowledged_command_is_an_error_but_not_a_dead_session(hass, entry, connector):
    coordinator = await connect(hass, entry, connector)
    connector.gun.ack = False
    with pytest.raises(HomeAssistantError) as raised:
        await coordinator.async_set_rpm(2100)
    assert raised.value.translation_key == "no_reply"
    assert coordinator.last_rpm == 1750  # a command that was not acknowledged is not "the last speed used"
    await asyncio.sleep(0.1)
    assert coordinator.connected and coordinator.link.failures == 0
    connector.gun.ack = True
    await coordinator.async_set_rpm(2100)
    assert connector.gun.controls[-1] == protocol.encode_control(2100)


async def test_control_after_shutdown_is_refused(hass, entry, connector):
    coordinator = await connect(hass, entry, connector)
    await coordinator.async_shutdown_job()
    with pytest.raises(HomeAssistantError):
        await coordinator.async_set_rpm(1900)
    assert connector.gun.controls == []


async def test_control_waiting_for_its_ack_fails_when_the_gun_hangs_up(hass, entry, connector):
    coordinator = await connect(hass, entry, connector)
    connector.gun.ack = False
    task = asyncio.ensure_future(coordinator.async_set_rpm(2100))
    await wait_until(lambda: connector.gun.controls)
    connector.gun.drop()
    with pytest.raises(HomeAssistantError) as raised:
        await task
    assert raised.value.translation_key == "not_connected"


async def test_control_never_overlaps_polling_even_through_a_slow_proxy(hass, entry, connector):
    coordinator = await connect(hass, entry, connector)
    gun = connector.gun
    gun.reply_delay = 0.05  # slower than the 0.02 s poll period: no queue may build
    results = await asyncio.gather(*(coordinator.async_set_rpm(rpm) for rpm in (1800, 2000, 2200)))
    await asyncio.sleep(0.3)
    assert results == [None] * 3
    assert gun.max_in_flight == 1
    assert [bytes(c[8:10]) for c in gun.controls] == [r.to_bytes(2, "big") for r in (1800, 2000, 2200)]  # in order
    assert coordinator.last_rpm == 2200


async def test_slow_proxy_means_fewer_polls_not_a_queue(hass, entry, connector):
    coordinator = await connect(hass, entry, connector)
    gun = connector.gun
    gun.reply_delay = 0.1
    start = gun.status_writes
    await asyncio.sleep(0.6)
    assert gun.max_in_flight == 1
    assert 3 <= gun.status_writes - start <= 7  # about one per 0.1 s reply
    assert coordinator.connected


async def test_poll_is_fast_while_running_and_slow_in_standby(hass, entry, connector, monkeypatch):
    monkeypatch.setattr(link_module, "POLL_RUNNING", 0.05)
    monkeypatch.setattr(link_module, "POLL_STANDBY", 0.4)
    monkeypatch.setattr(link_module, "STANDBY_LIMIT", 60.0)
    coordinator = await connect(hass, entry, connector)
    gun = connector.gun
    start = gun.status_writes
    await asyncio.sleep(0.6)
    running = gun.status_writes - start
    assert running >= 8  # 0.6 s / 0.05 s, with margin for a busy machine
    await coordinator.async_set_rpm(0)
    await wait_until(lambda: not coordinator.running)
    await asyncio.sleep(0.1)
    start = gun.status_writes
    await asyncio.sleep(1.0)
    assert 1 <= gun.status_writes - start <= 4  # 1.0 s / 0.4 s


async def test_live_values_do_not_write_the_recorder(hass, entry, connector):
    coordinator = await connect(hass, entry, connector, vary=True)
    gun = connector.gun
    await wait_until(lambda: gun.status_writes >= 3)
    await hass.async_block_till_done()
    changed: list[str] = []
    hass.bus.async_listen("state_changed", lambda event: changed.append(event.data["entity_id"]) if event.data["entity_id"].split(".")[1].startswith("theragun_mini") else None)
    live, writes = gun.live, gun.status_writes
    await asyncio.sleep(0.3)
    await hass.async_block_till_done()
    assert gun.live > live + 5 and gun.status_writes > writes + 5  # the gun's rpm and force really moved
    assert coordinator.status.live_rpm > live
    assert changed == []  # and no entity state or attribute with them


async def test_live_listeners_hear_every_reply_entities_only_changes(hass, entry, connector):
    coordinator = await connect(hass, entry, connector, vary=True)
    live, entities = [], []
    coordinator.async_add_live_listener(lambda: live.append(1))
    coordinator.async_add_listener(lambda: entities.append(1))
    await asyncio.sleep(0.3)
    assert len(live) >= 5 and entities == []


@pytest.mark.parametrize(
    ("name", "scale"),
    [("Mini+", 25), ("mini+", 25), ("Prime", 40), ("Pro", 60), ("Elite", 60), (None, 60), ("Theragun SENSE", 27), ("Mini (3rd Gen)", 23), ("Theragun PRO Plus", 45)],
)
def test_force_full_scale_table(name, scale):
    assert force_full_scale_for(name) == scale
