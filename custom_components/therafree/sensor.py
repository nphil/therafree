"""Sensors: battery, speed, percussions, usage and diagnostics."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime
from typing import Any

from homeassistant.components.sensor import (
    RestoreSensor,
    SensorDeviceClass,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import (
    PERCENTAGE,
    SIGNAL_STRENGTH_DECIBELS_MILLIWATT,
    EntityCategory,
    UnitOfTime,
)
from homeassistant.const import REVOLUTIONS_PER_MINUTE
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from .coordinator import TheraConfigEntry, TheraCoordinator
from .entity import TheraEntity


@dataclass(frozen=True, kw_only=True)
class TheraSensorDescription(SensorEntityDescription):
    value_fn: Callable[[TheraCoordinator], Any]
    restore_fn: Callable[[TheraCoordinator, Any, datetime | None], None] | None = None


def _restore_battery(c: TheraCoordinator, value: Any, _when: datetime | None) -> None:
    c.restore_battery(int(value))


def _restore_last_seen(c: TheraCoordinator, value: Any, _when: datetime | None) -> None:
    if isinstance(value, datetime):
        c.restore_last_seen(value)


def _restore_last_used(c: TheraCoordinator, value: Any, _when: datetime | None) -> None:
    if isinstance(value, datetime):
        c.usage.restore_last_used(value)


def _restore_last_session(c: TheraCoordinator, value: Any, _when: datetime | None) -> None:
    c.usage.restore_last_session(float(value))


def _restore_used_today(c: TheraCoordinator, value: Any, when: datetime | None) -> None:
    # Only a value written today belongs to today; it is stored in minutes.
    if when is not None:
        c.usage.restore_today(float(value) * 60, dt_util.as_local(when).date())


SENSORS: tuple[TheraSensorDescription, ...] = (
    TheraSensorDescription(
        key="battery",
        device_class=SensorDeviceClass.BATTERY,
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda c: c.battery,
        restore_fn=_restore_battery,
    ),
    TheraSensorDescription(
        key="speed",
        value_fn=lambda c: c.speed_level,
    ),
    TheraSensorDescription(
        key="percussions",
        native_unit_of_measurement=REVOLUTIONS_PER_MINUTE,
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda c: c.setpoint_rpm,
    ),
    TheraSensorDescription(
        key="last_used",
        device_class=SensorDeviceClass.TIMESTAMP,
        value_fn=lambda c: c.usage.last_used,
        restore_fn=_restore_last_used,
    ),
    TheraSensorDescription(
        key="last_session",
        device_class=SensorDeviceClass.DURATION,
        native_unit_of_measurement=UnitOfTime.SECONDS,
        suggested_display_precision=0,
        value_fn=lambda c: None
        if c.usage.last_session_seconds is None
        else round(c.usage.last_session_seconds),
        restore_fn=_restore_last_session,
    ),
    TheraSensorDescription(
        key="used_today",
        device_class=SensorDeviceClass.DURATION,
        native_unit_of_measurement=UnitOfTime.MINUTES,
        state_class=SensorStateClass.TOTAL_INCREASING,
        suggested_display_precision=0,
        value_fn=lambda c: c.used_today_minutes,
        restore_fn=_restore_used_today,
    ),
    TheraSensorDescription(
        key="last_seen",
        device_class=SensorDeviceClass.TIMESTAMP,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda c: c.last_seen,
        restore_fn=_restore_last_seen,
    ),
    TheraSensorDescription(
        key="signal",
        device_class=SensorDeviceClass.SIGNAL_STRENGTH,
        native_unit_of_measurement=SIGNAL_STRENGTH_DECIBELS_MILLIWATT,
        state_class=SensorStateClass.MEASUREMENT,
        entity_category=EntityCategory.DIAGNOSTIC,
        entity_registry_enabled_default=False,
        value_fn=lambda c: c.rssi,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant, entry: TheraConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    async_add_entities(TheraSensor(entry.runtime_data, description) for description in SENSORS)


class TheraSensor(TheraEntity, RestoreSensor):
    entity_description: TheraSensorDescription

    def __init__(self, coordinator: TheraCoordinator, description: TheraSensorDescription) -> None:
        super().__init__(coordinator, description.key)
        self.entity_description = description

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        restore = self.entity_description.restore_fn
        if restore is None:
            return
        data = await self.async_get_last_sensor_data()
        last = await self.async_get_last_state()
        if data is None or data.native_value is None:
            return
        try:
            restore(self.coordinator, data.native_value, last.last_updated if last else None)
        except (TypeError, ValueError):
            return
        self.async_write_ha_state()

    @property
    def native_value(self) -> Any:
        return self.entity_description.value_fn(self.coordinator)
