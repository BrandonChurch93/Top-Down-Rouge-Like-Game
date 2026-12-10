"""The sheet of THE STRIPE OF A BEAM'S TELL AT TWO LOWER STRENGTHS (the lead's look at MARKS 65, Dec 6, 2026,
12:03 PM MT, (b): "the live beam must be the strongest thing in the fan from its first step; on your sheet
the tell s bright edge outshouts it. On the BUILT sheet show today beside the edge at two lower strengths;
the beam is not brightened beyond its bound"): F1 Boreal Sweep hand-set on the dev page (dev/sweep-lay.ts),
drawn at the game's own size, nothing made larger. Two rows a sheet:

    half run:  the tell at full strength | at the first lower strength | at the second | the strike half run (the live beam on the same line)
    the turn:  the tell's last step at full strength | first lower | second lower | the strike's first tick

SINCE THE LEAD'S RULING of Dec 6, 2026, 2:14 PM MT ("(1) SOFTER, 0.3: YES ... BUILD IT as the look of the game
for the tell of every beam") the second lower strength is the look of the game: the first column is the look
of before, asked by name (`full-NN`), and the sheet REFUSES TO BE WRITTEN unless the still of the beam's word
alone (`today-NN`) is the still of `softer-NN` pixel for pixel.

    python3 stripe-sheet.py --window <wide|phoneUpright> --land <LA5|LA2> --stills <dir> --out <file.png>

A sheet a land and a window. `--stills` holds <land>-<window>-F1-{floor,today-NN,full-NN,soft-NN,softer-NN,strike-NN}.png
and FACTS.json (dev/sweep-still.mjs --set stripe --cards F1).
PROVED before the sheet is written: every two pictures it holds differ (rows.py, refuse_equal).
READ FROM THE DRAWN PICTURES and said under each (a tool's figures, STATED): along the middle line of the
stripe (or of the live beam), the middle colour; beside it, a little into the fan, the wash's; how far the
two stand apart in light (the mean of the three channels, of 255) and in colour (CIE76).
No number of the game is typed: the lines are the page's own facts, the cut is set by the pixels the tells
change. The sheet's own numbers are named below.
"""
import argparse
import json
import sys

import numpy as np
from PIL import Image

from rows import rows

LANDS = {'LA5': 'the palest floor (land 5)', 'LA2': 'the darkest floor (land 2)'}
# The sheet's own: the margin of a cut in pixels of a still; the stretch of a line that is read, in shares
# of its length (past the lord's body, short of the rim); how far beside the line the wash is read, in
# breadths of the beam; how many places a stretch is read at.
MARGIN = 36
FROM, TO = 0.45, 0.8
BESIDE = 1.75
PLACES = 60


def lab(rgb):
    c = np.asarray(rgb, float) / 255
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ m.T / np.array([0.9505, 1, 1.089])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.array([116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])])


