/** What the integration promises the card (see `custom_components/therafree/websocket_api.py`): the device list, the live snapshot and the entity keys. */

/** The translation keys of the integration's entities, which are also the suffix of their unique ids. */
export const ENTITY_KEYS = [
  "battery", "speed", "percussions", "last_used", "last_session", "used_today", "last_seen", "signal",
  "switched_on", "running", "charging", "needs_charge", "set_speed", "motor",
] as const;
export type EntityKey = (typeof ENTITY_KEYS)[number];

/** The entity domain of each key, and the end of its entity id when that is not the key: the number is called "Speed" (like the level sensor), so its id ends in `_speed`. */
export const ENTITY_SHAPE: Record<EntityKey, { domain: string; suffix: string }> = {
  battery: { domain: "sensor", suffix: "battery" }, speed: { domain: "sensor", suffix: "speed" }, percussions: { domain: "sensor", suffix: "percussions" },
  last_used: { domain: "sensor", suffix: "last_used" }, last_session: { domain: "sensor", suffix: "last_session" }, used_today: { domain: "sensor", suffix: "used_today" },
  last_seen: { domain: "sensor", suffix: "last_seen" }, signal: { domain: "sensor", suffix: "signal" },
  switched_on: { domain: "binary_sensor", suffix: "switched_on" }, running: { domain: "binary_sensor", suffix: "running" },
  charging: { domain: "binary_sensor", suffix: "charging" }, needs_charge: { domain: "binary_sensor", suffix: "needs_charge" },
  set_speed: { domain: "number", suffix: "speed" }, motor: { domain: "switch", suffix: "motor" },
};

/** One entry of `therafree/list`. */
export interface DeviceInfo {
  entry_id: string;
  title: string;
  address: string;
  model: string;
  entity_ids: Partial<Record<string, string>>;
}

/** The payload of `therafree/subscribe` events. `live_rpm`, `force` and `charging` are null while the link is down; `force` is pounds of force.
 *  The last six fields describe the model and are the same whether or not the gun is connected. */
export interface LiveSnapshot {
  connected: boolean;
  switched_on: boolean;
  state: "standby" | "running" | "pause" | "preset_running" | "locked" | null;
  speed_level: number | null;
  setpoint_rpm: number | null;
  live_rpm: number | null;
  force: number | null;
  /** The gun's raw reading behind `force` (which is smoothed: median, average and a 1 lb deadband). */
  force_raw?: number | null;
  battery: number | null;
  charging: boolean | null;
  last_seen: string | null;
  /** Pounds of force that fill the pressure meter (the Therabody app's scale for this model). */
  force_full_scale: number;
  rpm_min: number;
  rpm_max: number;
  rpm_step: number;
  /** The speeds of buttons 1, 2 and 3. */
  rpm_presets: number[];
  /** The speed the Motor switch turns on at. */
  last_rpm: number;
}

export const LIST_MESSAGE = "therafree/list";
export const SUBSCRIBE_MESSAGE = "therafree/subscribe";
