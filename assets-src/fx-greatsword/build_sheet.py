"""
WHERE THE KNIGHT'S OWN WEAPONS STRIKE, THE BUILD: THE GAME BEFORE BESIDE THE BUILD, ONE SHEET OF SIX PAGES.

The lead's ruling of Dec 6, 2026, 10:35 AM MT: "(a) GREATSWORD: YES, the stronger fill 0.32, under the bodies and under every danger mark, its two
sides softened until no ruled line shows at 300 percent, whole from the first live step and gone with the cut's light, never after it. BOUND: it
must not read as a danger mark: no rim, no red, the cut's own pale steel. Red first; then a sheet AND a film at true speed in the computer's and
the upright phone's window before I call the look settled. (b) LANCE: YES, the held light as a pale band of the lane's own width, with this BOUND
...: the band lies in the world where the thrust was live at its last live step and does NOT turn or travel with him afterwards; it fades over the
kept steps; no stronger than the Greatsword's fill."

THE STILLS (src/world/effects/dev/still.mjs --reach, the dev page of agent/world-effects with the build in the tree; no interface), into
out/work/build_<w|p>_<dark|pale>, the same ride and the same blow as the first sheet's (reach_sheet.py):
  --windows <wide|phoneUpright> --level <1.1|1.5> --zoom 0.75 --starter <weapon> --meet 900 --reach <weapon> --reachfrom 900 --packed <pack>
  greatsword     --reachages 1,4,8,10,12,14 --reachnear 2.2 --reachcrowd 7                          --reachstate today|ground|none
  knight_lance   --reachages 3,8,13,15,17,18,19,20,22 --reachnear 2.8 --reachcrowd 6 --reachphase tell  --reachstate today|none
`ground`: the page's stand-in for the scene's ordered row (a twin of the Greatsword's sector listed on the ground under the marks with the word
`reach` for its state, handed to the game's own painter of the fill). The Lance's band needs no stand-in: it is laid for the lane's own item.
BEFORE: for the Greatsword the build's own `today` (no item of the state `reach` is listed, so the game lays the cut alone; its bytes are checked
against the first sheet's `today`); for the Lance the first sheet's `today` of out/work/reach_<w|p>_<dark|pale> (the tree of df582a1a, before
the band). THE FIRST SHEET'S RULED FILL: its `strong` stills (0.32 in three layers, each a step), set beside the build at 300 percent.

THE SCRIPT PROVES BEFORE IT WRITES, on the stills: every state found the same blow and drew the knight at the same pixel at every step; every
still set beside another differs from it on the cut shown but for the pairs it NAMES as ONE PICTURE (a pair that must differ and does not kills
it, and so does a pair that must be one and is not); and it reads back from the DRAWN stills the wedge (radius, half angle, paint outside), the
fill's strength against the ruled trial's, the greatest step between two neighbouring pixels at its sides and rim against the hard-sided
trial's, its colour, what it changes on the bodies, that it is gone with the cut's light; the band's width and length against the lane's, its
place in the world step by step against the knight's, its strength against the fill's, its fade and its end.

Run from the repo's root:  DK_MAIN=<main's first eight> python3 assets-src/fx-greatsword/build_sheet.py     (DK_LOOK=1: the pages to
/tmp/build/pages as png, no faults read, nothing written to proof/)
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import reach_sheet as R  # noqa: E402

S, ROOT, WORK = R.S, R.ROOT, R.WORK
FLOORS = R.FLOORS
NAME = dict((k, v) for k, v, _ in FLOORS)
STEEL = np.array([0xe4, 0xec, 0xf6], float)   # the fill's colour (src/world/effects/reach.ts, REACH.colour): read here only to turn a rise into a strength
G_AGES = (1, 4, 8, 10, 12, 14)
G_ROWS = (1, 4, 8, 10, 12, 14)
G_NOTES = {1: 'the cut\'s first tick', 4: 'half way', 8: 'its last live tick', 10: 'two steps after: the cut\'s light going out', 12: 'four steps after', 14: 'six steps after'}
L_AGES = (3, 8, 13, 15, 17, 18, 19, 20, 22)
L_ROWS = (3, 8, 13, 15, 17, 18)
L_NOTES = {3: 'the tell (before the blow)', 8: 'the thrust, live', 13: 'its last live tick', 15: '2 after its end', 17: '4 after', 18: '5 after', 19: '6 after: the last kept step', 20: '7 after', 22: '9 after'}


def load(kind, win, floor, look, state):
    p = WORK / f'{kind}_{S.SHORT[win]}_{floor}' / f'reach-{win}-{look}-{state}.json'
    if not p.exists():
        S.die(f'{p} is not made')
    return json.loads(p.read_text())


def same(js, where, ages):
    """Every state found the same blow and drew the knight at the same pixel at every step named."""
    first = next(iter(js.values()))
    for s, j in js.items():
        if j['began'] != first['began']:
            S.die(f'{where}: the state {s} found another blow than {next(iter(js))}')
        for age in ages:
            got = [x for x in j['stills'] if x['age'] == age]
            if not got:
                continue
            a, b = got[0], R.still(first, age)
            if (a['tick'], a['step']) != (b['tick'], b['step']) or a['drawn']['knight'] != b['drawn']['knight']:
                S.die(f'{where}: the state {s} drew step {age} at another tick or the knight at another pixel')


def has(j, age):
    return any(x['age'] == age for x in j['stills'])


def box_of(js, look, ages):
    """The box, about the knight's drawn point, that holds him and every shape of the weapon the page drew, at every step of the sheet."""
    xs, ys = [], []
    j = next(iter(js.values()))
    L = j['pxPerL']
    for age in ages:
        st = R.still(j, age)
        k = st['drawn']['knight']
        xs += [-0.8 * L, 0.8 * L]
        ys += [-1.25 * L, 0.45 * L]
        for i in R.items(st, look):
            if i['shape'] == 'sector':
                n = 24
                pts = [(i['px'], i['py'])] + [(i['px'] + i['sizePx'] * math.cos(i['angle'] + i['arc'] * (2 * t / n - 1)), i['py'] + i['sizePx'] * math.sin(i['angle'] + i['arc'] * (2 * t / n - 1))) for t in range(n + 1)]
            else:
                r = i['sizePx']
                pts = [(i['px'] - r, i['py'] - r), (i['px'] + r, i['py'] + r), (i['p2x'] - r, i['p2y'] - r), (i['p2x'] + r, i['p2y'] + r)]
            xs += [p[0] - k['px'] for p in pts]
            ys += [p[1] - k['py'] for p in pts]
    m = 0.3 * L
    return min(xs) - m, min(ys) - m, max(xs) + m, max(ys) + m


