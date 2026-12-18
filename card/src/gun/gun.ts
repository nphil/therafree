/** The hero: a crisp SVG elevation of the Theragun mini (2nd gen), traced from the product photo (see `geometry.ts`).
 *  It reacts to the state the card gives it: off is matte and calm, on lights the side button's ring, running moves the head at a rate tied to the
 *  speed and lights that many speed dots, charging adds a bolt on the front panel, a low battery tints it warm. Motion is CSS transform and opacity only,
 *  and stops under prefers-reduced-motion. The trademark wordmark is deliberately not drawn. */
import { css, html, svg } from "lit";
import type { TemplateResult } from "lit";
import { AXIS, BODY_PATH, COLLAR_PATH, FACE, FLANGE_PATH, HEAD_PATH, PANEL, SHAFT, VIEW_BOX } from "./geometry.ts";

export type GunPhase = "off" | "on" | "running";

export interface GunProps {
  phase: GunPhase;
  /** 1 to 3 while running, 0 otherwise. */
  speed: number;
  charging: boolean;
  low: boolean;
  /** The gun cannot be read (unavailable or never seen): drawn quieter. */
  dim: boolean;
  /** Unique prefix for the SVG ids, when several guns share one tree (the comparison page). */
  idp?: string;
}

const BOLT = "M13 2 3 14h7l-1 8 10-12h-7z";
const LED_Y = [386, 425, 463];

