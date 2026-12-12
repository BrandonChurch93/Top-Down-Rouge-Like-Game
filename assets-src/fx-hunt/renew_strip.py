#!/usr/bin/env python3
"""e-hunt-renew of the look sample's list (row O2559): A MARK OF THE WILD HUNT LAID AGAIN, EVERY TICK.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a
store or given a copyright line before Brandon's word in writing.
A working look under the guard: no painted look is called finished or judged before Brandon has approved the
look sample, Borderland Keep level 1.

WHAT THE ROW SAYS: a mark laid again jumps back to full on that tick if the old one was in its fade (by the rules
a renewed mark is a NEW circle; hunt.ts fades a mark over the last MARK.fadeLast of its life). Not seen moving
until now. This script shows it tick by tick as the game draws it and MEASURES the jump on the stills.

  pick <scan.json> --out out/work/renew/moments.json
      The scan is of a real ride (assets-src/fx-falcon/falcon_ride.mjs --kept --dangers; the Hunt as the rider's
      starter). A RENEWAL: a mark the rules list for the first time on tick T, where another mark, listed on T-1
      and no more on T though its own end lay later, stood at the same place (within SAME lengths) with the same
      radius. Of the renewals whose old mark was IN ITS FADE on T-1 (and whose place stays inside the view by EDGE
      on every tick of the strip) the one with the fewest ticks left (the greatest jump); of equals the first. The
      strip: the BEFORE ticks before T and the AFTER ticks from T on. It dies if the ride holds none.
  sheet --dir renew --main <sha> [--look] [--faults "..."]
      THE STILLS, on a clean tree of one commit, by the effects' dev page playing THAT replay as recorded
      (still.mjs --replay <ride> --windows <w> --tick <first> --more <the others>) into
      out/work/renew/<window>-with, and the same with --muteshapes the_wild_hunt into ...-without.
      PROVED before the leaf is written (it dies otherwise): the tree was clean and one commit made every still;
      no still was drawn with a stand-in; every still is of that replay as recorded, of one view with its twin,
      the twin alone muted; the knight stands where the scan puts him (one ride); every tick's cut WITH differs
      from its twin, and no two cuts WITH of the strip are equal pixel for pixel.
      MEASURED on each still (the ring = the pixels within BAND of the ring's stated radius about the stated
      place in which the still differs from its twin; read from the drawn picture, not from the state). The twin
      takes ALL the Hunt's paint away, and a renewal is laid by a dive whose falcon and sparks cross the ring; so
      on every tick the ring is measured on its OWN pixels: those of the band further than REACH bands from every
      pixel that differs in the two rims beside the band (out to RIMS bands from the stated radius), where a
      paint that crosses the band shows; it dies if a tick holds fewer than LEAST of them. A paint lying wholly
      inside the band would not be caught: said on the leaf. On those pixels: its
      pixels; the greatest and the MIDDLE (median) move of a pixel, of 255; THE PLACE: the middle of the circle
      of the stated radius nearest those pixels (least squares) against the stated place (0 wanted), and
      against the place of the step before (the foe's walk on the screen in one step, from the scan, taken back). THE JUMP: the middle move on T against T-1, beside
      what hunt.ts states for those ticks (the formula of `huntMark` retyped below, its share read by name).

No number of the game is typed here: the cap is read by name from src/data/settings.json, the mark's picks from
src/world/effects/hunt.ts; SAME, BEFORE, AFTER, RIMS, REACH, LEAST, CUT, TIMES are this sheet's own frame, the others cap_states.py's.
"""
import argparse
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
import cap_states as C  # noqa: E402  (sets the path of fx-pyre's sheet and fx-stone's reader)
S, R = C.S, C.R

SAME = 0.3      # PICK, lengths: the new circle stands this near the old one's last place (a foe moves less than this in a tick)
BEFORE = 6      # PICK, ticks of the old mark shown
AFTER = 6       # PICK, ticks of the new mark shown
CUT = 240       # PICK, px: the cell at the window's own size
RIMS = 2.0      # PICK: the two rims beside the ring's band, out to this many BANDs from the stated radius: a paint that crosses the band shows in them
ARCS = ['right', 'below', 'left', 'above']   # the arcs' middles on the four straight ways (the screen's y runs down)
REACH = 2.0     # PICK: a pixel of the band is the ring's own if it stands further than this many BANDs from every pixel that differs in the rims
LEAST = 200     # PICK, px: a tick with fewer own pixels of the ring is not measured (the script stops)
TIMES = 2       # the zone drawn that many times the window's size, not smoothed
HUNT = 'the_wild_hunt'


