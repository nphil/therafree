"""The ``therafree.release_link`` action (registered once, from ``async_setup``)."""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, ServiceCall, callback

from .const import DOMAIN, SERVICE_RELEASE_LINK


@callback
def async_register(hass: HomeAssistant) -> None:
    async def release_link(_call: ServiceCall) -> None:
        """Disconnect from every gun now and stay away for two minutes."""
        for entry in hass.config_entries.async_entries(DOMAIN):
            if entry.state is ConfigEntryState.LOADED:
                entry.runtime_data.async_release_link()

    hass.services.async_register(DOMAIN, SERVICE_RELEASE_LINK, release_link)
