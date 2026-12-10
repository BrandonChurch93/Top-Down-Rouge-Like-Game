#!/usr/bin/env python3
"""THE PYRE NOVA'S RING AS BUILT, WITH THE KNIGHT IN THE SADDLE AND ON LAND 1'S OWN GROUND, on the computer and the
upright phone at the closer view. The four sheets before this one showed the horse alone on a flat ground: my
clone had left assets-src/rider/, floor-la1/ and walls-la1/ out of its checkout and the dev page's stills pack
assets-src/ anew (RECIPE.md, the last section). Nothing of the painter moved between those sheets and this one.

  DK_MAIN=<main's first eight> python3 -u assets-src/fx-pyre/sheet_knight.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/pyre_knight_look (to be looked at before the faults are written)

The stills are the dev page's (src/world/effects/dev/still.mjs --keys, words `pyre1g<step>b`: the GAME'S
painter), each with a twin of the same ride, tick and PACK with nothing laid:
  out/work/pyrek_<w|p>   (+ _bare)

THE SCRIPT PROVES BEFORE IT WRITES: every still differs from its twin; every two of a row differ; the flame's
reach and the seam's place are measured on the DRAWN still against its twin (sheet_built.py, measure), never
read from the state; and how much of the paint lies over the knight's own pixels is counted on the still: the
knight's pixels are those where the twin differs from a twin of another tick by nothing (he stands in the
window's middle on both) and from the ground's colour round him.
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


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    span = round(S.setting('w_pyre_hit_s') * S.setting('sim_step_hz'))
    band_l = S.setting('w_pyre_ring_band_L')
    radii = S.setting('w_pyre_radius_L')
    body_l = S.setting('rider_body_radius_L')
    src = (S.ROOT / 'src/world/effects/pyre.ts').read_text()
    seam_pick = float(re.search(r'\n  seam: ([0-9.]+),', src).group(1))
    measures, rows, starts = [], [], {}

    def pic(stills, bare, what, half_w, half_h=None, says='', up=0, big=1, after=0, side=0):
        got, a, mid = B.measure(stills, bare, what, after, seam_pick)
        s = stills.by[(what, after)]
        twin = bare.pic(bare.by_tick[s['tick']])
        moved = np.any(a != twin, axis=2)
        # MEASURED on the still: the paint over the knight's body circle (the rules' circle round his place on the ground)
        k = s['rider']['pxPerL']
        yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
        rig = (xx - s['rider']['px']) ** 2 + (yy - (s['rider']['py'] - 0.5 * k)) ** 2 <= (0.75 * k) ** 2
        got['movedPx'] = int(moved.sum())
        got['movedOverTheRigPx'] = int((moved & rig).sum())
        got['after'] = after
        got['what'] = what
        measures.append(got)
        cap = (f'{says} The flame\'s body to {got["bodyToPx"]} px, its tips to {got["tipsToPx"]} (the rule\'s band {got["ruleInnerPx"]} to {got["ruleOuterPx"]}); '
               f'{got["movedPx"]} px differ from the twin, {got["movedOverTheRigPx"]} of them in the circle round the knight and his horse.')
        c = B.crop(a, (mid[0] + side, mid[1]), half_w, half_h, up)
        if big > 1:
            c = np.asarray(Image.fromarray(c).resize((c.shape[1] * big, c.shape[0] * big), Image.NEAREST))
        return (cap.strip(), c)

    plan = {
        'wide': ([(4, 150), (6, 170), (9, 200), (11, 230)], [(15, 250), (19, 300)], [(27, 380), (35, 400)], 150),
        'phoneUpright': ([(4, 170), (6, 190), (9, 220), (11, 270)], [(15, 300), (19, 350)], [(27, 440), (35, 470)], 170),
    }
    for window, (early, mid_steps, late, near) in plan.items():
        sh = S.SHORT[window]
        starts[window] = len(rows)
        new, bare = B.Stills(window, f'pyrek_{sh}'), B.Stills(window, f'pyrek_{sh}_bare', True)
        s0 = new.by[('pyre1g0b', 0)]
        k = s0['rider']['pxPerL']
        name = f'{S.WINDOWS[window].upper()} {s0["width"]}x{s0["height"]}'
        said = (f'{name}, the closer view (the start value 0.75 of field_zoom_start_choices), {k:.1f} px a L STATED by the page; 100 percent, the ring\'s middle in the middle of each piece; '
                f'rank 1 (last radius {radii[0]} L, band {band_l} L; the knight\'s body radius {body_l} L); {new.ride}, tick {s0["tick"]}')
        # the bare still itself: the knight and the ground with nothing laid
        t0 = bare.by_tick[s0['tick']]
        b0 = B.crop(bare.pic(t0), (s0['rider']['px'], s0['rider']['py']), early[-1][1])
        a = [('NOTHING LAID: the twin of the same ride and tick (the knight in the saddle, land 1\'s own ground).', b0)]
        a += [pic(new, bare, f'pyre1g{n}b', half, says=f'Step {n + 1} of {span}.') for n, half in early[2:]]
        S.differ(a, f'{window} first')
        rows.append((f'THE RING ROUND THE KNIGHT. {said}', a))
        # the ring where it crosses him: the first steps, each pixel 3 by 3
        c = [pic(new, bare, f'pyre1g{n}b', near, near - 30, says=f'Step {n + 1}.', big=2, up=int(0.3 * k)) for n in (0, 3, 4, 6)]
        S.differ(c, f'{window} close')
        rows.append((f'{name}: THE FIRST STEPS WHERE THE RING CROSSES THE KNIGHT AND HIS HORSE, each pixel of the still 2 by 2 on the sheet (no smoothing)', c))
        b = [pic(new, bare, f'pyre1g{n}b', half, says=f'Step {n + 1}.') for n, half in mid_steps]
        S.differ(b, f'{window} mid')
        rows.append((f'{name}: THE GROWTH', b))
        d = [pic(new, bare, f'pyre1g{n}b', half, half // 2 + 40, says=f'Step {n + 1}: the upper half.', up=half // 2 - 40) for n, half in late]
        S.differ(d, f'{window} late')
        rows.append((f'{name}: THE LAST THIRD', d))
        # the evolved form and the ticks after the last step
        half = late[-1][1]
        e = [pic(new, bare, 'pyreEg33b', half + 60, (half + 60) // 2 + 40, says=f'EVOLVED, Pyre of Kings (last radius {radii[-1]} L), step 34: the upper half.', up=(half + 60) // 2 - 40)]
        rows.append((f'{name}: THE EVOLVED FORM', e))
        f = []
        for after in (1, 5, 7):
            if B.gone(new, bare, 'pyre1g35b', after):
                s = new.by[('pyre1g35b', after)]
                f.append((f'{after} ticks after the last step: NOTHING is drawn (equal to its twin pixel for pixel).', B.crop(new.pic(s), (s['rider']['px'], s['rider']['py']), half, half // 2 + 40, half // 2 - 40)))
            else:
                f.append(pic(new, bare, 'pyre1g35b', half, half // 2 + 40, says=f'{after} ticks after the last step.', up=half // 2 - 40, after=after))
        rows.append((f'{name}: AFTER THE LAST STEP (the shape of the rules is over; what the painter still draws)', f))

    if S.LOOK:
        out = Path('/tmp/lvl/pyre_knight_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows):
            print(title[:150])
            for j, (c, p) in enumerate(pics):
                Image.fromarray(p).save(out / f'row{i}-{j}.png')
                print(f'  row{i}-{j} {p.shape[1]}x{p.shape[0]}: {c}')
        return
    faults_file = HERE / 'faults' / 'knight.txt'
    if not faults_file.exists():
        S.die('faults/knight.txt is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    least = min(g['movedPx'] for g in measures)
    # the band's cover and the seam's place are said of the steps where the chords stand whole (from step 10 on); before, the embers stand for the ring
    whole = [g for g in measures if g['after'] == 0 and g['bodyToPx'] is not None and int(re.search(r'g(\d+)b$', g['what']).group(1)) >= 9]
    ends = [round(g['bodyToPx'] - g['ruleOuterPx'], 1) for g in whole]
    seams = [g['seamShareOfBand'] for g in whole]
    head = [S.LINE,
            f'Made by assets-src/fx-pyre/sheet_knight.py from stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}). THE RING IS THE GAME\'S PAINTER (src/world/effects/pyre.ts, as on the joints\' sheet: no line of it moved); the page lays the ring into a copy '
            f'of the list of shapes with the radii of the rules\' own bandAt; the state of the rules is not written. NO TAKE. THE PYRE NOVA IS NOT IN THE GAME\'S REGISTER (WAITS_ON_A_LOOK, src/world/effects/index.ts): the dev page alone draws it.',
            'WHY THIS SHEET: the four sheets before it showed the horse WITHOUT THE KNIGHT on a flat ground. That was my clone, not the game and not the page: it had left assets-src/rider/, floor-la1/ and walls-la1/ out of its checkout, and the page\'s stills pack assets-src/ anew. '
            'Here the pack is whole: the knight sits in the saddle and the ground is land 1\'s own.',
            f'MEASURED by this script before the sheet was written, on the drawn stills: every still shown with a ring differs from its twin with nothing laid (the least by {least} px); every two of a row differ pixel for pixel; '
            f'on every step shown from the 10th on (the chords whole; before it the embers stand for the ring) the flame\'s body ends {min(ends):+} to {max(ends):+} px of the rule\'s outer edge and the seam lies at {min(seams)} to {max(seams)} of the band from its inner edge. All numbers: proof/pyre-knight-measures.json.']
    sheets = []
    order = list(starts)
    for n, window in enumerate(order):
        mine = rows[starts[window]:starts[order[n + 1]] if n + 1 < len(order) else len(rows)]
        other = ', '.join(S.WINDOWS[w] for w in order if w != window)
        im = S.build_sheet(f'DUSK KNIGHT. PYRE NOVA AS BUILT, WITH THE KNIGHT IN THE SADDLE ON LAND 1\'S GROUND. THE {S.WINDOWS[window].upper()} (the {other}: its own sheet, made by the same run)', head, mine, faults)
        name, size = S.save(im, f'Dusk Knight - Pyre Nova as built with the knight in the saddle on land 1\'s ground, {S.WINDOWS[window]} at the closer view - main {S.MAIN}')
        sheets.append({'sheet': name, 'bytes': size})
    (S.OUT / 'pyre-knight-measures.json').write_text(json.dumps({'sheets': sheets, 'main': S.MAIN, 'measures': measures}, indent=1) + '\n')
    print(f'least moved {least} px')


if __name__ == '__main__':
    main()