def stated_share(sh, tick, fade):
    # src/world/effects/hunt.ts, `huntMark`: left = clamp01((until - now + 1) / fade), fade = round(life * MARK.fadeLast); the paint is most * left
    return 1.0 if fade <= 0 else max(0.0, min(1.0, (sh['until'] - tick + 1) / fade))


def pick(path, out):
    over, fade_share = C.mark_picks()
    s = json.load(open(path))
    if s['weapon'] != HUNT:
        S.die(f'{path}: a scan of {s["weapon"]}')
    steps = {}
    for l in s['lines']:
        if l['overlay'] is None and l['phase'] == 'live':
            steps.setdefault(l['tick'], l)
    marks = {}
    for t in sorted(steps):
        for sh in steps[t]['shapes']:
            if sh.get('what') == 'mark':
                marks.setdefault(sh['id'], {})[t] = sh
    found = []
    for b, B in marks.items():
        t = min(B)
        for a, A in marks.items():
            if a == b or max(A) != t - 1:
                continue
            old, new = A[t - 1], B[t]
            if old['until'] <= t - 1 or math.hypot(old['x'] - new['x'], old['y'] - new['y']) > SAME or abs(old['r'] - new['r']) > 1e-9:
                continue
            fade = round((old['until'] - old['from'] + 1) * fade_share)
            left = old['until'] - (t - 1) + 1
            ticks = list(range(t - BEFORE, t + AFTER))
            if left > fade or t - BEFORE - 1 not in A or t - BEFORE - 1 not in steps or any(q not in steps or (q < t and q not in A) or (q >= t and q not in B) for q in ticks):
                continue
            # with each tick, the place and the view of the step before (the old mark's where the new one is on its first tick: one foe)
            rows = [(q, (A if q < t else B)[q], steps[q], (A if q - 1 < t else B)[q - 1], steps[q - 1]) for q in ticks]
            if any(abs(sh['x'] - l['view']['x']) > l['view']['w'] / 2 - C.EDGE or abs(sh['y'] - l['view']['y']) > l['view']['h'] / 2 - C.EDGE for _, sh, l, _, _ in rows):
                continue
            found.append((left, t, a, b, fade, rows))
    renewals = sum(1 for b, B in marks.items() for a, A in marks.items() if a != b and max(A) == min(B) - 1 and A[max(A)]['until'] > max(A)
                   and math.hypot(A[max(A)]['x'] - B[min(B)]['x'], A[max(A)]['y'] - B[min(B)]['y']) <= SAME and abs(A[max(A)]['r'] - B[min(B)]['r']) <= 1e-9)
    if not found:
        S.die(f'{path}: {len(marks)} marks, {renewals} laid again at once, none of them while the old one was in its fade and inside the view')
    found.sort(key=lambda f: (f[0], f[1]))
    left, t, a, b, fade, rows = found[0]
    moments = [{'weapon': HUNT, 'level': s['level'], 'window': s['window'], 'seed': s['seed'], 'scan': str(path), 'replay': str(path).replace('.scan.json', '.json'), 'tick': q, 'step': l['step'], 'laidAgainOnTick': t,
                'which': 'old' if q < t else 'new', 'shape': {'id': sh['id'], 'x': sh['x'], 'y': sh['y'], 'r': sh['r'], 'from': sh['from'], 'until': sh['until']}, 'drawnRadiusL': sh['r'] * over,
                'fadeTicks': fade, 'statedShareOfTheCap': round(stated_share(sh, q, fade), 4), 'view': l['view'], 'knight': {'x': l['x'], 'y': l['y']}, 'bodiesNear': len(sh['gaps']), 'dangerMarksOverIt': [m['attack'] for m in sh['marks']],
                'under': sh['under'],
                'oneStepOnTheScreenL': [(sh['x'] - psh['x']) - (l['view']['x'] - pl['view']['x']), (sh['y'] - psh['y']) - (l['view']['y'] - pl['view']['y'])]} for q, sh, l, psh, pl in rows]
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    Path(out).write_text(json.dumps({'marksOfTheRide': len(marks), 'laidAgainAtOnce': renewals, 'ofThemWithTheOldInItsFadeAndInView': len(found), 'moments': moments}, indent=1) + '\n')
    print(f'{s["level"]} {s["window"]}: {len(marks)} marks, {renewals} laid again at once, {len(found)} with the old one in its fade; taken: tick {t}, old {a} ({left} of {fade} ticks left), new {b}')
    print('ticks', moments[0]['tick'], ','.join(str(m['tick']) for m in moments[1:]))


