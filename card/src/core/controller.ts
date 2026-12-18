/** The card's brain, with no Lit in it: finds the gun, keeps the live subscription and the history while the card is on screen, and builds the view.
 *  Nothing runs while the card is off screen: no subscription, no history request, no timer. */
import { ENTITY_KEYS, LIST_MESSAGE, SUBSCRIBE_MESSAGE } from "./contract.ts";
import type { DeviceInfo, LiveSnapshot } from "./contract.ts";
import { normaliseConfig } from "./config.ts";
import type { TheraFreeConfig } from "./config.ts";
import type { Hass } from "./hass.ts";
import { dailyUse, firstDay } from "./history.ts";
import type { DayUse, HistoryPoint } from "./history.ts";
import { buildView } from "./model.ts";
import type { DeviceView } from "./model.ts";

/** How long a fetched history is reused before it is asked for again. */
export const HISTORY_MAX_AGE = 10 * 60_000;
/** The shortest gap between two history requests, however often the gun changes state. */
export const HISTORY_MIN_GAP = 60_000;

export interface Deps {
  now: () => number;
}

export type Listener = () => void;

/** The devices as the entity registry knows them, for an integration that cannot answer `therafree/list`: grouped by device, keys read off the entity ids. */
export function devicesFromRegistry(hass: Hass): DeviceInfo[] {
  const byDevice = new Map<string, DeviceInfo>();
  for (const entry of Object.values(hass.entities ?? {})) {
    if (!entry || entry.platform !== "therafree") continue;
    const key = [...ENTITY_KEYS].sort((a, b) => b.length - a.length).find((k) => entry.entity_id.endsWith(`_${k}`));
    if (!key) continue;
    const id = entry.device_id ?? "";
    let device = byDevice.get(id);
    if (!device) {
      device = { entry_id: id, title: "Theragun", address: "", model: "", entity_ids: {} };
      byDevice.set(id, device);
    }
    device.entity_ids[key] = entry.entity_id;
  }
  return [...byDevice.values()];
}

/** The device a card setting points at: by entry id or by name; the first one when the setting is empty or matches nothing is not guessed. */
export function pickDevice(devices: DeviceInfo[], wanted: string | undefined): DeviceInfo | undefined {
  if (!wanted) return devices[0];
  const lower = wanted.trim().toLowerCase();
  return devices.find((d) => d.entry_id === wanted || d.title.toLowerCase() === lower || d.address.toLowerCase() === lower);
}

export class TheraController {
  config: TheraFreeConfig = normaliseConfig(undefined);
  hass: Hass | undefined;
  devices: DeviceInfo[] | undefined;
  live: LiveSnapshot | undefined;
  history: DayUse[] | undefined;
  historyError = false;

  private readonly listeners = new Set<Listener>();
  private readonly deps: Deps;
  private active = false;
  private listing = false;
  private stopLive: (() => void | Promise<void>) | undefined;
  private liveFor: string | undefined;
  private liveToken = 0;
  private historyAt = 0;
  private historyKey = "";
  private historyFor: string | undefined;
  private fetching = false;

  constructor(deps: Partial<Deps> = {}) {
    this.deps = { now: deps.now ?? (() => Date.now()) };
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const listener of [...this.listeners]) listener();
  }

  setConfig(config: Partial<TheraFreeConfig> | undefined): void {
    this.config = normaliseConfig(config);
    this.sync();
    this.emit();
  }

  setHass(hass: Hass): void {
    this.hass = hass;
    this.sync();
    this.emit();
  }

  /** Called with whether the card is on screen and attached. */
  setActive(active: boolean): void {
    if (this.active === active) return;
    this.active = active;
    this.sync();
    this.emit();
  }

  get device(): DeviceInfo | undefined {
    return this.devices ? pickDevice(this.devices, this.config.device) : undefined;
  }

  /** True while the device list has not arrived yet. */
  get loading(): boolean {
    return this.devices === undefined;
  }

  get view(): DeviceView {
    return buildView({ device: this.device, states: this.hass?.states ?? {}, live: this.live });
  }

  dispose(): void {
    this.active = false;
    this.stopSubscription();
    this.listeners.clear();
  }

  /** Starts or stops what the current state (active, config, hass) calls for. */
  private sync(): void {
    if (!this.hass) return;
    if (!this.active) {
      this.stopSubscription();
      return;
    }
    if (this.devices === undefined && !this.listing) void this.loadList();
    const device = this.device;
    if (!device) return;
    if (this.liveFor !== device.entry_id) {
      this.stopSubscription();
      if (device.entry_id) void this.startSubscription(device.entry_id);
    }
    if (this.config.show_history !== false) void this.loadHistory(device);
  }

  private async loadList(): Promise<void> {
    const hass = this.hass;
    if (!hass) return;
    this.listing = true;
    try {
      this.devices = await hass.callWS<DeviceInfo[]>({ type: LIST_MESSAGE });
    } catch {
      this.devices = devicesFromRegistry(hass);
    } finally {
      this.listing = false;
    }
    this.sync();
    this.emit();
  }

  private async startSubscription(entryId: string): Promise<void> {
    const hass = this.hass;
    if (!hass?.connection) return;
    const token = ++this.liveToken;
    this.liveFor = entryId;
    try {
      const stop = await hass.connection.subscribeMessage<LiveSnapshot>(
        (snapshot) => {
          if (token !== this.liveToken) return;
          this.live = snapshot;
          this.emit();
        },
        { type: SUBSCRIBE_MESSAGE, entry_id: entryId },
      );
      if (token !== this.liveToken) await stop();
      else this.stopLive = stop;
    } catch {
      if (token === this.liveToken) this.liveFor = undefined;
    }
  }

  private stopSubscription(): void {
    this.liveToken++;
    const stop = this.stopLive;
    this.stopLive = undefined;
    this.liveFor = undefined;
    this.live = undefined;
    if (stop) void Promise.resolve(stop()).catch(() => undefined);
  }

  private async loadHistory(device: DeviceInfo): Promise<void> {
    const entity = device.entity_ids.running;
    const hass = this.hass;
    if (!entity || !hass || this.fetching) return;
    const now = this.deps.now();
    const key = hass.states[entity]?.last_changed ?? "";
    const age = now - this.historyAt;
    const sameDevice = this.historyFor === device.entry_id;
    const stale = !sameDevice || this.history === undefined || age > HISTORY_MAX_AGE || (key !== this.historyKey && age > HISTORY_MIN_GAP);
    if (!stale) return;
    this.fetching = true;
    try {
      const result = await hass.callWS<Record<string, HistoryPoint[]>>({
        type: "history/history_during_period",
        start_time: new Date(firstDay(now)).toISOString(),
        end_time: new Date(now).toISOString(),
        entity_ids: [entity],
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      });
      this.history = dailyUse(result[entity] ?? [], now);
      this.historyError = false;
    } catch {
      this.historyError = true;
    } finally {
      this.historyAt = now;
      this.historyKey = key;
      this.historyFor = device.entry_id;
      this.fetching = false;
    }
    this.emit();
  }
}
