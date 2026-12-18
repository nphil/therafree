# The TheraFree card

`custom:therafree-card` shows one Theragun at a glance: a drawn gun that reacts to its state, the battery, what the gun is doing now, the day's use and the last seven days. The integration serves the built file at `/therafree_static/therafree-card.js` and registers it as a dashboard resource, so the card is available as soon as the integration is set up.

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
| Off | A matte gun, the last-known battery with "As of 3 h ago", today, last session, last used. Off is normal: the gun only advertises while it is on and sleeps a few minutes after it stops. |
| On, idle | The side button's ring glows blue. |
| Running speed 1, 2, 3 | The head moves faster with the speed, that many speed dots light, and a panel shows the set percussions per minute and a pressure meter. |
| Charging | A bolt on the front and a gentle pulse. |
| Low battery | The battery turns to the warning colour and the face tints warm. "Needs charge" comes from the Needs charge entity. |

The speed dots and ring follow the gun's own side button: the dots show the speed level (1750, 2100 and 2400 RPM), the ring is lit while the gun is on. The "wordmark" area of the gun is left blank on purpose.

Layout: the gun sits beside the facts when the card is at least 560 px wide and above them below that. It works from 320 px with no horizontal scroll, and reflows at 200 % text size. Colours come only from the Home Assistant theme and the Lucent tokens, so it follows flat and glass themes, dark and light. The accent is the toolkit's info colour (the gun's ring blue as fallback).

## Data

The card reads, and nothing else:

- `therafree/list` (WebSocket, any logged-in user): `[{entry_id, title, address, model, entity_ids: {key: entity_id}}]`. If it fails, the card finds the entities itself: registry entities of platform `therafree`, keyed by the end of the entity id.
- `therafree/subscribe {entry_id}`: an immediate event, then one per status reply: `{connected, switched_on, state, speed_level, setpoint_rpm, live_rpm, force, battery, charging, last_seen}`. While the gun is connected these override the entity states; otherwise the entities (and their last-known values) are used.
- Entity states by key: `battery`, `speed`, `percussions`, `last_used`, `last_session`, `used_today`, `last_seen`, `needs_charge`, `switched_on`, `running`, `charging`.
- `history/history_during_period` for the Running entity, once when the card first shows and again at most every minute after the gun changes state (cached for ten minutes otherwise), for the 7-day strip.

The live subscription, the history request and the "ago" clock run only while the card is on screen (an `IntersectionObserver`); nothing runs for a card on a hidden tab or a scrolled-away dashboard. The pressure meter treats a force of 1000 as full scale; the meaning of the force bytes is unverified (see `protocol.md`), so the meter has no number.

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
| `src/core/` | No Lit: `controller.ts` (discovery, subscription, history), `model.ts` (entities to view), `history.ts`, `format.ts`, `image.ts`, `contract.ts` |
| `src/gun/` | The SVG gun (`gun.ts`) and its traced outline (`geometry.ts`) |
| `src/ui/editor.ts`, `image-import.ts` | The visual editor and the picture import (canvas resize, alpha trim, 256 KB limit) |
| `dev/` | The harness, the render comparison and the screenshot script |

## Dev harness

```bash
cd card
npm run dev        # builds dev/dist and serves http://127.0.0.1:8770 (port: `node dev/serve.mjs 9000`)
```

Open `http://127.0.0.1:8770/dev/index.html`. It runs the real card in a small Home Assistant: a fake `hass` that speaks the contract above (`dev/ha/fake-hass.ts`), the four emulated Home Assistant themes copied from Lucent, and stand-ins for `ha-card` and icons. Query parameters: `state` (`nodevice`, `neverseen`, `unavailable`, `off`, `idle`, `running1`, `running2`, `running3`, `charging`, `low`), `theme` (`flat-light`, `flat-dark`, `glass-light`, `glass-dark`), `width` (pixels or `full`), `text` (100 to 200 percent), `history=0`, `image=1`, `editor=1`, `chrome=0` (no controls).

### Screenshots and layout checks

```bash
node dev/shots.mjs --cdp http://127.0.0.1:9222 --out /tmp/therafree-shots [--docs]
```

Needs the dev server running and a Chromium with remote debugging. It shoots 390 and 1100 px wide in flat-dark, flat-light and glass-dark for running speed 2, off with a last-known battery, charging and low battery, then checks each for text that overlaps, touches other text or sits outside the card, and checks 320 px (no horizontal scroll) and 200 % text for the running, low, never-seen, unavailable and no-gun states. It exits 1 when a check fails. `--docs` also writes the pictures below.

![Running at speed 2, flat dark, 1100 px](images/card-running-flat-dark-1100.webp)
![Running at speed 2, glass dark, 390 px](images/card-running-glass-dark-390.webp)
![Off with the last-known battery, flat light, 1100 px](images/card-off-flat-light-1100.webp)
![Charging, flat dark, 390 px](images/card-charging-flat-dark-390.webp)
![Low battery, flat light, 390 px](images/card-low-flat-light-390.webp)

### The gun render against the reference photo

`dev/compare.html` draws the render next to a reference photo at the same scale, with an overlay, and measures the silhouette (intersection over union and the largest gap on the outline). The photos are copyrighted and are not in the repository: the dev server serves them from `THERAFREE_REF`, else the git-ignored `reference-photos/` of the repository, else a `therafree-ref` folder next to it, as `/ref/mini-gen2-front.jpg`. The outline in `src/gun/geometry.ts` is a cubic fit to the front photo; its silhouette (body, collar and ball head) matches at about 98.8 % IoU, 93 % for the head region alone. The interior (pill, chin, head shading, side button) is drawn by hand, not traced.
