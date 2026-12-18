/** Turns a picked file into a small picture for the card's config: shrunk, with transparent margins cut off, and under the size limit. Browser only; the maths is in `core/image.ts`. */
import { IMAGE_MAX_BYTES, IMAGE_MAX_SIDE, alphaBounds, dataUrlBytes, fitSize, shrinkSteps } from "../core/image.ts";

export class ImportError extends Error {}

async function decode(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file);
  } catch {
    throw new ImportError("That file is not a picture the browser can open.");
  }
}

/** Reads `file`, trims empty edges and returns a data URL of at most `IMAGE_MAX_BYTES`. WebP when the browser can encode it (it keeps transparency), else PNG. */
export async function importImage(file: File): Promise<string> {
  const bitmap = await decode(file);
  try {
    const first = fitSize(bitmap.width, bitmap.height, IMAGE_MAX_SIDE);
    const probe = document.createElement("canvas");
    probe.width = first.width;
    probe.height = first.height;
    const g = probe.getContext("2d", { willReadFrequently: true });
    if (!g) throw new ImportError("This browser cannot draw pictures.");
    g.drawImage(bitmap, 0, 0, first.width, first.height);
    const box = alphaBounds(g.getImageData(0, 0, first.width, first.height).data, first.width, first.height);
    const scale = bitmap.width / first.width;
    for (const side of shrinkSteps(IMAGE_MAX_SIDE)) {
      const size = fitSize(box.width * scale, box.height * scale, side);
      const out = document.createElement("canvas");
      out.width = size.width;
      out.height = size.height;
      const o = out.getContext("2d");
      if (!o) break;
      o.drawImage(bitmap, box.x * scale, box.y * scale, box.width * scale, box.height * scale, 0, 0, size.width, size.height);
      for (const [type, quality] of [["image/webp", 0.9], ["image/webp", 0.75], ["image/png", undefined]] as const) {
        const url = out.toDataURL(type, quality);
        if (url.startsWith(`data:${type}`) && dataUrlBytes(url) <= IMAGE_MAX_BYTES) return url;
      }
    }
    throw new ImportError("That picture is too detailed to store. Try a smaller one.");
  } finally {
    bitmap.close();
  }
}
