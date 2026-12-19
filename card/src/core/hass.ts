/** The slice of Home Assistant's frontend `hass` object the card uses. Small and local so the core needs no Home Assistant types and a test can fake it. */

export interface HassState {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed?: string;
  last_updated?: string;
}

/** An entry of `hass.entities` (the frontend's entity registry display list). */
export interface HassEntityEntry {
  entity_id: string;
  platform?: string;
  device_id?: string | null;
  hidden?: boolean;
}

export interface HassConnection {
  subscribeMessage<T>(callback: (message: T) => void, subscribeMessage: { type: string; [key: string]: unknown }): Promise<() => void | Promise<void>>;
}

export interface Hass {
  states: Record<string, HassState | undefined>;
  entities?: Record<string, HassEntityEntry | undefined>;
  connection?: HassConnection;
  language?: string;
  callWS<T = unknown>(message: { type: string; [key: string]: unknown }): Promise<T>;
  /** Home Assistant's own service call; it rejects with the integration's error (its translated message). */
  callService(domain: string, service: string, data?: Record<string, unknown>, target?: { entity_id: string | string[] }): Promise<unknown>;
}

/** The states Home Assistant gives an entity that has no value. */
export const isUnknownState = (state: string | undefined | null): boolean => state === undefined || state === null || state === "unknown" || state === "unavailable" || state === "";
