import assert from "node:assert/strict";
import { test } from "node:test";
import { TheraController, devicesFromRegistry, pickDevice } from "../src/core/controller.ts";
import { DEVICE, FakeHass } from "../dev/ha/fake-hass.ts";

const NOW = Date.parse("2026-12-17T12:00:00Z");
const settle = () => new Promise((r) => setTimeout(r, 5));

function make(scenario: Parameters<FakeHass["setScenario"]>[0] = "running2") {
  const hass = new FakeHass(() => NOW);
  hass.setScenario(scenario);
  const c = new TheraController({ now: () => NOW });
  c.setConfig({ type: "custom:therafree-card" });
  c.setHass(hass);
  return { hass, c };
}

test("nothing is requested while the card is off screen", async () => {
  const { hass, c } = make();
  await settle();
  assert.deepEqual(hass.calls, []);
  assert.equal(c.loading, true);
});

test("on screen it lists, subscribes and fetches history; off screen the subscription stops", async () => {
  const { hass, c } = make();
  c.setActive(true);
  await settle();
  assert.deepEqual([...new Set(hass.calls)].sort(), ["history/history_during_period", "therafree/list", "therafree/subscribe"]);
  assert.equal(c.view.kind, "ready");
  assert.equal(c.history?.length, 7);
  assert.ok(c.history![6].minutes > 0);
  const before = hass.calls.length;
  c.setActive(false);
  assert.equal(c.live, undefined);
  c.setHass(hass);
  await settle();
  assert.equal(hass.calls.length, before);
});

test("history is cached, and not fetched when the strip is off", async () => {
  const { hass, c } = make();
  c.setActive(true);
  await settle();
  c.setHass(hass);
  c.setHass(hass);
  await settle();
  assert.equal(hass.calls.filter((m) => m.startsWith("history")).length, 1);
  const off = make();
  off.c.setConfig({ type: "custom:therafree-card", show_history: false });
  off.c.setActive(true);
  await settle();
  assert.equal(off.hass.calls.filter((m) => m.startsWith("history")).length, 0);
});

test("an empty device list is the no-device state", async () => {
  const { c } = make("nodevice");
  c.setActive(true);
  await settle();
  assert.equal(c.view.kind, "nodevice");
});

test("pickDevice finds by entry id, by name, or the first", () => {
  const second = { ...DEVICE, entry_id: "b", title: "Theragun Pro", address: "11:22" };
  assert.equal(pickDevice([DEVICE, second], undefined), DEVICE);
  assert.equal(pickDevice([DEVICE, second], "b"), second);
  assert.equal(pickDevice([DEVICE, second], "theragun pro"), second);
  assert.equal(pickDevice([DEVICE, second], "missing"), undefined);
});

test("without therafree/list the devices come from the entity registry", async () => {
  const { hass } = make();
  hass.entities = Object.fromEntries(Object.values(DEVICE.entity_ids).map((id) => [id!, { entity_id: id!, platform: "therafree", device_id: "dev1" }]));
  const [device] = devicesFromRegistry(hass);
  assert.equal(device.entity_ids.last_session, DEVICE.entity_ids.last_session);
  assert.equal(device.entity_ids.battery, DEVICE.entity_ids.battery);
  assert.equal(device.entry_id, "dev1");
});
