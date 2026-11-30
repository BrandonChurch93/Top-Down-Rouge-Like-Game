#!/usr/bin/env python3
"""Fifth order: shared parts. Imports (does not edit) honest_paint_3/hp3.py, honest_paint_2/hp2.py and boards.py,
honest_paint/hp.py, src/*. By code, no generator call, 96.4 px per L.

FRONTS AT ANY PROGRESS f (0 = just begun, 1 = arrived). hp2.front_local draws every front at the fixture's stage 1
(f = 0.5); the fifth order needs one front plainly ahead of the others, so the same drawing takes f here:
  lane  band from the attacker's end to L * f of the painted length, line at its front            share = f
  disk  fill radius (.17 + 1.10 f) / 1.35 of the painted radius, ring at its edge                 share = (.17 + 1.10 f) / 1.35
  cone  one thin arc at (.25 + .46 f) / .71 of 1.05 L from the apex (the fixture's own crescent law, .25 + .46 f of a
        .75 L reach, scaled so that it ARRIVES at Board A2's arc, 0.17 L inside the far rim)       share = (.25 + .46 f) / .71
  bolt  lit from the shooter to the tip at f of the 5 L track, the rest faint                     share = f
front4(kind, .5) is hp2.front_local(kind) for lane and disk, front4('cone', 1) is hp2.front_local('cone') and
beam4(.5) is hp2.beam_local's, pixel for pixel (prove()).

layered2 = boards.layered with BD4's points 4 and 5: marks come in draw order (soonest last); two solids that overlap
are one solid strength; a later mark's solid wipes earlier fronts under it; way 4 = way 3 with the pale inner line
6 px wide (3 px wider, outward) wherever the dark line beside it was left out.
"""
import sys
from pathlib import Path
import numpy as np, cv2 as cv
HERE = Path(__file__).resolve().parent; ROOT = HERE.parent
sys.path.insert(0, str(ROOT / 'honest_paint_3'))
import hp3
from hp3 import hp2, boards, hp, mk, LP, PPL, OUT, HURT_R, DT, font, INK, BG, footprint, mp
S, O, OUT_L = hp2.S, hp2.O, hp2.OUT_L
GHOST = .35
_f, _b = {}, {}


def share(kind, f):
    return {'lane': f, 'bolt': f, 'disk': (.17 + 1.10 * f) / 1.35, 'cone': (.25 + .46 * f) / .71}[kind]


def front4(kind, f):
    key = (kind, round(f, 4))
    if key not in _f:
        s = mk.Shapes(S, S, O, O); p = mk.LIGHT_PX
        if kind == 'lane':
            L, h = 3.20 + 2 * OUT_L, .375 + OUT_L; x = L * (f - .5)
            s.rect(-L / 2 + .10, -h + .12, x, h - .12, s.dd, 1); s.line([(x, -h + .10), (x, h - .10)], p, s.td)
        elif kind == 'disk':
            r = (.17 + 1.10 * f) / 1.35 * (1.35 + OUT_L)
            s.disk(r, layer=s.dd, ink=1); s.arc(r, 0, 360, p, s.td)
        elif kind == 'cone':
            s.x -= round(.375 * PPL)
            s.arc((.25 + .46 * f) / .71 * (.75 + OUT_L - .17), -26, 26, p, s.td)
        tick, dec = np.asarray(s.tick).copy(), np.asarray(s.decor).copy()
        if kind == 'lane':
            fp = footprint(hp.local('lane')[0] > 127); dec[DT(fp) <= .10 * PPL] = 0
        _f[key] = (tick, dec)
    return _f[key]


def beam4(q):
    """(lit, rest) of the 0.22 L track upright: lit from the shooter's end to the tip at q, rest beyond it."""
    key = round(q, 4)
    if key not in _b:
        def part(a, b):
            s = mk.Shapes(S, S, O, O); s.course([(5.0 * (t - .50), 0) for t in np.linspace(a, b, 100)], .22); return np.asarray(s.mask).copy()
        lit = part(0, q) if q > 0 else np.zeros((S, S), np.uint8); rest = part(q, 1) if q < 1 else np.zeros((S, S), np.uint8)
        rest[lit > 0] = 0; _b[key] = (lit, rest)
    return _b[key]


def place4(kind, size, target, anchor, d, f, ghost=GHOST):
    """card, footprint, front layers at progress f, and (bolt) the call that draws the track."""
    M = hp2.matrix(target, anchor, d); card = hp2.warp(hp.local(kind)[0], size, M); fp = footprint(card)
    if kind == 'bolt':
        lit, rest = (hp2.warp(x, size, M) for x in beam4(f))
        def extra(img, fp=fp, lit=lit, rest=rest):
            hp2.pale_on(img, fp, lit, 1.0); hp2.pale_on(img, fp, rest, ghost)
        return card, fp, None, None, extra
    t, dec = front4(kind, f)
    return card, fp, hp2.warp(t, size, M, 'tick'), hp2.warp(dec, size, M, 'label'), None


