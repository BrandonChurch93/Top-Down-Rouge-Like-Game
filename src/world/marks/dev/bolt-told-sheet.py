"""The sheet of A BENT BOLT'S ONE FILL AND ITS CLOSED END (bolt-one.ts, boltFront; the contract's
WorldItem.boltTold and WorldItem.boltOver; the lead's yes of Dec 6, 2026, 5:03 PM MT: "red first on a dev lay,
BOLT_ONE.inGame left off, a sheet to me first"): hand-set on the dev page (dev/bolt-lay.ts, dev/bolt-hand.ts
hands the list and the two numbers), drawn at the game's own size. Four rows at that size and one made three
times larger:

    the first piece's tell a third run:  each piece its own fill (the list alone, MARKS 72) | ONE fill by the thing's share
    the head at a bend:                  half way round the first | three tenths round the second | seven tenths round it
    nearly run:                          each its own | one fill
    the first piece flown:               none said to be over | one said to be over: the end closed
    made 3 times larger:                 the first bend | the second bend, twice | the closed end

    python3 bolt-told-sheet.py --window <wide|phoneUpright> --land <LA5|LA2> --stills <dir> --out <file.png>

A sheet a land and a window. `--stills` holds <land>-<window>-<shot>.png and FACTS.json (dev/bolt-still.mjs
--told).
PROVED before the sheet is written: every two pictures it holds differ (rows.py, refuse_equal).
Nothing strikes on this page (every piece stands in its tell), so no picture of it is shaken; the sheet's
head says so.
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
HALF = 80
# How many pieces the page must have handed the list in each shot.
HANDED = {'own-early': 3, 'one-early': 3, 'one-turn1': 3, 'one-turn2a': 3, 'one-turn2b': 3, 'own-late': 3, 'one-late': 3, 'flat-flown': 2, 'over-flown': 2}


def main():
    ap = argparse.ArgumentParser()
    for name in ('window', 'land', 'stills', 'out'):
        ap.add_argument('--' + name, required=True)
    a = ap.parse_args()
    if a.land not in LANDS:
        sys.exit(f'bolt told sheet: there is no land "{a.land}" of the sheet')
    said = LANDS[a.land]
    facts = {f['shot']: f for f in json.load(open(f'{a.stills}/FACTS.json'))['stills'] if f['land'] == a.land and f['window'] == a.window}

    def still(shot):
        return np.array(Image.open(f'{a.stills}/{a.land}-{a.window}-{shot}.png').convert('RGB'))

    floor = still('floor')
    names = list(HANDED)
    shots = {k: still(k) for k in names}
    for k in names:
        f = facts[k]
        if f['handed'] != HANDED[k]:
            sys.exit(f'bolt told sheet: {k}: the page handed {f["handed"]} pieces a list, not {HANDED[k]}')
        if f['told'] != (not k.startswith('own')) or f['over'] != (1 if k == 'over-flown' else 0):
            sys.exit(f'bolt told sheet: {k}: the page was asked told {f["told"]}, over {f["over"]}')
    changed = np.zeros(floor.shape[:2], bool)
    for k in names:
        changed |= (shots[k] != floor).any(axis=2)
    ys, xs = np.nonzero(changed)
    x0, x1 = max(0, xs.min() - MARGIN), min(floor.shape[1], xs.max() + MARGIN)
    y0, y1 = max(0, ys.min() - MARGIN), min(floor.shape[0], ys.max() + MARGIN)
    cut = lambda k: Image.fromarray(shots[k][y0:y1, x0:x1])
    places = facts['one-late']['places']

    def near(k, joint):
        cx, cy = round(places[joint]['x']), round(places[joint]['y'])
        im = Image.fromarray(shots[k][max(0, cy - HALF):cy + HALF, max(0, cx - HALF):cx + HALF])
        return im.resize((im.width * TIMES, im.height * TIMES), Image.NEAREST)

    pct = lambda k: round(facts[k]['share'] * 100)
    grid = [
        [
            (cut('own-early'), f'{said}. EACH PIECE ITS OWN FILL (the list alone, MARKS 72), the first piece\'s tell {pct("own-early")} percent run: three fills, three head lines, three strengths of wash.'),
            (cut('one-early'), f'the same tick WITH THE TWO NUMBERS (boltTold {pct("one-early")} percent, boltOver 0): ONE fill from the mouth, one head line, one wash.'),
        ],
        [
            (cut('one-turn1'), f'THE HEAD AT A BEND, boltTold {pct("one-turn1")} percent: half way round the first bend. It turns about the inner corner of the fill.'),
            (cut('one-turn2a'), f'{pct("one-turn2a")} percent: three tenths round the second, sharper bend.'),
            (cut('one-turn2b'), f'{pct("one-turn2b")} percent: seven tenths round it.'),
        ],
        [
            (cut('own-late'), f'EACH ITS OWN, {pct("own-late")} percent run.'),
            (cut('one-late'), f'the same tick, ONE fill, boltTold {pct("one-late")} percent: the head in the last piece.'),
        ],
        [
            (cut('flat-flown'), 'THE FIRST PIECE FLOWN (live: not on the ground; this page does not draw the bolt\'s own body, which lies there in the game), boltTold 100 percent, boltOver 0, as the scene says it while that piece is live: the fill whole, the end parted flat with no outline.'),
            (cut('over-flown'), 'the same pieces with boltOver 1, as the scene says it once the first piece is over: THE END CLOSED, round, with its outline.'),
        ],
        [
            (near('one-turn1', 1), f'MADE {TIMES} TIMES LARGER: the first bend, the head half way round.'),
            (near('one-turn2a', 2), f'{TIMES} times larger: the second bend, three tenths round.'),
            (near('one-turn2b', 2), f'{TIMES} times larger: the second bend, seven tenths round.'),
            (near('over-flown', 1), f'{TIMES} times larger: the closed end.'),
        ],
    ]
    for r in grid:
        print(f'bolt told sheet: {a.land} {a.window}: ' + ' | '.join(cap for _, cap in r))
    rows(grid, a.out, f'A BENT BOLT\'S ONE FILL AND ITS CLOSED END, {a.window}, the first four rows at the game\'s own size: hand-set on the dev page (the Marksman\'s bolt breadth, card M1; the lengths, the bends and the pieces\' later start are the page\'s own), the list and the two numbers handed by hand. NOT WIRED: the lever is off. Nothing strikes on this page: no picture of it is shaken.')
    im = Image.open(a.out)
    print(f'bolt told sheet: {a.out} {im.width}x{im.height}')


main()
