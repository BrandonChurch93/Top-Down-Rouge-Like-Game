#!/usr/bin/env python3
"""Cuts the Rune Stones' stone out of the weapon's own icon picture (the planning's clean sheet of round 3,
kept bytes untouched under original/; the same file and the same box as the item icon `rune_stones` of
assets-src/items/recipe.json) into one piece (pieces/stone.png).

Run from the repository's root or from this folder: python3 assets-src/fx-stone/cut.py

What it does, and nothing else:
  1. reads the box of the icon from assets-src/items/recipe.json (id `rune_stones`) and holds the original's
     sha256 to the one written there: no box and no hash is typed here;
  2. keeps the one joined piece of paint in the box (alpha over SEEN, grown by the recipe's `join`, the
     largest piece): a neighbour's paint the box may catch is cleared;
  3. trims to the paint and writes pieces/stone.png and pieces/index.json with the stone's own size: its
     painted box, its painted area and the radius of the circle of that area.
No colour is repainted, no pixel is scaled and nothing is painted in or out.
"""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ITEM = 'rune_stones'
SEEN = 8      # the items' own rule (assets-src/items/RECIPE.md, "The paint is every pixel whose alpha is over 8")
SOLID = 128   # an alpha that counts as the stone itself when its area is measured


def main():
    recipe = json.loads((ROOT / 'assets-src/items/recipe.json').read_text())
    items = recipe if isinstance(recipe, list) else recipe['items']
    item = next(i for i in items if isinstance(i, dict) and i.get('id') == ITEM)
    original = HERE / item['original']
    sha = hashlib.sha256(original.read_bytes()).hexdigest()
    if sha != item['sha256']:
        raise SystemExit(f'cut.py: {original.name} is not the file of the items\' recipe ({sha})')
    x, y, w, h = item['box']
    sheet = np.array(Image.open(original).convert('RGBA'))
    al = sheet[:, :, 3] > SEEN
    outside = int(al[y - 1, x:x + w].sum() + al[y + h, x:x + w].sum() + al[y:y + h, x - 1].sum() + al[y:y + h, x + w].sum())
    if outside:
        raise SystemExit(f'cut.py: the box cuts the paint ({outside} px of paint just outside it)')
    px = sheet[y:y + h, x:x + w].copy()
    paint = px[:, :, 3] > SEEN
    grown = ndimage.binary_dilation(paint, iterations=item['join'])
    labels, n = ndimage.label(grown)
    if n == 0:
        raise SystemExit('cut.py: the box holds no paint')
    sizes = ndimage.sum(paint, labels, range(1, n + 1))
    keep = labels == (int(np.argmax(sizes)) + 1)
    cleared = int((paint & ~keep).sum())
    px[~keep] = 0
    ys, xs = np.nonzero(px[:, :, 3] > SEEN)
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    out = px[y0:y1, x0:x1]
    solid = out[:, :, 3] >= SOLID
    area = int(solid.sum())
    sy, sx = np.nonzero(solid)
    Image.fromarray(out, 'RGBA').save(HERE / 'pieces/stone.png', optimize=True)
    index = {
        'original': item['original'], 'sha256': sha, 'item': ITEM, 'box': item['box'], 'join': item['join'],
        'pieces': n, 'clearedPx': cleared,
        'frame': [int(out.shape[1]), int(out.shape[0])],
        'solidAreaPx': area,
        # the radius of the circle whose area is the stone's own: what the hit radius of the data is laid to
        'roundRadiusPx': round(float(np.sqrt(area / np.pi)), 2),
        # the middle of the stone's paint in its frame, as shares
        'middle': [round(float(sx.mean() + 0.5) / out.shape[1], 4), round(float(sy.mean() + 0.5) / out.shape[0], 4)],
        # paint on the rows and columns just outside the box (0 wanted: the box is the paint's own and cuts nothing)
        'paintJustOutsideTheBoxPx': outside,
    }
    (HERE / 'pieces/index.json').write_text(json.dumps(index, indent=1) + '\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
