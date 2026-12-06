#!/usr/bin/env python3
"""THE PYRE NOVA'S RING AS BUILT (src/world/effects/pyre.ts), ON A SHEET: the growth and the going out on the
computer and the upright phone at the closer view, and the build beside the draft of the first sheet at the same
steps (the lead's order of Dec 6, 2026, 12:30 AM MT: "Each on a sheet first with your faults and pick, then built
red first, on the computer and the upright phone at the closer view").

  DK_MAIN=<main's first eight> python3 -u assets-src/fx-pyre/sheet_built.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/pyre_built_look (to be looked at before the faults are written)

The stills are the dev page's (src/world/effects/dev/still.mjs --keys, words `pyre1g<step>b`: the GAME'S painter,
named as index.ts names it), each with a twin of the same ride and tick with nothing laid:
  out/work/pyreb_<w|p>       the built ring, steps and the ticks after the last
  out/work/pyreb_<w|p>_bare  the twins
  out/work/pyre_<w|p>        the draft's stills of the first sheet (dev/pyre.ts), the same ride and tick

THE SCRIPT PROVES BEFORE IT WRITES: every still differs from its twin; every two stills of a row differ; where a
caption says where paint lies, that is measured on the DRAWN still against its twin, never read from the state.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sheet as S  # noqa: E402  the first sheet's helpers: the words of the plan, the fonts, the sheet's frame, the cap

HERE = Path(__file__).resolve().parent
WORK = S.WORK
LOOK = S.LOOK
MAIN = S.MAIN


class Stills:
    def __init__(self, window, folder, bare=False):
        self.window = window
        self.dir = WORK / folder
        j = json.loads((self.dir / f'keys-{window}{"-bare" if bare else ""}.json').read_text())
        self.ride = (j.get('rideAs') or 'the ride not said').split(', cap row')[0]
        self.by = {(s['what'], s['after']): s for s in j['stills']}
        self.by_tick = {s['tick']: s for s in j['stills']}
        self._pic = {}

    def pic(self, s):
        f = Path(s['file']).name
        if f not in self._pic:
            self._pic[f] = np.array(Image.open(self.dir / f).convert('RGB'))
        return self._pic[f]


def measure(stills, bare, what, after=0):
    """On the DRAWN still against its twin with nothing laid: a circle fitted to the paint's strong pixels, the
    radii the paint reaches round the ring's own middle, and how much of the rule's band is painted."""
    if (what, after) not in stills.by:
        S.die(f'{stills.dir}: no still of {what} a{after}')
    s = stills.by[(what, after)]
    if s['tick'] not in bare.by_tick:
        S.die(f'{bare.dir}: no twin of tick {s["tick"]}')
    t = bare.by_tick[s['tick']]
    if abs(s['rider']['px'] - t['rider']['px']) > 1e-9 or abs(s['rider']['py'] - t['rider']['py']) > 1e-9:
        S.die(f'{what} a{after}: the twin is not of the same place')
    a, b = stills.pic(s), bare.pic(t)
    moved = int(np.any(a != b, axis=2).sum())
    if moved == 0:
        S.die(f'{stills.window} {what} a{after}: the still is equal pixel for pixel to the one with nothing laid')
    d = np.abs(a.astype(np.int32) - b.astype(np.int32)).sum(axis=2).astype(np.float64)
    r = s['rider']
    k = r['pxPerL']
    shape = s['laid'][0]['shape']
    # the ring's middle on the still: where it was laid, seen from where the knight is now (the view goes with the knight)
    at = s['riderAtLay']
    cx0 = r['px'] + (shape['x'] - r['x']) * k
    cy0 = r['py'] + (shape['y'] - r['y']) * k
    h, w = d.shape
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.hypot(xx + 0.5 - cx0, yy + 0.5 - cy0)
    bins = dist.astype(np.int32).ravel()
    mean = np.bincount(bins, weights=d.ravel()) / np.maximum(np.bincount(bins), 1)
    inner, outer = shape['rInner'] * k, shape['rOuter'] * k
    half = (outer - inner) / 2
    near = (dist > inner - half) & (dist < outer + half)
    if not near.any() or d[near].max() == 0:
        S.die(f'{stills.window} {what} a{after}: no paint on the rule\'s band')
    strong = near & (d > 0.5 * d[near].max())
    ys, xs = np.nonzero(strong)
    A = np.c_[2 * xs, 2 * ys, np.ones(len(xs))]
    sol, *_ = np.linalg.lstsq(A, xs.astype(np.float64) ** 2 + ys.astype(np.float64) ** 2, rcond=None)
    cx, cy = sol[0] + 0.5, sol[1] + 0.5
    rad = float(np.sqrt(sol[2] + sol[0] ** 2 + sol[1] ** 2))
    lo, hi = int(max(inner - half, 0)), int(outer + half) + 1
    top = mean[lo:hi].max()
    band = np.nonzero(mean[:hi] > 0.25 * top)[0]
    band = band[band >= lo]
    inside = np.arange(int(np.ceil(inner)), int(np.floor(outer)) + 1)
    out = {
        'window': stills.window, 'what': what, 'after': after, 'file': Path(s['file']).name, 'sha256': s['sha256'], 'tick': s['tick'], 'pxPerL': k,
        'movedPx': moved, 'ringMiddlePx': [round(cx0, 1), round(cy0, 1)], 'knightMovedOnPx': [round(r['px'] - cx0, 1), round(r['py'] - cy0, 1)],
        'ruleInnerPx': round(inner, 1), 'ruleOuterPx': round(outer, 1), 'ruleMidPx': round((inner + outer) / 2, 1),
        'fitMiddleOffPx': [round(cx - cx0, 1), round(cy - cy0, 1)], 'fitRadiusPx': round(rad, 1), 'fitRadiusOffPx': round(rad - (inner + outer) / 2, 1),
        'paintFromPx': int(band.min()), 'paintToPx': int(band.max()),
        # of the radii of the band that hits, those the paint reaches (its ring-mean over a quarter of the strongest of this still)
        'bandPx': int(len(inside)), 'bandPaintedPx': int((mean[inside] > 0.25 * top).sum()),
        'strongest': round(float(top), 2),
    }
    _ = at
    return out, a, (cx0, cy0)


def crop(a, mid, half_w, half_h=None, up=0):
    half_h = half_w if half_h is None else half_h
    cx, cy = int(round(mid[0])), int(round(mid[1])) - up
    h, w = a.shape[:2]
    x0, x1 = max(cx - half_w, 0), min(cx + half_w, w)
    y0, y1 = max(cy - half_h, 0), min(cy + half_h, h)
    return a[y0:y1, x0:x1]


def main():
    if not MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (git merge-base HEAD origin/main, its first eight letters)')
    words = S.plan_words()
    band_l = S.setting('w_pyre_ring_band_L')
    radii = S.setting('w_pyre_radius_L')
    span = round(S.setting('w_pyre_hit_s') * S.setting('sim_step_hz'))
    measures = []
    rows = []

    def pic(stills, bare, what, half_w, half_h=None, says='', up=0, after=0, short=False):
        got, a, mid = measure(stills, bare, what, after)
        measures.append(got)
        if short:
            cap = f'{says} {got["bandPaintedPx"]} of the band\'s {got["bandPx"]} px painted; strongest {got["strongest"]}.'
        else:
            cap = (f'{says} Paint from {got["paintFromPx"]} to {got["paintToPx"]} px of the ring\'s middle (the rule\'s band {got["ruleInnerPx"]} to {got["ruleOuterPx"]}), '
                   f'{got["bandPaintedPx"]} of the band\'s {got["bandPx"]} px painted; fitted circle {got["fitRadiusPx"]} px (the band\'s middle {got["ruleMidPx"]}), '
                   f'its middle {got["fitMiddleOffPx"][0]:+.1f}, {got["fitMiddleOffPx"][1]:+.1f} px off the ring\'s (0 wanted).')
        return (cap.strip(), crop(a, mid, half_w, half_h, up))

    plan = {
        'wide': ([(0, 110), (3, 130), (6, 150), (9, 180), (12, 210), (18, 260)], [(24, 320), (30, 370), (35, 370)], 370),
        'phoneUpright': ([(0, 130), (6, 180), (12, 250), (18, 310)], [(24, 380), (30, 450), (35, 450)], 450),
    }
    for window, (grow, late, last) in plan.items():
        sh = S.SHORT[window]
        built, bare, draft, draft_bare = Stills(window, f'pyreb_{sh}'), Stills(window, f'pyreb_{sh}_bare', True), Stills(window, f'pyre_{sh}'), Stills(window, f'pyre_{sh}1', True)
        s0 = built.by[('pyre1g0b', 0)]
        k = s0['rider']['pxPerL']
        name = f'{S.WINDOWS[window].upper()} {s0["width"]}x{s0["height"]}'
        a = [pic(built, bare, f'pyre1g{n}b', half, says=f'Step {n + 1} of {span}.') for n, half in grow]
        S.differ(a, window)
        rows.append((f'THE BUILT RING, {name}, the closer view (the start value 0.75 of field_zoom_start_choices), {k:.1f} px a L STATED by the page; 100 percent, the ring\'s middle (the knight\'s ground point) in the middle of each piece; '
                     f'rank 1 (last radius {radii[0]} L by w_pyre_radius_L, band {band_l} L by w_pyre_ring_band_L); {built.ride}, tick {s0["tick"]}. THE BIRTH (the embers) AND THE COUNTS OF CHORDS COMING IN', a))
        b = [pic(built, bare, f'pyre1g{n}b', half, half // 2 + 40, says=f'Step {n + 1} of {span}: the upper half.', up=half // 2 - 40) for n, half in late]
        S.differ(b, window)
        rows.append((f'{name}: THE LAST THIRD, the wake behind the ring and the thinning that stops at the band\'s width', b))
        # the going out: a piece round the ring's top, on the ticks after the last step
        r_px = (radii[0] - band_l / 2) * k
        c = [pic(built, bare, 'pyre1g35b', 230, 150, says=f'{n} ticks after the last step.' if n else 'The last step.', up=int(r_px), after=n, short=True) for n in (0, 3, 6, 9, 12, 15)]
        S.differ(c, window)
        rows.append((f'{name}: THE GOING OUT (the ring\'s top, 100 percent): the ring stays where it ended and its light falls evenly over half its own life (weapons.ts, AFTER.share), the knight rides on', c))
        # the build beside the draft, the same ride, tick and step
        for n, half, hh, up in ((5, 150 if window == 'wide' else 180, None, 0), (31, last, last // 2 + 40, last // 2 - 40), (35, last, last // 2 + 40, last // 2 - 40)):
            pair = [pic(draft, draft_bare, f'pyre1g{n}', half, hh, says=f'THE DRAFT of the first sheet, step {n + 1}.', up=up),
                    pic(built, bare, f'pyre1g{n}b', half, hh, says=f'BUILT, step {n + 1}.', up=up)]
            S.differ(pair, f'{window} step {n + 1}')
            if n == 5:
                first = pair
            elif n == 31:
                rows.append((f'{name}: THE DRAFT BESIDE THE BUILD, the same ride, tick and step (the sheet\'s faults 2 and 4)', first + pair))
            else:
                rows.append((f'{name}: THE DRAFT BESIDE THE BUILD, the last step', pair))

    if LOOK:
        out = Path('/tmp/lvl/pyre_built_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows):
            print(title[:150])
            for j, (c, p) in enumerate(pics):
                Image.fromarray(p).save(out / f'row{i}-{j}.png')
                print(f'  row{i}-{j} {p.shape[1]}x{p.shape[0]}: {c}')
        return
    faults_file = HERE / 'faults' / 'built.txt'
    if not faults_file.exists():
        S.die('faults/built.txt is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    least = min(g['movedPx'] for g in measures)
    grown = [g for g in measures if g['what'].endswith('b') and g['after'] == 0]
    worst = max(max(abs(g['fitMiddleOffPx'][0]), abs(g['fitMiddleOffPx'][1])) for g in grown)
    thin = min(g['bandPaintedPx'] / g['bandPx'] for g in grown)
    head = [S.LINE,
            f'Made by assets-src/fx-pyre/sheet_built.py from stills of the dev page of agent/world-effects (the main it holds: {MAIN}). THE BUILT RING IS THE GAME\'S PAINTER (src/world/effects/pyre.ts, named for the look pyre_nova by index.ts); '
            f'the page lays the ring into a copy of the list of shapes with the radii of the rules\' own bandAt (src/sim/weapons/pyre_nova.ts); the state of the rules is not written. '
            f'The page shows the flat ground of the dev level and the horse without the knight: a still of the game itself comes on the main of T50.',
            'THE PLAN\'S WORDS:'] + ['  ' + w for w in words] + [
            f'MEASURED by this script before the sheet was written, on the drawn stills: every still shown differs from its twin with nothing laid (the least by {least} px); every two stills of a row differ pixel for pixel; '
            f'the middle of the circle fitted to the built ring\'s paint lies at most {worst} px off the ring\'s own middle on every step of the growth shown (0 wanted); on every step of the growth shown the paint covers at least '
            f'{round(thin * 100)} percent of the radii of the band that hits. All numbers: proof/pyre-built-measures.json.']
    im = S.build_sheet('DUSK KNIGHT. PYRE NOVA, THE RING OF FLAME AS BUILT', head, rows, faults)
    name, size = S.save(im, f'Dusk Knight - Pyre Nova the ring as built, growth and going out, beside the draft, computer and upright phone at the closer view - main {MAIN}')
    (S.OUT / 'pyre-built-measures.json').write_text(json.dumps({'sheet': name, 'bytes': size, 'main': MAIN, 'measures': measures}, indent=1) + '\n')
    print(f'least moved {least} px; worst middle off {worst} px; least share of the band painted {thin:.3f}')


if __name__ == '__main__':
    main()
