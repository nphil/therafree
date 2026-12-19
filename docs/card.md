# The TheraFree card

`custom:therafree-card` shows one Theragun at a glance and lets you drive it: a drawn gun that reacts to its state, the battery, what the gun is doing now (speed, pressure), the speed controls, the day's use and the last seven days. The integration serves the built file at `/therafree_static/therafree-card.js` and registers it as a dashboard resource, so the card is available as soon as the integration is set up.

## Configuration

Everything is optional; `type: custom:therafree-card` alone shows the first gun.

| Option | Default | Meaning |
|---|---|---|
| `device` | first gun | Which gun: its config entry id, or its name as the integration lists it. Only needed with more than one. |
| `image` | none | A picture to show in place of the drawn gun: an address (`/local/gun.webp`) or a data URL. The editor's import writes a data URL of at most 256 KB. |
| `image_fit` | `contain` | How the picture sits in its frame: `contain` shows all of it, `cover` crops it to fill. Only used with `image`. |
| `show_history` | `true` | The 7-day strip. `false` hides it and the card then never asks Home Assistant for history. |

The visual editor has a gun picker, a picture import (Fit or Fill) and a switch for the 7-day strip.

## What it shows

| State | What you see |
|---|---|
| No gun | The integration is missing or has no gun. A short message says what to do. |
| Never seen | The gun was added but has not been heard yet. |
| Unavailable | Home Assistant has no readings for the gun (the integration is not loaded). |
| Off | A matte gun, the last-known battery with "As of 3 h ago", today, last session, last used, and the hint "Switch the gun on to control it" (no controls). Off is normal: the gun only advertises while it is on and sleeps a few minutes after it stops. |
| On, idle | The side button's ring glows blue. |
| Running speed 1, 2, 3 | The head moves faster with the speed, that many speed dots light, and a panel shows the set percussions per minute and a pressure meter. The pill says "Running speed N", or "Running 1,900 rpm" when the speed is between the buttons' speeds. |
| Connected (on, idle or running) | A control panel: the speed slider (1750 to 2400 rpm, steps of 50), the speed buttons 1, 2, 3 (button 2 is lit only when the speed is exactly 2100) and **Start** (at the last used speed) or **Stop**. |
| Charging | A bolt on the front and a gentle pulse. |
| Low battery | The battery turns to the warning colour and the face tints warm. "Needs charge" comes from the Needs charge entity. |

### Pressure meter

While the motor runs the panel shows the force on the head in pounds (for example "12 lb"), a word and six segments, all updating about four times a second. The integration smooths the gun's jumpy reading, so a steady hand reads steady: a press shows within about 0.5 s, a 2 to 3 lb change shows within about a second, and lifting the head shows 0 within about 0.5 s. It follows the Therabody app: the percentage is the force over the model's full scale (25 lb for the mini, from the integration), and the word is None at 0, Low under 30 %, Optimal from 30 to 60 % and High above 60 %. The range is the same at every speed, as in the app outside guided routines; in the app's routines each step (a body area) brings its own range from Therabody's servers. The number of lit segments is the percentage rounded up to the next sixth (none at 0 lb); that rule is ours, not taken from the app. Past the full scale the number keeps counting and the bar stays full. The meter has no animation.

### Controls

- The slider sends one command when you let go, not while you drag. The buttons and Start or Stop send at once. The card shows the new speed immediately and the gun's next reply (a fraction of a second later) confirms it. If Home Assistant refuses, the card goes back to what the gun reports and Home Assistant shows its usual toast with the reason (for example that the gun is not connected).
- Setting a speed while the motor is stopped starts it. Stop sets the speed to 0.
- The controls appear only while the gun is connected and the integration has the Speed number and Motor switch. Otherwise they are hidden, never greyed out.

The speed dots and ring follow the gun's own side button: the dots show the speed level (1750, 2100 and 2400 RPM), the ring is lit while the gun is on. The "wordmark" area of the gun is left blank on purpose.

Layout: the gun sits beside the facts when the card is at least 560 px wide and above them below that. It works from 320 px with no horizontal scroll, and reflows at 200 % text size. Colours come only from the Home Assistant theme and the Lucent tokens, so it follows flat and glass themes, dark and light. The accent is the toolkit's info colour (the gun's ring blue as fallback).

## Data

The card reads, and nothing else:

- `therafree/list` (WebSocket, any logged-in user): `[{entry_id, title, address, model, entity_ids: {key: entity_id}}]`. If it fails, the card finds the entities itself: registry entities of platform `therafree`, keyed by the end of the entity id.
- `therafree/subscribe {entry_id}`: an immediate event, then one per status reply (about four a second while the motor runs): `{connected, switched_on, state, speed_level, setpoint_rpm, live_rpm, force, force_raw, battery, charging, last_seen, force_full_scale, rpm_min, rpm_max, rpm_step, rpm_presets, last_rpm}`. `force` is pounds, smoothed by the integration; `force_raw` is the gun's own reading. While the gun is connected these override the entity states; otherwise the entities (and their last-known values) are used.
- Entity states by key: `battery`, `speed`, `percussions`, `last_used`, `last_session`, `used_today`, `last_seen`, `needs_charge`, `switched_on`, `running`, `charging`.
- Services, called through `hass.callService` on the entities named by `therafree/list` (keys `set_speed` and `motor`): `number.set_value` with `{value: rpm}` and `switch.turn_on` / `switch.turn_off`. If `therafree/list` fails, the registry fallback finds the entities by domain and the end of the id (the number and the sensor both end in `_speed`).
- `history/history_during_period` for the Running entity, once when the card first shows and again at most every minute after the gun changes state (cached for ten minutes otherwise), for the 7-day strip.

