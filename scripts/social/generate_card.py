#!/usr/bin/env python3
"""
Renders one quote/stat card from an entry in data/social-quotes.json, sized for Instagram's
feed default (1080x1350, 4:5 — the ratio Instagram itself now recommends over square or
landscape; see docs/STRATEGY.md's 2026-12-12 social entry for the research behind these specs).
Quote cards are Instagram-only (Pinterest gets the per-article pins — see
generate_article_card.py); nothing here currently needs a Pinterest size, but --width/--height
are exposed in case that changes.

Usage: python3 scripts/social/generate_card.py <entry-id> <output-path.png> [--width W --height H]

Uses cairocffi (not a browser) so it runs anywhere with a system sans-bold font installed, no
Chromium/Playwright download needed. Needs: pip install cairocffi --break-system-packages

Does not touch data/social-quotes.json — the caller marks an entry posted only after the
upload to Instagram actually succeeds.
"""
import argparse
import json
from pathlib import Path

import cairocffi as cairo

REPO_ROOT = Path(__file__).resolve().parents[2]

# Locked palette (docs/STRATEGY.md -> Brand Identity / src/styles/global.css)
ESPRESSO = (0x2B / 255, 0x1B / 255, 0x14 / 255)
TERRACOTTA = (0xB5 / 255, 0x54 / 255, 0x2D / 255)
OAT = (0xF4 / 255, 0xED / 255, 0xE1 / 255)
LINE = (0xD9 / 255, 0xCC / 255, 0xB8 / 255)

FONT_BOLD = "DejaVu Sans"  # system font; closest bold-sans available without a browser


def wrap_with_highlight(ctx, text, highlight, font_size, max_width):
    ctx.set_font_size(font_size)
    words = text.split(" ")
    highlight_words = highlight.split(" ") if highlight else []
    lines, current, current_width = [], [], 0
    i = 0
    while i < len(words):
        is_accent = False
        word = words[i]
        if highlight_words and words[i:i + len(highlight_words)] == highlight_words:
            word = " ".join(highlight_words)
            is_accent = True
            advance = len(highlight_words)
        else:
            advance = 1
        w = ctx.text_extents(word + " ")[4]
        if current and current_width + w > max_width:
            lines.append(current)
            current, current_width = [], 0
        current.append((word, is_accent))
        current_width += w
        i += advance
    if current:
        lines.append(current)
    return lines


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("entry_id")
    parser.add_argument("out_path")
    parser.add_argument("--width", type=int, default=1080)
    parser.add_argument("--height", type=int, default=1350)  # Instagram 4:5 feed default
    args = parser.parse_args()

    data = json.loads((REPO_ROOT / "data" / "social-quotes.json").read_text())
    entry = next((e for e in data["entries"] if e["id"] == args.entry_id), None)
    if entry is None:
        print(f'No entry with id "{args.entry_id}" in data/social-quotes.json')
        raise SystemExit(1)

    w, h = args.width, args.height
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h)
    ctx = cairo.Context(surface)

    ctx.set_source_rgb(*ESPRESSO)
    ctx.paint()

    grad = cairo.RadialGradient(w * 0.78, h * 0.14, 0, w * 0.78, h * 0.14, max(w, h) * 0.45)
    grad.add_color_stop_rgba(0, *TERRACOTTA, 0.35)
    grad.add_color_stop_rgba(1, *TERRACOTTA, 0)
    ctx.set_source(grad)
    ctx.paint()

    # Rounded-rect frame, inset proportionally so it reads right at either size.
    margin, radius = w * 0.06, 18
    x0, y0 = margin, margin
    x1, y1 = w - margin, h - margin
    ctx.new_path()
    ctx.arc(x0 + radius, y0 + radius, radius, 3.1416, 1.5 * 3.1416)
    ctx.arc(x1 - radius, y0 + radius, radius, 1.5 * 3.1416, 0)
    ctx.arc(x1 - radius, y1 - radius, radius, 0, 0.5 * 3.1416)
    ctx.arc(x0 + radius, y1 - radius, radius, 0.5 * 3.1416, 3.1416)
    ctx.close_path()
    ctx.set_source_rgba(*OAT, 0.35)
    ctx.set_line_width(1.5)
    ctx.stroke()

    # Keep text inside a centered "safe zone" (Instagram crops 4:5 to 3:4 on the profile grid —
    # see the 2026-12-12 STRATEGY.md note — so content shouldn't hug the top/bottom edge).
    safe_top = h * 0.5 - (w * 0.75) / 2
    safe_bottom = h * 0.5 + (w * 0.75) / 2

    ctx.select_font_face(FONT_BOLD, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    font_size = w * 0.067
    max_width = w - 2 * (w * 0.1)
    lines = wrap_with_highlight(ctx, entry["text"], entry.get("highlight"), font_size, max_width)
    line_height = font_size * 1.25
    source_font_size = w * 0.0222

    block_height = len(lines) * line_height + 70
    start_y = max(safe_top, (h - block_height) / 2) + font_size

    y = start_y
    for line in lines:
        total_w = sum(ctx.text_extents(word + " ")[4] for word, _ in line) - ctx.text_extents(" ")[4]
        x = (w - total_w) / 2
        for word, is_accent in line:
            ctx.set_source_rgb(*(TERRACOTTA if is_accent else OAT))
            ctx.move_to(x, y)
            ctx.show_text(word)
            x += ctx.text_extents(word + " ")[4]
        y += line_height

    ctx.select_font_face(FONT_BOLD, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(source_font_size)
    ctx.set_source_rgb(*LINE)
    source_text = entry["sourceLabel"].upper()
    sw = ctx.text_extents(source_text)[4]
    ctx.move_to((w - sw) / 2, min(y + 20, safe_bottom - 60))
    ctx.show_text(source_text)

    ctx.select_font_face(FONT_BOLD, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(w * 0.026)
    wm1, dot, wm2 = "Finbar", "•", "Coffee"
    w1, wd, w2 = (ctx.text_extents(t)[4] for t in (wm1, dot, wm2))
    total = w1 + wd + w2
    wx = (w - total) / 2
    wy = h - h * 0.065
    ctx.set_source_rgb(*OAT)
    ctx.move_to(wx, wy)
    ctx.show_text(wm1)
    ctx.set_source_rgb(*TERRACOTTA)
    ctx.move_to(wx + w1, wy)
    ctx.show_text(dot)
    ctx.set_source_rgb(*OAT)
    ctx.move_to(wx + w1 + wd, wy)
    ctx.show_text(wm2)

    surface.write_to_png(args.out_path)
    print(f'Wrote {args.out_path} ({w}x{h}) for entry "{args.entry_id}"')


if __name__ == "__main__":
    main()
