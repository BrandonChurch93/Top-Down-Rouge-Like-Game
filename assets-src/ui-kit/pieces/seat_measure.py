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

KIT 41, read on the same button: the plate's WIDTH, from its left tip to its right tip on the row through its middle
(the first dark px from RIGHT_FROM on), of which the seat's width is `across_least` (UI5-1 paints one socket, one
size and one place, down a column of plates of two heights: the seat is the column's, not each plate's height's);
and the rule's EDGE, the dark columns that flank the rule: a column beside the rule's gold run is of the edge while
its middle tone over the rule's rows (the median of its px) is darker than every column of the clear room's half
nearer the seat. `rule_edge_thick` is the edge's run with the rule in it; `rule_edge` is the middle colour of its px
that are not gold, written as the rule's own paint is written (clear at both ends).
"""
import hashlib
import json
import math
import statistics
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
# A column right of the button's word, from which the plate's right tip is the first dark px of the middle row.
RIGHT_FROM = 700
# The reading's own thresholds, of 255: an outline is this dark at most; gold is this much redder than blue.
DARK = 16
GOLD = 70
# The words are written to this many places; a check allows half a step of it more.
PLACES = 2
THICK_PLACES = 3
# The words the measure gives (`on` is the script's, pipeline/art/ui_kit.mjs SEATED; `rule_fill` a pick, said in `seat_why`).
MEASURED = ['across', 'across_least', 'in', 'icon', 'rule_in', 'rule_tall', 'rule_thick', 'rule_edge_thick', 'rule_edge', 'gap']
# How the edge's paint is written: the rule's own form (`rule_fill`), clear at both ends, the measured colour between.
EDGE_PAINT = 'linear-gradient(#0000,#{:02x}{:02x}{:02x},#0000)'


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
    # The plate's width: its right tip is the first dark px of the middle row from RIGHT_FROM on.
    right_tip = next(x for x in range(RIGHT_FROM, im.width) if lum(px[x, mid]) <= DARK)
    wide = right_tip - tip
    # The rule's edge: the dark columns either side of the rule's gold run, by their middle tone over the rule's rows.
    tone = lambda x: statistics.median(lum(px[x, y]) for y in ys)
    room = range(right + 1, right + 1 + (rule[0] - right - 1) // 2)
    face_tone = min(tone(x) for x in room)
    flank = [rule[0], rule[-1]]
    while tone(flank[0] - 1) < face_tone:
        flank[0] -= 1
    while tone(flank[1] + 1) < face_tone:
        flank[1] += 1
    dark = [px[x, y] for x in range(flank[0], flank[1] + 1) for y in ys if px[x, y][0] - px[x, y][2] < GOLD]
    edge_rgb = [round(statistics.median(p[i] for p in dark)) for i in range(3)]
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
        'px': {'plate_high': high, 'tip': tip, 'seat': [left, right], 'rule': [rule[0], rule[-1]], 'rule_rows': [min(ys), max(ys)], 'face_of_piece': [ring_l, ring_r, piece.width],
               'right_tip': right_tip, 'plate_wide': wide, 'edge': flank, 'edge_face_tone': face_tone, 'edge_px': len(dark)},
        'across': round(across / high, PLACES),
        'across_least': round(across / wide, THICK_PLACES),
        'in': round((seat_mid - tip) / high, PLACES),
        'icon': round(face / math.sqrt(2), PLACES),
        'rule_in': round((rule_mid - tip) / high, PLACES),
        'rule_tall': round(tall / high, PLACES),
        'rule_thick': round(thick / high, THICK_PLACES),
        'rule_edge_thick': round((flank[1] - flank[0] + 1) / high, THICK_PLACES),
        'rule_edge': EDGE_PAINT.format(*edge_rgb),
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
