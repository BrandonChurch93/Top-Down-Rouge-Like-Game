#!/usr/bin/env python3
"""THE TWO PAGES OF THE FILL AT 0.5 (the lead's ruling of Dec 6, 2026, 2:14 PM MT, for T54).

  1. THE LANCE'S BAND, BEFORE BESIDE AFTER, on the palest paving and the darkest floor, the computer: the band at the
     fill's strength of before (0.32) beside the band as built (0.5), each beside the same step with no band; the last
     live step and four steps on (held, fading). The script found the band BEFORE outside the rules' lane at the two
     corners of its far end; as built it is not (it dies on a pixel).
  2. THE GREATSWORD'S TWO SIDES NEAR HIM, the palest paving, the computer: the fill at 0.5 as on the sheet of 2:00 PM
     (the softening by an angle alone, 0.06), a TRIAL not built (that softening alone, widened to 0.3), the FIRST BUILD
     (3069cc25: the layers' points set forward, REACH.softNear, and the angle unmoved) and AS BUILT (both: softRad
     widened and softNear): near him at 300 percent, and the whole wedge at 100 percent at the first live step and four
     steps on.

Every figure is read on the DRAWN stills (never from the state): the script dies if two stills set side by side are
equal pixel for pixel, if they are not of the same blow, tick and knight's pixel, if the band after does not read the
stronger, if a band reads stronger than the fill's own strength, or if paint is seen outside the rules' lane or wedge.

  DK_MAIN=<main> DK_SHA=<the tree's sha> [DK_LOOK=1] python3 assets-src/fx-greatsword/t54_sheet.py
  (DK_LOOK=1: the pages go to /tmp/gs/pages to be looked at; the faults are written after, into faults/t54-band.txt and
  faults/t54-near.txt.)  The stills: RECIPE.md, "The fill at 0.5".
"""
import json
import math
import os
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import build_sheet as B  # noqa: E402
R, S = B.R, B.S

OVER = 2   # a pixel holds paint where a channel differs from the picture without it by over this, of 255
BAND_AGES = ((13, 'the last live step'), (17, 'four steps on: held, fading'))
FLOORS = (('pale', 'THE PALEST PAVING', '1.5'), ('dark', 'THE DARKEST FLOOR', '1.1'))
GS_AGES = ((1, 'the first live step'), (5, 'four steps on'))
# the four ways of the second page: (key, the folder of its stills, the name of its json)
GS = (('before', 'gs_pale_w', 'reach-wide-greatsword-ground-stronger-0.5.json'),
      ('trial', 'gs_soft_0.3', 'reach-wide-greatsword-ground-stronger-0.5.json'),
      ('first', 'gs_built_w', 'reach-wide-greatsword-ground.json'),
      ('built', 'gs_built2_w', 'reach-wide-greatsword-ground.json'))
# the same blow with the cut's own pictures and no fill (the state `today`): what a fill is read against
GS_BARE = ('gs_pale_w', 'reach-wide-greatsword-today.json')
WALKS = (30, 60, 100, 150)


def lum(a):
    return a @ R.LUM


def med(v, n=2):
    return round(float(np.median(v)), n) if v.size else None


def read(folder, name):
    p = S.WORK / folder / name
    if not p.exists():
        S.die(f'{p} is not made')
    return json.loads(p.read_text())


def same(js, where, ages):
    first = next(iter(js.values()))
    for k, j in js.items():
        if j['began']['tick'] != first['began']['tick']:
            S.die(f'{where}: {k} found another blow')
        for age in ages:
            a, b = R.still(j, age), R.still(first, age)
            if a['tick'] != b['tick'] or a['drawn']['knight'] != b['drawn']['knight'] or a['stood'] != 0:
                S.die(f'{where} step {age}: {k} is not of the same tick and knight\'s pixel')


