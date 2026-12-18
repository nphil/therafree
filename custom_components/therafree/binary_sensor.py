"""Binary sensors: switched on, running, charging, needs charge."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
    BinarySensorEntityDescription,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import TheraConfigEntry, TheraCoordinator
from .entity import TheraEntity


@dataclass(frozen=True, kw_only=True)
class TheraBinaryDescription(BinarySensorEntityDescription):
    value_fn: Callable[[TheraCoordinator], bool | None]
    needs_link: bool = False


BINARY_SENSORS: tuple[TheraBinaryDescription, ...] = (
    TheraBinaryDescription(
        key="switched_on", device_class=BinarySensorDeviceClass.POWER, value_fn=lambda c: c.switched_on
    ),
    TheraBinaryDescription(
        key="running", device_class=BinarySensorDeviceClass.RUNNING, value_fn=lambda c: c.running
    ),
    TheraBinaryDescription(
        key="charging",
        device_class=BinarySensorDeviceClass.BATTERY_CHARGING,
        value_fn=lambda c: c.charging,
        needs_link=True,
    ),
    TheraBinaryDescription(
        key="needs_charge", device_class=BinarySensorDeviceClass.BATTERY, value_fn=lambda c: c.needs_charge
    ),
)


async def async_setup_entry(
    hass: HomeAssistant, entry: TheraConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities(TheraBinary(entry.runtime_data, description) for description in BINARY_SENSORS)


class TheraBinary(TheraEntity, BinarySensorEntity):
    entity_description: TheraBinaryDescription

    def __init__(self, coordinator: TheraCoordinator, description: TheraBinaryDescription) -> None:
        super().__init__(coordinator, description.key)
        self.entity_description = description

    @property
    def available(self) -> bool:
        """Charging is only known while connected; everything else is always available."""
        return self.coordinator.connected or not self.entity_description.needs_link

    @property
    def is_on(self) -> bool | None:
        return self.entity_description.value_fn(self.coordinator)
