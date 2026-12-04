#!/usr/bin/env python3
"""Makes the proof pictures of the Boar Raider's keys (proof/), from keys/ and the approved EN1 sheet.

Run: python3 assets-src/body-la1-boar-raider/proof.py <path of the approved EN1 sheet> <path of FX7-1>
(the two approved pictures are read one at a time out of git, never checked out whole:
 git show "origin/main:references/approved/Dusk Knight - Approved - EN1 - Borderland Keep regular enemies 1 to 5 - 1672x941.png")

The sizes are read, not typed: the body's drawn length from the plan's table (src/data/plan-tables/
BALANCE-feel.json, table L233, row Fodder) and the wide window's pixels a L from the same file's size table
(the Fodder row: 44.0 px on the 16:9 computer). The ground is one flat colour, the median of FX7-1's
grass, because no painted floor is in the game yet.

The sheets are made by body-common/keysheets.py: each under its legend, the approved figure at the plan's
length within 1 px, every cell proven to differ from every other, every claimed size measured on the sheet.
"""
import json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))


def plan_sizes():
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-feel.json')))
    drawn = wide = None
    for table in t['tables']:
        head = table['header']
        for row in table['rows']:
            if 'Drawn length (L)' in head and row[0] == 'Fodder':
                drawn = float(row[head.index('Drawn length (L)')])
            if head[0] == 'Element' and row[0].startswith('Fodder enemy'):
                wide = float(row[-1].split(' px')[0])
    return drawn, wide


def en1_1(path):
    """EN1-1 off the approved sheet: the island of paint at its top left, by the sheet's own alpha."""
    from scipy import ndimage
    im = Image.open(path).convert('RGBA')
    a = np.array(im)[:, :, 3] > 24
    lab, n = ndimage.label(a)
    best, box = None, None
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if h < 200 or w < 200:
            continue
        key = sl[0].start + sl[1].start
        if best is None or key < best:
            best, box, idx = key, sl, i
    px = np.array(im)[box[0], box[1]].copy()
    px[lab[box[0], box[1]] != idx] = 0
    return Image.fromarray(px, 'RGBA')


def ground(path):
    px = np.array(Image.open(path).convert('RGB')).reshape(-1, 3).astype(int)
    green = px[(px[:, 1] > px[:, 0]) & (px[:, 1] > px[:, 2] + 20)]
    return tuple(int(v) for v in np.median(green, axis=0))


def main():
    import keysheets
    en1_path, fx7_path = sys.argv[1], sys.argv[2]
    idx = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    ref_h = spec['reference']['heightPx']
    drawn_l, wide_px = plan_sizes()
    ref = en1_1(en1_path)
    assert ref.height == ref_h, (ref.size, ref_h)
    keysheets.make(
        HERE, 'Boar Raider', 'EN1-1', ref, True, drawn_l, wide_px, ref_h, idx['canvas'], ground(fx7_path), False,
        ['EN1-1', 'idle-1', 'move-1', 'windup-3', 'strike-1', 'recovery-1'],
        (170, 60, 660, 620),                 # the part of the canvas that holds paint in these six keys
        [['move-1', 'move-2', 'move-3', 'move-4', 'idle-1', 'idle-2'],
         ['arrival-1', 'arrival-2', 'arrival-3', 'hit-1', 'hit-2', 'EN1-1'],
         ['windup-1', 'windup-2', 'windup-3', 'strike-1', 'strike-2', 'strike-3'],
         ['recovery-1', 'recovery-2', 'recovery-3', 'death-1', 'death-2', 'death-3']],
        (84, 90, 684, 620), 0.62,
        'the top left figure of the approved picture EN1')


if __name__ == '__main__':
    main()