# ------------------------------------------------------------------------------------------------ the Lance's band
def band_measure(floor, js):
    out = {}
    for age, _ in BAND_AGES:
        st = {k: R.still(j, age) for k, j in js.items()}
        a = {k: R.pic(s).astype(float) for k, s in st.items()}
        it = R.items(st['after'], 'knight_lance')[0]
        L = st['after']['drawn']['pxPerL']
        yy, xx = np.mgrid[0:a['bare'].shape[0], 0:a['bare'].shape[1]]
        ax, ay, bx, by = it['px'], it['py'], it['p2x'], it['p2y']
        ln = math.hypot(bx - ax, by - ay)
        ux, uy = (bx - ax) / ln, (by - ay) / ln
        along = (xx - ax) * ux + (yy - ay) * uy
        off = np.abs((xx - ax) * uy - (yy - ay) * ux)
        near = np.hypot(xx - np.clip(along, 0, ln)[...] * ux - ax, yy - np.clip(along, 0, ln) * uy - ay)
        inside = near <= it['sizePx'] + 1.0
        m = {'tick': st['after']['tick'], 'px_per_L': round(L, 2), 'the_lane_long_px': round(ln, 1), 'the_lane_half_wide_px': round(it['sizePx'], 1),
             'the_item': {k: it.get(k) for k in ('state', 'endAt', 'keptUntil') if it.get(k) is not None}}
        for k in ('before', 'after'):
            seen = np.abs(a[k] - a['bare']).max(axis=2) > OVER
            if seen.sum() < 200:
                S.die(f'band {floor} step {age}: the band {k} is seen on {int(seen.sum())} px alone')
            # the band at its whole strength on the floor: along the lane's middle half, beside its middle line (clear of the thrust's own streak, which
            # lies on that line over the band) and inside the narrowest layer, where the band is seen
            soft = float(re.search(r'^\s*bandSoft:\s*([0-9.]+),', (S.ROOT / 'src/world/effects/reach.ts').read_text(), re.M).group(1))
            core = seen & inside & (off > 0.5 * (1 - soft) * it['sizePx']) & (off < 0.9 * (1 - soft) * it['sizePx']) & (along > 0.25 * ln) & (along < 0.75 * ln)
            if core.sum() < 100:
                S.die(f'band {floor} step {age}: {int(core.sum())} px of the band\'s middle read ({k}): too few')
            # across the band at the lane's middle: how wide it is seen (the lane's own width wanted or less)
            mid = seen & (along > 0.4 * ln) & (along < 0.6 * ln)
            m[k] = {'band_seen_px': int(seen.sum()), 'band_seen_outside_the_rules_lane_px': int((seen & ~inside).sum()),
                    'middle_read_px': int(core.sum()),
                    'strength_read': med(B.strength(a[k], a['bare'])[core], 3),
                    'rise_rgb': [med((a[k] - a['bare'])[..., c][core]) for c in range(3)],
                    'rise_of_brightness': med((lum(a[k]) - lum(a['bare']))[core]),
                    'floor_without_band_brightness': med(lum(a['bare'])[core]),
                    'half_width_seen_px': round(float(np.percentile(off[mid], 99.5)), 1) if mid.sum() else None}
        m['px_that_differ'] = {'after_from_before': int(np.any(a['after'] != a['before'], axis=2).sum()), 'after_from_no_band': int(np.any(a['after'] != a['bare'], axis=2).sum()),
                               'before_from_no_band': int(np.any(a['before'] != a['bare'], axis=2).sum())}
        if not m['after']['strength_read'] > m['before']['strength_read']:
            S.die(f'band {floor} step {age}: after does not read the stronger ({m["after"]["strength_read"]} against {m["before"]["strength_read"]})')
        out[age] = m
    return out


