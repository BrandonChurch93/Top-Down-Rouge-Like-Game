"""
WHERE THE KNIGHT'S OWN WEAPONS STRIKE: TODAY BESIDE A TRIAL, ONE SHEET OF EIGHT PAGES. A SHEET ONLY, NOTHING BUILT.

The lead's order of Dec 6, 2026, 9:28 AM MT: "ONE SHEET before any build, with today beside each: (1) Greatsword, the rules' own wedge as a faint
fill under the cut while it is live ...; (2) Lance, the lane's after-light held as long as the thrust was live (8 ticks) in place of 1; nothing
drawn before the blow; (3) Hatchets, the picture laid on the hit's far end, and the trail kept inside the hit or thinned. On the closer start view
at true size, computer and upright phone, the palest and the darkest floor of Land 1, a crowd about him in one cell so the fill is judged against
bodies; each cell at 100 percent, one at 300. The fill must stay under the bodies and must not read as a danger mark: no red, no rim of an
enemy's mark. Your own list of faults with it".

THE STILLS (src/world/effects/dev/still.mjs --reach, the dev page of agent/world-effects; no interface; the trial code laid by
assets-src/fx-greatsword/reach_code.py for the stills alone), into out/work/reach_<w|p>_<dark|pale>:
  --windows <wide|phoneUpright> --level <1.1|1.5> --zoom 0.75 --starter <weapon> --meet 900 --reach <weapon> --reachfrom 900 --packed <pack>
  greatsword        --reachages 1,4,8,10 --reachnear 2.2 --reachcrowd 7                       --reachstate today|trial|strong|over|none
  knight_lance      --reachages 3,8,13,15,17,18 --reachnear 2.8 --reachcrowd 6 --reachphase tell  --reachstate today|trial|none
  cinder_hatchets   --reachages 4,12,24 --reachnear 6 --reachcrowd 10                         --reachstate today|trial|thin|none
A blow is a blow of the ride itself (the rules' own shapes); the ages are STEPS of the rules after the tick it began.

THE SCRIPT PROVES BEFORE IT WRITES, on the kept pictures: every state found the same blow and drew the knight at the same pixel at every step;
every still set beside another differs from it pixel for pixel on the cut shown, but for the pairs it finds equal, which it NAMES on the row (a
pair that must differ and does not kills it); and it reads back from the DRAWN stills: the wedge's radius and half angle (the paint the fill
adds to today's picture, against the size and the arc of the rules' sector; 0 wanted), the fill's colour, how much of it the bodies hide, the
Lance's paint a step and how long its after-light lies along the lane, each hatchet's front against its hit's front and the paint outside the hit.

Run from the repo's root:  DK_MAIN=<main's first eight> python3 assets-src/fx-greatsword/reach_sheet.py     (DK_LOOK=1: the pages to
/tmp/reach/pages as png, no faults read, nothing written to proof/)
"""
import hashlib
import json
import math
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402

S.OUT = Path(os.environ.get('DK_OUT', str(HERE / 'proof')))
ROOT, WORK = S.ROOT, S.WORK
OVER = 24            # a pixel is paint where it differs from the picture with none by over this, of 765
FILL_OVER = 2        # a pixel is fill where a channel differs from today's picture by over this, of 255
FLOORS = (('dark', 'THE DARKEST FLOOR', 'the grass of land 1 level 1'), ('pale', 'THE PALEST FLOOR', 'the paving of land 1 level 5'))
LUM = np.array([0.2126, 0.7152, 0.0722])
WEAPONS = {
    'greatsword': dict(name='Greatsword', states=('today', 'trial', 'strong'), ages=(1, 4, 8, 10), close=4, must=(1, 4, 8),
                       heads={'today': 'TODAY', 'trial': 'TRIAL: the wedge filled, faint (0.16), under the bodies', 'strong': 'TRIAL: the same fill at twice the strength (0.32)'},
                       notes={1: 'the cut\'s first tick', 4: 'half way', 8: 'its last live tick', 10: 'two steps after'}),
    'knight_lance': dict(name='Lance', states=('today', 'trial'), ages=(3, 8, 13, 15, 17, 18), close=15, must=(15, 17),
                         heads={'today': 'TODAY', 'trial': 'TRIAL: the after-light held'},
                         notes={3: 'the tell (before the blow)', 8: 'the thrust, live', 13: 'its last live tick', 15: '2 after its end', 17: '4 after', 18: '5 after'}),
    'cinder_hatchets': dict(name='Hatchets', states=('today', 'trial', 'thin'), ages=(4, 12, 24), close=12, must=(4, 12),
                            heads={'today': 'TODAY', 'trial': 'TRIAL: on the hit\'s far end, the tongue alone', 'thin': 'TRIAL: on the far end, the sparks thinned'},
                            notes={4: 'early in the flight', 12: 'mid flight', 24: 'late'}),
}
ALL_STATES = {'greatsword': ('today', 'trial', 'strong', 'over', 'none'), 'knight_lance': ('today', 'trial', 'none'), 'cinder_hatchets': ('today', 'trial', 'thin', 'none')}


