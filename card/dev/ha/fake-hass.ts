/** A small stand-in for Home Assistant's `hass` that speaks TheraFree's contract: `therafree/list`, `therafree/subscribe` and the history call, plus
 *  the entity states of every scenario. Times are relative to `now`, so a screenshot always reads the same. */
import type { DeviceInfo, LiveSnapshot } from "../../src/core/contract.ts";
import { ENTITY_KEYS } from "../../src/core/contract.ts";
import type { Hass, HassState } from "../../src/core/hass.ts";

export const SCENARIOS = ["nodevice", "neverseen", "unavailable", "off", "idle", "running1", "running2", "running3", "charging", "low"] as const;
export type Scenario = (typeof SCENARIOS)[number];
export const isScenario = (value: string | null | undefined): value is Scenario => (SCENARIOS as readonly string[]).includes(value ?? "");

const MIN = 60_000;
const HOUR = 3_600_000;
const SLUG = "theragun_mini";
const DOMAIN: Record<string, string> = {
  battery: "sensor", speed: "sensor", percussions: "sensor", last_used: "sensor", last_session: "sensor", used_today: "sensor", last_seen: "sensor", signal: "sensor",
  switched_on: "binary_sensor", running: "binary_sensor", charging: "binary_sensor", needs_charge: "binary_sensor",
};

export const DEVICE: DeviceInfo = {
  entry_id: "01JTHERAFREE0000000000000",
  title: "Theragun mini",
  address: "AA:BB:CC:DD:EE:FF",
  model: "Theragun mini (2nd gen)",
  entity_ids: Object.fromEntries(ENTITY_KEYS.map((key) => [key, `${DOMAIN[key]}.${SLUG}_${key}`])),
};

interface Facts {
  on: boolean;
  level: number;
  battery: number | null;
  charging: boolean | "unavailable";
  low: boolean;
  seenAgo: number | null;
  usedToday: number | null;
  lastSessionSeconds: number | null;
  lastUsedAgo: number | null;
  force: number;
  unavailable?: boolean;
}

const BASE: Facts = { on: false, level: 0, battery: 58, charging: "unavailable", low: false, seenAgo: 3 * HOUR, usedToday: 21, lastSessionSeconds: 540, lastUsedAgo: 3 * HOUR, force: 0 };
const FACTS: Record<Exclude<Scenario, "nodevice">, Facts> = {
  neverseen: { ...BASE, battery: null, seenAgo: null, usedToday: null, lastSessionSeconds: null, lastUsedAgo: null },
  unavailable: { ...BASE, unavailable: true },
  off: BASE,
  idle: { ...BASE, on: true, battery: 80, charging: false, seenAgo: 0, lastUsedAgo: 40 * MIN },
  running1: { ...BASE, on: true, level: 1, battery: 64, charging: false, seenAgo: 0, usedToday: 9, lastSessionSeconds: 150, lastUsedAgo: 0, force: 260 },
  running2: { ...BASE, on: true, level: 2, battery: 64, charging: false, seenAgo: 0, usedToday: 14, lastSessionSeconds: 360, lastUsedAgo: 0, force: 520 },
  running3: { ...BASE, on: true, level: 3, battery: 64, charging: false, seenAgo: 0, usedToday: 18, lastSessionSeconds: 600, lastUsedAgo: 0, force: 780 },
  charging: { ...BASE, on: true, battery: 31, charging: true, seenAgo: 0, usedToday: 6, lastSessionSeconds: 240, lastUsedAgo: 25 * MIN },
  low: { ...BASE, battery: 12, low: true, seenAgo: 26 * HOUR, usedToday: 0, lastSessionSeconds: 420, lastUsedAgo: 26 * HOUR },
};
const RPM = [0, 1750, 2100, 2400];

const iso = (ms: number) => new Date(ms).toISOString();

/** Minutes of use on each of the six days before today (one evening session each); today's comes from the scenario. */
const WEEK = [12, 0, 25, 8, 0, 14, 0];

export class FakeHass implements Hass {
  states: Record<string, HassState | undefined> = {};
  entities: Hass["entities"] = {};
  language = "en";
  readonly calls: string[] = [];
  connection: Hass["connection"];
  private live: LiveSnapshot | undefined;
  private listeners = new Set<(snapshot: LiveSnapshot) => void>();
  scenario: Scenario = "off";
  historyDelay = 0;

  private readonly now: () => number;

