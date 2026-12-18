/** The card's visual editor: which gun, a picture of your own, and the 7-day strip. The same settings as the YAML. */
import { LitElement, css, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { renderIcon } from "lucent-ha";
import { normaliseConfig } from "../core/config.ts";
import type { TheraFreeConfig } from "../core/config.ts";
import { LIST_MESSAGE } from "../core/contract.ts";
import type { DeviceInfo } from "../core/contract.ts";
import { devicesFromRegistry } from "../core/controller.ts";
import type { Hass } from "../core/hass.ts";
import { ImportError, importImage } from "./image-import.ts";

export class TheraFreeCardEditor extends LitElement {
  static properties = { _config: { state: true }, _devices: { state: true }, _error: { state: true }, _busy: { state: true } };
  static styles = css`
    :host { display: block; }
    *, *::before, *::after { box-sizing: border-box; }
    .form { display: flex; flex-direction: column; gap: 16px; padding: 4px 0 8px; color: var(--lu-ink, var(--primary-text-color)); font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif); }
    label.text, .group { display: flex; flex-direction: column; gap: 6px; font-size: .875rem; font-weight: 600; }
    small { font-weight: 400; color: var(--lu-ink-2, var(--secondary-text-color)); font-size: .8125rem; line-height: 1.4; }
    .field { min-height: 48px; border-radius: var(--lu-radius-control, 12px); border: 1px solid var(--lu-edge, var(--divider-color)); background: var(--lu-tile, var(--card-background-color)); color: inherit; font: inherit; font-size: 1rem; font-weight: 400; padding: 0 12px; min-width: 0; width: 100%; }
    .buttons { display: flex; flex-wrap: wrap; gap: 8px; }
    button.btn { min-height: 48px; padding: 0 16px; display: inline-flex; align-items: center; gap: 8px; border-radius: var(--lu-radius-control, 12px); border: 1px solid var(--lu-edge, var(--divider-color)); background: var(--lu-tile, transparent); color: inherit; font: inherit; font-size: .9375rem; font-weight: 600; cursor: pointer; }
    button.btn:disabled { opacity: .5; cursor: default; }
    button.btn .icon, button.btn ha-icon { width: 20px; height: 20px; --mdc-icon-size: 20px; }
    .seg { display: flex; gap: 4px; padding: 4px; border: 1px solid var(--lu-edge, var(--divider-color)); border-radius: 999px; }
    .seg button { flex: 1 1 0; min-height: 44px; border: 0; border-radius: 999px; background: transparent; color: var(--lu-ink-2, var(--secondary-text-color)); font: inherit; font-weight: 600; cursor: pointer; }
    .seg button[aria-checked="true"] { background: var(--lu-glass-raised, color-mix(in srgb, var(--primary-color) 18%, transparent)); color: var(--lu-ink, var(--primary-text-color)); box-shadow: inset 0 0 0 1px var(--primary-color); }
    .preview { display: flex; align-items: center; gap: 12px; }
    .preview .frame { width: 96px; aspect-ratio: 800 / 870; border: 1px solid var(--lu-edge, var(--divider-color)); border-radius: var(--lu-radius-tile, 12px); overflow: hidden; flex: none; background: var(--lu-tile, transparent); }
    .preview img { width: 100%; height: 100%; display: block; }
    .switchrow { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; }
    .switchrow span { display: flex; flex-direction: column; gap: 2px; font-size: .9375rem; font-weight: 600; min-width: 0; }
    .switch { flex: none; position: relative; width: 52px; height: 32px; border-radius: 16px; border: 0; padding: 0; background: var(--lu-track-off, color-mix(in srgb, var(--primary-text-color) 24%, transparent)); cursor: pointer; }
    .switch::before { content: ""; position: absolute; inset: -8px -4px; }
    .switch::after { content: ""; position: absolute; top: 4px; left: 4px; width: 24px; height: 24px; border-radius: 50%; background: var(--text-primary-color, #fff); transition: transform 160ms ease; }
    .switch[aria-checked="true"] { background: var(--primary-color); }
    .switch[aria-checked="true"]::after { transform: translateX(20px); }
    .error { color: var(--error-color, #db4437); font-size: .875rem; font-weight: 500; }
    @media (prefers-reduced-motion: reduce) { .switch::after { transition: none; } }
  `;

  declare _config: TheraFreeConfig;
  declare _devices: DeviceInfo[] | undefined;
  declare _error: string;
  declare _busy: boolean;
  private hassRef: Hass | undefined;
  private listing = false;

  constructor() {
    super();
    this._config = normaliseConfig(undefined);
    this._devices = undefined;
    this._error = "";
    this._busy = false;
  }

  setConfig(config: Partial<TheraFreeConfig>): void {
    this._config = normaliseConfig(config);
  }

  set hass(hass: Hass) {
    this.hassRef = hass;
    if (!this._devices && !this.listing) void this.load(hass);
  }

  private async load(hass: Hass): Promise<void> {
    this.listing = true;
    try {
      this._devices = await hass.callWS<DeviceInfo[]>({ type: LIST_MESSAGE });
    } catch {
      this._devices = devicesFromRegistry(hass);
    } finally {
      this.listing = false;
    }
  }

  private change(patch: Partial<TheraFreeConfig>): void {
    this._config = normaliseConfig({ ...this._config, ...patch });
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
  }

  private async pick(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    this._busy = true;
    this._error = "";
    try {
      this.change({ image: await importImage(file), image_fit: this._config.image_fit ?? "contain" });
    } catch (error) {
      this._error = error instanceof ImportError ? error.message : "The picture could not be imported.";
    } finally {
      this._busy = false;
    }
  }

  protected render(): TemplateResult {
    const config = this._config;
    const devices = this._devices ?? [];
    const chosen = devices.find((d) => d.entry_id === config.device || d.title === config.device)?.entry_id ?? (config.device ?? "");
    return html`<therafree-lu-root mode="card"><div class="form">
      <label class="text">Gun
        <select class="field" .value=${chosen} @change=${(e: Event) => this.change({ device: (e.target as HTMLSelectElement).value })}>
          <option value="">${devices.length > 1 ? "First gun" : devices[0]?.title ?? "First gun"}</option>
          ${devices.map((d) => html`<option value=${d.entry_id} ?selected=${d.entry_id === chosen}>${d.title}</option>`)}
          ${config.device && !devices.some((d) => d.entry_id === chosen) ? html`<option value=${config.device} selected>${config.device}</option>` : nothing}
        </select>
        ${devices.length === 0 && this._devices ? html`<small>No Theragun found. Add the TheraFree integration first.</small>` : nothing}
      </label>
      <div class="group">Picture
        ${config.image ? html`<div class="preview"><div class="frame"><img alt="" src=${config.image} style="object-fit:${config.image_fit ?? "contain"}" /></div><small>Your picture replaces the drawn gun.</small></div>` : html`<small>Optional. Without one the card draws the gun.</small>`}
        <div class="buttons">
          <button class="btn" type="button" ?disabled=${this._busy} @click=${() => this.renderRoot.querySelector<HTMLInputElement>("input[type=file]")?.click()}>${renderIcon("mdi:upload")}${this._busy ? "Importing…" : config.image ? "Replace picture" : "Import picture"}</button>
          ${config.image ? html`<button class="btn" type="button" @click=${() => this.change({ image: "" })}>${renderIcon("mdi:delete-outline")}Remove</button>` : nothing}
        </div>
        <input type="file" accept="image/*" hidden @change=${(e: Event) => void this.pick(e)} />
        ${this._error ? html`<div class="error" role="alert">${this._error}</div>` : nothing}
      </div>
      ${config.image
        ? html`<div class="group">Picture size
            <div class="seg" role="radiogroup" aria-label="Picture size">
              ${(["contain", "cover"] as const).map((fit) => html`<button type="button" role="radio" aria-checked=${(config.image_fit ?? "contain") === fit ? "true" : "false"} @click=${() => this.change({ image_fit: fit })}>${fit === "contain" ? "Fit" : "Fill"}</button>`)}
            </div>
            <small>Fit shows the whole picture. Fill crops it to cover the frame.</small>
          </div>`
        : nothing}
      <div class="switchrow"><span>Last 7 days<small>A bar for each day the gun ran.</small></span>
        <button class="switch" type="button" role="switch" aria-label="Show last 7 days" aria-checked=${config.show_history !== false ? "true" : "false"} @click=${() => this.change({ show_history: config.show_history === false })}></button>
      </div>
    </div></therafree-lu-root>`;
  }
}

if (!customElements.get("therafree-card-editor")) customElements.define("therafree-card-editor", TheraFreeCardEditor);
