#!/usr/bin/env python3
"""C1 (LR222 e): the knight on the danger marks. Made by code; no generator call.

  python3 r6/code/C1_knight_marks.py            (from /home/user/workspace)

Rig: KN1-1 (Round 3 KN1 clean, largest alpha piece) and MO14-2 (Round 4 clean), each cut by
mount_proof.transparent_rig and sized by mount_proof.resize_rig to 91 px tall (the tool's game size at
96.4 px/L). Edge and shadow: mount_proof.pose (LR113: 2 px dark edge, 0.75 x 0.24 L shadow at 35%,
light companion on LA1 and LA2, dark only on LA8). Measure: mount_proof.edge_score, run on the floor
with the mark already laid under him (p10 of the contour ratio; pass >= 3.0).
Marks: mark_paint.fixture + mark_paint.paint, default palette, stage 1 (progress 0.5), true shape at
96.4 px/L, no squash (LR230). Floors: mount_proof's floors (land painting fitted to 24 L wide).
Placements: on = the anchor on the middle of the mark's dark rim stroke (3 px inside the mask edge);
in = the anchor on the mark's deepest point (largest distance from its edge); out = the anchor 0.40 L
outside the mask edge (shadow wholly outside), used only on the blind sheet.
"""
import json, sys, random
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw, ImageFont

W0 = Path('/home/user/workspace')
sys.path.insert(0, str(W0 / 'c1/work'))
import mount_proof as mp   # corrected copy from pp/tools (LR225)
import mark_paint as mk    # research/round6/tools/mark_paint.py

IN = W0 / 'c1/c1'
import os
# Switch for the LR113 light companion per land: C1_LIGHT="1,2" (LR113, default), "1,2,8", "all". C1_OUT = output folder.
_L = os.environ.get('C1_LIGHT', '1,2')
LIGHT = set(range(1, 9)) if _L == 'all' else {int(v) for v in _L.split(',') if v}
OUT = Path(os.environ.get('C1_OUT', str(W0 / 'r6/c1out'))); OUT.mkdir(parents=True, exist_ok=True)
PPL = 96.4
CW, CH = 300, 240          # cell, px at game size
MARG = 640                 # paint margin round the cell so no mark is cut by the canvas
MARKS = [m for m in mk.MARKS if m.startswith(('FX6', 'FX8'))]   # the 14 danger marks on the ground
LANDS = {1: 'LA1', 2: 'LA2', 8: 'LA8'}
FILES = {'LA1': 'Rouge lite Game - Round 3 LA1 - Clean - 1672x941.png',
         'LA2': 'Rouge lite Game - Round 3 LA2 - Clean - 1672x941.png',
         'LA8': 'Rouge lite Game - Round 4 LA8 - Clean - 1672x941.png'}
RIGS = {'KN1-1': ('Destrier', 'Rouge lite Game - Round 3 KN1 - Clean - 1672x941.png', .49),   # MEASURED hoof midpoint
        'MO14-2': ('Ember Wingless Drake', 'Rouge lite Game - Round 4 MO14-2 - Clean - 1448x1086.png', .53)}  # STATED in mount_proof
STAGE = 1
OUTSIDE = round(.40 * PPL)


def floors():
    out = {}
    for land, code in LANDS.items():
        im = np.array(Image.open(IN / FILES[code]).convert('RGB'))
        f = 24 * mp.SCALE / im.shape[1]
        out[land] = cv.resize(im, (round(im.shape[1] * f), round(im.shape[0] * f)))
    return out


def rigs(filt=cv.INTER_AREA):
    r = {}
    for code, (_, f, frac) in RIGS.items():
        rig = mp.transparent_rig(Image.open(IN / f))
        if filt == cv.INTER_AREA:
            r[code] = mp.resize_rig(rig, 91) + (frac,)
        else:   # tolerance run: same premultiplied resize with another filter
            h = 91; w = round(rig.shape[1] * h / rig.shape[0]); a = rig[..., 3].astype(np.float32) / 255
            b = cv.resize(a, (w, h), interpolation=filt)
            pm = cv.resize(rig[..., :3].astype(np.float32) * a[..., None], (w, h), interpolation=filt)
            rgb = np.clip(np.rint(pm / np.maximum(b, 1e-7)[..., None]), 0, 255).astype(np.uint8)
            r[code] = (rgb, np.clip(b, 0, 1), frac)
    return r


def anchor(alpha, frac):
    h, w = alpha.shape
    x = (CW - w) // 2
    return x + frac * w, 12 + .945 * h


