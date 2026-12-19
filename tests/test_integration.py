"""Entities, restore, WebSocket contract, options, card registration."""

from datetime import timedelta
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant.common import mock_restore_cache_with_extra_data

from custom_components.therafree import _async_add_resource
from custom_components.therafree.const import CARD_URL, DOMAIN

from .conftest import ADDRESS, setup_entry, wait_until
from .test_link import advert, state_of

KEYS = {
    "battery": "sensor",
    "speed": "sensor",
    "percussions": "sensor",
    "last_used": "sensor",
    "last_session": "sensor",
    "used_today": "sensor",
    "last_seen": "sensor",
    "signal": "sensor",
    "switched_on": "binary_sensor",
    "running": "binary_sensor",
    "charging": "binary_sensor",
    "needs_charge": "binary_sensor",
    "set_speed": "number",
    "motor": "switch",
}
#: Where the entity id differs from the key: the number is called "Speed", like the level sensor.
OBJECT_IDS = {"set_speed": "speed"}


async def test_entities_and_ids(hass, entry, connector):
    await setup_entry(hass, entry)
    registry = er.async_get(hass)
    for key, domain in KEYS.items():
        entity_id = registry.async_get_entity_id(domain, DOMAIN, f"{ADDRESS}_{key}")
        assert entity_id == f"{domain}.theragun_mini_{OBJECT_IDS.get(key, key)}"
    assert registry.async_get("sensor.theragun_mini_signal").disabled_by is not None
    assert state_of(hass, "switched_on", "binary_sensor") == "off"
    assert state_of(hass, "battery") == "unknown"
    assert state_of(hass, "charging", "binary_sensor") == "unavailable"


async def test_needs_charge_follows_threshold_option(hass, entry, connector):
    connector.gun.battery = 15
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.battery == 15)
    await hass.async_block_till_done()
    assert state_of(hass, "needs_charge", "binary_sensor") == "on"
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(result["flow_id"], {"charge_threshold": 10})
    assert result["data"] == {"charge_threshold": 10}
    await hass.async_block_till_done()
    assert entry.options["charge_threshold"] == 10
    assert entry.runtime_data.needs_charge is False  # reloaded with the new threshold: 15 restored >= 10


async def test_restore_last_known_values(hass, entry, connector):
    now = dt_util.utcnow()
    registry = er.async_get(hass)
    ids = {
        key: registry.async_get_or_create("sensor", DOMAIN, f"{ADDRESS}_{key}", config_entry=entry).entity_id
        for key in ("battery", "last_session", "used_today", "last_used")
    }
    from homeassistant.core import State

    mock_restore_cache_with_extra_data(
        hass,
        [
            (State(ids["battery"], "61", last_updated=now), {"native_value": 61, "native_unit_of_measurement": "%"}),
            (State(ids["last_session"], "95", last_updated=now), {"native_value": 95, "native_unit_of_measurement": "s"}),
            (State(ids["used_today"], "7", last_updated=now), {"native_value": 7, "native_unit_of_measurement": "min"}),
            (State(ids["last_used"], now.isoformat(), last_updated=now), {"native_value": now, "native_unit_of_measurement": None}),
        ],
    )
    coordinator = await setup_entry(hass, entry)
    await hass.async_block_till_done()
    assert state_of(hass, "battery") == "61" and coordinator.battery == 61
    assert state_of(hass, "last_session") == "95"
    assert state_of(hass, "used_today") == "7"
    assert coordinator.usage.last_used == now
    assert state_of(hass, "switched_on", "binary_sensor") == "off"  # never fabricated as on
    assert state_of(hass, "needs_charge", "binary_sensor") == "off"  # derived from the restored 61 %


async def test_used_today_resets_at_midnight(hass, entry, connector):
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.running)
    coordinator.usage.today_seconds = 600
    coordinator._on_status(coordinator.status)
    await hass.async_block_till_done()
    assert int(state_of(hass, "used_today")) >= 10
    coordinator.usage.end(dt_util.now())
    tomorrow = dt_util.now() + timedelta(days=1)
    coordinator._on_midnight(tomorrow)
    await hass.async_block_till_done()
    assert int(state_of(hass, "used_today")) == 0


async def test_websocket_list_and_subscribe(hass, entry, connector, hass_ws_client):
    coordinator = await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "therafree/list"})
    msg = await client.receive_json()
    assert msg["success"]
    (item,) = msg["result"]
    assert item["entry_id"] == entry.entry_id and item["address"] == ADDRESS
    assert item["title"] == "Theragun mini" and item["model"] == "Theragun mini (2nd gen)"
    assert item["entity_ids"] == {key: f"{domain}.theragun_mini_{OBJECT_IDS.get(key, key)}" for key, domain in KEYS.items()}

    await client.send_json({"id": 2, "type": "therafree/subscribe", "entry_id": entry.entry_id})
    assert (await client.receive_json())["success"]
    first = (await client.receive_json())["event"]
    assert first["connected"] is False and first["live_rpm"] is None and first["state"] is None
    advert(coordinator)
    while True:
        event = (await client.receive_json())["event"]
        if event["connected"] and event["live_rpm"] is not None:
            break
    assert event == {
        "connected": True,
        "switched_on": True,
        "state": "running",
        "speed_level": 1,
        "setpoint_rpm": 1750,
        "live_rpm": 1735,
        "force": 0,
        "force_raw": 0,
        "battery": 43,
        "charging": False,
        "last_seen": event["last_seen"],
        "force_full_scale": 25,
        "rpm_min": 1750,
        "rpm_max": 2400,
        "rpm_step": 50,
        "rpm_presets": [1750, 2100, 2400],
        "last_rpm": 1750,
    }
    assert event["last_seen"]
    await client.send_json({"id": 3, "type": "unsubscribe_events", "subscription": 2})
    assert (await client.receive_json())["success"]
    assert not coordinator._live_listeners


async def test_websocket_subscribe_unknown_entry(hass, entry, connector, hass_ws_client):
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "therafree/subscribe", "entry_id": "nope"})
    msg = await client.receive_json()
    assert not msg["success"] and msg["error"]["code"] == "not_found"


async def test_live_values_never_become_states(hass, entry, connector):
    coordinator = await setup_entry(hass, entry)
    advert(coordinator)
    await wait_until(lambda: coordinator.running)
    live = [s for s in hass.states.async_all() if "1735" in s.state or "live" in s.entity_id]
    assert not live


async def test_card_resource_registration(hass):
    resources = SimpleNamespace(
        loaded=True,
        async_items=lambda: [],
        async_create_item=AsyncMock(),
        async_update_item=AsyncMock(),
    )
    hass.data["lovelace"] = SimpleNamespace(resources=resources, resource_mode="storage")
    await _async_add_resource(hass)
    (args,) = resources.async_create_item.call_args.args
    assert args["url"].startswith(f"{CARD_URL}?v=") and args["res_type"] == "module"

    resources.async_items = lambda: [{"id": "x", "url": f"{CARD_URL}?v=0.0.1"}]
    await _async_add_resource(hass)
    resources.async_update_item.assert_awaited_once()


async def test_card_registration_never_fails(hass):
    hass.data["lovelace"] = SimpleNamespace(
        resources=MagicMock(loaded=True, async_items=MagicMock(side_effect=RuntimeError("boom"))),
        resource_mode="storage",
    )
    await _async_add_resource(hass)  # logs, does not raise
    hass.data["lovelace"] = None
    await _async_add_resource(hass)