def ramp(alpha, mask, depth, reach=30, least=0.25):
    """How a strength comes up from an edge, a pixel of depth at a time (depth: pixels inside the rules' edge): at each depth the strength of the
    clearest floor there (the ninth tenth of its pixels by strength: blood, sparks and dust lie over many of them and hide the fill), where it
    stands deep inside, the greatest step between two neighbouring depths, and over how many pixels it comes from a tenth to nine tenths of that."""
    mids = []
    for k in range(-3, reach):
        m = mask & (depth >= k) & (depth < k + 1)
        mids.append(float(np.percentile(alpha[m], 90)) if int(m.sum()) >= 8 else None)
    got = [v for v in mids if v is not None]
    if len(got) < 12:
        return None
    top = float(np.median(got[-8:]))
    if top < least:
        return None  # the whole fill does not show there (bodies, blood or sparks over it): no reading
    steps = [abs(b - a) for a, b in zip(mids, mids[1:]) if a is not None and b is not None]
    lo = next((k for k, v in enumerate(mids) if v is not None and v >= 0.1 * top), None)
    hi = next((k for k, v in enumerate(mids) if v is not None and v >= 0.9 * top), None)
    return {'stands_at': round(top, 3), 'greatest_step_a_px': round(max(steps), 3), 'px_from_a_tenth_to_nine_tenths': None if lo is None or hi is None else hi - lo, 'depths_read': len(got)}


def strength(on, base):
    """The strength a pale steel laid over `base` would need to give `on`, by the blue (the channel the steel is farthest from the floors in)."""
    den = STEEL[2] - base[..., 2]
    return (on[..., 2] - base[..., 2]) / np.where(den > 40, den, np.inf)


