#!/usr/bin/env python3
"""Dusk Knight, draft ruling P2C-141, piece 2 of the lead's second mail (12:12 PM MT, Dec 1, 2026): how small the touch things really get.
By window_mock_maker. Run: python3 touch_p2c141.py     (writes TOUCH.md, TOUCH_rects.tsv, TOUCH_layouts.tsv, TOUCH_min.json beside this file)
     python3 touch_p2c141.py --check [--window tight|reference] [--compose DIR]
         the gate of ruling P2C-141 (f) and (g): writes nothing; lists the layouts and exits 1 if any hit side is under 44 pt at s = 0.916 on the
         two phone families or at s = 0.75 on the iPad family; exits 0 if none is; exits 2 if it could not read the layouts. See check() below.

It READS the layouts of the live compose folder (dk_compose/layouts/<screen>/*.json) and its rules.json. It runs nothing there and writes nothing there.

WHAT THE LAYOUTS CARRY: no touch rectangles. Per element a box [x, y, w, h] in pt (a child's box from its parent's corner; a list that scrolls has
clip, content_h, scroll), a role, dim layers. The compose tool works the touch rectangle out from role and box. This script does the same, by the
tool's own rule (compose.py of the release copy, the block "touch rectangles", read on Dec 1, 2026):
  primary, secondary, tab, row, pause, iconbox, field, seal: the box.   small, chip, icon: the box grown to 48 by 48 about its centre.
  slider: the groove's length by 48, centred.   stepper: two arrows, 48 by 48, centred half the plate's height in from each end.   toggle: none (its row is tapped).
  A control more than half cut off by its list: not measured. A control cut by less: the part in view.
  A control wholly under a dim layer drawn after it (a prompt over a page): not live, left out.

THE TOUCH THING'S DRAWN RECTANGLE here is its layout box (a stepper: each arrow's cell, plate height by plate height, at the two ends; a slider: its box,
which is the knob's height). The tool measures the drawn plate on the render at the metal edge; that needs a render and was not done here.

THE HIT RECTANGLE at a scale s (the lead's rule): the drawn rectangle times s, grown evenly on each axis up to 48 real pt, each side stopping at
  - the midline to the nearest other touch thing on that side (one that lies wholly beyond that edge and whose span across, each widened to what it
    wants, overlaps this one's),
  - the block's edge (the design box).
A second reading, in its own column, stops a thing also at the edge of the list window it sits in (a clip region), on the axes that region cuts:
a tap outside a list's window is not on its row. That is my addition, not the lead's rule, so it is not in the main column.
A control inside a control (a small button on a row) and its outer one do not stop each other.
"""
import csv, glob, json, os, sys, collections
sys.dont_write_bytecode = True

HERE = os.path.dirname(os.path.abspath(__file__))
LIVE = '/home/user/workspace/dk_compose'
S_LIST = (0.6875, 0.70, 0.727, 0.75, 0.783, 0.80, 0.821, 0.836, 0.871, 0.916, 1.0)
FAMS = ('upright_phone', 'sideways_phone', 'ipad')
MARGIN = {'upright_phone': (16, 16, 16, 16), 'sideways_phone': (16, 16, 12, 24), 'ipad': (10, 10, 32, 25)}   # own margins left, right, top, bottom (rule 2)
CONTROL = ('primary', 'secondary', 'small', 'tab', 'row', 'chip', 'pause', 'iconbox', 'icon', 'toggle', 'slider', 'stepper', 'field', 'seal')
NEED = 48.0
# ---- ruling P2C-141 (f), Dec 1, 2026, 12:35 PM MT
FLOOR = 44.0                                                                  # (g): every hit side 44 pt or more
CHECK_S = {'upright_phone': 0.916, 'sideways_phone': 0.916, 'ipad': 0.75}     # (g): where that is promised from
S_F = {'upright_phone': (1.0, 0.916, 0.871, 0.836), 'sideways_phone': (1.0, 0.916, 0.871, 0.836), 'ipad': (1.0, 0.90, 0.80, 0.75)}
# The reference window of each family and its system insets (top, bottom, left, right). The phones: as the researcher's list gives the iPhone 16.
# The iPad: his list states no insets for the 1024 x 768 reference; top 32 and bottom 20 are taken, as it gives every other iPad (the stricter choice).
REF = {'upright_phone': ((393, 852), (59, 34, 0, 0)), 'sideways_phone': ((852, 393), (0, 20, 59, 59)), 'ipad': ((1024, 768), (32, 20, 0, 0))}


def ref_stops(fam):
    """Where a hit rectangle stops in the reference-shaped window, in design pt: the window's edge less the system inset.
    The window is the reference window times s with its insets times s, so (c) gives s and the block lies at its design place; in design pt the stops do not move with s."""
    (W, H), (t, b, l, r) = REF[fam]
    return (l, t, W - r, H - b)


