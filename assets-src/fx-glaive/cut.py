#!/usr/bin/env python3
"""Cuts the Rime Glaive's glaive out of the weapon's own icon picture (the planning's clean sheet of round 3, kept
bytes untouched under assets-src/items/original/; the same file and the same box as the item icon `rime_glaive`
of assets-src/items/recipe.json) into one piece (pieces/glaive.png). NO TAKE.

Run from the repository's root or from this folder: python3 assets-src/fx-glaive/cut.py

What it does, and nothing else:
  1. reads the box of the icon from assets-src/items/recipe.json (id `rime_glaive`) and holds the original's
     sha256 to the one written there: no box and no hash is typed here. The original is READ WHERE THE ITEMS KEEP
     IT (assets-src/items/original/): no second copy of it is made in this folder;
  2. keeps the one joined piece of paint in the box (alpha over SEEN, grown by the recipe's `join`, the largest
     piece): a neighbour's paint the box may catch is cleared;
  3. trims to the paint and writes pieces/glaive.png and pieces/index.json with the glaive's own measures: its
     two ends and its length, the haft's butt, the blade (the largest joined piece of ice paint), the blade's
     tip (its paint farthest from the butt), and the blade's two colours (its palest tenth and the middle of
     its bluest tenth), which the trace and the chips of a draft are painted with.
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
ITEM = 'rime_glaive'
SEEN = 8      # the items' own rule (assets-src/items/RECIPE.md, "The paint is every pixel whose alpha is over 8")
SOLID = 128   # an alpha that counts as the glaive itself when it is measured
ICE = (150, 0)   # ice paint: the sum of red, green and blue over 3 is over the first, blue is at least red plus the second (a look, by eye on the icon)


def main():
    recipe = json.loads((ROOT / 'assets-src/items/recipe.json').read_text())
    items = recipe if isinstance(recipe, list) else recipe['items']
    item = next(i for i in items if isinstance(i, dict) and i.get('id') == ITEM)
    original = ROOT / 'assets-src/items' / item['original']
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
    sy, sx = np.nonzero(solid)
    mx, my = float(sx.mean() + 0.5), float(sy.mean() + 0.5)
    i0 = int(np.argmax(np.hypot(sx + 0.5 - mx, sy + 0.5 - my)))
    i1 = int(np.argmax(np.hypot(sx - sx[i0], sy - sy[i0])))
    i0 = int(np.argmax(np.hypot(sx - sx[i1], sy - sy[i1])))
    ends = [[int(sx[i0]), int(sy[i0])], [int(sx[i1]), int(sy[i1])]]
    length = float(np.hypot(sx[i0] - sx[i1], sy[i0] - sy[i1]))
    o = out.astype(int)
    ice = solid & (o[:, :, :3].sum(axis=2) / 3 > ICE[0]) & (o[:, :, 2] >= o[:, :, 0] + ICE[1])
    il, n_ice = ndimage.label(ice)
    if n_ice == 0:
        raise SystemExit('cut.py: no ice paint')
    blade = il == (int(np.argmax(ndimage.sum(ice, il, range(1, n_ice + 1)))) + 1)
    by, bx = np.nonzero(blade)
    butt = ends[0] if np.hypot(ends[0][0] - bx.mean(), ends[0][1] - by.mean()) > np.hypot(ends[1][0] - bx.mean(), ends[1][1] - by.mean()) else ends[1]
    d = np.hypot(bx - butt[0], by - butt[1])
    tip = [int(bx[d.argmax()]), int(by[d.argmax()])]
    rgb = o[by, bx, :3]
    lum = rgb.sum(axis=1)
    pale = rgb[lum >= np.quantile(lum, 0.9)]
    blue = rgb[:, 2] - rgb[:, 0]
    cyan = rgb[blue >= np.quantile(blue, 0.9)]
    Image.fromarray(out, 'RGBA').save(HERE / 'pieces/glaive.png', optimize=True)
    index = {
        'original': 'assets-src/items/' + item['original'], 'sha256': sha, 'item': ITEM, 'box': item['box'], 'join': item['join'],
        'pieces': n, 'clearedPx': cleared, 'frame': [int(out.shape[1]), int(out.shape[0])], 'solidAreaPx': int(solid.sum()),
        'endsPx': ends, 'lengthPx': round(length, 1), 'buttPx': butt,
        # the blade: the largest joined piece of ice paint; its box, its paint, its tip (farthest from the butt), the middle of its paint
        'bladePaintPx': int(blade.sum()), 'bladeBoxPx': [int(bx.min()), int(by.min()), int(bx.max() - bx.min() + 1), int(by.max() - by.min() + 1)],
        'bladeMiddlePx': [round(float(bx.mean() + 0.5), 1), round(float(by.mean() + 0.5), 1)], 'tipPx': tip,
        # the blade's two colours, read from its own paint: the middle of its palest tenth and of its bluest tenth
        'icePaleRgb': [int(v) for v in np.median(pale, axis=0)], 'iceCyanRgb': [int(v) for v in np.median(cyan, axis=0)],
        'paintJustOutsideTheBoxPx': outside,
    }
    (HERE / 'pieces/index.json').write_text(json.dumps(index, indent=1) + '\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