The live subscription, the history request and the "ago" clock run only while the card is on screen (an `IntersectionObserver`); nothing runs for a card on a hidden tab or a scrolled-away dashboard. Commands are sent only on a user action; nothing is sent while the card is off screen.

## Build and test

```bash
cd card
NODE_ENV=development npm ci --include=dev   # this server sets NODE_ENV=production, which skips dev tools
npm run build       # card/src/main.ts -> ../custom_components/therafree/www/therafree-card.js (one minified file; commit it)
npm run typecheck   # tsc --noEmit
npm test            # node --test test/*.test.ts (pure logic: view model, history, formatting, image maths, controller)
```

Bump the version in `card/src/version.ts` and `card/package.json` with the integration's `manifest.json`.

### Layout of `card/`

| Path | What it is |
|---|---|
| `src/main.ts` | Registers the toolkit elements as `therafree-lu-*`, the card and the editor, and the card picker entry |
| `src/card.ts` | The Lit element: renders the view, gates everything on visibility |
| `src/core/` | No Lit: `controller.ts` (discovery, subscription, history, commands with the optimistic speed), `model.ts` (entities to view, the pressure meter, the controls), `history.ts`, `format.ts`, `image.ts`, `contract.ts` |
| `src/gun/` | The SVG gun (`gun.ts`) and its traced outline (`geometry.ts`) |
| `src/ui/editor.ts`, `image-import.ts` | The visual editor and the picture import (canvas resize, alpha trim, 256 KB limit) |
| `dev/` | The harness, the render comparison and the screenshot script |

## Dev harness

```bash
cd card
npm run dev        # builds dev/dist and serves http://127.0.0.1:8770 (port: `node dev/serve.mjs 9000`)
```

Open `http://127.0.0.1:8770/dev/index.html`. It runs the real card in a small Home Assistant: a fake `hass` that speaks the contract above (`dev/ha/fake-hass.ts`), the four emulated Home Assistant themes copied from Lucent, and stand-ins for `ha-card` and icons. Query parameters: `state` (`nodevice`, `neverseen`, `unavailable`, `off`, `idle`, `running1`, `running2`, `running3`, `charging`, `low`), `theme` (`flat-light`, `flat-dark`, `glass-light`, `glass-dark`), `width` (pixels or `full`), `text` (100 to 200 percent), `history=0`, `image=1`, `editor=1`, `fail=1` (the first command is refused, to see the toast and the take-back), `chrome=0` (no page controls). The fake `hass` also answers `number.set_value` and `switch.turn_on`/`turn_off` like the integration, with a delay of about what a Bluetooth proxy takes, and shows `hass-notification` as a toast.

### Screenshots and layout checks

```bash
node dev/shots.mjs --cdp http://127.0.0.1:9222 --out /tmp/therafree-shots [--docs]
```

Needs the dev server running and a Chromium with remote debugging. It shoots 390 and 1100 px wide in flat-dark, flat-light and glass-dark for running speed 2 (pressure meter and controls), switched on and idle, off with a last-known battery, charging and low battery, then checks each for text that overlaps, touches other text or sits outside the card, and checks 320 px (no horizontal scroll) and 200 % text for the running, idle, low, never-seen, unavailable and no-gun states. It exits 1 when a check fails. `--docs` also writes the pictures below.

![Running at speed 2, flat dark, 1100 px](images/card-running-flat-dark-1100.webp)
![Running at speed 2, glass dark, 390 px](images/card-running-glass-dark-390.webp)
![Off with the last-known battery, flat light, 1100 px](images/card-off-flat-light-1100.webp)
![Charging, flat dark, 390 px](images/card-charging-flat-dark-390.webp)
![Low battery, flat light, 390 px](images/card-low-flat-light-390.webp)

### The gun render against the reference photo

`dev/compare.html` draws the render next to a reference photo at the same scale, with an overlay, and measures the silhouette (intersection over union and the largest gap on the outline). The photos are copyrighted and are not in the repository: the dev server serves them from `THERAFREE_REF`, else the git-ignored `reference-photos/` of the repository, else a `therafree-ref` folder next to it, as `/ref/mini-gen2-front.jpg`. The outline in `src/gun/geometry.ts` is a cubic fit to the front photo; its silhouette (body, collar and ball head) matches at about 98.8 % IoU, 93 % for the head region alone. The interior (pill, chin, head shading, side button) is drawn by hand, not traced.
