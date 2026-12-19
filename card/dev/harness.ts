/** The dev page: the real card in a mini Home Assistant (a fake hass that speaks TheraFree's contract, four emulated themes, the toolkit's stand-ins).
 *  Query: `state` (nodevice|neverseen|unavailable|off|idle|running1|running2|running3|charging|low), `theme` (flat-light|flat-dark|glass-light|glass-dark),
 *  `width` (pixels, or `full`), `chrome=0` (hide the controls), `text` (text size in percent, 100 to 200), `history=0` (hide the 7-day strip),
 *  `fail=1` (the first speed command is refused, to see the toast and the take-back), `image=1` (use a sample picture), `editor=1` (show the editor instead of the card), `reduce=1` (nothing to do: the browser's own motion setting applies).
 *  `window.__tf` gives screenshot scripts the layout checks. */
import "../src/main.ts";
import type { TheraFreeCard } from "../src/card.ts";
import type { TheraFreeCardEditor } from "../src/ui/editor.ts";
import { FakeHass, SCENARIOS, isScenario } from "./ha/fake-hass.ts";
import type { Scenario } from "./ha/fake-hass.ts";
import { HaCard, HaIcon, HaSvgIcon } from "./ha/standins.ts";
import { THEME_NAMES, applyTheme, installHaDefaults, isThemeName } from "./ha/theme.ts";
import type { ThemeName } from "./ha/theme.ts";
import { layoutChecks } from "./checks.ts";

for (const [tag, ctor] of [["ha-svg-icon", HaSvgIcon], ["ha-icon", HaIcon], ["ha-card", HaCard]] as const) {
  if (!customElements.get(tag)) customElements.define(tag, ctor);
}

const params = new URLSearchParams(location.search);
const state: Scenario = isScenario(params.get("state")) ? (params.get("state") as Scenario) : "running2";
const theme: ThemeName = isThemeName(params.get("theme")) ? (params.get("theme") as ThemeName) : "flat-dark";
const width = params.get("width") ?? "390";
const text = Math.min(200, Math.max(100, Number(params.get("text") ?? 100)));
const chrome = params.get("chrome") !== "0";

installHaDefaults();
applyTheme(theme);
document.documentElement.style.fontSize = `${text}%`;
if (!chrome) document.body.classList.add("bare");

const frame = document.getElementById("frame")!;
frame.style.width = width === "full" ? "100%" : `${Number(width) || 390}px`;

const hass = new FakeHass();
hass.setScenario(state);
// About what a Bluetooth proxy takes: the gun acknowledges a command, then its next status reply shows it.
hass.serviceDelay = 180;
hass.statusDelay = 220;
if (params.get("fail") === "1") hass.failWith = "The Theragun did not answer. Check that it is switched on and in range.";

// Home Assistant shows `hass-notification` as a toast at the bottom of the screen; this is the same thing, plainly.
const toast = document.createElement("div");
toast.id = "toast";
toast.setAttribute("role", "status");
toast.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);max-width:min(90vw,420px);padding:12px 16px;border-radius:8px;background:#323232;color:#fff;font:14px/1.4 system-ui;display:none";
document.body.append(toast);
let toastTimer: ReturnType<typeof setTimeout> | undefined;
document.addEventListener("hass-notification", (event) => {
  const { message, duration } = (event as CustomEvent<{ message: string; duration?: number }>).detail;
  toast.textContent = message;
  toast.style.display = "block";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.style.display = "none"; }, duration ?? 4000);
});

/** A small neutral picture for the `image=1` case: a rounded grey block with a dot, drawn once. */
function samplePicture(): string {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 348;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#6b7280";
  g.beginPath();
  g.roundRect(20, 20, 280, 308, 90);
  g.fill();
  g.fillStyle = "#e5e7eb";
  g.beginPath();
  g.arc(160, 174, 36, 0, Math.PI * 2);
  g.fill();
  return canvas.toDataURL("image/png");
}

const config = { type: "custom:therafree-card", ...(params.get("history") === "0" ? { show_history: false } : {}), ...(params.get("image") === "1" ? { image: samplePicture(), image_fit: "contain" as const } : {}) };

let card: TheraFreeCard | undefined;
if (params.get("editor") === "1") {
  const editor = document.createElement("therafree-card-editor") as TheraFreeCardEditor;
  editor.setConfig(config);
  editor.hass = hass;
  editor.addEventListener("config-changed", (event) => editor.setConfig((event as CustomEvent).detail.config));
  frame.append(editor);
} else {
  card = document.createElement("therafree-card") as TheraFreeCard;
  card.setConfig(config);
  card.hass = hass;
  frame.append(card);
}

if (chrome) {
  const bar = document.getElementById("bar")!;
  const pick = (label: string, key: string, values: readonly string[], current: string) => {
    const wrap = document.createElement("label");
    wrap.append(label);
    const select = document.createElement("select");
    for (const value of values) select.add(new Option(value, value, false, value === current));
    select.addEventListener("change", () => {
      const next = new URLSearchParams(location.search);
      next.set(key, select.value);
      location.search = next.toString();
    });
    wrap.append(select);
    bar.append(wrap);
  };
  pick("State", "state", SCENARIOS, state);
  pick("Theme", "theme", THEME_NAMES, theme);
  pick("Width", "width", ["320", "390", "560", "768", "1100", "full"], width);
  pick("Text", "text", ["100", "150", "200"], String(text));
}

(window as unknown as { __tf: unknown }).__tf = { card, hass, checks: () => layoutChecks(card ?? frame) };
