/** From the entities and the live snapshot to what the card shows: one pure function, so every state is tested without a browser.
 *
 *  The gun advertises only while it is on and sleeps a few minutes after it stops, so "off" is its normal state and not an outage: the battery
 *  and times keep their last-known value (the integration restores them) and the card says when they were last seen. Only the Charging entity
 *  goes unavailable while the gun is off. */
import type { DeviceInfo, LiveSnapshot } from "./contract.ts";
import type { HassState } from "./hass.ts";
import { isUnknownState } from "./hass.ts";
import { parseNumber, parseTime } from "./format.ts";

export type Kind = "nodevice" | "neverseen" | "unavailable" | "ready";
export type Phase = "off" | "on" | "running";
export type Tone = "neutral" | "positive" | "info" | "warning" | "live";

export interface Pill {
  label: string;
  tone: Tone;
  icon: string;
}

export interface DeviceView {
  kind: Kind;
  title: string;
  phase: Phase;
  /** 1 to 3 while running, otherwise 0. */
  speed: number;
  charging: boolean;
  low: boolean;
  /** Percent, or undefined when the gun has never reported one. */
  battery: number | undefined;
  /** When the gun was last seen (epoch ms); the card says "As of" for it only while the gun is off. */
  lastSeen: number | undefined;
  pills: Pill[];
  /** The speed it is set to, in percussions per minute. */
  percussions: number | undefined;
  /** 0 to 1 on the pressure meter; undefined while the gun is not running or does not report it. */
  pressure: number | undefined;
  usedToday: number | undefined;
  lastSession: number | undefined;
  lastUsed: number | undefined;
}

export interface ViewInput {
  device: DeviceInfo | undefined;
  states: Record<string, HassState | undefined>;
  live: LiveSnapshot | undefined;
}

/** The force bytes are unverified; this is the reading the meter treats as full. Only the meter's scale depends on it. */
export const FORCE_FULL = 1000;
export const SPEED_LEVELS = 3;

const EMPTY: DeviceView = {
  kind: "nodevice", title: "Theragun", phase: "off", speed: 0, charging: false, low: false, battery: undefined, lastSeen: undefined,
  pills: [], percussions: undefined, pressure: undefined, usedToday: undefined, lastSession: undefined, lastUsed: undefined,
};

export const emptyView = (kind: Kind, title = EMPTY.title): DeviceView => ({ ...EMPTY, kind, title });

export function buildView({ device, states, live }: ViewInput): DeviceView {
  if (!device) return emptyView("nodevice");
  const ids = device.entity_ids;
  const stateOf = (key: string): string | undefined => {
    const id = ids[key];
    return id ? states[id]?.state : undefined;
  };
  const gone = ["battery", "switched_on", "last_seen"].every((key) => {
    const s = stateOf(key);
    return s === undefined || s === "unavailable";
  });
  if (gone && !live?.connected) return emptyView("unavailable", device.title);

  const connected = live?.connected === true;
  const battery = pickBattery(live, stateOf("battery"));
  const lastSeen = parseTime(live?.last_seen) ?? parseTime(stateOf("last_seen"));
  const isOn = connected || live?.switched_on === true || stateOf("switched_on") === "on";
  if (!isOn && battery === undefined && lastSeen === undefined) return emptyView("neverseen", device.title);

  const liveRunning = live?.state === "running" || live?.state === "preset_running";
  const running = isOn && (connected ? liveRunning : stateOf("running") === "on");
  const level = live?.speed_level ?? parseNumber(stateOf("speed"));
  const speed = running ? Math.min(SPEED_LEVELS, Math.max(1, Math.round(level ?? 1))) : 0;
  const charging = live?.charging ?? (stateOf("charging") === "on");
  const low = stateOf("needs_charge") === "on";
  const phase: Phase = running ? "running" : isOn ? "on" : "off";
  const percussions = running ? (live?.setpoint_rpm ?? parseNumber(stateOf("percussions"))) ?? undefined : undefined;
  const force = running ? live?.force ?? undefined : undefined;

  const pills: Pill[] = [];
  if (phase === "running") pills.push({ label: `Running speed ${speed}`, tone: "live", icon: "tf:running" });
  else if (phase === "on") pills.push({ label: "On", tone: "info", icon: "tf:on" });
  else pills.push({ label: "Off", tone: "neutral", icon: "tf:off" });
  if (charging) pills.push({ label: "Charging", tone: "positive", icon: "mdi:lightning-bolt" });
  if (low && !charging) pills.push({ label: "Needs charge", tone: "warning", icon: "mdi:alert-circle-outline" });

  return {
    kind: "ready", title: device.title, phase, speed, charging, low, battery, lastSeen, pills, percussions,
    pressure: force === undefined ? undefined : Math.min(1, Math.max(0, force / FORCE_FULL)),
    usedToday: parseNumber(stateOf("used_today")),
    lastSession: parseNumber(stateOf("last_session")),
    lastUsed: parseTime(stateOf("last_used")),
  };
}

function pickBattery(live: LiveSnapshot | undefined, state: string | undefined): number | undefined {
  const value = live?.connected && typeof live.battery === "number" ? live.battery : parseNumber(state);
  return value === undefined ? undefined : Math.min(100, Math.max(0, Math.round(value)));
}

/** A state the card can show, or undefined: used by tests and the entity fallback. */
export const known = (state: string | undefined): string | undefined => (isUnknownState(state) ? undefined : state);
