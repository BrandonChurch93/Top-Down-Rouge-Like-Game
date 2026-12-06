"""The sheet of THE LIVE FRONT OF A KEPT MARK (the contract's words `cone.front` and `ring.front`; the lead's
ruling of Dec 5, 2026, 3:56 AM MT: "red first on a dev lay that hands the word by hand, a sheet each ... TO ME
FIRST"; his bound of Dec 6, 2026, 10:16 AM MT: "THE PART THAT HURTS NOW is the strongest thing in the mark"):
one card of a lord hand-set on the dev page (dev/front-lay.ts, dev/front-hand.ts), on the palest floor (land 5)
and the darkest (land 2), drawn at the game's own size, nothing made larger. Of each land three rows:

    the tell:          its first tick | half run | its last step | the whole window of a strike's still, made smaller
    the strike today:  the scene under this page hands the mark whole and live, no part: a still each moment
    the strike built:  the same ticks, the front that hurts handed beside the mark (WorldItem.part)

    python3 front-sheet.py --card <G1|A2|A3|B2> --window <wide|phoneUpright> --stills <dir> --out <file.png> [--lands LA5,LA2]

`--stills` holds <land>-<window>-<card>-<shot>.png and FACTS.json, made by dev/front-still.mjs.
A fan is cut about the pixels its stills change. A card about a middle is larger than the window: of it the
QUARTER on the rider's side is cut (from a little before its middle, down the window's long side and to the
window's edge across it), and the whole window is shown once, made smaller and said so.
PROVED before the sheet is written: every two pictures it holds differ (rows.py, refuse_equal); where a
strike's moment holds no live front (A3's gap between its two beats) the built still IS today's, pixel for
pixel, and the sheet shows it once and says so.
READ FROM THE DRAWN PICTURES and said under the strike half run (a tool's figures): the middle light (of 255,
0.2126 R + 0.7152 G + 0.0722 B, the median) of the front's fill, of the mark's wash beside it and of the bare
floor under the front. The mark's pixels are those its tells change, less a rim's breadth at their edge. The
built still and today's still of the same tick differ on one part of the mark and are one on the other; of
the two parts the one farther in colour from the bare floor under it (more paint) is read as the front. A
part may hold a body or a second mark still told: a median, and a tool's figure.
No number of the game is typed: the cuts are set by the pixels the stills change and by the places FACTS.json says.
"""
import argparse
import json
import sys

import cv2
import numpy as np
from PIL import Image

from rows import rows

SAID = {'LA5': 'the palest floor (land 5)', 'LA2': 'the darkest floor (land 2)'}
# The sheet's own, in pixels of a still: the margin of a cut; and how much smaller the whole window is shown.
MARGIN = 36
SMALLER = 3
# The sheet's own, in L: how far before a round card's middle its quarter begins, along the long side and across it.
BEFORE = (0.5, 1.3)
# What is left out of the figures, in pixels: a rim's breadth at the mark's edge, a line's breadth about the two parts' border.
RIM, LINE = 10, 4


