# Architecture

```
advertisement ──► TheraCoordinator ──► TheraLink (one background task per session)
                      │  state, usage,         │ establish_connection (10 s), notify FFE1,
                      │  restore, listeners    │ 0x20 once, 0x10 every 2 s / 3 s
                      ▼
   entities (sensor, binary_sensor)     WebSocket: therafree/list, therafree/subscribe
```

| File | Role |
|---|---|
| `protocol.py` | Pure frame encode/decode, status and version parsing, speed mapping |
| `link.py` | Session manager and link policy (backoff, standby safety, release, stop) |
| `coordinator.py` | State of one gun, advertisement callback, listeners, live snapshot |
| `usage.py` | Last session, last used, used today (midnight reset, 30 s pause merge) |
| `shutdown.py` | Process-lifetime shutdown latch |
| `sensor.py`, `binary_sensor.py`, `entity.py` | Entities (translation keys, unique id `<ADDRESS>_<key>`) |
| `websocket_api.py` | Card commands |
| `services.py` | `therafree.release_link` |
| `config_flow.py` | Bluetooth confirm, manual pick, options (charge threshold) |
| `__init__.py` | Setup, shutdown jobs, static path `/therafree_static`, Lovelace resource |

## Link policy

- One gun is at most one connection, and only while it is on. Nothing connects without an advertisement.
- Failed connect: back off 30 s, 60 s, then 120 s (cap); reset on success. A session that ran fine and ends is followed by a 5 s pause only.
- Five minutes of continuous non-running state: disconnect, ignore advertisements for 2 minutes (not a fault).
- Three unanswered requests in a row end the session and count as a failure.
- The gun hanging up means it went to sleep: Switched on and Running turn off at once. A later advertisement switches it on again.
- Home Assistant replays the last cached advertisement when the integration registers its callback (start-up, reload). An advertisement older than 60 s is ignored, so a restart never shows a sleeping gun as switched on or tries to connect to it.
- Availability is not tied to the link: only Charging is unavailable while not connected.

## Lifecycle

- Setup returns without waiting on the radio. The per-entry shutdown job is registered before the first await; the domain job (registered in `async_setup`, never removed) sets the latch.
- At Home Assistant shutdown the job latches first, then releases the link within 8 s and never raises. After the latch no path connects, and setup or reload raise `ConfigEntryNotReady`.
- `release_link` disconnects and keeps away for two minutes.

## Recorder quiet

Entities write only when a value changes. Last seen is rounded to a minute, Signal moves in 5 dBm steps, Used today is whole minutes. Live rpm and force are only in the WebSocket payload.

## WebSocket contract (no admin needed)

- `{"type": "therafree/list"}` returns a list of `{entry_id, title, address, model, entity_ids: {key: entity_id}}`; keys are `battery, charging, switched_on, running, speed, percussions, last_used, last_session, used_today, needs_charge, last_seen, signal`.
- `{"type": "therafree/subscribe", "entry_id": ...}` answers with a result, then events now and on every status reply or link change: `{connected, switched_on, state, speed_level, setpoint_rpm, live_rpm, force, battery, charging, last_seen}`. `state` is `standby`, `running`, `pause`, `preset_running`, `locked`, or `null` when not connected. `last_seen` is an ISO timestamp or `null`. Unknown entry: error `not_found`.

## Card

`custom_components/therafree/www/therafree-card.js` is served at `/therafree_static/` and registered as a Lovelace module resource `?v=<manifest version>` (storage mode only; never fails setup; skipped if the file is missing). See [card.md](card.md).
