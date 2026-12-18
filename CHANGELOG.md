# Changelog

## 0.1.0

First release.

- Watches a Theragun over Bluetooth Low Energy, only while the gun is switched on: battery, charging, running, speed, percussions per minute, last session, last used, used today.
- Tested on the Theragun mini (2nd gen). Pro, Elite and Prime use the same protocol but are untested.
- Discovery through Home Assistant Bluetooth (local proxies work), manual pick, and an option for the "Needs charge" level.
- The link is released at Home Assistant shutdown, after five minutes of standby, and on demand with `therafree.release_link`.
- Live values (motor speed, pressure) are delivered to the card over a WebSocket subscription and never written to the recorder.
- Brand images and the `therafree-card` dashboard card are served by the integration.
