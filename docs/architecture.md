# Architecture

```
advertisement ──► TheraCoordinator ──► TheraLink (one background task per session)
                      │  state, usage,         │ establish_connection (10 s), notify FFE1,
                      │  restore, listeners    │ 0x20 once, 0x10 every 0.25 s running / 3 s standby,
                      │                        │ 0x02 control on demand (one request at a time)
                      ▼
   entities (sensor, binary_sensor,     WebSocket: therafree/list, therafree/subscribe
   number, switch)
```

| File | Role |
|---|---|
| `protocol.py` | Pure frame encode/decode, status and version parsing, speed mapping, the control frame |
| `link.py` | Session manager and link policy (backoff, standby safety, release, stop), status polling and `async_set_rpm` |
| `coordinator.py` | State of one gun, advertisement callback, listeners, live snapshot, `async_set_rpm` and the remembered speed |
| `usage.py` | Last session, last used, used today (midnight reset, 30 s pause merge) |
| `pressure.py` | Smooths the noisy force reading for the card (median of three, exponential average, 0.75 lb deadband, instant 0 on release) |
| `shutdown.py` | Process-lifetime shutdown latch |
| `sensor.py`, `binary_sensor.py`, `number.py`, `switch.py`, `entity.py` | Entities (translation keys, unique id `<ADDRESS>_<key>`) |
| `const.py` | Domain, timings, and the pressure meter's full scale per model |
| `websocket_api.py` | Card commands |
| `services.py` | `therafree.release_link` |
| `config_flow.py` | Bluetooth confirm, manual pick, options (charge threshold) |
| `__init__.py` | Setup, shutdown jobs, static path `/therafree_static`, Lovelace resource |

## Link policy

- One gun is at most one connection, and only while it is on. Nothing connects without an advertisement.
- Failed connect: back off 30 s, 60 s, then 120 s (cap); reset on success. A session that ran fine and ends is followed by a 5 s pause only.
- Five minutes of continuous non-running state: disconnect, ignore advertisements for 2 minutes (not a fault).
- Three unanswered status requests in a row end the session and count as a failure. A control command that gets no acknowledgement fails only that call (`no_reply`); it does not end the session or count as a failure.
- Status is polled every 0.25 s while the motor runs (the gun answers in about 0.15 to 0.2 s, so the card's pressure meter follows the head) and every 3 s in standby. The gun never pushes status on its own, so there is no notification path to use instead.
- One request is in flight at a time: status polls and control commands take the same lock, so a command waits for the poll in progress and the next poll is brought forward right after a command (the card sees the result at once).
- The gun hanging up means it went to sleep: Switched on and Running turn off at once. A later advertisement switches it on again.
- Home Assistant replays the last cached advertisement when the integration registers its callback (start-up, reload). An advertisement older than 60 s is ignored, so a restart never shows a sleeping gun as switched on or tries to connect to it.
- Home Assistant calls an advertisement callback only when the advertisement's content changes, and the gun's content never changes. So a gun switched back on while Home Assistant still remembers its last advertisement (a few minutes) produces no callback. The coordinator therefore also looks at Home Assistant's latest advertisement for the gun every 2 s and treats one it has not handled yet, no older than 10 s, as a new advertisement. This keeps Switched on true while the gun advertises and reconnects it after it was switched off and on again.
- Availability is not tied to the link: only Charging is unavailable while not connected.

## Motor control

- The `Speed` number (key `set_speed`, 1750 to 2400 rpm, step 50) and the `Motor` switch (key `motor`) are the only way to drive the motor; both call `TheraCoordinator.async_set_rpm`, which calls `TheraLink.async_set_rpm`. Stop is rpm 0. Setting a speed while the motor is stopped starts it.
- Both are available only while the link is connected (`TheraControlEntity`), and the coordinator refuses when it is not (`not_connected`), after the shutdown latch, or during backoff and quiet periods. Nothing ever connects because of a control call.
- A command is acknowledged by the gun (`bb 02 02 00`); only then is the remembered speed updated. Errors are `HomeAssistantError` with a translation key: `not_connected`, `no_reply`, `send_failed`. They are listed under `exceptions` in `strings.json`.
- The remembered speed (what the Motor switch turns on at) is the last speed the gun reported while running; the switch stores it with its restore data, so it survives a restart. The first time it is 1750 rpm.
- The Speed number reads the gun's setpoint, and is unknown while the motor is stopped. Entities are updated only when a value they show changes (battery, state, setpoint, usage); the 0.25 s polling only feeds the WebSocket.

## Lifecycle

- Setup returns without waiting on the radio. The per-entry shutdown job is registered before the first await; the domain job (registered in `async_setup`, never removed) sets the latch.
- At Home Assistant shutdown the job latches first, then releases the link within 8 s and never raises. After the latch no path connects, and setup or reload raise `ConfigEntryNotReady`.
- `release_link` disconnects and keeps away for two minutes.

## Recorder quiet

Entities write only when a value changes. Last seen is rounded to a minute, Signal moves in 5 dBm steps, Used today is whole minutes. Live rpm and force are only in the WebSocket payload.

## WebSocket contract (no admin needed)

- `{"type": "therafree/list"}` returns a list of `{entry_id, title, address, model, entity_ids: {key: entity_id}}`; keys are `battery, charging, switched_on, running, speed, percussions, last_used, last_session, used_today, needs_charge, last_seen, signal, set_speed, motor`. The number's entity id ends in `_speed` and the sensor's too: they differ by domain (`number.` and `sensor.`), so match by key.
- `{"type": "therafree/subscribe", "entry_id": ...}` answers with a result, then events now and on every status reply or link change: `{connected, switched_on, state, speed_level, setpoint_rpm, live_rpm, force, force_raw, battery, charging, last_seen, force_full_scale, rpm_min, rpm_max, rpm_step, rpm_presets, last_rpm}`. `force` is pounds of force, smoothed (`pressure.py`: median of the last three readings, an exponential average, a 0.75 lb deadband, and 0 at once after two zero readings); `force_raw` is the gun's own reading. The last six fields describe the model and the remembered speed and are present even when the gun is not connected: `force_full_scale` is pounds that fill the pressure meter, `rpm_presets` the speeds of buttons 1, 2, 3, `last_rpm` the speed Start uses. While the motor runs, snapshots arrive about four times a second. `state` is `standby`, `running`, `pause`, `preset_running`, `locked`, or `null` when not connected. `last_seen` is an ISO timestamp or `null`. Unknown entry: error `not_found`.

## Card

`custom_components/therafree/www/therafree-card.js` is served at `/therafree_static/` and registered as a Lovelace module resource `?v=<manifest version>` (storage mode only; never fails setup; skipped if the file is missing). See [card.md](card.md).
