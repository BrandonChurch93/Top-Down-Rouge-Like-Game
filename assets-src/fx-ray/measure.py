#!/usr/bin/env python3
"""Measures the Saint's Ray's two colours on the weapon's own icon picture (the planning's clean sheet of round 3,
assets-src/items/original/, the box of the item icon `saints_ray` of assets-src/items/recipe.json; the
catalogue's picture WE5-2, game-plan/GAME-PLAN-catalogue.md l.27: "A thin gold-white beam that sweeps
outward.") and writes colours.json. NO TAKE, and no picture is cut: the beam is laid by code alone.

Run from the repository's root or from this folder: python3 assets-src/fx-ray/measure.py

What it does, and nothing else:
  1. reads the icon's file, box and sha256 by the id `saints_ray` from assets-src/items/recipe.json and holds
     the file to that sha256: no box and no hash is typed here;
  2. takes the solid paint in the box and reads the middle colour (the median, a channel) of its GOLD paint
     (the brooch's lit gold) and of its PALE paint (the stone's light): the beam's glow and its core.
"""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ITEM = 'saints_ray'
SOLID = 128    # an alpha that counts as paint when it is measured (the falcon's cut's own)
# PICKS of the measure (looks, by eye on the icon; none a number of the game):
GOLD = (150, 80)   # gold paint: red over this, and red over blue by this, green between the two
PALE = 215         # pale paint: every channel over this (the falcon's cut's own)


def main():
    recipe = json.loads((ROOT / 'assets-src/items/recipe.json').read_text())
    items = recipe if isinstance(recipe, list) else recipe['items']
    item = next(i for i in items if isinstance(i, dict) and i.get('id') == ITEM)
    original = ROOT / 'assets-src/items' / item['original']
    sha = hashlib.sha256(original.read_bytes()).hexdigest()
    if sha != item['sha256']:
        raise SystemExit(f"measure.py: {original.name} is not the file of the items' recipe ({sha})")
    x, y, w, h = item['box']
    o = np.array(Image.open(original).convert('RGBA'))[y:y + h, x:x + w].astype(int)
    solid = o[:, :, 3] >= SOLID
    r, g, b = o[:, :, 0], o[:, :, 1], o[:, :, 2]
    gold = solid & (r > GOLD[0]) & (r - b > GOLD[1]) & (g < r) & (g > b)
    pale = solid & (r > PALE) & (g > PALE) & (b > PALE)
    if gold.sum() == 0 or pale.sum() == 0:
        raise SystemExit('measure.py: no gold or no pale paint')
    hexof = lambda m: '0x' + ''.join(f'{int(np.median(o[:, :, c][m])):02x}' for c in range(3))
    out = {
        'item': ITEM, 'tile': item['tile'], 'made': "no take, no picture cut: two colours measured on the weapon's own icon",
        'original': 'assets-src/items/' + item['original'], 'sha256': sha, 'box': item['box'],
        'solidPaintPx': int(solid.sum()), 'goldPaintPx': int(gold.sum()), 'gold': hexof(gold), 'palePaintPx': int(pale.sum()), 'pale': hexof(pale),
        'rule': {'solidAlpha': SOLID, 'gold': list(GOLD), 'pale': PALE},
    }
    (HERE / 'colours.json').write_text(json.dumps(out, indent=1) + '\n')
    print(f"measure.py: gold {out['gold']} of {out['goldPaintPx']} px, pale {out['pale']} of {out['palePaintPx']} px, of {out['solidPaintPx']} px of solid paint")


if __name__ == '__main__':
    main()