def hits_f(th, s, stops, edge="the window's edge less the inset"):
    """Ruling P2C-141 (f). The drawn box times s, grown to 48 real pt on each axis where it is less: evenly to both sides; a side stops at the midline
    to the nearest other touch thing on that side and at `stops` (the window's edge less the system inset, given in design pt: x0, y0, x1, y1);
    what a stopped side cannot give, the other side gives as far as its own stop lets it. A control inside a control does not stop it.
    Returns per thing: dict(w, h, rect (x0, y0, x1, y1 in real pt from the design window's corner), why (what stops it where it is short or shifted))."""
    res = []
    want = [(max(0.0, NEED / s - t['drawn'][2]) / 2, max(0.0, NEED / s - t['drawn'][3]) / 2) for t in th]
    for i, a in enumerate(th):
        rect = [0.0] * 4; side = [0.0, 0.0]; why = [[], []]
        for axis in (0, 1):
            lo = a['drawn'][axis]; ln = a['drawn'][2 + axis]; hi = lo + ln
            plo = a['drawn'][1 - axis] - want[i][1 - axis]; phi = a['drawn'][1 - axis] + a['drawn'][3 - axis] + want[i][1 - axis]
            lim = [lo - stops[axis], stops[2 + axis] - hi]
            src = [edge] * 2
            for j, b in enumerate(th):
                if j == i: continue
                if a['control'] != b['control'] and (a['control'] in b['anc'] or b['control'] in a['anc']): continue
                bplo = b['drawn'][1 - axis] - want[j][1 - axis]; bphi = b['drawn'][1 - axis] + b['drawn'][3 - axis] + want[j][1 - axis]
                if min(phi, bphi) - max(plo, bplo) <= 0.01: continue
                blo = b['drawn'][axis]; bhi = blo + b['drawn'][2 + axis]
                if bhi <= lo + 0.01 and (lo - bhi) / 2 < lim[0]: lim[0] = (lo - bhi) / 2; src[0] = f'"{b["name"]}" {lo - bhi:g} pt away'
                elif blo >= hi - 0.01 and (blo - hi) / 2 < lim[1]: lim[1] = (blo - hi) / 2; src[1] = f'"{b["name"]}" {blo - hi:g} pt away'
            room = [max(0.0, q) * s for q in lim]                       # real pt each side may take
            L = ln * s; need = max(0.0, NEED - L)
            g = [min(need / 2, room[0]), min(need / 2, room[1])]
            rest = need - g[0] - g[1]
            for k in (0, 1):                                            # the free side gives what the stopped side could not
                e = min(rest, room[k] - g[k]); g[k] += e; rest -= e
            rect[axis] = lo * s - g[0]; rect[2 + axis] = hi * s + g[1]; side[axis] = L + g[0] + g[1]
            names = ('left', 'right') if axis == 0 else ('top', 'bottom')
            why[axis] = [names[k] + ' by ' + src[k] for k in (0, 1) if room[k] < need / 2 - 1e-6]
        res.append(dict(w=side[0], h=side[1], rect=rect, why=why[0] if side[0] <= side[1] else why[1], short=min(side) < NEED - 0.005))
    return res


def overlaps(th, R):
    """How many pairs of hit rectangles overlap (a control inside a control and its outer one are not counted)."""
    n = 0
    for i in range(len(th)):
        a = R[i]['rect']
        for j in range(i + 1, len(th)):
            if th[i]['control'] != th[j]['control'] and (th[i]['control'] in th[j]['anc'] or th[j]['control'] in th[i]['anc']): continue
            b = R[j]['rect']
            if min(a[2], b[2]) - max(a[0], b[0]) > 0.01 and min(a[3], b[3]) - max(a[1], b[1]) > 0.01: n += 1
    return n


def worst_of(lays, key):
    """Over layouts with touch things: smallest hit side, counts under 48 and under 44, and the smallest thing with its layout. key(l) gives the hits_f result."""
    per = []; best = None
    for l in lays:
        R = key(l)
        m, i = min((min(r['w'], r['h']), i) for i, r in enumerate(R))
        per.append(m)
        if best is None or m < best[0] - 1e-9: best = (m, l, l['th'][i], R[i])
    return dict(n=len(per), smallest=min(per), u48=sum(v < NEED - 0.005 for v in per), u44=sum(v < FLOOR - 0.005 for v in per), u44_layouts=[l for l, v in zip(lays, per) if v < FLOOR - 0.005],
                thing=best[2], layout=best[1], r=best[3], overlap=sum(overlaps(l['th'], key(l)) for l in lays))


def thing_txt(w):
    t, l, r = w['thing'], w['layout'], w['r']
    return (f"{t['name']} ({t['role']}, drawn {t['drawn'][2]:g} x {t['drawn'][3]:g}) on {l['screen']}/{l['name']}, hit {r['w']:.1f} x {r['h']:.1f}"
            + (', stopped ' + ', '.join(r['why']) if r['why'] else ''))


def check(compose, window):
    """The gate. For every layout of a touch shape under <compose>/layouts/<screen>/ : the hit rectangles by (f) at the family's promise line
    (0.916 on the phones, 0.75 on the iPad family). window 'tight' (the default): a side stops at the design box's edge, which is the window whose
    system insets are as large as the family's own margins on every side; no window gives a thing inside the design box less room, so a pass here
    is a pass on every window. window 'reference': the reference window times s with its insets times s (more room: the own margins at the sides)."""
    try: lay, skipped, left_all, rules = run(compose, light=True)
    except Exception as e:
        print(f'touch check: could not read the layouts under {compose}: {e}'); return 2
    bad = 0
    print(f'touch check by ruling P2C-141 (f) and (g); layouts of {compose}; window: {window}; floor {FLOOR:g} pt')
    for fam in FAMS:
        L = [l for l in lay if l['fam'] == fam and l['th']]; s = CHECK_S[fam]
        if not L: print(f'{fam}: no layout with a touch thing'); continue
        stops = {l['path']: (tuple(rules[fam]['design_box']) if window == 'tight' else ref_stops(fam)) for l in L}
        cache = {l['path']: hits_f(l['th'], s, stops[l['path']], "the design box's edge" if window == 'tight' else "the window's edge less the inset") for l in L}
        w = worst_of(L, lambda l: cache[l['path']])
        print(f"{fam}: s = {s:g}, {w['n']} layouts with touch things, smallest hit side {w['smallest']:.1f} pt, under {FLOOR:g}: {w['u44']}, under {NEED:g}: {w['u48']}")
        for l in w['u44_layouts']:
            bad += 1
            for t, r in zip(l['th'], cache[l['path']]):
                if min(r['w'], r['h']) < FLOOR - 0.005:
                    print(f"  UNDER {FLOOR:g}: {l['screen']}/{l['name']}: {t['name']} ({t['role']}, drawn {t['drawn'][2]:g} x {t['drawn'][3]:g}), hit {r['w']:.1f} x {r['h']:.1f}" + (', stopped ' + ', '.join(r['why']) if r['why'] else ''))
    out = '; '.join(f'{f}: ' + ', '.join(f'{v} {k}' for k, v in left_all[f].items()) for f in FAMS if left_all[f])
    print('not measured (as the tool leaves them out): ' + (out or 'nothing'))
    print(f'RESULT: {"FAIL, " + str(bad) + " layouts" if bad else "pass"}')
    return 1 if bad else 0



