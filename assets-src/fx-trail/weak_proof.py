#!/usr/bin/env python3
"""The sheet of the trail's weak half and its cure (the lead's order of Dec 3, 2026, 4:40 PM MT: "your cure with a
sheet before any rev"): the fire line's trail on LA1.1's grass and paving, before and now, at 100 and 400 percent
of the wide window, with what told.py measures of each.

The stills are made first, in the tree before and in the tree of the cure:
    B="node src/world/effects/dev/still.mjs --windows wide --replay replays/la1-1-none-seed-3.json --seed 3"
    $B --four 480 --out out/work/told/a ; $B --four 10860 --out out/work/told/b
Then: python3 assets-src/fx-trail/weak_proof.py <out/work/told of the tree before> <out/work/told of the cure> "<the trees, in words>"
It cuts the stills and sets them side by side; nothing is repainted. One PNG into assets-src/fx-trail/proof/.
"""
import os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row  # noqa: E402
import told  # noqa: E402

BEFORE, NOW, TREES = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), sys.argv[3]
RIDE = 'the stored ride replays/la1-1-none-seed-3.json on the real rules, the wide window 1920x1080, 80 px a L'
SHOTS = (('a', 480, 'TICK 480, the ride\'s first trail (4 stamps listed; stage 1 STATED)'), ('b', 10860, 'TICK 10860 (6 stamps listed; the ride ends with Fire 2: stage 2 STATED)'))


def main():
    rows = [row('DUSK KNIGHT: THE FIRE TRAIL\'S WEAK HALF AND ITS CURE. NOT ON MAIN, NOT IN A REV: the sheet before the rev.', size=40),
            row(f'THE TREES: {TREES}. THE RIDE: {RIDE}. '
                'THE CURE, two picks, no picture generated: (1) the frame is cut again by script (assets-src/fx-trail/cut.py, GAIN 2: alpha to 1 - (1 - alpha) squared, the colour untouched, the band measured as before, '
                'the frame as large as before) from the kept original t1_trail.png (generated, gpt_image_2_6_flare): the band\'s soft sides are lifted; (2) TRAIL.fadeFrom 0.35 to 0.6 and TRAIL.endTo 0.3 to 0.6 '
                '(src/world/effects/mutations.ts): a stamp burns whole for six tenths of its life and its embers die down to six tenths of itself, not three. The cap (weapon_ground_alpha_max) is held as before. '
                'THE MEASURE (assets-src/fx-trail/told.py, the painter\'s own, no line of the kit): a place of the trail is NOT TOLD where its colour distance from the floor under it is no greater than the floor\'s own grain there.')]
    for folder, tick, what in SHOTS:
        mb, mn = told.read(os.path.join(BEFORE, folder), tick), told.read(os.path.join(NOW, folder), tick)
        ys, xs = np.nonzero(mb['on'] | mn['on'])
        cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
        w = min(max(int(xs.max() - xs.min()) + 60, 300), 1150)
        h = min(max(int(ys.max() - ys.min()) + 60, 200), 420)
        pic = lambda root: Image.open(os.path.join(root, folder, f'four-wide-t{tick}-level.png')).convert('RGB')
        rows.append(row(f'{what}, at 100 percent: BEFORE, then NOW (the same tick and place of the same ride).', [about(pic(BEFORE), cx, cy, w, h), about(pic(NOW), cx, cy, w, h)], gap=16))
        rows.append(row('The same at 400 percent (enlarged for the reader: not the game\'s size): BEFORE, then NOW.', [big(about(pic(BEFORE), cx, cy, 290, 190), 4), big(about(pic(NOW), cx, cy, 290, 190), 4)], gap=16))
        for name, root in (('BEFORE', BEFORE), ('NOW', NOW)):
            for line in told.lines(os.path.join(root, folder), tick):
                rows.append(row(f'{name}, MEASURED: {line.strip()}', size=22))
    rows.append(row('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md), no number given: under the cap the trail is still a warm stain and not the bright band of the approved picture; on paving it reads as stones stained orange; '
                    'the lifted sides make the band\'s edge harder and a little wider to the eye than before (the flame tips outside the shape that hurts are lifted too); the oldest stamps no longer die away to nothing: they stay to be seen as patches, with an edge where each ends and a gap where the rider slowed; the trail still says nothing of how long a patch has left.'))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    proof = os.path.join(HERE, 'proof')
    name = f'Dusk Knight - The fire trail weak half and its cure before and now on grass and paving wide 100 and 400 percent not in a rev - {sheet.width}x{sheet.height}.png'
    for old in os.listdir(proof):
        if old.startswith('Dusk Knight - The fire trail weak half and its cure') and old != name:
            os.remove(os.path.join(proof, old))
    sheet.save(os.path.join(proof, name))
    print(f'wrote {name}  {os.path.getsize(os.path.join(proof, name))} bytes')


if __name__ == '__main__':
    main()
