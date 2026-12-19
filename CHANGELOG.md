# Changelog

## 0.2.3

- **Pressure follows small changes faster.** The smoothing now takes the median of the last three readings (was five), weighs new readings more and uses a 0.75 lb deadband (was 1 lb). A steady hand still reads within about 2 lb, a press shows within about 0.5 s, and a 2 to 3 lb change now shows within about a second.

## 0.2.2

- **Steadier pressure.** The gun's force reading jumps 2 to 4 lb between replies even under a steady hand. The integration now smooths it (median of the last five readings, an average, and a 1 lb deadband) so the card's meter holds still while you hold still. A press shows within about 0.75 s, and lifting the head reads 0 within about 0.5 s. The raw reading is still in the card's live data as `force_raw`.

## 0.2.1

- **Fix: switching the gun off and on again was not noticed.** Home Assistant only reports an advertisement whose content changed, and the gun's never changes, so a gun switched back on within a few minutes stayed "off" and was never connected (no live data, no controls on the card). TheraFree now also checks Home Assistant's latest advertisement for the gun every 2 s.

## 0.2.0

- **Control the motor.** New `Speed` number (1750 to 2400 rpm in steps of 50) and `Motor` switch. A speed set while the motor is stopped starts it; turning the switch on starts it at the speed you last used (1750 rpm the first time, remembered across restarts); off stops it. Both are available only while the gun is connected and never do anything otherwise: a call gets a clear error instead.
- **Live pressure.** The gun is now read four times a second while the motor runs (every 3 s in standby), so the card's pressure follows the head. Pressure is shown the way the Therabody app does: pounds, six segments and None, Low, Optimal or High, scaled for the model. Values still only go to the card, never to the recorder.
- **Card:** a speed slider (sends when you let go), speed buttons 1 to 3, Start and Stop, the new pressure meter, and the pill says "Running 1,900 rpm" for speeds between the buttons'. Controls appear only while the gun is connected; a refused command goes back and shows Home Assistant's toast.
- Status and control share one request at a time on the link; a control command that gets no reply fails that call but does not end the session.
- Speed control is tested on the Theragun mini (2nd gen) only; the same range is offered for the other models.
- The WebSocket snapshot gains `force_full_scale`, `rpm_min`, `rpm_max`, `rpm_step`, `rpm_presets` and `last_rpm`, and `force` is now documented as pounds.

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
