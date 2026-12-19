/** From the entities and the live snapshot to what the card shows: one pure function, so every state is tested without a browser.
 *
 *  The gun advertises only while it is on and sleeps a few minutes after it stops, so "off" is its normal state and not an outage: the battery
 *  and times keep their last-known value (the integration restores them) and the card says when they were last seen. Only the Charging entity
 *  goes unavailable while the gun is off. */
import type { DeviceInfo, LiveSnapshot } from "./contract.ts";
import type { HassState } from "./hass.ts";
import { isUnknownState } from "./hass.ts";
import { count, parseNumber, parseTime } from "./format.ts";

export type Kind = "nodevice" | "neverseen" | "unavailable" | "ready";
export type Phase = "off" | "on" | "running";
export type Tone = "neutral" | "positive" | "info" | "warning" | "live";

export interface Pill {
  label: string;
  tone: Tone;
  icon: string;
}

/** The app's pressure meter: six segments, the force in pounds, and a word for how hard the head is pressed. */
export type PressureLabel = "None" | "Low" | "Optimal" | "High";
export interface Pressure {
  /** Pounds of force on the head. */
  pounds: number;
  /** Percent of the meter's full scale, 0 to 100. */
  percent: number;
  /** How many of the six segments are lit. */
  lit: number;
  label: PressureLabel;
}

/** What the speed controls show. Present only while the gun is connected. */
export interface ControlsView {
  /** Where the slider sits: the speed it is set to, or the speed Start will use while the motor is stopped. */
  rpm: number;
  running: boolean;
  min: number;
  max: number;
  step: number;
  /** Speeds of buttons 1, 2 and 3. */
  presets: number[];
  /** 1 to 3 when `rpm` is exactly a preset while running, otherwise undefined. */
  preset: number | undefined;
  /** What Start sets the motor to. */
  startRpm: number;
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
  /** The pressure meter; undefined while the gun is not running or does not report it. */
  pressure: Pressure | undefined;
  /** The speed controls; undefined unless the gun is connected (and the integration has the entities). */
  controls: ControlsView | undefined;
  usedToday: number | undefined;
  lastSession: number | undefined;
  lastUsed: number | undefined;
}

export interface ViewInput {
  device: DeviceInfo | undefined;
  states: Record<string, HassState | undefined>;
  live: LiveSnapshot | undefined;
  /** A speed the user just asked for and the gun has not confirmed (0 = stop): shown as if it had happened. */
  pending?: number | undefined;
}

export const SPEED_LEVELS = 3;
export const PRESSURE_SEGMENTS = 6;
/** The Therabody app's meter for a model it does not list. */
export const DEFAULT_FORCE_FULL_SCALE = 60;
const DEFAULT_PRESETS = [1750, 2100, 2400];
const DEFAULT_RANGE = { min: 1750, max: 2400, step: 50 };

/** The app's reading of a force: percent of the full scale; None at 0, Low under 30 %, Optimal from 30 to 60 %, High above. */
export function pressureOf(pounds: number, fullScale: number): Pressure {
  const full = fullScale > 0 ? fullScale : DEFAULT_FORCE_FULL_SCALE;
  const force = Math.max(0, pounds);
  const percent = Math.min(100, (force * 100) / full);
  const label: PressureLabel = force <= 0 ? "None" : percent < 30 ? "Low" : percent <= 60 ? "Optimal" : "High";
  return { pounds: Math.round(force), percent, lit: force <= 0 ? 0 : Math.min(PRESSURE_SEGMENTS, Math.ceil((percent / 100) * PRESSURE_SEGMENTS)), label };
}

/** The speed level 1 to 3 whose preset is nearest to `rpm`. */
export function nearestLevel(rpm: number, presets: readonly number[] = DEFAULT_PRESETS): number {
  let best = 0;
  presets.forEach((p, i) => { if (Math.abs(p - rpm) < Math.abs(presets[best]! - rpm)) best = i; });
  return Math.min(SPEED_LEVELS, best + 1);
}

