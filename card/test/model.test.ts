import assert from "node:assert/strict";
import { test } from "node:test";
import { buildView } from "../src/core/model.ts";
import type { LiveSnapshot } from "../src/core/contract.ts";
import { DEVICE, FakeHass, SCENARIOS } from "../dev/ha/fake-hass.ts";
import type { Scenario } from "../dev/ha/fake-hass.ts";

const NOW = Date.parse("2026-12-17T12:00:00Z");

function viewOf(scenario: Scenario) {
  const hass = new FakeHass(() => NOW);
  hass.setScenario(scenario);
  let live: LiveSnapshot | undefined;
  void hass.connection!.subscribeMessage<LiveSnapshot>((s) => (live = s), { type: "therafree/subscribe", entry_id: DEVICE.entry_id });
  return { hass, view: (withLive = true) => buildView({ device: scenario === "nodevice" ? undefined : DEVICE, states: hass.states, live: withLive ? live : undefined }) };
}

test("every scenario builds a view", () => {
  for (const s of SCENARIOS) assert.ok(viewOf(s).view());
});

test("no device, never seen and unavailable are honest empty states", () => {
  assert.equal(viewOf("nodevice").view().kind, "nodevice");
  assert.equal(viewOf("neverseen").view().kind, "neverseen");
  assert.equal(viewOf("unavailable").view().kind, "unavailable");
});

test("off keeps the last-known battery and says when it was seen", async () => {
  const v = viewOf("off").view(false);
  assert.equal(v.phase, "off");
  assert.equal(v.battery, 58);
  assert.equal(NOW - (v.lastSeen ?? 0), 3 * 3_600_000);
  assert.deepEqual(v.pills.map((p) => p.label), ["Off"]);
  assert.equal(v.pressure, undefined);
  assert.equal(v.percussions, undefined);
});

test("running shows the speed, the set rpm and a pressure meter", async () => {
  const { view } = viewOf("running3");
  await Promise.resolve();
  const v = view();
  assert.equal(v.phase, "running");
  assert.equal(v.speed, 3);
  assert.equal(v.percussions, 2400);
  assert.equal(v.pills[0].label, "Running speed 3");
  assert.ok(v.pressure! > 0 && v.pressure! <= 1);
});

test("running without the live feed falls back to the entities", () => {
  const v = viewOf("running1").view(false);
  assert.equal(v.phase, "running");
  assert.equal(v.speed, 1);
  assert.equal(v.percussions, 1750);
  assert.equal(v.pressure, undefined);
});

test("charging adds a pill; the unavailable Charging entity is just not charging", () => {
  const charging = viewOf("charging").view(false);
  assert.equal(charging.charging, true);
  assert.deepEqual(charging.pills.map((p) => p.label), ["On", "Charging"]);
  assert.equal(viewOf("off").view(false).charging, false);
});

test("low battery is flagged from Needs charge, and not while charging", () => {
  const low = viewOf("low").view(false);
  assert.equal(low.low, true);
  assert.deepEqual(low.pills.map((p) => p.label), ["Off", "Needs charge"]);
});

test("a speed outside 1 to 3 is clamped", () => {
  const { hass } = viewOf("running2");
  const v = buildView({ device: DEVICE, states: hass.states, live: { connected: true, switched_on: true, state: "running", speed_level: 9, setpoint_rpm: 2400, live_rpm: null, force: 5000, battery: 50, charging: false, last_seen: null } });
  assert.equal(v.speed, 3);
  assert.equal(v.pressure, 1);
});
