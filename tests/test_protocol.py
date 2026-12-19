"""Frames, status and version parsing, speed mapping."""

import pytest

from custom_components.therafree import protocol

from .conftest import STATUS_RUNNING, VERSION, status_frame


def test_encode_status_request():
    assert protocol.encode_request(0x10) == bytes.fromhex("aa1010" + "00")


def test_encode_with_data_checksum():
    frame = protocol.encode_request(0x30, b"\x01\x02")
    assert frame == bytes((0xAA, (0x30 + 2 + 3) & 0xFF, 0x30, 2, 1, 2))


def test_real_status_frame():
    status = protocol.parse_status(protocol.decode_reply(STATUS_RUNNING))
    assert status.state == 1 and status.running and status.state_name == "running"
    assert status.live_rpm == 1735
    assert status.setpoint_rpm == 1750
    assert status.speed_level == 1
    assert status.force == 0
    assert status.battery == 43 and status.charging is False
    assert status.error == 0


def test_real_version_frame():
    assert protocol.parse_version(protocol.decode_reply(VERSION)) == "3.2.3"


def test_charging_bit_and_battery_mask():
    status = protocol.parse_status(protocol.decode_reply(status_frame(0, battery=80, charging=True)))
    assert status.battery == 80 and status.charging is True and status.state_name == "standby"


@pytest.mark.parametrize(
    ("state", "name", "running"),
    [(0, "standby", False), (1, "running", True), (2, "pause", False), (4, "preset_running", True), (5, "locked", False), (9, "standby", False)],
)
def test_states(state, name, running):
    status = protocol.parse_status(protocol.decode_reply(status_frame(state)))
    assert (status.state_name, status.running) == (name, running)


@pytest.mark.parametrize(
    ("rpm", "level"), [(0, None), (1750, 1), (1900, 1), (2100, 2), (2300, 3), (2400, 3), (3000, 3)]
)
def test_speed_levels(rpm, level):
    assert protocol.speed_level(rpm) == level


def test_bad_checksum():
    bad = bytearray(STATUS_RUNNING)
    bad[1] ^= 0xFF
    with pytest.raises(protocol.FrameError, match="checksum"):
        protocol.decode_reply(bytes(bad))


@pytest.mark.parametrize("raw", [b"", b"\xbb\x00", STATUS_RUNNING[:10], b"\xaa" + STATUS_RUNNING[1:]])
def test_malformed_frames(raw):
    with pytest.raises(protocol.FrameError):
        protocol.decode_reply(raw)


def test_short_status_and_wrong_command():
    short = protocol.decode_reply(protocol.encode_request(0x10).replace(b"\xaa", b"\xbb", 1))
    with pytest.raises(protocol.FrameError):
        protocol.parse_status(short)
    with pytest.raises(protocol.FrameError):
        protocol.parse_version(protocol.decode_reply(STATUS_RUNNING))


def test_control_frame_1900_rpm():
    frame = protocol.encode_control(1900)
    assert frame == bytes.fromhex("aa7f0209" + "010000000" + "76c" + "000000")
    assert frame[2:4] == b"\x02\x09" and frame[4:] == bytes.fromhex("01000000076c000000")


def test_control_frame_stop_is_rpm_zero():
    frame = protocol.encode_control(0)
    assert frame[4:] == bytes.fromhex("010000000000000000")
    assert frame[1] == (0x02 + 9 + 1) & 0xFF


@pytest.mark.parametrize("rpm", [1, 1749, 2401, -50, 70000])
def test_control_frame_rejects_speeds_the_app_never_sends(rpm):
    with pytest.raises(ValueError):
        protocol.encode_control(rpm)


@pytest.mark.parametrize(("rpm", "snapped"), [(0, 1750), (1760, 1750), (1775, 1800), (1912, 1900), (2399, 2400), (5000, 2400)])
def test_snap_rpm(rpm, snapped):
    assert protocol.snap_rpm(rpm) == snapped


def test_ack_frame_has_no_data():
    ack = protocol.decode_reply(bytes.fromhex("bb020200"))
    assert ack.cmd == protocol.CMD_CONTROL and ack.data == b""