def stacked(floor, marks):
    """Way 1: every mark painted over the last with mark_paint.paint; the wash stacks, every rim whole."""
    img = np.array(floor, np.uint8, copy=True)
    for m in marks:
        img = hp2.paint(img, m['fp'], m['tick'], m['decor'])
        if m['extra']: m['extra'](img)
    return img, 0


def layered2(floor, marks, way, wash=boards.WASH):
    """Ways 2, 3, 4. marks: dicts fp, tick, decor, extra, in draw order (the soonest last)."""
    out = np.array(floor, np.uint8, copy=True); R = [boards.rings(m['fp']) for m in marks]; n = len(marks)
    ucore = np.zeros(out.shape[:2], bool)
    for _, _, core in R: ucore |= core
    mk.alpha_blend(out, boards.F_, ucore, wash)
    base = out.copy(); solid = np.zeros_like(ucore)          # base: wash and solids, no fronts
    for m, (_, _, core) in zip(marks, R):
        if m['decor'] is not None:
            assert not (m['decor'] == 2).any()
            sol = core & (m['decor'] == 1); new = sol & ~solid
            mk.alpha_blend(base, boards.K_, new, .82); solid |= new
            out[sol] = base[sol]                              # one solid strength; earlier fronts under this solid are wiped
        if m['tick'] is not None:
            t = np.uint8(m['tick'] > 0); sur = cv.dilate(t, cv.getStructuringElement(cv.MORPH_ELLIPSE, (7, 7))) > 0
            mk.alpha_blend(out, boards.D_, sur & core); mk.alpha_blend(out, boards.P_, (m['tick'] > 0) & core)
        if m['extra']: m['extra'](out)
    others = [np.any([marks[j]['fp'] for j in range(n) if j != i], axis=0) if n > 1 else np.zeros_like(ucore) for i in range(n)]
    dropped = 0; wide = 0
    for (outer, _, _), other in zip(R, others):
        if way >= 3: dropped += int((outer & other).sum()); outer = outer & ~other
        mk.alpha_blend(out, boards.D_, outer)
    for m, (outer, pale, _), other in zip(marks, R, others):
        if way == 4:
            w = outer & other & (DT(m['fp']) > mk.DARK_PX - mk.LIGHT_PX); wide += int(w.sum()); pale = pale | w
        mk.alpha_blend(out, boards.P_, pale)
    return out, dict(dark_rim_px_left_out=dropped, pale_px_added=wide)


