#!/usr/bin/env python3
"""Honest paint at the ruled size (RULING.md points 3 to 6): shared parts for Boards A2, B2, C2, D.

Imports, does not edit: honest_paint/hp.py (place, cross, put_rider, rider_pivot, overlay, the fixtures' layers),
src/ladder_cells.py, src/proof.py, src/tools/mark_paint.py, src/tools/mount_proof.py.
By code, no generator call. 96.4 px per L, 1:1.

OUTSET  mark_paint_outset_L = 0.32 + 0.15 = 0.47 L = 45.308 px.
footprint(card) = every pixel whose centre is within 45.308 + 0.5 px of a card pixel's centre (Euclidean distance
transform): a true offset with round corners. The 0.5 px is the half pixel from an edge pixel's centre to the
mask's boundary, so the painted boundary stands 45 whole pixels outside the card's (45.308 to the nearest pixel).

FRONTS ON THE FOOTPRINT (ruling point 5). mark_paint.fixture draws its front on the card's shape and cannot be told
another shape, so the front's layers are drawn here with mark_paint's own drawing class (mark_paint.Shapes: rect,
line, disk, arc; LIGHT_PX line weight) and handed to mark_paint.paint as its `motion` and `markings` layers, which
is how the fixture's own front reaches paint. Nothing in the paint recipe is new.
  lane  FX6-3: fixture band = rect(-L/2 + .10, -h + .12, L*(f - .5), h - .12), line at the band's front.
               here L and h are the painted lane's (3.20 + 0.94, 0.375 + 0.47), f = 0.5 as the fixture at stage 1,
               and the band is kept 0.10 L inside the round corners.
  disk  FX6-7: fixture fill radius r = .17 + 1.10 f = 0.72 L of 1.35 L (53.3%); here 53.3% of 1.82 L = 0.971 L.
  cone  FX8-1: fixture crescent = arc(.25 + .46 f, -26, 26) from the apex; here one arc of the same weight at
               1.05 L from the apex (the far rim of the footprint is at 0.75 + 0.47 = 1.22 L; 0.17 L inside it,
               so the crescent's dark surround clears the pale inner rim by 4 px), -26 to 26 degrees.
  bolt  FX8-5: the card's 0.22 L beam as the shot's track (ruling point 6), see beam().
"""
import sys, math
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent; ROOT = HERE.parent
sys.path.insert(0, str(ROOT / 'src')); sys.path.insert(0, str(ROOT / 'honest_paint'))
import hp                      # second order's builder (not edited)
LC, LP, mp, mk = hp.LC, hp.LP, hp.mp, hp.mk
PPL = 96.4
OUT_L = 0.47; OUT = OUT_L * PPL                 # 45.308 px
HURT_R = 0.32 * PPL                             # 30.848 px
RIM = mk.DARK_PX + mk.LIGHT_PX                  # 9 px of rims, painted inward
S = hp.S_LOCAL; O = S // 2
PALE = mk.rgb(mk.PALETTES['default'][1])
font = hp.font; INK, BG = hp.INK, hp.BG
DT = lambda m: cv.distanceTransform(np.uint8(m), cv.DIST_L2, cv.DIST_MASK_PRECISE)


def footprint(card):
    return DT(~card) <= OUT + .5


_front = {}


def front_local(kind):
    """The front on the footprint, upright in fixture coordinates: (motion layer, markings layer), uint8."""
    if kind not in _front:
        s = mk.Shapes(S, S, O, O); p = mk.LIGHT_PX; f = .10 + .80 * mk.STEPS[hp.STAGE]
        if kind == 'lane':
            L, h = 3.20 + 2 * OUT_L, .375 + OUT_L
            x = L * (f - .5)
            s.rect(-L / 2 + .10, -h + .12, x, h - .12, s.dd, 1)
            s.line([(x, -h + .10), (x, h - .10)], p, s.td)
        elif kind == 'disk':
            r = (.17 + 1.10 * f) / 1.35 * (1.35 + OUT_L)
            s.disk(r, layer=s.dd, ink=1); s.arc(r, 0, 360, p, s.td)
        elif kind == 'cone':
            s.x -= round(.375 * PPL)
            s.arc(.75 + OUT_L - .17, -26, 26, p, s.td)
        tick, dec = np.asarray(s.tick).copy(), np.asarray(s.decor).copy()
        if kind == 'lane':                       # keep the band off the round corners by the fixture's own inset
            fp = footprint(hp.local('lane')[0] > 127)
            dec[DT(fp) <= .10 * PPL] = 0
        _front[kind] = (tick, dec)
    return _front[kind]


def matrix(target, anchor=(0, 0), d=(1.0, 0.0)):
    dx, dy = d; ax, ay = O + anchor[0], O + anchor[1]
    return np.float64([[dx, -dy, target[0] - (dx * ax - dy * ay)], [dy, dx, target[1] - (dy * ax + dx * ay)]])