def main():
    ap = argparse.ArgumentParser()
    for name in ('window', 'land', 'stills', 'out'):
        ap.add_argument('--' + name, required=True)
    a = ap.parse_args()
    if a.land not in LANDS:
        sys.exit(f'stripe sheet: there is no land "{a.land}" of the sheet')
    said = LANDS[a.land]
    facts = {f['shot']: f for f in json.load(open(f'{a.stills}/FACTS.json'))['stills'] if f['land'] == a.land and f['window'] == a.window}

    def still(shot):
        return np.array(Image.open(f'{a.stills}/{a.land}-{a.window}-F1-{shot}.png').convert('RGB'))

    floor = still('floor')
    names = ['full-50', 'soft-50', 'softer-50', 'strike-50', 'full-100', 'soft-100', 'softer-100', 'strike-00']
    shots = {k: still(k) for k in names}
    # The look of the game is the second lower strength: the beam's word alone draws the very picture.
    for nn in ('50', '100'):
        if not np.array_equal(still(f'today-{nn}'), shots[f'softer-{nn}']):
            sys.exit(f'stripe sheet: {a.land} {a.window}: the still of the beam\'s word alone (today-{nn}) is not the still of softer-{nn}: the look of the game is not the one the lead took')
        print(f'stripe sheet: {a.land} {a.window}: today-{nn} is softer-{nn} pixel for pixel')
    f0 = facts['full-50']
    apex = np.array([f0['apex']['x'], f0['apex']['y']])
    ends = {k: np.array([f0[k]['x'], f0[k]['y']]) for k in ('mid', 'enters', 'leaves')}
    wide = f0['beamWide'] * f0['pxPerL']
    # Which line each picture's stripe or beam lies on: half run the fan's middle; the tell's last step the
    # far side; the strike's first tick the entering side.
    line = {k: 'mid' for k in names[:4]}
    line.update({'full-100': 'leaves', 'soft-100': 'leaves', 'softer-100': 'leaves', 'strike-00': 'enters'})

    def read(shot):
        """The middle colours on the line and beside it (toward the fan's middle), where both lie in the window."""
        pic = shots[shot].astype(float)
        end = ends[line[shot]]
        way = end - apex
        across = np.array([-way[1], way[0]]) / np.hypot(*way)
        if line[shot] != 'mid' and np.dot(across, ends['mid'] - apex) < 0:
            across = -across
        on, off = [], []
        for t in np.linspace(FROM, TO, PLACES):
            p = apex + way * t
            q = p + across * wide * BESIDE
            if all(0 <= round(v[0]) < pic.shape[1] and 0 <= round(v[1]) < pic.shape[0] for v in (p, q)):
                on.append(pic[round(p[1]), round(p[0])])
                off.append(pic[round(q[1]), round(q[0])])
        if len(on) < PLACES // 4:
            return None
        m, w = np.median(np.array(on), axis=0), np.median(np.array(off), axis=0)
        return {'on': m, 'beside': w, 'light': abs(m.mean() - w.mean()), 'colour': float(np.linalg.norm(lab(m) - lab(w)))}

    got = {k: read(k) for k in names}

    def figures(shot, what):
        r = got[shot]
        if r is None:
            return f'NOT READ: too little of the {what} stands in this window.'
        return f'READ (STATED): the {what} stands {r["light"]:.1f} of 255 in light and {r["colour"]:.1f} in colour (CIE76) from the wash beside it.'

    changed = np.zeros(floor.shape[:2], bool)
    for k in names:
        if not k.startswith('strike'):
            changed |= (shots[k] != floor).any(axis=2)
    ys, xs = np.nonzero(changed)
    x0, x1 = max(0, xs.min() - MARGIN), min(floor.shape[1], xs.max() + MARGIN)
    y0, y1 = max(0, ys.min() - MARGIN), min(floor.shape[0], ys.max() + MARGIN)
    cut = lambda k: Image.fromarray(shots[k][y0:y1, x0:x1])
    grid = [
        [
            (cut('full-50'), f'{said}. THE TELL HALF RUN, BEFORE: the stripe at full strength, asked by name. ' + figures('full-50', 'stripe')),
            (cut('soft-50'), 'the same tick, the stripe and its surround at THE FIRST LOWER STRENGTH. ' + figures('soft-50', 'stripe')),
            (cut('softer-50'), 'the same tick, at THE SECOND LOWER STRENGTH: THE LOOK OF THE GAME (the beam\'s word alone draws this very picture). ' + figures('softer-50', 'stripe')),
            (cut('strike-50'), 'THE STRIKE HALF RUN: the live beam on the same line (no look of the stripe touches it). ' + figures('strike-50', 'live beam')),
        ],
        [
            (cut('full-100'), f'{said}. THE TELL\'S LAST STEP, BEFORE, at full strength (the stripe on the far side). ' + figures('full-100', 'stripe')),
            (cut('soft-100'), 'the same tick, the first lower strength. ' + figures('soft-100', 'stripe')),
            (cut('softer-100'), 'the same tick, the second lower strength: the look of the game. ' + figures('softer-100', 'stripe')),
            (cut('strike-00'), 'THE STRIKE\'S FIRST TICK, the next picture a player sees (the beam on the entering side; the rim accent\'s one tick). ' + figures('strike-00', 'live beam')),
        ],
    ]
    for r in grid:
        print(f'stripe sheet: {a.land} {a.window}: ' + ' | '.join(cap for _, cap in r))
    for k in names:
        r = got[k]
        print(f'stripe sheet: {a.land} {a.window} {k}: ' + ('not read' if r is None else f'on {np.round(r["on"]).astype(int).tolist()} beside {np.round(r["beside"]).astype(int).tolist()} light {r["light"]:.1f} colour {r["colour"]:.1f}'))
    rows(grid, a.out, f'THE STRIPE OF A BEAM\'S TELL (F1 Boreal Sweep) AT FULL STRENGTH (BEFORE) AND AT TWO LOWER STRENGTHS (THE SECOND IS THE LOOK OF THE GAME), BESIDE THE LIVE BEAM, {a.window}, at the game\'s own size (nothing made larger): hand-set on the dev page, drawn in software (SwiftShader); a real GPU is UNKNOWN. Every two pictures proved different before this sheet was written. The figures are this tool\'s, read from the drawn pictures: STATED.')
    im = Image.open(a.out)
    print(f'stripe sheet: {a.out} {im.width}x{im.height}')


main()
