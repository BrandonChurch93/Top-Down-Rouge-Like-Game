#!/usr/bin/env python3
"""THE PYRE NOVA'S RING, THE SECOND SHEET'S FAULT 3 CURED WITHOUT A TAKE: the picture's two ends feathered
(assets-src/fx-trail/cut_front.py, FEATHER) and the chords of four heights in turn (src/world/effects/pyre.ts,
PYRE.heights), BESIDE THE BUILD OF THE SECOND SHEET (cure (d), 57f1e578) at the same ride, tick and step, on
the computer and the upright phone at the closer view.

  DK_MAIN=<main's first eight> python3 -u assets-src/fx-pyre/sheet_joints.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/pyre_joints_look (to be looked at before the faults are written)

The stills are the dev page's (src/world/effects/dev/still.mjs --keys, words `pyre1g<step>b`: the GAME'S
painter), each with a twin of the same ride, tick and PACK with nothing laid:
  out/work/pyreb_<w|p>_e   (+ _ebare)   this build
  out/work/pyreb_<w|p>_d   (+ _dbare)   the build of the second sheet

THE SCRIPT PROVES BEFORE IT WRITES: every still differs from its twin; the two builds differ at every step
shown; and what a caption says of a joint is measured on the DRAWN still against its twin, never read from
the state: the ring is unrolled round its own middle (where the page laid it, seen from the knight) and the
paint's step from one place along the ring to the next is taken as a mean over the radii of the band that
hits. The flame's own lumps go up at one radius and down at the next and fall out of that mean; a cut end of
a picture is a step of one sign on every radius and stays in it.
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
EDGE = 30  # PICK of this script: a mean step along the ring over this (of 765) counts as a radial edge


def unrolled(a, b, mid, r0, r1):
    """The paint (still less twin, the three colours summed, signed) on the radii r0..r1, one sample a pixel of the outer ring."""
    d = (a.astype(np.int32) - b.astype(np.int32)).sum(axis=2).astype(np.float64)
    n = int(np.ceil(2 * np.pi * r1))
    th = (np.arange(n) + 0.5) * 2 * np.pi / n
    rs = np.arange(int(np.ceil(r0)), int(np.floor(r1)) + 1)
    x = mid[0] + np.outer(rs, np.cos(th))
    y = mid[1] + np.outer(rs, np.sin(th))
    h, w = d.shape
    ok = (x >= 0) & (x < w) & (y >= 0) & (y < h)
    p = np.where(ok, d[np.clip(y.astype(np.int32), 0, h - 1), np.clip(x.astype(np.int32), 0, w - 1)], np.nan)
    return p, ok.all(axis=0)


def joints(a, b, mid, got):
    """The radial edges of the paint on the band that hits: the mean over the band's radii of the step along the ring."""
    p, whole = unrolled(a, b, mid, got['ruleInnerPx'], got['ruleOuterPx'])
    step = np.roll(p, -1, axis=1) - p
    g = np.abs(np.nanmean(step, axis=0))
    g = g[whole & np.roll(whole, -1)]
    return {'strongestEdge': round(float(g.max()), 1), 'edgesOver': int((g > EDGE).sum()), 'edgeMean': round(float(g.mean()), 2), 'samples': int(len(g))}


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    span = round(S.setting('w_pyre_hit_s') * S.setting('sim_step_hz'))
    band_l = S.setting('w_pyre_ring_band_L')
    radii = S.setting('w_pyre_radius_L')
    src = (S.ROOT / 'src/world/effects/pyre.ts').read_text()
    seam_pick = float(re.search(r'\n  seam: ([0-9.]+),', src).group(1))
    heights = re.search(r'\n  heights: \[([0-9., ]+)\],', src).group(1)
    piece = json.loads((S.ROOT / 'assets-src/fx-trail/pieces/front.json').read_text())
    measures, rows, proofs, starts = [], [], [], {}

    def pic(stills, bare, what, half_w, half_h=None, says='', up=0, big=1, side=0):
        got, a, mid = B.measure(stills, bare, what, 0, seam_pick)
        s = stills.by[(what, 0)]
        j = joints(a, bare.pic(bare.by_tick[s['tick']]), mid, got)
        got.update(j)
        measures.append(got)
        cap = (f'{says} Radial edges on the band that hits: the strongest {j["strongestEdge"]} of 765, {j["edgesOver"]} of {j["samples"]} places along the ring over {EDGE}. '
               f'The flame\'s body to {got["bodyToPx"]} px, its tips to {got["tipsToPx"]} (the rule\'s band {got["ruleInnerPx"]} to {got["ruleOuterPx"]}).')
        c = B.crop(a, (mid[0] + side, mid[1]), half_w, half_h, up)
        if big > 1:
            c = np.asarray(Image.fromarray(c).resize((c.shape[1] * big, c.shape[0] * big), Image.NEAREST))
        return (cap.strip(), c)

    plan = {
        'wide': ([(11, 230), (19, 300), (35, 400)], [(4, 120), (5, 130), (6, 140), (7, 150), (9, 190), (15, 250)], [(24, 340), (30, 400)]),
        'phoneUpright': ([(11, 270), (19, 350), (35, 470)], [(4, 140), (6, 170), (9, 220), (15, 300)], [(24, 400), (30, 470)]),
    }
    for window, (three, grow, late) in plan.items():
        sh = S.SHORT[window]
        starts[window] = len(rows)
        new, new_bare = B.Stills(window, f'pyreb_{sh}_e'), B.Stills(window, f'pyreb_{sh}_ebare', True)
        old, old_bare = B.Stills(window, f'pyreb_{sh}_d'), B.Stills(window, f'pyreb_{sh}_dbare', True)
        s0 = new.by[('pyre1g0b', 0)]
        k = s0['rider']['pxPerL']
        name = f'{S.WINDOWS[window].upper()} {s0["width"]}x{s0["height"]}'
        said = (f'{name}, the closer view (the start value 0.75 of field_zoom_start_choices), {k:.1f} px a L STATED by the page; 100 percent, the ring\'s middle in the middle of each piece; '
                f'rank 1 (last radius {radii[0]} L, band {band_l} L); {new.ride}, tick {s0["tick"]}')
        for n, half in three:
            whole = n < 35
            hh, up = (None, 0) if whole else (half // 2 + 40, half // 2 - 40)
            pair = [pic(old, old_bare, f'pyre1g{n}b', half, hh, says=f'THE SECOND SHEET\'S BUILD (57f1e578), step {n + 1} of {span}.', up=up),
                    pic(new, new_bare, f'pyre1g{n}b', half, hh, says=f'THE ENDS FEATHERED, FOUR HEIGHTS, step {n + 1}.', up=up)]
            S.differ(pair, f'{window} step {n + 1}')
            o, e = measures[-2], measures[-1]
            if not (e['bodyToPx'] >= e['ruleOuterPx'] - 1 and e['bodyFromPx'] <= e['ruleInnerPx'] + 1 and e['seamShareOfBand'] < 0.35):
                S.die(f'{window} step {n + 1}: the band is not covered or the seam is not on the inner side: {e}')
            proofs.append((window, n + 1, o['strongestEdge'], e['strongestEdge'], o['edgesOver'], e['edgesOver'], e['samples'], e['seamShareOfBand'], round(e['bodyToPx'] - e['ruleOuterPx'], 1)))
            rows.append((f'STEP {n + 1} OF {span}{"" if whole else " (the upper half)"}: the second sheet\'s build, and the same with the ends feathered and four heights. {said if n == three[0][0] else name}', pair))
            # the same two, a piece of the ring's top three times its size: the joints themselves
            r_px = (e['ruleInnerPx'] + e['ruleOuterPx']) / 2
            close = [pic(old, old_bare, f'pyre1g{n}b', 150, 60, says=f'THE SECOND SHEET\'S BUILD, step {n + 1}, the ring\'s top at 3 times its size.', up=int(r_px), big=3),
                     pic(new, new_bare, f'pyre1g{n}b', 150, 60, says=f'FEATHERED, FOUR HEIGHTS, step {n + 1}, the same piece.', up=int(r_px), big=3)]
            del measures[-2:]
            S.differ(close, f'{window} step {n + 1} close')
            rows.append((f'{name}, STEP {n + 1}: THE JOINTS, the ring\'s top, each pixel of the still 3 by 3 on the sheet (no smoothing)', close))
        a = [pic(new, new_bare, f'pyre1g{n}b', half, says=f'Step {n + 1}.') for n, half in grow]
        S.differ(a, window)
        rows.append((f'{name}: FEATHERED, FOUR HEIGHTS, THE GROWTH', a))
        b = [pic(new, new_bare, f'pyre1g{n}b', half, half // 2 + 40, says=f'Step {n + 1}: the upper half.', up=half // 2 - 40) for n, half in late]
        S.differ(b, window)
        rows.append((f'{name}: FEATHERED, FOUR HEIGHTS, THE LAST THIRD', b))

    if S.LOOK:
        out = Path('/tmp/lvl/pyre_joints_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows):
            print(title[:150])
            for j, (c, p) in enumerate(pics):
                Image.fromarray(p).save(out / f'row{i}-{j}.png')
                print(f'  row{i}-{j} {p.shape[1]}x{p.shape[0]}: {c}')
        return
    faults_file = HERE / 'faults' / 'joints.txt'
    if not faults_file.exists():
        S.die('faults/joints.txt is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    least = min(g['movedPx'] for g in measures)
    head = [S.LINE,
            f'Made by assets-src/fx-pyre/sheet_joints.py from stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}). THE RING IS THE GAME\'S PAINTER (src/world/effects/pyre.ts); the page lays the ring into a copy of the list of shapes '
            f'with the radii of the rules\' own bandAt; the state of the rules is not written. The page shows the flat ground of the dev level and the horse without the knight: a still of the game itself comes on the main of T50. NO TAKE.',
            f'WHAT MOVED since the second sheet (the lead, Dec 6, 2026, 2:27 AM MT: "(d) as shown goes on, fault 3 next with no take"): the cut of the trail\'s kept picture has its two ends feathered over {piece["featherColumns"]} of its {piece["frame"][0]} columns '
            f'(a half cosine of the alpha), and a chord is laid that much longer, so that the halves of two ends meet on the joint; the chords are of four heights in turn round the ring ({heights} of the highest) where they were of two.',
            f'MEASURED by this script before the sheet was written, on the drawn stills: every still shown differs from its twin with nothing laid (the least by {least} px); the two builds differ pixel for pixel at every step shown. '
            f'RADIAL EDGES (the ring unrolled round its middle; the paint\'s step from one place along the ring to the next, as a mean over the radii of the band that hits, of 765; a place counts over {EDGE}), the second sheet\'s build then this one: '
            + '; '.join(f'{S.WINDOWS[p[0]]} step {p[1]}: strongest {p[2]} then {p[3]}, places over {EDGE}: {p[4]} then {p[5]} of {p[6]}' for p in proofs)
            + f'. On every one of those stills of this build the seam is on the inner side of the band (its share of the band from the inner edge: {min(p[7] for p in proofs)} to {max(p[7] for p in proofs)}) and the flame\'s body reaches the band\'s outer edge '
            f'(it ends {min(p[8] for p in proofs):+} to {max(p[8] for p in proofs):+} px of it). All numbers: proof/pyre-joints-measures.json.']
    sheets = []
    order = list(starts)
    for n, window in enumerate(order):
        mine = rows[starts[window]:starts[order[n + 1]] if n + 1 < len(order) else len(rows)]
        other = ', '.join(S.WINDOWS[w] for w in order if w != window)
        im = S.build_sheet(f'DUSK KNIGHT. PYRE NOVA, THE JOINTS OF THE RING: THE ENDS FEATHERED AND FOUR HEIGHTS, BESIDE THE SECOND SHEET\'S BUILD. THE {S.WINDOWS[window].upper()} (the {other}: its own sheet, made by the same run)', head, mine, faults)
        name, size = S.save(im, f'Dusk Knight - Pyre Nova the joints of the ring, the ends feathered and four heights beside the build of cure d, {S.WINDOWS[window]} at the closer view - main {S.MAIN}')
        sheets.append({'sheet': name, 'bytes': size})
    (S.OUT / 'pyre-joints-measures.json').write_text(json.dumps({'sheets': sheets, 'main': S.MAIN, 'edge': EDGE, 'measures': measures}, indent=1) + '\n')
    print(f'least moved {least} px')
    for p in proofs:
        print(p)


if __name__ == '__main__':
    main()