def band_page(main_sha, sha, alpha, look, pages_dir):
    faults_file = HERE / 'faults' / 't54-band.txt'
    if not look and not faults_file.exists():
        S.die('faults/t54-band.txt is not written: look at the page first (DK_LOOK=1)')
    faults = faults_file.read_text().strip().split('\n') if faults_file.exists() else ['(not written yet: this is the page to look at)']
    grid, M, stills = [], {}, {}
    cell = (430, 210)
    for floor, says, level in FLOORS:
        js = {'bare': read(f'lb_w_{floor}_bare', 'reach-wide-knight_lance-today.json'), 'before': read(f'lb_w_{floor}_before', 'reach-wide-knight_lance-ground.json'),
              'after': read(f'lb_w_{floor}_after', 'reach-wide-knight_lance-ground.json')}
        if any(j['level'] != level for j in js.values()):
            S.die(f'band {floor}: not of level {level}')
        same(js, f'band {floor}', [a for a, _ in BAND_AGES])
        m = band_measure(floor, js)
        M[floor] = m
        stills[floor] = {k: {str(a): {'file': R.still(j, a)['file'], 'sha256': R.still(j, a)['sha256']} for a, _ in BAND_AGES} for k, j in js.items()}
        for age, note in BAND_AGES:
            st = R.still(js['after'], age)
            it = R.items(st, 'knight_lance')[0]
            cx, cy = (it['px'] + it['p2x']) / 2, (it['py'] + it['p2y']) / 2
            tiles = [R.cut(R.pic(R.still(js[k], age)), cx, cy, *cell) for k in ('bare', 'before', 'after')]
            S.differ(list(zip(('bare', 'before', 'after'), tiles)), f'band {floor} step {age}, the pieces shown')
            S.differ([(k, R.pic(R.still(js[k], age))) for k in ('bare', 'before', 'after')], f'band {floor} step {age}')
            x = m[age]
            grid.append((f'{says}. Step {age}: {note} (tick {x["tick"]}). Before reads {x["before"]["strength_read"]}, after {x["after"]["strength_read"]}', tiles))
            if x['after']['strength_read'] > alpha + 0.03 and age == BAND_AGES[0][0]:
                S.die(f'band {floor} step {age}: the band reads {x["after"]["strength_read"]}, stronger than the fill\'s {alpha}')
            # BEFORE laid its widest layers as boxes as long as the whole hit: their corners pass the lane's round end (found by this script; cured red first)
            if x['after']['band_seen_outside_the_rules_lane_px'] > 0:
                S.die(f'band {floor} step {age}: {x["after"]["band_seen_outside_the_rules_lane_px"]} px of the band after outside the rules\' lane')
    cols = ['NO BAND (the game of this tree: no item of the state reach is listed)', 'BEFORE: the band at the fill\'s 0.32 (the tree of 550b367f\'s reach.ts)', f'AFTER, AS BUILT: the band at the fill\'s {alpha}']
    p13, d13, p17, d17 = M['pale'][13], M['dark'][13], M['pale'][17], M['dark'][17]
    head = [
        S.LINE,
        f'THE LANCE\'S BAND RISING WITH THE FILL (the lead\'s ruling of Dec 6, 2026, 2:14 PM MT: "the band of the Lance rises with it (REACH.band stays 1: no stronger than the fill)"). Main {main_sha} in the branch; the tree of {sha}; '
        f'the computer\'s window 1920x1080 at true size, no interface, seed 20261202, the level\'s view at its start; one thrust of a ride of the page on each floor, the knight at one pixel in the three stills of a row.',
        'A STAND-IN, NOT THE SCENE\'S ROW: on this tree no item of the state `reach` is listed for the lane (the scene\'s e4a4f23a is not in it), so the page hands the lane\'s own item to the game\'s own line twice, once with the state `reach` '
        '(the band alone) and once as it is (the thrust alone). THE BAND THEREFORE LIES AT THE LANE\'S OWN ITEM, over the bodies the lane is over; under the bodies is the scene\'s row and is NOT shown here. BEFORE is the same page with reach.ts as it stood at 550b367f (0.32, 12 layers).',
        f'MEASURED on the drawn stills, the band at its whole strength on the floor (the lane\'s middle half, beside its middle line, clear of the thrust\'s own streak and inside the narrowest layer). THE PALEST PAVING, the last live step: the floor {p13["after"]["floor_without_band_brightness"]} of 255; the band lifts it by {p13["before"]["rise_of_brightness"]} before and '
        f'{p13["after"]["rise_of_brightness"]} after (red, green, blue {p13["before"]["rise_rgb"]} and {p13["after"]["rise_rgb"]}); four steps on, held: {p17["before"]["rise_of_brightness"]} and {p17["after"]["rise_of_brightness"]} (it reads {p17["before"]["strength_read"]} and {p17["after"]["strength_read"]}). '
        f'THE DARKEST FLOOR, the last live step: the floor {d13["after"]["floor_without_band_brightness"]}; the band lifts it by {d13["before"]["rise_of_brightness"]} before and {d13["after"]["rise_of_brightness"]} after ({d13["before"]["rise_rgb"]} and {d13["after"]["rise_rgb"]}); '
        f'four steps on: {d17["before"]["rise_of_brightness"]} and {d17["after"]["rise_of_brightness"]} (it reads {d17["before"]["strength_read"]} and {d17["after"]["strength_read"]}).',
        f'THE LANE on the still: {p13["the_lane_long_px"]} px long, {p13["the_lane_half_wide_px"]} px half wide; the band is seen out to {p13["after"]["half_width_seen_px"]} px from its middle line (paving) and {d13["after"]["half_width_seen_px"]} px (dark floor); '
        f'PX OF BAND OUTSIDE THE RULES\' LANE (the capsule of the item, 1 px of grace): BEFORE {p13["before"]["band_seen_outside_the_rules_lane_px"]} (paving) and {d13["before"]["band_seen_outside_the_rules_lane_px"]} (dark floor) at the last live step, at the two corners of its far end '
        f'(the widest layers were boxes as long as the whole hit; the lane ends round); AFTER 0 in every still (the script dies on one): the layers now stand inside the round end, red first. The stills differ: after from before on {p13["px_that_differ"]["after_from_before"]} px (paving) and {d13["px_that_differ"]["after_from_before"]} px (dark floor) at the last live step.',
    ]
    im = R.page('The Lance\'s band, before beside after: the palest paving and the darkest floor, computer', head, cols, cell[0], grid, [], faults)
    stem = f'Dusk Knight - Lance band before 0.32 beside after 0.5, the palest paving and the darkest floor, the last live step and four steps on, computer - main {main_sha}'
    if look:
        p = pages_dir / 'band.png'
        im.save(p)
        print(p, im.size)
        return {'measures': M, 'stills': stills}
    name, size = S.save(im, stem)
    return {'page': {'file': name, 'bytes': size}, 'measures': M, 'stills': stills}


