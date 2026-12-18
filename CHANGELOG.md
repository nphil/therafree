# Changelog

## 0.1.3

- "Needs charge" is known right after a restart again (it is worked out from the restored battery level).

## 0.1.2

- A Home Assistant restart no longer shows a sleeping gun as switched on: the cached advertisement Home Assistant replays at start-up is ignored when it is older than 60 s.

## 0.1.1

- "Last seen" now moves while the gun is connected (a connected gun stops advertising, so status replies count as a sighting).
- Standby status check every 3 s instead of 10 s, so pressing the button shows as running within a few seconds.
- Speed level 3 (2400 rpm) confirmed on a real mini.

## 0.1.0

First release.

- Watches a Theragun over Bluetooth Low Energy, only while the gun is switched on: battery, charging, running, speed, percussions per minute, last session, last used, used today.
- Tested on the Theragun mini (2nd gen). Pro, Elite and Prime use the same protocol but are untested.
- Discovery through Home Assistant Bluetooth (local proxies work), manual pick, and an option for the "Needs charge" level.
- The link is released at Home Assistant shutdown, after five minutes of standby, and on demand with `therafree.release_link`.
- Live values (motor speed, pressure) are delivered to the card over a WebSocket subscription and never written to the recorder.
- Brand images and the `therafree-card` dashboard card are served by the integration.
