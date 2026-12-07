#!/usr/bin/env python3
"""ONE PICTURE FOR BRANDON (the lead's ruling of Dec 7, 2026, 1:13 AM MT, on the sheet of row O1895, its (4)): the Fireball
beside a danger mark in the three palettes on the two floors, six stills at true size, cut as the sheet cut them.

The stills are the sheet's own jobs made anew (weapons_palettes_sheet.py says the job; twin `with`), read by the sheet's
own reader; the cut of each is the box the sheet's measures hold for it (proof/weapons-palettes-measures.json, `cut`).
PROVED before the picture is written: the six cuts are not equal pixel for pixel, each cut holds the mark (the still
differs from its twin without the marks inside the cut), and every cut is laid at 100 percent of its pixels.
SAID BESIDE IT, read of the scene's own item of the knight at the still's tick (dev.ts, riderHurt): the tick of his last
hit and the tick that hit's safety ends, since the knight wears the pale outline of a hurt in these stills.

Run: DK_MAIN=<the head the tree holds> [DK_LOOK=1] python3 assets-src/fx-bell/fireball_palettes_cut.py
"""
import json
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
sys.path.insert(0, str(HERE))
import sheet as S  # noqa: E402
import weapons_palettes_sheet as W  # noqa: E402

FLOORS = (('1.5', 'the palest paving (level 1.5)'), ('1.1', 'the darkest floor (level 1.1)'))


def main():
    if not S.MAIN:
        S.die('DK_MAIN: say the head the tree holds')
    pal = W.palettes()
    measures = json.loads((HERE / 'proof' / 'weapons-palettes-measures.json').read_text())
    rows, every, hurt = [], [], {}
    for level, floor in FLOORS:
        cells = []
        for name in pal:
            s, a, n, _ = W.load('fireball', level, name, 'with')
            was = measures['cases'][f'fireball {level}'][name]
            if s['tick'] != was['tick']:
                S.die(f'fireball {level} {name}: the still is of tick {s["tick"]}, the sheet\'s of {was["tick"]}')
            x0, y0, x1, y1 = was['cut']
            cut, bare = a[y0:y1, x0:x1], n[y0:y1, x0:x1]
            if cut.shape[0] != y1 - y0 or cut.shape[1] != x1 - x0:
                S.die(f'fireball {level} {name}: the cut falls outside the still')
            if not np.any(cut != bare):
                S.die(f'fireball {level} {name}: the cut holds no pixel of the mark')
            h = s.get('riderHurt')
            if not h or h['tick'] != s['tick']:
                S.die(f'fireball {level} {name}: the still says nothing of the knight\'s last hit at its tick')
            hurt[level] = h
            pic = cut.astype(np.uint8)
            every.append((f'{level} {name}', pic))
            cells.append((f'{pal[name]["words"]}', pic))
        h = hurt[level]
        if not (h['hitAt'] is not None and h['endAt'] is not None and h['hitAt'] <= h['tick'] < h['endAt']):
            S.die(f'fireball {level}: the still\'s tick is not inside the safety of a hit: the outline is not the hurt\'s')
        rows.append((f'{floor.upper()}, tick {measures["cases"][f"fireball {level}"]["default"]["tick"]} of a ride of the dev page (not a stored ride): default (the control), red_green, blue_yellow. '
                     f'The knight\'s pale outline is the outline of a hurt: his item says he was hit at tick {h["hitAt"]} and that hit\'s safety ends at tick {h["endAt"]}.', cells))
    S.differ(every, 'the six cuts')
    head = [
        'SIX STILLS AT 100 PERCENT OF THEIR PIXELS, cut as the sheet of row O1895 cut them, the computer\'s window, seed 20261202, no interface. NOTHING IS BUILT. '
        f'THE TREE: {S.MAIN[:8]} (main 82bb6099 under the effects\' branch; the sheet\'s stills were of the T55 trial head 657fe240).',
        'WHAT IT SHOWS: the Fireball\'s blast as the game paints it and ONE stand-in danger mark (a copy of a mark of a ride; it hurts nobody), its rim through the middle of each still. '
        'The palette is handed to the scene by the dev page: no line of the app hands it on this tree.',
        'WHAT TO LOOK AT: the third column. Under Vermilion and Cream the blast is the mark\'s own orange-red: where the fire crosses the rim the eye cannot say where the fire ends and the danger begins.',
        S.LINE,
    ]
    faults = [
        'ONE THING READS AS ANOTHER: the Fireball under Vermilion and Cream, on both floors. Under the default the fire\'s red heart lies near the Magenta Crimson where the dimmed fire stands in the mark; under Cobalt and Ice it stands clear.',
        'PARTS PASS THROUGH EACH OTHER: the blast lies OVER the mark\'s dark edge and hides it where it crosses. VISIBLE EDGE: the fire is held down inside the mark (the plan\'s rule), so it is cut along the rim.',
        'RULED BY THE LEAD (Dec 7, 2026, 1:13 AM MT): weapons keep their colours; the mark\'s dark edge and pale line go OVER the weapons\' looks, the fill under; the same stills are made anew after it is built.',
    ]
    stem = f'Dusk Knight - The Fireball beside a danger mark in the three palettes, both floors, six stills at true size, wide, nothing built - main 82bb6099 under {S.MAIN[:8]}'
    im = S.build_sheet(stem.replace('Dusk Knight - ', ''), head, rows, faults)
    if S.LOOK:
        Path('/tmp/gs/wm/look').mkdir(parents=True, exist_ok=True)
        im.save('/tmp/gs/wm/look/fireball_cut.png')
        print('look', im.size)
    else:
        print(S.save(im, stem))


if __name__ == '__main__':
    main()