def mark_points(mark):
    """Target points in mark coordinates (px from the fixture origin): deep, rim N/S, out N/S."""
    S = 2 * MARG + 400
    s = mk.fixture(mark, STAGE, S, S, S // 2, S // 2)
    m = np.asarray(s.mask) > 127
    d = cv.distanceTransform(np.uint8(m), cv.DIST_L2, cv.DIST_MASK_PRECISE)
    ys, xs = np.nonzero(d >= d.max() - .5)
    cy, cx = np.nonzero(m); c = np.array([cy.mean(), cx.mean()])
    k = np.argmin((ys - c[0]) ** 2 + (xs - c[1]) ** 2)
    dy, dx = int(ys[k]), int(xs[k])
    col = m[:, dx]
    n = dy
    while n > 0 and col[n - 1]: n -= 1          # first row of the mask going north
    s_ = dy
    while s_ < S - 1 and col[s_ + 1]: s_ += 1   # last row going south
    o = S // 2
    P = lambda y: (dx - o, y - o)
    return {'in': P(dy), 'onN': P(n + 3), 'onS': P(s_ - 3), 'outN': P(n - OUTSIDE), 'outS': P(s_ + OUTSIDE),
            'deep_px': float(d.max())}


def lay(mark, floor_cell, ax, ay, pt, shift=(0, 0)):
    """Paint the mark on the cell floor so that mark point pt lands on (ax, ay)."""
    big = cv.copyMakeBorder(floor_cell, MARG, MARG, MARG, MARG, cv.BORDER_REFLECT)
    H, Wd = big.shape[:2]
    ox = round(MARG + ax - pt[0]) + shift[0]; oy = round(MARG + ay - pt[1]) + shift[1]
    s = mk.fixture(mark, STAGE, Wd, H, ox, oy)
    mask = np.asarray(s.mask) > 127
    out, outer, pale, overflow = mk.paint(big, mask, np.asarray(s.tick), 'default', mk.STEPS[STAGE],
                                          markings=np.asarray(s.decor))
    sl = np.s_[MARG:MARG + CH, MARG:MARG + CW]
    return out[sl], mask[sl], overflow


def patch(floor, pos):
    x, y = pos
    return mp.get_patch(floor, CW, CH, x, y).copy()


def measure(cell_floor, rig, land, edge=True):
    srgb, a, frac = rig
    r = mp.pose(cell_floor, srgb, a, frac, light=land in LIGHT)
    p10b, p10, med, f3, n = mp.edge_score(*r)
    return r, dict(p10_before=round(float(p10b), 3), p10=round(float(p10), 3), median=round(float(med), 3),
                   share_ge_3=round(float(f3), 4), contour_px=int(n))


def main():
    F = floors(); R = rigs(); R2 = rigs(cv.INTER_LINEAR)
    pts = {m: mark_points(m) for m in MARKS}
    cells = []
    # placement order: on and in for the plate; on alternates north and south rim by floor
    for mark in MARKS:
        for place in ('on', 'in'):
            for land in LANDS:
                for rc in RIGS:
                    side = ('N' if land in (1, 8) else 'S') if rc == 'KN1-1' else ('S' if land in (1, 8) else 'N')
                    key = 'in' if place == 'in' else 'on' + side
                    cells.append(dict(mark=mark, place=place, key=key, land=land, rig=rc))
    # outside cells for the blind sheet only: one per mark and floor, rig alternating
    outs = []
    for i, mark in enumerate(MARKS):
        for j, land in enumerate(LANDS):
            rc = list(RIGS)[(i + j) % 2]
            outs.append(dict(mark=mark, place='out', key='outN' if (i + j) % 3 else 'outS', land=land, rig=rc))
    rows = []
    shown = {}
    for c in cells + outs:
        rig = R[c['rig']]; ax, ay = anchor(rig[1], rig[2]); pt = pts[c['mark']][c['key']]
        per = []
        for pi, pos in enumerate(mp.POSITIONS):
            fl, mask, ovf = lay(c['mark'], patch(F[c['land']], pos), ax, ay, pt)
            r, s = measure(fl, rig, c['land'])
            s['pos'] = pi
            per.append(s)
            if pi == 4:
                shown[id(c)] = (r[1], r[0], mask)
                # where the anchor sits on the laid mask (MEASURED on the shown cell)
                iy, ix = int(round(ay)), int(round(ax))
                dist_in = cv.distanceTransform(np.uint8(mask), cv.DIST_L2, cv.DIST_MASK_PRECISE)[iy, ix]
                dist_out = cv.distanceTransform(np.uint8(~mask), cv.DIST_L2, cv.DIST_MASK_PRECISE)[iy, ix]
                c['anchor_px'] = [round(ax, 1), round(ay, 1)]
                c['anchor_in_mask'] = bool(mask[iy, ix])
                c['anchor_depth_px'] = round(float(dist_in if mask[iy, ix] else -dist_out), 1)
                c['overflow'] = ovf
                # tolerance on the shown patch: 1 px shift of the mark, and the other resize filter
                fl1, _, _ = lay(c['mark'], patch(F[c['land']], pos), ax, ay, pt, shift=(1, 0))
                fl2, _, _ = lay(c['mark'], patch(F[c['land']], pos), ax, ay, pt, shift=(0, 1))
                t1 = measure(fl1, rig, c['land'])[1]['p10']; t2 = measure(fl2, rig, c['land'])[1]['p10']
                rig2 = R2[c['rig']]; ax2, ay2 = anchor(rig2[1], rig2[2])
                fl3, _, _ = lay(c['mark'], patch(F[c['land']], pos), ax2, ay2, pt)
                t3 = measure(fl3, rig2, c['land'])[1]['p10']
                c['tol_readings'] = [s['p10'], t1, t2, t3]
                c['tol'] = round(max(abs(t - s['p10']) for t in (t1, t2, t3)), 3)
        c['shown'] = per[4]
        c['worst'] = min(per, key=lambda q: q['p10'])
        c['worst_before'] = min(q['p10_before'] for q in per)
        c['pass'] = c['worst']['p10'] >= mp.INK_PASS
        rows.append(c)
        print(c['mark'], c['place'], c['key'], LANDS[c['land']], c['rig'], 'shown', c['shown']['p10'], 'worst', c['worst']['p10'],
              'tol', c['tol'], 'depth', c['anchor_depth_px'], flush=True)
    for c in rows:
        c['_img'] = shown[id(c)]
    return rows, F, R, pts


if __name__ == '__main__':
    import pickle
    rows, F, R, pts = main()
    pickle.dump([{k: v for k, v in c.items()} for c in rows], open(OUT / 'cells.pkl', 'wb'))
    json.dump({m: {k: v for k, v in p.items()} for m, p in pts.items()}, open(OUT / 'mark_points.json', 'w'), indent=1)
