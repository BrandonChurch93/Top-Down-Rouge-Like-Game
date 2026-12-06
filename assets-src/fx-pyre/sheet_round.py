#!/usr/bin/env python3
"""THE PYRE NOVA'S RING, THE THIRD SHEET'S FAULT 2 CURED BY CODE, NO TAKE (the lead's ruling of Dec 6, 2026):
"the white seam's inner edge is a many-sided line on steps 16 to 24". A TRIAL, NOT BUILT, BESIDE THE BUILD:
soft round lines laid by code along the seam's inner edge, in the picture's own two colours
(assets-src/fx-trail/pieces/front-seam.json, read from the picture by assets-src/fx-trail/seam_read.py), so
that the edge is a circle and not the sides of the chords.

  DK_MAIN=<main's first eight> python3 -u assets-src/fx-pyre/sheet_round.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/pyre_round_look (to be looked at before the faults are written)

The stills are the dev page's (src/world/effects/dev/still.mjs --keys, words `pyre1g<step>b`: the GAME'S
painter), on the computer and the upright phone at the closer view, each against a twin of the same ride,
tick and PACK with nothing laid:
  out/work/pyrer_<w|p>_old    the build (the third sheet's: the ends feathered, four heights)
  out/work/pyrer_<w|p>_new    the trial: the same with the round lines along the seam
  out/work/pyrer_<w|p>_bare   the twin

THE SCRIPT PROVES BEFORE IT WRITES: every still differs from its twin; the build and the trial differ at every
step shown; and what a caption says of the seam's edge is measured on the DRAWN still, never read from the
state. THE SEAM'S INNER EDGE: the still is read along rays from the ring's own middle (where the page laid it,
seen from the knight), one ray a pixel of the seam's ring; on each ray, going inward from the whitest, the
radius where the least of red, green and blue falls under HALF WAY between the seam's own colour and the
foot's own colour (front-seam.json; no number of this script). Round a true circle that radius is one number;
round a many-sided line it goes in and out.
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

HERE = Path(__file__).resolve().parent
STEP = 0.25  # PICK of this script: the rays are read every quarter of a pixel


def bilinear(w, x, y):
    h, wd = w.shape
    x0 = np.clip(np.floor(x).astype(np.int32), 0, wd - 2)
    y0 = np.clip(np.floor(y).astype(np.int32), 0, h - 2)
    fx, fy = x - x0, y - y0
    return w[y0, x0] * (1 - fx) * (1 - fy) + w[y0, x0 + 1] * fx * (1 - fy) + w[y0 + 1, x0] * (1 - fx) * fy + w[y0 + 1, x0 + 1] * fx * fy


def seam_edge(a, mid, got, bound):
    """The radius of the seam's inner edge on every ray of the still (nan where the seam is not read)."""
    w = a.min(axis=2).astype(np.float64)
    ring = got['seamPx'] + 0.5
    n = int(np.ceil(2 * np.pi * ring))
    th = (np.arange(n) + 0.5) * 2 * np.pi / n
    rs = np.arange(ring + 2, ring - 0.5 * (got['ruleOuterPx'] - got['ruleInnerPx']) - 12, -STEP)
    x = mid[0] - 0.5 + np.outer(rs, np.cos(th))
    y = mid[1] - 0.5 + np.outer(rs, np.sin(th))
    h, wd = w.shape
    ok = ((x >= 1) & (x < wd - 2) & (y >= 1) & (y < h - 2)).all(axis=0)
    p = bilinear(w, x, y)
    near = int(round(5 / STEP))
    out = np.full(n, np.nan)
    for c in np.nonzero(ok)[0]:
        col = p[:, c]
        k = int(np.argmax(col[:near]))
        if col[k] < bound:
            continue
        below = np.nonzero(col[k:] < bound)[0]
        if not len(below):
            continue
        j = k + int(below[0])
        out[c] = rs[j - 1] - STEP * (col[j - 1] - bound) / (col[j - 1] - col[j])
    v = out[~np.isnan(out)]
    if len(v) < 0.9 * ok.sum():
        S.die(f'the seam is read on {len(v)} of {int(ok.sum())} rays alone: {got["what"]}')
    return {'edgeRays': int(ok.sum()), 'edgeRead': int(len(v)), 'edgeMeanPx': round(float(v.mean()), 2),
            'edgeSpreadPx': round(float(np.percentile(v, 95) - np.percentile(v, 5)), 2), 'edgeRmsPx': round(float(v.std()), 2)}


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    span = round(S.setting('w_pyre_hit_s') * S.setting('sim_step_hz'))
    band_l = S.setting('w_pyre_ring_band_L')
    radii = S.setting('w_pyre_radius_L')
    src = (S.ROOT / 'src/world/effects/pyre.ts').read_text()
    seam_pick = float(re.search(r'\n  seam: ([0-9.]+),', src).group(1))
    cs = json.loads((S.ROOT / 'assets-src/fx-trail/pieces/front-seam.json').read_text())
    bound = (min(cs['seam']['rgb']) + min(cs['foot']['rgb'])) / 2
    measures, rows, proofs, starts = [], [], [], {}

    def pic(stills, bare, what, half_w, half_h=None, says='', up=0, big=1, keep=True, edge=True):
        got, a, mid = B.measure(stills, bare, what, 0, seam_pick)
        if keep:
            measures.append(got)
        cap = f'{says} The paint begins at {got["paintFromPx"]} px (the rule\'s band {got["ruleInnerPx"]} to {got["ruleOuterPx"]}).'
        if edge:
            # the edge is measured on the steps of the fault alone: on the first steps the seam is still coming in and is not yet white
            got.update(seam_edge(a, mid, got, bound))
            cap = (f'{says} The seam\'s inner edge, read on {got["edgeRead"]} of {got["edgeRays"]} rays: its radius lies within {got["edgeSpreadPx"]} px for 90 in 100 of them '
                   f'(rms {got["edgeRmsPx"]} px; mean {got["edgeMeanPx"]} px). The paint begins at {got["paintFromPx"]} px (the rule\'s band {got["ruleInnerPx"]} to {got["ruleOuterPx"]}).')
        c = B.crop(a, mid, half_w, half_h, up)
        if big > 1:
            c = np.asarray(Image.fromarray(c).resize((c.shape[1] * big, c.shape[0] * big), Image.NEAREST))
        return (cap.strip(), c), got

    plan = {
        'wide': ([(15, 250), (19, 300), (23, 340)], [(4, 130), (7, 160), (11, 230)], [(30, 400), (35, 400)]),
        'phoneUpright': ([(15, 300), (19, 350), (23, 400)], [(4, 150), (7, 190), (11, 270)], [(30, 470), (35, 470)]),
    }
    for window, (three, grow, late) in plan.items():
        sh = S.SHORT[window]
        starts[window] = len(rows)
        bare = B.Stills(window, f'pyrer_{sh}_bare', True)
        old, new = B.Stills(window, f'pyrer_{sh}_old'), B.Stills(window, f'pyrer_{sh}_new')
        s0 = new.by[(f'pyre1g{three[0][0]}b', 0)]
        k = s0['rider']['pxPerL']
        name = f'{S.WINDOWS[window].upper()} {s0["width"]}x{s0["height"]}'
        said = (f'{name}, the closer view (the start value 0.75 of field_zoom_start_choices), {k:.1f} px a L STATED by the page; 100 percent, the ring\'s middle in the middle of each piece; '
                f'rank 1 (last radius {radii[0]} L, band {band_l} L); {new.ride}, tick {s0["tick"]}')
        for n, half in three:
            (po, o), (pn, e) = (pic(old, bare, f'pyre1g{n}b', half, says=f'THE BUILD, step {n + 1} of {span}.'),
                                pic(new, bare, f'pyre1g{n}b', half, says=f'THE TRIAL, NOT BUILT: round lines along the seam, step {n + 1}.'))
            S.differ([po, pn], f'{window} step {n + 1}')
            if not e['edgeSpreadPx'] < o['edgeSpreadPx']:
                S.die(f'{window} step {n + 1}: the trial\'s edge is no rounder than the build\'s: {o["edgeSpreadPx"]} then {e["edgeSpreadPx"]}')
            proofs.append((window, n + 1, o['edgeSpreadPx'], e['edgeSpreadPx'], o['edgeRmsPx'], e['edgeRmsPx'], o['paintFromPx'], e['paintFromPx'], e['ruleInnerPx'], o['seamShareOfBand'], e['seamShareOfBand']))
            rows.append((f'STEP {n + 1} OF {span}: the build, and the trial with the round lines along the seam. {said if n == three[0][0] else name}', [po, pn]))
            r_px = (e['ruleInnerPx'] + e['ruleOuterPx']) / 2
            close = [pic(old, bare, f'pyre1g{n}b', 150, 60, says=f'THE BUILD, step {n + 1}, the ring\'s top at 3 times its size.', up=int(r_px), big=3, keep=False)[0],
                     pic(new, bare, f'pyre1g{n}b', 150, 60, says=f'THE TRIAL, step {n + 1}, the same piece.', up=int(r_px), big=3, keep=False)[0]]
            S.differ(close, f'{window} step {n + 1} close')
            rows.append((f'{name}, STEP {n + 1}: THE SEAM\'S INNER EDGE, the ring\'s top, each pixel of the still 3 by 3 on the sheet (no smoothing)', close))
        a = [pic(new, bare, f'pyre1g{n}b', half, says=f'Step {n + 1}.', edge=False)[0] for n, half in grow]
        S.differ(a, window)
        rows.append((f'{name}: THE TRIAL, THE GROWTH (the steps before the fault\'s)', a))
        b = [pic(new, bare, f'pyre1g{n}b', half, half // 2 + 40, says=f'Step {n + 1}: the upper half.', up=half // 2 - 40, edge=False)[0] for n, half in late]
        S.differ(b, window)
        rows.append((f'{name}: THE TRIAL, THE LAST THIRD', b))

    if S.LOOK:
        out = Path('/tmp/lvl/pyre_round_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows):
            print(title[:150])
            for j, (c, p) in enumerate(pics):
                Image.fromarray(p).save(out / f'row{i}-{j}.png')
                print(f'  row{i}-{j} {p.shape[1]}x{p.shape[0]}: {c}')
        return
    faults_file = HERE / 'faults' / 'round.txt'
    if not faults_file.exists():
        S.die('faults/round.txt is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    least = min(g['movedPx'] for g in measures)
    head = [S.LINE,
            f'Made by assets-src/fx-pyre/sheet_round.py from stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}). THE BUILD is the game\'s painter (src/world/effects/pyre.ts) as it stands; THE TRIAL is the same file with one block more, '
            f'in the working tree alone, NOT BUILT, not committed. The page lays the ring into a copy of the list of shapes with the radii of the rules\' own bandAt; the state of the rules is not written. The page rides land 1\'s own ground with the knight in the saddle '
            f'(the page\'s own rider, not a stored ride); it shows no interface. NO TAKE.',
            f'THE FAULT (the third sheet\'s fault 2; the lead: cured by code, no take): on steps 16 to 24 the white seam\'s inner edge is straight from joint to joint, a many-sided line. THE TRIAL: after the chords, six soft rings are laid by code along the seam, '
            f'each from a hair outside the seam to a little inside it, the widest first and faintest, the narrowest last and strongest, in colours stepped from the picture\'s own foot colour ({cs["foot"]["hex"]}, row {cs["foot"]["row"]} of pieces/front.png) to its own '
            f'seam colour ({cs["seam"]["hex"]}, row {cs["seam"]["row"]}), both read from the picture by assets-src/fx-trail/seam_read.py. No picture is touched; no frame is added to a pack.',
            f'MEASURED by this script before the sheet was written, on the drawn stills: every still shown differs from its twin with nothing laid (the least by {least} px); the build and the trial differ pixel for pixel at every step shown. '
            f'THE SEAM\'S INNER EDGE (rays from the ring\'s middle; on each the radius where the least of red, green and blue falls under {bound:g}, half way between the seam\'s and the foot\'s own colours): the width that holds 90 in 100 of the rays\' radii, '
            f'the build then the trial (0 is a true circle): '
            + '; '.join(f'{S.WINDOWS[p[0]]} step {p[1]}: {p[2]} then {p[3]} px (rms {p[4]} then {p[5]})' for p in proofs)
            + f'. WHAT THE TRIAL MAY NOT DO, and does not: the paint begins, the build then the trial, at '
            + '; '.join(f'{S.WINDOWS[p[0]]} step {p[1]}: {p[6]} then {p[7]} px (the rule\'s band begins at {p[8]})' for p in proofs)
            + f'; the seam\'s place in the band, from its inner edge: {min(p[9] for p in proofs)} to {max(p[9] for p in proofs)} then {min(p[10] for p in proofs)} to {max(p[10] for p in proofs)}. All numbers: proof/pyre-round-measures.json.']
    sheets = []
    order = list(starts)
    for n, window in enumerate(order):
        mine = rows[starts[window]:starts[order[n + 1]] if n + 1 < len(order) else len(rows)]
        im = S.build_sheet(f'DUSK KNIGHT. PYRE NOVA, THE SEAM\'S INNER EDGE MADE ROUND BY CODE: A TRIAL, NOT BUILT, BESIDE THE BUILD. THE {S.WINDOWS[window].upper()}', head, mine, faults)
        name, size = S.save(im, f'Dusk Knight - Pyre Nova the seam\'s inner edge made round by code, a trial beside the build, {S.WINDOWS[window]} at the closer view - main {S.MAIN}')
        sheets.append({'sheet': name, 'bytes': size})
    (S.OUT / 'pyre-round-measures.json').write_text(json.dumps({'sheets': sheets, 'main': S.MAIN, 'bound': bound, 'rayStepPx': STEP, 'measures': measures}, indent=1) + '\n')
    print(f'least moved {least} px')
    for p in proofs:
        print(p)


if __name__ == '__main__':
    main()
