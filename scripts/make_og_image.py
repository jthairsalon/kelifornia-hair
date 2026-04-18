"""
Generate a 1200x630 Open Graph image for iMessage/SMS/Facebook/Twitter link previews.
Centers the Kelifornia Hair logo on a cream background with an ocean-blue accent
gradient at the bottom to match the brand palette (ocean blue + gold + sand).
"""

from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LOGO_PATH = ROOT / "assets" / "logo.png"
OUT_PATH = ROOT / "assets" / "og-image.jpg"

# Brand palette
CREAM = (255, 253, 249)       # --bg
SAND_LIGHT = (255, 248, 240)  # --sand-light
OCEAN_LIGHT = (224, 246, 248) # --ocean-light
OCEAN = (92, 200, 212)        # --ocean
OCEAN_DEEP = (58, 168, 184)   # --ocean-deep
GOLD = (224, 168, 72)         # --gold

W, H = 1200, 630


def make_background():
    """Cream → ocean-light vertical gradient with a soft ocean wash along the bottom edge."""
    img = Image.new("RGB", (W, H), CREAM)
    px = img.load()
    for y in range(H):
        t = y / (H - 1)
        # Ease toward ocean-light in the bottom half, subtle
        ease = max(0.0, (t - 0.45)) / 0.55 if t > 0.45 else 0.0
        # blend CREAM -> OCEAN_LIGHT by `ease` * 0.85 (keep cream dominant)
        blend = ease * 0.85
        r = round(CREAM[0] * (1 - blend) + OCEAN_LIGHT[0] * blend)
        g = round(CREAM[1] * (1 - blend) + OCEAN_LIGHT[1] * blend)
        b = round(CREAM[2] * (1 - blend) + OCEAN_LIGHT[2] * blend)
        for x in range(W):
            px[x, y] = (r, g, b)

    # Accent: soft ocean arc along the bottom
    accent = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ad = ImageDraw.Draw(accent)
    # Wide ellipse peeking from the bottom → evokes a gentle wave/horizon
    ad.ellipse([-200, H - 180, W + 200, H + 260], fill=(*OCEAN, 70))
    ad.ellipse([-100, H - 120, W + 100, H + 220], fill=(*OCEAN_DEEP, 55))
    accent = accent.filter(ImageFilter.GaussianBlur(radius=30))
    img = Image.alpha_composite(img.convert("RGBA"), accent).convert("RGB")
    return img


def place_logo(bg):
    logo = Image.open(LOGO_PATH).convert("RGBA")
    # Target logo width ≈ 60% of image width so it reads clearly in previews
    target_w = int(W * 0.60)
    ratio = target_w / logo.width
    target_h = int(logo.height * ratio)
    logo = logo.resize((target_w, target_h), Image.LANCZOS)

    # Center, nudged slightly up for visual balance with bottom accent
    x = (W - target_w) // 2
    y = (H - target_h) // 2 - 20

    bg_rgba = bg.convert("RGBA")
    bg_rgba.alpha_composite(logo, dest=(x, y))
    return bg_rgba.convert("RGB")


def main():
    bg = make_background()
    out = place_logo(bg)
    out.save(OUT_PATH, "JPEG", quality=90, optimize=True, progressive=True)
    print(f"Wrote {OUT_PATH} ({OUT_PATH.stat().st_size:,} bytes, {W}x{H})")


if __name__ == "__main__":
    main()
