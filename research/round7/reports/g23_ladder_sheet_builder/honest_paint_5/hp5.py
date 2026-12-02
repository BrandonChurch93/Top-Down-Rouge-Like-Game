#!/usr/bin/env python3
"""Sixth order: shared parts. Imports (does not edit) honest_paint_4/hp4.py and overlap2.py, honest_paint_3, honest_paint_2,
honest_paint/hp.py, src/*. By code, no generator call, 96.4 px per L.

paint5(floor, marks, cap, keep): BD4 second ruling and its candidates. Marks come in draw order (the soonest to land last).
Per mark, in its turn, mark_paint.paint's own steps in its own order:
  wash on the mark's inside, but not on a pixel where `cap` washes already lie;
  solid front (.82); the front's dark surround and pale line; the dark outer line; the pale inner line; the Bolt's track.
  keep < 6: where the dark outer line lies inside ANOTHER mark's painted footprint (any other mark, whatever its turn),
  only its inner `keep` px (the ones next to its pale line) are painted; the outer 6 - keep px are left as they lie.
Ways: 1c = cap 2, no thinning;  5 = cap 2, keep 4;  5c = cap 2, keep 2.  cap 99, no thinning is reading 2's way 1.
"""
import sys
from pathlib import Path
import numpy as np, cv2 as cv
HERE = Path(__file__).resolve().parent; ROOT = HERE.parent
sys.path.insert(0, str(ROOT / 'honest_paint_4'))
import hp4
from hp4 import hp3, hp2, boards, hp, mk, PPL, DT, font, INK, BG, mp
EL = cv.getStructuringElement(cv.MORPH_ELLIPSE, (7, 7))
WAYS = ('1c', '5', '5c', '3')                       # the order's list: way number 1, 2, 3, 4
KEEP = {'1c': None, '5': 4, '5c': 2}


def paint5(floor, marks, cap=2, keep=None):
    """keep None: no line is thinned and none of the thinning code runs (way 1c when cap is 2).
    keep 0..6: the thinning code runs (keep 6 must then paint what keep None paints: proved in overlap3.py)."""
    img = np.array(floor, np.uint8, copy=True); laid = np.zeros(img.shape[:2], np.uint8); n = len(marks)
    held = 0; left = 0
    for i, m in enumerate(marks):
        outer, pale, core = boards.rings(m['fp'])
        lay = core & (laid < cap); held += int((core & ~lay).sum())
        mk.alpha_blend(img, boards.F_, lay, boards.WASH); laid[lay] += 1
        if m['decor'] is not None:
            mk.alpha_blend(img, boards.K_, core & (m['decor'] == 1), .82); mk.alpha_blend(img, boards.P_, core & (m['decor'] == 2), .85)
        if m['tick'] is not None:
            sur = cv.dilate(np.uint8(m['tick'] > 0), EL) > 0
            mk.alpha_blend(img, boards.D_, sur & core); mk.alpha_blend(img, boards.P_, (m['tick'] > 0) & core)
        if keep is not None and n > 1:
            other = np.any([marks[j]['fp'] for j in range(n) if j != i], axis=0)
            drop = outer & other & (DT(m['fp']) <= mk.DARK_PX - keep); left += int(drop.sum()); outer = outer & ~drop
        mk.alpha_blend(img, boards.D_, outer); mk.alpha_blend(img, boards.P_, pale)
        if m['extra']: m['extra'](img)
    return img, dict(wash_px_held_back_by_the_cap=held, dark_line_px_left_unpainted=left, most_washes_on_one_px=int(laid.max()))


def paint_way(floor, marks, way):
    if way == '3': return hp4.layered2(floor, marks, 3)
    return paint5(floor, marks, 2, KEEP[way])


def differ(a, b):
    return int(np.any(a != b, axis=-1).sum())


