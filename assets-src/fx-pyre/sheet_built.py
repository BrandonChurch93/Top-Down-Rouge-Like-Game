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
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sheet as S  # noqa: E402  the first sheet's helpers: the words of the plan, the fonts, the sheet's frame, the cap

HERE = Path(__file__).resolve().parent
WORK = S.WORK
LOOK = S.LOOK
PAINTED = 40  # PICK of this script: over this sum of differences from the twin a pixel counts as painted
MAIN = S.MAIN


class Stills:
    def __init__(self, window, folder, bare=False):
        self.window = window
        self.dir = WORK / folder
        j = json.loads((self.dir / f'keys-{window}{"-bare" if bare else ""}.json').read_text())
        self.ride = (j.get('rideAs') or 'the ride not said').split(', cap row')[0]
        self.by = {(s['what'], s['after']): s for s in j['stills']}
        # the first still of a tick: a key asked for a tick the ride has passed is made where the ride stands and still says its key's tick
        # (still.mjs; seen Dec 6, 2026: the twin's rider is checked against the still's below, so a wrong twin stops the sheet)
        self.by_tick = {}
        for st in j['stills']:
            self.by_tick.setdefault(st['tick'], st)
        self._pic = {}

    def pic(self, s):
        f = Path(s['file']).name
        if f not in self._pic:
            self._pic[f] = np.array(Image.open(self.dir / f).convert('RGB'))
        return self._pic[f]