def flatten(L, shape):
    flat = []; byid = {}
    def walk(el, eid, parent, clips, ax, ay):
        el = dict(el)
        if el.get('shape') == 'line' or ('points' in el and 'box' not in el):
            x1, y1, x2, y2 = el['points']; el['box'] = [min(x1, x2), min(y1, y2), abs(x2 - x1), abs(y2 - y1)]
        if el.get('well') and parent is not None: el['box'] = [0, 0, byid[parent]['box'][2], byid[parent]['box'][3]]
        x, y, w, h = el['box']
        box = [ax + x, ay + y, w, h]
        vis = list(box)
        for cid in clips:      # every list window above it cuts it, on the axes that window cuts
            c = byid[cid]; cm = c['el'].get('clip'); cv = c['vis']
            if cm in (True, 'x'):
                l = max(vis[0], cv[0]); r = min(vis[0] + vis[2], cv[0] + cv[2]); vis[0], vis[2] = l, max(0, r - l)
            if cm in (True, 'y'):
                t = max(vis[1], cv[1]); b = min(vis[1] + vis[3], cv[1] + cv[3]); vis[1], vis[3] = t, max(0, b - t)
        rec = dict(id=eid, name=el.get('name', f'element {eid}'), el=el, parent=parent, role=el.get('role'), box=box, vis=vis, clips=list(clips), order=len(flat))
        flat.append(rec); byid[eid] = rec
        cm = el.get('clip')
        if cm:
            ch = float(el.get('content_h', h)); cw = float(el.get('content_w', w)); sc = float(el.get('scroll', 0)); scx = float(el.get('scroll_x', 0))
            sc = max(0.0, min(sc, max(0.0, ch - h))); scx = max(0.0, min(scx, max(0.0, cw - w)))
            rec['scrolls'] = ch > h + 0.01 or cw > w + 0.01
            for i, c in enumerate(el.get('children', [])): walk(c, f'{eid}.{i}', eid, clips + [eid], ax + x - scx, ay + y - sc)
        else:
            for i, c in enumerate(el.get('children', [])): walk(c, f'{eid}.{i}', eid, clips, ax + x, ay + y)
    for i, el in enumerate(L['elements']): walk(el, str(i), None, [], 0, 0)
    return flat, byid


def things(L, shape, sh):
    """The live touch things of one layout: list of dicts with drawn rect, the tool's touch rect, and marks. Also counts of what was left out."""
    flat, byid = flatten(L, shape)
    def chain(f):
        while f: yield f; f = byid.get(f['parent'])
    dims = [f for f in flat if f['el'].get('dim')]
    def dead(f):
        v = f['vis']; mine = {q['id'] for q in chain(f)}
        return any(d['order'] > f['order'] and d['id'] not in mine and d['vis'][0] <= v[0] + 0.01 and d['vis'][1] <= v[1] + 0.01
                   and d['vis'][0] + d['vis'][2] >= v[0] + v[2] - 0.01 and d['vis'][1] + d['vis'][3] >= v[1] + v[3] - 0.01 for d in dims)
    sz = sh['sizes']; tm = sh['touch_min']; out = []; left = collections.Counter()
    def grow(r, mw, mh):
        gx, gy = max(0, mw - r[2]), max(0, mh - r[3]); return [r[0] - gx / 2, r[1] - gy / 2, r[2] + gx, r[3] + gy]
    for f in flat:
        role = f['role']
        if role not in CONTROL: continue
        x, y, w, h = f['box']; v = f['vis']
        cs = 1 - (v[2] * v[3]) / (w * h) if w * h > 0 else 0
        if dead(f): left['under a dim layer (not live)'] += 1; continue
        if role == 'toggle': left['toggle (no rectangle of its own; its row is tapped)'] += 1; continue
        if cs > 0.5: left['more than half cut off by its list (out of view)'] += 1; continue
        if cs > 0.001: left['cut in part by its list (scrolled half out of view)'] += 1; continue
        anc = [q['id'] for q in chain(f)][1:]
        inside = next((byid[a]['name'] for a in anc if byid[a]['role'] in CONTROL), '')
        clip = byid[f['clips'][-1]] if f['clips'] else None
        base = dict(control=f['id'], role=role, anc=set(anc), inside=inside, state=f['el'].get('state', ''),
                    clip=(clip['vis'], clip['el'].get('clip')) if clip else None, in_list=bool(clip and clip.get('scrolls')))
        if role == 'stepper':
            hs = min(h, sz['stepper']['h']); at = sz['stepper']['arrow_touch']
            out.append(dict(base, name=f['name'] + ', left arrow', drawn=[x, y, hs, h], tool=[x + hs / 2 - at / 2, y + h / 2 - at / 2, at, at]))
            out.append(dict(base, name=f['name'] + ', right arrow', drawn=[x + w - hs, y, hs, h], tool=[x + w - hs / 2 - at / 2, y + h / 2 - at / 2, at, at]))
        elif role == 'slider':
            out.append(dict(base, name=f['name'], drawn=[x, y, w, h], tool=grow([x, y + h / 2 - sz['slider']['touch_h'] / 2, w, sz['slider']['touch_h']], tm[0], tm[1])))
        elif role in ('small', 'chip', 'icon'):
            out.append(dict(base, name=f['name'], drawn=[x, y, w, h], tool=grow([x, y, w, h], tm[0], tm[1])))
        else:
            out.append(dict(base, name=f['name'], drawn=[x, y, w, h], tool=[x, y, w, h]))
    return out, left, flat