def half(img):
    """Exact 2 x 2 average, no sharpening: each output pixel is the mean of its four, rounded to the nearest whole."""
    h, w = img.shape[:2]; assert h % 2 == 0 and w % 2 == 0
    return np.floor(img.reshape(h // 2, 2, w // 2, 2, -1).astype(np.float64).mean((1, 3)) + .5).astype(np.uint8)


def prove(F):
    res = {}
    for kind, f in (('lane', .5), ('disk', .5), ('cone', 1.0)):
        a, b = front4(kind, f), hp2.front_local(kind)
        res[f'{kind}_front_at_{f}_differs_from_hp2_px'] = int((a[0] != b[0]).sum() + (a[1] != b[1]).sum()); assert res[f'{kind}_front_at_{f}_differs_from_hp2_px'] == 0
        c = front4(kind, f - .1); res[f'{kind}_must_fail_at_{round(f - .1, 2)}_px'] = int((c[0] != b[0]).sum() + (c[1] != b[1]).sum()); assert res[f'{kind}_must_fail_at_{round(f - .1, 2)}_px'] > 200
    lit, rest = beam4(.5); res['beam_at_half_differs_from_hp2_px'] = int((lit != hp2.beam_local('lit')).sum() + (rest != hp2.beam_local('rest')).sum()); assert res['beam_at_half_differs_from_hp2_px'] == 0
    assert int((beam4(.8)[0] != hp2.beam_local('lit')).sum()) > 2000
    # layered2 on one mark must be mark_paint.paint byte for byte, in every way; with a changed wash it must not
    floor = mp.get_patch(F[1], 700, 500, *mp.POSITIONS[4]).copy()
    for kind in ('cone', 'lane', 'disk'):
        _, fp, tk, dec = hp2.place2(kind, (700, 500), (350, 250)); m = [dict(fp=fp, tick=tk, decor=dec, extra=None)]
        a = hp2.paint(floor, fp, tk, dec)
        res[kind + '_one_mark_differing_px_ways_2_3_4'] = [int(np.any(a != layered2(floor, m, w)[0], axis=-1).sum()) for w in (2, 3, 4)]
        assert res[kind + '_one_mark_differing_px_ways_2_3_4'] == [0, 0, 0]
        res[kind + '_must_fail_differing_px'] = int(np.any(a != layered2(floor, m, 2, wash=boards.WASH + .02)[0], axis=-1).sum()); assert res[kind + '_must_fail_differing_px'] > 1000
    # two lanes crossing: the solids are one strength (no pixel darker than a single lane's solid on a flat floor)
    flat = np.full((500, 700, 3), 119, np.uint8); ms = []
    for d in ((1.0, 0.0), (0.0, 1.0)):
        card, fp, tk, dec, ex = place4('lane', (700, 500), (350, 250), (0, 0), d, .9); ms.append(dict(fp=fp, tick=tk, decor=dec, extra=ex))
    one = layered2(flat, ms[:1], 2)[0]; two = layered2(flat, ms, 2)[0]; st = stacked(flat, ms)[0]
    solid_col = one[250, 300]; both = (ms[0]['decor'] == 1) & (ms[1]['decor'] == 1) & (DT(ms[0]['fp']) > 20) & (DT(ms[1]['fp']) > 20)
    lines = cv.dilate(np.uint8((ms[0]['tick'] > 0) | (ms[1]['tick'] > 0)), np.ones((9, 9), np.uint8)) > 0
    res['crossing_solids_px_tested'] = int((both & ~lines).sum())
    res['crossing_solids_px_not_one_solid_colour_layered'] = int(np.any(two[both & ~lines] != solid_col, axis=-1).sum())
    res['crossing_solids_px_not_one_solid_colour_stacked_must_fail'] = int(np.any(st[both & ~lines] != solid_col, axis=-1).sum())
    assert res['crossing_solids_px_tested'] > 2000 and res['crossing_solids_px_not_one_solid_colour_layered'] == 0 and res['crossing_solids_px_not_one_solid_colour_stacked_must_fail'] > 2000
    # way 3 against way 2 differs only in dark rim pixels; way 4 against way 3 only by the added pale pixels
    w2, _ = layered2(flat, ms, 2); w3, d3 = layered2(flat, ms, 3); w4, d4 = layered2(flat, ms, 4)
    res['two_lanes_way3_dark_px_left_out'] = d3['dark_rim_px_left_out']; res['two_lanes_px_way2_vs_way3'] = int(np.any(w2 != w3, axis=-1).sum())
    res['two_lanes_way4_pale_px_added'] = d4['pale_px_added']; res['two_lanes_px_way3_vs_way4'] = int(np.any(w3 != w4, axis=-1).sum())
    assert 0 < res['two_lanes_px_way2_vs_way3'] <= d3['dark_rim_px_left_out'] and 0 < res['two_lanes_px_way3_vs_way4'] <= d4['pale_px_added']
    # the pale line's width, counted along one row through a lane's long edge where its dark line is left out
    P_ = np.array(boards.P_, np.uint8).reshape(-1)[:3] if not isinstance(boards.P_, tuple) else np.array(boards.P_, np.uint8)
    col = 350 + 30; rows = np.arange(250, 250 + 120)          # down from the middle of lane 1 (horizontal) to beyond its lower edge, inside lane 2 (vertical)
    run = lambda im: int(max((len(list(g)) for k, g in __import__('itertools').groupby(np.all(im[rows, col] == P_, axis=-1)) if k), default=0))
    res['pale_line_px_way3'] = run(w3); res['pale_line_px_way4'] = run(w4); res['pale_line_px_way2'] = run(w2)
    assert res['pale_line_px_way3'] == mk.LIGHT_PX and res['pale_line_px_way4'] == 2 * mk.LIGHT_PX
    # half(): a flat colour stays; 1 px stripes of 0 and 255 become 128 everywhere (no ringing); must-fail: nearest-neighbour does not
    st_ = np.zeros((8, 8, 3), np.uint8); st_[:, ::2] = 255
    res['half_flat_ok'] = bool((half(np.full((8, 8, 3), 77, np.uint8)) == 77).all()); res['half_stripes_values'] = sorted({int(v) for v in half(st_).reshape(-1)})
    res['half_must_fail_nearest_values'] = sorted({int(v) for v in cv.resize(st_, (4, 4), interpolation=cv.INTER_NEAREST).reshape(-1)})
    assert res['half_flat_ok'] and res['half_stripes_values'] == [128] and res['half_must_fail_nearest_values'] != [128]
    return res
