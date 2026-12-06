#!/usr/bin/env python3
"""Cuts the Cinder Hatchets' hatchet out of the weapon's own icon picture (the planning's clean sheet of round 3,
kept bytes untouched under original/; the same file and the same box as the item icon `cinder_hatchets` of
assets-src/items/recipe.json) into one piece (pieces/hatchet.png).

Run from the repository's root or from this folder: python3 assets-src/fx-hatchet/cut.py

What it does, and nothing else:
  1. reads the box of the icon from assets-src/items/recipe.json (id `cinder_hatchets`) and holds the original's
     sha256 to the one written there: no box and no hash is typed here;
  2. keeps the one joined piece of paint in the box (alpha over SEEN, grown by the recipe's `join`, the
     largest piece): a neighbour's paint the box may catch is cleared;
  3. trims to the paint and writes pieces/hatchet.png and pieces/index.json with the hatchet's own measures:
     its painted box, the middle of its paint (where a thrown hatchet turns: the head is the heavy end), the
     farthest paint from that middle (the disc it sweeps as it turns), the smallest circle about the paint's
     box that holds all of it, and the head's heel (the paint farthest from the haft's butt end on the edge's
     side), where the tongue of fire hangs.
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
ITEM = 'cinder_hatchets'
SEEN = 8      # the items' own rule (assets-src/items/RECIPE.md, "The paint is every pixel whose alpha is over 8")
SOLID = 128   # an alpha that counts as the hatchet itself when it is measured
EMBER = (200, 110, 110, 120)   # ember paint: red over, green over, blue under, red over blue by (a look, by eye on the icon)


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
    sy, sx = np.nonzero(solid)
    mx, my = float(sx.mean() + 0.5), float(sy.mean() + 0.5)
    far = float(np.hypot(sx + 0.5 - mx, sy + 0.5 - my).max())
    # the paint's two ends: the two solid pixels farthest from each other, found from the middle outward
    i0 = int(np.argmax(np.hypot(sx + 0.5 - mx, sy + 0.5 - my)))
    i1 = int(np.argmax(np.hypot(sx - sx[i0], sy - sy[i0])))
    i0 = int(np.argmax(np.hypot(sx - sx[i1], sy - sy[i1])))
    ends = [[int(sx[i0]), int(sy[i0])], [int(sx[i1]), int(sy[i1])]]
    length = float(np.hypot(sx[i0] - sx[i1], sy[i0] - sy[i1]))
    # the edge: the largest joined piece of ember paint (the brass of the caps is smaller); its end nearest the
    # butt is the heel, its end farthest from the butt the toe
    o = out.astype(int)
    ember = solid & (o[:, :, 0] > EMBER[0]) & (o[:, :, 1] > EMBER[1]) & (o[:, :, 2] < EMBER[2]) & (o[:, :, 0] - o[:, :, 2] > EMBER[3])
    el, en = ndimage.label(ember)
    if en == 0:
        raise SystemExit('cut.py: no ember paint')
    edge = el == (int(np.argmax(ndimage.sum(ember, el, range(1, en + 1)))) + 1)
    ey, ex = np.nonzero(edge)
    butt = ends[0] if np.hypot(ends[0][0] - ex.mean(), ends[0][1] - ey.mean()) > np.hypot(ends[1][0] - ex.mean(), ends[1][1] - ey.mean()) else ends[1]
    d = np.hypot(ex - butt[0], ey - butt[1])
    heel, toe = [int(ex[d.argmin()]), int(ey[d.argmin()])], [int(ex[d.argmax()]), int(ey[d.argmax()])]
    Image.fromarray(out, 'RGBA').save(HERE / 'pieces/hatchet.png', optimize=True)
    index = {
        'original': item['original'], 'sha256': sha, 'item': ITEM, 'box': item['box'], 'join': item['join'],
        'pieces': n, 'clearedPx': cleared,
        'frame': [int(out.shape[1]), int(out.shape[0])],
        'solidAreaPx': int(solid.sum()),
        # the middle of the hatchet's paint in its frame, in px and as shares: where it turns
        'middlePx': [round(mx, 1), round(my, 1)],
        'middle': [round(mx / out.shape[1], 4), round(my / out.shape[0], 4)],
        # the farthest solid paint from that middle: the radius of the disc the hatchet sweeps as it turns
        'sweepRadiusPx': round(far, 1),
        # its two ends (the two solid pixels farthest apart) and the length between them
        'endsPx': ends, 'lengthPx': round(length, 1),
        # the haft's butt end, and the ember edge: its paint, its heel (the end nearest the butt, where the tongue of fire hangs) and its toe
        'buttPx': butt, 'edgePaintPx': int(edge.sum()), 'heelPx': heel, 'toePx': toe,
        # paint on the rows and columns just outside the box (0 wanted: the box is the paint's own and cuts nothing)
        'paintJustOutsideTheBoxPx': outside,
    }
    (HERE / 'pieces/index.json').write_text(json.dumps(index, indent=1) + '\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