def hits(th, s, db, fam, pinned_margin=False, list_stop=False):
    """For each thing the hit sides at scale s. Returns list of (hit_w, hit_h, shift_w, shift_h) in real pt."""
    res = []
    want = [(max(0.0, NEED / s - t['drawn'][2]) / 2, max(0.0, NEED / s - t['drawn'][3]) / 2) for t in th]     # growth each side wants, in reference pt
    for i, a in enumerate(th):
        ax0, ay0, aw, ah = a['drawn']; r = []
        for axis in (0, 1):
            lo = a['drawn'][axis]; ln = a['drawn'][2 + axis]; hi = lo + ln
            plo = a['drawn'][1 - axis] - want[i][1 - axis]; phi = a['drawn'][1 - axis] + a['drawn'][3 - axis] + want[i][1 - axis]
            lim = [lo - db[axis], db[2 + axis] - hi]                              # room to the block's edge, reference pt
            src = ["the block's edge", "the block's edge"]
            if pinned_margin and a.get('pin'):
                m = MARGIN[fam]; mm = (m[0], m[1]) if axis == 0 else (m[2], m[3])
                for k in (0, 1):
                    if a['pin'][axis][k]: lim[k] = mm[k]; src[k] = 'the margin'
            if list_stop and a['clip']:
                cv, cm = a['clip']
                if cm in (True, 'x') and axis == 0 or cm in (True, 'y') and axis == 1:
                    for k, q in ((0, lo - cv[axis]), (1, cv[axis] + cv[2 + axis] - hi)):
                        if q < lim[k]: lim[k] = q; src[k] = "its list window's edge"
            for j, b in enumerate(th):
                if j == i: continue
                if a['control'] != b['control'] and (a['control'] in b['anc'] or b['control'] in a['anc']): continue
                bplo = b['drawn'][1 - axis] - want[j][1 - axis]; bphi = b['drawn'][1 - axis] + b['drawn'][3 - axis] + want[j][1 - axis]
                if min(phi, bphi) - max(plo, bplo) <= 0.01: continue
                blo = b['drawn'][axis]; bhi = blo + b['drawn'][2 + axis]
                if bhi <= lo + 0.01 and (lo - bhi) / 2 < lim[0]: lim[0] = (lo - bhi) / 2; src[0] = f'"{b["name"]}" {lo - bhi:g} pt away'
                elif blo >= hi - 0.01 and (blo - hi) / 2 < lim[1]: lim[1] = (blo - hi) / 2; src[1] = f'"{b["name"]}" {blo - hi:g} pt away'
            lim = [max(0.0, q) for q in lim]
            L = ln * s; need = max(0.0, NEED - L)
            even = L + min(need / 2, lim[0] * s) + min(need / 2, lim[1] * s)
            shift = L + min(need, (lim[0] + lim[1]) * s)
            why = [('left', 'right', 'top', 'bottom')[2 * axis + k] + ' by ' + src[k] for k in (0, 1) if lim[k] * s < need / 2 - 1e-6]
            r += [even, shift, why]
        res.append((r[0], r[3], r[1], r[4], r[2] if r[0] <= r[3] else r[5]))
    return res


def run(compose=LIVE, light=False):
    rules = json.load(open(os.path.join(compose, 'rules.json')))['shapes']
    files = sorted(glob.glob(os.path.join(compose, 'layouts', '*', '*.json')))
    if not files: raise FileNotFoundError('no layouts/<screen>/*.json there')
    lay = []; skipped = collections.Counter(); left_all = {f: collections.Counter() for f in FAMS}
    for p in files:
        scr = p.split('/')[-2]
        try: L = json.load(open(p))
        except Exception as e: skipped['could not be read as JSON'] += 1; continue
        fam = L.get('shape')
        if fam not in FAMS: skipped['computer (not a touch shape)'] += 1; continue
        if scr.startswith('_example'): skipped['an example folder (_example_*), not a screen'] += 1; continue
        sh = rules[fam]; db = sh['design_box']
        th, left, flat = things(L, fam, sh)
        left_all[fam].update(left)
        hud_live = any(t['role'] == 'pause' for t in th)
        for t in th:
            x, y, w, h = t['drawn']
            out = x < db[0] - 0.01 or y < db[1] - 0.01 or x + w > db[2] + 0.01 or y + h > db[3] + 0.01
            t['outside'] = out
            pin = ((abs(x - db[0]) < 0.5, abs(x + w - db[2]) < 0.5), (abs(y - db[1]) < 0.5, abs(y + h - db[3]) < 0.5))
            t['pin'] = pin if (hud_live and not t['in_list'] and any(pin[0] + pin[1])) else None
        if light:
            lay.append(dict(path=p, screen=scr, name=os.path.basename(p)[:-5], fam=fam, ts=L.get('text_scale', 1), th=th, left=left)); continue
        H = {s: hits(th, s, db, fam) for s in S_LIST}; HP = {s: hits(th, s, db, fam, True) for s in S_LIST}; HL = {s: hits(th, s, db, fam, False, True) for s in S_LIST}
        for i, t in enumerate(th):
            t['hit'] = {s: min(H[s][i][0], H[s][i][1]) for s in S_LIST}; t['hit_list'] = {s: min(HL[s][i][0], HL[s][i][1]) for s in S_LIST}; t['hit_pin'] = {s: min(HP[s][i][0], HP[s][i][1]) for s in S_LIST}
            t['shift'] = {s: min(H[s][i][2], H[s][i][3]) for s in S_LIST}; t['why'] = {s: H[s][i][4] for s in S_LIST}
        lay.append(dict(path=p, screen=scr, name=os.path.basename(p)[:-5], fam=fam, ts=L.get('text_scale', 1), th=th, left=left, hud_live=hud_live,
                        lists=sum(1 for f in flat if f.get('scrolls')), boxes={f['id']: (f['name'], f['box']) for f in flat if f['role'] in CONTROL}))
    return lay, skipped, left_all, rules