const EMPTY: DeviceView = {
  kind: "nodevice", title: "Theragun", phase: "off", speed: 0, charging: false, low: false, battery: undefined, lastSeen: undefined,
  pills: [], percussions: undefined, pressure: undefined, controls: undefined, usedToday: undefined, lastSession: undefined, lastUsed: undefined,
};

export const emptyView = (kind: Kind, title = EMPTY.title): DeviceView => ({ ...EMPTY, kind, title });

export function buildView({ device, states, live, pending }: ViewInput): DeviceView {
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

  const presets = live?.rpm_presets?.length ? live.rpm_presets : DEFAULT_PRESETS;
  // A speed the user just chose is shown as if the gun already did it; the next reply from the gun settles it.
  const asked = connected ? pending : undefined;
  const liveRunning = live?.state === "running" || live?.state === "preset_running";
  const running = isOn && (asked !== undefined ? asked > 0 : connected ? liveRunning : stateOf("running") === "on");
  const level = asked ? nearestLevel(asked, presets) : live?.speed_level ?? parseNumber(stateOf("speed"));
  const speed = running ? Math.min(SPEED_LEVELS, Math.max(1, Math.round(level ?? 1))) : 0;
  const charging = live?.charging ?? (stateOf("charging") === "on");
  const low = stateOf("needs_charge") === "on";
  const phase: Phase = running ? "running" : isOn ? "on" : "off";
  const percussions = running ? (asked || (live?.setpoint_rpm ?? parseNumber(stateOf("percussions")))) ?? undefined : undefined;
  const force = running ? live?.force ?? undefined : undefined;

  const pills: Pill[] = [];
  // A speed between the buttons' speeds has no button number: say the rpm instead.
  if (phase === "running") pills.push({ label: percussions !== undefined && !presets.includes(percussions) ? `Running ${count(percussions)} rpm` : `Running speed ${speed}`, tone: "live", icon: "tf:running" });
  else if (phase === "on") pills.push({ label: "On", tone: "info", icon: "tf:on" });
  else pills.push({ label: "Off", tone: "neutral", icon: "tf:off" });
  if (charging) pills.push({ label: "Charging", tone: "positive", icon: "mdi:lightning-bolt" });
  if (low && !charging) pills.push({ label: "Needs charge", tone: "warning", icon: "mdi:alert-circle-outline" });

  return {
    kind: "ready", title: device.title, phase, speed, charging, low, battery, lastSeen, pills, percussions,
    pressure: force === undefined ? undefined : pressureOf(force, live?.force_full_scale ?? DEFAULT_FORCE_FULL_SCALE),
    controls: connected && live && ids.set_speed && ids.motor ? controlsOf(live, presets, running, percussions) : undefined,
    usedToday: parseNumber(stateOf("used_today")),
    lastSession: parseNumber(stateOf("last_session")),
    lastUsed: parseTime(stateOf("last_used")),
  };
}

function controlsOf(live: LiveSnapshot, presets: number[], running: boolean, rpm: number | undefined): ControlsView {
  const min = live.rpm_min ?? DEFAULT_RANGE.min;
  const startRpm = live.last_rpm ?? min;
  return {
    rpm: running && rpm !== undefined ? rpm : startRpm,
    running, min, max: live.rpm_max ?? DEFAULT_RANGE.max, step: live.rpm_step ?? DEFAULT_RANGE.step, presets, startRpm,
    preset: running && rpm !== undefined && presets.includes(rpm) ? presets.indexOf(rpm) + 1 : undefined,
  };
}

function pickBattery(live: LiveSnapshot | undefined, state: string | undefined): number | undefined {
  const value = live?.connected && typeof live.battery === "number" ? live.battery : parseNumber(state);
  return value === undefined ? undefined : Math.min(100, Math.max(0, Math.round(value)));
}

/** A state the card can show, or undefined: used by tests and the entity fallback. */
export const known = (state: string | undefined): string | undefined => (isUnknownState(state) ? undefined : state);