# ------------------------------------------------------------------------------------- the Greatsword's sides near him
def walk(s, over, it, sign, dist, reach=70):
    """The fill's strength walking in across a side, square to it, `dist` px from the rules' point: from 6 px outside to `reach` px inside, a px a
    pace; and whether a body or a light lies over each px of the walk (`over`)."""
    a = it['angle'] + sign * it['arc']
    sx, sy = it['px'] + math.cos(a) * dist, it['py'] + math.sin(a) * dist
    ix, iy = sign * math.sin(a), -sign * math.cos(a)
    v, o = [], []
    for k in range(-6, reach + 1):
        x, y = int(round(sx + ix * k)), int(round(sy + iy * k))
        ok = 0 <= y < s.shape[0] and 0 <= x < s.shape[1]
        v.append(float(s[y, x]) if ok else float('nan'))
        o.append(bool(over[y, x]) if ok else True)
    return np.array(v), np.array(o)


def near_measure(js, bare):
    out = {}
    for age, _ in GS_AGES:
        st = {k: R.still(j, age) for k, j in js.items()}
        a = {k: R.pic(s).astype(float) for k, s in st.items()}
        base = R.pic(R.still(bare, age)).astype(float)
        it = R.items(st['built'], 'greatsword')[0]
        L = st['built']['drawn']['pxPerL']
        inside, r, da = R.sector_mask(base.shape, it)
        m = {'tick': st['built']['tick'], 'px_per_L': round(L, 2), 'the_rules_radius_px': round(it['sizePx'], 1), 'the_rules_half_angle_rad': round(it['arc'], 4), 'ways': {}}
        # WHERE A BODY OR A LIGHT LIES OVER THE FILL: inside the rules' wedge, clear of its very edge, where NO way's fill is read at all (the fill is
        # under the bodies; four ways with their sides softened four ways leave no bare floor unpainted there but within 0.02 rad of a side). A px
        # beside such a px is counted with it.
        most = np.max([B.strength(a[k], base) for k in js], axis=0)
        over = (most < 0.04) & (da < it['arc'] - 0.02) & (r < 0.95 * it['sizePx']) & (r > 3)
        grown = over.copy()
        grown[1:, :] |= over[:-1, :]; grown[:-1, :] |= over[1:, :]; grown[:, 1:] |= over[:, :-1]; grown[:, :-1] |= over[:, 1:]
        over = grown
        m['px_of_the_wedge_under_a_body_or_a_light'] = int(over.sum())
        for k in js:
            s = B.strength(a[k], base)
            seen = np.abs(a[k] - base).max(axis=2) > OVER
            core = seen & (r > 0.4 * it['sizePx']) & (r < 0.75 * it['sizePx']) & (da < 0.3 * it['arc']) & (s > 0.02)
            far = seen & (r > 0.5 * it['sizePx'])
            w = {'fill_seen_px': int(seen.sum()), 'fill_seen_outside_the_rules_wedge_px': int((seen & ~inside).sum()),
                 'fill_seen_farthest_outside_the_rules_rim_px': round(float(max((r[seen] - it['sizePx']).max(), 0)), 2),
                 'strength_read_in_the_middle': med(s[core], 3), 'middle_read_px': int(core.sum()),
                 'radius_read_px': round(float(np.percentile(r[seen], 99.9)), 1), 'half_angle_read_rad': round(float(np.percentile(da[far], 99.9)), 4)}
            w['radius_offset_L'] = round((w['radius_read_px'] - it['sizePx']) / L, 3)
            w['half_angle_offset_rad'] = round(w['half_angle_read_rad'] - it['arc'], 4)
            # the step across the far arc, as on the sheet of 2:00 PM
            band_in = (r > it['sizePx'] - 0.16 * L) & (r < it['sizePx'] - 0.04 * L) & (da < it['arc'] - 0.2) & seen
            band_out = (r > it['sizePx'] + 0.04 * L) & (r < it['sizePx'] + 0.16 * L) & (da < it['arc'] - 0.2) & ~seen
            if band_in.sum() > 50 and band_out.sum() > 50:
                w['step_of_brightness_at_the_far_arc'] = round(float((np.median(lum(a[k])[band_in]) - np.median(lum(a[k])[band_out])) - (np.median(lum(base)[band_in]) - np.median(lum(base)[band_out]))), 2)
            # the two sides: walking in across each, square to it, how many px the fill takes from a tenth of its strength to nine tenths, and its
            # largest step from one px to the next. A walk is read only where no body and no light lies over it before the fill has come up.
            sides = {}
            whole = w['strength_read_in_the_middle']
            for sign, name in ((-1, 'the_side_behind_him'), (1, 'the_side_before_the_horse_s_head')):
                for dist in WALKS:
                    v, o = walk(s, over, it, sign, dist)
                    key = f'{name}_{dist}px_from_his_point'
                    top = np.nonzero((v >= 0.9 * whole) & ~o)[0]
                    if not top.size or o[6:top[0] + 1].any():
                        sides[key] = 'not read: a body or a light lies over it'
                        continue
                    hi = int(top[0])
                    lo = int(np.argmax(v >= 0.1 * whole))
                    sides[key] = {'px_from_a_tenth_to_nine_tenths': hi - lo, 'largest_step_of_strength_px_to_px': round(float(np.nanmax(np.diff(v[:hi + 1]))), 3)}
            w['sides'] = sides
            m['ways'][k] = w
        out[age] = m
    return out