def check_against_measures(lay):
    """Where the tool's own measures file is there: do my touch rectangles (the tool's rule) match the ones it wrote?"""
    same = diff = none = 0; ex = []
    for l in lay:
        m = os.path.join(LIVE, 'out', l['screen'], l['name'] + '_measures.json')
        if not os.path.exists(m): none += 1; continue
        try: d = json.load(open(m))
        except Exception: none += 1; continue
        dead = {c['id'] for c in d.get('controls', []) if not c.get('live', True)}
        theirs = sorted((t['name'], tuple(round(v, 1) for v in t['rect'])) for t in d.get('touch', []) if not t.get('cut') and t['control'] not in dead)
        mine = sorted((t['name'], tuple(round(v, 1) for v in t['tool'])) for t in l['th'])
        if theirs == mine: same += 1
        else:
            diff += 1
            if len(ex) < 6:
                # which is right: the measures file also holds the layout box of every control as the tool read it. Are those the layout's boxes now?
                import datetime, zoneinfo
                mt = lambda q: datetime.datetime.fromtimestamp(os.path.getmtime(q), zoneinfo.ZoneInfo('America/Boise')).strftime('%-I:%M:%S %p MT, %B %-d')
                moved = []
                for c in d.get('controls', []):
                    now = l['boxes'].get(c['id'])
                    if now is None: moved.append(f"{c['name']}: in the file, not a control of the layout now")
                    elif any(abs(u - v) > 0.01 for u, v in zip(c['box'], now[1])): moved.append(f"{c['name']}: box {', '.join(f'{v:g}' for v in c['box'])} in the file, {', '.join(f'{v:g}' for v in now[1])} in the layout now")
                newer = os.path.getmtime(l['path']) - os.path.getmtime(m)
                verdict = ('The file is stale: its own record of the layout boxes is not what the layout says now, and the layout was written after it. My reader is right for the layout as it stands; '
                           'the file was right for the layout it read. Composing that layout again mends it.' if moved and newer > 0 else
                           'The layout boxes in the file are the layout\'s boxes now, so the two readers differ on the rule itself: NOT explained.')
                ex.append(f"{l['screen']}/{l['name']}: mine {len(mine)} rectangles, the file {len(theirs)}; {len(set(mine) - set(theirs))} of mine not in the file, {len(set(theirs) - set(mine))} of the file's not in mine. "
                          f"The layout was written {mt(l['path'])}; the measures file {mt(m)}. " + ('Control boxes that differ: ' + '; '.join(moved) + '. ' if moved else '') + verdict)
    return same, diff, none, ex


def g(v): return f'{v:.1f}'


def sl(s): return {0.6875: '0.6875', 0.7: '0.70', 0.8: '0.80', 0.9: '0.90', 1.0: '1.00'}.get(s, f'{s:g}')


