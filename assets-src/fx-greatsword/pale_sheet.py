#!/usr/bin/env python3
"""
The Greatsword's reach on the palest paving: today beside two ways to be found on pale ground (the lead's row for T54 of
Dec 6, 2026, 12:05 PM MT: "a sheet, nothing built before my word: the Greatsword s reach on the palest paving, the computer and
the upright phone at true size, today beside two ways to be found on pale ground (the fill stronger up to its bound; a thin
darker line at the wedge s far arc alone, no fill change), each at the first live step and four steps on, with your own list of
faults").

  DK_MAIN=<main in the branch> DK_SHA=<the sha whose dev page made the stills> [DK_LOOK=1] python3 -u assets-src/fx-greatsword/pale_sheet.py

Reads  out/work/gs_pale_w/ and out/work/gs_pale_p/ (src/world/effects/dev/still.mjs, --reach greatsword --reachstate ground
       with --reachway built | stronger:<strength> | line, and the states none and today; RECIPE.md says each line).
Writes one page a window into proof/ (with DK_LOOK=1: into /tmp/gs/pages, to be looked at before the faults are written) and
pale-measures.json.

NOTHING OF THE GAME IS BUILT: the fill lies on the ground by the dev page's stand-in for the scene's row (dev.ts, withReachTwins)
and the two ways are the dev page's own words (dev.ts, reachWay). Every figure is read from the DRAWN pictures, none from the state.

It PROVES before it writes: every still of the page is of one blow, one tick, the knight at one pixel; the stills set side by
side are not equal pixel for pixel; a stronger fill reads the stronger on the floor; the wedge's radius and half angle and the
line's radius, breadth and reach round the arc are read on the stills and said beside what the rules list.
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
AGES = (1, 5)
NOTES = {1: 'the first live step', 5: 'four steps on'}
STRONGER = ('0.5', '0.64')
WAYS = ('ground',) + tuple(f'ground-stronger-{s}' for s in STRONGER) + ('ground-line',)
BARE = ('today', 'none')
OVER = 2   # a pixel holds fill where a channel differs from the picture with no fill by over this, of 255


def load(win, state):
    p = S.WORK / f'gs_pale_{S.SHORT[win]}' / f'reach-{win}-greatsword-{state}.json'
    if not p.exists():
        S.die(f'{p} is not made')
    return json.loads(p.read_text())


def lum(a):
    return a @ R.LUM


def med(v):
    return round(float(np.median(v)), 2) if v.size else None


def measure(win, js):
    """All of one window, by step: read on the drawn stills."""
    out = {}
    for age in AGES:
        st = {k: R.still(j, age) for k, j in js.items()}
        a = {k: R.pic(s).astype(float) for k, s in st.items()}
        it = R.items(st['ground'], 'greatsword')[0]
        L = st['ground']['drawn']['pxPerL']
        inside, r, da = R.sector_mask(a['today'].shape, it)
        base = a['today']
        m = {'tick': st['ground']['tick'], 'px_per_L': round(L, 2), 'the_rules_radius_px': round(it['sizePx'], 1), 'the_rules_half_angle_rad': round(it['arc'], 4)}
        # where the fill is SEEN (no body, flash or light of the cut over it): by the strongest fill, one set of pixels for every way
        strongest = a[f'ground-stronger-{STRONGER[-1]}']
        seen = np.abs(strongest - base).max(axis=2) > OVER
        # the wedge on the still: how far out and how far round the fill is seen
        if seen.sum() < 400:
            S.die(f'{win} step {age}: the fill is seen on {int(seen.sum())} px alone')
        m['fill_seen_px'] = int(seen.sum())
        m['fill_seen_outside_the_rules_wedge_px'] = int((seen & ~inside).sum())
        m['fill_seen_farthest_outside_the_rules_rim_px'] = round(float(max((r[seen] - it['sizePx']).max(), 0)), 2)
        m['radius_read_px'] = round(float(np.percentile(r[seen], 99.9)), 1)
        m['radius_offset_L'] = round((m['radius_read_px'] - it['sizePx']) / L, 3)
        far = seen & (r > 0.5 * it['sizePx'])
        m['half_angle_read_rad'] = round(float(np.percentile(da[far], 99.9)), 4)
        m['half_angle_offset_rad'] = round(m['half_angle_read_rad'] - it['arc'], 4)
        # the fill on the bare paving, well inside the wedge (clear of its softened rim and sides)
        core = seen & (r > 0.3 * it['sizePx']) & (r < 0.8 * it['sizePx']) & (da < it['arc'] - 0.2) & (np.abs(a['today'] - a['none']).max(axis=2) == 0)
        if core.sum() < 200:
            S.die(f'{win} step {age}: {int(core.sum())} px of bare paving in the wedge\'s middle: too few to read')
        m['bare_paving_read_px'] = int(core.sum())
        m['paving_without_fill_rgb'] = [med(base[..., c][core]) for c in range(3)]
        m['paving_without_fill_brightness'] = med(lum(base)[core])
        m['paving_without_fill_brightness_tenth_to_ninetieth'] = [round(float(v), 1) for v in np.percentile(lum(base)[core], [10, 90])]
        ways = {}
        for k in WAYS:
            w = {'strength_read': round(float(np.median(B.strength(a[k], base)[core])), 3),
                 'rise_rgb': [med((a[k] - base)[..., c][core]) for c in range(3)],
                 'rise_of_brightness': med((lum(a[k]) - lum(base))[core])}
            # the step at the far arc: the paving just inside the rim against the paving just outside it, less the paving's own
            band_in = (r > it['sizePx'] - 0.16 * L) & (r < it['sizePx'] - 0.04 * L) & (da < it['arc'] - 0.2) & seen
            band_out = (r > it['sizePx'] + 0.04 * L) & (r < it['sizePx'] + 0.16 * L) & (da < it['arc'] - 0.2) & (np.abs(a['today'] - a['none']).max(axis=2) == 0)
            if band_in.sum() > 50 and band_out.sum() > 50:
                w['step_of_brightness_at_the_far_arc'] = round(float((np.median(lum(a[k])[band_in]) - np.median(lum(a[k])[band_out])) - (np.median(lum(base)[band_in]) - np.median(lum(base)[band_out]))), 2)
            ways[k] = w
        for lo, hi in zip(WAYS[:len(STRONGER)], WAYS[1:len(STRONGER) + 1]):
            if not ways[hi]['strength_read'] > ways[lo]['strength_read']:
                S.die(f'{win} step {age}: {hi} does not read the stronger ({ways[hi]["strength_read"]} against {ways[lo]["strength_read"]})')
        # THE LINE: where the still with the line differs from the fill as built
        ln = np.abs(a['ground-line'] - a['ground']).max(axis=2) > 0
        if ln.sum() < 40:
            S.die(f'{win} step {age}: the line is seen on {int(ln.sum())} px alone')
        lr, lda = r[ln], da[ln]
        m['line'] = {
            'px': int(ln.sum()),
            'px_outside_the_rules_wedge': int((ln & ~inside).sum()),
            'farthest_outside_the_rules_rim_px': round(float(max((lr - it['sizePx']).max(), 0)), 2),
            'radius_read_px': [round(float(np.percentile(lr, 0.5)), 1), round(float(np.percentile(lr, 99.5)), 1)],
            'breadth_read_px': round(float(np.percentile(lr, 99.5) - np.percentile(lr, 0.5)), 1),
            'outer_edge_offset_L': round((float(np.percentile(lr, 99.5)) - it['sizePx']) / L, 3),
            'half_angle_read_rad': round(float(np.percentile(lda, 99.9)), 4),
            'darkens_the_fill_by_brightness': med((lum(a['ground']) - lum(a['ground-line']))[ln]),
            'rise_rgb': [med((a['ground-line'] - a['ground'])[..., c][ln]) for c in range(3)],
            'brightness_on_the_line': med(lum(a['ground-line'])[ln]),
            'paving_beside_it_without_fill': med(lum(base)[ln]),
        }
        m['ways'] = ways
        out[age] = m
    return out


def same(js, win):
    b0 = js['ground']['began']['tick']
    for age in AGES:
        s0 = R.still(js['ground'], age)
        for k, j in js.items():
            s = R.still(j, age)
            if j['began']['tick'] != b0 or s['tick'] != s0['tick'] or s['drawn']['knight'] != s0['drawn']['knight'] or s['stood'] != 0:
                S.die(f'{win} step {age}: {k} is not of the same blow, tick and knight\'s pixel')


def main():
    main_sha, sha = os.environ.get('DK_MAIN', ''), os.environ.get('DK_SHA', '')
    if not main_sha or not sha:
        S.die('DK_MAIN and DK_SHA are not named')
    look = S.LOOK
    faults_file = HERE / 'faults' / 'pale.txt'
    if not look and not faults_file.exists():
        S.die('faults/pale.txt is not written: look at the pages first (DK_LOOK=1)')
    faults = faults_file.read_text().strip().split('\n') if faults_file.exists() else ['(not written yet: these are the pages to look at)']
    src = (S.ROOT / 'src/world/effects/reach.ts').read_text()
    built = re.search(r'^\s*alpha:\s*([0-9.]+),', src, re.M).group(1)
    S.OUT = HERE / 'proof'
    pages_dir = Path('/tmp/gs/pages') if look else S.OUT
    pages_dir.mkdir(parents=True, exist_ok=True)
    all_m, pages = {}, []
    for win in ('wide', 'phoneUpright'):
        js = {k: load(win, k) for k in WAYS + BARE}
        same(js, win)
        way = {k: js[k].get('way') for k in WAYS}
        if way['ground']['alpha'] != float(built) or way['ground']['line'] or not way['ground-line']['line'] or way['ground-line']['alpha'] != float(built):
            S.die(f'{win}: the page\'s words are not as the sheet names them: {way}')
        for s in STRONGER:
            if way[f'ground-stronger-{s}']['alpha'] != float(s):
                S.die(f'{win}: the stronger fill was not drawn at {s}')
        line_of = way['ground-line']['lineOf']
        m = measure(win, js)
        st1 = R.still(js['ground'], 1)
        it = R.items(st1, 'greatsword')[0]
        Rpx, L = it['sizePx'], st1['drawn']['pxPerL']
        cell = (int(round(1.78 * Rpx)), int(round(1.55 * Rpx)))
        cx, cy = it['px'] + 0.5 * Rpx * math.cos(it['angle']) + 0.03 * Rpx, it['py'] + 0.5 * Rpx * math.sin(it['angle'])
        # the far arc at 300 percent: a piece of the rim where the paving is bare at the first live step
        da_ = it['angle'] - 0.15 * it['arc']
        zx, zy = it['px'] + Rpx * math.cos(da_), it['py'] + Rpx * math.sin(da_)
        grid = []
        for age in AGES:
            tiles = [R.cut(R.pic(R.still(js[k], age)), cx, cy, *cell) for k in WAYS]
            S.differ(list(zip(WAYS, tiles)), f'{win} step {age}, the pieces shown')
            S.differ([(k, R.pic(R.still(js[k], age))) for k in WAYS + BARE], f'{win} step {age}')
            grid.append((f'Step {age}: {NOTES[age]} (tick {m[age]["tick"]}), 100 percent', tiles))
            small = (cell[0] // 3, cell[1] // 3)
            z = [np.asarray(Image.fromarray(R.cut(R.pic(R.still(js[k], age)), zx, zy, *small)).resize((small[0] * 3, small[1] * 3), Image.NEAREST)) for k in WAYS]
            S.differ(list(zip(WAYS, z)), f'{win} step {age}, the far arc at 300 percent')
            grid.append((f'Step {age}: the far arc at 300 percent', z))
        w1, w5 = m[1]['ways'], m[5]['ways']
        cols = [f'TODAY (the fill as built, {built}): reads {w1["ground"]["strength_read"]}; the paving rises {w1["ground"]["rise_of_brightness"]} of 255']
        cols += [f'THE FILL STRONGER, {s}: reads {w1[f"ground-stronger-{s}"]["strength_read"]}; the paving rises {w1[f"ground-stronger-{s}"]["rise_of_brightness"]}' for s in STRONGER]
        cols += [f'A THIN DARKER LINE at the far arc, the fill as built: {m[1]["line"]["breadth_read_px"]} px broad, {m[1]["line"]["darkens_the_fill_by_brightness"]} darker than the fill']
        ln1, ln5 = m[1]['line'], m[5]['line']
        head = [
            f'A SHEET, NOTHING BUILT (the lead\'s row for T54 of Dec 6, 2026, 12:05 PM MT). Main {main_sha} in the branch; the dev page of {sha}, no interface; the {S.WINDOWS[win]}\'s window '
            f'{js["ground"]["width"]}x{js["ground"]["height"]}, the palest paving (level {js["ground"]["level"]}), seed {js["ground"]["seed"]}, the level\'s view at its start; one blow of a ride of the page (it began at tick {js["ground"]["began"]["tick"]}), '
            f'the knight at one pixel in every still. THE FILL LIES ON THE GROUND BY A STAND-IN of the page for the scene\'s row (not on a main); the two ways are words of the dev page alone.',
            f'MEASURED on the drawn stills, step 1 (step 5 in brackets). The paving with no fill, in the wedge\'s middle ({m[1]["bare_paving_read_px"]} px read): brightness {m[1]["paving_without_fill_brightness"]} of 255 (a tenth of it under {m[1]["paving_without_fill_brightness_tenth_to_ninetieth"][0]}, a tenth over {m[1]["paving_without_fill_brightness_tenth_to_ninetieth"][1]}), '
            f'red, green, blue {m[1]["paving_without_fill_rgb"]}. The fill\'s rise of red, green, blue: today {w1["ground"]["rise_rgb"]} ({w5["ground"]["rise_rgb"]}); '
            + '; '.join(f'{s}: {w1[f"ground-stronger-{s}"]["rise_rgb"]} ({w5[f"ground-stronger-{s}"]["rise_rgb"]})' for s in STRONGER)
            + f'. The step of brightness across the far arc (inside less outside, less the paving\'s own): today {w1["ground"].get("step_of_brightness_at_the_far_arc")}; '
            + '; '.join(f'{s}: {w1[f"ground-stronger-{s}"].get("step_of_brightness_at_the_far_arc")}' for s in STRONGER)
            + f'; with the line {w1["ground-line"].get("step_of_brightness_at_the_far_arc")}.',
            f'THE WEDGE read on the still: radius {m[1]["radius_read_px"]} px, the rules\' {m[1]["the_rules_radius_px"]} px: offset {m[1]["radius_offset_L"]} L (0 wanted); half angle {m[1]["half_angle_read_rad"]} rad, the rules\' '
            f'{m[1]["the_rules_half_angle_rad"]}: offset {m[1]["half_angle_offset_rad"]} rad (0 wanted); {m[1]["fill_seen_outside_the_rules_wedge_px"]} px of fill outside the rules\' wedge, the farthest {m[1]["fill_seen_farthest_outside_the_rules_rim_px"]} px past its rim. '
            f'THE LINE (the page\'s pick: colour #{line_of["colour"]:06x} at {line_of["alpha"]}, {line_of["wideL"]} L broad, inside the rim, shorter at each side by the fill\'s softening, going out with the fill): '
            f'{ln1["px"]} px ({ln5["px"]}), radius {ln1["radius_read_px"][0]} to {ln1["radius_read_px"][1]} px, its outer edge {ln1["outer_edge_offset_L"]} L from the rules\' rim (0 wanted), '
            f'half angle {ln1["half_angle_read_rad"]} rad; brightness on the line {ln1["brightness_on_the_line"]} ({ln5["brightness_on_the_line"]}), the paving there with no fill {ln1["paving_beside_it_without_fill"]}; '
            f'its change of red, green, blue {ln1["rise_rgb"]}; {ln1["px_outside_the_rules_wedge"]} px outside the rules\' wedge, the farthest {ln1["farthest_outside_the_rules_rim_px"]} px past its rim.',
        ]
        im = R.page(f'The Greatsword\'s reach on the palest paving: today beside two ways to be found, {S.WINDOWS[win]}', head, cols, cell[0], grid, [], faults + ['', S.LINE])
        stem = f'Dusk Knight - Greatsword reach on the palest paving, today beside the fill stronger and a thin darker line, steps 1 and 5, {S.WINDOWS[win]} - main {main_sha}'
        if look:
            p = pages_dir / f'{win}.png'
            im.save(p)
            print(p, im.size)
        else:
            name, size = S.save(im, stem)
            pages.append({'file': name, 'bytes': size})
        all_m[win] = {'stills': {k: {str(a): {'file': R.still(js[k], a)['file'], 'sha256': R.still(js[k], a)['sha256']} for a in AGES} for k in WAYS + BARE}, 'the_page_s_words': way, 'by_step': {str(a): m[a] for a in AGES}}
    out = {'made_from': {'main': main_sha, 'dev_page_of': sha, 'REACH.alpha': float(built), 'seed': 20261202}, 'pages': pages, 'windows': all_m}
    (pages_dir / 'pale-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({w: {a: {k: v['strength_read'] for k, v in x['by_step'][a]['ways'].items()} for a in x['by_step']} for w, x in all_m.items()}))


if __name__ == '__main__':
    main()
