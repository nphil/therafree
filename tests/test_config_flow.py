"""Config flow (Bluetooth + user), matcher, unique ids."""

from unittest.mock import patch

from homeassistant.components.bluetooth.match import IntegrationMatcher
from homeassistant.config_entries import SOURCE_BLUETOOTH, SOURCE_USER
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.loader import async_get_integration
import pytest

from custom_components.therafree.const import DOMAIN

from .conftest import ADDRESS, make_service_info


@pytest.fixture(autouse=True)
def _no_real_setup():
    with patch("custom_components.therafree.async_setup_entry", return_value=True):
        yield


async def test_bluetooth_discovery_confirm(hass):
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_BLUETOOTH}, data=make_service_info()
    )
    assert result["type"] is FlowResultType.FORM and result["step_id"] == "bluetooth_confirm"
    assert result["description_placeholders"] == {"name": "Theragun mini"}
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Theragun mini"
    assert result["data"] == {"address": ADDRESS, "local_name": "Mini+"}
    assert result["result"].unique_id == ADDRESS


async def test_second_discovery_aborts(hass):
    flow = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_BLUETOOTH}, data=make_service_info()
    )
    await hass.config_entries.flow.async_configure(flow["flow_id"], {})
    again = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_BLUETOOTH}, data=make_service_info()
    )
    assert again["type"] is FlowResultType.ABORT and again["reason"] == "already_configured"


async def test_user_step_lists_only_guns(hass):
    others = make_service_info("Something", "AA:BB:CC:00:00:01")
    with patch(
        "custom_components.therafree.config_flow.bluetooth.async_discovered_service_info",
        return_value=[others, make_service_info("Pro", "AA:BB:CC:00:00:02"), make_service_info()],
    ):
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
        assert result["step_id"] == "user"
        values = [o["value"] for o in result["data_schema"].schema["address"].config["options"]]
        assert values == ["AA:BB:CC:00:00:02", ADDRESS]
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {"address": "AA:BB:CC:00:00:02"})
    assert result["type"] is FlowResultType.CREATE_ENTRY and result["title"] == "Theragun Pro"


async def test_user_step_nothing_found(hass):
    with patch("custom_components.therafree.config_flow.bluetooth.async_discovered_service_info", return_value=[]):
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    assert result["type"] is FlowResultType.ABORT and result["reason"] == "no_devices_found"


@pytest.mark.parametrize("name", ["Mini+", "Pro", "Elite", "Prime"])
async def test_manifest_matchers_match_guns_only(hass, name):
    integration = await async_get_integration(hass, DOMAIN)
    matcher = IntegrationMatcher([{"domain": DOMAIN, **m} for m in integration.bluetooth])
    matcher.async_setup()
    info = make_service_info(name)
    assert matcher.match_domains(info) == {DOMAIN}
    assert matcher.match_domains(make_service_info("Other")) == set()
    bare = make_service_info(name)
    bare.service_uuids.clear()
    bare.advertisement.service_uuids.clear()
    assert matcher.match_domains(bare) == set()