def prove_single(F):
    """5 and 5c on a single mark equal way 1 (mark_paint.paint) on that mark, every kind; must-fail: with a second mark
    across it they must not equal 1c. And the kept width, counted on a flat floor."""
    res = {}; floor = mp.get_patch(F[1], 900, 700, *mp.POSITIONS[4]).copy(); size = (900, 700)

    def mark(kind, d=(1.0, 0.0), f=.5, t=(450, 350)):
        card, fp, tk, dec, ex = hp4.place4(kind, size, t, (0, 0), d, f); return dict(fp=fp, tick=tk, decor=dec, extra=ex)
    for kind in ('cone', 'lane', 'disk', 'bolt'):
        m = mark(kind); ref = hp4.stacked(floor, [m])[0]
        res[kind + '_one_mark_px_differing_from_way_1__1c_5_5c'] = [differ(ref, paint5(floor, [m], 2, k)[0]) for k in (None, 4, 2)]
        assert res[kind + '_one_mark_px_differing_from_way_1__1c_5_5c'] == [0, 0, 0]
    flat = np.full((700, 900, 3), 119, np.uint8); a, b = mark('lane', f=.2), mark('lane', (0.0, 1.0), f=.2)
    c1 = paint5(flat, [a, b], 2, None)[0]; c5, i5 = paint5(flat, [a, b], 2, 4); c5c, i5c = paint5(flat, [a, b], 2, 2)
    res['two_lanes_must_fail_px_5_vs_1c'] = differ(c5, c1); res['two_lanes_must_fail_px_5c_vs_5'] = differ(c5c, c5)
    res['two_lanes_dark_px_left_unpainted_5_5c'] = [i5['dark_line_px_left_unpainted'], i5c['dark_line_px_left_unpainted']]
    assert res['two_lanes_must_fail_px_5_vs_1c'] > 100 and res['two_lanes_must_fail_px_5c_vs_5'] > 100
    # the dark line's width, counted along one row across the right long edge of lane b (upright, painted last, so nothing
    # lies over it): inside lane a (row 40 px below the centre) and outside every other mark (row 150 px above it)
    D = np.array(boards.D_, np.uint8); cols_ = list(range(450, 450 + 130))
    run = lambda im, row: int(sum(1 for c in cols_ if (im[row, c] == D).all()))
    res['dark_line_px_inside_other_mark__1c_5_5c'] = [run(im, 350 + 40) for im in (c1, c5, c5c)]; assert res['dark_line_px_inside_other_mark__1c_5_5c'] == [6, 4, 2], res
    Pc = np.array(boards.P_, np.uint8); row = 350 + 40
    for nm, im, kp in (('5', c5, 4), ('5c', c5c, 2)):
        dc = [c for c in cols_ if (im[row, c] == D).all()]; pc = [c for c in cols_ if (im[row, c] == Pc).all()]
        full = [c for c in cols_ if (c1[row, c] == D).all()]
        res[f'way_{nm}_row_pale_cols'] = [min(pc), max(pc)]; res[f'way_{nm}_row_dark_cols'] = [min(dc), max(dc)]; res[f'way_{nm}_row_dark_cols_of_1c'] = [min(full), max(full)]
        assert len(pc) == mk.LIGHT_PX and min(dc) == max(pc) + 1 and max(dc) == min(dc) + kp - 1 and max(full) == max(dc) + mk.DARK_PX - kp, res    # pale, then the kept dark px touching it, then the px left as they lie
        res[f'way_{nm}_left_px_equal_what_lay_before_the_line'] = bool((im[row, max(dc) + 1:max(full) + 1] == im[row, max(full) + 3]).all()); assert res[f'way_{nm}_left_px_equal_what_lay_before_the_line']
    res['dark_line_px_outside_other_marks__1c_5_5c'] = [run(im, 350 - 150) for im in (c1, c5, c5c)]; assert res['dark_line_px_outside_other_marks__1c_5_5c'] == [6, 6, 6], res
    # the cap: three lanes on one spot of a flat floor; the wash colour where all three lie equals the colour where two lie (cap 2), and not with cap 99
    c = mark('lane', (.6, .8), f=.2); t2 = paint5(flat, [a, b, c], 2); t9 = paint5(flat, [a, b, c], 99)
    cores = [boards.rings(m['fp'])[2] for m in (a, b, c)]; fronts = np.zeros(flat.shape[:2], bool)
    for m in (a, b, c):
        fronts |= cv.dilate(np.uint8((m['decor'] > 0) | (m['tick'] > 0) | boards.rings(m['fp'])[0] | boards.rings(m['fp'])[1]), np.ones((9, 9), np.uint8)) > 0
    three = cores[0] & cores[1] & cores[2] & ~fronts; two = cores[0] & cores[1] & ~cores[2] & ~fronts & ~c['fp']
    cols = lambda im, msk: sorted({tuple(int(v) for v in p) for p in im[msk]})
    res['cap_px_tested_three_deep'] = int(three.sum()); res['cap_px_tested_two_deep'] = int(two.sum())
    res['cap2_colours_three_deep'] = cols(t2[0], three); res['cap2_colours_two_deep'] = cols(t2[0], two); res['cap99_colours_three_deep_must_differ'] = cols(t9[0], three)
    res['cap2_most_washes'] = t2[1]['most_washes_on_one_px']; res['cap99_most_washes'] = t9[1]['most_washes_on_one_px']
    assert res['cap_px_tested_three_deep'] > 500 and res['cap_px_tested_two_deep'] > 100 and res['cap2_colours_three_deep'] == res['cap2_colours_two_deep'] and len(res['cap2_colours_two_deep']) == 1
    assert res['cap99_colours_three_deep_must_differ'] != res['cap2_colours_three_deep'] and res['cap2_most_washes'] == 2 and res['cap99_most_washes'] == 3
    return res
