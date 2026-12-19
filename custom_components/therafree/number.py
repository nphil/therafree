"""Number: the motor speed in rpm. Setting it starts the motor, or changes its speed."""

from __future__ import annotations

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.const import REVOLUTIONS_PER_MINUTE
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import protocol
from .coordinator import TheraConfigEntry, TheraCoordinator
from .entity import TheraControlEntity


async def async_setup_entry(
    hass: HomeAssistant, entry: TheraConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities([TheraSpeedNumber(entry.runtime_data)])


class TheraSpeedNumber(TheraControlEntity, NumberEntity):
    """The speed setpoint while the motor runs, unknown while it is stopped."""

    _attr_mode = NumberMode.SLIDER
    _attr_native_min_value = protocol.MIN_RPM
    _attr_native_max_value = protocol.MAX_RPM
    _attr_native_step = protocol.RPM_STEP
    _attr_native_unit_of_measurement = REVOLUTIONS_PER_MINUTE

    def __init__(self, coordinator: TheraCoordinator) -> None:
        super().__init__(coordinator, "set_speed")

    @property
    def native_value(self) -> float | None:
        return self.coordinator.setpoint_rpm

    async def async_set_native_value(self, value: float) -> None:
        await self.coordinator.async_set_rpm(protocol.snap_rpm(value))
