"""The sheet of THE LOOK OF A SPENT STRIKE (numbers.ts, SPENT; paint.ts, paintSpent; the contract's
WorldItem.seen; the lead's ruling of Dec 6, 2026, 5:56 PM MT: "THE LOOK IS shell ... the two edge lines whole
and still, nothing inside ... shell ALONE on the beam of a lord and on the bent bolt (dev lay, held, red
first), AND one strip step by step across the turn from the strike that hurts to spent on the ring and the
fan ..., one sheet to me"): hand-set on the dev page (dev/spent-hand.ts hands the word), drawn at the game's
own size, EVERY PICTURE HELD STILL (the page's word `still`). Four rows at that size and one made three times
larger:

    THE TURN on a ring under a pack:      its tell's last moment | its strike's first tick | a later tick, hurting | SPENT | its strike ended: no mark
    THE TURN on a lord's swept cone (V1): its tell's last moment | its strike's first tick | its strike part run, hurting | SPENT, the whole fan | ended: no mark
    the Winter Sovereign's beam (F1):     its tell's last moment | its strike part run, hurting | SPENT, the print of the fan
    a bent bolt of three pieces:          its tell as ONE line, half told | SPENT | SPENT with no list handed (each piece whole) | SPENT, the first piece over (the closed end)
    made 3 times larger, its first bend: the tell | SPENT | SPENT with no list handed

    python3 spent-sheet.py --window <wide|phoneUpright> --land <LA5|LA2> --stills <dir> --out <file.png>

A sheet a land and a window. `--stills` holds <land>-<window>-<shot>.png and FACTS.json (dev/spent-still.mjs).
PROVED before the sheet is written: every two pictures it holds differ (rows.py, refuse_equal). A spent mark
is one picture from its turn to its strike's end (tests/world/marks/spent.test.ts, "a spent mark is STILL"),
so a strip holds it once: two steps of it would be the same picture.
THE TURNS, as a probe of this script, printed and written nowhere else: of each step to the next in the two
strips, the share of the cut's pixels that change and how much they change on the average (of 255).
No number of the game is typed: each cut is set by the pixels the marks change against the same lay with no
mark, and the bend is the page's own place of its list. The sheet's own numbers are named below.
"""
import argparse
import json
import sys

import numpy as np
from PIL import Image

from rows import rows

