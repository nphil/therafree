/** The render next to the reference photo at the same scale: photo | render | overlay. Also measures the silhouette against the photo
 *  (intersection over union of the filled shapes, and the largest gap on the outline). The photo is read from /ref/ (the dev server serves
 *  THERAFREE_REF or ../therafree-ref); it is copyrighted and never part of the repository.
 *  Query: `phase` (off|on|running), `speed` (1-3), `charging=1`, `low=1`, `dim=1`, `theme` (light|dark), `photo=front|quarter`. */
import { LitElement, css, html } from "lit";
import type { TemplateResult } from "lit";
import { SHAFT, SILHOUETTE_PATHS, VIEW_BOX } from "../src/gun/geometry.ts";
import { gunSvg, gunStyles } from "../src/gun/gun.ts";
import type { GunPhase } from "../src/gun/gun.ts";

const q = new URLSearchParams(location.search);
const phase = (q.get("phase") ?? "off") as GunPhase;
const speed = Number(q.get("speed") ?? (phase === "running" ? 2 : 0));
const dark = q.get("theme") === "dark";
const photo = q.get("photo") === "quarter" ? "/ref/mini-gen2-three-quarter.png" : "/ref/mini-gen2-front.jpg";

interface Metrics { iou: number; headIou: number; maxGap: number; areaPhoto: number; areaRender: number }

async function measure(): Promise<Metrics | undefined> {
  if (photo.endsWith(".png")) return undefined;
  const img = new Image();
  img.src = photo;
  await img.decode();
  const size = 1200;
  const read = (draw: (g: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const g = canvas.getContext("2d", { willReadFrequently: true })!;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, size, size);
    draw(g);
    return g.getImageData(0, 0, size, size).data;
  };
  const a = read((g) => g.drawImage(img, 0, 0, size, size));
  const b = read((g) => {
    g.fillStyle = "#000";
    for (const path of SILHOUETTE_PATHS) g.fill(new Path2D(path));
    g.fillRect(SHAFT.x, SHAFT.y, SHAFT.width, SHAFT.height);
  });
  let inter = 0, union = 0, areaPhoto = 0, areaRender = 0, headInter = 0, headUnion = 0;
  for (let i = 0; i < a.length; i += 4) {
    const inHead = i / 4 >= 826 * size;
    const pa = 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2] < 150;
    const pb = b[i] < 128;
    if (pa) areaPhoto++;
    if (pb) areaRender++;
    if (pa && pb) inter++;
    if (pa || pb) union++;
    if (inHead && pa && pb) headInter++;
    if (inHead && (pa || pb)) headUnion++;
  }
  // The largest gap on the outline: for every row, how far the left and right edges differ.
  let maxGap = 0;
  for (let y = 205; y < 1038; y++) {
    const edges = (d: Uint8ClampedArray, ink: (i: number) => boolean) => {
      let l = -1, r = -1;
      for (let x = 0; x < size; x++) if (ink((y * size + x) * 4)) { if (l < 0) l = x; r = x; }
      return [l, r];
    };
    const [al, ar] = edges(a, (i) => 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2] < 150);
    const [bl, br] = edges(b, (i) => b[i] < 128);
    if (al < 0 || bl < 0) continue;
    maxGap = Math.max(maxGap, Math.abs(al - bl), Math.abs(ar - br));
  }
  return { iou: inter / union, headIou: headInter / headUnion, maxGap, areaPhoto, areaRender };
}

class Compare extends LitElement {
  static properties = { metrics: { state: true } };
  declare metrics: Metrics | undefined;
  static styles = [
    gunStyles,
    css`
      :host { display: block; padding: 12px; font: 14px system-ui; color: var(--primary-text-color); }
      .row { display: flex; flex-wrap: wrap; gap: 12px; }
      .frame { position: relative; width: var(--pw, 360px); aspect-ratio: ${VIEW_BOX.width} / ${VIEW_BOX.height}; background: var(--card-background-color); border: 1px solid var(--divider-color); overflow: hidden; }
      .frame > * { position: absolute; inset: 0; width: 100%; height: 100%; }
      .over .gun-wrap { opacity: .55; }
      .gun-wrap { --tf-accent: #2b7de9; --tf-warm: #d98a1f; }
      h3 { margin: 4px 0; font-size: 14px; }
      pre { margin: 8px 0 0; }
    `,
  ];
  constructor() {
    super();
    measure().then((m) => (this.metrics = m), () => undefined);
  }
  private view(): TemplateResult {
    return html`<svg viewBox="${VIEW_BOX.x} ${VIEW_BOX.y} ${VIEW_BOX.width} ${VIEW_BOX.height}"><image href=${photo} x="0" y="0" width="1200" height="1200" /></svg>`;
  }
  protected render(): TemplateResult {
    const props = { phase, speed, charging: q.get("charging") === "1", low: q.get("low") === "1", dim: q.get("dim") === "1" };
    return html`<div class="row">
        <div><h3>Photo</h3><div class="frame">${this.view()}</div></div>
        <div><h3>Render</h3><div class="frame"><div class="gun-wrap">${gunSvg({ ...props, idp: "a" })}</div></div></div>
        <div><h3>Overlay</h3><div class="frame over">${this.view()}<div class="gun-wrap">${gunSvg({ ...props, idp: "b" })}</div></div></div>
      </div>
      <pre>${this.metrics ? `silhouette IoU ${(this.metrics.iou * 100).toFixed(2)} %   head IoU ${(this.metrics.headIou * 100).toFixed(2)} %   largest edge gap ${this.metrics.maxGap} px (of 1200)   area photo ${this.metrics.areaPhoto} render ${this.metrics.areaRender}` : "measuring..."}</pre>`;
  }
}
customElements.define("tf-compare", Compare);
document.documentElement.style.cssText = `color-scheme:${dark ? "dark" : "light"};--primary-text-color:${dark ? "#e8e8ea" : "#1c1c1e"};--card-background-color:${dark ? "#1c1c1e" : "#ffffff"};--divider-color:${dark ? "#3a3a3c" : "#d0d0d4"}`;
document.body.style.cssText = `margin:0;background:${dark ? "#111113" : "#f4f4f6"}`;
document.documentElement.style.setProperty("--pw", `${Number(q.get("w") ?? 360)}px`);
document.body.append(document.createElement("tf-compare"));
