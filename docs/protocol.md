# Theragun BLE protocol (as used by TheraFree)

Observed from the official Therabody app's behaviour and live captures of a Theragun mini (2nd gen, firmware 3.2.3). No vendor code is copied.

## Advertisement

- Local name `Mini+` for the mini gen 2 (the app's own model id is also "Mini+"; the heated "Mini Plus" is a different product). Other guns: `Pro`, `Elite`, `Prime`.
- 16-bit service UUIDs `FFE0` and `FEE7`, connectable. Manufacturer data begins with the device MAC bytes then ASCII `TB-Mini+`, so its company id is not a stable vendor id and is not matched.
- **The gun advertises only while switched on.** The button switches it on and starts the motor at speed 1; presses cycle speed 1, 2, 3, 1; a long press turns it off. A few minutes after the motor stops it sleeps and stops advertising.

## GATT

| UUID | Use |
|---|---|
| `0000ffe0-0000-1000-8000-00805f9b34fb` | Service |
| `0000ffe1-...` | Read + notify: replies |
| `0000ffe2-...` | Write without response: commands |
| `2A00` (Generic Access) | Device name, "Mini+" |

## Frames

Request `AA <cs> <cmd> <len> <data...>`, reply `BB <cs> <cmd> <len> <data...>`, where `cs = (cmd + len + sum(data)) & 0xFF`. A reply is rejected when the header, declared length or checksum is wrong.

### `0x10` status (no data), reply is 20 bytes

Indexes are into the whole frame.

| Index | Meaning |
|---|---|
| 4 | State: 0 standby, 1 running, 2 pause, 4 preset running, 5 locked (unknown values are treated as standby) |
| 5-6 | Live motor speed, big-endian, rpm (percussions per minute), about 1735 to 1741 at speed 1 |
| 7-8 | Force on the head, big-endian. **Meaning unverified**; 0 with no load |
| 9-10 | Running time. **Unverified** (was 0 while running freely); not exposed |
| 12 | Error bits |
| 13-14 | Speed setpoint, big-endian, rpm. Mini gen 2: 1750 / 2100 / 2400 = level 1 / 2 / 3 (1750 and 2400 seen live; 2100 from the published spec; mapped by nearest) |
| 19 | Battery % in the low 7 bits; charging in the top bit |

Sample, running at speed 1, 43 %: `bbf510100106c700000000000006d6000000002b`.

### `0x20` version (no data)

Sample reply `bbc3201000000000021a0100014300090f00001a`. Version = `(frame[12] << 8) | frame[13]` = `0x0143` = 323, shown as `3.2.3`.

### Speed set

A speed-set command exists but TheraFree does not use it: it is monitoring only.

## Session policy

Connect when an advertisement is heard (bounded to 10 s). Start notifications on FFE1, request version once, then status every 2 s while running and every 3 s in standby, one request at a time, 3 s reply timeout. Disconnect after 5 minutes of continuous standby.

Gen 4 guns (Pro, Elite, Prime) use the same service and frames; only the mini gen 2 is tested.
