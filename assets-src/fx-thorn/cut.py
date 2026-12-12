#!/usr/bin/env python3
"""Cuts the three enemy missiles that are no quarrel out of the kept takes (the lead's word of Dec 11, 2026, 10:20 PM MT,
fx141: "YOUR THREE PICKS STAND as working looks under the guard: the thorn take 1 (the arrow), the hex bolt take 2
(the shard), the spit take 1 (the bile). Cut and build them"), each into one piece of its own folder, and writes
each part.json.

Run from the repository's root: python3 assets-src/fx-thorn/cut.py            (the three)
                                python3 assets-src/fx-thorn/cut.py fx-spit    (one)

What it does to each, and nothing else (the same cut as assets-src/fx-knife/cut.py and assets-src/fx-quarrel/cut.py):
  1. reads the tool's file (original/, bytes untouched) and finds the box of its paint (alpha over SEEN);
  2. pieces/<name>.png: that box with MARGIN clear pixels round it, the tool's own colours and alpha, pixel for
     pixel (alpha at or under SEEN is set clear; NOTHING IS REPAINTED, SCALED, TURNED OR BENT);
  3. MEASURES the missile's length (the box of alpha over HALF) and writes it into the part as the pixels that
     stand for `shot_body_max_len_L` (game-plan/BALANCE-feel.md l.203: "a painted missile is at most
     `shot_body_max_len_L` long"; PICK: each takes the whole of it, as the quarrel and the knife do);
  4. MEASURES its outline in SLICES stretches of its length, butt to point: how far the paint reaches up and down
     the picture from the middle line of its box, as shares of half its breadth (pieces/index.json, `outline`).
     The figure the code lays its two lines about (src/world/effects/shots.ts, FIGURES) is held against these by
     tests/world/effects/shot-thrown.test.ts.

THE ARROW'S HEAD (the lead, fx141: "the arrow with its head straight if the cut can do it without a new take"):
THE CUT CANNOT, and says why in the index (`point`): the horn head is PAINTED curved, and a cut that keeps the
tool's pixels can move or turn the whole piece and no more. What it measures: how far the point's end lies off the
middle line of the piece (the piece is laid by its centre, so that is how far the point flies beside its way).
"""
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SEEN = 11      # of 255: an alpha over this is paint (the packer's own floor of a clean alpha is 12)
HALF = 127     # of 255: the outline, as the game's edge has it (the 50 percent contour)
MARGIN = 8     # clear pixels round the paint
SLICES = 20    # PICK: stretches of the length the outline is measured in (a twentieth is 2 px of the 40 the computer draws)
END = 3        # px of the original: the columns read for where the point and the butt end

# part, the kept take, the frame's name
KEPT = [('fx-thorn', 'original/t1_thorn_arrow.png', 'thorn'),
        ('fx-hexbolt', 'original/t2_hexbolt_shard.png', 'hexbolt'),
        ('fx-spit', 'original/t1_spit_bile.png', 'spit')]


def cut(part, sheet, name):
    here = os.path.join(ROOT, 'assets-src', part)
    path = os.path.join(here, sheet)
    raw = open(path, 'rb').read()
    px = np.array(Image.open(path).convert('RGBA'))
    a = px[:, :, 3]
    ys, xs = np.nonzero(a > SEEN)
    x0, y0, x1, y1 = max(0, xs.min() - MARGIN), max(0, ys.min() - MARGIN), min(px.shape[1], xs.max() + 1 + MARGIN), min(px.shape[0], ys.max() + 1 + MARGIN)
    piece = px[y0:y1, x0:x1].copy()
    piece[piece[:, :, 3] <= SEEN] = 0
    os.makedirs(os.path.join(here, 'pieces'), exist_ok=True)
    out = os.path.join(here, 'pieces', name + '.png')
    Image.fromarray(piece, 'RGBA').save(out)
    # the proof of the cut: where the piece holds paint it IS the tool's pixel
    back = np.array(Image.open(out))
    keep = back[:, :, 3] > 0
    assert (back[keep] == px[y0:y1, x0:x1][keep]).all(), 'the piece is not the tool\'s pixels'
    solid = piece[:, :, 3] > HALF
    hy, hx = np.nonzero(solid)
    lo, hi, top, bot = int(hx.min()), int(hx.max()) + 1, int(hy.min()), int(hy.max()) + 1
    length, breadth, mid = hi - lo, bot - top, (top + bot) / 2
    outline = []
    for i in range(SLICES):
        rows = np.nonzero(solid[:, lo + i * length // SLICES:lo + (i + 1) * length // SLICES].any(axis=1))[0]
        outline.append([round((mid - rows.min()) / (breadth / 2), 3), round((rows.max() + 1 - mid) / (breadth / 2), 3)] if len(rows) else [0, 0])
    end = lambda cols: float(np.nonzero(solid[:, cols].any(axis=1))[0].mean() + 0.5 - mid)   # noqa: E731
    index = {
        'sheet': sheet, 'sha256': hashlib.sha256(raw).hexdigest(), 'sheetSize': [int(px.shape[1]), int(px.shape[0])],
        'box': [int(x0), int(y0), int(x1), int(y1)], 'pieceSize': [int(piece.shape[1]), int(piece.shape[0])],
        'lengthPx': length, 'breadthPx': breadth, 'breadthOfLength': round(breadth / length, 4),
        'paintPx': int(solid.sum()), 'hazeClearedPx': int(((a > 0) & (a <= SEEN)).sum()),
        'paintMiddleOffPiecesMiddlePx': [round((lo + hi) / 2 - piece.shape[1] / 2, 2), round(mid - piece.shape[0] / 2, 2)],
        'slices': SLICES, 'outline': outline,
        'point': {'offTheMiddleLinePx': round(end(slice(hi - END, hi)), 1), 'offTheMiddleLineOfBreadth': round(end(slice(hi - END, hi)) / breadth, 4),
                  'buttOffTheMiddleLineOfBreadth': round(end(slice(lo, lo + END)) / breadth, 4),
                  'said': 'down the picture is positive; the piece is laid by its centre, so this is how far the point flies beside its way, as a share of the breadth drawn'},
    }
    json.dump(index, open(os.path.join(here, 'pieces', 'index.json'), 'w'), indent=1)
    open(os.path.join(here, 'pieces', 'index.json'), 'a').write('\n')
    part_json = {
        'part': part, 'pack': 'common',
        'size': {'px': length, 'setting': 'shot_body_max_len_L'},
        'anchor': 'centre', 'alpha': 'clean',
        'frames': [{'name': name, 'file': f'pieces/{name}.png', 'from': sheet}],
    }
    json.dump(part_json, open(os.path.join(here, 'part.json'), 'w'), indent=2)
    print(part, json.dumps({k: index[k] for k in ('pieceSize', 'lengthPx', 'breadthPx', 'breadthOfLength', 'paintMiddleOffPiecesMiddlePx', 'point')}))
    print('  outline up:  ', ' '.join(f'{u:.2f}' for u, _ in outline))
    print('  outline down:', ' '.join(f'{d:.2f}' for _, d in outline))


if __name__ == '__main__':
    want = sys.argv[1:] or [k[0] for k in KEPT]
    for part, sheet, name in KEPT:
        if part in want:
            cut(part, sheet, name)
