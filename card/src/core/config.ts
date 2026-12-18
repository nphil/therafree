/** The card's settings (YAML and the visual editor). */
export const CARD_TYPE = "custom:therafree-card";

export interface TheraFreeConfig {
  type: string;
  /** Which gun: its entry id or its name. Empty means the first one. */
  device?: string;
  /** A picture to show instead of the drawn gun: an address or a data URL made by the editor's import. */
  image?: string;
  /** How the picture sits in its frame. */
  image_fit?: "contain" | "cover";
  /** The 7-day strip. On by default. */
  show_history?: boolean;
}

export function normaliseConfig(raw: Partial<TheraFreeConfig> | undefined): TheraFreeConfig {
  const config: TheraFreeConfig = { type: CARD_TYPE };
  const device = typeof raw?.device === "string" ? raw.device.trim() : "";
  if (device) config.device = device;
  const image = typeof raw?.image === "string" ? raw.image.trim() : "";
  if (image) {
    config.image = image;
    config.image_fit = raw?.image_fit === "cover" ? "cover" : "contain";
  }
  if (raw?.show_history === false) config.show_history = false;
  return config;
}