export function gunSvg(p: GunProps): TemplateResult {
  const id = (name: string) => `${p.idp ?? "tf"}-${name}`;
  const ref = (name: string) => `url(#${id(name)})`;
  const lit = p.phase === "running" ? p.speed : 0;
  return html`<svg class="gun" viewBox="${VIEW_BOX.x} ${VIEW_BOX.y} ${VIEW_BOX.width} ${VIEW_BOX.height}" preserveAspectRatio="xMidYMid meet"
      data-phase=${p.phase} data-speed=${p.speed} data-charging=${p.charging ? "1" : "0"} data-low=${p.low ? "1" : "0"} data-dim=${p.dim ? "1" : "0"}
      role="img" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id=${id("rim")} x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--g-rim-1)" /><stop offset=".5" style="stop-color:var(--g-rim-2)" /><stop offset="1" style="stop-color:var(--g-rim-3)" /></linearGradient>
      <linearGradient id=${id("sheen")} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22" /><stop offset=".45" stop-color="#fff" stop-opacity="0" /><stop offset="1" stop-color="#fff" stop-opacity=".05" /></linearGradient>
      <linearGradient id=${id("face")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--g-face-1)" /><stop offset="1" style="stop-color:var(--g-face-2)" /></linearGradient>
      <linearGradient id=${id("chin")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--g-chin-1)" /><stop offset="1" style="stop-color:var(--g-chin-2)" /></linearGradient>
      <linearGradient id=${id("cone")} x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--g-cone-1)" /><stop offset=".45" style="stop-color:var(--g-cone-2)" /><stop offset="1" style="stop-color:var(--g-cone-3)" /></linearGradient>
      <linearGradient id=${id("dome")} x1="0" y1="851" x2="0" y2="1040" gradientUnits="userSpaceOnUse"><stop offset="0" style="stop-color:var(--g-dome-1)" /><stop offset=".3" style="stop-color:var(--g-dome-1)" /><stop offset=".4" style="stop-color:var(--g-dome-2)" /><stop offset="1" style="stop-color:var(--g-dome-3)" /></linearGradient>
      <linearGradient id=${id("round")} x1="466" y1="0" x2="725" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity=".38" /><stop offset=".22" stop-color="#000" stop-opacity=".05" /><stop offset=".6" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity=".42" /></linearGradient>
      <radialGradient id=${id("glint")} gradientUnits="userSpaceOnUse" cx="512" cy="936" r="52" gradientTransform="translate(512 936) scale(1 .85) translate(-512 -936)"><stop offset="0" stop-color="#fff" stop-opacity=".3" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></radialGradient>
      <linearGradient id=${id("rodl")} x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--g-cone-3)" /><stop offset="1" style="stop-color:var(--g-cone-2)" /></linearGradient>
      <mask id=${id("m-face")} maskUnits="userSpaceOnUse" x="150" y="150" width="900" height="720"><path d=${BODY_PATH} fill="#fff" stroke="#000" stroke-width=${FACE.rim * 2} /></mask>
      <radialGradient id=${id("halo")} cx="50%" cy="50%" r="50%"><stop offset="0" style="stop-color:var(--tf-accent)" stop-opacity=".30" /><stop offset=".6" style="stop-color:var(--tf-accent)" stop-opacity=".10" /><stop offset="1" style="stop-color:var(--tf-accent)" stop-opacity="0" /></radialGradient>
      <radialGradient id=${id("led")} cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".9" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></radialGradient>
      <clipPath id=${id("clip-body")}><path d=${BODY_PATH} /></clipPath>
      <clipPath id=${id("clip-head")}><path d=${HEAD_PATH} /></clipPath>
    </defs>
    <ellipse class="halo" cx=${AXIS} cy="560" rx="440" ry="470" fill=${ref("halo")} />
    <g class="plunger">
      <g class="shaft">
        <rect x=${SHAFT.x} y=${SHAFT.y} width="23" height=${SHAFT.height} fill=${ref("rodl")} />
        <rect x=${SHAFT.x + 23} y=${SHAFT.y} width=${SHAFT.width - 23} height=${SHAFT.height} style="fill:var(--g-rod)" />
      </g>
      <g class="head">
        <path class="collar" d=${FLANGE_PATH} />
        <path d=${HEAD_PATH} fill=${ref("dome")} />
        <g clip-path=${ref("clip-head")}>
          <rect x="460" y="846" width="270" height="200" fill=${ref("round")} />
          <path class="head-crease" d="M469 920C520 931 560 921 598 924C640 927 684 931 722 919" />
          <rect x="460" y="846" width="270" height="200" fill=${ref("glint")} />
        </g>
        <path class="collar" d=${COLLAR_PATH} />
        <path class="outline" d=${HEAD_PATH} />
      </g>
    </g>
    <g class="body">
      <path d=${BODY_PATH} fill=${ref("rim")} />
      <g clip-path=${ref("clip-body")}>
        <rect x="200" y="190" width="790" height="630" fill=${ref("chin")} mask=${ref("m-face")} />
        <rect class="panel" x=${PANEL.x} y=${PANEL.y} width=${PANEL.width} height=${PANEL.height} rx=${PANEL.radius} fill=${ref("face")} />
        <path class="rim-light" d=${BODY_PATH} stroke=${ref("sheen")} />
        <rect class="face-tint" x="200" y="190" width="790" height="630" mask=${ref("m-face")} />
      </g>
      <g class="mark" transform="translate(${FACE.mark.x - 70} ${FACE.mark.y - 70}) scale(5.83)">
        <path class="bolt" d=${BOLT} />
      </g>
      <path class="outline" d=${BODY_PATH} />
    </g>
    <g class="side">
      <ellipse class="button-glow" cx="972" cy="425" rx="22" ry="62" fill=${ref("halo")} />
      <ellipse class="button" cx="972" cy="425" rx="7.5" ry="37" />
      <circle class="button-dot" cx="972" cy="425" r="2" />
      ${LED_Y.map(
        (y, i) => svg`<g class="led" data-lit=${i < lit ? "1" : "0"}>
          <circle class="led-glow" cx=${948 + (i === 1 ? -1 : 0)} cy=${y} r="13" fill=${ref("led")} />
          <circle class="led-dot" cx=${948 + (i === 1 ? -1 : 0)} cy=${y} r="6.2" />
        </g>`,
      )}
    </g>
  </svg>`;
}

