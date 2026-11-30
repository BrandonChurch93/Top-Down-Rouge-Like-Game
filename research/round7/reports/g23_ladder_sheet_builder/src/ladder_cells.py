#!/usr/bin/env python3
"""G23 depth ladder: the knight at a ladder of depths against a danger mark's outer drawn edge.
Made by code from pictures that exist; no generator call.

  python3 src/ladder_cells.py        (from the builder folder; writes work/cells.pkl)

A CHANGED COPY of references/drafts/round-6/extra/C1/diagnostic/C1_knight_marks.py (origin/main).
Kept as C1 has them: PPL 96.4, cell 300 x 240, rig cut by mount_proof.transparent_rig and sized by
mount_proof.resize_rig to 91 px tall (INTER_AREA), anchor() (KN1-1 frac .49, MO14-2 frac .53, y = 12 + .945 h),
floors() (land painting fitted to 24 L wide), the centre floor patch mp.POSITIONS[4] that C1 shows,
mark_paint.fixture + mark_paint.paint (default palette, stage 1, progress 0.5, true shape),
mount_proof.pose for the rider edge and contact shadow.
Changed:
  1. paths (tools and pictures come from src/tools and src/in, fetched with git show origin/main);
  2. light companion ON on every floor (the diagnostic run's C1_LIGHT switch, fixed to all);
  3. mark_points() replaced by edge_points(): the mark's N, S, E, W outer edge on a chosen line, so the
     pivot can be put at any signed depth along the normal to that edge, inside or outside (C1 only had
     3 px inside, deepest point, or 0.40 L outside on N and S);
  4. MARG 640 -> 900 so the 8 L lane is never cut by the paint canvas when the pivot is at its end;
  5. lay() is given the nearer whole-pixel origin along the normal (ties go to the inside), see main();
  6. the 9-patch edge reading and the tolerance runs are dropped (one reading on the shown patch is kept).
Depth convention: the edge is the boundary between the last mask pixel and the first pixel off the mask
(a half-integer coordinate; pixel centres are integers, as in mount_proof.pose). depth > 0 = pivot inside.
"""
import sys, pickle, json
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE / 'tools'))
import mount_proof as mp   # research/round6/tools/mount_proof.py @ origin/main (carries the LR225 note)
import mark_paint as mk    # research/round6/tools/mark_paint.py @ origin/main

IN = HERE / 'in'
WORK = ROOT / 'work'; WORK.mkdir(exist_ok=True)
PPL = 96.4
CW, CH = 300, 240
MARG = 900
LANDS = {1: 'LA1', 2: 'LA2', 8: 'LA8'}
FILES = {'LA1': 'Rouge lite Game - Round 3 LA1 - Clean - 1672x941.png',
         'LA2': 'Rouge lite Game - Round 3 LA2 - Clean - 1672x941.png',
         'LA8': 'Rouge lite Game - Round 4 LA8 - Clean - 1672x941.png'}
RIGS = {'KN1-1': ('Destrier', 'Rouge lite Game - Round 3 KN1 - Clean - 1672x941.png', .49),
        'MO14-2': ('Ember Wingless Drake', 'Rouge lite Game - Round 4 MO14-2 - Clean - 1448x1086.png', .53)}
STAGE = 1
# The two marks. along_L = where on the mark the pivot line sits (L from the fixture origin):
#   N and S edges are taken on the column x = along_L[0]; E and W edges on the row y = along_L[1].
MARKS = {'FX6-7': dict(short='disk', along_L=(0.0, 0.0)),     # 1.35 L radius disk (2.70 L across)
         'FX6-4': dict(short='lane', along_L=(2.0, 0.0))}     # 8.00 x 1.40 L lane; N/S taken 2 L east of its
                                                              # middle so the travelling chevrons are off the cell
DEPTHS = [12, 6, 0, -6, -12, -18, -24, -30]
SIDES = ['N', 'S', 'E', 'W']
CATCH_IN, CATCH_OUT = 45, -70
HURT_R = 0.32 * PPL


def floors():
    out = {}
    for land, code in LANDS.items():
        im = np.array(Image.open(IN / FILES[code]).convert('RGB'))
        f = 24 * mp.SCALE / im.shape[1]
        out[land] = cv.resize(im, (round(im.shape[1] * f), round(im.shape[0] * f)))
    return out


def rigs():
    r = {}
    for code, (_, f, frac) in RIGS.items():
        rig = mp.transparent_rig(Image.open(IN / f))
        r[code] = mp.resize_rig(rig, 91) + (frac,)
    return r


def anchor(alpha, frac):
    h, w = alpha.shape
    x = (CW - w) // 2
    return x + frac * w, 12 + .945 * h