def light(rgb):
    a = rgb.astype(float)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def main():
    ap = argparse.ArgumentParser()
    for name in ('card', 'window', 'stills', 'out'):
        ap.add_argument('--' + name, required=True)
    ap.add_argument('--lands', default='LA5,LA2')
    a = ap.parse_args()
    facts = json.load(open(f'{a.stills}/FACTS.json'))
    grid = []
    name = None
    for land in a.lands.split(','):
        mine = [s for s in facts['stills'] if s['land'] == land and s['window'] == a.window and s['card'] == a.card]
        if not mine:
            sys.exit(f'front sheet: there is no still of {a.card} on {land} in the window {a.window}')
        by = {s['shot']: s for s in mine}
        name = mine[0]['name']
        still = {k: np.array(Image.open(s['file'] if s['file'].startswith('/') else f"{a.stills}/{s['file'].split('/')[-1]}").convert('RGB')) for k, s in by.items()}
        floor = still['floor']
        spent = sorted(int(k.split('-')[1]) for k in by if k.startswith('strike-'))
        nn = lambda pc: str(pc).zfill(2)
        # The mark's own pixels: what its TELLS change (a strike's still of some cards stands a part of a pixel
        # off the floor's still, the whole window over, so a strike is never asked of the floor pixel for pixel).
        every = np.zeros(floor.shape[:2], bool)
        for k, im in still.items():
            if k.startswith('tell-'):
                every |= (im != floor).any(axis=2)
        ys, xs = np.nonzero(every)
        H, W = floor.shape[:2]
        x0, x1, y0, y1 = max(0, xs.min() - MARGIN), min(W, xs.max() + MARGIN), max(0, ys.min() - MARGIN), min(H, ys.max() + MARGIN)
        f = by['floor']
        px = f['pxPerL']
        if f['round']:
            # The quarter on the rider's side: the long side is the way from the middle to the rider.
            mx, my, rx, ry = f['middle']['x'], f['middle']['y'], f['rider']['x'], f['rider']['y']
            if abs(rx - mx) >= abs(ry - my):
                x0, y0 = max(x0, int(mx - BEFORE[0] * px)), max(y0, int(my - BEFORE[1] * px))
            else:
                x0, y0 = max(x0, int(mx - BEFORE[1] * px)), max(y0, int(my - BEFORE[0] * px))
        cut = lambda k: Image.fromarray(still[k][y0:y1, x0:x1])
        said = SAID.get(land, land)
        mid = spent[len(spent) // 2]
        # The moment the figures are read at: the strike half run, or where no front is live then (A3's gap
        # between its beats) the moment before it.
        live = [pc for pc in spent[1:-1] if (still[f'strike-{nn(pc)}'] != still[f'today-{nn(pc)}']).any()]
        read_at = 50 if 50 in live else (live[0] if live else None)
        figures = ''
        if read_at is not None:
            # Today's still of that tick holds the mark whole and live, the built one its front: the two differ
            # on one part of the mark and are one on the other. Of the two parts the one with more paint on it
            # (farther in colour from the bare floor under it) is the front; the other is the wash beside it.
            b, t = still[f'strike-{nn(read_at)}'], still[f'today-{nn(read_at)}']
            k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * n + 1, 2 * n + 1))
            inside = cv2.erode(every.astype(np.uint8), k(RIM)) == 1
            differ = (b != t).any(axis=2).astype(np.uint8)
            one = (cv2.erode(differ, k(LINE)) == 1) & inside
            other = (cv2.dilate(differ, k(LINE)) == 0) & inside
            if one.any() and other.any():
                far = lambda m: float(np.linalg.norm(np.median(b[m].astype(float), axis=0) - np.median(floor[m].astype(float), axis=0)))
                front, wash = (one, other) if far(one) > far(other) else (other, one)
                lf, lw, l0 = np.median(light(b)[front]), np.median(light(b)[wash]), np.median(light(floor)[front])
                figures = f' READ FROM THIS PICTURE (a tool\'s figures, STATED): middle light of 255: the front\'s fill {lf:.1f}, the mark\'s wash beside it {lw:.1f} ({abs(lf - lw):.1f} apart), the bare floor under the front {l0:.1f}.'
        whole = Image.fromarray(still[f'strike-{nn(read_at if read_at is not None else mid)}'])
        whole = whole.resize((whole.width // SMALLER, whole.height // SMALLER), Image.LANCZOS)
        part = 'the quarter of the mark on the rider\'s side' if f['round'] else 'the whole mark'
        # A still that is one picture with a still already on the sheet is not shown twice: the first says so.
        shown = []
        def put(row, key, cap, short):
            for entry in shown:
                if entry['key'] != key and still[entry['key']].shape == still[key].shape and not (still[entry['key']] != still[key]).any():
                    entry['also'].append(short)
                    return
            entry = {'key': key, 'cap': cap, 'also': []}
            shown.append(entry)
            row.append(entry)
        done = lambda row: [(cut(e['key']), e['cap'] + (' THE SAME PICTURE, pixel for pixel (MEASURED), and so not shown twice: ' + '; '.join(e['also']) + '.' if e['also'] else '')) for e in row]
        tell, today, built = [], [], []
        put(tell, 'tell-00', f'{said}. THE TELL of {a.card} {name}, its first tick ({part}, at the game\'s own size).', 'the tell\'s first tick')
        put(tell, 'tell-50', 'the tell half run.', 'the tell half run')
        put(tell, 'tell-100', 'the tell\'s last step.', 'the tell\'s last step')
        for pc in spent:
            t, b = still[f'today-{nn(pc)}'], still[f'strike-{nn(pc)}']
            when = 'its first tick (the rim accent\'s one tick)' if pc == spent[0] else 'its last tick' if pc == spent[-1] else f'{pc} hundredths run'
            put(today, f'today-{nn(pc)}', (f'{said}. THE STRIKE AS THE SCENE HANDS IT TODAY (the mark whole and live, no part), ' if not today else 'today, ') + when + '.', f'the strike as the scene hands it today, {when}')
            put(built, f'strike-{nn(pc)}', (f'{said}. THE STRIKE BUILT (the front that hurts handed beside the mark), ' if not built else 'built, ') + when + '.' + (figures if pc == read_at else ''), f'the strike built, {when}: no front is live at this tick')
        grid.append(done(tell) + [(whole, f'THE WHOLE WINDOW, MADE SMALLER (a third of its size, for the place alone): the strike {read_at if read_at is not None else mid} hundredths run, built')])
        if today:
            grid.append(done(today))
        grid.append(done(built))
        for r in grid[-(3 if today else 2):]:
            print(f'front sheet: {land} {a.window} {a.card}: ' + ' | '.join(cap for _, cap in r))
    rows(grid, a.out, f'THE LIVE FRONT OF A KEPT MARK: {a.card} {name}, {a.window}, at the game\'s own size (nothing made larger; one picture a land made smaller and said so). Hand-set on the dev page: the page hands the front by hand, the scene\'s wiring is not under it. Drawn in software (SwiftShader); a real GPU is UNKNOWN. Every two pictures proved different before this sheet was written.')
    im = Image.open(a.out)
    print(f'front sheet: {a.out} {im.width}x{im.height}')


main()
