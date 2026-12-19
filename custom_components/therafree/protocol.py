"""Theragun BLE frames: encode, decode, status and version parsing.

Pure functions, no Home Assistant or Bluetooth imports. See ``docs/protocol.md``.
"""

from __future__ import annotations

from dataclasses import dataclass

SERVICE_UUID = "0000ffe0-0000-1000-8000-00805f9b34fb"
CHAR_NOTIFY = "0000ffe1-0000-1000-8000-00805f9b34fb"  # read + notify: replies
CHAR_WRITE = "0000ffe2-0000-1000-8000-00805f9b34fb"  # write without response: commands

REQUEST_HEADER = 0xAA
REPLY_HEADER = 0xBB
CMD_CONTROL = 0x02
CMD_STATUS = 0x10
CMD_VERSION = 0x20

STATUS_FRAME_LENGTH = 20
VERSION_FRAME_LENGTH = 14

STATE_NAMES = {0: "standby", 1: "running", 2: "pause", 4: "preset_running", 5: "locked"}
RUNNING_STATES = frozenset({1, 4})

#: Published motor speeds of the Theragun mini (2nd gen): speed level 1, 2, 3.
SPEED_SETPOINTS = (1750, 2100, 2400)

#: The speeds the Therabody app offers for the mini ("Mini+"): 1750 to 2400 rpm in steps of 50. 0 stops the motor.
MIN_RPM = 1750
MAX_RPM = 2400
RPM_STEP = 50
DEFAULT_RPM = MIN_RPM


class FrameError(ValueError):
    """A frame that is too short, has the wrong header or length, or a bad checksum."""


@dataclass(frozen=True, slots=True)
class Frame:
    """A validated reply frame."""

    cmd: int
    data: bytes
    raw: bytes


@dataclass(frozen=True, slots=True)
class Status:
    """Parsed ``0x10`` status reply."""

    state: int
    live_rpm: int
    force: int
    error: int
    setpoint_rpm: int
    battery: int
    charging: bool

    @property
    def state_name(self) -> str:
        return STATE_NAMES.get(self.state, "standby")

    @property
    def running(self) -> bool:
        return self.state in RUNNING_STATES

    @property
    def speed_level(self) -> int | None:
        return speed_level(self.setpoint_rpm)


def checksum(cmd: int, data: bytes) -> int:
    """``(cmd + len + sum(data)) & 0xFF``."""
    return (cmd + len(data) + sum(data)) & 0xFF


def encode_request(cmd: int, data: bytes = b"") -> bytes:
    """Build a request frame ``AA <cs> <cmd> <len> <data>``."""
    if len(data) > 0xFF:
        raise ValueError("data too long")
    return bytes((REQUEST_HEADER, checksum(cmd, data), cmd, len(data))) + data


def decode_reply(raw: bytes) -> Frame:
    """Validate a reply ``BB <cs> <cmd> <len> <data>``; bytes after the declared length are ignored."""
    raw = bytes(raw)
    if len(raw) < 4:
        raise FrameError("frame shorter than its header")
    if raw[0] != REPLY_HEADER:
        raise FrameError(f"unexpected header 0x{raw[0]:02x}")
    length = raw[3]
    if len(raw) < 4 + length:
        raise FrameError("frame shorter than its declared length")
    data = raw[4 : 4 + length]
    if raw[1] != checksum(raw[2], data):
        raise FrameError("bad checksum")
    return Frame(cmd=raw[2], data=data, raw=raw[: 4 + length])


def encode_control(rpm: int) -> bytes:
    """Build the control frame that sets the motor to ``rpm`` (0 stops it).

    ``AA <cs> 02 09 01 00 00 00 <rpm hi> <rpm lo> 00 00 00``: data[0] = 1 (motor), data[1] = 0 (absolute rpm).
    """
    if rpm != 0 and not MIN_RPM <= rpm <= MAX_RPM:
        raise ValueError(f"rpm must be 0 or between {MIN_RPM} and {MAX_RPM}")
    data = bytes((1, 0, 0, 0, rpm >> 8, rpm & 0xFF, 0, 0, 0))
    return encode_request(CMD_CONTROL, data)


def snap_rpm(rpm: float) -> int:
    """The nearest speed the app offers (a multiple of the step, within the range)."""
    stepped = round(rpm / RPM_STEP) * RPM_STEP
    return min(MAX_RPM, max(MIN_RPM, stepped))


def speed_level(setpoint_rpm: int) -> int | None:
    """Level 1-3 by the nearest published setpoint; ``None`` when the setpoint is 0."""
    if setpoint_rpm <= 0:
        return None
    return 1 + min(range(len(SPEED_SETPOINTS)), key=lambda i: abs(SPEED_SETPOINTS[i] - setpoint_rpm))


def parse_status(frame: Frame) -> Status:
    """Parse a ``0x10`` reply (20 bytes in total)."""
    if frame.cmd != CMD_STATUS:
        raise FrameError("not a status frame")
    raw = frame.raw
    if len(raw) < STATUS_FRAME_LENGTH:
        raise FrameError("status frame too short")
    return Status(
        state=raw[4],
        live_rpm=(raw[5] << 8) | raw[6],
        force=(raw[7] << 8) | raw[8],
        error=raw[12],
        setpoint_rpm=(raw[13] << 8) | raw[14],
        battery=min(raw[19] & 0x7F, 100),
        charging=bool(raw[19] & 0x80),
    )


def parse_version(frame: Frame) -> str:
    """Parse a ``0x20`` reply to ``"3.2.3"`` (``0x0143`` = 323)."""
    if frame.cmd != CMD_VERSION:
        raise FrameError("not a version frame")
    if len(frame.raw) < VERSION_FRAME_LENGTH:
        raise FrameError("version frame too short")
    number = (frame.raw[12] << 8) | frame.raw[13]
    return f"{number // 100}.{number // 10 % 10}.{number % 10}"