def warp(layer, size, M, kind='mask'):
    if kind == 'label': return cv.warpAffine(layer, M, size, flags=cv.INTER_NEAREST)
    w = cv.warpAffine(layer, M, size, flags=cv.INTER_LINEAR) > 127
    return w if kind == 'mask' else np.where(w, 255, 0).astype(np.uint8)


def place2(kind, size, target, anchor=(0, 0), d=(1.0, 0.0)):
    """card mask, footprint, and the front's two layers on the footprint, on a canvas of `size` (w, h)."""
    M = matrix(target, anchor, d)
    card = warp(hp.local(kind)[0], size, M)
    fp = footprint(card)
    if kind == 'bolt': return card, fp, None, None
    t, dec = front_local(kind)
    return card, fp, warp(t, size, M, 'tick'), warp(dec, size, M, 'label')


def paint(floor, mask, tick=None, decor=None):
    out, outer, pale, overflow = mk.paint(floor, mask, tick, 'default', mk.STEPS[hp.STAGE], markings=decor)
    assert overflow == 0
    return out


_beam = {}


def beam_local(part):
    """The card's 0.22 L beam upright: 'all' = whole track; 'lit' = shooter's end (-x) to the tip at half way;
    'rest' = beyond the tip. Drawn with mark_paint.Shapes.course, as the fixture draws its own line."""
    if part not in _beam:
        a, b = {'all': (0, 1), 'lit': (0, .5), 'rest': (.5, 1)}[part]
        s = mk.Shapes(S, S, O, O)
        s.course([(5.0 * (q - .50), 0) for q in np.linspace(a, b, 100)], .22)
        m = np.asarray(s.mask).copy()
        if part == 'rest': m[beam_local('lit') > 0] = 0
        _beam[part] = m
    return _beam[part]


def pale_on(img, fp, where, strength):
    """The paint's pale colour at `strength` on `where`, inside the rims only, with no dark edge of its own.
    mark_paint.paint always gives its motion layer a dark surround and has no strength for it, so this one step
    is done after paint() with mark_paint.alpha_blend, the blend paint() itself uses."""
    core = fp & (DT(fp) > RIM)
    mk.alpha_blend(img, PALE, where & core, strength)


def signed_depth(mask, p):
    """+ inside, - outside, px to the mask's boundary from pixel-centre point p (nearest pixel)."""
    x, y = round(p[0]), round(p[1])
    return float(DT(mask)[y, x] - .5) if mask[y, x] else -float(DT(~mask)[y, x] - .5)


def prove_measure():
    """Dummy with a known answer, and a must-fail, before any measure is trusted."""
    st = LP.self_test(); assert all(s['ok'] for s in st)
    m = np.zeros((260, 320), bool); m[120:220, 100:250] = True          # card box rows 120..219, cols 100..249
    g = footprint(m); res = dict(ladder_self_test_ok=len(st), outset_px=round(OUT, 3))
    pn = (175.0, 119.5 - HURT_R); pw = (99.5 - HURT_R, 170.0)           # 30.848 px outside the N and the W edge
    res['box_card_depth_N'] = round(LP.measure(m, pn, 'N'), 3); res['box_card_depth_W'] = round(LP.measure(m, pw, 'W'), 3)
    res['box_paint_depth_N'] = round(LP.measure(g, pn, 'N'), 3); res['box_paint_depth_W'] = round(LP.measure(g, pw, 'W'), 3)
    res['ideal_paint_depth'] = round(OUT - HURT_R, 3)                   # 14.46
    res['whole_pixel_outline_px'] = int(LP.measure(g, (175.0, 119.5), 'N'))   # how far the outline really moved
    assert abs(res['box_card_depth_N'] + HURT_R) < 1e-6 and abs(res['box_card_depth_W'] + HURT_R) < 1e-6
    assert abs(res['box_paint_depth_N'] - res['ideal_paint_depth']) <= .5 and abs(res['box_paint_depth_W'] - res['ideal_paint_depth']) <= .5
    diag = [k for k in range(1, 70) if g[120 - k, 100 - k]]
    res['corner_reach_px_on_diagonal'] = round(max(diag) * math.sqrt(2), 2); res['corner_reach_if_square'] = round(45 * math.sqrt(2), 2)
    assert abs(res['corner_reach_px_on_diagonal'] - OUT) <= 1.0
    wrong = LP.measure(g, (175.0, pn[1] + 3), 'N'); res['must_fail_3px_shift_reads'] = round(wrong, 3)
    assert abs(wrong - res['box_paint_depth_N'] - 3) < 1e-9
    old = hp.grow(m); res['must_fail_old_0445_outset_reads'] = round(LP.measure(old, pn, 'N'), 3)   # the second order's size must not pass for 0.47
    assert abs(res['must_fail_old_0445_outset_reads'] - res['box_paint_depth_N']) >= 1.0
    return res