def sheet(a):
    folder = S.WORK / a.dir
    book = json.load(open(folder / 'moments.json'))
    moments = book['moments']
    cap = float(S.setting('weapon_ground_alpha_max'))
    win, t0 = moments[0]['window'], moments[0]['laidAgainOnTick']
    stills = {}
    heads = set()
    for side in ('with', 'without'):
        d = folder / f'{win}-{side}'
        hd = json.load(open(d / 'HEAD.json'))
        if hd.get('trackedOrNewFilesChanged') != 0:
            S.die(f'{d.name}: the tree was not clean when the stills were made')
        heads.add(hd['commit'])
        for fp in sorted(d.glob('FACTS-t*.json')):
            fj = json.load(open(fp))
            for st in fj['stills']:
                if st['mode'] == 'painted' and st['window'] == win:
                    stills[(side, st['tick'])] = (fj, st, d.name)
    if len(heads) != 1:
        S.die(f'the stills are of more than one commit: {sorted(heads)}')
    head_sha = heads.pop()
    if R.git('diff', '--quiet', head_sha, '--', 'src').returncode != 0:
        S.die(f'src/ of this tree is not that of {head_sha[:8]}')
    cells, shown = [], {}
    for m in moments:
        pics, facts = {}, {}
        for side in ('with', 'without'):
            if (side, m['tick']) not in stills:
                S.die(f'{win}-{side}: no painted still of tick {m["tick"]}')
            fj, st, dname = stills[(side, m['tick'])]
            if st['counts']['standIns'] != 0:
                S.die(f'{dname}, tick {m["tick"]}: the page drew {st["counts"]["standIns"]} kinds as stand-ins: the still is not the game\'s look')
            if fj.get('replay') != m['replay'] or not str(fj['rideAs'].get(win, '')).startswith('as recorded'):
                S.die(f'{dname}: the still is not of the replay {m["replay"]} as it was recorded')
            muted = (st.get('mutedShapes') or {}).get('looks') or []
            if (side == 'without') != (muted == [HUNT]):
                S.die(f'{dname}, tick {m["tick"]}: the muted looks are {muted}')
            facts[side] = st
            pics[side] = np.asarray(Image.open(ROOT / st['file']).convert('RGB')).astype(np.int16)
        st = facts['with']
        k, v = st['pxPerL'], m['view']
        if abs(k - facts['without']['pxPerL']) > 1e-9 or abs(k - st['width'] / v['w']) > 0.01:
            S.die(f'tick {m["tick"]}: the pair is not of one view, or not of the scan\'s')
        place = lambda x, y: ((x - v['x'] + v['w'] / 2) * k, (y - v['y'] + v['h'] / 2) * k)   # noqa: E731
        kx, ky = place(m['knight']['x'], m['knight']['y'])
        at = st.get('riderAt')
        if at is not None:
            if math.hypot(at['px'] - kx, at['py'] - ky) > C.NEAR:
                S.die(f'tick {m["tick"]}: the knight stands at {at["px"]:.1f}, {at["py"]:.1f} px by the still\'s record and {kx:.1f}, {ky:.1f} by the scan: not one ride')
        elif math.hypot(st['knight'][0]['px'] - kx, st['knight'][0]['py'] - ky) > C.PICTURE:
            S.die(f'tick {m["tick"]}: the knight\'s picture stands {st["knight"][0]["px"]}, {st["knight"][0]["py"]} px and the scan puts him at {kx:.1f}, {ky:.1f}: not one ride')
        gx, gy = place(m['shape']['x'], m['shape']['y'])
        rad = m['drawnRadiusL'] * k
        zone = rad * C.ZONE[HUNT]
        wi, wo = pics['with'], pics['without']
        h, w = wi.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w]
        dist = np.sqrt((xx + 0.5 - gx) ** 2 + (yy + 0.5 - gy) ** 2)
        band = (dist <= zone) & (np.abs(dist - rad) <= C.BAND * k)
        d = np.abs(wi - wo).max(axis=2)
        dz = np.where(band, d, 0)
        other = int(((d > 0) & (dist <= zone) & ~band).sum())
        if not dz.any():
            S.die(f'tick {m["tick"]}: the still with the mark equals its twin pixel for pixel on the ring')
        # THE RING'S OWN PIXELS of a tick: those of the band further than REACH bands (by rows and columns) from every pixel that differs in the two rims beside
        # the band (out to RIMS bands from the stated radius): another paint of the weapon that crosses the band (its dive, its arrow, its spark) shows in them
        rims = (np.abs(dist - rad) > C.BAND * k) & (np.abs(dist - rad) <= RIMS * C.BAND * k) & (d > 0)
        reach = int(math.ceil(REACH * C.BAND * k))
        x0, y0, x1, y1 = max(0, math.floor(gx - zone) - reach - 2), max(0, math.floor(gy - zone) - reach - 2), min(w, math.ceil(gx + zone) + reach + 2), min(h, math.ceil(gy + zone) + reach + 2)
        spread = np.zeros(rims.shape, bool)
        spread[y0:y1, x0:x1] = np.asarray(Image.fromarray((rims[y0:y1, x0:x1] * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * reach + 1))) > 0
        own = band & ~spread
        moved = dz[own & (dz > 0)]
        if moved.size < LEAST:
            S.die(f'tick {m["tick"]}: {moved.size} px of the ring stand clear of the weapon\'s other paint, under {LEAST}')
        pick_px = own & (dz > C.SEEN) if (own & (dz > C.SEEN)).any() else own & (dz > 0)
        strong = dist[pick_px]
        # THE PLACE: the middle of the circle of the STATED radius that lies nearest those pixels (least squares, from the stated place), against the stated place
        py, px = np.nonzero(pick_px)
        px, py = px + 0.5, py + 0.5
        cx, cy = gx, gy
        for _ in range(20):
            ex, ey = px - cx, py - cy
            el = np.hypot(ex, ey)
            res = el - rad
            jac = np.stack([-ex / el, -ey / el], axis=1)
            step = np.linalg.lstsq(jac, -res, rcond=None)[0]
            cx, cy = cx + step[0], cy + step[1]
        ways = sorted({int(round(math.atan2(y - gy, x - gx) / (math.pi / 2))) % 4 for x, y in zip(px[::7].tolist(), py[::7].tolist())})
        dz = np.where(own, dz, np.where(dz > 0, 1, 0))   # for the picture of what differs: the ring's own pixels as they moved, the band's others as grey
        cut = (round(gx) - CUT // 2, round(gy) - CUT // 2, round(gx) - CUT // 2 + CUT, round(gy) - CUT // 2 + CUT)
        near = (math.floor(gx - zone) - 4, math.floor(gy - zone) - 4, math.ceil(gx + zone) + 4, math.ceil(gy + zone) + 4)
        for c in (cut, near):
            if c[0] < 0 or c[1] < 0 or c[2] > w or c[3] > h:
                S.die(f'tick {m["tick"]}: a cut runs past the window')
        diff = np.where(dz[near[1]:near[3], near[0]:near[2], None] > C.SEEN, 255, np.where(dz[near[1]:near[3], near[0]:near[2], None] > 0, 110, 0)).astype(np.uint8).repeat(3, axis=2)
        shown[m['tick']] = (wi, wo, cut, near, diff)
        cells.append({'tick': m['tick'], 'which': m['which'], 'markId': m['shape']['id'], 'statedShareOfTheCap': m['statedShareOfTheCap'], 'bodiesNear': m['bodiesNear'], 'dangerMarksOverIt': m['dangerMarksOverIt'],
                      'statedPlacePx': [round(gx, 1), round(gy, 1)], 'ringRadiusStatedPx': round(rad, 1), 'pxPerL': k,
                      'pxThatDifferOnTheWholeBand': int((dz > 0).sum()), 'pxThatDifferInTheRimsBesideTheBand': int(rims.sum()),
                      'pxThatDiffer': int(moved.size), 'pxChangedMoreThanSEEN': int((own & (dz > C.SEEN)).sum()), 'greatestChangeOf255': int(moved.max()), 'middleChangeOf255': float(np.median(moved)), 'meanChangeOf255': round(float(moved.mean()), 1),
                      'ringRadiusMeanPx': round(float(strong.mean()), 1), 'middleFittedFromTheStatedPlacePx': [round(float(cx - gx), 1), round(float(cy - gy), 1)], 'arcsRead': [ARCS[i] for i in ways],
                      'oneStepOfTheFoeOnTheScreenPx': [round(m['oneStepOnTheScreenL'][0] * k, 1), round(m['oneStepOnTheScreenL'][1] * k, 1)],
                      'middleFittedFromThePlaceOfTheStepBeforePx': [round(float(cx - gx) + m['oneStepOnTheScreenL'][0] * k, 1), round(float(cy - gy) + m['oneStepOnTheScreenL'][1] * k, 1)], 'pxOverTheCapTimes255': int((moved > cap * 255 + 1.0).sum()),
                      'pxThatDifferInTheZoneOffTheRing': other, 'sha256': {'with': st['sha256'], 'without': facts['without']['sha256']}})

    def close(tick, i, which):
        box = shown[tick][2 if which == 'cut' else 3]
        c = shown[tick][i][box[1]:box[3], box[0]:box[2]].astype(np.uint8)
        return c if which == 'cut' else np.repeat(np.repeat(c, TIMES, axis=0), TIMES, axis=1)

    ticks = [c['tick'] for c in cells]
    for t in ticks:
        S.differ([('with', close(t, 0, 'near')), ('without', close(t, 1, 'near'))], f'tick {t}, with and without')
    least = S.differ([(str(t), close(t, 0, 'cut')) for t in ticks], 'the cuts with the mark')
    by = {c['tick']: c for c in cells}
    last_old, first_new = by[t0 - 1], by[t0]
    full = [c['middleChangeOf255'] for c in cells if c['which'] == 'new']
    rest = [c for c in cells if c['tick'] != t0]
    made = R.made_when(head_sha)
    word = lambda c: ('THE OLD MARK' if c['which'] == 'old' else 'THE NEW MARK') + f', tick {c["tick"]}' + (': LAID AGAIN' if c['tick'] == t0 else '')   # noqa: E731
    note = lambda c: (f'stated {c["statedShareOfTheCap"] * 100:.0f} of 100 of the cap; MEASURED on the ring\'s own {c["pxThatDiffer"]} px: the middle move {c["middleChangeOf255"]:g}, the greatest {c["greatestChangeOf255"]} of 255; '   # noqa: E731
                      f'the ring\'s middle {c["middleFittedFromTheStatedPlacePx"][0]:+.1f} px across, {c["middleFittedFromTheStatedPlacePx"][1]:+.1f} px down from the stated place (0 wanted), {c["middleFittedFromThePlaceOfTheStepBeforePx"][0]:+.1f} and {c["middleFittedFromThePlaceOfTheStepBeforePx"][1]:+.1f} from the place of the step before; read on the arcs {", ".join(c["arcsRead"])}')
    rows = [(f'WHAT A PLAYER SEES, the window\'s own size (100 percent), {CUT}x{CUT} px about the place the rules state, every tick. THE GAME AS IT IS.', [(word(by[t]), close(t, 0, 'cut')) for t in ticks]),
            (f'THE ZONE, {TIMES} times the window\'s size, NOT smoothed. WITH the mark.', [(note(by[t]), close(t, 0, 'near')) for t in ticks]),
            ('THE SAME, WITHOUT (the dev page paints the Hunt\'s shapes by nothing).', [(f'tick {t}', close(t, 1, 'near')) for t in ticks]),
            (f'WHERE THE TWO DIFFER on the ring, {TIMES} times: white = the ring\'s own pixels changed by more than {C.SEEN} of 255, grey = changed by less, or a pixel of the band NOT counted as the ring\'s own; black = equal (or off the band).',
             [(f'tick {t}; {by[t]["pxThatDifferInTheZoneOffTheRing"]} px more differ in the zone off the ring (the weapon\'s other paint)', np.repeat(np.repeat(shown[t][4], TIMES, axis=0), TIMES, axis=1)) for t in ticks])]
    m0 = moments[0]
    head = [
        f'WHAT IT IS: a mark of the Wild Hunt (a ring of four arcs at the feet of the foe a falcon marked, laid at the plan\'s most for a ground effect, `weapon_ground_alpha_max`, {cap:g} by name) fades over the last '
        f'{m0["fadeTicks"]} ticks of its life (hunt.ts, MARK.fadeLast, read by name); by the rules a mark laid again is a NEW circle. Here the old mark stood in its fade when the new one was laid on tick {t0}: the last {BEFORE} ticks of the old and the first {AFTER} of the new, every tick. '
        f'{C.LEVELS.get(m0["level"], m0["level"])}, {C.WINDOWS[win]}; the ride: the real rules, the riders\' own rider with the Hunt as his starter, kept alive by the contract\'s switch of a test, seed {m0["seed"]}; NOT a stored ride. '
        f'Of its {book["marksOfTheRide"]} marks {book["laidAgainAtOnce"]} were laid again at once and {book["ofThemWithTheOldInItsFadeAndInView"]} of those while the old one was in its fade and inside the view. '
        f'The stills: the effects\' dev page playing that replay as recorded, of {head_sha[:8]} over main {a.main[:8]} (made {made}); the twin is the same tick with the Hunt\'s shapes painted by nothing. Stills, no film; the other three windows are NOT on this leaf.',
        f'MEASURED on the stills themselves (the ring = the pixels within {C.BAND:g} L of its stated radius in which the still differs from its twin; read back from the drawn picture, not from the state). The twin takes ALL the Hunt\'s paint away, and a falcon\'s dive and its sparks cross the ring here; '
        f'so on every tick the ring is measured on its OWN pixels: those of the band further than {REACH:g} bands from every pixel that differs in the two rims beside the band (out to {RIMS:g} bands from the stated radius), where a paint that crosses the band shows (one lying wholly inside the band would not be caught). THE JUMP: on tick {t0 - 1} (the old mark\'s last) the middle move of a pixel of the ring is '
        f'{last_old["middleChangeOf255"]:g} of 255 and the greatest {last_old["greatestChangeOf255"]}; on tick {t0} (laid again) {first_new["middleChangeOf255"]:g} and {first_new["greatestChangeOf255"]}: '
        f'{first_new["middleChangeOf255"] / last_old["middleChangeOf255"]:.2f} times at the middle in ONE tick; hunt.ts states {last_old["statedShareOfTheCap"] * 100:.0f} of 100 of the cap for the one and {first_new["statedShareOfTheCap"] * 100:.0f} for the other '
        f'({first_new["statedShareOfTheCap"] / last_old["statedShareOfTheCap"]:.2f} times). The middle move over the new mark\'s {AFTER} ticks: {min(full):g} to {max(full):g}; over the old mark\'s {BEFORE}: '
        + ', '.join(f'{c["middleChangeOf255"]:g}' for c in cells if c['which'] == 'old') + f' (stated {", ".join(f"{c["statedShareOfTheCap"] * 100:.0f}" for c in cells if c["which"] == "old")} of 100). '
        f'THE PLACE (the middle of the circle of the stated radius nearest the ring\'s own pixels, against the stated place; 0 wanted): {min(c["middleFittedFromTheStatedPlacePx"][0] for c in cells):+.1f} to {max(c["middleFittedFromTheStatedPlacePx"][0] for c in cells):+.1f} px across, '
        f'{min(c["middleFittedFromTheStatedPlacePx"][1] for c in cells):+.1f} to {max(c["middleFittedFromTheStatedPlacePx"][1] for c in cells):+.1f} px down against the place the scan states for the still\'s own tick. Against the place of the STEP BEFORE (the foe\'s walk on the screen in one step taken back, from the scan), '
        f'on the {len(rest)} ticks but the one it is laid again: {min(c["middleFittedFromThePlaceOfTheStepBeforePx"][0] for c in rest):+.1f} to {max(c["middleFittedFromThePlaceOfTheStepBeforePx"][0] for c in rest):+.1f} px across, {min(c["middleFittedFromThePlaceOfTheStepBeforePx"][1] for c in rest):+.1f} to {max(c["middleFittedFromThePlaceOfTheStepBeforePx"][1] for c in rest):+.1f} px down; '
        f'ON THE TICK IT IS LAID AGAIN ({t0}): {first_new["middleFittedFromThePlaceOfTheStepBeforePx"][0]:+.1f} px across, {first_new["middleFittedFromThePlaceOfTheStepBeforePx"][1]:+.1f} px down. '
        'So a still of this page shows the PLACES of the step before its tick and the paint\'s strength of its own tick, and a mark on its first tick stands at its place of that tick, one step of its foe\'s walk ahead of him, for that one tick; why is UNKNOWN here (the drawing between two steps is not this folder\'s). Where one arc alone is read, the way along that arc is weakly held. '
        f'Own pixels of the ring moved by more than the cap of 255: {sum(c["pxOverTheCapTimes255"] for c in cells)} (0 wanted). Every tick\'s cut with the mark differs from its twin; no two cuts with the mark are equal (the least pair by {least} px).',
        S.LINE, R.GUARD]
    title = 'DUSK KNIGHT. A MARK OF THE WILD HUNT LAID AGAIN WHILE THE OLD ONE FADES, EVERY TICK. a working look, the game as it is (O2559)'
    if ImageDraw.Draw(Image.new('RGB', (8, 8))).textlength(title, font=S.label_font(21, True)) > C.im_width(rows) - 44:
        S.die('the title runs past the leaf')
    im = S.build_sheet(title, head, rows, ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = folder / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - A mark of the Wild Hunt laid again while the old one fades, every tick from {ticks[0]}, with and without, {C.LEVELS.get(m0["level"], m0["level"]).split(" (")[0]}, {C.WINDOWS[win]}, the page of {head_sha[:8]} - main {a.main[:8]}')
    out = {'main': a.main, 'page': head_sha, 'made': made, 'cap': cap, 'picks': {'RIMS': RIMS, 'REACH': REACH, 'LEAST': LEAST, 'SAME': SAME, 'BEFORE': BEFORE, 'AFTER': AFTER, 'CUT': CUT, 'TIMES': TIMES, 'ZONE': C.ZONE[HUNT], 'BAND': C.BAND, 'SEEN': C.SEEN, 'EDGE': C.EDGE},
           'ride': {k: book[k] for k in ('marksOfTheRide', 'laidAgainAtOnce', 'ofThemWithTheOldInItsFadeAndInView')}, 'moments': moments, 'cells': cells, 'leastPxBetweenTwoCutsWith': least, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / f'renew-{win}-{head_sha[:8]}.measures.json'
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    for c in cells:
        print(c['tick'], c['which'], c['pxThatDifferOnTheWholeBand'], c['pxThatDifferInTheRimsBesideTheBand'], c['statedShareOfTheCap'], c['pxThatDiffer'], c['middleChangeOf255'], c['greatestChangeOf255'], c['meanChangeOf255'], c['middleFittedFromTheStatedPlacePx'], c['middleFittedFromThePlaceOfTheStepBeforePx'], c['arcsRead'], c['pxThatDifferInTheZoneOffTheRing'], c['bodiesNear'], c['dangerMarksOverIt'])
    print(json.dumps(out['leaf']))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    p = sub.add_parser('pick')
    p.add_argument('scan')
    p.add_argument('--out', required=True)
    s = sub.add_parser('sheet')
    s.add_argument('--dir', required=True)
    s.add_argument('--main', required=True)
    s.add_argument('--look', action='store_true')
    s.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    if a.cmd == 'pick':
        pick(a.scan, a.out)
    else:
        sheet(a)


if __name__ == '__main__':
    main()
