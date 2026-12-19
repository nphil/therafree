/** `custom:therafree-card`: a Theragun at a glance. The drawn gun on one side and the facts on the other (stacked on a narrow card), live while the card is on
 *  screen. This element only hosts the screen: it hands the settings and Home Assistant's state to the controller, tells it when the card is visible, and draws. */
import { LitElement, css, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import { renderIcon } from "lucent-ha";
import type { TheraFreeConfig } from "./core/config.ts";
import { CARD_TYPE, normaliseConfig } from "./core/config.ts";
import { TheraController } from "./core/controller.ts";
import { ago, count, duration, minutes } from "./core/format.ts";
import type { Hass } from "./core/hass.ts";
import type { DayUse } from "./core/history.ts";
import { PRESSURE_SEGMENTS } from "./core/model.ts";
import type { ControlsView, DeviceView, Pill, Pressure } from "./core/model.ts";
import { gunStyles, gunSvg } from "./gun/gun.ts";
import { glyph } from "./ui/glyphs.ts";

export type { TheraFreeConfig };

const TICK_MS = 30_000;
const EMPTY_COPY = {
  nodevice: { heading: "No Theragun found", message: "Add the TheraFree integration in Settings, then turn the gun on once so Home Assistant can hear it.", icon: "mdi:bluetooth" },
  neverseen: { heading: "Waiting for your Theragun", message: "Turn the gun on. It appears here as soon as Home Assistant hears it.", icon: "mdi:bluetooth" },
  unavailable: { heading: "No data from TheraFree", message: "Home Assistant has no readings for this gun. Check the integration in Settings > Devices.", icon: "mdi:alert-circle-outline" },
} as const;

export class TheraFreeCard extends LitElement {
  static properties = { _tick: { state: true } };

  static styles = [
    gunStyles,
    css`
      :host { display: block; container: tf / inline-size; }
      ha-card { display: block; overflow: hidden; }
      *, *::before, *::after { box-sizing: border-box; }
      .card {
        --tf-accent: var(--lu-info, var(--primary-color, #2b7de9));
        --tf-warm: var(--lu-warning, #d98a1f);
        --pad: var(--lu-space-4, 16px);
        display: flex; flex-direction: column; gap: var(--lu-space-4, 16px);
        padding: var(--pad); min-width: 0;
        color: var(--lu-ink, var(--primary-text-color)); font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif);
      }
      .head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-width: 0; }
      h2 { margin: 0; flex: 1 1 8rem; min-width: 0; font-size: 1.125rem; line-height: 1.3; font-weight: 600; overflow-wrap: anywhere; }
      .pills { display: flex; flex-wrap: wrap; gap: 6px; }
      .pill {
        display: inline-flex; align-items: center; gap: 6px; min-height: 28px; padding: 2px 12px 2px 8px; border-radius: var(--lu-radius-pill, 999px);
        font-size: .8125rem; line-height: 1.25; font-weight: 600; white-space: nowrap; color: var(--lu-ink, var(--primary-text-color));
        background: color-mix(in srgb, var(--tone) 16%, transparent); border: 1px solid color-mix(in srgb, var(--tone) 36%, transparent);
      }
      .pill > * { flex: none; align-self: center; }
      .pill svg, .pill .icon { color: var(--tone); flex: none; width: 18px; height: 18px; --mdc-icon-size: 18px; }
      .pill[data-tone="neutral"] { --tone: var(--lu-ink-2, var(--secondary-text-color)); }
      .pill[data-tone="info"] { --tone: var(--tf-accent); }
      .pill[data-tone="live"] { --tone: var(--tf-accent); background: color-mix(in srgb, var(--tf-accent) 26%, transparent); }
      .pill[data-tone="positive"] { --tone: var(--lu-positive, #3a9a5b); }
      .pill[data-tone="warning"] { --tone: var(--tf-warm); }
      .body { display: flex; flex-direction: column; gap: var(--lu-space-4, 16px); min-width: 0; }
      .visual { display: grid; place-items: center; min-width: 0; padding: 4px 0; }
      .art { position: relative; width: min(100%, 15rem); aspect-ratio: 800 / 870; }
      .art img { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
      .art img.running { animation: tf-img var(--period, .4s) ease-in-out infinite; }
      .art[data-dim="1"] img { opacity: .5; filter: grayscale(.5); }
      @keyframes tf-img { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.2%); } }
      .facts { display: flex; flex-direction: column; gap: var(--lu-space-4, 16px); min-width: 0; }
      .battery { display: flex; flex-direction: column; gap: 8px; }
      .battery-line { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 10px; }
      .big { font-size: 2.25rem; line-height: 1.1; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: -.01em; }
      .big small { font-size: 1.125rem; font-weight: 600; margin-left: 1px; }
      .quiet { font-size: .875rem; line-height: 1.35; color: var(--lu-ink-2, var(--secondary-text-color)); overflow-wrap: anywhere; }
      .quiet .icon { display: inline-flex; vertical-align: -4px; width: 18px; height: 18px; --mdc-icon-size: 18px; }
      .bar { height: 10px; border-radius: 5px; background: var(--lu-track-off, color-mix(in srgb, var(--primary-text-color) 14%, transparent)); overflow: hidden; }
      .bar > i { display: block; height: 100%; border-radius: inherit; background: var(--tf-accent); min-width: 4px; }
      .low .bar > i { background: var(--tf-warm); }
      .low .big { color: var(--tf-warm); }
      .run { display: flex; flex-direction: column; gap: 10px; padding: 12px var(--lu-space-4, 16px); border-radius: var(--lu-radius-tile, 14px); background: var(--lu-tile, color-mix(in srgb, var(--primary-text-color) 5%, transparent)); border: 1px solid var(--lu-edge, var(--divider-color)); }
      .run-line { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 12px; }
      .run b { font-size: 1.375rem; line-height: 1.2; font-weight: 600; font-variant-numeric: tabular-nums; }
      .run b small { font-size: .875rem; font-weight: 500; color: var(--lu-ink-2, var(--secondary-text-color)); margin-left: 4px; }
      .meter { display: flex; flex-direction: column; gap: 8px; }
      .meter-line { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; }
      .meter-line b { font-size: 1.125rem; font-weight: 600; font-variant-numeric: tabular-nums; }
      .meter-line .word { margin-left: auto; font-size: .9375rem; font-weight: 600; }
      /* Six segments, lit from the left in the colour of the word; no transition, so the meter follows the head's pressure as it happens. */
      .segs { --seg: var(--tf-accent); display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 4px; }
      .segs i { display: block; height: 10px; border-radius: 5px; background: var(--lu-track-off, color-mix(in srgb, var(--primary-text-color) 14%, transparent)); }
      .segs i.on { background: var(--seg); }
      .segs[data-label="Low"] { --seg: color-mix(in srgb, var(--tf-accent) 70%, var(--lu-ink-2, var(--secondary-text-color))); }
      .segs[data-label="Optimal"] { --seg: var(--lu-positive, #3a9a5b); }
      .segs[data-label="High"] { --seg: var(--tf-warm); }
      .meter-line .word[data-label="Optimal"] { color: var(--lu-positive, #3a9a5b); }
      .meter-line .word[data-label="High"] { color: var(--tf-warm); }
      .meter-line .word[data-label="None"], .meter-line .word[data-label="Low"] { color: var(--lu-ink-2, var(--secondary-text-color)); }
      .ctl { display: flex; flex-direction: column; gap: 12px; padding: 12px var(--lu-space-4, 16px) var(--lu-space-4, 16px); border-radius: var(--lu-radius-tile, 14px); background: var(--lu-tile, color-mix(in srgb, var(--primary-text-color) 5%, transparent)); border: 1px solid var(--lu-edge, var(--divider-color)); min-width: 0; }
      .ctl-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; min-width: 0; }
      .ctl-row therafree-lu-segmented { flex: 1 1 11rem; }
      .ctl-row therafree-lu-button { flex: 1 1 7rem; }
      .hint { margin: -4px 0 0; }
      .rows { margin: 0; display: flex; flex-direction: column; }
      .row { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 12px; min-height: 44px; padding: 10px 0; border-top: 1px solid var(--lu-edge, var(--divider-color)); }
      .row dt { font-size: .9375rem; color: var(--lu-ink-2, var(--secondary-text-color)); }
      .row dd { margin: 0; font-size: 1rem; font-weight: 600; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
      .row dd.none { font-weight: 400; color: var(--lu-ink-3, var(--secondary-text-color)); }
      .week { container: wk / inline-size; display: flex; flex-direction: column; gap: 8px; padding-top: 12px; margin-top: -6px; border-top: 1px solid var(--lu-edge, var(--divider-color)); }
      .week h3 { margin: 0; font-size: .9375rem; font-weight: 500; color: var(--lu-ink-2, var(--secondary-text-color)); }
      .days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; align-items: end; }
      .day { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; }
      .day .well { width: 100%; max-width: 40px; height: 56px; display: flex; align-items: flex-end; justify-content: center; }
      .day .well i { display: block; width: 100%; border-radius: 6px; background: color-mix(in srgb, var(--tf-accent) 45%, transparent); min-height: 3px; }
      .day.today .well i { background: var(--tf-accent); }
      .day.zero .well i { background: var(--lu-track-off, color-mix(in srgb, var(--primary-text-color) 14%, transparent)); }
      .day .short { display: none; }
      @container wk (max-width: 15em) { .day .long { display: none; } .day .short { display: inline; } }
      .day span { font-size: .75rem; line-height: 1.2; color: var(--lu-ink-2, var(--secondary-text-color)); }
      .day.today span { color: var(--lu-ink, var(--primary-text-color)); font-weight: 600; }
      therafree-lu-state { display: block; }
      @container tf (min-width: 560px) {
        .card { --pad: 20px; gap: 20px; }
        .body { flex-direction: row; align-items: center; gap: 28px; }
        .visual { flex: 0 0 min(42%, 17rem); }
        .art { width: 100%; }
        .facts { flex: 1 1 0; }
      }
      @media (prefers-reduced-motion: reduce) { .art img.running { animation: none; } }
    `,
  ];

  static getStubConfig(hass?: Hass): TheraFreeConfig {
    void hass;
    return { type: CARD_TYPE };
  }

  static getConfigElement(): HTMLElement {
    return document.createElement("therafree-card-editor");
  }

  /** Public so the dev harness and tests can drive the card. */
  readonly controller = new TheraController();
  declare _tick: number;
  private observer: IntersectionObserver | undefined;
  private timer: ReturnType<typeof setInterval> | undefined;
  private stop: (() => void) | undefined;
  private frame = 0;

  constructor() {
    super();
    this._tick = 0;
    // A refused command is shown by Home Assistant's own toast, so it looks like every other message on the dashboard.
    this.controller.onError = (message) => this.dispatchEvent(new CustomEvent("hass-notification", { bubbles: true, composed: true, detail: { message, duration: 6000 } }));
  }

  setConfig(config: Partial<TheraFreeConfig>): void {
    this.controller.setConfig(normaliseConfig(config));
  }

  set hass(hass: Hass) {
    this.controller.setHass(hass);
  }

  getCardSize(): number {
    return 6;
  }

  getGridOptions(): Record<string, number> {
    return { columns: 12, rows: 6, min_columns: 6, min_rows: 4 };
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.stop = this.controller.subscribe(() => {
      if (this.frame) return;
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.requestUpdate();
      });
    });
    this.observer = new IntersectionObserver((entries) => this.setVisible(entries.at(-1)?.isIntersecting ?? false));
    this.observer.observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.observer?.disconnect();
    this.stop?.();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.setVisible(false);
  }

  /** Everything that runs on its own (the subscription, the history request, the "ago" clock) runs only while the card is on screen. */
  private setVisible(visible: boolean): void {
    this.controller.setActive(visible && this.isConnected);
    clearInterval(this.timer);
    this.timer = undefined;
    if (visible && this.isConnected) this.timer = setInterval(() => this._tick++, TICK_MS);
  }

  protected render(): TemplateResult {
    const c = this.controller;
    const view = c.view;
    const body = c.loading ? html`<therafree-lu-state kind="loading" variant="text" count="3" heading="Loading your Theragun"></therafree-lu-state>` : view.kind === "ready" ? this.facts(view) : this.empty(view);
    return html`<ha-card><therafree-lu-root mode="card"><div class="card ${view.low ? "low" : ""}">
      <div class="head"><h2>${view.title}</h2>${view.pills.length ? html`<div class="pills">${view.pills.map((p) => this.pill(p))}</div>` : nothing}</div>
      <div class="body"><div class="visual">${this.art(view)}</div>${body}</div>
    </div></therafree-lu-root></ha-card>`;
  }

  private pill(p: Pill): TemplateResult {
    return html`<span class="pill" data-tone=${p.tone}>${p.icon.startsWith("tf:") ? glyph(p.icon) : renderIcon(p.icon)}${p.label}</span>`;
  }

  private art(view: DeviceView): TemplateResult {
    const { config } = this.controller;
    const dim = view.kind !== "ready";
    const period = view.speed === 3 ? ".3s" : view.speed === 2 ? ".38s" : ".5s";
    if (config.image) {
      return html`<div class="art" data-dim=${dim ? "1" : "0"} style="--period:${period}"><img class=${view.phase === "running" ? "running" : ""} src=${config.image} alt="" style="object-fit:${config.image_fit ?? "contain"}" /></div>`;
    }
    return html`<div class="art">${gunSvg({ phase: view.phase, speed: view.speed, charging: view.charging, low: view.low, dim })}</div>`;
  }

  private empty(view: DeviceView): TemplateResult {
    const copy = EMPTY_COPY[view.kind as keyof typeof EMPTY_COPY];
    return html`<div class="facts"><therafree-lu-state kind="empty" compact heading=${copy.heading} message=${copy.message} icon=${copy.icon}></therafree-lu-state></div>`;
  }

  private facts(view: DeviceView): TemplateResult {
    const now = Date.now();
    const c = this.controller;
    const showWeek = c.config.show_history !== false;
    return html`<div class="facts">
      ${this.battery(view, now)}
      ${view.phase === "running" ? this.running(view) : nothing}
      ${view.controls ? this.controls(view.controls) : view.phase === "off" ? html`<p class="quiet hint">Switch the gun on to control it</p>` : nothing}
      <dl class="rows">
        ${this.row("Today", view.usedToday === undefined ? undefined : minutes(view.usedToday))}
        ${this.row("Last session", view.lastSession === undefined ? undefined : duration(view.lastSession))}
        ${this.row("Last used", view.lastUsed === undefined ? undefined : ago(view.lastUsed, now))}
      </dl>
      ${showWeek ? this.week(c.history, c.historyError, now) : nothing}
    </div>`;
  }

  private row(label: string, value: string | undefined): TemplateResult {
    return html`<div class="row"><dt>${label}</dt><dd class=${value === undefined ? "none" : ""}>${value ?? "No data yet"}</dd></div>`;
  }

  private battery(view: DeviceView, now: number): TemplateResult {
    if (view.battery === undefined) return html`<div class="battery"><div class="quiet">Battery not reported yet</div></div>`;
    const stale = view.phase === "off" && view.lastSeen !== undefined;
    return html`<div class="battery">
      <div class="battery-line"><span class="big">${view.battery}<small>%</small></span>
        ${view.charging ? nothing : stale ? html`<span class="quiet">As of ${ago(view.lastSeen!, now)}</span>` : nothing}</div>
      <div class="bar" role="meter" aria-label="Battery" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${view.battery}><i style="width:${view.battery}%"></i></div>
    </div>`;
  }

  private running(view: DeviceView): TemplateResult {
    return html`<div class="run">
      <div class="run-line"><span class="quiet">Percussions</span><b>${view.percussions === undefined ? "Not reported" : html`${count(view.percussions)}<small>per min</small>`}</b></div>
      ${view.pressure === undefined ? nothing : this.pressure(view.pressure)}
    </div>`;
  }

  private pressure(p: Pressure): TemplateResult {
    const text = `${p.pounds} lb`;
    return html`<div class="meter">
      <div class="meter-line"><span class="quiet">Pressure</span><b>${text}</b><span class="word" data-label=${p.label}>${p.label}</span></div>
      <div class="segs" data-label=${p.label} role="meter" aria-label="Pressure" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(p.percent)} aria-valuetext="${text}, ${p.label}">
        ${Array.from({ length: PRESSURE_SEGMENTS }, (_, i) => html`<i class=${i < p.lit ? "on" : ""}></i>`)}
      </div>
    </div>`;
  }

  /** The slider sends when the finger lifts (`lu-change`), never while it moves; the presets and Start or Stop send at once. */
  private controls(c: ControlsView): TemplateResult {
    const controller = this.controller;
    const options = c.presets.map((rpm, i) => ({ value: String(rpm), label: String(i + 1), count: rpm }));
    return html`<div class="ctl">
      <therafree-lu-slider label="Speed" unit="rpm" min=${c.min} max=${c.max} step=${c.step} .value=${live(c.rpm)}
        @lu-change=${(e: CustomEvent<{ value: number }>) => void controller.setSpeed(e.detail.value)}></therafree-lu-slider>
      <div class="ctl-row">
        <therafree-lu-segmented label="Speed preset" .options=${options} .value=${live(c.preset === undefined ? "" : String(c.presets[c.preset - 1]))}
          @lu-change=${(e: CustomEvent<{ value: string }>) => void controller.setSpeed(Number(e.detail.value))}></therafree-lu-segmented>
        ${c.running
          ? html`<therafree-lu-button kind="secondary" icon="mdi:stop" label="Stop" @click=${() => void controller.stop()}></therafree-lu-button>`
          : html`<therafree-lu-button kind="primary" icon="mdi:play" label="Start" @click=${() => void controller.start()}></therafree-lu-button>`}
      </div>
    </div>`;
  }

  private week(history: DayUse[] | undefined, failed: boolean, now: number): TemplateResult {
    if (!history) return html`<div class="week"><h3>Last 7 days</h3>${failed ? html`<div class="quiet">History is not available right now.</div>` : html`<therafree-lu-state kind="loading" variant="text" count="1" heading="Loading history"></therafree-lu-state>`}</div>`;
    const top = Math.max(1, ...history.map((d) => d.minutes));
    const today = new Date(now).setHours(0, 0, 0, 0);
    return html`<div class="week"><h3>Last 7 days</h3><div class="days" role="list">
      ${history.map((d) => {
        const date = new Date(d.day);
        const label = date.toLocaleDateString(undefined, { weekday: "short" });
        const high = Math.max(0, Math.round((d.minutes / top) * 56));
        return html`<div class="day ${d.day === today ? "today" : ""} ${d.minutes < 0.5 ? "zero" : ""}" role="listitem" aria-label="${date.toLocaleDateString(undefined, { weekday: "long" })}: ${d.minutes < 0.5 ? "not used" : minutes(Math.round(d.minutes))}">
          <div class="well" title="${label}: ${d.minutes < 0.5 ? "not used" : minutes(Math.round(d.minutes))}"><i style="height:${d.minutes < 0.5 ? 3 : Math.max(5, high)}px"></i></div><span class="long" aria-hidden="true">${label}</span><span class="short" aria-hidden="true">${date.toLocaleDateString(undefined, { weekday: "narrow" })}</span></div>`;
      })}
    </div></div>`;
  }
}

if (!customElements.get("therafree-card")) customElements.define("therafree-card", TheraFreeCard);
