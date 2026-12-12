#!/usr/bin/env python3
"""
Renders one quote/stat card (1080x1080 PNG, on-brand palette, bold-sans template — the
direction David picked 2026-12-12) from an entry in data/social-quotes.json.

Usage: python3 scripts/social/generate_card.py <entry-id> <output-path.png>

Uses cairocffi (not a browser) so it runs anywhere with a system sans-bold font installed,
no Chromium/Playwright download needed. Needs: pip install cairocffi --break-system-packages

Does not touch data/social-quotes.json — the caller marks an entry posted only after the
upload to Instagram/Pinterest actually succeeds.
"""
import json
import sys
import textwrap
from pathlib import Path

import cairocffi as cairo

REPO_ROOT = Path(__file__).resolve().parents[2]

# Locked palette (docs/STRATEGY.md -> Brand Identity / src/styles/global.css)
ESPRESSO = (0x2B / 255, 0x1B / 255, 0x14 / 255)
TERRACOTTA = (0xB5 / 255, 0x54 / 255, 0x2D / 255)
OAT = (0xF4 / 255, 0xED / 255, 0xE1 / 255)
LINE = (0xD9 / 255, 0xCC / 255, 0xB8 / 255)

SIZE = 1080
FONT_BOLD = "DejaVu Sans"  # system font; closest bold-sans available without a browser


def wrap_with_highlight(ctx, text, highlight, font_size, max_width):
    """Lay out `text` word-by-word, measuring with the already-configured bold face, wrapping
    to max_width, and returns a list of lines, each a list of (word, is_accent) tuples."""
    ctx.set_font_size(font_size)
    words = text.split(" ")
    highlight_words = highlight.split(" ") if highlight else []
    lines = []
    current = []
    current_width = 0
    i = 0
    while i < len(words):
        # Check whether the highlight phrase starts here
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
            current = []
            current_width = 0
        current.append((word, is_accent))
        current_width += w
        i += advance
    if current:
        lines.append(current)
    return lines


def main():
    if len(sys.argv) != 3:
        print("Usage: python3 scripts/social/generate_card.py <entry-id> <output-path.png>")
        sys.exit(1)
    entry_id, out_path = sys.argv[1], sys.argv[2]

    data = json.loads((REPO_ROOT / "data" / "social-quotes.json").read_text())
    entry = next((e for e in data["entries"] if e["id"] == entry_id), None)
    if entry is None:
        print(f'No entry with id "{entry_id}" in data/social-quotes.json')
        sys.exit(1)

    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, SIZE, SIZE)
    ctx = cairo.Context(surface)

    # Background
    ctx.set_source_rgb(*ESPRESSO)
    ctx.paint()

    # Soft terracotta radial glow, top-right
    grad = cairo.RadialGradient(SIZE * 0.78, SIZE * 0.18, 0, SIZE * 0.78, SIZE * 0.18, SIZE * 0.5)
    grad.add_color_stop_rgba(0, *TERRACOTTA, 0.35)
    grad.add_color_stop_rgba(1, *TERRACOTTA, 0)
    ctx.set_source(grad)
    ctx.paint()

    # Rounded-rect frame
    margin, radius = 64, 18
    x0, y0 = margin, margin
    x1, y1 = SIZE - margin, SIZE - margin
    ctx.new_path()
    ctx.arc(x0 + radius, y0 + radius, radius, 3.1416, 1.5 * 3.1416)
    ctx.arc(x1 - radius, y0 + radius, radius, 1.5 * 3.1416, 0)
    ctx.arc(x1 - radius, y1 - radius, radius, 0, 0.5 * 3.1416)
    ctx.arc(x0 + radius, y1 - radius, radius, 0.5 * 3.1416, 3.1416)
    ctx.close_path()
    ctx.set_source_rgba(*OAT, 0.35)
    ctx.set_line_width(1.5)
    ctx.stroke()

    # Stat text, bold, wrapped, centered, with the highlight phrase in terracotta
    ctx.select_font_face(FONT_BOLD, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    font_size = 72
    max_width = SIZE - 2 * 110
    lines = wrap_with_highlight(ctx, entry["text"], entry.get("highlight"), font_size, max_width)
    line_height = font_size * 1.25
    source_font_size = 24

    block_height = len(lines) * line_height + 70  # + gap + source line
    start_y = (SIZE - block_height) / 2 + font_size

    y = start_y
    for line in lines:
        total_w = sum(ctx.text_extents(w + " ")[4] for w, _ in line)
        total_w -= ctx.text_extents(" ")[4]  # no trailing space on last word
        x = (SIZE - total_w) / 2
        for word, is_accent in line:
            ctx.set_source_rgb(*(TERRACOTTA if is_accent else OAT))
            ctx.move_to(x, y)
            ctx.show_text(word)
            x += ctx.text_extents(word + " ")[4]
        y += line_height

    # Source line, uppercase, letter-spaced-ish via extra word spacing
    ctx.select_font_face(FONT_BOLD, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(source_font_size)
    ctx.set_source_rgb(*LINE)
    source_text = entry["sourceLabel"].upper()
    sw = ctx.text_extents(source_text)[4]
    ctx.move_to((SIZE - sw) / 2, y + 20)
    ctx.show_text(source_text)

    # Wordmark
    ctx.select_font_face(FONT_BOLD, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(28)
    wm1, dot, wm2 = "Finbar", "•", "Coffee"
    w1 = ctx.text_extents(wm1)[4]
    wd = ctx.text_extents(dot)[4]
    w2 = ctx.text_extents(wm2)[4]
    total = w1 + wd + w2
    wx = (SIZE - total) / 2
    wy = SIZE - 96
    ctx.set_source_rgb(*OAT)
    ctx.move_to(wx, wy)
    ctx.show_text(wm1)
    ctx.set_source_rgb(*TERRACOTTA)
    ctx.move_to(wx + w1, wy)
    ctx.show_text(dot)
    ctx.set_source_rgb(*OAT)
    ctx.move_to(wx + w1 + wd, wy)
    ctx.show_text(wm2)

    surface.write_to_png(out_path)
    print(f'Wrote {out_path} for entry "{entry_id}"')


if __name__ == "__main__":
    main()
