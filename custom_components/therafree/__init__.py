"""TheraFree: local Bluetooth control and monitoring of Theragun massage guns."""

from __future__ import annotations

import logging
from pathlib import Path

from homeassistant.const import EVENT_HOMEASSISTANT_STARTED, Platform
from homeassistant.core import CoreState, Event, HassJob, HomeAssistant
from homeassistant.exceptions import ConfigEntryNotReady
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.event import async_call_later
from homeassistant.loader import async_get_integration
from homeassistant.helpers.typing import ConfigType

from . import services, shutdown, websocket_api
from .const import CARD_FILE, CARD_URL, DOMAIN, STATIC_URL_PATH
from .coordinator import TheraConfigEntry, TheraCoordinator

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
PLATFORMS: list[Platform] = [Platform.BINARY_SENSOR, Platform.NUMBER, Platform.SENSOR, Platform.SWITCH]
WWW = Path(__file__).parent / "www"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Domain-lifetime pieces: the shutdown latch, the action, the WebSocket commands, the card."""
    hass.data.setdefault(DOMAIN, {})

    async def _latch() -> None:
        shutdown.begin(hass)

    # Never removed on unload: a reload after the latch must still be refused.
    hass.async_add_shutdown_job(HassJob(_latch, "therafree shutdown latch"))
    services.async_register(hass)
    websocket_api.async_register(hass)
    hass.async_create_background_task(_async_register_card(hass), "therafree register card")
    return True


async def async_setup_entry(hass: HomeAssistant, entry: TheraConfigEntry) -> bool:
    """Build the coordinator and entities; the radio is never awaited here."""
    if shutdown.in_progress(hass):
        raise ConfigEntryNotReady("Home Assistant is shutting down")
    coordinator = TheraCoordinator(hass, entry)
    entry.runtime_data = coordinator
    # Before the first await: a shutdown that starts mid-setup must still find this job.
    entry.async_on_unload(
        hass.async_add_shutdown_job(
            HassJob(coordinator.async_shutdown_job, f"therafree release BLE link {entry.title}")
        )
    )
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    if shutdown.in_progress(hass):
        await coordinator.async_unload()
        raise ConfigEntryNotReady("Home Assistant is shutting down")
    coordinator.async_start()
    return True


async def async_unload_entry(hass: HomeAssistant, entry: TheraConfigEntry) -> bool:
    if unloaded := await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        await entry.runtime_data.async_unload()
    return unloaded


async def _async_register_card(hass: HomeAssistant) -> None:
    """Serve ``www/`` and register the card as a Lovelace resource. Never raises."""
    try:
        card = WWW / CARD_FILE
        if not card.is_file():
            _LOGGER.debug("No card file at %s yet; skipping card registration", card)
            return
        http = getattr(hass, "http", None)
        if http is None:
            return
        from homeassistant.components.http import StaticPathConfig  # noqa: PLC0415

        await http.async_register_static_paths([StaticPathConfig(STATIC_URL_PATH, str(WWW), cache_headers=False)])
        if hass.state is CoreState.running:
            await _async_add_resource(hass)
        else:

            async def _on_started(_event: Event) -> None:
                await _async_add_resource(hass)

            hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, _on_started)
    except Exception:  # noqa: BLE001 - the card is optional and must never break setup
        _LOGGER.exception("Could not register the TheraFree card")


async def _async_add_resource(hass: HomeAssistant, retries: int = 12) -> None:
    """Create or update the storage-mode Lovelace resource for the card."""
    try:
        lovelace = hass.data.get("lovelace")
        resources = getattr(lovelace, "resources", None)
        mode = getattr(lovelace, "resource_mode", None) or getattr(lovelace, "mode", None)
        if resources is None or mode != "storage":
            _LOGGER.info("Lovelace not in storage mode; add %s as a module resource manually", CARD_URL)
            return
        if not resources.loaded:
            if retries <= 0:
                _LOGGER.warning("Lovelace resources never loaded; add %s manually", CARD_URL)
                return

            async def _retry(_now) -> None:
                await _async_add_resource(hass, retries - 1)

            async_call_later(hass, 5, _retry)
            return
        integration = await async_get_integration(hass, DOMAIN)
        url = f"{CARD_URL}?v={integration.version}"
        existing = next(
            (item for item in resources.async_items() if item.get("url", "").split("?")[0] == CARD_URL), None
        )
        if existing is None:
            await resources.async_create_item({"res_type": "module", "url": url})
            _LOGGER.info("Registered TheraFree card resource %s", url)
        elif existing["url"] != url:
            await resources.async_update_item(existing["id"], {"url": url})
            _LOGGER.info("Updated TheraFree card resource to %s", url)
    except Exception:  # noqa: BLE001
        _LOGGER.exception("Could not register the TheraFree card resource")
