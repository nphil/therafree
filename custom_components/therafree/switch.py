"""Switch: the motor. On starts it at the last speed, off stops it."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.restore_state import ExtraStoredData, RestoreEntity

from .coordinator import TheraConfigEntry, TheraCoordinator
from .entity import TheraControlEntity


async def async_setup_entry(
    hass: HomeAssistant, entry: TheraConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities([TheraMotorSwitch(entry.runtime_data)])


class LastSpeed(ExtraStoredData):
    """The speed Motor turns on at, kept across restarts (written with Home Assistant's own restore state, not the recorder)."""

    def __init__(self, rpm: int | None) -> None:
        self.rpm = rpm

    def as_dict(self) -> dict[str, Any]:
        return {"last_rpm": self.rpm}


class TheraMotorSwitch(TheraControlEntity, SwitchEntity, RestoreEntity):
    """On while the motor runs. Turning it on never happens by itself: only a call does it."""

    def __init__(self, coordinator: TheraCoordinator) -> None:
        super().__init__(coordinator, "motor")

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        if (extra := await self.async_get_last_extra_data()) is not None:
            self.coordinator.restore_last_rpm(extra.as_dict().get("last_rpm"))

    @property
    def extra_restore_state_data(self) -> LastSpeed:
        return LastSpeed(self.coordinator.last_rpm)

    @property
    def is_on(self) -> bool:
        return self.coordinator.running

    async def async_turn_on(self, **kwargs: Any) -> None:
        if not self.coordinator.running:
            await self.coordinator.async_set_rpm(self.coordinator.start_rpm)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.coordinator.async_set_rpm(0)