def measure_great(win, floor, js, old):
    out = {}
    L = js['today']['pxPerL']
    same_bytes = 0
    for age in G_AGES:
        st = {s: R.still(js[s], age) for s in js}
        if has(old['today'], age):
            if R.still(old['today'], age)['sha256'] != st['today']['sha256']:
                S.die(f'greatsword {win} {floor} step {age}: the build\'s picture with no reach listed is not the first sheet\'s today, byte for byte')
            same_bytes += 1
        a = {s: R.pic(st[s]).astype(float) for s in js}
        it = R.items(st['today'], 'greatsword')
        cut_px = int((np.abs(a['today'] - a['none']).max(axis=2) > 0).sum())
        ch = np.abs(a['ground'] - a['today']).max(axis=2) > R.FILL_OVER
        any_ch = int((np.abs(a['ground'] - a['today']).max(axis=2) > 0).sum())
        m = {'tick': st['today']['tick'], 'step': st['today']['step'], 'stood': st['today']['stood'], 'listed': len(it), 'the_cuts_paint_px': cut_px, 'the_fill_px': any_ch}
        if any_ch and not cut_px:
            S.die(f'greatsword {win} {floor} step {age}: the fill is laid where the cut lays no paint: it must be gone with the cut\'s light')
        if it and any_ch:
            i = it[0]
            ideal, r, da = R.sector_mask(a['today'].shape[:2], i)
            n = int(ch.sum())
            m['changed_px'] = n
            m['outside_the_wedge_px'] = int((ch & ~ideal).sum())
            if n:
                m['radius_px'] = round(float(r[ch].max()), 2)
                m['radius_wanted_px'] = round(i['sizePx'], 2)
                m['radius_offset_L'] = round((float(r[ch].max()) - i['sizePx']) / L, 3)
                far = ch & (r > 0.35 * i['sizePx'])
                m['half_angle_deg'] = round(math.degrees(float(da[far].max())), 2) if far.any() else None
                m['half_angle_wanted_deg'] = round(math.degrees(i['arc']), 2)
                rise = (a['ground'] - a['today'])[ch].mean(axis=0)
                m['mean_rise_rgb'] = [round(float(v), 2) for v in rise]
                if not (rise[0] <= rise[2]):
                    S.die(f'greatsword {win} {floor} step {age}: the fill adds more red than blue')
            # the floor in the wedge: where the cut lays no paint (today's picture is the picture with no cut)
            bare = np.abs(a['today'] - a['none']).max(axis=2) == 0
            al = strength(a['ground'], a['today'])
            core = bare & (r < 0.8 * i['sizePx']) & (r > 0.3 * i['sizePx']) & (da < i['arc'] - 0.25) & (al > 0.02)
            if core.any():
                m['strength_on_the_floor_median'] = round(float(np.median(al[core])), 4)
            so = R.pic(R.still(old['strong'], age)).astype(float) if has(old['strong'], age) else None
            # the two edges, read on the floor: the sides at 0.45 to 0.9 of the radius (depth: pixels inside the rules' side), the rim off the sides
            # (read where the floor shows: where the first sheet's whole wedge changed the picture, so no body, blood or spark lies over it)
            shows = bare & (np.abs(so - a['today']).max(axis=2) > 6) if so is not None else bare
            # the sides are softened by an ANGLE, so the pixels they come up over grow with the way out: read near the knight and far from him apart
            near_mask = bare & (r > 0.2 * i['sizePx']) & (r < 0.4 * i['sizePx'])
            far_mask = bare & (r > 0.5 * i['sizePx']) & (r < 0.8 * i['sizePx'])
            side_depth = r * (i['arc'] - da)
            rim_mask = shows & (da < i['arc'] - 0.3)
            rim_depth = i['sizePx'] - r
            m['the_side_near_him'] = ramp(al, near_mask, side_depth, 24)
            m['the_side_far_out'] = ramp(al, far_mask, side_depth, 40)
            m['the_rim'] = ramp(al, rim_mask, rim_depth, 40)
            if so is not None:
                alo = strength(so, a['today'])
                m['the_first_sheets_side_near_him'] = ramp(alo, near_mask, side_depth, 24)
                m['the_first_sheets_side_far_out'] = ramp(alo, far_mask, side_depth, 40)
                m['the_first_sheets_rim'] = ramp(alo, rim_mask, rim_depth, 40)
                core_o = bare & (r < 0.8 * i['sizePx']) & (r > 0.3 * i['sizePx']) & (da < i['arc'] - 0.25) & (alo > 0.02)
                if core_o.any():
                    m['the_ruled_trials_strength_on_the_floor_median'] = round(float(np.median(alo[core_o])), 4)
                fl = bare & (r < 0.8 * i['sizePx']) & (r > 0.3 * i['sizePx']) & (da < i['arc'] - 0.25) & (np.abs(so - a['today']).max(axis=2) > 6)
                if fl.any():
                    m['rise_on_the_floor_rgb'] = [round(float(v), 2) for v in (a['ground'] - a['today'])[fl].mean(axis=0)]
                    m['the_ruled_trials_rise_rgb'] = [round(float(v), 2) for v in (so - a['today'])[fl].mean(axis=0)]
                    m['floor_px_read'] = int(fl.sum())
            # the bodies in the wedge: how much of each body's middle the fill changes
            under, under_o, n = 0, 0, 0
            for b in st['today']['bodies']:
                bx, by, br = b['px'], b['py'] - b['rPx'], 0.45 * b['rPx']
                if math.hypot(bx - i['px'], by - i['py']) > i['sizePx'] - b['rPx'] or abs((math.atan2(by - i['py'], bx - i['px']) - i['angle'] + math.pi) % (2 * math.pi) - math.pi) > i['arc'] - 0.2:
                    continue
                yy, xx = np.mgrid[int(by - br):int(by + br) + 1, int(bx - br):int(bx + br) + 1]
                disc = (xx - bx) ** 2 + (yy - by) ** 2 <= br * br
                bx_ = (slice(int(by - br), int(by + br) + 1), slice(int(bx - br), int(bx + br) + 1))
                under += int(((np.abs(a['ground'][bx_] - a['today'][bx_]).max(axis=2) > R.FILL_OVER) & disc).sum())
                if so is not None:
                    under_o += int(((np.abs(so[bx_] - a['today'][bx_]).max(axis=2) > R.FILL_OVER) & disc).sum())
                n += int(disc.sum())
            m['bodies_middles_px'] = n
            m['bodies_middles_changed_px'] = under
            m['bodies_middles_changed_by_the_ruled_trial_px'] = under_o if so is not None else None
        out[age] = m
    out['today_is_the_first_sheets_today_byte_for_byte'] = same_bytes
    return out


def world(st, px, py, L):
    r = st['rider']
    return r['x'] + (px - r['px']) / L, r['y'] + (py - r['py']) / L


