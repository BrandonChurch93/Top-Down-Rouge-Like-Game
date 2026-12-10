#!/usr/bin/env python3
"""Cuts the Maw of the Pit's jaws out of the evolved weapon's own icon picture (the planning's clean picture of
round 4, kept bytes untouched under original/; the same file as the item icon `evolved_maw_of_the_pit` of
assets-src/items/recipe.json; game-plan/GAME-PLAN-catalogue.md l.188) into one piece, pieces/open.png, and writes
pieces/index.json and part.json. NO TAKE.

Run from the repository's root or from this folder: python3 assets-src/fx-maw/cut.py

What it does, and nothing else (the cut itself is assets-src/fx-snare/cut.py's, read from that file):
  1. holds the original's sha256 to the one of the items' recipe; the icon is the whole picture (no box there);
  2. TAKES THE CHAIN AND THE STAKE OFF: on the icon the jaws hang on a chain over a stake, which on the ground
     of the game would lie across the floor as a tail. Below the jaws' widest row, from the first row whose
     solid paint is narrower than CHAIN of that widest row, every row is cleared. A straight cut along one row
     of pixels; nothing above it is touched;
  3. trims to the paint and MEASURES the jaws on their own pixels: the middle of their solid paint, the
     farthest solid paint from it, and the middle colour of the ember light in the jaws (said beside the three
     danger palettes by tests/world/effects/snares.test.ts: BALANCE-weapons.md l.1212);
  4. writes part.json: the part's size is the jaws' circle and a rim, said as the radius the Maw's jaws bite in
     (`w_snares_snap_radius_L_evolved`): what is drawn is what bites.
No colour is repainted, no pixel is scaled and nothing is painted in.
"""
import hashlib
import importlib.util
import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('snare_cut', HERE.parent / 'fx-snare' / 'cut.py')
snare = importlib.util.module_from_spec(spec)
spec.loader.exec_module(snare)

ITEM = 'evolved_maw_of_the_pit'
PART = 'fx-maw'
FRAME = 'open'
SETTING = 'w_snares_snap_radius_L_evolved'
CHAIN = 1 / 3   # a row of solid paint narrower than this share of the jaws' widest row, below it, is the chain's
# the ember light: a strong warm paint (red high, blue low, green between); a look, by eye on the icon
EMBER = {'redOver': 230, 'greenOver': 120, 'blueUnder': 110}


def main():
    item, out, head = snare.cut(ITEM, HERE, FRAME)
    solid = out[:, :, 3] >= snare.SOLID
    span = np.array([(np.nonzero(r)[0].max() - np.nonzero(r)[0].min() + 1) if r.any() else 0 for r in solid])
    widest = int(span.argmax())
    below = np.nonzero(span[widest:] < span[widest] * CHAIN)[0]
    if len(below) == 0:
        raise SystemExit('cut.py: no chain found under the jaws')
    cut_row = widest + int(below[0])
    cleared = int((out[cut_row:, :, 3] > snare.SEEN).sum())
    out = out[:cut_row].copy()
    ys, xs = np.nonzero(out[:, :, 3] > snare.SEEN)
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    out = out[y0:y1, x0:x1]
    Image.fromarray(out, 'RGBA').save(HERE / head['file'], optimize=True)
    head['fileSha256'] = hashlib.sha256((HERE / head['file']).read_bytes()).hexdigest()
    head['frame'] = [int(out.shape[1]), int(out.shape[0])]
    solid = out[:, :, 3] >= snare.SOLID
    sy, sx = np.nonzero(solid)
    mx, my = float(sx.mean() + 0.5), float(sy.mean() + 0.5)
    far = float(np.hypot(sx + 0.5 - mx, sy + 0.5 - my).max())
    part_px = round(far / (1 - snare.RIM), 2)
    seen_far = snare.far_seen(out, mx, my)
    if seen_far > part_px:
        raise SystemExit(f'cut.py: paint outside the part\'s circle ({seen_far} px of {part_px})')
    o = out.astype(int)
    ember = solid & (o[:, :, 0] > EMBER['redOver']) & (o[:, :, 1] > EMBER['greenOver']) & (o[:, :, 2] < EMBER['blueUnder'])
    if ember.sum() == 0:
        raise SystemExit('cut.py: no ember light')
    pale_px, pale = snare.pale_iron(out, solid)
    index = {
        'made': f'{PART}/cut.py; no take', **head,
        # the chain and the stake taken off: the widest row of the jaws, the row the cut runs along (both in the
        # trimmed icon's rows), and the paint that was cleared under it
        'widestRow': widest, 'chainFromRow': cut_row, 'chainSays': f'the first row under the widest whose solid paint is narrower than {CHAIN:.4f} of it', 'chainClearedPx': cleared,
        'solidAreaPx': int(solid.sum()), 'farthestPaintPx': seen_far,
        'middlePx': [round(mx, 1), round(my, 1)],
        'farthestSolidPaintPx': round(far, 2), 'rim': snare.RIM, 'partRadiusPx': part_px,
        'paleIronPx': pale_px, 'paleIron': pale,
        # the ember light in the jaws: the middle colour of its strong warm paint
        'emberPx': int(ember.sum()), 'ember': '0x' + ''.join(f'{int(np.median(o[:, :, c][ember])):02x}' for c in range(3)),
        'emberSays': f"solid paint whose red is over {EMBER['redOver']}, green over {EMBER['greenOver']}, blue under {EMBER['blueUnder']}",
    }
    (HERE / 'pieces/index.json').write_text(json.dumps(index, indent=1) + '\n')
    part = {
        'part': PART, 'pack': 'common',
        'size': {'px': part_px, 'setting': SETTING, 'closer': 'field_zoom_start'},
        'anchor': 'centre', 'alpha': 'asis',
        'frames': [{'name': FRAME, 'anchor': [round(mx, 1), round(my, 1)], 'file': head['file'], 'from': item['original']}],
    }
    (HERE / 'part.json').write_text(json.dumps(part, indent=2) + '\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