def near_page(main_sha, sha, src, look, pages_dir):
    faults_file = HERE / 'faults' / 't54-near.txt'
    if not look and not faults_file.exists():
        S.die('faults/t54-near.txt is not written: look at the page first (DK_LOOK=1)')
    faults = faults_file.read_text().strip().split('\n') if faults_file.exists() else ['(not written yet: this is the page to look at)']
    js = {k: read(folder, name) for k, folder, name in GS}
    bare = read(*GS_BARE)
    same({**js, 'today': bare}, 'near', [a for a, _ in GS_AGES])
    words = {k: j.get('way') for k, j in js.items()}
    for k in js:
        if words[k]['alpha'] != 0.5 or words[k]['line']:
            S.die(f'near: {k} was not drawn at 0.5 with no line: {words[k]}')
    if bare['state'] != 'today' or any(j['state'] != 'ground' for j in js.values()):
        S.die('near: the states are not `ground` beside `today`')
    m = near_measure(js, bare)
    st1 = R.still(js['built'], 1)
    it = R.items(st1, 'greatsword')[0]
    Rpx = it['sizePx']
    keys = [k for k, _, _ in GS]
    grid = []
    small = (170, 230)
    zx, zy = it['px'] + 30, it['py'] - 80
    z = [np.asarray(Image.fromarray(R.cut(R.pic(R.still(js[k], 1)), zx, zy, *small)).resize((small[0] * 3, small[1] * 3), Image.NEAREST)) for k in keys]
    S.differ(list(zip(keys, z)), 'near, step 1 at 300 percent')
    grid.append((f'Step 1 (tick {m[1]["tick"]}): NEAR HIM at 300 percent', z))
    cell = (small[0] * 3, int(round(1.55 * Rpx)))
    cx, cy = it['px'] + 0.5 * Rpx * math.cos(it['angle']) + 0.03 * Rpx, it['py'] + 0.5 * Rpx * math.sin(it['angle'])
    for age, note in GS_AGES:
        tiles = [R.cut(R.pic(R.still(js[k], age)), cx, cy, *cell) for k in keys]
        S.differ(list(zip(keys, tiles)), f'near step {age}, the pieces shown')
        S.differ([(k, R.pic(R.still(js[k], age))) for k in keys] + [('today', R.pic(R.still(bare, age)))], f'near step {age}')
        grid.append((f'Step {age}: {note} (tick {m[age]["tick"]}), 100 percent', tiles))
    w = m[1]['ways']

    for k in keys:
        if w[k]['fill_seen_farthest_outside_the_rules_rim_px'] > 1.0:
            S.die(f'near: the fill {k} is seen {w[k]["fill_seen_farthest_outside_the_rules_rim_px"]} px outside the rules\' rim')
    soft_rad = re.search(r'^\s*softRad:\s*([0-9.]+),', src, re.M).group(1)
    soft_near = re.search(r'^\s*softNear:\s*([0-9.]+),', src, re.M).group(1)
    layers = re.search(r'^\s*layers:\s*([0-9]+),', src, re.M).group(1)
    cols = ['BEFORE: the fill at 0.5 as on the sheet of 2:00 PM (the sides softened by an angle alone, softRad 0.06; 16 layers)',
            'A TRIAL, NOT BUILT: softRad alone, widened to 0.3 (24 layers)',
            'THE FIRST BUILD (3069cc25): softRad 0.06 and the layers\' points set forward (softNear 0.1); 24 layers',
            f'AS BUILT: softRad widened to {soft_rad} AND softNear {soft_near}; {layers} layers']
    names = (('the_side_before_the_horse_s_head', 'the side before the horse\'s head (the lower one)'), ('the_side_behind_him', 'the side behind him (the upright one)'))
    read_walks = []
    for age, _ in GS_AGES:
        for name, says in names:
            for dist in WALKS:
                got = {k: m[age]['ways'][k]['sides'][f'{name}_{dist}px_from_his_point'] for k in keys}
                if any(isinstance(x, dict) for x in got.values()):
                    say = lambda x: 'not read' if isinstance(x, str) else f'{x["px_from_a_tenth_to_nine_tenths"]} px ({x["largest_step_of_strength_px_to_px"]})'
                    read_walks.append(f'STEP {age}, {says}, {dist} px from his point: before {say(got["before"])}; the trial {say(got["trial"])}; the first build {say(got["first"])}; AS BUILT {say(got["built"])}.')
    head = [
        S.LINE,
        f'THE GREATSWORD\'S FILL AT 0.5, ITS TWO SIDES NEAR HIM (the lead\'s ruling of Dec 6, 2026, 2:14 PM MT: "REACH.softRad is widened until no ruled line shows at 300 percent near him"). Main {main_sha} in the branch; the tree of {sha}; the computer\'s window '
        f'1920x1080, the palest paving (level 1.5), no interface, seed 20261202, the level\'s view at its start; one blow of a ride of the page (it began at tick {js["built"]["began"]["tick"]}), the knight at one pixel in every still. THE FILL LIES ON THE GROUND BY A STAND-IN of the page for the scene\'s row.',
        'WHAT THE FOUR ARE: the first is the still of the sheet of 2:00 PM (the tree of f65cf304, the dev page\'s word `stronger:0.5`). The second is a trial of the working tree, in no commit: the same softening by an angle, five times as wide, and nothing else. '
        'The third is the first build (3069cc25): each layer\'s point stands forward of the rules\' point on the wedge\'s middle line and its radius is as much shorter, so the fill begins softly at his feet; the angle unmoved. The fourth is the game\'s painter as built: both.',
        f'MEASURED on the drawn stills, the fill\'s strength read against the still of the same step with no fill, walking in across a side square to it, a px a pace: THE PX THE SIDE TAKES FROM A TENTH OF THE FILL\'S STRENGTH TO NINE TENTHS (and its largest step from '
        f'one px to the next, of 1). EIGHT WALKS A STEP (each side; 30, 60, 100 and 150 px from his point); A WALK IS READ ONLY WHERE NO BODY AND NO LIGHT OF THE CUT LIES OVER IT, and in this blow {m[1]["px_of_the_wedge_under_a_body_or_a_light"]} px of the wedge lie under one at step 1: '
        + (' '.join(read_walks) if read_walks else 'no walk is read.')
        + f' THE OTHER {16 - len(read_walks)} OF 16 ARE NOT READ: near him this page is judged by the eye alone.',
        f'THE WEDGE AS BUILT, read on the still: radius {w["built"]["radius_read_px"]} px, the rules\' {m[1]["the_rules_radius_px"]}: offset {w["built"]["radius_offset_L"]} L (0 wanted); half angle {w["built"]["half_angle_read_rad"]} rad, the rules\' {m[1]["the_rules_half_angle_rad"]}: offset '
        f'{w["built"]["half_angle_offset_rad"]} rad (0 wanted: a soft side is read narrower than the rules\' own, minus); {w["built"]["fill_seen_outside_the_rules_wedge_px"]} px of fill outside the rules\' wedge, the farthest {w["built"]["fill_seen_farthest_outside_the_rules_rim_px"]} px past the rim. '
        f'Its strength in the middle reads {w["built"]["strength_read_in_the_middle"]} (before {w["before"]["strength_read_in_the_middle"]}, trial {w["trial"]["strength_read_in_the_middle"]}, first build {w["first"]["strength_read_in_the_middle"]}); '
        f'the step of brightness across the far arc: built {w["built"].get("step_of_brightness_at_the_far_arc")}, before {w["before"].get("step_of_brightness_at_the_far_arc")}, trial {w["trial"].get("step_of_brightness_at_the_far_arc")}, first build {w["first"].get("step_of_brightness_at_the_far_arc")} of 255.',
    ]
    im = R.page('The Greatsword\'s fill at 0.5: its two sides near him, before, a trial, the first build, as built; computer, the palest paving', head, cols, cell[0], grid, [], faults)
    stem = f'Dusk Knight - Greatsword fill at 0.5, the two sides near him at 300 percent, before, a trial, the first build, as built, steps 1 and 5, computer - main {main_sha}'
    stills = {k: {str(a): {'file': R.still(j, a)['file'], 'sha256': R.still(j, a)['sha256']} for a, _ in GS_AGES} for k, j in {**js, 'today': bare}.items()}
    if look:
        p = pages_dir / 'near.png'
        im.save(p)
        print(p, im.size)
        return {'measures': m, 'stills': stills, 'the_page_s_words': words}
    name, size = S.save(im, stem)
    return {'page': {'file': name, 'bytes': size}, 'measures': m, 'stills': stills, 'the_page_s_words': words}


