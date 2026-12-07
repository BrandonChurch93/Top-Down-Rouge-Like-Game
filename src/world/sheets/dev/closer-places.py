# A part's closer cut where no body tells (the props of a land), BEFORE BESIDE AFTER, on one sheet: two stills
# of the game's window of the SAME seed, tick and window (painted.mjs --door, its "painted" still), one on the
# tree before the part took the word `size.closer` and one on the tree after it (the lead's order of Dec 6,
# 2026, 6:26 AM MT: "each with a sheet at true size on the iPad, before beside after").
#   python3 src/world/sheets/dev/closer-places.py <before.png> <after.png> <before pack.json> <after pack.json> <part> <what> <out dir>
# THE PLACES are found, not typed: every pixel of the window where the two stills differ is marked, the marks
# that lie within CELL pixels of each other are one place, and the places are shown from the one with the most
# differing pixels down, as many as the sheet's MOST. What differs and is not shown is counted and said.
# Each place: at TRUE SIZE (the window's own pixels, one for one), before left and after right, and under it
# the same pixels 4 times (nearest, nothing smoothed), for the eye. Both sides are cut at the SAME box.
# Nothing of the game is typed here: the seed and the tick are read from the still's name, the part's pixels a
# L from the two pack.json handed in (the trees' own, written out by hand). A proof sheet: JPEG of quality 92.
import json
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

before_png, after_png, before_pack, after_pack, part, what, out = sys.argv[1:8]
# the sheet's own: a place's cell and rim in pixels of the window, how many places are shown, the times of the
# look, the sheet's paper. No number of the game.
CELL, RIM, MOST, TIMES = 16, 10, 8, 4
GAP, PAD, LINE = 8, 12, 26
INK, DIM, PAPER = (236, 232, 222), (170, 166, 156), (20, 20, 24)


def fail(words):
    sys.stderr.write(f"closer-places: {words}\n")
    sys.exit(1)


def px_a_l(pack_file):
    pack = json.load(open(pack_file))
    frames = [k for k in pack['frames'] if k.split('/')[0] == part]
    told = pack['parts'].get(part)
    if not frames or told is None:
        fail(f"{pack_file} holds no frame of {part}")
    return len(frames), f"{told['pxPerL']} px a L" + (f" (closer: {told['closer']})" if 'closer' in told else '')


a = Image.open(before_png).convert('RGB')
b = Image.open(after_png).convert('RGB')
if a.size != b.size:
    fail(f"the two stills are of two sizes: {a.size} and {b.size}")
named = [re.search(r'seed (\d+) tick (\d+)', os.path.basename(f)) for f in (before_png, after_png)]
if not all(named) or named[0].groups() != named[1].groups():
    fail("the two stills' names do not say the same seed and tick")
seed, tick = named[0].groups()
W, H = a.size
differ = np.any(np.asarray(a) != np.asarray(b), axis=2)
count = int(differ.sum())
if count == 0:
    fail("the two stills are the same pixel for pixel: nothing was cut closer in this window")

