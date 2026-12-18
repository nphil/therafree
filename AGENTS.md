# TheraFree: map for contributors and coding agents

Home Assistant integration (domain `therafree`) and Lovelace card for Therabody Theragun massage guns over Bluetooth LE. Monitoring only; never drives the motor. Public repo `nphil/therafree`, installed through the HA Marketplace as a custom repository.

## Layout

| Path | What it is |
|---|---|
| `custom_components/therafree/` | The integration: `protocol.py`, `link.py`, `coordinator.py`, `usage.py`, entities, `websocket_api.py`, `config_flow.py`, `strings.json` (= `translations/en.json`) |
| `custom_components/therafree/brand/` | Eight brand PNGs served by HA; rendered by `tools/render_brand.py`; `icon.svg` is the hand-authored vector |
| `custom_components/therafree/www/therafree-card.js` | Built card (committed) |
| `card/` | Card source (Lit + TypeScript + esbuild) |
| `tests/` | pytest-homeassistant suite with a fake Theragun |
| `docs/` | `protocol.md`, `architecture.md`, `card.md` |
| `reference-photos/` | Git-ignored copyrighted photos; never commit |

Read `docs/architecture.md` first; the link policy and WebSocket contract are there.

## Run the checks

```bash
cd /data/home/therafree
uv venv /data/home/.cache/therafree-venv   # once
uv pip install --python /data/home/.cache/therafree-venv/bin/python "pytest-homeassistant[bluetooth]==2026.12.2" pyflakes pillow
/data/home/.cache/therafree-venv/bin/python -m pytest
/data/home/.cache/therafree-venv/bin/python -m pyflakes custom_components tests tools
```

`strings.json` and `translations/en.json` must stay identical. Brand: `python tools/render_brand.py`.

## Release and install

1. Bump `version` in `custom_components/therafree/manifest.json` (also the card's cache key) and the card version (`card/package.json` and its source constant), rebuild the card, update `CHANGELOG.md`.
2. Commit, push to `main`, then `gh release create vX.Y.Z --repo nphil/therafree --title vX.Y.Z --notes "..."` (Actions may not make releases for us).
3. In Home Assistant: Marketplace update information, download the new version, then restart Home Assistant. Python changes need a restart; a card-only change is live after a browser refresh.
4. Live check: the second restart after installing is the one that proves the shutdown job ("Released BLE link ... at shutdown" in the log).

## Rules

- Setup never waits on the radio; the per-entry shutdown job is registered before the first await.
- Nothing connects without an advertisement, after the shutdown latch, or inside a backoff or quiet period. Latch refusals are not faults.
- The gun is off most of the day: that is not an outage; do not make entities unavailable for it (only Charging is).
- Never keep the gun awake: the five-minute standby disconnect stays.
- Recorder quiet: no state or attribute that changes on every status reply. Live rpm and force go only through the WebSocket.
- No motor control, and no vendor code copied. Never commit the reference photos.
- Docs in the same change as behaviour: update README, `docs/` and `CHANGELOG.md`.
- Unverified: the meaning of the force bytes and of speed levels 2 and 3 (only speed 1 seen live).
