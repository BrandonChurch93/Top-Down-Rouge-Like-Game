#!/usr/bin/env python3
"""
The Lance's band at the fill's own strength: ONE still, before beside after (the lead's ruling of Dec 6, 2026, 12:03 PM MT:
"REACH.band 1 (the fill s own strength), one setting ... Hand it as a child of c4e61a97 with one still of step 13 on the palest
paving at true size, before beside after").

  DK_MAIN=<main in the branch> DK_BEFORE=<sha that made the before stills> DK_AFTER=<sha that made the after stills> \
  [DK_LOOK=1] python3 -u assets-src/fx-greatsword/band_sheet.py

Reads  out/work/band075_w_pale/  (the before: c4e61a97's reach.ts, REACH.band 0.75, on this same tree; and the same ride with no Lance paint)
       out/work/reach_w_pale/ and out/work/build_w_pale/  (the older ride of main fe55e8f6: only to say where the thrust's own light lies)
       out/work/band1_w_pale/  (the after: REACH.band 1), both made by src/world/effects/dev/still.mjs, the computer's window.
Writes ONE page into proof/ (with DK_LOOK=1: into /tmp/band, to be looked at before the faults are written) and band-measures.json.

It PROVES before it writes: the two stills are of one blow, one tick, the knight at one pixel; they are not equal pixel for pixel;
they differ INSIDE the lane alone; the after's band is the stronger on the floor; its half width is read on the still itself.
Every figure on the page is read from the two DRAWN pictures, none from the state.
"""
import json
import math
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import build_sheet as B  # noqa: E402

R, S = B.R, B.S
AGE = 13
WIN, FLOOR = 'wide', 'pale'
CELL = (680, 380)   # the piece of the window shown, at 100 percent


def env(name):
    v = os.environ.get(name, '')
    if not v:
        S.die(f'{name} is not named')
    return v


def load(folder, state):
    p = S.WORK / folder / f'reach-{WIN}-knight_lance-{state}.json'
    if not p.exists():
        S.die(f'{p} is not made')
    return json.loads(p.read_text())


