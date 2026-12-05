#!/usr/bin/env python3
"""Cuts the Crossbowman's painted quarrel out of the sheet the picture tool returned (original/t1_quarrel.png,
bytes untouched, a true transparent ground) into two pieces (pieces/) and writes part.json.

Run from the repository's root or from this folder: python3 assets-src/fx-quarrel/cut.py

What it does, and nothing else:
  1. reads the tool's file and finds the box of its paint (alpha over SEEN: the tool's ground carries a faint
     haze of alpha 1 to 11 that is no paint);
  2. pieces/quarrel.png: that box with MARGIN clear pixels round it, the tool's own colours and alpha, pixel
     for pixel (the haze outside paint is set clear; nothing is repainted, scaled or turned);
  3. pieces/quarrel-mask.png: the same box and the same alpha with every colour white: the quarrel's own
     outline as a shape, which the code tints and lays pushed out round the quarrel as the plan's two lines
     (game-plan/BALANCE-feel.md l.200: "Two lines round the painted missile, laid by code, never painted");
  4. MEASURES the quarrel's length (the box of alpha over HALF, tip to nock) and writes it into part.json as
     the pixels that stand for `shot_body_max_len_L` (l.202: "a painted missile is at most
     `shot_body_max_len_L` long"), with its breadths at the vanes, the shaft and the head into
     pieces/index.json.
"""
import hashlib, json, os
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = 'original/t1_quarrel.png'
SEEN = 11      # of 255: an alpha over this is paint (the packer's own floor of a clean alpha is 12)
HALF = 127     # of 255: the outline, as the game's edge has it (the 50 percent contour)
MARGIN = 8     # clear pixels round the paint


# THE STOUT TAKE (the lead's ruling of Dec 5, 2026, 5:11 AM MT: one more round, three takes at most, a STOUT quarrel):
# `python3 assets-src/fx-quarrel/cut.py stout` cuts the take picked of that round into pieces/quarrel-stout.png and its
# mask, and writes `part-stout.waits.json` (a part `fx-quarrel-stout` for the sheets' own trial pack; not the game's).
STOUT_SHEET = 'original/t3_quarrel_stout.png'


def main(SHEET=SHEET, stem='quarrel', part_name='fx-quarrel', part_file='part.waits.json', index_file='index.json'):
    path = os.path.join(HERE, SHEET)
    raw = open(path, 'rb').read()
    px = np.array(Image.open(path).convert('RGBA'))
    a = px[:, :, 3]
    ys, xs = np.nonzero(a > SEEN)
    x0, y0, x1, y1 = max(0, xs.min() - MARGIN), max(0, ys.min() - MARGIN), min(px.shape[1], xs.max() + 1 + MARGIN), min(px.shape[0], ys.max() + 1 + MARGIN)
    piece = px[y0:y1, x0:x1].copy()
    piece[piece[:, :, 3] <= SEEN] = 0
    mask = piece.copy()
    mask[:, :, :3] = 255
    mask[mask[:, :, 3] == 0] = 0
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    Image.fromarray(piece, 'RGBA').save(os.path.join(HERE, 'pieces', stem + '.png'))
    Image.fromarray(mask, 'RGBA').save(os.path.join(HERE, 'pieces', stem + '-mask.png'))
    # the proofs of the cut: where the piece holds paint it IS the tool's pixel
    back = np.array(Image.open(os.path.join(HERE, 'pieces', stem + '.png')))
    keep = back[:, :, 3] > 0
    assert (back[keep] == px[y0:y1, x0:x1][keep]).all(), 'the piece is not the tool\'s pixels'
    solid = piece[:, :, 3] > HALF
    hy, hx = np.nonzero(solid)
    length = int(hx.max() - hx.min() + 1)
    cols = solid.sum(axis=0)
    third = length // 3
    lo = int(hx.min())
    breadth = {'vanes': int(cols[lo:lo + third].max()), 'shaft': int(np.median(cols[lo + third:lo + 2 * third])), 'head': int(cols[lo + 2 * third:].max())}
    index = {
        'sheet': SHEET, 'sha256': hashlib.sha256(raw).hexdigest(), 'sheetSize': [int(px.shape[1]), int(px.shape[0])],
        'box': [int(x0), int(y0), int(x1), int(y1)], 'pieceSize': [int(piece.shape[1]), int(piece.shape[0])],
        'lengthPx': length, 'breadthPx': breadth, 'breadthOfLength': {k: round(v / length, 4) for k, v in breadth.items()},
        'paintPx': int(solid.sum()), 'hazeClearedPx': int(((a > 0) & (a <= SEEN)).sum()),
    }
    json.dump(index, open(os.path.join(HERE, 'pieces', index_file), 'w'), indent=1)
    part = {
        'part': part_name, 'pack': 'common',
        'size': {'px': length, 'setting': 'shot_body_max_len_L'},
        'anchor': 'centre', 'alpha': 'clean',
        'frames': [
            {'name': 'quarrel', 'file': f'pieces/{stem}.png', 'from': SHEET},
            {'name': 'quarrel-mask', 'file': f'pieces/{stem}-mask.png', 'from': SHEET},
        ],
    }
    # THE PART WAITS: the packer reads `part.json` alone, and the game's packs are the sheets builder's to commit. Until the
    # scene's seams for a shot land and the sheets builder packs the part, the file is `part.waits.json` (the packer
    # does not read it, so the packs of the game stand as committed). Renamed to `part.json` in the rev that lays it.
    json.dump(part, open(os.path.join(HERE, part_file), 'w'), indent=2)
    print(json.dumps(index))


if __name__ == '__main__':
    import sys
    if sys.argv[1:] == ['stout']:
        main(STOUT_SHEET, 'quarrel-stout', 'fx-quarrel-stout', 'part-stout.waits.json', 'index-stout.json')
    else:
        main()
