"""The sheet of THE LOOK OF A SPENT STRIKE (numbers.ts, SPENT; paint.ts, paintSpent; the contract's
WorldItem.seen; the lead's ruling of Dec 6, 2026, 3:30 PM MT: "a hazard seen and hurting no more stays to the
end of its strike ... the look of a spent strike: yours, a sheet first when the word stands"): hand-set on the
dev page (dev/spent-hand.ts hands the word and the look), drawn at the game's own size, EVERY PICTURE HELD
STILL (the page's word `still`). Three rows at that size, five pictures each, and one made three times larger:

    a ring under a pack:        half through its tell | its strike, hurting | SPENT: shell | cold | dark
    a lane under a pack:        the same five
    a lord's swept cone (V1):   its tell's last moment | its strike part run, the kept look | SPENT, the whole fan: shell | cold | dark
    made 3 times larger:        the ring's rim under a body: the strike | shell | cold | dark

    python3 spent-sheet.py --window <wide|phoneUpright> --land <LA5|LA2> --stills <dir> --out <file.png>

A sheet a land and a window. `--stills` holds <land>-<window>-<shot>.png and FACTS.json (dev/spent-still.mjs).
PROVED before the sheet is written: every two pictures it holds differ (rows.py, refuse_equal).
No number of the game is typed: each cut is set by the pixels the marks change against the same lay with no
mark. The sheet's own numbers are named below.
"""
import argparse
import json
import sys

import numpy as np
from PIL import Image

from rows import rows

LANDS = {'LA5': 'the palest floor (land 5)', 'LA2': 'the darkest floor (land 2)'}
LOOKS = ['shell', 'cold', 'dark']
SAID = {
    'shell': 'SPENT, `shell` (MY PICK): the two edge lines whole, nothing inside.',
    'cold': 'SPENT, `cold`: the two edge lines and the wash at the tell\'s first strength.',
    'dark': 'SPENT, `dark`: the dark edge and that wash; no pale edge, no pale line above the bodies.',
}
# The sheet's own: the margin of a cut in pixels of a still; how many times larger the last row is made, and
# the half side of what it shows, in pixels of a still.
MARGIN = 16
TIMES = 3
HALF = 70


def main():
    ap = argparse.ArgumentParser()
    for name in ('window', 'land', 'stills', 'out'):
        ap.add_argument('--' + name, required=True)
    a = ap.parse_args()
    if a.land not in LANDS:
        sys.exit(f'spent sheet: there is no land "{a.land}" of the sheet')
    said = LANDS[a.land]
    facts = {f['shot']: f for f in json.load(open(f'{a.stills}/FACTS.json'))['stills'] if f['land'] == a.land and f['window'] == a.window}

    def still(shot):
        return np.array(Image.open(f'{a.stills}/{a.land}-{a.window}-{shot}.png').convert('RGB'))

    shots = {}
    for lay in ('pair', 'v1'):
        for k in ['floor', 'tell', 'live'] + LOOKS:
            name = f'{lay}-{k}'
            f = facts[name]
            if not f['held']:
                sys.exit(f'spent sheet: {name} was not asked held still')
            if f['look'] != (k if k in LOOKS else None) or (f['handed'] > 0) != (k in LOOKS):
                sys.exit(f'spent sheet: {name}: the page was asked the look {f["look"]} and handed {f["handed"]} marks as spent')
            shots[name] = still(name)

    def changed(lay):
        m = np.zeros(shots[f'{lay}-floor'].shape[:2], bool)
        for k in ['tell', 'live'] + LOOKS:
            m |= (shots[f'{lay}-{k}'] != shots[f'{lay}-floor']).any(axis=2)
        return m

    def box(m):
        ys, xs = np.nonzero(m)
        if len(xs) == 0:
            sys.exit('spent sheet: no mark changes the picture')
        return max(0, xs.min() - MARGIN), min(m.shape[1], xs.max() + MARGIN), max(0, ys.min() - MARGIN), min(m.shape[0], ys.max() + MARGIN)

    # The pair's two marks, each on its own pack: a pixel is the ring's where the first pack's middle is the nearer.
    pair = changed('pair')
    p = facts['pair-live']['packs']
    yy, xx = np.mgrid[0:pair.shape[0], 0:pair.shape[1]]
    first = (xx - p[0]['x']) ** 2 + (yy - p[0]['y']) ** 2 <= (xx - p[1]['x']) ** 2 + (yy - p[1]['y']) ** 2
    ring = box(pair & first)
    lane = box(pair & ~first)
    fan = box(changed('v1'))

    def cut(name, b):
        x0, x1, y0, y1 = b
        return Image.fromarray(shots[name][y0:y1, x0:x1])

    def near(name):
        # The ring's rim at its right, at the height of its middle.
        cx, cy = ring[1] - MARGIN - HALF // 2, round(p[0]['y'])
        im = Image.fromarray(shots[name][max(0, cy - HALF):cy + HALF, max(0, cx - HALF):cx + HALF])
        return im.resize((im.width * TIMES, im.height * TIMES), Image.NEAREST)

    grid = [
        [
            (cut('pair-tell', ring), f'{said}. A RING under a pack, half through its TELL.'),
            (cut('pair-live', ring), 'its STRIKE, hurting: as the game draws it today.'),
        ] + [(cut(f'pair-{k}', ring), SAID[k]) for k in LOOKS],
        [
            (cut('pair-tell', lane), 'A LANE under a pack, half through its TELL.'),
            (cut('pair-live', lane), 'its STRIKE, hurting.'),
        ] + [(cut(f'pair-{k}', lane), SAID[k]) for k in LOOKS],
        [
            (cut('v1-tell', fan), 'A LORD\'S SWEPT CONE (Castellan Vane, V1; the lord\'s stand-in, the rider in the fan): its TELL\'s last moment.'),
            (cut('v1-live', fan), 'its STRIKE part run, hurting: the kept look, the part the blade has crossed at full.'),
        ] + [(cut(f'v1-{k}', fan), SAID[k] + ' The WHOLE fan as locked.') for k in LOOKS],
        [
            (near('pair-live'), f'MADE {TIMES} TIMES LARGER, the ring\'s rim under a body: the strike, hurting.'),
        ] + [(near(f'pair-{k}'), f'{TIMES} times larger: `{k}`.') for k in LOOKS],
    ]
    for r in grid:
        print(f'spent sheet: {a.land} {a.window}: ' + ' | '.join(cap for _, cap in r))
    rows(grid, a.out, f'THE LOOK OF A SPENT STRIKE (a hazard seen and hurting no more, WorldItem.seen), {a.window}, the first three rows at the game\'s own size. THREE LOOKS for a ruling. Hand-set on the dev page: the word and the look are handed by hand. NOT WIRED: the lever is off. EVERY PICTURE IS HELD STILL (the page hands the Screen shake as none).')
    im = Image.open(a.out)
    print(f'spent sheet: {a.out} {im.width}x{im.height}')


main()