LANDS = {'LA5': 'the palest floor (land 5)', 'LA2': 'the darkest floor (land 2)'}
SPENT = 'SPENT: the two edge lines whole and still, nothing inside.'
# The sheet's own: the margin of a cut in pixels of a still; how many times larger the last row is made, and
# the half side of what it shows, in pixels of a still; which place of the bolt's list the last row shows
# (the mouth is the first, so this is its first bend; its second lies under the rider on the upright phone).
MARGIN = 16
TIMES = 3
HALF = 70
BEND = 1
SHOTS = {
    'pair': ['tell', 'first', 'live', 'spent'],
    'v1': ['tell', 'first', 'live', 'spent'],
    'f1': ['tell', 'live', 'spent'],
    'bolt': ['tell', 'spent', 'apart-spent', 'over-spent'],
}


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
    for lay, kinds in SHOTS.items():
        for k in ['floor'] + kinds:
            name = f'{lay}-{k}'
            f = facts[name]
            if not f['held']:
                sys.exit(f'spent sheet: {name} was not asked held still')
            if f['spent'] != k.endswith('spent') or (f['handed'] > 0) != f['spent']:
                sys.exit(f'spent sheet: {name}: the page was asked spent {f["spent"]} and handed {f["handed"]} marks as spent')
            shots[name] = still(name)

    def changed(lay):
        m = np.zeros(shots[f'{lay}-floor'].shape[:2], bool)
        for k in SHOTS[lay]:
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
    ring = box(pair & ((xx - p[0]['x']) ** 2 + (yy - p[0]['y']) ** 2 <= (xx - p[1]['x']) ** 2 + (yy - p[1]['y']) ** 2))
    fan = box(changed('v1'))
    beam = box(changed('f1'))
    bolt = box(changed('bolt'))

    def cut(name, b):
        x0, x1, y0, y1 = b
        return Image.fromarray(shots[name][y0:y1, x0:x1])

    place = facts['bolt-tell']['packs'][BEND]

    def near(name):
        cx, cy = round(place['x']), round(place['y'])
        im = Image.fromarray(shots[name][max(0, cy - HALF):cy + HALF, max(0, cx - HALF):cx + HALF])
        return im.resize((im.width * TIMES, im.height * TIMES), Image.NEAREST)

    # THE TURNS: a probe, of each step of a strip to the next.
    for lay, b in (('pair', ring), ('v1', fan)):
        steps = SHOTS[lay] + ['floor']
        for one, two in zip(steps, steps[1:]):
            d = np.abs(np.array(cut(f'{lay}-{one}', b)).astype(int) - np.array(cut(f'{lay}-{two}', b)).astype(int)).max(axis=2)
            moved = d > 0
            print(f'spent sheet: {a.land} {a.window}: the turn of {lay} from {one} to {two}: {100 * moved.mean():.1f} percent of the cut changes, by {d[moved].mean() if moved.any() else 0:.1f} of 255 on the average, {d.max()} at the most')

    grid = [
        [
            (cut('pair-tell', ring), f'{said}. THE TURN, STEP BY STEP, ON A RING under a pack: its TELL\'s last moment.'),
            (cut('pair-first', ring), 'its STRIKE\'s first tick, hurting (the accent).'),
            (cut('pair-live', ring), 'a later tick of its strike, hurting.'),
            (cut('pair-spent', ring), 'THE NEXT TICK, ' + SPENT + ' Every later tick is this same picture.'),
            (cut('pair-floor', ring), 'its strike ended: no mark.'),
        ],
        [
            (cut('v1-tell', fan), 'THE TURN, STEP BY STEP, ON A LORD\'S SWEPT CONE (Castellan Vane, V1; the lord\'s stand-in, the rider in the fan): its TELL\'s last moment.'),
            (cut('v1-first', fan), 'its STRIKE\'s first tick, hurting.'),
            (cut('v1-live', fan), 'its strike part run, hurting: the kept look, the part the blade has crossed at full.'),
            (cut('v1-spent', fan), 'THE NEXT TICK, ' + SPENT + ' The WHOLE fan as locked; every later tick this same picture.'),
            (cut('v1-floor', fan), 'its strike ended: no mark.'),
        ],
        [
            (cut('f1-tell', beam), 'THE WINTER SOVEREIGN\'S CONE OF A BEAM (F1; the lord\'s stand-in, the rider in the fan): its TELL\'s last moment.'),
            (cut('f1-live', beam), 'its STRIKE part run, hurting: the beam\'s stripe on the fan.'),
            (cut('f1-spent', beam), SPENT + ' The print of the beam\'s fan; nothing of the beam.'),
        ],
        [
            (cut('bolt-tell', bolt), 'A BENT BOLT of three pieces in its TELL, half told, as ONE line (the list and the two numbers handed by hand).'),
            (cut('bolt-spent', bolt), SPENT + ' One outline round the whole line.'),
            (cut('bolt-apart-spent', bolt), 'SPENT with NO LIST handed: each piece whole, as the game hands a bolt today.'),
            (cut('bolt-over-spent', bolt), 'SPENT, the first piece flown and over: the closed end.'),
        ],
        [
            (near('bolt-tell'), f'MADE {TIMES} TIMES LARGER, the bolt\'s first bend: the tell.'),
            (near('bolt-spent'), f'{TIMES} times larger: SPENT.'),
            (near('bolt-apart-spent'), f'{TIMES} times larger: SPENT, no list handed.'),
        ],
    ]
    for r in grid:
        print(f'spent sheet: {a.land} {a.window}: ' + ' | '.join(cap for _, cap in r))
    rows(grid, a.out, f'A SPENT STRIKE (a hazard seen and hurting no more, WorldItem.seen), {a.window}: THE TURN step by step on a ring and a fan, and the look on a beam\'s fan and a bent bolt; the first four rows at the game\'s own size. Hand-set on the dev page: the word is handed by hand. NOT WIRED: the lever is off. EVERY PICTURE IS HELD STILL (the page hands the Screen shake as none).')
    im = Image.open(a.out)
    print(f'spent sheet: {a.out} {im.width}x{im.height}')


main()
