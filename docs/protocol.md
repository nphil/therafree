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
| 7-8 | Force on the head, big-endian, in **pounds**; 0 with no load |
| 9-10 | Running time. **Unverified** (was 0 while running freely); not exposed |
| 12 | Error bits |
| 13-14 | Speed setpoint, big-endian, rpm. Mini gen 2: 1750 / 2100 / 2400 = level 1 / 2 / 3 (1750 and 2400 seen live; 2100 from the published spec; mapped by nearest) |
| 19 | Battery % in the low 7 bits; charging in the top bit |

Sample, running at speed 1, 43 %: `bbf510100106c700000000000006d6000000002b`.

### `0x20` version (no data)

Sample reply `bbc3201000000000021a0100014300090f00001a`. Version = `(frame[12] << 8) | frame[13]` = `0x0143` = 323, shown as `3.2.3`.

### `0x02` control (9 data bytes)

`AA <cs> 02 09 01 00 00 00 <rpm hi> <rpm lo> 00 00 00`. The rpm is big-endian. Example, 1900 rpm: `aa7f0209 01000000076c000000`. The gun acknowledges with `bb 02 02 00` within about 0.2 s (checksum included in the frame as for every reply).

- A speed from 1750 to 2400 (the mini's range; steps of 50 are what the app offers, presets 1750 / 2100 / 2400) sets the motor to that speed. **Setting a speed while the gun is idle starts the motor.**
- **rpm 0 stops the motor.** This is how TheraFree stops it.
- The app's own pause and stop codes (data byte 0 = `FF`) are acknowledged but do nothing on the mini, so they are not used.
- Every control command waits for the ack; the next status request goes out only after it (one request in flight).

### Status polling

The status request round trip takes about 0.15 to 0.2 s. The `0x55 01` pushes the app listens for never arrive on the mini, so status is polled: every 0.25 s while the motor runs (the pressure meter needs that), every 3 s in standby.

### Pressure (force)

Force is pounds. The app's meter has six bars; the full scale depends on the model (by the app's model name: Mini+ 25 lb, Mini 3rd gen 23, Sense 27, Prime 40, Pro Plus and G6 Prime 45, Prime Plus 6 30, otherwise 60). The percentage is force over full scale; the label is None at 0, Low under 30 %, Optimal from 30 to 60 %, High above 60 %. How the app lights its bars exactly was not captured; TheraFree lights the percentage rounded up to the next sixth.

The reading is noisy: under a steady hand it moves 2 to 4 lb between replies (live: 11, 13, 14, 14, 11, 13, 11, 8 lb pressing hard). The gun refreshes it about every 0.2 to 0.3 s. TheraFree smooths it before showing it (see architecture).

## Session policy

Connect when an advertisement is heard (bounded to 10 s). Start notifications on FFE1, request version once, then status every 0.25 s while running and every 3 s in standby, one request at a time, 3 s reply timeout. Control commands take the same turn: they wait for the poll in progress, and a poll follows right after. Disconnect after 5 minutes of continuous standby. A missing control ack fails that call only; three missing status replies in a row end the session.

Gen 4 guns (Pro, Elite, Prime) use the same service and frames; only the mini gen 2 is tested.
