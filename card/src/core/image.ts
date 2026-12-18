/** Maths for importing a picture of the gun: how big to draw it, and where the opaque pixels are so empty margins can be cut off. Pure. */

/** The most a stored picture may take once encoded. */
export const IMAGE_MAX_BYTES = 256 * 1024;
/** The longest side of the stored picture before encoding starts to shrink it. */
export const IMAGE_MAX_SIDE = 640;

/** Size that fits `width x height` inside a square of `max`, never larger than the original. */
export function fitSize(width: number, height: number, max: number): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The box around the pixels whose alpha is above `threshold`, from RGBA data. The whole picture when nothing is opaque or nothing is transparent. */
export function alphaBounds(data: Uint8ClampedArray, width: number, height: number, threshold = 8): Bounds {
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return { x: 0, y: 0, width, height };
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

/** The decoded size of a base64 data URL in bytes (what it adds to the dashboard config). */
export function dataUrlBytes(url: string): number {
  const comma = url.indexOf(",");
  const payload = comma < 0 ? url : url.slice(comma + 1);
  const padding = payload.endsWith("==") ? 2 : payload.endsWith("=") ? 1 : 0;
  return Math.floor((payload.length * 3) / 4) - padding;
}

/** Scale steps to try, from the largest side down, until the encoded picture is small enough. */
export function shrinkSteps(start: number): number[] {
  const steps: number[] = [];
  for (let side = start; side >= 160; side = Math.floor(side * 0.8)) steps.push(side);
  return steps;
}
