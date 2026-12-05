#!/usr/bin/env python3
"""Cuts the Runner's thrown knife out of the sheet the picture tool returned (original/t1_knife_leaf.png, bytes
untouched, a true transparent ground) into one piece (pieces/knife.png) and writes part.waits.json.

Run from the repository's root or from this folder: python3 assets-src/fx-knife/cut.py

What it does, and nothing else (the same cut as assets-src/fx-quarrel/cut.py):
  1. reads the tool's file and finds the box of its paint (alpha over SEEN);
  2. pieces/knife.png: that box with MARGIN clear pixels round it, the tool's own colours and alpha, pixel for
     pixel (alpha at or under SEEN is set clear; nothing is repainted, scaled or turned);
  3. MEASURES the knife's length (the box of alpha over HALF, pommel to point) and writes it into the part as the
     pixels that stand for `shot_body_max_len_L` (game-plan/BALANCE-feel.md l.202: "a painted missile is at most
     `shot_body_max_len_L` long"; PICK K1: the knife takes the whole of it, as the quarrel does), with its
     breadths at the pommel, the grip and the blade into pieces/index.json.

THE PART WAITS: the packer reads `part.json` alone, and the game's packs are the sheets builder's to commit. The file
is `part.waits.json` until the lead's word on the sheet and the sheets builder's count of the common pack's frames
after it. A trial pack for a sheet is made in a side tree where the file is copied to `part.json`.
"""
import hashlib, json, os
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = 'original/t1_knife_leaf.png'
SEEN = 11      # of 255: an alpha over this is paint (the packer's own floor of a clean alpha is 12)
HALF = 127     # of 255: the outline, as the game's edge has it (the 50 percent contour)
MARGIN = 8     # clear pixels round the paint


def main():
    path = os.path.join(HERE, SHEET)
    raw = open(path, 'rb').read()
    px = np.array(Image.open(path).convert('RGBA'))
    a = px[:, :, 3]
    ys, xs = np.nonzero(a > SEEN)
    x0, y0, x1, y1 = max(0, xs.min() - MARGIN), max(0, ys.min() - MARGIN), min(px.shape[1], xs.max() + 1 + MARGIN), min(px.shape[0], ys.max() + 1 + MARGIN)
    piece = px[y0:y1, x0:x1].copy()
    piece[piece[:, :, 3] <= SEEN] = 0
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    Image.fromarray(piece, 'RGBA').save(os.path.join(HERE, 'pieces', 'knife.png'))
    # the proof of the cut: where the piece holds paint it IS the tool's pixel
    back = np.array(Image.open(os.path.join(HERE, 'pieces', 'knife.png')))
    keep = back[:, :, 3] > 0
    assert (back[keep] == px[y0:y1, x0:x1][keep]).all(), 'the piece is not the tool\'s pixels'
    solid = piece[:, :, 3] > HALF
    hy, hx = np.nonzero(solid)
    length = int(hx.max() - hx.min() + 1)
    cols = solid.sum(axis=0)
    third = length // 3
    lo = int(hx.min())
    breadth = {'pommel': int(cols[lo:lo + third // 2].max()), 'grip': int(np.median(cols[lo + third // 2:lo + third])), 'blade': int(cols[lo + third:].max())}
    # how far the paint's middle row lies from the piece's middle row (the piece is laid by its centre: 0 wanted)
    rows = np.nonzero(solid.any(axis=1))[0]
    index = {
        'sheet': SHEET, 'sha256': hashlib.sha256(raw).hexdigest(), 'sheetSize': [int(px.shape[1]), int(px.shape[0])],
        'box': [int(x0), int(y0), int(x1), int(y1)], 'pieceSize': [int(piece.shape[1]), int(piece.shape[0])],
        'lengthPx': length, 'breadthPx': breadth, 'breadthOfLength': {k: round(v / length, 4) for k, v in breadth.items()},
        'paintPx': int(solid.sum()), 'hazeClearedPx': int(((a > 0) & (a <= SEEN)).sum()),
        'paintMiddleOffPiecesMiddlePx': [round((hx.min() + hx.max() + 1) / 2 - piece.shape[1] / 2, 2), round((rows.min() + rows.max() + 1) / 2 - piece.shape[0] / 2, 2)],
    }
    json.dump(index, open(os.path.join(HERE, 'pieces', 'index.json'), 'w'), indent=1)
    part = {
        'part': 'fx-knife', 'pack': 'common',
        'size': {'px': length, 'setting': 'shot_body_max_len_L'},
        'anchor': 'centre', 'alpha': 'clean',
        'frames': [{'name': 'knife', 'file': 'pieces/knife.png', 'from': SHEET}],
    }
    json.dump(part, open(os.path.join(HERE, 'part.waits.json'), 'w'), indent=2)
    print(json.dumps(index))


if __name__ == '__main__':
    main()
