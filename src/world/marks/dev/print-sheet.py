"""The sheet of THE PRINT OF A BEAM'S FAN (the lead's order of Dec 6, 2026, 11:59 AM MT: "under the word
sweep.beam the printed fan is the plan s cone widened by half of part.wide a side and round about its point,
the rim not moved out ... a sheet of the tell and the strike beside LORD 59 s wider cone"): F1 Boreal Sweep
hand-set on the dev page (dev/sweep-lay.ts), on the palest floor (land 5) and the darkest (land 2), drawn at
the game's own size, nothing made larger. Two rows:

    the tell:   LORD 59's wider cone at its last step | the print at its first tick | half run | its last step
    the strike: LORD 59's wider cone half run         | the print at its first tick | half run | its last tick

    python3 print-sheet.py --window <wide|phoneUpright> --land <LA5|LA2> --old <dir> --new <dir> --first <dir> --out <file.png>

A sheet a land and a window (both lands on one would be a picture too large to be opened by a reader of ours).

`--old` holds <land>-<window>-F1-{floor,filled-100,strike-50}.png made BEFORE the print was built (the rules'
wider cone laid from behind the foot, the painter of MARKS 66); `--new` holds
<land>-<window>-F1-{floor,filled-50,filled-100,strike-50,strike-100}.png and `--first`
<land>-<window>-F1-{filled-00,strike-00}.png, made with the print (dev/sweep-still.mjs --set look --cards F1).
PROVED before the sheet is written: every two pictures it holds differ (rows.py, refuse_equal).
READ FROM THE DRAWN PICTURES and said under them (a tool's figures): how many pixels the print's tell
changes that the wider cone's did not, and the other way. That the print covers every place the live beam
hurts is NOT read here: a strike's still does not lie on a tell's pixel for pixel (the page's view stands a
part of a pixel off between the two), so no pixel of the one is asked of the other; the places are held by
tests/world/marks/sweep-beam-print.test.ts.
No number of the game is typed: the cut is set by the pixels the tells change.
"""
import argparse
import sys

import numpy as np
from PIL import Image

from rows import rows

LANDS = (('LA5', 'the palest floor (land 5)'), ('LA2', 'the darkest floor (land 2)'))
# The sheet's own, in pixels of a still: the margin of a cut.
MARGIN = 36


def main():
    ap = argparse.ArgumentParser()
    for name in ('window', 'land', 'old', 'new', 'first', 'out'):
        ap.add_argument('--' + name, required=True)
    a = ap.parse_args()
    grid = []
    for land, said in LANDS:
        if land != a.land:
            continue
        def still(folder, shot):
            return np.array(Image.open(f'{folder}/{land}-{a.window}-F1-{shot}.png').convert('RGB'))
        floor, old_floor = still(a.new, 'floor'), still(a.old, 'floor')
        if floor.shape != old_floor.shape or (floor != old_floor).any():
            sys.exit(f'print sheet: {land}, {a.window}: the two floors are not one picture')
        shots = {
            'old tell': still(a.old, 'filled-100'), 'old strike': still(a.old, 'strike-50'),
            'tell 0': still(a.first, 'filled-00'), 'tell 50': still(a.new, 'filled-50'), 'tell 100': still(a.new, 'filled-100'),
            'strike 0': still(a.first, 'strike-00'), 'strike 50': still(a.new, 'strike-50'), 'strike 100': still(a.new, 'strike-100'),
        }
        changed = {k: (shots[k] != floor).any(axis=2) for k in ('old tell', 'tell 0', 'tell 50', 'tell 100')}
        every = np.zeros(floor.shape[:2], bool)
        for m in changed.values():
            every |= m
        ys, xs = np.nonzero(every)
        x0, x1 = max(0, xs.min() - MARGIN), min(floor.shape[1], xs.max() + MARGIN)
        y0, y1 = max(0, ys.min() - MARGIN), min(floor.shape[0], ys.max() + MARGIN)
        cut = lambda k: Image.fromarray(shots[k][y0:y1, x0:x1])
        more = int((changed['tell 100'] & ~changed['old tell']).sum())
        less = int((changed['old tell'] & ~changed['tell 100']).sum())
        grid.append([
            (cut('old tell'), f'{said}. THE TELL. LORD 59\'s wider cone (from a point behind the foot) at its last step, as MARKS 66 painted it'),
            (cut('tell 0'), 'THE PRINT (the plan\'s cone from the foot, its sides moved out by half the beam and round about its point), the tell\'s first tick: the stripe\'s middle line on the entering side'),
            (cut('tell 50'), 'the print, the tell half run'),
            (cut('tell 100'), f'the print, the tell\'s last step. It changes {more} px the wider cone did not and leaves {less} px the wider cone changed'),
        ])
        grid.append([
            (cut('old strike'), f'{said}. THE STRIKE. LORD 59\'s wider cone half run, the beam from the foot inside it'),
            (cut('strike 0'), 'the print, the strike\'s first tick: the beam\'s middle line on the entering side of the plan\'s cone, half of it outside the cone and inside the print'),
            (cut('strike 50'), 'the print, the strike half run'),
            (cut('strike 100'), 'the print, the strike\'s last tick: the beam on the far side'),
        ])
        for r in grid[-2:]:
            print(f'print sheet: {land} {a.window}: ' + ' | '.join(cap for _, cap in r))
    if not grid:
        sys.exit(f'print sheet: there is no land "{a.land}" of the sheet')
    rows(grid, a.out, f'THE PRINT OF A BEAM\'S FAN (F1 Boreal Sweep) BESIDE LORD 59\'S WIDER CONE, {a.window}, at the game\'s own size (nothing made larger): hand-set on the dev page (the Sovereign prints no word of the beam yet), drawn in software (SwiftShader); a real GPU is UNKNOWN. The figures are this tool\'s, read from the drawn pictures: STATED.')
    im = Image.open(a.out)
    print(f'print sheet: {a.out} {im.width}x{im.height}')


main()
