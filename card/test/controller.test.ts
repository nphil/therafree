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

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function live(scenario: Parameters<FakeHass["setScenario"]>[0] = "running2") {
  const made = make(scenario);
  made.c.setActive(true);
  await settle();
  return made;
}

test("setting the speed calls the Speed number once and shows it at once", async () => {
  const { hass, c } = await live();
  hass.serviceDelay = 20;
  hass.statusDelay = 40;
  const done = c.setSpeed(2250);
  assert.equal(c.view.percussions, 2250); // before Home Assistant has answered
  assert.equal(c.view.pills[0].label, "Running 2,250 rpm");
  await done;
  assert.deepEqual(hass.serviceCalls.map((s) => [s.call, s.data, s.target]), [["number.set_value", { value: 2250 }, { entity_id: DEVICE.entity_ids.set_speed }]]);
  assert.equal(c.view.percussions, 2250); // acknowledged, still waiting for the gun's next reply
  await wait(80);
  assert.equal(c.live?.setpoint_rpm, 2250); // the real reply arrived and took over
  assert.equal(c.view.percussions, 2250);
});

test("start uses the integration's last speed, stop sends the switch off", async () => {
  const { hass, c } = await live("idle");
  await c.start();
  await settle();
  assert.deepEqual(hass.serviceCalls.map((s) => [s.call, s.target]), [["switch.turn_on", { entity_id: DEVICE.entity_ids.motor }]]);
  assert.equal(c.view.phase, "running");
  assert.equal(c.view.percussions, 1750);
  await c.stop();
  await settle();
  assert.equal(hass.serviceCalls.at(-1)?.call, "switch.turn_off");
  assert.equal(c.view.phase, "on");
});

test("start shows the remembered speed straight away", async () => {
  const { hass, c } = await live("idle");
  await c.setSpeed(2000);
  await c.stop();
  await settle();
  hass.statusDelay = 30;
  const done = c.start();
  assert.equal(c.view.percussions, 2000);
  await done;
});

test("a refused command is taken back and reported once", async () => {
  const { hass, c } = await live();
  const messages: string[] = [];
  c.onError = (m) => messages.push(m);
  hass.failWith = "The Theragun is not connected. Switch it on and try again.";
  const before = c.view.percussions;
  const done = c.setSpeed(2400);
  assert.equal(c.view.percussions, 2400);
  await done;
  assert.equal(c.view.percussions, before); // rolled back
  assert.deepEqual(messages, ["The Theragun is not connected. Switch it on and try again."]);
});

test("an error without a message still says something plain", async () => {
  const { hass, c } = await live();
  const messages: string[] = [];
  c.onError = (m) => messages.push(m);
  hass.callService = async () => { throw {}; };
  await c.stop();
  assert.deepEqual(messages, ["Could not reach the gun. Try again."]);
  assert.equal(c.view.phase, "running");
});

test("the latest command wins, and a late failure of an older one does not undo it", async () => {
  const { hass, c } = await live();
  c.onError = () => undefined;
  hass.serviceDelay = 10;
  hass.failWith = "nope";
  const first = c.setSpeed(1900);
  hass.serviceDelay = 40; // the second one is slower than the first, which fails
  const second = c.setSpeed(2300);
  await Promise.all([first, second]);
  assert.equal(c.view.percussions, 2300);
});

test("a command that nobody confirms stops being shown after a while", async () => {
  const hass = new FakeHass(() => NOW);
  hass.setScenario("idle");
  const c = new TheraController({ now: () => NOW, settleMs: 30 });
  c.setConfig({ type: "custom:therafree-card" });
  c.setHass(hass);
  c.setActive(true);
  await settle();
  hass.statusDelay = 10_000; // the gun never replies in time
  await c.setSpeed(2400);
  assert.equal(c.view.percussions, 2400);
  await wait(60);
  assert.equal(c.view.phase, "on"); // back to what the gun last said
  c.setActive(false);
});

test("without the entities (an older integration) a command does nothing", async () => {
  const { hass, c } = await live();
  c.devices = [{ ...DEVICE, entity_ids: { ...DEVICE.entity_ids, set_speed: undefined, motor: undefined } }];
  await c.setSpeed(2000);
  await c.start();
  await c.stop();
  assert.deepEqual(hass.serviceCalls, []);
});

test("the registry fallback tells the Speed number from the Speed sensor", () => {
  const { hass } = make();
  hass.entities = Object.fromEntries(Object.values(DEVICE.entity_ids).map((id) => [id!, { entity_id: id!, platform: "therafree", device_id: "dev1" }]));
  const [device] = devicesFromRegistry(hass);
  assert.equal(device.entity_ids.set_speed, "number.theragun_mini_speed");
  assert.equal(device.entity_ids.speed, "sensor.theragun_mini_speed");
  assert.equal(device.entity_ids.motor, "switch.theragun_mini_motor");
});
