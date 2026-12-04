# The hand-made proof sheets: rows(grid of (picture, caption), out, head) lays pictures in rows on a dark
# ground, each caption wrapped under its picture (never clipped), a head line over all. No sheet is written
# where two of its pictures are one and the same, pixel for pixel (the lead's rule of Dec 3, 2026, 11:33 PM
# MT: a sheet that sets two states side by side proves its stills differ): differ.py's refuse_equal ends it.
import sys, textwrap
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from differ import refuse_equal
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
def cell(im, caption, w):
    lines = textwrap.wrap(caption, max(10, int(w / 12.6)))
    h = im.height + 10 + 28 * len(lines) + 10
    c = Image.new('RGB', (w, h), (24, 24, 28))
    c.paste(im, ((w - im.width) // 2, 0))
    d = ImageDraw.Draw(c)
    for i, l in enumerate(lines):
        d.text((8, im.height + 10 + 28 * i), l, font=F, fill=(235, 235, 235))
    return c
def rows(grid, out, head=None):
    for line in refuse_equal([(f'row {i + 1} picture {j + 1}', np.array(im.convert('RGB'))) for i, r in enumerate(grid) for j, (im, _) in enumerate(r)], 'rows'):
        print(line)
    built = []
    for r in grid:
        cs = [cell(im, cap, im.width) for im, cap in r]
        h = max(c.height for c in cs)
        row = Image.new('RGB', (sum(c.width for c in cs) + 8 * (len(cs) - 1), h), (24, 24, 28))
        x = 0
        for c in cs:
            row.paste(c, (x, 0)); x += c.width + 8
        built.append(row)
    w = max(r.width for r in built)
    hl = textwrap.wrap(head, int(w / 12.6)) if head else []
    H = sum(r.height for r in built) + 8 * (len(built) - 1) + (28 * len(hl) + 16 if hl else 0)
    s = Image.new('RGB', (w, H), (24, 24, 28))
    d = ImageDraw.Draw(s); y = 8 if hl else 0
    for l in hl:
        d.text((8, y), l, font=F, fill=(255, 255, 255)); y += 28
    y += 8 if hl else 0
    for r in built:
        s.paste(r, (0, y)); y += r.height + 8
    s.save(out); print(out, s.size)
