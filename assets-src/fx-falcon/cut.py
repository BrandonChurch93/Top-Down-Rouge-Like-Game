#!/usr/bin/env python3
"""Cuts the Storm Falcons' falcon out of the weapon's own icon picture (the planning's clean sheet of round 3,
kept bytes untouched under original/; the same file and the same box as the item icon `storm_falcons` of
assets-src/items/recipe.json; the catalogue's picture WE5-1, game-plan/GAME-PLAN-catalogue.md l.28) into one
piece, pieces/dive.png, and writes pieces/index.json and part.json. NO TAKE.

Run from the repository's root or from this folder: python3 assets-src/fx-falcon/cut.py

What it does, and nothing else:
  1. reads the box of the icon from assets-src/items/recipe.json (id `storm_falcons`) and holds the original's
     sha256 to the one written there: no box and no hash is typed here;
  2. keeps the one joined piece of paint in the box (alpha over SEEN, grown by the recipe's `join`, the
     largest piece): a neighbour's paint the box may catch is cleared;
  3. trims to the paint and MEASURES the bird on its own pixels: the middle of its solid paint (where the bird
     is, the point the painter lays on the rules' place of the dive), the farthest solid paint from that
     middle (the circle the bird stands in), its beak (the solid paint farthest to the picture's right: the
     icon's bird stoops to the lower right) and `ownRad`, the turn of the line from the middle to the beak:
     the way the icon's bird flies. The colours of the trace are the bird's own: the middle colour of its
     violet paint and of its pale paint.
  4. writes part.json: the part's size is the bird's circle and a rim, said as the radius of the dive's strike
     (`w_falcons_strike_radius_L`): the bird's solid paint stands inside the circle that hits, as the
     hatchet's and the glaive's do.
No colour is repainted, no pixel is scaled and nothing is painted in or out.
"""
import hashlib
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ITEM = 'storm_falcons'
PART = 'fx-falcon'
SETTING = 'w_falcons_strike_radius_L'
SEEN = 8       # the items' own rule (assets-src/items/RECIPE.md, "The paint is every pixel whose alpha is over 8")
SOLID = 128    # an alpha that counts as the bird itself when it is measured
RIM = 0.04     # PICK, the hatchet's and the glaive's own: the farthest solid paint stands this share of the part's radius inside it
BEAK = 0.02    # PICK: the beak is the solid paint in this share of the picture's width at its right edge
# violet paint: blue over red and over green by these (a look, by eye on the icon); pale paint: every channel over this
VIOLET = (50, 60)
PALE = 215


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
    at_beak = sx >= out.shape[1] * (1 - BEAK)
    bx, by = float(sx[at_beak].mean() + 0.5), float(sy[at_beak].mean() + 0.5)
    own = math.atan2(by - my, bx - mx)
    if not (0 < own < math.pi / 2):
        raise SystemExit(f'cut.py: the icon\'s bird does not stoop to the lower right ({own:.3f} rad)')
    o = out.astype(int)
    violet = solid & (o[:, :, 2] - o[:, :, 0] > VIOLET[0]) & (o[:, :, 2] - o[:, :, 1] > VIOLET[1])
    pale = solid & (o[:, :, 0] > PALE) & (o[:, :, 1] > PALE) & (o[:, :, 2] > PALE)
    if violet.sum() == 0 or pale.sum() == 0:
        raise SystemExit('cut.py: no violet or no pale paint')
    hexof = lambda m: '0x' + ''.join(f'{int(np.median(o[:, :, c][m])):02x}' for c in range(3))
    (HERE / 'pieces').mkdir(exist_ok=True)
    Image.fromarray(out, 'RGBA').save(HERE / 'pieces/dive.png', optimize=True)
    part_px = round(far / (1 - RIM), 2)
    index = {
        'made': f'{PART}/cut.py; no take',
        'original': item['original'], 'sha256': sha, 'item': ITEM, 'box': item['box'], 'join': item['join'],
        'file': 'pieces/dive.png', 'fileSha256': hashlib.sha256((HERE / 'pieces/dive.png').read_bytes()).hexdigest(),
        'pieces': n, 'clearedPx': cleared,
        'frame': [int(out.shape[1]), int(out.shape[0])],
        'solidAreaPx': int(solid.sum()),
        # the middle of the bird's solid paint in its frame: the point laid on the rules' place of the dive
        'middlePx': [round(mx, 1), round(my, 1)],
        # the farthest solid paint from that middle, and the part's radius (that and the rim)
        'farthestSolidPaintPx': round(far, 2), 'rim': RIM, 'partRadiusPx': part_px,
        # the beak, and the way the icon's bird flies: the turn of the line from the middle to the beak
        'beakPx': [round(bx, 1), round(by, 1)],
        'ownRad': round(own, 6),
        'ownSays': 'the turn of the line from the middle of the paint to the beak in the picture, radians clockwise on the screen from the picture\'s right',
        # the beak from the middle, in part radii, as the bird flies to the right
        'beak': [round((bx - mx) / part_px, 6), round((by - my) / part_px, 6)],
        # the bird's own colours, for its trace: the middle colour of its violet paint and of its pale paint
        'violetPaintPx': int(violet.sum()), 'violet': hexof(violet), 'palePaintPx': int(pale.sum()), 'pale': hexof(pale),
        'paintJustOutsideTheBoxPx': outside,
    }
    (HERE / 'pieces/index.json').write_text(json.dumps(index, indent=1) + '\n')
    part = {
        'part': PART, 'pack': 'common',
        'size': {'px': part_px, 'setting': SETTING, 'closer': 'field_zoom_start'},
        'anchor': 'centre', 'alpha': 'asis',
        'frames': [{'name': 'dive', 'anchor': [round(mx, 1), round(my, 1)], 'file': 'pieces/dive.png', 'from': item['original']}],
    }
    (HERE / 'part.json').write_text(json.dumps(part, indent=2) + '\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
