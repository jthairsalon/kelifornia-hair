"""
Generate a 1200x630 Open Graph image that mirrors the Kelifornia Hair
hero/landing view so SMS/iMessage/social link previews show the same
first-screen experience visitors get at keliforniahair.com.

Composition (top to bottom):
  - Cream → peach vertical gradient background (matches --bg / --sand)
  - Logo centered (palm / sunset / hibiscus Kelifornia HAIR mark)
  - Gold eyebrow: "HERMOSA BEACH, CALIFORNIA"
  - Headline: "Sun-Kissed Hair," / "Effortless Vibes." (italic)
  - Subtle ocean-blue wash along the very bottom edge (brand accent)
"""

from PIL import Image, ImageDraw, ImageFilter, ImageFont
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LOGO_PATH = ROOT / "assets" / "logo.png"
OUT_PATH = ROOT / "assets" / "og-image.jpg"

# Brand palette (matches styles.css)
BG = (255, 253, 249)          # --bg cream
SAND = (255, 243, 230)        # --sand
OCEAN = (92, 200, 212)        # --ocean
OCEAN_DEEP = (58, 168, 184)   # --ocean-deep
GOLD = (224, 168, 72)         # --gold
GOLD_ITAL = (184, 134, 45)    # matches hero h1 em color #B8862D
DARK = (74, 55, 40)           # --dark

W, H = 1200, 630

FONT_DIR = Path(r"C:\Windows\Fonts")
FONT_REGULAR = FONT_DIR / "georgia.ttf"
FONT_ITAL = FONT_DIR / "georgiai.ttf"
FONT_SANS = FONT_DIR / "segoeui.ttf"


def make_background():
    """Clean cream → peach vertical gradient + a subtle ocean-blue wash at the bottom."""
    img = Image.new("RGB", (W, H), BG)
    px = img.load()
    for y in range(H):
        t = y / (H - 1)
        # Ease-in toward SAND — cream stays dominant up top
        e = t * t  # quadratic easing — keeps most of the image light
        r = round(BG[0] * (1 - e) + SAND[0] * e)
        g = round(BG[1] * (1 - e) + SAND[1] * e)
        b = round(BG[2] * (1 - e) + SAND[2] * e)
        for x in range(W):
            px[x, y] = (r, g, b)

    # Ocean blue wash along the bottom edge — brand accent
    wash = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    wd = ImageDraw.Draw(wash)
    wd.ellipse([-200, H - 90, W + 200, H + 260], fill=(*OCEAN, 60))
    wd.ellipse([-100, H - 50, W + 100, H + 200], fill=(*OCEAN_DEEP, 40))
    wash = wash.filter(ImageFilter.GaussianBlur(radius=32))
    return Image.alpha_composite(img.convert("RGBA"), wash).convert("RGB")


def place_logo(bg, target_w=260, y_top=24):
    logo = Image.open(LOGO_PATH).convert("RGBA")
    ratio = target_w / logo.width
    target_h = int(logo.height * ratio)
    logo = logo.resize((target_w, target_h), Image.LANCZOS)
    x = (W - target_w) // 2
    bg_rgba = bg.convert("RGBA")
    bg_rgba.alpha_composite(logo, dest=(x, y_top))
    return bg_rgba.convert("RGB"), y_top + target_h


def draw_text_center(draw, text, y, font, fill):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    x = (W - tw) // 2 - bbox[0]
    draw.text((x, y), text, font=font, fill=fill)
    return bbox[3] - bbox[1]


def main():
    bg = make_background()
    bg, logo_bottom_y = place_logo(bg, target_w=260, y_top=24)

    draw = ImageDraw.Draw(bg)

    # Eyebrow: "HERMOSA BEACH, CALIFORNIA" — letter-spaced, gold, small
    eyebrow_font = ImageFont.truetype(str(FONT_SANS), 17)
    eyebrow_text = "H E R M O S A   B E A C H ,   C A L I F O R N I A"
    ey_y = logo_bottom_y + 18
    draw_text_center(draw, eyebrow_text, ey_y, eyebrow_font, GOLD)

    # Headline: "Sun-Kissed Hair,"  (serif, dark)
    headline_font = ImageFont.truetype(str(FONT_REGULAR), 62)
    headline_y = ey_y + 38
    h_h = draw_text_center(
        draw, "Sun-Kissed Hair,", headline_y, headline_font, DARK
    )

    # Italic line: "Effortless Vibes."  (serif italic, warm gold)
    ital_font = ImageFont.truetype(str(FONT_ITAL), 62)
    ital_y = headline_y + h_h + 12
    draw_text_center(draw, "Effortless Vibes.", ital_y, ital_font, GOLD_ITAL)

    bg.save(OUT_PATH, "JPEG", quality=90, optimize=True, progressive=True)
    print(f"Wrote {OUT_PATH} ({OUT_PATH.stat().st_size:,} bytes, {W}x{H})")


if __name__ == "__main__":
    main()
