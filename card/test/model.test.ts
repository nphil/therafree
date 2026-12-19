import assert from "node:assert/strict";
import { test } from "node:test";
import { buildView, nearestLevel, pressureOf } from "../src/core/model.ts";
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
  assert.deepEqual(v.pressure, { pounds: 20, percent: 80, lit: 5, label: "High" });
});

test("running without the live feed falls back to the entities", () => {
  const v = viewOf("running1").view(false);
  assert.equal(v.phase, "running");
  assert.equal(v.speed, 1);
  assert.equal(v.percussions, 1750);
  assert.equal(v.pressure, undefined);
  assert.equal(v.controls, undefined);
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
  const v = buildView({ device: DEVICE, states: hass.states, live: { ...LIVE, state: "running", speed_level: 9, setpoint_rpm: 2400, force: 5000 } });
  assert.equal(v.speed, 3);
  assert.equal(v.pressure?.percent, 100);
  assert.equal(v.pressure?.lit, 6);
});

const LIVE: LiveSnapshot = {
  connected: true, switched_on: true, state: "standby", speed_level: null, setpoint_rpm: null, live_rpm: null, force: 0, battery: 50, charging: false, last_seen: null,
  force_full_scale: 25, rpm_min: 1750, rpm_max: 2400, rpm_step: 50, rpm_presets: [1750, 2100, 2400], last_rpm: 2100,
};

test("the pressure meter reads like the app's: lb, six segments, None, Low, Optimal, High", () => {
  const read = (force: number, full = 25) => { const p = pressureOf(force, full); return [p.pounds, p.lit, p.label]; };
  assert.deepEqual(read(0), [0, 0, "None"]);
  assert.deepEqual(read(1), [1, 1, "Low"]);
  assert.deepEqual(read(7), [7, 2, "Low"]); // 28 % is still Low
  assert.deepEqual(read(8), [8, 2, "Optimal"]); // 32 %
  assert.deepEqual(read(12), [12, 3, "Optimal"]);
  assert.deepEqual(read(15), [15, 4, "Optimal"]); // exactly 60 %
  assert.deepEqual(read(16), [16, 4, "High"]);
  assert.deepEqual(read(40), [40, 6, "High"]); // past the scale: the number is real, the bar is full
  assert.deepEqual(read(12, 60), [12, 2, "Low"]); // the same force on a gun with a bigger scale
  assert.equal(pressureOf(10, 0).percent, (10 * 100) / 60); // an unknown scale falls back to 60
});

test("the meter scales by what the integration says, and shows pounds", () => {
  const v = buildView({ device: DEVICE, states: viewOf("running2").hass.states, live: { ...LIVE, state: "running", speed_level: 2, setpoint_rpm: 2100, force: 12, force_full_scale: 40 } });
  assert.equal(v.pressure?.percent, 30);
  assert.equal(v.pressure?.label, "Optimal");
});

test("a speed between the buttons' speeds says the rpm in the pill, a button's speed says its number", () => {
  const states = viewOf("running2").hass.states;
  const odd = buildView({ device: DEVICE, states, live: { ...LIVE, state: "running", speed_level: 1, setpoint_rpm: 1900 } });
  assert.equal(odd.pills[0].label, "Running 1,900 rpm");
  assert.equal(odd.speed, 1);
  const preset = buildView({ device: DEVICE, states, live: { ...LIVE, state: "running", speed_level: 3, setpoint_rpm: 2400 } });
  assert.equal(preset.pills[0].label, "Running speed 3");
});

test("controls show only while the gun is connected, with the preset highlighted when the speed is exactly one", () => {
  const states = viewOf("running2").hass.states;
  assert.equal(buildView({ device: DEVICE, states, live: { ...LIVE, connected: false, state: null } }).controls, undefined);
  assert.equal(buildView({ device: DEVICE, states, live: undefined }).controls, undefined);
  const idle = buildView({ device: DEVICE, states, live: LIVE }).controls!;
  assert.deepEqual([idle.running, idle.rpm, idle.startRpm, idle.preset], [false, 2100, 2100, undefined]); // stopped: the slider shows what Start will use
  const running = buildView({ device: DEVICE, states, live: { ...LIVE, state: "running", speed_level: 2, setpoint_rpm: 2100 } }).controls!;
  assert.deepEqual([running.running, running.rpm, running.preset], [true, 2100, 2]);
  const between = buildView({ device: DEVICE, states, live: { ...LIVE, state: "running", speed_level: 1, setpoint_rpm: 1900 } }).controls!;
  assert.deepEqual([between.rpm, between.preset], [1900, undefined]);
  assert.deepEqual([between.min, between.max, between.step], [1750, 2400, 50]);
  const old = { ...DEVICE, entity_ids: { ...DEVICE.entity_ids, set_speed: undefined, motor: undefined } };
  assert.equal(buildView({ device: old, states, live: LIVE }).controls, undefined); // an integration without the entities
});

test("a command is shown as done at once: start, change speed, stop", () => {
  const states = viewOf("off").hass.states;
  const idle = { device: DEVICE, states, live: LIVE };
  const starting = buildView({ ...idle, pending: 2100 });
  assert.deepEqual([starting.phase, starting.speed, starting.percussions, starting.pills[0].label], ["running", 2, 2100, "Running speed 2"]);
  assert.deepEqual([starting.controls?.running, starting.controls?.rpm, starting.controls?.preset], [true, 2100, 2]);
  const running = { ...idle, live: { ...LIVE, state: "running" as const, speed_level: 1, setpoint_rpm: 1750 } };
  assert.equal(buildView({ ...running, pending: 1900 }).pills[0].label, "Running 1,900 rpm");
  const stopping = buildView({ ...running, pending: 0 });
  assert.deepEqual([stopping.phase, stopping.speed, stopping.pressure, stopping.controls?.running, stopping.controls?.rpm], ["on", 0, undefined, false, 2100]);
  const unreachable = buildView({ ...idle, live: { ...LIVE, connected: false }, pending: 2100 });
  assert.deepEqual([unreachable.phase, unreachable.controls], ["on", undefined]); // nothing is faked for a gun that is not connected
});

test("nearestLevel", () => {
  assert.deepEqual([1750, 1900, 2000, 2100, 2300, 2400].map((r) => nearestLevel(r)), [1, 1, 2, 2, 3, 3]);
});
