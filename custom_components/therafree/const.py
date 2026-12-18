"""Constants for TheraFree."""

from __future__ import annotations

DOMAIN = "therafree"

CONF_LOCAL_NAME = "local_name"
CONF_CHARGE_THRESHOLD = "charge_threshold"
DEFAULT_CHARGE_THRESHOLD = 20
MIN_CHARGE_THRESHOLD = 5
MAX_CHARGE_THRESHOLD = 50

SERVICE_RELEASE_LINK = "release_link"

#: The card files are served from ``custom_components/therafree/www`` at this URL path.
STATIC_URL_PATH = "/therafree_static"
CARD_FILE = "therafree-card.js"
CARD_URL = f"{STATIC_URL_PATH}/{CARD_FILE}"

#: BLE local names that identify a Theragun with the FFE0 service: name -> (title, model).
MODELS: dict[str, tuple[str, str]] = {
    "Mini+": ("Theragun mini", "Theragun mini (2nd gen)"),
    "Pro": ("Theragun Pro", "Theragun Pro"),
    "Elite": ("Theragun Elite", "Theragun Elite"),
    "Prime": ("Theragun Prime", "Theragun Prime"),
}
MANUFACTURER = "Therabody"


def title_for(local_name: str | None) -> str:
    """Default entry title for a BLE local name."""
    return MODELS.get(local_name or "", ("Theragun", ""))[0]


def model_for(local_name: str | None) -> str:
    """Device model string for a BLE local name."""
    return MODELS.get(local_name or "", ("", "Theragun"))[1]