def measure(stills, bare, what, after=0, seam_share=0.5):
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
    # THE SEAM, on the still itself: the radius whose ring is the whitest (the least of red, green and blue, as a mean round the ring)
    white = a.min(axis=2).astype(np.float64)
    wmean = np.bincount(bins, weights=white.ravel()) / np.maximum(np.bincount(bins), 1)
    seam = lo + int(np.argmax(wmean[lo:hi]))
    # THE FLAME'S BODY AND ITS TIPS, on the still itself: a pixel is painted when it differs from its twin by over PAINTED (the sum of the
    # three colours' differences, of 765); the body is the radii on whose ring at least half of the pixels are painted, the tips those with a twentieth
    far = min(int(outer + 3 * half) + 1, len(mean))
    cover = np.bincount(bins, weights=(d.ravel() > PAINTED)) / np.maximum(np.bincount(bins), 1)
    body = lo + np.nonzero(cover[lo:far] >= 0.5)[0]
    tips = lo + np.nonzero(cover[lo:far] >= 0.05)[0]
    out = {
        'window': stills.window, 'what': what, 'after': after, 'file': Path(s['file']).name, 'sha256': s['sha256'], 'tick': s['tick'], 'pxPerL': k,
        'movedPx': moved, 'ringMiddlePx': [round(cx0, 1), round(cy0, 1)], 'knightMovedOnPx': [round(r['px'] - cx0, 1), round(r['py'] - cy0, 1)],
        'ruleInnerPx': round(inner, 1), 'ruleOuterPx': round(outer, 1), 'ruleMidPx': round((inner + outer) / 2, 1),
        'fitMiddleOffPx': [round(cx - cx0, 1), round(cy - cy0, 1)], 'fitRadiusPx': round(rad, 1), 'fitRadiusOffPx': round(rad - (inner + outer) / 2, 1),
        'paintFromPx': int(band.min()), 'paintToPx': int(band.max()),
        # of the radii of the band that hits, those the paint reaches (its ring-mean over a quarter of the strongest of this still)
        'bandPx': int(len(inside)), 'bandPaintedPx': int((mean[inside] > 0.25 * top).sum()),
        'strongest': round(float(top), 2),
        # where the whitest ring lies, and where the painter lays the seam (its share of the band from the band's inner edge)
        'bodyFromPx': int(body.min()) if len(body) else None, 'bodyToPx': int(body.max()) if len(body) else None, 'tipsToPx': int(tips.max()) if len(tips) else None,
        'seamPx': seam, 'seamLaidPx': round(inner + seam_share * (outer - inner), 1), 'seamShareOfBand': round((seam + 0.5 - inner) / (outer - inner), 2),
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


def gone(stills, bare, what, after):
    """True when the still is equal pixel for pixel to its twin with nothing laid."""
    s = stills.by[(what, after)]
    t = bare.by_tick[s['tick']]
    return bool(np.array_equal(stills.pic(s), bare.pic(t)))


def main():
    if not MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (git merge-base HEAD origin/main, its first eight letters)')
    words = S.plan_words()
    band_l = S.setting('w_pyre_ring_band_L')
    radii = S.setting('w_pyre_radius_L')
    span = round(S.setting('w_pyre_hit_s') * S.setting('sim_step_hz'))
    # the painter's own pick of the seam's place, read from its file (a share of the band, none a number of the game)
    seam_pick = float(re.search(r'\n  seam: ([0-9.]+),', (S.ROOT / 'src/world/effects/pyre.ts').read_text()).group(1))
    measures = []
    rows = []
    proofs = []
    starts = {}  # the first row of each window: a sheet a window (both on one passed the cap of 3,000,000 B)

    def pic(stills, bare, what, half_w, half_h=None, says='', up=0, after=0, short=False, seam=seam_pick, kind='seam'):
        got, a, mid = measure(stills, bare, what, after, seam)
        measures.append(got)
        if short:
            cap = f'{says} {got["bandPaintedPx"]} of the band\'s {got["bandPx"]} px painted; strongest {got["strongest"]}.'
        elif kind == 'seam':
            cap = (f'{says} The whitest ring {got["seamPx"]} px from the ring\'s middle ({got["seamShareOfBand"]} of the band from its inner edge; laid at {got["seamLaidPx"]}); '
                   f'the flame\'s body from {got["bodyFromPx"]} to {got["bodyToPx"]} px, its tips to {got["tipsToPx"]} (the rule\'s band {got["ruleInnerPx"]} to {got["ruleOuterPx"]}).')
        else:
            cap = f'{says} The flame\'s body from {got["bodyFromPx"]} to {got["bodyToPx"]} px of the ring\'s middle, its tips to {got["tipsToPx"]} (the rule\'s band {got["ruleInnerPx"]} to {got["ruleOuterPx"]}).'
        return (cap.strip(), crop(a, mid, half_w, half_h, up))

    plan = {
        # the lead's three steps, each with its half side; the growth; the last third; the last step's half side
        'wide': ([(11, 230), (19, 300), (35, 400)], [(0, 110), (2, 110), (4, 120), (5, 130), (6, 140), (7, 150), (9, 190), (15, 250)], [(24, 340), (30, 400)], 400),
        'phoneUpright': ([(11, 270), (19, 350), (35, 470)], [(0, 130), (4, 140), (6, 170), (9, 220), (15, 300)], [(24, 400), (30, 470)], 470),
    }
    for window, (three, grow, late, last) in plan.items():
        sh = S.SHORT[window]
        starts[window] = len(rows)
        built, bare = Stills(window, f'pyreb_{sh}_d'), Stills(window, f'pyreb_{sh}_dbare', True)
        sym, sym_bare = Stills(window, f'pyreb_{sh}_sym'), Stills(window, f'pyreb_{sh}_bare', True)
        draft, draft_bare = Stills(window, f'pyre_{sh}'), Stills(window, f'pyre_{sh}1', True)
        first, first_bare = Stills(window, f'pyreb_{sh}_make1'), sym_bare
        s0 = built.by[('pyre1g0b', 0)]
        k = s0['rider']['pxPerL']
        name = f'{S.WINDOWS[window].upper()} {s0["width"]}x{s0["height"]}'
        said = (f'{name}, the closer view (the start value 0.75 of field_zoom_start_choices), {k:.1f} px a L STATED by the page; 100 percent, the ring\'s middle (the knight\'s ground point) in the middle of each piece; '
                f'rank 1 (last radius {radii[0]} L by w_pyre_radius_L, band {band_l} L by w_pyre_ring_band_L); {built.ride}, tick {s0["tick"]}')
        # THE LEAD'S ROW: the draft, the build with the seam in the middle, the build with cure (d), the same ride, tick and step
        for n, half in three:
            whole = n < 35
            hh, up = (None, 0) if whole else (half // 2 + 40, half // 2 - 40)
            trio = [pic(draft, draft_bare, f'pyre1g{n}', half, hh, says=f'THE DRAFT of the first sheet, step {n + 1} of {span}.', up=up, seam=0.5),
                    pic(sym, sym_bare, f'pyre1g{n}b', half, hh, says=f'BUILT WITH THE SEAM IN THE MIDDLE (8864df61), step {n + 1}.', up=up, seam=0.5),
                    pic(built, bare, f'pyre1g{n}b', half, hh, says=f'BUILT WITH CURE (d), step {n + 1}.', up=up)]
            S.differ(trio, f'{window} step {n + 1}')
            d = measures[-1]
            # the place the sheet claims: the seam of (d) on the inner side of the band, the flame out past the outer edge
            if not (d['seamShareOfBand'] < 0.35 and d['bodyToPx'] >= d['ruleOuterPx'] - 1 and d['bodyFromPx'] <= d['ruleInnerPx'] + 1):
                S.die(f'{window} step {n + 1}: the seam of (d) is not on the inner side, or the band is not covered: {d}')
            proofs.append((window, n + 1, measures[-3]['seamShareOfBand'], measures[-2]['seamShareOfBand'], d['seamShareOfBand'], round(d['bodyToPx'] - d['ruleOuterPx'], 1), round(measures[-3]['bodyToPx'] - measures[-3]['bodyFromPx']), round(measures[-3]['ruleOuterPx'] - measures[-3]['ruleInnerPx'], 1)))
            rows.append((f'CURE (d) BESIDE THE DRAFT, STEP {n + 1} OF {span}{"" if whole else " (the upper half)"}. {said if n == three[0][0] else name}', trio))
        a = [pic(built, bare, f'pyre1g{n}b', half, says=f'Step {n + 1}.', kind='paint') for n, half in grow]
        S.differ(a, window)
        rows.append((f'{name}: (d), THE BIRTH (the Fireball\'s embers until the ring is as wide as its flame is high) AND THE GROWTH', a))
        b = [pic(built, bare, f'pyre1g{n}b', half, half // 2 + 40, says=f'Step {n + 1}: the upper half.', up=half // 2 - 40) for n, half in late]
        b.append(pic(built, bare, 'pyreEg33b', last, last // 2 + 40, says=f'EVOLVED (last radius {S.setting("w_pyre_radius_L_evolved")} L by w_pyre_radius_L_evolved), step 34: the same ring, larger. The second ring and its burning ground are not built.', up=last // 2 - 40))
        S.differ(b, window)
        rows.append((f'{name}: (d), THE LAST THIRD: the thinning stops at the width of the band that hits', b))
        # the going out: a piece round the ring's top, on the ticks after the last step
        r_px = (radii[0] - band_l / 2) * k
        ticks = [n for n in range(0, 8) if ('pyre1g35b', n) in built.by]
        shown = [n for n in ticks if not gone(built, bare, 'pyre1g35b', n)]
        left = [n for n in ticks if n not in shown]
        if not left or min(left) < max(shown):
            S.die(f'{window}: the ring is not gone after it went: shown {shown}, gone {left}')
        c = [pic(built, bare, 'pyre1g35b', 200, 130, says=f'{n} ticks after the last step.' if n else 'The last step.', up=int(r_px), after=n, short=True) for n in shown]
        S.differ(c, window)
        strong = [m['strongest'] for m in measures[-len(c):]]
        if any(y >= x for x, y in zip(strong, strong[1:])):
            S.die(f'{window}: the going out is not weaker on every tick: {strong}')
        proofs.append((window, 'out', shown, left, strong))
        rows.append((f'{name}: (d), THE GOING OUT (the ring\'s top, 100 percent): the ring stays where it ended and goes out over the ticks the scene lists it on (the item\'s keptUntil). '
                     f'MEASURED: weaker on every tick ({", ".join(str(x) for x in strong)}); on tick {", ".join(str(n) for n in left)} after, the still is EQUAL pixel for pixel to its twin with nothing laid: gone.', c))
        # tried and set aside on the way
        if window == 'wide':
            d = [pic(first, first_bare, 'pyre1g9b', 190, says='FIRST MAKE, step 10: 16 chords, the wedges between them open. SET ASIDE: a cog.', kind='paint', seam=0.5),
                 pic(sym, sym_bare, 'pyre1g5b', 150, says='SECOND MAKE, step 6: the wedges closed, 16 chords. SET ASIDE: a sunflower with a polygon for a seam.', kind='paint', seam=0.5),
                 pic(first, first_bare, 'pyre1g35b', 400, 240, says='FIRST MAKE, the last step: the Fireball\'s embers as a wake behind the ring. SET ASIDE: magnified past their size they read as pools of burning ground.', up=160, kind='paint', seam=0.5)]
            S.differ(d, window)
            rows.append((f'{name}: TRIED AND SET ASIDE on the way (none is in the build)', d))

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
    trios = [p for p in proofs if p[1] != 'out']
    outs = [p for p in proofs if p[1] == 'out']
    head = [S.LINE,
            f'Made by assets-src/fx-pyre/sheet_built.py from stills of the dev page of agent/world-effects (the main it holds: {MAIN}). THE BUILT RING IS THE GAME\'S PAINTER (src/world/effects/pyre.ts, named for the look pyre_nova by index.ts); '
            f'the page lays the ring into a copy of the list of shapes with the radii of the rules\' own bandAt (src/sim/weapons/pyre_nova.ts); the state of the rules is not written. '
            f'The page shows the flat ground of the dev level and the horse without the knight: a still of the game itself comes on the main of T50. NO TAKE: the ring is a second cut of the fire trail\'s kept picture '
            f'(assets-src/fx-trail/cut_front.py: the seam and one side of its flame), laid with the seam {seam_pick} of the band from the band\'s inner edge.',
            'THE LEAD\'S CURE (d), Dec 6, 2026, 1:53 AM MT: "the approved picture\'s flame leans OUTWARD, the way the ring travels, with its bright seam toward the inner side; a band with its seam down the middle and tongues both sides reads as a wheel, not as a wave going out."',
            'THE PLAN\'S WORDS:'] + ['  ' + w for w in words] + [
            f'MEASURED by this script before the sheet was written, on the drawn stills: every still shown differs from its twin with nothing laid (the least by {least} px); every two stills of a row differ pixel for pixel. '
            'THE SEAM\'S PLACE, read on each still as the whitest ring round the ring\'s middle, as a share of the band that hits from its inner edge (draft, seam in the middle, (d)): '
            + '; '.join(f'{S.WINDOWS[w]} step {p[1]}: {p[2]}, {p[3]}, {p[4]}' for w, p in ((p[0], p) for p in trios))
            + f'. THE BAND COVERED: a pixel counts as painted when it differs from its twin by over {PAINTED} of 765, the flame\'s body is the radii on whose ring at least half of the pixels are painted; on every one of those stills of (d) '
            f'the body reaches from the band\'s inner edge (within 1 px) to its outer edge: it ends between {min(p[5] for p in trios)} and {max(p[5] for p in trios):+} px of that edge (a minus: inside it); the draft\'s body on the last step: '
            + ', '.join(f'{S.WINDOWS[p[0]]} {p[6]} px of a band of {p[7]}' for p in trios if p[1] == span) + '. '
            + 'THE GOING OUT: ' + '; '.join(f'{S.WINDOWS[w]} shown on ticks {shown[0]} to {shown[-1]} after the last step, each weaker than the one before, gone (equal to the twin) on tick {", ".join(str(x) for x in left)}' for w, _, shown, left, _ in outs)
            + '. All numbers: proof/pyre-built-measures.json.']
    sheets = []
    order = list(starts)
    for n, window in enumerate(order):
        mine = rows[starts[window]:starts[order[n + 1]] if n + 1 < len(order) else len(rows)]
        other = ', '.join(S.WINDOWS[w] for w in order if w != window)
        im = S.build_sheet(f'DUSK KNIGHT. PYRE NOVA BUILT, CURE (d): THE FLAME LEANS OUTWARD, THE SEAM ON THE INNER SIDE. THE {S.WINDOWS[window].upper()} (the {other}: its own sheet, made by the same run)', head, mine, faults)
        name, size = S.save(im, f'Dusk Knight - Pyre Nova built with cure d, the flame outward and the seam inside, beside the draft and the seam in the middle, {S.WINDOWS[window]} at the closer view - main {MAIN}')
        sheets.append({'sheet': name, 'bytes': size})
    (S.OUT / 'pyre-built-measures.json').write_text(json.dumps({'sheets': sheets, 'main': MAIN, 'seamPick': seam_pick, 'painted': PAINTED, 'measures': measures}, indent=1) + '\n')
    print(f'least moved {least} px')
    for p in proofs:
        print(p)


if __name__ == '__main__':
    main()