def main():
    main_sha, sha_b, sha_a = env('DK_MAIN'), env('DK_BEFORE'), env('DK_AFTER')
    none = load('band075_w_pale', 'none')
    js = {'before': load('band075_w_pale', 'today'), 'after': load('band1_w_pale', 'today')}
    B.same({'before': js['before'], 'after': js['after'], 'none': none}, 'the band', B.L_AGES)
    # the places, the widths and the steps with no paint: the build's own measuring, read against the same ride with no Lance paint
    m = {k: B.measure_lance(WIN, FLOOR, {'today': j, 'none': none}, {'today': none}) for k, j in js.items()}
    st = {k: R.still(j, AGE) for k, j in js.items()}
    a = {k: R.pic(s) for k, s in st.items()}
    base = R.pic(R.still(none, AGE))
    n_diff = S.differ([('before', a['before']), ('after', a['after'])], 'the band at step 13')
    # where they differ: inside the Lance's paint alone (the lane and its round end)
    d = np.any(a['before'] != a['after'], axis=2)
    paint = np.any(a['after'] != base, axis=2) | np.any(a['before'] != base, axis=2)
    outside = int((d & ~paint).sum())
    if outside:
        S.die(f'{outside} px differ where neither still holds Lance paint: not one setting alone')
    # the band's strength on the BARE floor, read as the build's sheet read it: the lane's middle, where the game before the build
    # (out/work/reach_w_pale, state today) laid no light of the thrust itself. That older ride is of one blow with this one and the
    # knight at one pixel in it (proved here), so its picture says where the thrust's own light lies.
    was, was_none = load('reach_w_pale', 'today'), load('build_w_pale', 'none')
    floor = {'before': {}, 'after': {}}
    read = {}
    for age in B.L_AGES:
        if not B.has(was, age):
            continue
        w0 = R.still(was, age)
        s1 = R.still(js['after'], age)
        if w0['drawn']['knight'] != s1['drawn']['knight'] or w0['tick'] != s1['tick']:
            S.die(f'step {age}: the game before drew the knight at another pixel or tick')
        its = [i for i in R.items(s1, 'knight_lance', False) if i['state'] != 'tell']
        if not its:
            continue
        i = its[0]
        ux, uy = i['p2x'] - i['px'], i['p2y'] - i['py']
        n = math.hypot(ux, uy)
        ux, uy = ux / n, uy / n
        nn = R.pic(R.still(none, age)).astype(float)
        yy, xx = np.mgrid[0:nn.shape[0], 0:nn.shape[1]]
        al = (xx - i['px']) * ux + (yy - i['py']) * uy
        la = np.abs(-(xx - i['px']) * uy + (yy - i['py']) * ux)
        clean = np.abs(R.pic(w0).astype(float) - R.pic(R.still(was_none, age)).astype(float)).max(axis=2) == 0
        core = (al > 0.15 * n) & (al < 0.6 * n) & (la < 0.3 * i['sizePx']) & clean
        if not core.any():
            continue
        read[age] = int(core.sum())
        for k in floor:
            floor[k][age] = round(float(np.median(B.strength(R.pic(R.still(js[k], age)).astype(float), nn)[core])), 4)
    # THE BODIES IN THE LANE: the dark outline of the bodies the band lies over (dark with no Lance paint, changed by the setting,
    # within a body's height of a listed body's ground point), its brightness of 255 with no Lance paint, before and after.
    outline = {}
    for age in (8, AGE):
        s1 = R.still(js['after'], age)
        z = R.pic(R.still(none, age)).astype(float).sum(axis=2) / 3
        pb, pa = (R.pic(R.still(js[k], age)).astype(float) for k in ('before', 'after'))
        near = np.zeros(z.shape, bool)
        for bd in s1['bodies']:
            x, y, r = int(bd['px']), int(bd['py']), bd['rPx']
            near[max(y - int(3 * r), 0):y + int(r / 3), max(x - int(1.25 * r), 0):x + int(1.25 * r)] = True
        k = (z < 45) & near & (np.abs(pa - pb).max(axis=2) > 0)
        outline[age] = {'px': int(k.sum()), 'none': round(float(np.median(z[k])), 1), 'before': round(float(np.median(pb.sum(axis=2)[k] / 3)), 1), 'after': round(float(np.median(pa.sum(axis=2)[k] / 3)), 1)} if k.any() else {'px': 0}
    mb, ma = m['before'][AGE], m['after'][AGE]
    sb, sa = floor['before'][AGE], floor['after'][AGE]
    if not sa > sb:
        S.die(f'the after is not the stronger on the floor ({sb} before, {sa} after)')
    # the bound: no stronger than the Greatsword's fill (REACH.alpha, read from the code by name, never typed here)
    src = (S.ROOT / 'src/world/effects/reach.ts').read_text()
    import re
    alpha = float(re.search(r'^\s*alpha:\s*([0-9.]+),', src, re.M).group(1))
    band = float(re.search(r'^\s*band:\s*([0-9.]+),', src, re.M).group(1))
    most = max(floor['after'].values())
    if most > alpha + 0.01:
        S.die(f'the band reads {most} on the floor at its strongest, over the fill\'s {alpha}')
    i = R.items(st['after'], 'knight_lance', False)[0]
    cx, cy = (i['px'] + i['p2x']) / 2 + 40, (i['py'] + i['p2y']) / 2 - 20
    cells = {k: R.cut(a[k], cx, cy, *CELL) for k in ('before', 'after')}
    if not np.any(cells['before'] != cells['after']):
        S.die('the two pieces shown are equal pixel for pixel')
    steps = {k: {str(g): v for g, v in floor[k].items()} for k in floor}
    out = {
        'made_from': {'main': main_sha, 'before': sha_b, 'after': sha_a, 'window': f'{WIN} {a["after"].shape[1]}x{a["after"].shape[0]}', 'level': js['after']['level'], 'seed': js['after']['seed'],
                      'before_still': st['before']['file'], 'before_sha256': st['before']['sha256'], 'after_still': st['after']['file'], 'after_sha256': st['after']['sha256']},
        'step': AGE, 'tick': st['after']['tick'],
        'px_that_differ': n_diff, 'px_that_differ_outside_the_paint': outside,
        'strength_on_the_floor_median': {'before': sb, 'after': sa, 'floor_px_read': read[AGE]},
        'strength_by_step': steps,
        'the_strongest_after': most, 'REACH.alpha': alpha, 'REACH.band': band,
        'half_width_px': {'before': mb['half_width_px'], 'after': ma['half_width_px'], 'wanted': ma['half_width_wanted_px']},
        'half_width_offset_L': {'before': mb['half_width_offset_L'], 'after': ma['half_width_offset_L']},
        'along_the_lane_L': {'before': mb['along_the_lane_L'], 'after': ma['along_the_lane_L'], 'the_lane': ma['the_lane_along_L']},
        'band_middle_in_the_world_L': {'before': mb['band_middle_in_the_world_L'], 'after': ma['band_middle_in_the_world_L']},
        'paint_after_the_last_kept_step_px': {'20': m['after'][20]['build_differs_from_none_px'], '22': m['after'][22]['build_differs_from_none_px']},
        'paint_in_the_tell_px': m['after'][3]['band_px'],
        'the_side_after': ma.get('the_side'),
        'the_dark_outline_of_the_bodies_under_the_band_brightness_of_255': {str(g): v for g, v in outline.items()},
    }
    look = os.environ.get('DK_LOOK', '') == '1'
    faults = HERE / 'faults' / 'band.txt'
    if not look and not faults.exists():
        S.die('faults/band.txt is not written: look at the page first (DK_LOOK=1)')
    f_title, f_b, f_t = S.label_font(22, True), S.label_font(15, True), S.label_font(14)
    pad, gap = 24, 16
    W = pad * 2 + CELL[0] * 2 + gap
    scratch = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    head = [
        f'ONE SETTING, REACH.band 0.75 to 1 (the lead\'s ruling of Dec 6, 2026, 12:03 PM MT). Main {main_sha} in the branch; the dev page of agent/world-effects-band, no interface; '
        f'the computer\'s window {a["after"].shape[1]}x{a["after"].shape[0]}, the palest paving (level {js["after"]["level"]}), seed {js["after"]["seed"]}, the level\'s view at its start; '
        f'step {AGE} of the blow (tick {st["after"]["tick"]}): the thrust\'s last live step. Both pieces at 100 percent, one blow, one tick, the knight at one pixel.',
        f'MEASURED on the two stills: {n_diff} px differ, {outside} of them outside the Lance\'s paint. The band on the bare floor (median of {read[AGE]} px of the lane\'s middle where the thrust\'s own light does not lie, read against the same ride with no Lance paint): '
        f'{sb} before, {sa} after (the fill\'s strength in the code: {alpha}; the band\'s strongest step after: {most}). Half width {ma["half_width_px"]} px after, {mb["half_width_px"]} px before, '
        f'{ma["half_width_wanted_px"]} px wanted: offset {ma["half_width_offset_L"]} L after, {mb["half_width_offset_L"]} L before (0 wanted). Along the lane {ma["along_the_lane_L"]} L of {ma["the_lane_along_L"]} L. '
        f'After the last kept step: {m["after"][20]["build_differs_from_none_px"]} px of paint at step 20, {m["after"][22]["build_differs_from_none_px"]} at step 22; in the tell: {m["after"][3]["band_px"]} px.',
        'THE BODIES IN THE LANE (the band lies OVER them): their dark outline under the band, median brightness of 255, with no Lance paint, before, after: '
        + '; '.join(f'step {g}: {v["none"]}, {v["before"]}, {v["after"]} ({v["px"]} px)' for g, v in outline.items() if v['px']) + '.',
        'By step, the band on the bare floor, before then after: ' + '; '.join(f'step {g}: {steps["before"][str(g)]} then {steps["after"][str(g)]}' for g in B.L_AGES if str(g) in steps['after']) + '.',
    ]
    foot = ['FAULTS (mine, after looking at this page):'] + (faults.read_text().strip().split('\n') if faults.exists() else ['(not written yet: this is the page to look at)']) + ['', S.LINE]
    hl = [ln for t in head for ln in S.wrap(scratch, t, f_t, W - pad * 2) + ['']]
    fl = [ln for t in foot for ln in (S.wrap(scratch, t, f_t, W - pad * 2) if t else [''])]
    H = pad + 34 + len(hl) * 19 + 26 + CELL[1] + 16 + len(fl) * 19 + pad
    im = Image.new('RGB', (W, H), S.BG)
    dr = ImageDraw.Draw(im)
    y = pad
    dr.text((pad, y), 'The Lance\'s band at the fill\'s own strength: before beside after', font=f_title, fill=S.INK)
    y += 34
    for ln in hl:
        dr.text((pad, y), ln, font=f_t, fill=S.INK)
        y += 19
    for n, (k, cap) in enumerate((('before', f'BEFORE: band 0.75 of the fill ({sha_b}), {sb} on the floor'), ('after', f'AFTER: band 1, the fill\'s own strength ({sha_a}), {sa} on the floor'))):
        x = pad + n * (CELL[0] + gap)
        dr.text((x, y), cap, font=f_b, fill=S.INK)
        im.paste(Image.fromarray(cells[k]), (x, y + 26))
    y += 26 + CELL[1] + 16
    for ln in fl:
        dr.text((pad, y), ln, font=f_t, fill=S.INK)
        y += 19
    stem = f'Dusk Knight - The Lance\'s band at the fill\'s own strength, step 13, before beside after, palest paving, computer - main {main_sha}'
    if look:
        p = Path('/tmp/band') / 'look.png'
        im.save(p)
        Path('/tmp/band/band-measures.json').write_text(json.dumps(out, indent=1) + '\n')
        print(p, json.dumps(out)[:1800])
        return
    name, size = S.save(im, stem)
    out['page'] = {'file': name, 'bytes': size}
    (S.OUT / 'band-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps(out['strength_on_the_floor_median']), name, size)


if __name__ == '__main__':
    main()
