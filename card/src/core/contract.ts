/** What the integration promises the card (see `custom_components/therafree/websocket_api.py`): the device list, the live snapshot and the entity keys. */

/** The translation keys of the integration's entities, which are also the suffix of their unique ids. */
export const ENTITY_KEYS = [
  "battery", "speed", "percussions", "last_used", "last_session", "used_today", "last_seen", "signal",
  "switched_on", "running", "charging", "needs_charge",
] as const;
export type EntityKey = (typeof ENTITY_KEYS)[number];

/** One entry of `therafree/list`. */
export interface DeviceInfo {
  entry_id: string;
  title: string;
  address: string;
  model: string;
  entity_ids: Partial<Record<string, string>>;
}

/** The payload of `therafree/subscribe` events. `live_rpm`, `force` and `charging` are null while the link is down. */
export interface LiveSnapshot {
  connected: boolean;
  switched_on: boolean;
  state: "standby" | "running" | "pause" | "preset_running" | "locked" | null;
  speed_level: number | null;
  setpoint_rpm: number | null;
  live_rpm: number | null;
  force: number | null;
  battery: number | null;
  charging: boolean | null;
  last_seen: string | null;
}

export const LIST_MESSAGE = "therafree/list";
export const SUBSCRIBE_MESSAGE = "therafree/subscribe";