def edge_points(mark):
    """Edge coordinates of the mark's mask in mark coordinates (px from the fixture origin)."""
    S = 2 * MARG + 400
    o = S // 2
    s = mk.fixture(mark, STAGE, S, S, o, o)
    m = np.asarray(s.mask) > 127
    lx = o + round(MARKS[mark]['along_L'][0] * PPL)
    ly = o + round(MARKS[mark]['along_L'][1] * PPL)
    col = np.nonzero(m[:, lx])[0]; row = np.nonzero(m[ly, :])[0]
    assert len(col) == col[-1] - col[0] + 1 and len(row) == row[-1] - row[0] + 1, 'one run expected'
    return dict(line_x=lx - o, line_y=ly - o,
                N=col[0] - .5 - o, S=col[-1] + .5 - o, W=row[0] - .5 - o, E=row[-1] + .5 - o,
                size_px=[int(np.ptp(np.nonzero(m.any(0))[0]) + 1), int(np.ptp(np.nonzero(m.any(1))[0]) + 1)])


def target(ep, side, depth):
    """Mark-coordinate point that must land on the pivot for this side and signed depth."""
    if side == 'N': return ep['line_x'], ep['N'] + depth
    if side == 'S': return ep['line_x'], ep['S'] - depth
    if side == 'W': return ep['W'] + depth, ep['line_y']
    if side == 'E': return ep['E'] - depth, ep['line_y']
    raise ValueError(side)


def lay(mark, floor_cell, ax, ay, pt, shift=(0, 0)):
    """Paint the mark on the cell floor so that mark point pt lands on (ax, ay) (to the nearest pixel)."""
    big = cv.copyMakeBorder(floor_cell, MARG, MARG, MARG, MARG, cv.BORDER_REFLECT)
    H, Wd = big.shape[:2]
    ox = round(MARG + ax - pt[0]) + shift[0]; oy = round(MARG + ay - pt[1]) + shift[1]
    s = mk.fixture(mark, STAGE, Wd, H, ox, oy)
    mask = np.asarray(s.mask) > 127
    out, outer, pale, overflow = mk.paint(big, mask, np.asarray(s.tick), 'default', mk.STEPS[STAGE],
                                          markings=np.asarray(s.decor))
    sl = np.s_[MARG:MARG + CH, MARG:MARG + CW]
    return out[sl], mask[sl], overflow


def patch(floor):
    x, y = mp.POSITIONS[4]
    return mp.get_patch(floor, CW, CH, x, y).copy()


def plan():
    cells = []
    lands = list(LANDS)
    for mi, mark in enumerate(MARKS):
        for ri, rc in enumerate(RIGS):
            for si, side in enumerate(SIDES):
                for di, depth in enumerate(DEPTHS):
                    land = lands[(di + si + mi + 2 * ri) % 3]
                    cells.append(dict(mark=mark, rig=rc, side=side, depth=depth, land=land, catch=0))
    ml, rl = list(MARKS), list(RIGS)
    for k, depth in enumerate((CATCH_IN, CATCH_OUT)):
        for si, side in enumerate(SIDES):
            for mi in range(2):
                ri = (si // 2 + mi + k) % 2
                land = lands[(si + mi + k) % 3]
                cells.append(dict(mark=ml[mi], rig=rl[ri], side=side, depth=depth, land=land, catch=1))
    return cells


def main():
    F = floors(); R = rigs()
    EP = {m: edge_points(m) for m in MARKS}
    cells = plan()
    for c in cells:
        srgb, a, frac = R[c['rig']]
        ax, ay = anchor(a, frac)
        pt = target(EP[c['mark']], c['side'], c['depth'])
        # Whole-pixel placement: the mark's origin must be an integer, so the depth is off by a fraction of a
        # pixel. Take the nearer of the two whole-pixel origins along the normal; when they tie (within 0.02 px;
        # the N and S case, because the pivot's y is 97.995) take the one that puts the pivot the deeper inside.
        axis = 1 if c['side'] in 'NS' else 0
        e = MARG + (ay if axis else ax) - pt[axis]
        sign = 1 if c['side'] in 'NW' else -1            # depth error = sign * (e - origin)
        cand = sorted({int(np.floor(e)), int(np.ceil(e))}, key=lambda o: (round(abs(e - o) / .02), -sign * (e - o)))
        o = cand[0]
        sh = [0, 0]; sh[axis] = o - round(e)
        c['place_error_px'] = round(float(sign * (e - o)), 3)
        fl, mask, ovf = lay(c['mark'], patch(F[c['land']]), ax, ay, pt, shift=tuple(sh))
        r = mp.pose(fl, srgb, a, frac, light=True)
        p10b, p10, med, f3, n = mp.edge_score(*r)
        c.update(pivot=(float(ax), float(ay)), img=r[1], mask=mask, overflow=ovf, p10=round(float(p10), 3))
        print(c['mark'], c['rig'], c['side'], c['depth'], LANDS[c['land']], 'catch', c['catch'], 'p10', c['p10'], 'ovf', ovf, flush=True)
    pickle.dump(cells, open(WORK / 'cells.pkl', 'wb'))
    json.dump(dict(edge_points=EP, anchors={k: anchor(v[1], v[2]) for k, v in R.items()},
                   rig_size={k: list(v[1].shape[::-1]) for k, v in R.items()}), open(WORK / 'placement.json', 'w'), indent=1, default=float)
    return cells


if __name__ == '__main__':
    main()
