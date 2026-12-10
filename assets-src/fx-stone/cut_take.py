#!/usr/bin/env python3
"""Cuts the two stones of the take original/t1_stones_above.png (the tool's file, bytes untouched) into
pieces/above-a.png (the left stone) and pieces/above-b.png (the right one).

Run from the repository's root or from this folder: python3 assets-src/fx-stone/cut_take.py

What it does, and nothing else:
  1. holds the original to its sha256 (SHA, written when the take was made);
  2. finds the joined pieces of paint (alpha over SEEN) and keeps the two large ones, left then right;
     anything else (a stray speck) is counted and left out;
  3. trims each to its paint and writes it with its own size: its painted box, its solid area, the radius
     of the circle of that area and the middle of its solid paint (the point a turn goes round).
No colour is repainted, no pixel is scaled and no alpha is changed.
"""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ORIGINAL = 'original/t1_stones_above.png'
SHA = '106cbfe509c7394b31f7de349b92d81c21af26fd18ee4bb70b0b6f1796c443b1'
SEEN = 8      # the items' own rule (assets-src/items/RECIPE.md): the paint is every pixel whose alpha is over 8
SOLID = 128   # an alpha that counts as the stone itself when its area is measured
LARGE = 10000  # px of paint: a piece under this is a speck, not a stone


def main():
    data = (HERE / ORIGINAL).read_bytes()
    sha = hashlib.sha256(data).hexdigest()
    if sha != SHA:
        raise SystemExit(f'cut_take.py: {ORIGINAL} is not the take ({sha})')
    px = np.array(Image.open(HERE / ORIGINAL).convert('RGBA'))
    paint = px[:, :, 3] > SEEN
    labels, n = ndimage.label(paint)
    sizes = ndimage.sum(paint, labels, range(1, n + 1))
    big = [i + 1 for i in range(n) if sizes[i] >= LARGE]
    if len(big) != 2:
        raise SystemExit(f'cut_take.py: {len(big)} large pieces of paint, two stones wanted')
    specks = int(sum(sizes[i] for i in range(n) if sizes[i] < LARGE))
    boxes = ndimage.find_objects(labels)
    big.sort(key=lambda i: boxes[i - 1][1].start)
    index = {'original': ORIGINAL, 'sha256': sha, 'bytes': len(data), 'size': [px.shape[1], px.shape[0]], 'specksLeftOutPx': specks, 'stones': {}}
    for name, i in zip(('above-a', 'above-b'), big):
        sl = boxes[i - 1]
        out = px[sl].copy()
        out[labels[sl] != i] = 0
        solid = out[:, :, 3] >= SOLID
        area = int(solid.sum())
        ys, xs = np.nonzero(solid)
        al = out[:, :, 3][solid]
        Image.fromarray(out).save(HERE / 'pieces' / f'{name}.png')
        index['stones'][name] = {
            'file': f'pieces/{name}.png', 'box': [int(sl[1].start), int(sl[0].start), int(out.shape[1]), int(out.shape[0])],
            'frame': [int(out.shape[1]), int(out.shape[0])], 'solidAreaPx': area, 'roundRadiusPx': round(float(np.sqrt(area / np.pi)), 2),
            'middle': [round(float(xs.mean() + 0.5) / out.shape[1], 4), round(float(ys.mean() + 0.5) / out.shape[0], 4)],
            # MEASURED: how solid the tool's own alpha is on the stone (not changed here)
            'alphaOfTheSolid': {'least': int(al.min()), 'middle': int(np.median(al)), 'most': int(al.max())},
            'sha256': hashlib.sha256((HERE / 'pieces' / f'{name}.png').read_bytes()).hexdigest(),
        }
    (HERE / 'pieces' / 'index-above.json').write_text(json.dumps(index, indent=1) + '\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
