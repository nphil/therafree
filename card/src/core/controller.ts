/** The card's brain, with no Lit in it: finds the gun, keeps the live subscription and the history while the card is on screen, and builds the view.
 *  Nothing runs while the card is off screen: no subscription, no history request, no timer. */
import { ENTITY_KEYS, ENTITY_SHAPE, LIST_MESSAGE, SUBSCRIBE_MESSAGE } from "./contract.ts";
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

/** How long a command the gun has acknowledged is shown as done before the real state takes over, if no reply from the gun settles it sooner. */
export const SETTLE_MAX = 2_000;

export interface Deps {
  now: () => number;
  settleMs: number;
}

/** A speed the user asked for (0 = stop) that the gun has not confirmed yet. */
interface Pending {
  rpm: number;
  token: number;
  /** Home Assistant accepted the command (the gun acknowledged it): the next reply from the gun shows the truth. */
  acknowledged: boolean;
}

export type Listener = () => void;

/** The devices as the entity registry knows them, for an integration that cannot answer `therafree/list`: grouped by device, keys read off the entity ids. */
export function devicesFromRegistry(hass: Hass): DeviceInfo[] {
  const byDevice = new Map<string, DeviceInfo>();
  for (const entry of Object.values(hass.entities ?? {})) {
    if (!entry || entry.platform !== "therafree") continue;
    const [domain] = entry.entity_id.split(".");
    const key = [...ENTITY_KEYS].sort((a, b) => ENTITY_SHAPE[b].suffix.length - ENTITY_SHAPE[a].suffix.length)
      .find((k) => ENTITY_SHAPE[k].domain === domain && entry.entity_id.endsWith(`_${ENTITY_SHAPE[k].suffix}`));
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
  /** Called with a plain-language message when a command fails (the card shows it as a toast). */
  onError: ((message: string) => void) | undefined;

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
  private pending: Pending | undefined;
  private commandToken = 0;
  private settleTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(deps: Partial<Deps> = {}) {
    this.deps = { now: deps.now ?? (() => Date.now()), settleMs: deps.settleMs ?? SETTLE_MAX };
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
    return buildView({ device: this.device, states: this.hass?.states ?? {}, live: this.live, pending: this.pending?.rpm });
  }

  /** Sets the motor speed (starts the motor when it is stopped), through the Speed number. */
  setSpeed(rpm: number): Promise<void> {
    const entity = this.device?.entity_ids.set_speed;
    return this.command(rpm, entity ? (hass) => hass.callService("number", "set_value", { value: rpm }, { entity_id: entity }) : undefined);
  }

  /** Starts the motor at the speed the integration remembers, through the Motor switch. */
  start(): Promise<void> {
    const entity = this.device?.entity_ids.motor;
    return this.command(this.live?.last_rpm ?? this.live?.rpm_min ?? 1750, entity ? (hass) => hass.callService("switch", "turn_on", {}, { entity_id: entity }) : undefined);
  }

  /** Stops the motor, through the Motor switch. */
  stop(): Promise<void> {
    const entity = this.device?.entity_ids.motor;
    return this.command(0, entity ? (hass) => hass.callService("switch", "turn_off", {}, { entity_id: entity }) : undefined);
  }

  /** Shows the new speed at once, sends it, and takes it back with a message when Home Assistant refuses. The latest command wins. */
  private async command(rpm: number, send: ((hass: Hass) => Promise<unknown>) | undefined): Promise<void> {
    const hass = this.hass;
    if (!hass || !send) return;
    const token = ++this.commandToken;
    clearTimeout(this.settleTimer);
    this.pending = { rpm, token, acknowledged: false };
    this.emit();
    try {
      await send(hass);
      if (this.pending?.token === token) {
        this.pending.acknowledged = true;
        this.settleTimer = setTimeout(() => this.settle(token), this.deps.settleMs);
      }
    } catch (error) {
      if (this.pending?.token === token) this.settle(token);
      this.onError?.(errorMessage(error));
    }
  }

  /** Drops the shown-as-done speed (the gun has answered, a command failed, or too long has passed) so the view follows the real state. */
  private settle(token: number): void {
    if (this.pending?.token !== token) return;
    clearTimeout(this.settleTimer);
    this.pending = undefined;
    this.emit();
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
          if (this.pending?.acknowledged) this.settle(this.pending.token);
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
    clearTimeout(this.settleTimer);
    this.pending = undefined;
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

/** A failed service call as one plain sentence: Home Assistant's own message (the integration translates it) or a short fallback. */
function errorMessage(error: unknown): string {
  const message = typeof error === "object" && error !== null && "message" in error ? String((error as { message: unknown }).message).trim() : "";
  return message || "Could not reach the gun. Try again.";
}