def main():
    main_sha, sha = os.environ.get('DK_MAIN', ''), os.environ.get('DK_SHA', '')
    if not main_sha or not sha:
        S.die('DK_MAIN and DK_SHA are not named')
    look = S.LOOK
    src = (S.ROOT / 'src/world/effects/reach.ts').read_text()
    alpha = float(re.search(r'^\s*alpha:\s*([0-9.]+),', src, re.M).group(1))
    S.OUT = HERE / 'proof'
    pages_dir = Path('/tmp/gs/pages') if look else S.OUT
    pages_dir.mkdir(parents=True, exist_ok=True)
    only = os.environ.get('DK_ONLY', '')
    out = {'made_from': {'main': main_sha, 'tree': sha, 'REACH.alpha': alpha, 'seed': 20261202}}
    if only in ('', 'band'):
        out['the_lance_s_band'] = band_page(main_sha, sha, alpha, look, pages_dir)
    if only in ('', 'near'):
        out['the_greatsword_near_him'] = near_page(main_sha, sha, src, look, pages_dir)
    f = pages_dir / ('t54-measures.json' if not only else f't54-measures-{only}.json')
    if not look and f.exists():
        S.die(f'{f.name} stands: a mailed sheet\'s numbers are never written over')
    f.write_text(json.dumps(out, indent=1) + '\n')
    print('measures:', f)


if __name__ == '__main__':
    main()