/** The SVG's own styles. Material colours are the product's (a charcoal gun), the accent and the warning come from the card's tokens. */
export const gunStyles = css`
  .gun {
    --g-rim-1: #6f717a; --g-rim-2: #53565d; --g-rim-3: #44474c;
    --g-face-1: #565a61; --g-face-2: #484b51;
    --g-chin-1: #4a4d53; --g-chin-2: #3d4045;
    --g-cone-1: #4a4d53; --g-cone-2: #3c3f44; --g-cone-3: #2a2c30;
    --g-dome-1: #5a5d63; --g-dome-2: #3b3d42; --g-dome-3: #232427;
    --g-rod: #383b40;
    --g-edge: color-mix(in srgb, var(--primary-text-color, #888) 30%, transparent);
    display: block; width: 100%; height: 100%; overflow: visible;
  }
  .gun .outline { fill: none; stroke: var(--g-edge); stroke-width: 2.4; }
  .gun .rim-light { fill: none; stroke-width: 30; }
  .gun .panel { stroke: #0d0e10; stroke-opacity: .55; stroke-width: 5; }
  .gun .face-tint { fill: var(--tf-warm, #d98a1f); opacity: 0; }
  .gun[data-low="1"] .face-tint { opacity: .14; }
  .gun .collar { fill: var(--g-rod); stroke: var(--g-edge); stroke-width: 2; }
  .gun .head-crease { fill: none; stroke: #0c0d0f; stroke-opacity: .3; stroke-width: 4; stroke-linecap: round; }
  .gun .halo, .gun .button-glow { opacity: 0; }
  .gun .button { fill: #202226; stroke: #3b4a5c; stroke-width: 4.5; }
  .gun .button-dot { fill: #3b4a5c; }
  .gun .led-dot { fill: #fff; fill-opacity: .14; }
  .gun .led-glow { opacity: 0; }
  .gun .mark { opacity: 0; }
  .gun .bolt { fill: var(--tf-accent); }

  .gun[data-phase="on"] .halo, .gun[data-phase="running"] .halo { opacity: .75; }
  .gun[data-phase="on"] .button-glow, .gun[data-phase="running"] .button-glow { opacity: 1; }
  .gun[data-phase="on"] .button, .gun[data-phase="running"] .button { stroke: var(--tf-accent); fill: #1b2230; }
  .gun[data-phase="on"] .button-dot, .gun[data-phase="running"] .button-dot { fill: #fff; }
  .gun[data-low="1"][data-phase="on"] .button, .gun[data-low="1"][data-phase="running"] .button { stroke: var(--tf-warm, #d98a1f); }
  .gun .led[data-lit="1"] .led-dot { fill-opacity: 1; }
  .gun .led[data-lit="1"] .led-glow { opacity: .8; }
  .gun[data-charging="1"] .mark { opacity: .95; }
  .gun[data-dim="1"] { opacity: .5; }

  .gun .plunger { transform-origin: ${AXIS}px 830px; }
  .gun[data-phase="running"] { --period: .5s; }
  .gun[data-phase="running"][data-speed="2"] { --period: .38s; }
  .gun[data-phase="running"][data-speed="3"] { --period: .3s; }
  .gun[data-phase="running"] .plunger { animation: tf-plunge var(--period) ease-in-out infinite; }
  .gun[data-phase="running"] .halo { animation: tf-breathe calc(var(--period) * 6) ease-in-out infinite; }
  .gun[data-charging="1"] .mark { animation: tf-charge 2.4s ease-in-out infinite; }
  @keyframes tf-plunge { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-11px); } }
  @keyframes tf-breathe { 0%, 100% { opacity: .55; } 50% { opacity: .9; } }
  @keyframes tf-charge { 0%, 100% { opacity: .5; } 50% { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) {
    .gun[data-phase="running"] .plunger, .gun[data-phase="running"] .halo, .gun[data-charging="1"] .mark { animation: none; }
    .gun[data-phase="running"] .plunger { transform: translateY(-5px); }
    .gun[data-charging="1"] .mark { opacity: .95; }
  }
`;