def measure_lance(win, floor, js, old):
    out = {}
    L = js['today']['pxPerL']
    for age in L_AGES:
        st = {s: R.still(js[s], age) for s in js}
        a = {s: R.pic(st[s]).astype(float) for s in js}
        its = R.items(st['today'], 'knight_lance', False)
        m = {'tick': st['today']['tick'], 'listed': [(i['state'], 'kept' if 'endAt' in i else 'by the rules') for i in its], 'the_knight_in_the_world_L': [round(st['today']['rider']['x'], 3), round(st['today']['rider']['y'], 3)]}
        m['build_differs_from_none_px'] = int((np.abs(a['today'] - a['none']).max(axis=2) > 0).sum())
        before = R.pic(R.still(old['today'], age)).astype(float) if has(old['today'], age) else None
        base = before if before is not None else a['none']
        m['read_against'] = 'the game before' if before is not None else 'the picture with no Lance paint'
        d = np.abs(a['today'] - base).max(axis=2)
        m['band_px'] = int((d > 0).sum())
        live = [i for i in its if i['state'] != 'tell']
        if live and (d > R.FILL_OVER).any():
            i = live[0]
            ux, uy = i['p2x'] - i['px'], i['p2y'] - i['py']
            n = math.hypot(ux, uy)
            ux, uy = ux / n, uy / n
            ys, xs = np.nonzero(d > R.FILL_OVER)
            al = (xs - i['px']) * ux + (ys - i['py']) * uy
            la = -(xs - i['px']) * uy + (ys - i['py']) * ux
            m['along_the_lane_L'] = [round(float(al.min()) / L, 3), round(float(al.max()) / L, 3)]
            m['the_lane_along_L'] = [0.0, round(n / L, 3)]
            m['half_width_px'] = round(float(np.abs(la).max()), 2)
            m['half_width_wanted_px'] = round(i['sizePx'], 2)
            m['half_width_offset_L'] = round((float(np.abs(la).max()) - i['sizePx']) / L, 3)
            w = d[ys, xs]
            cx, cy = float((xs * w).sum() / w.sum()), float((ys * w).sum() / w.sum())
            m['band_middle_in_the_world_L'] = [round(v, 3) for v in world(st['today'], cx, cy, L)]
            m['lane_px'] = [round(i['px'], 2), round(i['py'], 2), round(i['p2x'], 2), round(i['p2y'], 2)]
            m['px_per_L'] = L
            m['lane_angle_drawn'] = i['angle']
            if age > 13:
                m['floor_shift_px_since_13'] = list(floor_shift(R.pic(R.still(js['none'], 13)), R.pic(R.still(js['none'], age))))
            m['lane_listed_in_the_world_L'] = [round(v, 3) for v in world(st['today'], i['px'], i['py'], L) + world(st['today'], i['p2x'], i['p2y'], L)]
            yy, xx = np.mgrid[0:d.shape[0], 0:d.shape[1]]
            al2 = (xx - i['px']) * ux + (yy - i['py']) * uy
            la2 = np.abs(-(xx - i['px']) * uy + (yy - i['py']) * ux)
            core = (al2 > 0.15 * n) & (al2 < 0.6 * n) & (la2 < 0.3 * i['sizePx']) & (np.abs(base - a['none']).max(axis=2) == 0)
            s_ = strength(a['today'], base)
            if core.any():
                m['strength_on_the_floor_median'] = round(float(np.median(s_[core])), 4)
                m['floor_px_read'] = int(core.sum())
            edge = (al2 > 0.1 * n) & (al2 < 0.8 * n) & (np.abs(base - a['none']).max(axis=2) == 0)
            m['the_side'] = ramp(s_, edge, i['sizePx'] - la2, int(i['sizePx']), 0.1)
        out[age] = m
    if out[3]['band_px']:
        S.die(f'knight_lance {win} {floor}: the build lays paint in the tell that the game before did not (nothing before the blow)')
    if not out[19]['build_differs_from_none_px']:
        S.die(f'knight_lance {win} {floor}: the last kept step lays no paint')
    for g in (20, 22):
        if out[g]['build_differs_from_none_px']:
            S.die(f'knight_lance {win} {floor}: paint after the last kept step (step {g})')
    return out


def floor_shift(a, b, most=24):
    """How many whole pixels the floor of picture `b` lies from the floor of picture `a` (the view's travel between two stills), found on the
    pictures themselves: the shift within `most` pixels each way at which the two differ the least (every fourth pixel; the floor fills the window,
    so the bodies that move on it do not carry the answer)."""
    ga, gb = a[::4, ::4].astype(np.float32).mean(axis=2), b[::4, ::4].astype(np.float32).mean(axis=2)
    h, w = ga.shape
    q = most // 4 + 1
    coarse = min(((float(np.abs(ga[q + dy:h - q + dy, q + dx:w - q + dx] - gb[q:h - q, q:w - q]).mean()), dx * 4, dy * 4) for dy in range(-q, q + 1) for dx in range(-q, q + 1)))
    fa, fb = a[:, :, 1].astype(np.float32), b[:, :, 1].astype(np.float32)
    H, W = fa.shape
    m = most + 8
    best = min(((float(np.abs(fa[m - dy:H - m - dy:3, m - dx:W - m - dx:3] - fb[m:H - m:3, m:W - m:3]).mean()), dx, dy)
                for dy in range(-coarse[2] - 4, -coarse[2] + 5) for dx in range(-coarse[1] - 4, -coarse[1] + 5)))
    return best[1], best[2], round(best[0], 2)


def probe_line():
    """THE PROBE of the in-between: the same Lance blow on the computer's darkest floor drawn at the END of the in-between (--reachalpha 1), read on
    its json: the lane's near end against the knight's drawn place at the last live step (13) and at the kept steps where the rules have him at the
    same place as at 13. Dies if the probe is not made or shows a step."""
    f = WORK / 'probe_alpha1' / 'reach-wide-knight_lance-today.json'
    if not f.exists():
        S.die(f'the probe is not made: {f} (RECIPE.md)')
    j = json.loads(f.read_text())
    if j.get('alpha') != 1:
        S.die('the probe is not drawn at the end of the in-between')
    by = {s['age']: s for s in j['stills']}
    r13 = by[13]['rider']
    out = []
    for g in (13, 15, 17, 18):
        st = by[g]
        i = [x for x in st['drawn']['items'] if x['look'] == 'knight_lance' and x['state'] == 'live'][0]
        k = st['drawn']['knight']
        stands = math.hypot(st['rider']['x'] - r13['x'], st['rider']['y'] - r13['y'])
        out.append((g, round(math.hypot(i['px'] - k['px'], i['py'] - k['py']), 2), round(stands, 3)))
    same_place = [o for o in out if o[2] <= 0.002]
    if len(same_place) < 3 or max(o[1] for o in same_place) > 0.5:
        S.die(f'the probe shows a step between the live lane and the kept one: {out}')
    return ('THE PROBE, MEASURED (the same blow, the computer\'s window, the darkest floor, drawn at the END of the in-between; tree of the merge aa5b92a9, main 7e5612b0; one window and one floor only): '
            + '; '.join(f'step {g}: the lane\'s near end {d} px from his drawn place, the rules have him {w} L from where he stood at step 13' for g, d, w in out)
            + '. Where he stands where he stood, the kept lane begins at him to a fifth of a pixel, as the live lane did: no step at the hand-over. Where he has gone on (a tick of his ride), the lane has stayed. What the game\'s own loop draws between two ticks is not read here: UNKNOWN until a play review or a still by the capture builder\'s door.')


