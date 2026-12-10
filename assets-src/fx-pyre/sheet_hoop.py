#!/usr/bin/env python3
"""THE PYRE NOVA'S ROUND SEAM AT HALF STRENGTH: ONE SHEET, THE BUILD, HALF STRENGTH AND THE TRIAL'S STRENGTH SIDE BY
SIDE AT 100 AND 300 PERCENT IN THE TWO WINDOWS (the lead's ruling of Dec 6, 2026, 7:53 AM MT: "the seam's inner
edge within 1.5 px for 90 in 100 rays on steps 16 to 24 in both windows ... the hoop's strength is ONE named pick
and begins at HALF the trial's; the cream band no wider than the build's own white seam at that step ... One sheet,
the build, half strength and the trial's strength side by side at 100 and 300 percent in the two windows, before it
goes to a round"). NOTHING OF IT IS BUILT: the two states with round lines are the working tree's alone.

  DK_MAIN=<main's first eight> python3 -u assets-src/fx-pyre/sheet_hoop.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/pyre_hoop_look (to be looked at before the faults are written)

The stills are the dev page's (src/world/effects/dev/still.mjs --keys, words `pyre1g<step>b`: the GAME'S painter),
on the computer and the upright phone at the closer view, each against a twin of the same ride, tick and PACK with
nothing laid:
  out/work/pyreh_<w|p>_old     the build (src/world/effects/pyre.ts as it stands)
  out/work/pyreh_<w|p>_z100    the trial's strength: the six round lines of the 7:36 AM trial as SIX BANDS SIDE BY SIDE, each of the colour and
                               the strength the six lines add up to where it lies, the whole no wider than the piece's own white seam
  out/work/pyreh_<w|p>_z50     HALF STRENGTH: the same six bands, each at half its strength (so the hoop is half the trial's on every pixel)
  out/work/pyreh_<w|p>_bare    the twin
and, measured and not shown (said in the head): pyreh_<w|p>_fulln, _s80n, _s65n, _halfn (the six lines laid OVER each
other as the trial laid them, each at 1, 0.8, 0.65 and 0.5 of its own strength: over each other they add up, and
half of each is far more than half of the hoop), _full and _half (the trial's own wider band) and _flat60 (one line).

THE SCRIPT PROVES BEFORE IT WRITES: every still differs from its twin; the three states differ from each other at
every step shown; and what a caption says of the seam's edge is measured on the DRAWN still, never read from the
state. THE SEAM'S INNER EDGE is read as assets-src/fx-pyre/sheet_round.py reads it (rays from the ring's own
middle, one a pixel of the seam's ring; on each, going inward from the whitest, the radius where the least of
red, green and blue falls under half way between the seam's own colour and the foot's own colour of
assets-src/fx-trail/pieces/front-seam.json), on ALL NINE steps 16 to 24, with one thing more: on this main the
knight's plume and lance lie over the ring's top on the first of those steps, so A RAY A BODY COVERS IS COUNTED
AND LEFT OUT (where the still is equal to its twin on the seam itself, within 2 px of the seam's radius, and the
three rays on either side of such a ray).
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sheet as S  # noqa: E402
import sheet_built as B  # noqa: E402
import sheet_round as R  # noqa: E402

HERE = Path(__file__).resolve().parent
BESIDE = 3  # PICK of this script: the rays on either side of a covered ray that are left out with it (a body's soft rim)
ON_SEAM = 2  # PICK of this script: a ray is covered where the still equals its twin within this many px of the seam's radius
WANTED = 1.5  # the lead's ruling of Dec 6, 2026, 7:53 AM MT: "within 1.5 px for 90 in 100 rays on steps 16 to 24 in both windows"
STEPS = range(15, 24)  # the keys' own count from 0: steps 16 to 24
SHOWN = [('old', 'THE BUILD'), ('z50', 'HALF STRENGTH, NOT BUILT'), ('z100', "THE TRIAL'S STRENGTH, NOT BUILT")]
MORE = [('halfn', 'EACH OF THE SIX LINES AT HALF ITS OWN STRENGTH, laid over each other as the trial laid them'), ('s65n', 'the same at 0.65'), ('s80n', 'the same at 0.8'),
        ('fulln', 'the same at 1'), ('full', 'the 7:36 AM trial itself, its band a quarter wider'), ('half', 'that at half each line'),
        ('flat60', 'one line alone, the seam\'s colour at 0.6, as wide as the band')]


def seam_edge(a, twin, mid, got, bound):
    """The radius of the seam's inner edge on every ray no body covers, and the seam's own width in white."""
    w = a.min(axis=2).astype(np.float64)
    same = np.all(a == twin, axis=2)
    ring = got['seamPx'] + 0.5
    n = int(np.ceil(2 * np.pi * ring))
    th = (np.arange(n) + 0.5) * 2 * np.pi / n
    rs = np.arange(ring + ON_SEAM, ring - 0.5 * (got['ruleOuterPx'] - got['ruleInnerPx']) - 12, -R.STEP)
    x = mid[0] - 0.5 + np.outer(rs, np.cos(th))
    y = mid[1] - 0.5 + np.outer(rs, np.sin(th))
    h, wd = w.shape
    ok = ((x >= 1) & (x < wd - 2) & (y >= 1) & (y < h - 2)).all(axis=0)
    xi, yi = np.clip(np.rint(x).astype(int), 0, wd - 1), np.clip(np.rint(y).astype(int), 0, h - 1)
    on = rs >= ring - ON_SEAM
    hit = same[yi[on], xi[on]].any(axis=0)
    covered = hit.copy()
    for d in range(1, BESIDE + 1):
        covered |= np.roll(hit, d) | np.roll(hit, -d)
    p = R.bilinear(w, x, y)
    near = int(round(5 / R.STEP))
    out = np.full(n, np.nan)
    for c in np.nonzero(ok & ~covered)[0]:
        col = p[:, c]
        k = int(np.argmax(col[:near]))
        if col[k] < bound:
            continue
        below = np.nonzero(col[k:] < bound)[0]
        if not len(below):
            continue
        j = k + int(below[0])
        out[c] = rs[j - 1] - R.STEP * (col[j - 1] - bound) / (col[j - 1] - col[j])
    v = out[~np.isnan(out)]
    free = int((ok & ~covered).sum())
    if len(v) < 0.9 * free:
        S.die(f'the seam is read on {len(v)} of {free} rays no body covers: {got["what"]}')
    # the seam's own white on every free ray: the px along it whose least of red, green and blue is over the bound
    rw = np.arange(ring + 14, ring - 16, -R.STEP)
    pw = R.bilinear(w, np.clip(mid[0] - 0.5 + np.outer(rw, np.cos(th)), 1, wd - 3), np.clip(mid[1] - 0.5 + np.outer(rw, np.sin(th)), 1, h - 3))
    white = (pw >= bound).sum(axis=0)[ok & ~covered] * R.STEP
    return {'edgeRays': int(ok.sum()), 'edgeCovered': int((ok & covered).sum()), 'edgeRead': int(len(v)), 'edgeMeanPx': round(float(v.mean()), 2),
            'edgeSpreadPx': round(float(np.percentile(v, 95) - np.percentile(v, 5)), 2), 'edgeRmsPx': round(float(v.std()), 2),
            'whiteMeanPx': round(float(white.mean()), 2)}


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    span = round(S.setting('w_pyre_hit_s') * S.setting('sim_step_hz'))
    band_l = S.setting('w_pyre_ring_band_L')
    radii = S.setting('w_pyre_radius_L')
    src = (S.ROOT / 'src/world/effects/pyre.ts').read_text()
    seam_pick = float(re.search(r'\n  seam: ([0-9.]+),', src).group(1))
    cs = json.loads((S.ROOT / 'assets-src/fx-trail/pieces/front-seam.json').read_text())
    fr = json.loads((S.ROOT / 'assets-src/fx-trail/pieces/front.json').read_text())
    seam_rows = fr['seamHalfRows'][1] - fr['seamHalfRows'][0] + 1
    bound = (min(cs['seam']['rgb']) + min(cs['foot']['rgb'])) / 2
    measures, rows, starts, table = [], [], {}, {}

    def read(stills, bare, state, n):
        got, a, mid = B.measure(stills, bare, f'pyre1g{n}b', 0, seam_pick)
        twin = bare.pic(bare.by_tick[stills.by[(f'pyre1g{n}b', 0)]['tick']])
        got.update(seam_edge(a, twin, mid, got, bound))
        got['state'] = state
        got['step'] = n + 1
        return got, a, mid

    plan = {'wide': [(16, 270), (19, 300), (23, 340)], 'phoneUpright': [(16, 320), (19, 350), (23, 400)]}
    for window, three in plan.items():
        sh = S.SHORT[window]
        starts[window] = len(rows)
        bare = B.Stills(window, f'pyreh_{sh}_bare', True)
        stills = {st: B.Stills(window, f'pyreh_{sh}_{st}') for st, _ in SHOWN + MORE}
        got = {}
        for st, _ in SHOWN + MORE:
            for n in STEPS:
                got[(st, n)] = read(stills[st], bare, st, n)
                measures.append(got[(st, n)][0])
            sp = [got[(st, n)][0]['edgeSpreadPx'] for n in STEPS]
            table[(window, st)] = (min(sp), max(sp), STEPS[int(np.argmax(sp))] + 1, sum(1 for v in sp if v <= WANTED))
        # how much the round lines lay over the build, on the drawn stills: the sum over the still of what each state differs from the build by
        paint = {}
        for st, _ in SHOWN[1:] + MORE:
            paint[st] = [int(np.abs(got[(st, n)][1].astype(np.int32) - got[('old', n)][1].astype(np.int32)).sum()) for n in STEPS]
            for n, v in zip(STEPS, paint[st]):
                got[(st, n)][0]['paintOverTheBuild'] = v
        for st in ('z50', 'halfn', 'fulln'):
            share = [a / b for a, b in zip(paint[st], paint['z100'])]
            table[(window, f'{st} of z100')] = (round(min(share), 3), round(max(share), 3))
        s0 = stills['old'].by[(f'pyre1g{three[0][0]}b', 0)]
        k = s0['rider']['pxPerL']
        name = f'{S.WINDOWS[window].upper()} {s0["width"]}x{s0["height"]}'
        said = (f'{name}, the closer view (the start value 0.75 of field_zoom_start_choices), {k:.1f} px a L STATED by the page; rank 1 (last radius {radii[0]} L, band {band_l} L); '
                f'{stills["old"].ride}, tick {s0["tick"]}')
        for n, half in three:
            def pic(st, word, big=False):
                g, a, mid = got[(st, n)]
                cap = (f'{word}, step {n + 1} of {span}. The seam\'s inner edge on {g["edgeRead"]} of {g["edgeRays"]} rays ({g["edgeCovered"]} a body covers): within {g["edgeSpreadPx"]} px for 90 in 100 '
                       f'({WANTED} wanted; rms {g["edgeRmsPx"]}). The seam\'s white is {g["whiteMeanPx"]} px wide as a mean.')
                if big:
                    r_px = (g['ruleInnerPx'] + g['ruleOuterPx']) / 2
                    c = B.crop(a, mid, 110, 45, -int(r_px))
                    c = np.asarray(Image.fromarray(c).resize((c.shape[1] * 3, c.shape[0] * 3), Image.NEAREST))
                    return (f'{word}, step {n + 1}: the ring\'s foot, each pixel 3 by 3.', c)
                return (cap, B.crop(a, mid, half))
            at100 = [pic(st, word) for st, word in SHOWN]
            S.differ(at100, f'{window} step {n + 1}')
            rows.append((f'STEP {n + 1} OF {span} AT 100 PERCENT: the build, half strength, the trial\'s strength; the ring\'s middle in the middle of each piece. {said if n == three[0][0] else name}', at100))
            at300 = [pic(st, word, True) for st, word in SHOWN]
            S.differ(at300, f'{window} step {n + 1} at 300')
            rows.append((f'{name}, STEP {n + 1} AT 300 PERCENT: the lowest piece of the ring (no body lies over it), each pixel of the still 3 by 3 on the sheet (no smoothing)', at300))

    if S.LOOK:
        out = Path('/tmp/lvl/pyre_hoop_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows):
            print(title[:150])
            for j, (c, p) in enumerate(pics):
                Image.fromarray(p).save(out / f'row{i}-{j}.png')
                print(f'  row{i}-{j} {p.shape[1]}x{p.shape[0]}: {c}')
        for key, v in table.items():
            print(key, v)
        return
    faults_file = HERE / 'faults' / 'hoop.txt'
    if not faults_file.exists():
        S.die('faults/hoop.txt is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    least = min(g['movedPx'] for g in measures)

    def line(st):
        return '; '.join(f'{S.WINDOWS[w]} {table[(w, st)][0]} to {table[(w, st)][1]} px (the worst step {table[(w, st)][2]}; {table[(w, st)][3]} of {len(STEPS)} steps within {WANTED})' for w in plan)

    head = [S.LINE,
            f'Made by assets-src/fx-pyre/sheet_hoop.py from stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}). THE BUILD is the game\'s painter (src/world/effects/pyre.ts) as it stands. '
            f'HALF STRENGTH and THE TRIAL\'S STRENGTH are the same file with one block more in the working tree alone, NOT BUILT, not committed: after the chords, a round hoop along the seam\'s inner edge '
            f'in colours from the picture\'s own foot colour ({cs["foot"]["hex"]}) to its own seam colour ({cs["seam"]["hex"]}): the six soft lines of the 7:36 AM trial, laid as SIX BANDS SIDE BY SIDE, each of the colour and the strength '
            f'the trial\'s lines add up to where it lies, so that ONE number times every band is that share of the hoop on every pixel (1 the trial\'s, 0.5 half of it); '
            f'and the whole no wider than the piece\'s own white seam at the height laid ({seam_rows} rows of the {cs["reachRows"]} the flame reaches over the seam: seamHalfRows of pieces/front.json; the trial\'s was a quarter wider). '
            f'The page lays the ring into a copy of the list of shapes with the radii of the rules\' own bandAt; the state of the rules is not written; it shows no interface. NO TAKE; no picture touched; no frame added to a pack.',
            f'MEASURED by this script before the sheet was written, on the drawn stills: every still differs from its twin with nothing laid (the least by {least} px); the three states differ pixel for pixel at every step shown, at 100 and at 300 percent. '
            f'THE SEAM\'S INNER EDGE (rays from the ring\'s middle; on each the radius where the least of red, green and blue falls under {bound:g}; a ray a body covers is left out and counted), '
            f'the width that holds 90 in 100 of the rays, the least to the most over ALL NINE steps 16 to 24 ({WANTED} px wanted on each): '
            f'THE BUILD: {line("old")}. HALF STRENGTH: {line("halfn")}. THE TRIAL\'S STRENGTH: {line("fulln")}. '
            f'HOW MUCH HOOP (the sum of what a still differs from the build\'s by, as a share of the trial\'s strength\'s): half strength as shown '
            + ' and '.join(f'{table[(w, "z50 of z100")][0]} to {table[(w, "z50 of z100")][1]} ({S.WINDOWS[w]})' for w in plan)
            + '; WHY THE BANDS ARE SIDE BY SIDE: the six lines laid over each other, each at half its own strength, are still '
            + ' and '.join(f'{table[(w, "halfn of z100")][0]} to {table[(w, "halfn of z100")][1]} ({S.WINDOWS[w]})' for w in plan)
            + ' of it (and at 1, ' + ' and '.join(f'{table[(w, "fulln of z100")][0]} to {table[(w, "fulln of z100")][1]}' for w in plan) + ': the bands are the trial\'s lines).',
            'MEASURED THE SAME WAY AND NOT SHOWN: ' + ' '.join(f'{word.upper() if False else word}: {line(st)}.' for st, word in MORE)
            + ' THE 7:36 AM SHEET SAID 0.95 TO 1.48 px OF THE TRIAL: that was steps 16, 20 and 24 alone, on the older main. All numbers: proof/pyre-hoop-measures.json.']
    sheets = []
    order = list(starts)
    for n, window in enumerate(order):
        mine = rows[starts[window]:starts[order[n + 1]] if n + 1 < len(order) else len(rows)]
        im = S.build_sheet(f'DUSK KNIGHT. PYRE NOVA, THE ROUND SEAM: THE BUILD, HALF STRENGTH AND THE TRIAL\'S STRENGTH. NOTHING BUILT. THE {S.WINDOWS[window].upper()}', head, mine, faults)
        name, size = S.save(im, f'Dusk Knight - Pyre Nova the round seam, the build beside half strength and the trial\'s strength at 100 and 300 percent, {S.WINDOWS[window]} at the closer view - main {S.MAIN}')
        sheets.append({'sheet': name, 'bytes': size})
    (S.OUT / 'pyre-hoop-measures.json').write_text(json.dumps({'sheets': sheets, 'main': S.MAIN, 'bound': bound, 'rayStepPx': R.STEP, 'wantedPx': WANTED,
                                                              'raysBesideACoveredRayLeftOut': BESIDE, 'table': {f'{w} {st}': v for (w, st), v in table.items()}, 'measures': measures}, indent=1) + '\n')
    for key, v in table.items():
        print(key, v)


if __name__ == '__main__':
    main()