def main():
    lay, skipped, left_all, rules = run()
    same, diff, none, ex = check_against_measures(lay)
    # ---- files of every rectangle and of every layout
    with open(os.path.join(HERE, 'TOUCH_rects.tsv'), 'w', newline='') as f:
        wr = csv.writer(f, delimiter='\t')
        wr.writerow(['family', 'screen', 'layout', 'text_scale', 'thing', 'role', 'state', 'drawn_x', 'drawn_y', 'drawn_w', 'drawn_h', 'tool_touch_x', 'tool_touch_y', 'tool_touch_w', 'tool_touch_h',
                     'inside_control', 'in_a_list_that_scrolls', 'outside_design_box', 'pinned_hud_piece'] + [f'hit_side_s{s:g}' for s in S_LIST])
        for l in lay:
            for t in l['th']:
                pin = ''
                if t['pin']: pin = ' '.join(n for n, k in zip(('left', 'right', 'top', 'bottom'), t['pin'][0] + t['pin'][1]) if k)
                wr.writerow([l['fam'], l['screen'], l['name'], f"{l['ts']:g}", t['name'], t['role'], ' '.join(t['state']) if isinstance(t['state'], list) else t['state']]
                            + [f'{v:g}' for v in t['drawn']] + [f'{v:g}' for v in t['tool']] + [t['inside'], int(t['in_list']), int(t['outside']), pin] + [f"{t['hit'][s]:.2f}" for s in S_LIST])
    with open(os.path.join(HERE, 'TOUCH_layouts.tsv'), 'w', newline='') as f:
        wr = csv.writer(f, delimiter='\t')
        wr.writerow(['family', 'screen', 'layout', 'text_scale', 'touch_things', 'left_out', 'smallest_drawn_side_at_reference', 'smallest_drawn_thing']
                    + [f'smallest_hit_s{s:g}' for s in S_LIST] + [f'smallest_hit_thing_s{s:g}' for s in (0.6875, 0.75, 0.836, 1.0)])
        for l in lay:
            if not l['th']: wr.writerow([l['fam'], l['screen'], l['name'], f"{l['ts']:g}", 0, sum(l['left'].values())]); continue
            d = min(l['th'], key=lambda t: min(t['drawn'][2:]))
            wr.writerow([l['fam'], l['screen'], l['name'], f"{l['ts']:g}", len(l['th']), sum(l['left'].values()), f"{min(d['drawn'][2:]):g}", d['name']]
                        + [f"{min(t['hit'][s] for t in l['th']):.2f}" for s in S_LIST] + [min(l['th'], key=lambda t: t['hit'][s])['name'] for s in (0.6875, 0.75, 0.836, 1.0)])
    # ---- TOUCH.md
    o = ['# How small the touch things really get (draft ruling P2C-141, piece 2)', '',
         'By window_mock_maker for Project Planner. Made by `touch_p2c141.py` in this folder; every number is MEASURED by that script on the layout files '
         'of `/home/user/workspace/dk_compose/layouts/<screen>/*.json` as they stood when it ran (read only; nothing was run or written there).', '',
         '## 1. What the layouts carry, and what I did with it', '',
         '- The layouts carry NO touch rectangles as data. They carry, per element, a box in pt, a role, lists that scroll (clip, content_h, scroll) and dim layers. '
         'The compose tool works the touch rectangle out from role and box. I did the same by the tool\'s own rule (the block "touch rectangles" of `compose.py` in the release copy): '
         'the box for primary, secondary, tab, row, pause, iconbox, field and seal; small, chip and icon grown to 48 by 48; a slider\'s groove length by 48; a stepper\'s two arrows 48 by 48; a toggle none.',
         f'- Check of my reader against the tool (MEASURED): for {same + diff} layouts the tool\'s own measures file is in `dk_compose/out`. My rectangles are the same as the file\'s, name by name to 0.1 pt, on {same} of them; '
         f'{diff} differ; {none} have no file.' + (' The ones that differ (the first few), followed up: ' + ' | '.join(ex) if diff else ''),
         '- DRAWN rectangle of a touch thing: its layout box. For a stepper: each arrow\'s cell (plate height by plate height at the two ends). For a slider: its box, which is as high as the knob. '
         'The tool measures the drawn plate on the render; I made no render, so a plate that is drawn smaller than its box is not seen here.',
         '- HIT rectangle at a scale s: the drawn rectangle times s, grown evenly on each axis up to 48 real pt; each side stops at the midline to the nearest other touch thing on that side, '
         'and at the block\'s edge (the design box). "Smallest hit side" is the smaller of the two sides. This is the main column and the one the counts under 44 and under 40 are made on.',
         '- Other readings, each in its own column and none of them in the main numbers: (1) "free side takes the rest": a side that is stopped is made good by the other side, as far as that one is free. '
         '(2) "list window": a thing in a list also stops at the edge of the list\'s window (a tap outside the window is not on its row). (3) "P into the margin", see below.',
         '- "Evenly" is read strictly in the main column: each side takes half of what is missing, and a side that is stopped is not made good by the other side.',
         '- Pinned HUD pieces (marked P): on a layout whose Pause button is live, a touch thing that touches the design box\'s edge. In the main column it stops at that edge like every other thing '
         '(at the reference the block\'s edge is the safe box\'s edge, so "may grow to the safe box edge" gives it nothing there). The column "P pieces" gives the smallest hit side among the P pieces alone, first so stopped, then if a P piece may grow outwards by the family\'s own margin times s (the room to the window\'s edge where the system inset is no larger than that).',
         f'- Scales: {", ".join(sl(s) for s in S_LIST)}.', '',
         '## 2. What is in and what is out', '']
    n_fam = {f: [l for l in lay if l['fam'] == f] for f in FAMS}
    o += [f'- Layouts read: {len(lay)} for the three touch shapes (' + ', '.join(f"{f} {len(n_fam[f])}" for f in FAMS) + f'), from {len({l["screen"] for l in lay})} screen folders. '
          f'Of these {sum(1 for l in lay if abs(l["ts"] - 1) > 0.01)} are layouts at a larger Text size (1.25 or 1.5); they are counted with the rest and their names say so.',
          '- Left out: ' + '; '.join(f'{v} {k}' for k, v in skipped.items()) + '. The loose files in `layouts/` itself (not in a screen folder) were not read.',
          f'- Layouts with no live touch thing at all: {sum(1 for l in lay if not l["th"])} (' + ', '.join(sorted({l['screen'] for l in lay if not l['th']})) + '). They are not in the counts below.',
          '', 'Touch things that have no place in the numbers (what I could not model):', '']
    for f in FAMS:
        o.append(f'- {f}: ' + ('; '.join(f'{v} {k}' for k, v in sorted(left_all[f].items(), key=lambda kv: -kv[1])) or 'none') + '.')
    o += ['- Overlays over a page: only what the layout itself holds. A prompt drawn over a page with a dim layer makes the page\'s controls dead (left out, as the tool does). '
          'An overlay that is its own layout (a tooltip, a toast, a banner over the HUD) is not laid over the page it would cover, so a clash between the two is not seen.',
          '- Lists that scroll: a row or tile that is cut by its list in the picture\'s scroll position is left out (its seen part is an accident of the position). Rows wholly in view are in. '
          f'Layouts with at least one list that scrolls: {sum(1 for l in lay if l["lists"])}.',
          '- Things with no rectangle: toggles (the row is tapped; the row is in). The touch stick and anything that is not an element with a role (a drag on the map, a swipe) has no rectangle in a layout and is not here.',
          '- The live HUD in a real window is pinned to the safe box, not centred as a block; only the P column tries to speak for that.', '']
    mins = {}
    for f in FAMS:
        L = [l for l in n_fam[f] if l['th']]
        allth = [(t, l) for l in L for t in l['th']]
        d, dl = min(allth, key=lambda tl: min(tl[0]['drawn'][2:]))
        dmin = min(d['drawn'][2:])
        mins[f] = dict(drawn=dmin, what=f"{d['name']}, role {d['role']}, on {dl['screen']}/{dl['name']}")
        o += [f'## 3.{FAMS.index(f) + 1} {f}: {len(L)} layouts with touch things, {len(allth)} touch things', '',
              f'Smallest drawn side at the reference: {dmin:g} pt ({d["name"]}, role {d["role"]}, {d["drawn"][2]:g} x {d["drawn"][3]:g}, on {dl["screen"]}/{dl["name"]}).', '',
              'Smallest drawn side at the reference by role (pt, and how many things have that role): ' + ', '.join(
                  f"{r} {min(min(t['drawn'][2:]) for t, _ in allth if t['role'] == r):g} ({sum(1 for t, _ in allth if t['role'] == r)})" for r in CONTROL if any(t['role'] == r for t, _ in allth)) + '.', '',
              '| s | smallest drawn side (real pt) | smallest hit side | layouts under 44 | layouts under 40 | P pieces: stopped at the edge, then into the margin | free side takes the rest: smallest, under 44, under 40 | list window: smallest, under 44, under 40 | the worst five things by the main column (hit side: the thing, where, in how many layouts, what stops it) |',
              '|---|---|---|---|---|---|---|---|---|']
        for s in S_LIST:
            per = [min(t['hit'][s] for t in l['th']) for l in L]; perk = [min(t['shift'][s] for t in l['th']) for l in L]
            seen = {}
            for t, l in sorted(allth, key=lambda tl: tl[0]['hit'][s]):
                k = (t['name'], t['role'], round(t['drawn'][2]), round(t['drawn'][3]), round(t['hit'][s], 1), '; '.join(t['why'][s]))
                if k not in seen: seen[k] = [t, l, 0, set()]
                seen[k][2] += 1; seen[k][3].add(l['screen'])
            worst = sorted(seen.values(), key=lambda v: v[0]['hit'][s])[:5]
            wt = '<br>'.join(f"{g(t['hit'][s])}: {t['name']} ({t['role']}, drawn {t['drawn'][2]:g} x {t['drawn'][3]:g}{', P' if t['pin'] else ''}), on {l['screen']}/{l['name']}"
                             + (f' and {n - 1} more layouts' + (f' of {len(sc)} screens' if len(sc) > 1 else '') if n > 1 else '')
                             + (', stopped ' + ', '.join(t['why'][s]) if t['why'][s] else ', nothing stops it') for t, l, n, sc in worst)
            perl = [min(t['hit_list'][s] for t in l['th']) for l in L]
            pp = [t for t, l in allth if t['pin']]
            pcell = f"{g(min(t['hit'][s] for t in pp))}, then {g(min(t['hit_pin'][s] for t in pp))} ({len(pp)} pieces)" if pp else 'none'
            o.append(f"| {sl(s)} | {g(dmin * s)} | {g(min(per))} | {sum(v < 44 - 0.005 for v in per)} of {len(L)} | {sum(v < 40 - 0.005 for v in per)} of {len(L)} | {pcell} | "
                     f"{g(min(perk))}, {sum(v < 44 - 0.005 for v in perk)}, {sum(v < 40 - 0.005 for v in perk)} | {g(min(perl))}, {sum(v < 44 - 0.005 for v in perl)}, {sum(v < 40 - 0.005 for v in perl)} | {wt} |")
        # per screen at three scales
        o += ['', 'By screen (smallest hit side over the screen\'s layouts, and how many of its layouts fall under 44):', '',
              '| screen | layouts | touch things | smallest drawn at s = 1 | hit at 1.0 | hit at 0.916 | hit at 0.836 | hit at 0.75 | hit at 0.6875 | under 44 at 0.916 | under 44 at 0.836 | under 44 at 0.75 | under 44 at 0.6875 |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|']
        for scr in sorted({l['screen'] for l in L}):
            Ls = [l for l in L if l['screen'] == scr]
            row = [scr, str(len(Ls)), str(sum(len(l['th']) for l in Ls)), f"{min(min(t['drawn'][2:]) for l in Ls for t in l['th']):g}"]
            row += [g(min(t['hit'][s] for l in Ls for t in l['th'])) for s in (1.0, 0.916, 0.836, 0.75, 0.6875)]
            row += [str(sum(min(t['hit'][s] for t in l['th']) < 44 - 0.005 for l in Ls)) for s in (0.916, 0.836, 0.75, 0.6875)]
            o.append('| ' + ' | '.join(row) + ' |')
        o.append('')
    o += ['## 4. The files', '',
          '- `TOUCH_rects.tsv`: every touch thing of every layout: its drawn rectangle at the reference, the tool\'s touch rectangle, its marks, and its hit side at each s.',
          '- `TOUCH_layouts.tsv`: one line per layout: how many touch things, the smallest drawn side and the smallest hit side at each s, and which thing it is.',
          '- `TOUCH_min.json`: the smallest drawn side per family, read by `bestfit_p2c141.py` for part 7 of `TABLE.md`.', '']
    o += section5(lay, rules)
    open(os.path.join(HERE, 'TOUCH.md'), 'w').write('\n'.join(o))
    json.dump(mins, open(os.path.join(HERE, 'TOUCH_min.json'), 'w'), indent=1)
    print('layouts', len(lay), 'skipped', dict(skipped), 'check: same', same, 'differ', diff, 'no file', none)
    for e in ex: print('  ', e)