def held(m):
    """THE BOUND of the band: it lies where the thrust was live at its last live step and neither turns nor travels after. Read on the PICTURES:
    the lane the scene lists at each kept step, in pixels, less the floor's own travel (floor_shift), against the lane of the first kept still
    (15) and against the lane of the last live still (13). Dies if a kept lane's near end lies over three pixels, or its far end over five, from the first kept one (each floor's travel is read to a whole pixel; the view rolls with the shake), or over a
    tick of his ride from the last live one."""
    kept = [g for g in (15, 17, 18, 19) if 'lane_px' in m[g]]
    if len(kept) != 4:
        S.die('the band is not read at every kept step')

    def off(g, base, shift0, far=False):
        dx, dy = m[g]['floor_shift_px_since_13'][0] - shift0[0], m[g]['floor_shift_px_since_13'][1] - shift0[1]
        a, b = m[g]['lane_px'], m[base]['lane_px']
        return math.hypot(a[2] - dx - b[2], a[3] - dy - b[3]) if far else math.hypot(a[0] - dx - b[0], a[1] - dy - b[1])

    L = m[13]['px_per_L']
    s15 = m[15]['floor_shift_px_since_13']
    among = [off(g, 15, s15) for g in (17, 18, 19)]
    among_far = [off(g, 15, s15, True) for g in (17, 18, 19)]
    since = [off(g, 13, (0, 0)) for g in kept]
    went = [math.hypot(m[g]['floor_shift_px_since_13'][0], m[g]['floor_shift_px_since_13'][1]) for g in kept]
    rolls = [m[g]['lane_angle_drawn'] for g in [13] + kept]
    if max(among) > 3 or max(among_far) > 5:
        S.die(f'a kept lane lies {max(among)} px (its near end) or {max(among_far)} px (its far end) on the floor from the first kept one')
    if max(since) > 0.1 * L:
        S.die(f'a kept lane lies {max(since)} px on the floor from the last live one')
    return (f'HELD ON THE FLOOR, read on the pictures (the floor\'s own travel between two stills is found by laying them over each other, to a whole pixel; the view follows him and shakes): from the last live step (13) to steps 15, 17, 18 and 19 the floor went {[round(v, 1) for v in went]} px across the window. '
            f'AMONG THE KEPT STEPS the lane, less the floor\'s travel, lies {[round(v, 2) for v in among]} px at its near end and {[round(v, 2) for v in among_far]} px at its far end from where it lay at step 15 ({round(max(among) / L, 3)} and {round(max(among_far) / L, 3)} L at the most; 0 wanted; a tick of this knight\'s ride is {round(max(since), 1)} px): it stays with the floor. The far end\'s rest is the view\'s own roll under the shake, which the laying-over does not take out (the view\'s roll at steps 13, 15, 17, 18, 19, read as the angle the lane\'s item is drawn at: {[round(v, 4) for v in rolls]} rad, and the lane\'s far end turns by just that between two stills; the shake is the build team\'s). '
            f'AGAINST THE LAST LIVE STILL its near end lies {[round(v, 2) for v in since]} px ({round(max(since) / L, 3)} L at the most): a tick of this knight\'s ride. WHY: these stills and the films are drawn at the START of the in-between of two ticks (still.mjs, --reachalpha, 0 unless asked), so a body is drawn where it stood a tick before; the live lane rides at his drawn place and the kept lane lies where the rules had it. ' + probe_line() + ' '
            f'The band drawn keeps the lane\'s half width and its ends at each of those steps (above). The scene builder\'s test holds that a kept lane neither travels nor turns (tests/scenes/level/lance-lane-kept.test.ts on his branch; STATED by him, not run by me).')


