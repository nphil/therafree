"""Config flow: Bluetooth discovery (confirm), manual pick, and the options flow."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import bluetooth
from homeassistant.components.bluetooth import BluetoothServiceInfoBleak
from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlowWithReload,
)
from homeassistant.const import CONF_ADDRESS
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
)

from . import protocol
from .const import (
    CONF_CHARGE_THRESHOLD,
    CONF_LOCAL_NAME,
    DEFAULT_CHARGE_THRESHOLD,
    DOMAIN,
    MAX_CHARGE_THRESHOLD,
    MIN_CHARGE_THRESHOLD,
    MODELS,
    title_for,
)


def _is_theragun(info: BluetoothServiceInfoBleak) -> bool:
    return info.name in MODELS and protocol.SERVICE_UUID in info.service_uuids


class TheraFreeConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up a gun from discovery or by picking one that is switched on."""

    VERSION = 1

    def __init__(self) -> None:
        self._discovery: BluetoothServiceInfoBleak | None = None

    async def async_step_bluetooth(self, discovery_info: BluetoothServiceInfoBleak) -> ConfigFlowResult:
        await self.async_set_unique_id(discovery_info.address)
        self._abort_if_unique_id_configured()
        self._discovery = discovery_info
        self.context["title_placeholders"] = {"name": title_for(discovery_info.name)}
        return await self.async_step_bluetooth_confirm()

    async def async_step_bluetooth_confirm(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        assert self._discovery is not None
        title = title_for(self._discovery.name)
        if user_input is not None:
            return self._create(self._discovery)
        self._set_confirm_only()
        return self.async_show_form(
            step_id="bluetooth_confirm", description_placeholders={"name": title}
        )

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        configured = self._async_current_ids()
        found = {
            info.address: info
            for info in bluetooth.async_discovered_service_info(self.hass, True)
            if info.address not in configured and _is_theragun(info)
        }
        if user_input is not None:
            info = found.get(user_input[CONF_ADDRESS])
            if info is None:
                return self.async_abort(reason="no_devices_found")
            await self.async_set_unique_id(info.address, raise_on_progress=False)
            self._abort_if_unique_id_configured()
            return self._create(info)
        if not found:
            return self.async_abort(reason="no_devices_found")
        options = [
            SelectOptionDict(value=address, label=f"{title_for(info.name)} ({address})")
            for address, info in found.items()
        ]
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema({vol.Required(CONF_ADDRESS): SelectSelector(SelectSelectorConfig(options=options))}),
        )

    def _create(self, info: BluetoothServiceInfoBleak) -> ConfigFlowResult:
        return self.async_create_entry(
            title=title_for(info.name), data={CONF_ADDRESS: info.address, CONF_LOCAL_NAME: info.name}
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlowWithReload:
        return TheraFreeOptionsFlow()


class TheraFreeOptionsFlow(OptionsFlowWithReload):
    """The only option: the battery level below which "Needs charge" turns on."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(data={CONF_CHARGE_THRESHOLD: int(user_input[CONF_CHARGE_THRESHOLD])})
        current = self.config_entry.options.get(CONF_CHARGE_THRESHOLD, DEFAULT_CHARGE_THRESHOLD)
        schema = vol.Schema(
            {
                vol.Required(CONF_CHARGE_THRESHOLD, default=current): NumberSelector(
                    NumberSelectorConfig(
                        min=MIN_CHARGE_THRESHOLD,
                        max=MAX_CHARGE_THRESHOLD,
                        step=1,
                        unit_of_measurement="%",
                        mode=NumberSelectorMode.SLIDER,
                    )
                )
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)
