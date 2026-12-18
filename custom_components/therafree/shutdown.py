"""The process-lifetime "Home Assistant is shutting down" latch.

Home Assistant runs shutdown jobs before ``EVENT_HOMEASSISTANT_STOP`` while ``hass.state`` is still
``running``, so ``hass.is_stopping`` cannot tell. Once set the latch is never cleared: nothing in this
integration connects again afterwards.
"""

from __future__ import annotations

from homeassistant.core import HomeAssistant

from .const import DOMAIN

_KEY = "shutting_down"


def begin(hass: HomeAssistant) -> None:
    """Latch: Home Assistant is shutting down."""
    hass.data.setdefault(DOMAIN, {})[_KEY] = True


def in_progress(hass: HomeAssistant) -> bool:
    """Whether Home Assistant is shutting down."""
    return bool(hass.data.get(DOMAIN, {}).get(_KEY))