# the places: cells of CELL pixels that hold a differing pixel, joined where they touch (corners too)
gh, gw = -(-H // CELL), -(-W // CELL)
cells = np.zeros((gh, gw), dtype=bool)
ys, xs = np.nonzero(differ)
cells[ys // CELL, xs // CELL] = True
label = np.zeros((gh, gw), dtype=int)
places = []
for cy, cx in zip(*np.nonzero(cells)):
    if label[cy, cx]:
        continue
    n = len(places) + 1
    stack, label[cy, cx] = [(int(cy), int(cx))], n
    box = [int(cx), int(cy), int(cx), int(cy)]
    while stack:
        y, x = stack.pop()
        box = [min(box[0], x), min(box[1], y), max(box[2], x), max(box[3], y)]
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                yy, xx = y + dy, x + dx
                if 0 <= yy < gh and 0 <= xx < gw and cells[yy, xx] and not label[yy, xx]:
                    label[yy, xx] = n
                    stack.append((yy, xx))
    x0, y0, x1, y1 = box[0] * CELL, box[1] * CELL, min(W, (box[2] + 1) * CELL), min(H, (box[3] + 1) * CELL)
    sub = differ[y0:y1, x0:x1]
    sy, sx = np.nonzero(sub)
    tight = (x0 + int(sx.min()), y0 + int(sy.min()), x0 + int(sx.max()) + 1, y0 + int(sy.max()) + 1)
    places.append({'px': int(sub.sum()), 'box': (max(0, tight[0] - RIM), max(0, tight[1] - RIM), min(W, tight[2] + RIM), min(H, tight[3] + RIM))})
places.sort(key=lambda p: (-p['px'], p['box']))
shown = places[:MOST]

n_before, l_before = px_a_l(before_pack)
n_after, l_after = px_a_l(after_pack)

try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
except OSError:
    font = ImageFont.load_default()


def pair(box, times):
    w, h = (box[2] - box[0]) * times, (box[3] - box[1]) * times
    tile = Image.new('RGB', (2 * w + GAP, h), PAPER)
    for i, side in enumerate((a, b)):
        cut = side.crop(box)
        tile.paste(cut if times == 1 else cut.resize((w, h), Image.NEAREST), (i * (w + GAP), 0))
    return tile


# rows: the places at true size side by side, then each place 4 times, wrapped at the widest look
looks = [pair(p['box'], TIMES) for p in shown]
trues = [pair(p['box'], 1) for p in shown]
width = max(max(t.width for t in looks), sum(t.width + GAP for t in trues) - GAP)
rows, row = [], []
for t in looks:
    if row and sum(r.width + GAP for r in row) + t.width > width:
        rows.append(row)
        row = []
    row.append(t)
rows.append(row)
words = [
    f"Dusk Knight: {what} at the closer cut, BEFORE (left of each pair) beside AFTER (right), the iPad's window {W}x{H}, seed {seed}, tick {tick}",
    f"{part}: {n_before} frames at {l_before} before; {n_after} frames at {l_after} after",
    f"the two stills differ at {count} pixels in {len(places)} places; shown: the {len(shown)} with the most ({sum(p['px'] for p in shown)} pixels)",
    "top row: TRUE SIZE, the window's own pixels one for one. Below: the same pixels 4 times, nearest.",
]
height = PAD + LINE * len(words) + GAP + max(t.height for t in trues) + GAP + sum(max(t.height for t in r) + GAP for r in rows) + PAD
sheet = Image.new('RGB', (width + 2 * PAD, height), PAPER)
draw = ImageDraw.Draw(sheet)
y = PAD
for i, line in enumerate(words):
    draw.text((PAD, y), line, fill=INK if i == 0 else DIM, font=font)
    y += LINE
y += GAP
x = PAD
for t in trues:
    sheet.paste(t, (x, y))
    x += t.width + GAP
y += max(t.height for t in trues) + GAP
for r in rows:
    x = PAD
    for t in r:
        sheet.paste(t, (x, y))
        x += t.width + GAP
    y += max(t.height for t in r) + GAP
os.makedirs(out, exist_ok=True)
name = f"Dusk Knight - {what} at the closer cut on the iPad, before beside after at true size and 400 percent, seed {seed} tick {tick} - {sheet.width}x{sheet.height}.jpg"
sheet.save(os.path.join(out, name), quality=92)
record = {
    'what': what, 'part': part, 'seed': int(seed), 'tick': int(tick), 'window': [W, H],
    'differ': {'pixels': count, 'places': len(places), 'shown': [{'box': list(p['box']), 'pixels': p['px']} for p in shown]},
    'pxPerL': {'before': l_before, 'after': l_after}, 'frames': {'before': n_before, 'after': n_after}, 'file': name,
}
print(f"closer-places: {os.path.join(out, name)}")
print(f"closer-places: {json.dumps(record)}")
