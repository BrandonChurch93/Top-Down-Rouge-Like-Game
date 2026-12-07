"""The sheet of A BENT BOLT OF THREE PIECES PAINTED AS ONE LINE (bolt-one.ts; the lead's rulings of Dec 6, 2026,
12:29 PM MT, point 3, and 1:00 PM MT, point 5; his rule of Dec 5, 2026, 3:56 AM MT: a sheet to him before
anything is wired): hand-set on the dev page (dev/bolt-lay.ts, dev/bolt-hand.ts), drawn at the game's own
size. Three rows at that size and one made three times larger:

    the first piece's tell a third run:  as the game draws the pieces today | each piece its share of one line
    nearly run:                          today | one line
    the first piece flown:               today | one line
    made 3 times larger:                 the first joint nearly run, today | one line | the cut end with the first piece flown

    python3 bolt-sheet.py --window <wide|phoneUpright> --land <LA5|LA2> --stills <dir> --out <file.png>

A sheet a land and a window. `--stills` holds <land>-<window>-{floor,today-*,one-*}.png and FACTS.json
(dev/bolt-still.mjs).
PROVED before the sheet is written: every two pictures it holds differ (rows.py, refuse_equal).
No number of the game is typed: the cut is set by the pixels the marks change, the joints are the page's own
facts. The sheet's own numbers are named below.
"""
import argparse
import json
import sys

import numpy as np
from PIL import Image

from rows import rows

LANDS = {'LA5': 'the palest floor (land 5)', 'LA2': 'the darkest floor (land 2)'}
# The sheet's own: the margin of a cut in pixels of a still; how many times larger the last row is made, and
# the half side of what it shows, in pixels of a still.
MARGIN = 20
TIMES = 3
HALF = 90


def main():
    ap = argparse.ArgumentParser()
    for name in ('window', 'land', 'stills', 'out'):
        ap.add_argument('--' + name, required=True)
    a = ap.parse_args()
    if a.land not in LANDS:
        sys.exit(f'bolt sheet: there is no land "{a.land}" of the sheet')
    said = LANDS[a.land]
    facts = {f['shot']: f for f in json.load(open(f'{a.stills}/FACTS.json'))['stills'] if f['land'] == a.land and f['window'] == a.window}

    def still(shot):
        return np.array(Image.open(f'{a.stills}/{a.land}-{a.window}-{shot}.png').convert('RGB'))

    floor = still('floor')
    names = ['today-early', 'one-early', 'today-late', 'one-late', 'today-flown', 'one-flown']
    shots = {k: still(k) for k in names}
    for k in names:
        want = 0 if k.startswith('today') else (2 if k.endswith('flown') else 3)
        if facts[k]['handed'] != want:
            sys.exit(f'bolt sheet: {k}: the page handed {facts[k]["handed"]} pieces a list, not {want}')
    changed = np.zeros(floor.shape[:2], bool)
    for k in names:
        changed |= (shots[k] != floor).any(axis=2)
    ys, xs = np.nonzero(changed)
    x0, x1 = max(0, xs.min() - MARGIN), min(floor.shape[1], xs.max() + MARGIN)
    y0, y1 = max(0, ys.min() - MARGIN), min(floor.shape[0], ys.max() + MARGIN)
    cut = lambda k: Image.fromarray(shots[k][y0:y1, x0:x1])
    joint = facts['one-late']['places'][1]

    def near(k):
        cx, cy = round(joint['x']), round(joint['y'])
        im = Image.fromarray(shots[k][max(0, cy - HALF):cy + HALF, max(0, cx - HALF):cx + HALF])
        return im.resize((im.width * TIMES, im.height * TIMES), Image.NEAREST)

    early, late = round(facts['one-early']['share'] * 100), round(facts['one-late']['share'] * 100)
    grid = [
        [
            (cut('today-early'), f'{said}. TODAY, the first piece\'s tell {early} percent run: three pieces, each whole. Each joint wears a bead of double wash and the round ends of two outlines inside the body.'),
            (cut('one-early'), 'the same tick, EACH PIECE ITS SHARE OF ONE LINE: the wash lies once, one outline (round on the outer side of a bend, a corner on the inner). FAULT A FRESH EYE NAMES: three fills, each from its own piece\'s start, and the edge of each fill along the cut (a visible edge; one line reads as three).'),
        ],
        [
            (cut('today-late'), f'TODAY, {late} percent run.'),
            (cut('one-late'), 'the same tick, one line. The head line of the first piece\'s fill ends in the body at the cut, a bare wedge beyond it (a visible edge).'),
        ],
        [
            (cut('today-flown'), 'TODAY, the first piece flown (it is live and no longer on the ground; this page does not draw the bolt\'s own body, which lies there in the game).'),
            (cut('one-flown'), 'the same tick, one line. FAULT: the second piece ends flat at the cut with no outline (unfinished edge) where its neighbour is gone: a painter is not told a neighbour is gone.'),
        ],
        [
            (near('today-late'), f'MADE {TIMES} TIMES LARGER: the first joint, today, {late} percent run.'),
            (near('one-late'), f'{TIMES} times larger: the same joint as one line.'),
            (near('one-flown'), f'{TIMES} times larger: the cut end with the first piece flown.'),
        ],
    ]
    for r in grid:
        print(f'bolt sheet: {a.land} {a.window}: ' + ' | '.join(cap for _, cap in r))
    rows(grid, a.out, f'A BENT BOLT OF THREE PIECES, TODAY AND AS ONE LINE, {a.window}, the first three rows at the game\'s own size: hand-set on the dev page (the Marksman\'s bolt breadth, card M1; the lengths, the bends and the pieces\' later starts are the page\'s own), drawn in software (SwiftShader). A lever holds it out of the game.')
    im = Image.open(a.out)
    print(f'bolt sheet: {a.out} {im.width}x{im.height}')


main()
