/** The few small symbols the toolkit's icon set has no good match for. 24 x 24, drawn with currentColor. */
import { svg } from "lit";
import type { TemplateResult } from "lit";

export function glyph(name: string): TemplateResult {
  const open = (body: TemplateResult) => svg`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">${body}</svg>`;
  switch (name) {
    case "tf:running":
      return open(svg`<rect x="3.5" y="9" width="3.4" height="6" rx="1.7" fill="currentColor" /><rect x="10.3" y="4" width="3.4" height="16" rx="1.7" fill="currentColor" /><rect x="17.1" y="7" width="3.4" height="10" rx="1.7" fill="currentColor" />`);
    case "tf:on":
      return open(svg`<circle cx="12" cy="12" r="6.5" fill="currentColor" />`);
    default:
      return open(svg`<circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="2.6" />`);
  }
}