def load(win, floor, look, state):
    p = WORK / f'reach_{S.SHORT[win]}_{floor}' / f'reach-{win}-{look}-{state}.json'
    if not p.exists():
        S.die(f'{p} is not made')
    return json.loads(p.read_text())


_PICS = {}


def pic(st):
    f = st['file']
    if f not in _PICS:
        b = (ROOT / f).read_bytes()
        if hashlib.sha256(b).hexdigest() != st['sha256']:
            S.die(f'{f}: not the file its json names')
        if len(_PICS) > 40:
            _PICS.clear()
        _PICS[f] = np.asarray(Image.open(ROOT / f).convert('RGB'))
    return _PICS[f]


def still(j, age):
    return [s for s in j['stills'] if s['age'] == age][0]


def items(st, look, live_only=True):
    return [i for i in st['drawn']['items'] if i['look'] == look and (not live_only or i['state'] != 'tell')]


def cut(a, cx, cy, w, h):
    """A piece w by h with its middle at (cx, cy), grey where the window ends."""
    out = np.zeros((h, w, 3), np.uint8)
    out[:] = S.GREY
    x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2))
    sx0, sy0, sx1, sy1 = max(x0, 0), max(y0, 0), min(x0 + w, a.shape[1]), min(y0 + h, a.shape[0])
    if sx1 > sx0 and sy1 > sy0:
        out[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = a[sy0:sy1, sx0:sx1]
    return out


def rel_box(look, win, floor):
    """The box, about the knight's drawn point, that holds him and every shape of the weapon the page drew, at every step of the sheet."""
    W = WEAPONS[look]
    xs, ys = [], []
    j = load(win, floor, look, 'trial')
    L = j['pxPerL']
    for age in W['ages']:
        st = still(j, age)
        k = st['drawn']['knight']
        xs += [-0.8 * L, 0.8 * L]
        ys += [-1.25 * L, 0.45 * L]
        for i in items(st, look):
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


def page(title, head, cols, col_w, grid, foot, faults):
    """One page: the title, the head's lines, a grid (a row a step, a column a state; rows may be of unequal height), the foot's lines, the faults."""
    f, fb, ft = S.label_font(15), S.label_font(15, True), S.label_font(21, True)
    pad, gap, margin = 22, 6, 118
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    width = max(margin + len(cols) * (col_w + gap) - gap, 1100) + 2 * pad
    hl = [l for h in head for l in S.wrap(probe, h, f, width - 2 * pad)]
    cl = [S.wrap(probe, c, fb, col_w) for c in cols]
    fl = [l for h in foot for l in S.wrap(probe, h, f, width - 2 * pad)]
    xl = [l for h in faults for l in S.wrap(probe, h, f, width - 2 * pad)]
    height = pad + 30 + 20 * len(hl) + 10 + 20 * max(len(c) for c in cl) + 6 + sum(t[0].shape[0] + gap for _, t in grid) + 8 + 20 * len(fl) + 14 + 26 + 20 * len(xl) + pad
    im = Image.new('RGB', (width, height), S.BG)
    d = ImageDraw.Draw(im)
    y = pad
    d.text((pad, y), title, font=ft, fill=S.INK)
    y += 30
    for l in hl:
        d.text((pad, y), l, font=f, fill=S.DIM_INK)
        y += 20
    y += 10
    for i, c in enumerate(cl):
        for k, l in enumerate(c):
            d.text((pad + margin + i * (col_w + gap), y + 20 * k), l, font=fb, fill=S.INK)
    y += 20 * max(len(c) for c in cl) + 6
    for label, tiles in grid:
        for k, l in enumerate(S.wrap(probe, label, fb, margin - 10)):
            d.text((pad, y + 4 + 20 * k), l, font=fb if k == 0 else f, fill=S.INK if k == 0 else S.DIM_INK)
        for i, t in enumerate(tiles):
            im.paste(Image.fromarray(t), (pad + margin + i * (col_w + gap), y))
        y += tiles[0].shape[0] + gap
    y += 8
    for l in fl:
        d.text((pad, y), l, font=f, fill=S.DIM_INK)
        y += 20
    y += 14
    d.text((pad, y), 'MY OWN LIST OF FAULTS (by the kinds of kit/FAULTS.md; no picture gets a number), and my pick', font=fb, fill=S.INK)
    y += 26
    for l in xl:
        d.text((pad, y), l, font=f, fill=S.INK)
        y += 20
    return im


def paint(on, bare):
    return np.abs(on.astype(int) - bare.astype(int)).sum(axis=2) > OVER


def same_blow(look, win, floor):
    """Every state found the same blow and drew the knight at the same pixel at every step."""
    js = {s: load(win, floor, look, s) for s in ALL_STATES[look]}
    first = js['today']
    for s, j in js.items():
        if j['began'] != first['began']:
            S.die(f'{look} {win} {floor}: the state {s} found another blow than today')
        for a, b in zip(j['stills'], first['stills']):
            if (a['age'], a['tick'], a['step']) != (b['age'], b['tick'], b['step']) or a['drawn']['knight'] != b['drawn']['knight']:
                S.die(f'{look} {win} {floor}: the state {s} drew step {a["age"]} at another tick or the knight at another pixel than today')
    return js


def sector_mask(shape, i):
    yy, xx = np.mgrid[0:shape[0], 0:shape[1]]
    dx, dy = xx - i['px'], yy - i['py']
    r = np.hypot(dx, dy)
    da = np.abs((np.arctan2(dy, dx) - i['angle'] + math.pi) % (2 * math.pi) - math.pi)
    return (r <= i['sizePx']) & (da <= i['arc']), r, da


def measure_great(win, floor, js):
    out = {}
    L = js['today']['pxPerL']
    for age in WEAPONS['greatsword']['ages']:
        st = {s: still(js[s], age) for s in js}
        it = items(st['today'], 'greatsword')
        m = {'tick': st['today']['tick'], 'step': st['today']['step'], 'stood': st['today']['stood'], 'listed': len(it)}
        if it:
            i = it[0]
            a = {s: pic(st[s]).astype(int) for s in js}
            ideal, r, da = sector_mask(a['today'].shape, i)
            for s in ('trial', 'strong', 'over'):
                df = a[s] - a['today']
                ch = np.abs(df).max(axis=2) > FILL_OVER
                n = int(ch.sum())
                e = {'changed_px': n, 'outside_the_wedge_px': int((ch & ~ideal).sum()), 'share_of_the_wedge': round(float((ch & ideal).sum()) / max(int(ideal.sum()), 1), 4)}
                if n:
                    e['radius_px'] = round(float(r[ch].max()), 2)
                    e['radius_wanted_px'] = round(i['sizePx'], 2)
                    e['radius_offset_L'] = round((float(r[ch].max()) - i['sizePx']) / L, 3)
                    far = ch & (r > 0.35 * i['sizePx'])
                    e['half_angle_deg'] = round(math.degrees(float(da[far].max())), 2) if far.any() else None
                    e['half_angle_wanted_deg'] = round(math.degrees(i['arc']), 2)
                    e['mean_rise_rgb'] = [round(float(v), 2) for v in df[ch].mean(axis=0)]
                    e['mean_rise_light'] = round(float((df[ch] @ LUM).mean()), 2)
                m[s] = e
            m['floor_light_under_the_wedge'] = round(float((pic(st['none'])[ideal] @ LUM).mean()), 2)
            # the bodies in the wedge: how much of each body's middle the fill changes, under them (trial) and over them (over)
            under, over, n = 0, 0, 0
            for b in st['today']['bodies']:
                bx, by, br = b['px'], b['py'] - b['rPx'], 0.45 * b['rPx']
                if math.hypot(bx - i['px'], by - i['py']) > i['sizePx'] - b['rPx'] or abs((math.atan2(by - i['py'], bx - i['px']) - i['angle'] + math.pi) % (2 * math.pi) - math.pi) > i['arc'] - 0.2:
                    continue
                yy, xx = np.mgrid[int(by - br):int(by + br) + 1, int(bx - br):int(bx + br) + 1]
                disc = (xx - bx) ** 2 + (yy - by) ** 2 <= br * br
                box = (slice(int(by - br), int(by + br) + 1), slice(int(bx - br), int(bx + br) + 1))
                under += int(((np.abs(a['trial'][box] - a['today'][box]).max(axis=2) > FILL_OVER) & disc).sum())
                over += int(((np.abs(a['over'][box] - a['today'][box]).max(axis=2) > FILL_OVER) & disc).sum())
                n += int(disc.sum())
            m['bodies_middles_px'] = n
            m['bodies_changed_under'] = under
            m['bodies_changed_over'] = over
        out[age] = m
    return out


def measure_lance(win, floor, js):
    out = {}
    L = js['today']['pxPerL']
    for age in WEAPONS['knight_lance']['ages']:
        st = {s: still(js[s], age) for s in js}
        a = {s: pic(st[s]) for s in js}
        m = {'tick': st['today']['tick'], 'listed': [(i['state'], 'kept' if 'endAt' in i else 'by the rules') for i in items(st['today'], 'knight_lance', False)]}
        m['today_differs_from_none_px'] = int(np.any(a['today'] != a['none'], axis=2).sum())
        m['trial_differs_from_today_px'] = int(np.any(a['trial'] != a['today'], axis=2).sum())
        it = items(st['today'], 'knight_lance')
        for s in ('today', 'trial'):
            p = paint(a[s], a['none'])
            e = {'paint_px': int(p.sum())}
            if it and p.any():
                i = it[0]
                ux, uy = i['p2x'] - i['px'], i['p2y'] - i['py']
                n = math.hypot(ux, uy)
                ux, uy = ux / n, uy / n
                ys, xs = np.nonzero(p)
                al = (xs - i['px']) * ux + (ys - i['py']) * uy
                la = np.abs(-(xs - i['px']) * uy + (ys - i['py']) * ux)
                near = (la <= 2 * i['sizePx']) & (al >= -3 * i['sizePx']) & (al <= n + 3 * i['sizePx'])
                if near.any():
                    e['along_the_lane_L'] = [round(float(al[near].min()) / L, 2), round(float(al[near].max()) / L, 2)]
                    e['the_hit_along_L'] = [round(-i['sizePx'] / L, 2), round((n + i['sizePx']) / L, 2)]
                    e['paint_in_the_lane_px'] = int((near & (la <= i['sizePx'])).sum())
            m[s] = e
        out[age] = m
    return out


def measure_hatchets(win, floor, js):
    out = {}
    L = js['today']['pxPerL']
    for age in WEAPONS['cinder_hatchets']['ages']:
        st = {s: still(js[s], age) for s in js}
        a = {s: pic(st[s]) for s in js}
        it = items(st['today'], 'cinder_hatchets')
        m = {'tick': st['today']['tick'], 'listed': len(it)}
        for s in ('today', 'trial', 'thin'):
            p = paint(a[s], a['none'])
            e = {'paint_px': int(p.sum())}
            if it and p.any():
                ys, xs = np.nonzero(p)
                best = np.full(len(xs), 1e9)
                fronts = []
                dist = []
                for i in it:
                    ux, uy = i['p2x'] - i['px'], i['p2y'] - i['py']
                    n = math.hypot(ux, uy) or 1.0
                    ux, uy = ux / n, uy / n
                    al = (xs - i['px']) * ux + (ys - i['py']) * uy
                    la = -(xs - i['px']) * uy + (ys - i['py']) * ux
                    d = np.hypot(al - np.clip(al, 0, n), la)
                    dist.append((d, al - n, np.abs(la), i['sizePx']))
                    best = np.minimum(best, d)
                for d, ahead, la, r in dist:
                    mine = (d <= best + 1e-9) & (la <= r) & (ahead > -2 * L)
                    if mine.any():
                        fronts.append(round((float(ahead[mine].max()) - r) / L, 3))
                r = it[0]['sizePx']
                e['fronts_against_the_hits_front_L'] = fronts
                e['paint_outside_the_hit_px'] = int((best > r).sum())
                e['paint_outside_the_hit_sq_L'] = round(float((best > r).sum()) / (L * L), 3)
                e['paint_inside_the_hit_px'] = int((best <= r).sum())
            m[s] = e
        out[age] = m
    return out


MEASURE = {'greatsword': measure_great, 'knight_lance': measure_lance, 'cinder_hatchets': measure_hatchets}


def close_middle(look, st, L, bare=None):
    """Where the 300 percent's cut has its middle."""
    it = items(st, look)
    k = st['drawn']['knight']
    if not it:
        return k['px'], k['py']
    if look == 'greatsword':
        i = it[0]
        # the wedge's edge where the least is drawn over the floor: of its two sides, at three quarters of the radius, the one whose cut holds less paint
        best = None
        for side in (-1, 1):
            a = i['angle'] + side * 0.85 * i['arc']
            mx, my = i['px'] + 0.78 * i['sizePx'] * math.cos(a), i['py'] + 0.78 * i['sizePx'] * math.sin(a)
            n = int(paint(cut(pic(st), mx, my, 120, 100), cut(pic(bare), mx, my, 120, 100)).sum()) if bare is not None else 0
            if best is None or n < best[0]:
                best = (n, mx, my)
        return best[1], best[2]
    if look == 'knight_lance':
        i = it[0]
        return (i['px'] + i['p2x']) / 2, (i['py'] + i['p2y']) / 2
    return sum(i['p2x'] for i in it) / len(it), sum(i['p2y'] for i in it) / len(it)


def build(look, win, floors, measures):
    W = WEAPONS[look]
    boxes = {f: rel_box(look, win, f) for f in floors}
    col_w = int(math.ceil(max(b[2] - b[0] for b in boxes.values())))
    col_w += (-col_w) % 3
    tile_h = int(math.ceil(max(b[3] - b[1] for b in boxes.values())))
    jss = {f: same_blow(look, win, f) for f in floors}
    L = jss[floors[0]]['today']['pxPerL']
    cols, grid, least, equal = [], [], None, []
    for f in floors:
        for s in W['states']:
            cols.append(f'{dict((k, v) for k, v, _ in FLOORS)[f]}: {W["heads"][s]}')
    rows = [(a, 1) for a in W['ages']] + [(W['close'], 3)]
    for age, times in rows:
        tiles, said = [], []
        for f in floors:
            b = boxes[f]
            pics = []
            for s in W['states']:
                st = still(jss[f][s], age)
                k = st['drawn']['knight']
                if times == 1:
                    t = cut(pic(st), k['px'] + (b[0] + b[2]) / 2, k['py'] + (b[1] + b[3]) / 2, col_w, tile_h)
                else:
                    mx, my = close_middle(look, still(jss[f]['today'], age), L, still(jss[f]['none'], age))
                    c = cut(pic(st), mx, my, col_w // 3, min(tile_h, int(col_w * 0.8)) // 3)
                    t = np.asarray(Image.fromarray(c).resize((c.shape[1] * 3, c.shape[0] * 3), Image.NEAREST))
                pics.append((s, t))
            for x in range(len(pics)):
                for y in range(x + 1, len(pics)):
                    n = int(np.any(pics[x][1] != pics[y][1], axis=2).sum())
                    if n == 0:
                        if age in W['must']:
                            S.die(f'{look} {win} {f} step {age}: {pics[x][0]} and {pics[y][0]} are equal pixel for pixel on the cut shown, and the sheet sets them side by side as two')
                        said.append(f'{f}: {pics[x][0]} = {pics[y][0]}')
                        equal.append((f, age, times, pics[x][0], pics[y][0]))
                    else:
                        least = n if least is None else min(least, n)
            tiles += [t for _, t in pics]
        st0 = still(jss[floors[0]]['today'], age)
        label = (f'step {age}' if times == 1 else f'step {age} at 300 percent') + f'\n{W["notes"][age]}' + ''.join(f'\nONE PICTURE, {x}' for x in said)
        grid.append((label, tiles))
    return cols, col_w, grid, least, equal, jss


def foot_of(look, win, floors, M, jss):
    out = []
    for f in floors:
        m, name = M[f], dict((k, v) for k, v, _ in FLOORS)[f]
        b = jss[f]['today']['began']
        if look == 'greatsword':
            a = m[1]
            s, t = a['strong'], a['trial']
            out.append(f'{name}, MEASURED ON THE STILLS (the blow began at tick {b["tick"]}): the fill is the pixels the trial changes in today\'s picture. THE WEDGE at step 1, read on the stronger fill: radius {s["radius_px"]} px against the rules\' {s["radius_wanted_px"]} (offset {s["radius_offset_L"]} L, 0 wanted); half angle {s["half_angle_deg"]} degrees against {s["half_angle_wanted_deg"]}; pixels changed outside the rules\' wedge {s["outside_the_wedge_px"]} (faint: {t["outside_the_wedge_px"]}). '
                       f'THE COLOUR it adds, mean of red, green, blue of 255: faint {t["mean_rise_rgb"]}, strong {s["mean_rise_rgb"]}: blue most, red least (no red). THE PICTURE under the wedge with the cut hidden (the floor, the bodies and their sparks): lightness {a["floor_light_under_the_wedge"]} of 255; the fill lifts it by {t["mean_rise_light"]} (faint) and {s["mean_rise_light"]} (strong) where it is seen. '
                       f'SEEN: the fill shows on {round(100 * t["share_of_the_wedge"])} percent of the wedge under the bodies (trial) and {round(100 * a["over"]["share_of_the_wedge"])} percent laid over them; ' + (f'in the middles of the bodies that live in the wedge ({a["bodies_middles_px"]} px) it changes {a["bodies_changed_under"]} px under them and {a["bodies_changed_over"]} px over them. ' if a["bodies_middles_px"] else 'no body lives in the wedge after its first tick: the cut felled them all. ')
                       + ' '.join(f'Step {g}: tick {m[g]["tick"]}, the world stood {m[g]["stood"]} of the steps; share of the wedge seen {round(100 * m[g]["trial"]["share_of_the_wedge"])} percent faint.' for g in (4, 8, 10) if 'trial' in m[g]))
        elif look == 'knight_lance':
            parts = []
            for g in WEAPONS[look]['ages']:
                a = m[g]
                t, y = a['trial'], a['today']
                parts.append(f'step {g} (tick {a["tick"]}): today {y["paint_px"]} px of paint, trial {t["paint_px"]}' + (f', along the lane {y.get("along_the_lane_L", "no paint")} and {t.get("along_the_lane_L", "no paint")} L of the hit\'s {t.get("the_hit_along_L") or y.get("the_hit_along_L")}' if ('along_the_lane_L' in t or 'along_the_lane_L' in y) else '') + f'; trial differs from today in {a["trial_differs_from_today_px"]} px, today from the picture with none in {a["today_differs_from_none_px"]}')
            out.append(f'{name}, MEASURED ON THE STILLS (the tell began at tick {b["tick"]}; paint: the pixels that differ from the picture with no painter for the Lance by over {OVER} of 765): ' + '; '.join(parts) + '.')
        else:
            parts = []
            for g in WEAPONS[look]['ages']:
                a = m[g]
                parts.append(f'step {g} (tick {a["tick"]}, {a["listed"]} hits listed): ' + ', '.join(f'{s} front {e.get("fronts_against_the_hits_front_L")} L, outside the hit {e.get("paint_outside_the_hit_sq_L")} sq L, inside {e.get("paint_inside_the_hit_px")} px' for s, e in ((s, a[s]) for s in ('today', 'trial', 'thin'))))
            out.append(f'{name}, MEASURED ON THE STILLS (thrown at tick {b["tick"]}; a hatchet\'s front: its farthest paint along the flight inside the hit\'s width, against the hit\'s own front, minus is behind it; outside the hit: paint farther from the tick\'s hit than its radius): ' + '; '.join(parts) + '.')
    return out


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    if (ROOT / 'src/world/effects/reach.ts').exists():
        S.die('the trial is laid in the working tree: take it out first (reach_code.py build)')
    faults = {}
    if not S.LOOK:
        ff = HERE / 'faults' / 'reach.txt'
        if not ff.exists():
            S.die('faults/reach.txt is not written: look at the pages first (DK_LOOK=1)')
        for l in ff.read_text().split('\n'):
            if l.strip():
                key, _, text = l.partition('|')
                faults.setdefault(key.strip(), []).append(text.strip())
    plan = [('greatsword', win, (f,)) for win in S.WINDOWS for f in ('dark', 'pale')] + [(look, win, ('dark', 'pale')) for look in ('knight_lance', 'cinder_hatchets') for win in S.WINDOWS]
    measures, written = {}, []
    for look, win, floors in plan:
        W = WEAPONS[look]
        cols, col_w, grid, least, equal, jss = build(look, win, floors, measures)
        M = {f: MEASURE[look](win, f, jss[f]) for f in floors}
        j0 = jss[floors[0]]['today']
        L = j0['pxPerL']
        where = ' and '.join(f'{n.lower()} ({w})' for k, n, w in FLOORS if k in floors)
        title = f'Where his weapons strike, the {W["name"]}: today beside the trial, {" and ".join(n.lower() for k, n, _ in FLOORS if k in floors)}, {S.WINDOWS[win]}'
        head = [S.LINE,
                f'A SHEET ONLY, NOTHING BUILT (the lead\'s order of Dec 6, 2026, 9:28 AM MT). Main {S.MAIN} in the branch; the dev page of agent/world-effects, no interface; {S.WINDOWS[win]} {j0["width"]}x{j0["height"]}, the level\'s start view 0.75 ({round(L, 2)} px a L), seed {j0["seed"]}; {where}.',
                'A BLOW OF A RIDE, NOT A STORED RIDE: the page\'s own rider with the weapon from the start, steered at the nearest bodies from tick 900, kept alive by the contract\'s test switch; the first blow that began with a crowd in its reach. Every state is the same ride and found the same blow (MEASURED: the same tick, the knight at the same pixel at every step). The rows are STEPS of the rules after the blow began; the last row is one step at 300 percent, each pixel made nine.',
                {'greatsword': 'THE TRIAL: the rules\' own sector (the item\'s middle, size, direction and half angle) filled in the cut\'s pale steel, soft at its edge (three layers, each inside the last), whole from the first live tick and going out with the cut\'s light. UNDER THE BODIES it is laid here by a twin of the sector that the PAGE lists on the ground: the scene lists the Greatsword\'s sector over the bodies today, so the game needs a row of the scene for it. The fill is not dimmed by the player\'s Effect brightness (a PICK of the trial: it says where, it is not a light).',
                 'knight_lance': 'THE TRIAL: the lane\'s after-light whole for two thirds of the time the scene keeps the lane after the thrust, then out. The scene keeps a shape 0.1 s, 6 ticks (src/scenes/level/kinds.ts, SHAPE_KEPT_S): 8 ticks need the scene\'s row. Nothing is drawn in the tell, today or in the trial.',
                 'cinder_hatchets': 'THE TRIAL: the hatchet\'s picture on the far end of the tick\'s hit (today: at its near end, where the tick began) with its flame tongue alone and no spark shed behind; THINNED: on the far end, the sparks kept at half strength and half life.'}[look],
                f'PROVED BEFORE WRITING: every still set beside another differs from it on the cut shown, by {least} pixels at the least' + (', but for the pairs named on their rows as ONE PICTURE' if equal else '') + '.']
        foot = foot_of(look, win, floors, M, jss)
        stem = f'Dusk Knight - Where his weapons strike, {W["name"]}, today beside the trial, {" and ".join(n.lower() for k, n, _ in FLOORS if k in floors)}, {S.WINDOWS[win]} - main {S.MAIN}'
        im = page(title, head, cols, col_w, grid, foot, faults.get(look, ['(the faults are written after looking)']) + faults.get('pick', []))
        key = f'{look} {win} {" ".join(floors)}'
        measures[key] = {'least_differing_px': least, 'equal_pairs': equal, 'measures': M, 'tile': [col_w, grid[0][1][0].shape[0]]}
        if S.LOOK:
            out = Path('/tmp/reach/pages')
            out.mkdir(parents=True, exist_ok=True)
            im.save(out / f'{look}-{win}-{"-".join(floors)}.png')
            print(key, im.size)
        else:
            name, size = S.save(im, stem)
            measures[key]['file'] = name
            measures[key]['bytes'] = size
            written.append((name, size))
    target = Path('/tmp/reach/pages/reach-measures.json') if S.LOOK else S.OUT / 'reach-measures.json'
    target.write_text(json.dumps(measures, indent=1, default=str) + '\n')
    print('measures:', target)


if __name__ == '__main__':
    main()
