"""Base entities: device info and coordinator listener."""

from __future__ import annotations

from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity import Entity

from .coordinator import TheraCoordinator


class TheraEntity(Entity):
    """Entity of one gun; written whenever the coordinator reports a change (HA drops equal states)."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, coordinator: TheraCoordinator, key: str) -> None:
        self.coordinator = coordinator
        self._attr_translation_key = key
        self._attr_unique_id = f"{coordinator.address}_{key}"

    @property
    def device_info(self) -> DeviceInfo:
        return self.coordinator.device_info

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.async_on_remove(self.coordinator.async_add_listener(self._handle_update))

    @callback
    def _handle_update(self) -> None:
        self.async_write_ha_state()


class TheraControlEntity(TheraEntity):
    """A control: only available while the gun is connected, and never actuates by becoming (un)available."""

    @property
    def available(self) -> bool:
        return self.coordinator.connected