def grid_of(js_by_floor, look, cols_of, rows, notes, must, one, closes):
    """The page's grid. cols_of(floor) -> [(head, state key)]; js_by_floor[floor][state key] a json or None."""
    floors = list(js_by_floor)
    boxes = {f: box_of({'x': next(v for v in js_by_floor[f].values() if v)}, look, rows) for f in floors}
    col_w = int(math.ceil(max(b[2] - b[0] for b in boxes.values())))
    col_w += (-col_w) % 3
    tile_h = int(math.ceil(max(b[3] - b[1] for b in boxes.values())))
    cols = [f'{NAME[f]}: {h}' for f in floors for h, _ in cols_of(f)]
    grid, least, equal = [], None, []
    plan = [(a, 1, None) for a in rows] + [(a, 3, where) for a, where in closes]
    for age, times, where in plan:
        tiles, said = [], []
        for f in floors:
            b = boxes[f]
            pics = []
            for _, key in cols_of(f):
                j = js_by_floor[f][key]
                if j is None or not has(j, age):
                    pics.append((key, None))
                    continue
                st = R.still(j, age)
                k = st['drawn']['knight']
                if times == 1:
                    t = R.cut(R.pic(st), k['px'] + (b[0] + b[2]) / 2, k['py'] + (b[1] + b[3]) / 2, col_w, tile_h)
                else:
                    mx, my = where(f, age)
                    c = R.cut(R.pic(st), mx, my, col_w // 3, min(tile_h, int(col_w * 0.8)) // 3)
                    t = np.asarray(Image.fromarray(c).resize((c.shape[1] * 3, c.shape[0] * 3), Image.NEAREST))
                pics.append((key, t))
            shape = next(t.shape for _, t in pics if t is not None)
            for x in range(len(pics)):
                for y in range(x + 1, len(pics)):
                    if pics[x][1] is None or pics[y][1] is None:
                        continue
                    n = int(np.any(pics[x][1] != pics[y][1], axis=2).sum())
                    pair = (pics[x][0], pics[y][0])
                    if n == 0:
                        if age in must.get(pair, ()):
                            S.die(f'{look} {f} step {age}: {pair[0]} and {pair[1]} are equal pixel for pixel on the cut shown, and the sheet sets them side by side as two')
                        said.append(f'{f}: {pair[0]} = {pair[1]}')
                        equal.append((f, age, times, pair[0], pair[1]))
                    else:
                        if age in one.get(pair, ()) and times == 1:
                            S.die(f'{look} {f} step {age}: {pair[0]} and {pair[1]} must be one picture and differ in {n} pixels')
                        least = n if least is None else min(least, n)
            for _, t in pics:
                if t is None:
                    t = np.zeros(shape, np.uint8)
                    t[:] = S.GREY
                tiles.append(t)
        label = (f'step {age}' if times == 1 else f'step {age} at 300 percent') + f'\n{notes[age] if times == 1 else where.__doc__}' + ''.join(f'\nONE PICTURE, {x}' for x in said)
        grid.append((label, tiles))
    return cols, col_w, grid, least, equal


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    if not (ROOT / 'src/world/effects/reach.ts').exists():
        S.die('src/world/effects/reach.ts is not in the tree: this sheet is of the build')
    faults = {}
    if not S.LOOK:
        ff = HERE / 'faults' / 'build.txt'
        if not ff.exists():
            S.die('faults/build.txt is not written: look at the pages first (DK_LOOK=1)')
        for l in ff.read_text().split('\n'):
            if l.strip():
                key, _, text = l.partition('|')
                faults.setdefault(key.strip(), []).append(text.strip())
    measures = {}
    pages = []
    great_strength = {}
    # THE GREATSWORD: a page a window and a floor
    for win in S.WINDOWS:
        for f in ('dark', 'pale'):
            js = {s: load('build', win, f, 'greatsword', s) for s in ('today', 'ground', 'none')}
            old = {s: load('reach', win, f, 'greatsword', s) for s in ('today', 'strong')}
            same({**js, 'the first sheet\'s today': old['today'], 'the first sheet\'s ruled fill': old['strong']}, f'greatsword {win} {f}', G_AGES)
            M = measure_great(win, f, js, old)
            great_strength[(win, f)] = M[1].get('strength_on_the_floor_median')
            L = js['today']['pxPerL']

            def clearest(age, places, js=js, old=old):
                """Of the places given, the one where the most of the first sheet's fill shows on the floor (so where an edge of it can be read at all)."""
                t, n, o = (R.pic(R.still(j, age)).astype(float) for j in (js['today'], js['none'], old['strong']))
                shows = (np.abs(t - n).max(axis=2) == 0) & (np.abs(o - t).max(axis=2) > 6)
                best = None
                for mx, my in places:
                    x0, y0 = int(mx) - 60, int(my) - 50
                    c = int(shows[max(0, y0):y0 + 100, max(0, x0):x0 + 120].sum())
                    if best is None or c > best[0]:
                        best = (c, mx, my)
                return best[1], best[2]

            def side(_f, age, js=js):
                """the wedge's side where the most of the fill shows on the floor"""
                i = R.items(R.still(js['today'], age), 'greatsword')[0]
                return clearest(age, [(i['px'] + q * i['sizePx'] * math.cos(i['angle'] + sgn * i['arc']), i['py'] + q * i['sizePx'] * math.sin(i['angle'] + sgn * i['arc']))
                                      for sgn in (-1, 1) for q in (0.4, 0.5, 0.6, 0.7, 0.8, 0.9)])

            def rim(_f, age, js=js):
                """the wedge's rim where the most of the fill shows on the floor"""
                i = R.items(R.still(js['today'], age), 'greatsword')[0]
                return clearest(age, [(i['px'] + i['sizePx'] * math.cos(i['angle'] + q * i['arc']), i['py'] + i['sizePx'] * math.sin(i['angle'] + q * i['arc']))
                                      for q in (-0.85, -0.7, -0.55, -0.4, -0.25, -0.1, 0.1, 0.25, 0.4, 0.55, 0.7, 0.85)])

            cols_of = lambda _f: [('BEFORE: the game today, the cut alone', 'before'), ('THE BUILD: the wedge filled under the bodies, its sides and rim soft', 'the build'), ('THE FIRST SHEET\'S RULED FILL: 0.32 in three layers, each a step', 'the ruled trial')]
            cols, col_w, grid, least, equal = grid_of({f: {'before': js['today'], 'the build': js['ground'], 'the ruled trial': old['strong']}}, 'greatsword', cols_of, G_ROWS, G_NOTES,
                                                      {('before', 'the build'): (1, 4, 8), ('the build', 'the ruled trial'): (1, 4, 8)}, {('before', 'the build'): (14,)}, [(1, side), (1, rim)])
            a1, a10 = M[1], M[10]
            b = js['today']['began']
            foot = [f'{NAME[f]}, MEASURED ON THE STILLS (the blow began at tick {b["tick"]}; the fill is what the build changes in the game\'s picture of before). THE WEDGE at step 1: radius {a1["radius_px"]} px against the rules\' {a1["radius_wanted_px"]} (offset {a1["radius_offset_L"]} L, 0 wanted, minus is inside); half angle {a1["half_angle_deg"]} degrees against {a1["half_angle_wanted_deg"]}; pixels changed outside the wedge {a1["outside_the_wedge_px"]}. '
                    f'ITS STRENGTH on the floor where the cut lays no paint ({a1.get("floor_px_read")} px), mean rise of red, green, blue of 255: the build {a1.get("rise_on_the_floor_rgb")}, the ruled trial {a1.get("the_ruled_trials_rise_rgb")}; at step 10, going out: the build {a10.get("rise_on_the_floor_rgb")}, the trial {a10.get("the_ruled_trials_rise_rgb")}. Blue most, red least: no red. '
                    f'NO RULED LINE, read on the floor at step 1 (the fill\'s strength on the clearest floor, a pixel of depth inside the rules\' edge at a time: where it stands deep inside, its greatest step from one pixel to the next, the pixels it comes up over; None: too little floor shows there to read). The sides are softened by an angle, so they come up over more pixels the further out. A SIDE NEAR HIM (0.2 to 0.4 of the radius): the build {a1.get("the_side_near_him")}, the first sheet\'s fill {a1.get("the_first_sheets_side_near_him")}. A SIDE FAR OUT (0.5 to 0.8 of the radius): the build {a1.get("the_side_far_out")}, the first sheet\'s {a1.get("the_first_sheets_side_far_out")}. THE RIM: the build {a1.get("the_rim")}, the first sheet\'s {a1.get("the_first_sheets_rim")}. Where the floor shows, the middle of the fill stands at {a1.get("strength_on_the_floor_median")} (the first sheet\'s 0.32: {a1.get("the_ruled_trials_strength_on_the_floor_median")}). '
                    f'UNDER THE BODIES: in the middles of the bodies that stand in the wedge ({a1.get("bodies_middles_px")} px, their soft shadows and the floor between their limbs with them) the build changes {a1.get("bodies_middles_changed_px")} px, the first sheet\'s fill under the bodies {a1.get("bodies_middles_changed_by_the_ruled_trial_px")} px. '
                    + 'GONE WITH THE CUT\'S LIGHT: ' + '; '.join(f'step {g} (tick {M[g]["tick"]}, the world stood {M[g]["stood"]} of the steps) the cut\'s paint {M[g]["the_cuts_paint_px"]} px, the fill {M[g]["the_fill_px"]} px' for g in G_AGES) + '. '
                    f'WITH NO REACH LISTED THE BUILD IS THE GAME OF BEFORE: {M["today_is_the_first_sheets_today_byte_for_byte"]} of {sum(1 for g in G_AGES if has(old["today"], g))} stills byte for byte the first sheet\'s today.']
            for edge in ('the_side_near_him', 'the_side_far_out', 'the_rim'):
                if a1.get(edge) is not None and a1[edge]['greatest_step_a_px'] > 0.5 * a1[edge]['stands_at']:
                    S.die(f'greatsword {win} {f}: {edge} of the build comes up by over half of the fill in one pixel: {a1.get(edge)}')
            j0 = js['today']
            title = f'Where his weapons strike, THE BUILD, the Greatsword: before beside the build, {NAME[f].lower()}, {S.WINDOWS[win]}'
            head = [S.LINE,
                    f'THE BUILD ({sha()} on agent/world-effects; the lead\'s ruling of Dec 6, 2026, 10:35 AM MT). Main {S.MAIN} in the branch; the dev page, no interface; {S.WINDOWS[win]} {j0["width"]}x{j0["height"]}, the level\'s start view 0.75 ({round(L, 2)} px a L), seed {j0["seed"]}; {NAME[f].lower()} ({dict((k, w) for k, _, w in FLOORS)[f]}).',
                    'THE SAME BLOW AS THE FIRST SHEET\'S: the page\'s own rider with the weapon from the start, steered at the nearest bodies from tick 900, kept alive by the contract\'s test switch; the first cut that began with a crowd in its reach (MEASURED: every state found the same tick and drew the knight at the same pixel at every step). The rows are STEPS of the rules after the blow began.',
                    'WHAT IS THE GAME\'S AND WHAT IS A STAND-IN: the fill is the game\'s own painter (src/world/effects/reach.ts, greatswordReach), laid for an item of the state `reach`. The scene\'s row that lists the Greatsword\'s sector a second time on the ground under the marks is the scene builder\'s (ordered for T53; his bfafdd7d is not on a main): here the PAGE lists that twin, as a Pyre ring is listed, under every body and mark. Until his row is on a main the game lays no fill.',
                    f'PROVED BEFORE WRITING: every still set beside another differs from it on the cut shown, by {least} pixels at the least' + (', but for the pairs named on their rows as ONE PICTURE' if equal else '') + '. Grey: the first sheet made no still of that step.']
            pages.append((f'greatsword {win} {f}', title, head, cols, col_w, grid, foot, 'greatsword', f'Dusk Knight - Where his weapons strike, the build, Greatsword, before beside the build, {NAME[f].lower()}, {S.WINDOWS[win]} - main {S.MAIN}', {'least_differing_px': least, 'equal_pairs': equal, 'measures': {f: M}}))
    # THE LANCE: a page a window and a floor
    for win in S.WINDOWS:
        jsf, Mf, olds = {}, {}, {}
        for f in ('dark', 'pale'):
            js = {s: load('build', win, f, 'knight_lance', s) for s in ('today', 'none')}
            old = {'today': load('reach', win, f, 'knight_lance', 'today')}
            same({**js, 'the first sheet\'s today': old['today']}, f'knight_lance {win} {f}', L_AGES)
            Mf[f] = measure_lance(win, f, js, old)
            g, l13 = great_strength[(win, f)], Mf[f][13].get('strength_on_the_floor_median')
            if g is not None and l13 is not None and l13 > g:
                S.die(f'knight_lance {win} {f}: the band at its last live step ({l13}) is stronger than the Greatsword\'s fill ({g})')
            jsf[f] = {'before': old['today'], 'the build': js['today']}
            olds[f] = js
        L = jsf['dark']['the build']['pxPerL']

        def mid(f, age):
            """the band's far half and its side"""
            i = [x for x in R.items(R.still(jsf[f]['the build'], age), 'knight_lance')][0]
            ux, uy = i['p2x'] - i['px'], i['p2y'] - i['py']
            n = math.hypot(ux, uy)
            return i['px'] + 0.62 * ux - 0.5 * i['sizePx'] * (-uy / n), i['py'] + 0.62 * uy - 0.5 * i['sizePx'] * (ux / n)

        for pf in ('dark', 'pale'):
            cols_of = lambda _f: [('BEFORE: the game today', 'before'), ('THE BUILD: the pale band of the lane\'s own width, held and fading', 'the build')]
            cols, col_w, grid, least, equal = grid_of({pf: jsf[pf]}, 'knight_lance', cols_of, L_ROWS, L_NOTES, {('before', 'the build'): (8, 13, 15, 17, 18)}, {('before', 'the build'): (3,)}, [(15, mid)])
            foot = []
            for f in (pf,):
                m = Mf[f]
                b = jsf[f]['the build']['began']
                parts = []
                for g in L_AGES:
                    a = m[g]
                    if 'half_width_px' in a:
                        parts.append(f'step {g} (tick {a["tick"]}): the band\'s half width {a["half_width_px"]} px against the lane\'s {a["half_width_wanted_px"]} (offset {a["half_width_offset_L"]} L, 0 wanted), along the lane {a["along_the_lane_L"]} L of the lane\'s {a["the_lane_along_L"]}, its strength on the floor {a.get("strength_on_the_floor_median")}, its middle in the world {a["band_middle_in_the_world_L"]} L, the knight at {a["the_knight_in_the_world_L"]}')
                    else:
                        parts.append(f'step {g} (tick {a["tick"]}): the build differs from the picture with no Lance paint in {a["build_differs_from_none_px"]} px, from {a["read_against"]} in {a["band_px"]}')
                foot.append(f'{NAME[f]}, MEASURED ON THE STILLS (the tell began at tick {b["tick"]}; the band is what the build changes in the game\'s picture of before, and at steps 19 to 22, of which the first sheet made no still, in the picture with no Lance paint, which holds the thrust\'s own light too): ' + '; '.join(parts) + f'. THE GREATSWORD\'S FILL on this floor in this window stands at {great_strength[(win, f)]}. '
                            + held(m))
            j0 = jsf[pf]['the build']
            title = f'Where his weapons strike, THE BUILD, the Lance: before beside the build, {NAME[pf].lower()}, {S.WINDOWS[win]}'
            head = [S.LINE,
                    f'THE BUILD ({sha()} on agent/world-effects; the lead\'s ruling of Dec 6, 2026, 10:35 AM MT). Main {S.MAIN} in the branch; the dev page, no interface; {S.WINDOWS[win]} {j0["width"]}x{j0["height"]}, the level\'s start view 0.75 ({round(L, 2)} px a L), seed {j0["seed"]}; ' + ' and '.join(f'{n.lower()} ({w})' for k_, n, w in FLOORS if k_ == pf) + '.',
                    'THE SAME BLOW AS THE FIRST SHEET\'S (MEASURED: the same tick, the knight at the same pixel at every step). The rows are STEPS of the rules after the tell began. Nothing here is a stand-in: the band is the game\'s own painter (src/world/effects/reach.ts, lanceBand) laid for the lane\'s own item, under the thrust; it is whole while the thrust is live, lies where the scene keeps the lane after its last live step and fades evenly over the steps the scene keeps it.',
                    'THE KEPT STEPS ARE THE SCENE\'S: on this main the scene keeps a shape 6 steps (src/scenes/level/kinds.ts, SHAPE_KEPT_S), so the band fades over 6; the scene builder\'s ordered row keeps the lane as long as the thrust was live (8 or 9) and the band then fades over those with no change of mine.',
                    f'PROVED BEFORE WRITING: every still set beside another differs from it on the cut shown, by {least} pixels at the least' + (', but for the pairs named on their rows as ONE PICTURE' if equal else '') + '.']
            pages.append((f'knight_lance {win} {pf}', title, head, cols, col_w, grid, foot, 'knight_lance', f'Dusk Knight - Where his weapons strike, the build, Lance, before beside the build, {NAME[pf].lower()}, {S.WINDOWS[win]} - main {S.MAIN}', {'least_differing_px': least, 'equal_pairs': equal, 'measures': {pf: Mf[pf]}}))
    for key, title, head, cols, col_w, grid, foot, look, stem, meas in pages:
        im = R.page(title, head, cols, col_w, grid, foot, faults.get(look, ['(the faults are written after looking)']) + faults.get('pick', []))
        measures[key] = meas
        if S.LOOK:
            out = Path('/tmp/build/pages')
            out.mkdir(parents=True, exist_ok=True)
            im.save(out / f'{key.replace(" ", "-")}.png')
            print(key, im.size)
        else:
            name, size = S.save(im, stem)
            measures[key]['file'] = name
            measures[key]['bytes'] = size
    target = Path('/tmp/build/pages/build-measures.json') if S.LOOK else S.OUT / 'build-measures.json'
    target.write_text(json.dumps(measures, indent=1, default=str) + '\n')
    print('measures:', target)


def sha():
    import os
    s = os.environ.get('DK_SHA', '')
    if not s:
        S.die('DK_SHA names the sha of agent/world-effects that made the stills (its first eight letters)')
    return s


if __name__ == '__main__':
    main()