def section5(lay, rules):
    """The hit rule as ruling P2C-141 (f) lays it, on the reference-shaped window, the tightest window and every real touch line of TABLE.md."""
    sys.path.insert(0, HERE)
    import windows_p2c141 as Wn, bestfit_p2c141 as BF
    o = ['## 5. The hit rule as ruling P2C-141 (f) lays it (asked by the lead at 12:36 PM MT, December 1, 2026)', '',
         'Every number here is MEASURED by `touch_p2c141.py` on the same layouts as above.', '',
         'The rule as built: the drawn box times s, grown to 48 real pt on each axis where it is less, evenly to both sides; a side stops at the midline to the nearest other touch thing on that side '
         'and at the window\'s edge less the system\'s inset (so it may enter the family\'s own margin and the room beside a block); what a stopped side cannot give, the other side gives as far as its own stop lets it. '
         'A control inside a control does not stop it. Left out as in part 2: things under a dim layer, things cut by a list, toggles.', '',
         'Three windows:', '',
         '- REFERENCE-SHAPED: the family\'s reference window times s, its system insets times s, the block at its design place (centred in the safe box). By (c) that window gets s. '
         + ' '.join(f"{f}: {REF[f][0][0]} x {REF[f][0][1]}, insets top/bottom/left/right {'/'.join(str(v) for v in REF[f][1])}, so a thing may grow to x {ref_stops(f)[0]} to {ref_stops(f)[2]}, y {ref_stops(f)[1]} to {ref_stops(f)[3]} (design pt)." for f in FAMS)
         + ' The iPad reference has no stated insets in the researcher\'s list; I took top 32 and bottom 20, as the list gives every other iPad. The 1 pt of (c) is not taken off here: (f) says the system\'s inset.',
         '- TIGHTEST: a side stops at the design box\'s edge. That is a window whose system insets are as large as the family\'s own margins on every side. No window gives a thing inside the design box less room, so this is the floor over all windows. It is what `--check` tests.',
         '- REAL LINES: every touch line of `TABLE.md` (part 7: 87 lines of part 1 and the 5 added), each with its own insets, its family by ruling (d) (best fit, iPad on offer from 0.75), its own s by (c) with the 1 pt, the block centred in the safe box.', '']
    cache = {}
    def H(l, s, stops, edge="the window's edge less the inset"):
        k = (l['path'], round(s, 6), tuple(round(v, 4) for v in stops))
        if k not in cache: cache[k] = hits_f(l['th'], s, stops, edge)
        return cache[k]
    lines = [ln for ln in BF.lines_bf() if ln['touch']]
    assert not any(ln['bf'][0.75]['tie'] for ln in lines)
    ovl = 0
    for f in FAMS:
        L = [l for l in lay if l['fam'] == f and l['th']]; db = tuple(rules[f]['design_box'])
        o += [f'### 5.{FAMS.index(f) + 1} {f} ({len(L)} layouts with touch things)', '',
              '| s | reference-shaped: smallest hit side | under 48 | under 44 | the smallest thing | tightest: smallest hit side | under 48 | under 44 | the smallest thing |', '|---|---|---|---|---|---|---|---|---|']
        for s in S_F[f]:
            a = worst_of(L, lambda l: H(l, s, ref_stops(f))); b = worst_of(L, lambda l: H(l, s, db, "the design box's edge")); ovl += a['overlap'] + b['overlap']
            o.append(f"| {sl(s)} | {g(a['smallest'])} | {a['u48']} of {a['n']} | {a['u44']} of {a['n']} | {thing_txt(a)} | {g(b['smallest'])} | {b['u48']} of {b['n']} | {b['u44']} of {b['n']} | {thing_txt(b)} |")
        rows = []
        for ln in lines:
            if ln['bf'][0.75]['family'] != f: continue
            d = Wn.place(f, ln['W'], ln['H'], ln['ins']); t, b_, l_, r_ = ln['ins']; s = d['s']; ox, oy = d['origin']
            stops = ((l_ - ox) / s, (t - oy) / s, (ln['W'] - r_ - ox) / s, (ln['H'] - b_ - oy) / s)
            w = worst_of(L, lambda l: H(l, s, stops)); ovl += w['overlap']
            rows.append((ln, s, w))
            cache.clear()
        rows.sort(key=lambda r: (round(r[2]['smallest'], 2), -r[2]['u44'], -r[2]['u48'], r[1]))
        o += ['', f'Real lines that get this family ({len(rows)}), the worst first:', '',
              '| window | size | inset line | insets | s | smallest hit side | under 48 | under 44 | the smallest thing |', '|---|---|---|---|---|---|---|---|---|']
        for ln, s, w in rows:
            o.append(f"| {ln['window']} | {ln['W']:g} x {ln['H']:g} | {ln['line']} | {Wn.ins_txt(ln['ins'])} | {s:.3f} | {g(w['smallest'])} | {w['u48']} of {w['n']} | {w['u44']} of {w['n']} | {thing_txt(w) if w['u48'] else ''} |")
        ln, s, w = rows[0]
        prom = [r for r in rows if r[1] >= CHECK_S[f] - 0.0005]
        o += ['', f"The worst real line: {ln['window']} {ln['W']:g} x {ln['H']:g}, {ln['line']}, insets {Wn.ins_txt(ln['ins'])}, s {s:.3f}: smallest hit side {g(w['smallest'])}, {w['u48']} layouts under 48, {w['u44']} under 44."]
        if prom:
            ln, s, w = prom[0]
            o += [f"The worst real line inside the promise of (g) (s {CHECK_S[f]:g} or more, {len(prom)} lines): {ln['window']} {ln['W']:g} x {ln['H']:g}, {ln['line']}, insets {Wn.ins_txt(ln['ins'])}, s {s:.3f}: "
                  f"smallest hit side {g(w['smallest'])}, {w['u48']} layouts under 48, {w['u44']} under 44. Real lines inside the promise with any layout under 44: {sum(1 for r in prom if r[2]['u44'])}; with any under 48: {sum(1 for r in prom if r[2]['u48'])}."]
        o.append('')
        sys.stdout.write(f"{f}: worst real line {rows[0][0]['window']} {rows[0][0]['line']} s {rows[0][1]:.3f} hit {rows[0][2]['smallest']:.1f} u48 {rows[0][2]['u48']} u44 {rows[0][2]['u44']}\n")
    o += ['### 5.4 Do the hit rectangles overlap', '',
          f'Pairs of hit rectangles that overlap, over every layout, window and s of this part (a control inside a control and its outer one not counted): {ovl}.'
          + ('' if not ovl else ' A pair can overlap where two things lie cornerwise and one is pushed sideways by its own stop; the rule as written does not forbid it.'), '',
          '### 5.5 The gate', '',
          '`python3 touch_p2c141.py --check` writes nothing, lists the layouts and exits 1 if any hit side is under 44 pt at s 0.916 on the two phone families or at 0.75 on the iPad family, on the tightest window; '
          'exits 0 if none is, 2 if the layouts could not be read. `--window reference` tests the reference-shaped window instead. `--compose DIR` reads another compose folder than the live one. '
          'It needs only this one file and the compose folder\'s `rules.json` and `layouts/`.', '']
    print('overlapping pairs in part 5:', ovl)
    return o


if __name__ == '__main__':
    if '--check' in sys.argv:
        A = sys.argv[1:]
        win = A[A.index('--window') + 1] if '--window' in A else 'tight'
        comp = A[A.index('--compose') + 1] if '--compose' in A else LIVE
        if win not in ('tight', 'reference'): print('--window takes tight or reference'); sys.exit(2)
        sys.exit(check(comp, win))
    main()
