"""The seat of a button's icon and the rule after it, MEASURED on the approved Main Menu (UI5-1): the words of the
row `button.seat` that the painter reads (`seat` in binds.json), every length a share of the plate's drawn height.

Run from the repo's root (this clone holds no references/approved/: the file is passed in, e.g. made by
`git show "origin/main:references/approved/Dusk Knight - Approved - UI5-1 - Main menu - 1671x941.png" > /tmp/UI5-1.png`):

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/pieces/seat_measure.py /tmp/UI5-1.png            prints the measures
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/pieces/seat_measure.py /tmp/UI5-1.png --check    and holds binds.json to them

What is read, on the NEW RUN button (BOX, px of the approved picture; RECIPE.md, KIT 35): the plate's height between
its two dark outlines on a column right of the seat; the plate's left tip, the seat's two dark outlines and the rule's
gold columns on the row through the plate's middle; the rule's height on its brightest column. And on the kit's own
piece (pieces/button.seat.png): the socket's flat face between the ring's two inner edges, of which the icon's box is
the square that fits the round face (the face's width over the square root of 2). NOTHING HERE IS A NUMBER OF THE
GAME: the thresholds are the reading's own, of 255.
"""
import hashlib
import json
import math
import sys
from pathlib import Path
from PIL import Image

KIT = Path(__file__).resolve().parents[1]
BINDS = KIT / 'binds.json'
PIECE = KIT / 'pieces' / 'button.seat.png'
ROW = 'button.seat'
# The approved picture this reading is of (references/approved/MANIFEST.sha256 holds the same).
APPROVED_SHA256 = '3cfe252075929c0ca75a82d82b5e4b7a8ab9d9a246b4a57d04f90a7441968067'
# The NEW RUN button's left end on the approved Main Menu, px of the picture (left, top, right, bottom).
BOX = (72, 477, 229, 594)
# A column of the plate right of the rule, where the plate's two outlines are read.
PLATE_AT = 300
# The reading's own thresholds, of 255: an outline is this dark at most; gold is this much redder than blue.
DARK = 16
GOLD = 70
# The words are written to this many places; a check allows half a step of it more.
PLACES = 2
THICK_PLACES = 3
# The words the measure gives (`on` is the script's, pipeline/art/ui_kit.mjs SEATED; `rule_fill` a pick, said in `seat_why`).
MEASURED = ['across', 'in', 'icon', 'rule_in', 'rule_tall', 'rule_thick', 'gap']


def lum(p):
    return max(p[:3])


def measure(path):
    im = Image.open(path).convert('RGB')
    px = im.load()
    x0, y0, x1, y1 = BOX
    # The plate's height: from its top outline to its bottom outline on the column PLATE_AT.
    darks = [y for y in range(y0, y1) if lum(px[PLATE_AT, y]) <= DARK]
    top, bottom = min(darks), max(darks)
    high = bottom - top
    mid = (top + bottom) // 2
    # Along the row through the plate's middle: the tip (the first dark px), then the outlines after it.
    row = [x for x in range(x0, x1) if lum(px[x, mid]) <= DARK]
    tip = row[0]
    # The seat's two outlines: the widest pair of dark px with no dark px between them left of the rule.
    gold = [x for x in range(x0, x1) if px[x, mid][0] - px[x, mid][2] >= GOLD]
    # The rule: the last run of gold px of the row (the stud and the plate's edge lie left of the seat).
    rule = [gold[-1]]
    while rule[0] - 1 in gold:
        rule.insert(0, rule[0] - 1)
    before = [x for x in row if x < rule[0]]
    gaps = sorted(((b - a, a, b) for a, b in zip(before, before[1:])), reverse=True)
    _, left, right = gaps[0]
    across = right - left
    seat_mid = (left + right) / 2
    rule_mid = (rule[0] + rule[-1]) / 2
    # The rule's height on its brightest column, and its thickness: the gold px of a row, the mean over its height.
    col = max(rule, key=lambda x: px[x, mid][0] - px[x, mid][2])
    # (the run of gold rows through the plate's middle: the plate's own gold edge lies above and below it)
    is_gold = lambda y: px[col, y][0] - px[col, y][2] >= GOLD
    ys = [mid]
    while is_gold(ys[0] - 1):
        ys.insert(0, ys[0] - 1)
    while is_gold(ys[-1] + 1):
        ys.append(ys[-1] + 1)
    tall = max(ys) - min(ys) + 1
    thick = sum(sum(1 for x in range(rule[0] - 2, rule[-1] + 3) if px[x, y][0] - px[x, y][2] >= GOLD) for y in ys) / len(ys)
    # The kit's piece: the flat face between the ring's inner edges on its middle row (the ring is the bright px at each end).
    piece = Image.open(PIECE).convert('RGBA')
    pp = piece.load()
    my = piece.height // 2
    bright = [lum(pp[x, my]) for x in range(piece.width)]
    edge = max(bright) * 0.5
    half = piece.width // 2
    ring_l = max(x for x in range(half) if bright[x] >= edge)
    ring_r = min(x for x in range(half, piece.width) if bright[x] >= edge)
    face = (ring_r - ring_l - 1) / piece.width
    return {
        'px': {'plate_high': high, 'tip': tip, 'seat': [left, right], 'rule': [rule[0], rule[-1]], 'rule_rows': [min(ys), max(ys)], 'face_of_piece': [ring_l, ring_r, piece.width]},
        'across': round(across / high, PLACES),
        'in': round((seat_mid - tip) / high, PLACES),
        'icon': round(face / math.sqrt(2), PLACES),
        'rule_in': round((rule_mid - tip) / high, PLACES),
        'rule_tall': round(tall / high, PLACES),
        'rule_thick': round(thick / high, THICK_PLACES),
        # The clear room UI5-1 leaves between the seat and the rule: a word stands no nearer the rule than the seat does.
        'gap': round((rule[0] - right - 1) / high, PLACES),
    }


def main():
    path = Path(sys.argv[1])
    got = hashlib.sha256(path.read_bytes()).hexdigest()
    if not got.startswith(APPROVED_SHA256):
        sys.exit(f'seat: {path} is not the approved Main Menu this reading is of (sha256 {got[:12]}, not {APPROVED_SHA256})')
    m = measure(path)
    print('seat: MEASURED on', path.name, json.dumps(m))
    if '--check' in sys.argv:
        seat = json.loads(BINDS.read_text())['rows'][ROW].get('seat', {})
        faults = [f'{w}: binds.json says {seat.get(w)}, the measure {m[w]}' for w in MEASURED if seat.get(w) != m[w]]
        for f in faults:
            print('seat: FAULT', f)
        print(f'seat: {len(MEASURED)} words checked, {len(faults)} faults')
        sys.exit(1 if faults else 0)


if __name__ == '__main__':
    main()
