"""WebSocket commands for the card: ``therafree/list`` and ``therafree/subscribe``.

Both are available to every logged-in user (no admin flag): they only expose what the entities
already show, plus the live motor values that never become entity states.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er

from .const import DOMAIN, model_for
from .coordinator import TheraCoordinator


@callback
def async_register(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_list)
    websocket_api.async_register_command(hass, ws_subscribe)


def _loaded(hass: HomeAssistant) -> dict[str, TheraCoordinator]:
    return {
        entry.entry_id: entry.runtime_data
        for entry in hass.config_entries.async_entries(DOMAIN)
        if entry.state is ConfigEntryState.LOADED
    }


@websocket_api.websocket_command({vol.Required("type"): "therafree/list"})
@callback
def ws_list(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Every loaded TheraFree entry with its entity ids keyed by translation key."""
    registry = er.async_get(hass)
    result = []
    for entry_id, coordinator in _loaded(hass).items():
        prefix = f"{coordinator.address}_"
        entity_ids = {
            row.unique_id.removeprefix(prefix): row.entity_id
            for row in er.async_entries_for_config_entry(registry, entry_id)
            if row.unique_id.startswith(prefix)
        }
        result.append(
            {
                "entry_id": entry_id,
                "title": coordinator.title,
                "address": coordinator.address,
                "model": model_for(coordinator.local_name),
                "entity_ids": entity_ids,
            }
        )
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command({vol.Required("type"): "therafree/subscribe", vol.Required("entry_id"): str})
@callback
def ws_subscribe(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Push the live snapshot now and on every status reply until unsubscribed."""
    coordinator = _loaded(hass).get(msg["entry_id"])
    if coordinator is None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "TheraFree entry not found")
        return

    @callback
    def push() -> None:
        connection.send_message(websocket_api.event_message(msg["id"], coordinator.snapshot()))

    connection.subscriptions[msg["id"]] = coordinator.async_add_live_listener(push)
    connection.send_result(msg["id"])
    push()
