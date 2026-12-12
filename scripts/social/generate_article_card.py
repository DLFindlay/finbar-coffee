#!/usr/bin/env python3
"""
Turns an article's own hero photo into a platform-sized social graphic: the photo cropped to
fill most of the frame, plus a bottom title bar in the site's palette so it reads as a Finbar
Coffee post even before anyone opens the caption (and so a landscape hero doesn't just get
letterboxed/cropped raw on Instagram or Pinterest - see docs/STRATEGY.md's 2026-12-12 note on
image specs). Same photo, reformatted per platform - not a second new photo, so this still
respects the "never reuse a stock photo in two different spots" rule (CLAUDE.md): one hero,
cropped to fit, used once per platform for the one article it belongs to.

Platform sizes (2026 current recommendations - see STRATEGY.md):
  instagram  -> 1080x1350  (4:5, Instagram's own current default; content set back from the
                             top/bottom edge since the profile grid further crops to 3:4)
  pinterest  -> 1000x1500  (2:3, Pinterest's standard pin size - other ratios can get truncated)

Instagram feed posts ship as the cropped photo alone, no text baked into the image (the title
lives in the caption instead) - per David's call, 2026-12-12. Pinterest keeps the title bar:
Pinterest's own best practice is to add a text overlay so a pin makes sense out of context, which
doesn't apply the same way to an Instagram feed post that already carries a caption beside it.
Pass --no-text to force the plain-photo crop on any platform; it's the instagram default.

Usage:
  python3 scripts/social/generate_article_card.py <photo-path> <title> <output.png> --platform instagram
  python3 scripts/social/generate_article_card.py <photo-path> <title> <output.png> --platform pinterest

Needs: pip install pillow --break-system-packages (already present in most environments)
"""
import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ESPRESSO = (0x2B, 0x1B, 0x14)
TERRACOTTA = (0xB5, 0x54, 0x2D)
OAT = (0xF4, 0xED, 0xE1)

SIZES = {
    "instagram": (1080, 1350),
    "pinterest": (1000, 1500),
}

FONT_BOLD_PATH = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def fit_cover(img, target_w, target_h):
    """Crop+scale img to exactly fill target_w x target_h (cover fit, centered)."""
    src_ratio = img.width / img.height
    dst_ratio = target_w / target_h
    if src_ratio > dst_ratio:
        new_h = img.height
        new_w = int(new_h * dst_ratio)
        x0 = (img.width - new_w) // 2
        img = img.crop((x0, 0, x0 + new_w, new_h))
    else:
        new_w = img.width
        new_h = int(new_w / dst_ratio)
        y0 = (img.height - new_h) // 2
        img = img.crop((0, y0, new_w, y0 + new_h))
    return img.resize((target_w, target_h), Image.LANCZOS)


def wrap_text(draw, text, font, max_width):
    words = text.split(" ")
    lines, current = [], []
    for word in words:
        trial = " ".join(current + [word])
        if draw.textlength(trial, font=font) <= max_width or not current:
            current.append(word)
        else:
            lines.append(" ".join(current))
            current = [word]
    if current:
        lines.append(" ".join(current))
    return lines


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("photo_path")
    parser.add_argument("title")
    parser.add_argument("out_path")
    parser.add_argument("--platform", choices=sorted(SIZES), required=True)
    parser.add_argument(
        "--no-text", action="store_true",
        help="Plain photo crop, no title bar baked in (Instagram's default; see module docstring)",
    )
    args = parser.parse_args()

    w, h = SIZES[args.platform]
    plain = args.no_text or args.platform == "instagram"

    photo = Image.open(args.photo_path).convert("RGB")

    if plain:
        canvas = fit_cover(photo, w, h)
        canvas.save(args.out_path)
        print(f'Wrote {args.out_path} ({w}x{h}, {args.platform}, plain photo crop)')
        return

    bar_h = int(h * 0.24)
    photo_h = h - bar_h
    photo = fit_cover(photo, w, photo_h)

    canvas = Image.new("RGB", (w, h), ESPRESSO)
    canvas.paste(photo, (0, 0))

    draw = ImageDraw.Draw(canvas)

    # Thin terracotta divider between photo and title bar
    draw.rectangle([0, photo_h, w, photo_h + 4], fill=TERRACOTTA)

    title_font_size = int(w * 0.052)
    title_font = ImageFont.truetype(FONT_BOLD_PATH, title_font_size)
    wordmark_font = ImageFont.truetype(FONT_BOLD_PATH, int(w * 0.026))

    pad_x = int(w * 0.08)
    lines = wrap_text(draw, args.title, title_font, w - 2 * pad_x)
    lines = lines[:3]  # a title this long on a card is already an edge case; keep it legible
    line_height = int(title_font_size * 1.22)
    block_h = len(lines) * line_height
    bar_top = photo_h + 4
    text_y = bar_top + (bar_h - 4 - block_h) / 2 - int(h * 0.018)

    for line in lines:
        tw = draw.textlength(line, font=title_font)
        draw.text(((w - tw) / 2, text_y), line, font=title_font, fill=OAT)
        text_y += line_height

    wordmark = "Finbar•Coffee"
    ww = draw.textlength(wordmark, font=wordmark_font)
    wm_y = h - int(h * 0.045)
    # Draw "Finbar" + dot in terracotta + "Coffee" in oat, matching the quote-card wordmark
    x = (w - ww) / 2
    for segment, color in (("Finbar", OAT), ("•", TERRACOTTA), ("Coffee", OAT)):
        draw.text((x, wm_y), segment, font=wordmark_font, fill=color)
        x += draw.textlength(segment, font=wordmark_font)

    canvas.save(args.out_path)
    print(f'Wrote {args.out_path} ({w}x{h}, {args.platform}) for "{args.title}"')


if __name__ == "__main__":
    main()
