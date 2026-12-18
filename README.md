<p align="center"><img src="docs/images/logo.png" alt="TheraFree" width="420"></p>

# TheraFree

Your Theragun in Home Assistant, over Bluetooth, with no cloud and no Therabody account.

TheraFree shows the battery, whether the gun is on and running, its speed, how long your last session was and how long you used it today. It never starts, stops or changes the motor: it only watches. Nothing leaves your home.

> Not affiliated with, endorsed by or supported by Therabody. Theragun is a trademark of its owner.

## Supported devices

| Device | Status |
|---|---|
| Theragun mini (2nd gen), Bluetooth name `Mini+` | **Tested** (firmware 3.2.3) |
| Theragun Pro, Elite, Prime | Same protocol, **not tested**: should work, please report |
| Theragun mini Plus (heated) and other models | Not supported |

## Install

You need Home Assistant 2026.11 or newer (the built-in Marketplace) and a Bluetooth adapter or an ESPHome Bluetooth proxy within range of the gun.

1. Settings > Marketplace > menu > **Custom repositories**.
2. Add `nphil/therafree`, category **Integration**.
3. Download **TheraFree**, then restart Home Assistant.
4. Switch the Theragun on (press its button). Home Assistant shows a discovery: confirm it. You can also use Settings > Devices & services > Add integration > TheraFree.

## What you get

Entity ids look like `sensor.theragun_mini_battery` (the device name comes from the gun, you can rename it).

| Entity | What it shows |
|---|---|
| Battery | Last known battery in %, kept while the gun is off |
| Charging | On while charging (only known while the gun is on) |
| Switched on | On while the gun is on and in range |
| Running | On while the motor runs |
| Speed | Level 1 to 3 while running |
| Percussions | Motor setpoint in rpm while running |
| Last used | When you last used it |
| Last session | Length of the last session in seconds |
| Used today | Minutes of running today, starts again at midnight |
| Needs charge | On when the last known battery is under your level (default 20 %) |
| Last seen, Signal | Diagnostics; Signal is off until you enable it |

A pause shorter than 30 seconds does not split a session. The Percussions value is the speed the gun is set to, the live motor speed and pressure are shown on the card only and are not stored.

Action: `therafree.release_link` disconnects now and leaves the gun alone for two minutes.

Option (Configure on the integration): the battery level for **Needs charge**, 5 to 50 %.

## Card

A dashboard card `custom:therafree-card` ships with the integration and is added to your dashboard resources automatically. See [docs/card.md](docs/card.md).

## Good to know

- **The gun is only reachable while it is on.** It stops advertising a few minutes after the motor stops. When it is off, the entities keep their last known values and **Switched on** shows off. That is normal, not an outage.
- **Weak signal:** the gun's radio is small. If it connects slowly or not at all, put a Bluetooth proxy within a few metres of where you use it; a distance of 5 m through walls can be too far. TheraFree tries for 10 seconds at a time and then waits 30, 60, then 120 seconds before the next try.
- **It will not keep the gun awake.** After five minutes in standby with the motor stopped the link is released, and TheraFree ignores the gun for two minutes.
- One Bluetooth connection at a time: while Home Assistant is connected, the Therabody phone app cannot connect.
- The meaning of the pressure value (force) is not fully verified.

## Privacy

Everything is local: Bluetooth between the gun and your Home Assistant. No account, no cloud, no telemetry.

## More

[docs/protocol.md](docs/protocol.md) the Bluetooth protocol · [docs/architecture.md](docs/architecture.md) how it works · [CHANGELOG.md](CHANGELOG.md) · [AGENTS.md](AGENTS.md) for contributors · Issues: https://github.com/nphil/therafree/issues · MIT licence.
