"""Deterministic Pillow renderer for the TheraFree Home Assistant brand kit.

Writes the eight images Home Assistant serves straight from
``custom_components/therafree/brand/`` (no brands-repo submission needed):

    icon.png        256x256      dark_icon.png        256x256
    icon@2x.png     512x512      dark_icon@2x.png     512x512
    logo.png        864x256      dark_logo.png        864x256
    logo@2x.png     1728x512     dark_logo@2x.png     1728x512

The mark: a rounded-triangle body (the mini's silhouette) with a short arm and a ball head, and
two open arcs beside the head (motion, "free" of the cable and the cloud). The icon uses a deep
navy plate with a white body and sky-blue head; the ``dark_*`` variants use a light plate so they
stay legible on a dark Home Assistant header. Logos are the plate icon plus the wordmark on a
transparent background (dark text for ``logo``, light text for ``dark_logo``).
``../icon.svg`` is the same mark as hand-authored vector art; this script does not read it.

Pillow only, 4x supersampling, no randomness: re-running produces byte-identical PNGs.

Usage: python3 tools/render_brand.py
"""

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path(__file__).resolve().parent.parent
BRAND_DIR = REPO_ROOT / "custom_components" / "therafree" / "brand"
SS = 4

FONT_CANDIDATES = (
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
)

# Geometry in a 256x256 reference space (identical numbers to ../icon.svg).
PLATE_RX = 56.0
BODY_INNER = ((98.0, 98.0), (62.0, 186.0), (134.0, 186.0))  # triangle, before rounding
BODY_R = 20.0  # rounding radius (stroke half-width of the inner triangle)
ARM = ((118.0, 96.0), (160.0, 80.0))
ARM_W = 15.0
BALL = (180.0, 74.0, 21.0)  # cx, cy, r
ARCS = ((38.0, 7.5), (56.0, 7.5))  # radius around the ball, stroke width
ARC_FROM, ARC_TO = -62.0, 38.0  # degrees, 0 = right
MARK_DX, MARK_DY = -10.0, 14.0  # centres the mark on the plate (the SVG uses the same translate)

PALETTES = {
    "light": {"plate": (12, 33, 50), "body": (240, 248, 251), "accent": (66, 184, 235), "text": (12, 33, 50), "word": (20, 138, 188)},
    "dark": {"plate": (234, 244, 248), "body": (12, 33, 50), "accent": (16, 132, 182), "text": (234, 244, 248), "word": (66, 184, 235)},
}


def load_font(size: int) -> ImageFont.FreeTypeFont:
    for path in FONT_CANDIDATES:
        if Path(path).is_file():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size=size)


def _draw_mark(d: ImageDraw.ImageDraw, ox: float, oy: float, k: float, body, accent) -> None:
    """Draw the mark with its 256-space origin at (ox, oy), scaled by k."""

    def p(x: float, y: float) -> tuple[float, float]:
        return ox + (x + MARK_DX) * k, oy + (y + MARK_DY) * k

    r = BODY_R * k
    pts = [p(*v) for v in BODY_INNER]
    d.polygon(pts, fill=body)
    for a, b in zip(pts, pts[1:] + pts[:1]):
        d.line([a, b], fill=body, width=round(2 * r))
    for x, y in pts:
        d.ellipse((x - r, y - r, x + r, y + r), fill=body)
    # arm
    a, b = p(*ARM[0]), p(*ARM[1])
    d.line([a, b], fill=body, width=round(ARM_W * k))
    for x, y in (a, b):
        d.ellipse((x - ARM_W * k / 2, y - ARM_W * k / 2, x + ARM_W * k / 2, y + ARM_W * k / 2), fill=body)
    # ball head
    cx, cy = p(BALL[0], BALL[1])
    br = BALL[2] * k
    d.ellipse((cx - br, cy - br, cx + br, cy + br), fill=accent)
    # open arcs
    for radius, width in ARCS:
        rr, w = radius * k, width * k
        outer = rr + w / 2  # Pillow draws the stroke inward from the bounding box
        d.arc((cx - outer, cy - outer, cx + outer, cy + outer), ARC_FROM, ARC_TO, fill=accent, width=round(w))
        for ang in (ARC_FROM, ARC_TO):  # round caps
            ex, ey = cx + rr * math.cos(math.radians(ang)), cy + rr * math.sin(math.radians(ang))
            d.ellipse((ex - w / 2, ey - w / 2, ex + w / 2, ey + w / 2), fill=accent)


def render_icon(size: int, variant: str) -> Image.Image:
    pal = PALETTES[variant]
    big = size * SS
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, big - 1, big - 1), radius=PLATE_RX * big / 256, fill=pal["plate"])
    _draw_mark(d, 0, 0, big / 256, pal["body"], pal["accent"])
    return img.resize((size, size), Image.LANCZOS)


def render_logo(height: int, variant: str) -> Image.Image:
    pal = PALETTES[variant]
    width = round(height * 864 / 256)
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    img.alpha_composite(render_icon(height, variant), (0, 0))
    big = Image.new("RGBA", (width * SS, height * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    font = load_font(round(height * SS * 0.40))
    x = height * SS * 1.12
    box = d.textbbox((0, 0), "TheraFree", font=font)
    y = (height * SS - (box[3] - box[1])) / 2 - box[1]
    d.text((x, y), "Thera", font=font, fill=pal["text"])
    x2 = x + d.textlength("Thera", font=font)
    d.text((x2, y), "Free", font=font, fill=pal["word"])
    img.alpha_composite(big.resize((width, height), Image.LANCZOS))
    return img


def main() -> None:
    BRAND_DIR.mkdir(parents=True, exist_ok=True)
    for variant, prefix in (("light", ""), ("dark", "dark_")):
        for scale, suffix in ((1, ""), (2, "@2x")):
            render_icon(256 * scale, variant).save(BRAND_DIR / f"{prefix}icon{suffix}.png", optimize=True)
            render_logo(256 * scale, variant).save(BRAND_DIR / f"{prefix}logo{suffix}.png", optimize=True)


if __name__ == "__main__":
    main()
