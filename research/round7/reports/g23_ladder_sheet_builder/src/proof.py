#!/usr/bin/env python3
"""Proof of placement (house rule: a measure is proved before it is trusted).

  python3 src/proof.py      (after ladder_cells.py and assemble.py; writes proof.csv and work/proof_summary.json)

Independent of the placing code: it reads only each finished cell's mark mask (the mask mark_paint
painted, cropped to the cell) and the pivot (mount_proof's shadow centre for that rig), and walks
from the pivot along the normal of the named side until the mask changes. The edge is the boundary
between the last mask pixel and the first pixel off it. measured depth = signed distance pivot -> edge
(+ inside). A second, different measure is given beside it: the Euclidean distance transform C1 used
(anchor_depth_px in C1_knight_marks.py: distance from the pivot's pixel to the nearest pixel centre of
the other kind, so it reads about 0.5 px larger in size than the boundary measure and has no 0).
First the measure itself is proved on dummies whose answer is known, and on one cell laid 3 px wrong.
"""
import sys, csv, json, pickle
from pathlib import Path
import numpy as np, cv2 as cv
ROOT = Path(__file__).resolve().parent.parent
TOL = 1.0


def measure(mask, pivot, side):
    """Signed depth (px, + inside) of pivot against the mask's edge on `side`, along that side's normal."""
    ax, ay = pivot
    ix, iy = int(round(ax)), int(round(ay))
    line = mask[:, ix] if side in 'NS' else mask[iy, :]
    idx = np.nonzero(line)[0]
    if not len(idx): return None
    if side == 'N': return ay - (idx[0] - .5)        # mark lies south of its north edge
    if side == 'S': return (idx[-1] + .5) - ay
    if side == 'W': return ax - (idx[0] - .5)
    if side == 'E': return (idx[-1] + .5) - ax


def c1_depth(mask, pivot):
    ax, ay = pivot; ix, iy = int(round(ax)), int(round(ay))
    din = cv.distanceTransform(np.uint8(mask), cv.DIST_L2, cv.DIST_MASK_PRECISE)[iy, ix]
    dout = cv.distanceTransform(np.uint8(~mask), cv.DIST_L2, cv.DIST_MASK_PRECISE)[iy, ix]
    return float(din if mask[iy, ix] else -dout)


def self_test():
    """Dummies by code with a known answer; the measure must read them right, and must read a wrong one as wrong."""
    out = []
    m = np.zeros((240, 300), bool); m[100:200, 50:250] = True      # box: rows 100..199, cols 50..249
    for side, pivot, want in (('N', (150.0, 111.5), 12.0), ('N', (150.0, 69.5), -30.0), ('S', (150.0, 199.5), 0.0),
                              ('E', (267.5, 150.0), -18.0), ('W', (55.5, 150.0), 6.0)):
        got = measure(m, pivot, side); out.append(dict(case=f'box {side} pivot {pivot}', want=want, got=got, ok=bool(abs(got - want) < 1e-9)))
    return out


if __name__ == '__main__':
    cells = pickle.load(open(ROOT / 'work/cells.pkl', 'rb'))
    st = self_test()
    assert all(s['ok'] for s in st), st
    # must-fail: the first ladder cell, re-read with its pivot moved 3 px along the normal -> error must show as 3 px
    c0 = cells[0]; px, py = c0['pivot']
    wrong = measure(c0['mask'], (px, py + 3), c0['side'])
    must_fail = dict(cell=f"{c0['mark']} {c0['rig']} {c0['side']} {c0['depth']}", asked=c0['depth'], measured_with_3px_shift=round(wrong, 3),
                     error=round(wrong - c0['depth'], 3), caught=bool(abs(wrong - c0['depth']) > TOL))
    assert must_fail['caught'], must_fail
    rows = []; worst = 0
    # extra column, not part of the proof: how much of the rider's body (alpha >= .5, as mount_proof.pose places it) lies over the mark
    sys.path.insert(0, str(ROOT / 'src')); import ladder_cells as LC
    body = {}
    for code, (srgb, a, frac) in LC.rigs().items():
        b = np.zeros((240, 300), bool); h, w = a.shape; x = (300 - w) // 2; b[12:12 + h, x:x + w] = a >= .5; body[code] = b
    order = json.load(open(ROOT / 'work/order.json'))      # cell id -> number on the blind sheet (written by assemble.py)
    for i, c in enumerate(cells):
        got = measure(c['mask'], c['pivot'], c['side']); err = got - c['depth']
        worst = max(worst, abs(err))
        rows.append(dict(n=order[str(i)], mark=c['mark'], rig=c['rig'], side=c['side'], floor='LA%d' % c['land'], catch=c['catch'],
                         asked_depth_px=c['depth'], measured_depth_px=round(got, 3), error_px=round(err, 3),
                         within_1px=int(abs(err) <= TOL), c1_style_depth_px=round(c1_depth(c['mask'], c['pivot']), 2),
                         pivot_x=round(c['pivot'][0], 3), pivot_y=round(c['pivot'][1], 3),
                         hurt_circle_reach_into_mark_px=round(0.32 * 96.4 + got, 3),
                         paint_overflow_px=c['overflow'],
                         body_px_over_mark=int((body[c['rig']] & c['mask']).sum()), body_share_over_mark=round(float((body[c['rig']] & c['mask']).sum() / body[c['rig']].sum()), 3)))
    rows.sort(key=lambda r: r['n'])
    with open(ROOT / 'proof.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    summ = dict(cells=len(rows), worst_abs_error_px=round(worst, 3), hurt_radius_px=round(0.32 * 96.4, 3), all_within_1px=bool(all(r['within_1px'] for r in rows)),
                self_test=st, must_fail=must_fail)
    json.dump(summ, open(ROOT / 'work/proof_summary.json', 'w'), indent=1)
    print(json.dumps(summ, indent=1))
    import collections
    print('errors by side/rig:', sorted(collections.Counter((r['side'], r['rig'], r['error_px']) for r in rows).items()))
    print('hurt circle (r 30.848 px) reach into the mark along the normal, min..max by asked depth (> 0 = overlaps):')
    for d in sorted({r['asked_depth_px'] for r in rows}, reverse=True):
        v = [r['hurt_circle_reach_into_mark_px'] for r in rows if r['asked_depth_px'] == d]; print(f'  {d:+4d}: {min(v):.3f} .. {max(v):.3f}')