  constructor(now: () => number = () => Date.now()) {
    this.now = now;
    this.connection = {
      subscribeMessage: async <T>(callback: (message: T) => void, message: { type: string; [key: string]: unknown }) => {
        this.calls.push(message.type);
        if (message.type !== "therafree/subscribe") throw new Error("unknown subscription");
        const push = callback as unknown as (snapshot: LiveSnapshot) => void;
        this.listeners.add(push);
        if (this.live) queueMicrotask(() => push(this.live!));
        return () => {
          this.listeners.delete(push);
        };
      },
    };
  }

  /** Switches the scenario: new entity states and a new live snapshot pushed to subscribers. */
  setScenario(scenario: Scenario): void {
    this.scenario = scenario;
    this.states = {};
    this.live = undefined;
    if (scenario === "nodevice") return;
    const f = FACTS[scenario];
    const now = this.now();
    const put = (key: string, state: string, attributes: Record<string, unknown> = {}) => {
      const id = DEVICE.entity_ids[key]!;
      this.states[id] = { entity_id: id, state: f.unavailable ? "unavailable" : state, attributes, last_changed: iso(now - (f.lastUsedAgo ?? 0)) };
    };
    const num = (value: number | null) => (value === null ? "unknown" : String(value));
    put("battery", num(f.battery), { unit_of_measurement: "%" });
    put("speed", f.on && f.level ? String(f.level) : "unknown");
    put("percussions", f.on && f.level ? String(RPM[f.level]) : "unknown", { unit_of_measurement: "rpm" });
    put("last_used", f.lastUsedAgo === null ? "unknown" : iso(now - f.lastUsedAgo));
    put("last_session", num(f.lastSessionSeconds), { unit_of_measurement: "s" });
    put("used_today", num(f.usedToday), { unit_of_measurement: "min" });
    put("last_seen", f.seenAgo === null ? "unknown" : iso(now - f.seenAgo));
    put("signal", f.on ? "-58" : "unknown");
    put("switched_on", f.on ? "on" : "off");
    put("running", f.level ? "on" : "off");
    put("charging", f.charging === "unavailable" ? "unavailable" : f.charging ? "on" : "off");
    put("needs_charge", f.low ? "on" : "off");
    // The charging entity really is unavailable while the gun is off; the others keep their last value.
    if (f.charging === "unavailable" && !f.unavailable) this.states[DEVICE.entity_ids.charging!]!.state = "unavailable";
    this.live = {
      connected: f.on,
      switched_on: f.on,
      state: f.on ? (f.level ? "running" : "standby") : null,
      speed_level: f.level || null,
      setpoint_rpm: f.on ? RPM[f.level] || null : null,
      live_rpm: f.level ? RPM[f.level] - 22 : null,
      force: f.on ? f.force : null,
      battery: f.battery,
      charging: f.on ? f.charging === true : null,
      last_seen: f.seenAgo === null ? null : iso(now - f.seenAgo),
    };
    for (const push of this.listeners) push(this.live);
  }

  async callWS<T>(message: { type: string; [key: string]: unknown }): Promise<T> {
    this.calls.push(message.type);
    if (message.type === "therafree/list") return (this.scenario === "nodevice" ? [] : [DEVICE]) as T;
    if (message.type === "history/history_during_period") {
      if (this.historyDelay) await new Promise((r) => setTimeout(r, this.historyDelay));
      return { [DEVICE.entity_ids.running!]: this.history() } as T;
    }
    throw new Error(`unknown message ${message.type}`);
  }

  /** `minimal_response` points: one on and one off per used day; today's session is open while the gun runs. */
  private history(): Array<{ s: string; lu: number }> {
    const now = this.now();
    const points: Array<{ s: string; lu: number }> = [];
    const today = new Date(now).setHours(0, 0, 0, 0);
    WEEK.slice(0, 6).forEach((minutes, i) => {
      if (!minutes) return;
      const day = new Date(today);
      day.setDate(day.getDate() - (6 - i));
      const start = day.getTime() + 18 * HOUR + 15 * MIN;
      if (start + minutes * MIN > now) return;
      points.push({ s: "on", lu: start / 1000 }, { s: "off", lu: (start + minutes * MIN) / 1000 });
    });
    const f = this.scenario === "nodevice" ? undefined : FACTS[this.scenario];
    if (f?.level) points.push({ s: "on", lu: (now - (f.usedToday ?? 0) * MIN) / 1000 });
    else if (f?.usedToday && f.lastUsedAgo !== null) {
      const end = now - f.lastUsedAgo;
      if (end - f.usedToday * MIN >= today) points.push({ s: "on", lu: (end - f.usedToday * MIN) / 1000 }, { s: "off", lu: end / 1000 });
    }
    return points;
  }
}
