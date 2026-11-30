#!/usr/bin/env python3
"""Fifth order, part 1: Brandon's picture, squared up (RULING-BOARDS-3 BD5 a; ORDER-5 part 1).

  python3 honest_paint_4/brandon3.py > honest_paint_4/brandon3_run.log    (from the builder folder; writes only honest_paint_4/)

By code, no generator call, 96.4 px per L, 1:1. Imports, does not edit: honest_paint_3/boards3.py, honest_paint_2/*.py, honest_paint/hp.py.
a. All four pairs in 640 x 340 cells (the way-out pair stays 640 x 500). The cone and lane pairs are painted again as
   Board A2 paints them (same land, same floor place, same fixture, same moment, same rule for where the rider stands),
   in a cell 640 wide instead of 420; the middle 420 columns must equal Board A2's cells pixel for pixel.
b. The two captions once, over the first row, at the cells' left edges.
c. Way-out pair: one place for the rider in both cells: the middle row of his sprite on the gap's axis, facing the gap,
   as far toward the mouth as leaves 20 empty pixels between every pixel of him (lance included) and every painted pixel
   in BOTH cells. The lanes are laid 40 px further right on the same floor so that he is not cut by the cell's left edge.
d. Left Bolt cell: the shooter's cross with arm 5 (13 px across; a cross centred on one pixel is odd, 14 was asked).
"""
import sys, json
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'honest_paint_3'))
import hp3, boards3
from hp3 import hp2, boards, hp, mk, LP, PPL, HURT_R, DT, font, INK, BG, footprint, mp
import boardD
BW, CHA, CWA, MARG = 640, hp.CHA, hp.CWA, hp.MARG
CLEAR = 20


def a2_pair(kind, var, land, F, rig, cw=BW):
    """Board A2's N-side pair of `kind` (old, grown) in a cell `cw` wide: board_a2's own steps with the width as a parameter."""
    floor = mp.get_patch(F[land], cw, CHA, *mp.POSITIONS[4]).copy()
    big0 = cv.copyMakeBorder(floor, MARG, MARG, MARG, MARG, cv.BORDER_REFLECT); size = big0.shape[1::-1]
    piv = hp.rider_pivot((MARG + cw // 2, MARG + hp.PIV['N'][1]), rig)
    if kind == 'cone': d, anchor = {'far': (0, -1), 'apex': (0, 1)}[var], hp.APEX
    else: d, anchor = (1, 0), (0, 0)
    t = boards.slide(kind, size, piv, 'N', anchor, d)
    card, tick, decor = hp.place(kind, size, t, anchor, d)
    _, fp, ftick, fdec = hp2.place2(kind, size, t, anchor, d)
    sl = np.s_[MARG:MARG + CHA, MARG:MARG + cw]; pc = (piv[0] - MARG, piv[1] - MARG); out = []; rec = {}
    for ver, mask in (('old', card), ('grown', fp)):
        img = hp.paint(big0, card, tick, decor) if ver == 'old' else hp2.paint(big0, fp, ftick, fdec)
        if kind == 'cone': hp.cross(img, t)
        hp.put_rider(img, piv, rig)
        out.append(img[sl].copy())
        rec[ver] = dict(depth_vs_card_edge_px=round(LP.measure(card[sl], pc, 'N'), 3), depth_vs_painted_edge_px=round(LP.measure(mask[sl], pc, 'N'), 3),
                        paint_clipped_px=int(mask.sum() - mask[sl].sum()), paint_px_in_cell=int(mask[sl].sum()))
    return out, rec


def lanes(G, F, T):
    """boardD.scene('lane', 'across', G, 1, None, ...) up to the point where the rider is put, with the tightest point T as a parameter."""
    kind, direction, land = 'lane', 'across', 1
    (cw, ch), _, org = boardD.LAYOUT[(kind, direction)]; ox, oy = org[land]; MG = boardD.MARG
    floor = F[land][oy:oy + ch, ox:ox + cw]; assert floor.shape[:2] == (ch, cw)
    canvas = cv.copyMakeBorder(floor, MG, MG, MG, MG, cv.BORDER_REFLECT); size = canvas.shape[1::-1]
    v = np.array((1, 0)); n = np.array((0, 1)); gap = round(G * PPL)
    Tc = np.array(T) + MG; base = Tc + 1.6 * PPL * v; d = tuple(-v); off = gap / 2 + boardD.HALF[kind] * PPL
    ta = np.rint(base - off * n).astype(int); tb = np.rint(base + off * n).astype(int)
    for _ in range(4):
        A = hp2.place2(kind, size, tuple(ta), (0, 0), d); B = hp2.place2(kind, size, tuple(tb), (0, 0), d)
        g, lo, hi, line, axis, gmax = boardD.facing(A[0], B[0], direction)
        if g == gap: break
        tb = tb + (gap - g) * n
    assert g == gap
    tv = lo - .5
    img = hp2.paint(canvas, A[1], A[2], A[3]); img = hp2.paint(img, B[1], B[2], B[3])
    sg = boardD.facing(A[1], B[1], direction)[0]
    return dict(img=img, cards=A[0] | B[0], fps=A[1] | B[1], axis=float(axis), tv=float(tv), gap_px=int(g), strip_px=int(sg), MG=MG, cw=cw, ch=ch)


_TPL = {}


def template(rig):
    """Every pixel put_rider changes inside its 300 x 240 window (the sprite, its light contour and the shadow under the
    hooves), found by putting him on two unlike noise floors; and the sprite's own pixels (alpha > 0) apart."""
    if 'all' not in _TPL:
        srgb, a, frac = rig; h, w = a.shape; ax, ay = hp2.LC.anchor(a, frac); t = np.zeros((240, 300), bool)
        for seed in (1, 2):
            can = np.random.default_rng(seed).integers(40, 216, (240, 300, 3), dtype=np.uint8); im = can.copy()
            piv = hp.put_rider(im, (ax, ay), rig); assert piv == (ax, ay)
            t |= np.any(im != can, axis=-1)
        body = np.zeros((240, 300), bool); body[12:12 + h, (300 - w) // 2:(300 - w) // 2 + w] = a > 0
        _TPL['all'] = t | body; _TPL['body'] = body
    return _TPL


def sprite_at(rig, wx, wy, shape, part='all'):
    m = np.zeros(shape, bool); m[wy:wy + 240, wx:wx + 300] = template(rig)[part]
    return m


def way_pair(F, rig, shift=40):
    T0 = boardD.LAYOUT[('lane', 'across')][1]; T = (T0[0] + shift, T0[1]); srgb, a, frac = rig; ax, ay = hp2.LC.anchor(a, frac); h, w = a.shape
    # proof: with boardD's own T and its own place for the rider these steps give boardD's cell, pixel for pixel
    same = []
    for G in (1.25, 2.1):
        L = lanes(G, F, T0); im = L['img'].copy(); hp.put_rider(im, (L['tv'] - PPL, L['axis']), rig); MG = L['MG']
        ref = boardD.scene('lane', 'across', G, 1, None, F, rig)[1]
        same.append(bool(np.array_equal(im[MG:MG + L['ch'], MG:MG + L['cw']], ref)))
    assert all(same), same
    S = [lanes(G, F, T) for G in (1.25, 2.1)]; assert S[0]['axis'] == S[1]['axis'] or abs(S[0]['axis'] - S[1]['axis']) <= 1, (S[0]['axis'], S[1]['axis'])
    dist = [cv.distanceTransform(np.uint8(~s['fps']), cv.DIST_L2, cv.DIST_MASK_PRECISE) for s in S]     # centre to centre, to the nearest painted pixel
    need = CLEAR + 1                                                                                    # 20 empty pixels between
    recs = []; MG = S[0]['MG']
    wys = [round(s['axis'] - 12 - (h - 1) / 2) for s in S]                                              # the sprite's middle row on the axis
    ok = lambda wx: all(dist[i][sprite_at(rig, wx, wys[i], dist[i].shape)].min() >= need for i in range(2))
    wx = MG - (300 - w) // 2                                                                            # sprite's left edge on the cell's left edge
    assert ok(wx), 'no room at the left edge'
    while ok(wx + 1): wx += 1
    cells = []
    for i, s in enumerate(S):
        im = s['img'].copy(); before = im.copy(); piv = hp.put_rider(im, (wx + ax, wys[i] + ay), rig)
        changed = np.any(im != before, axis=-1); touched = sprite_at(rig, wx, wys[i], changed.shape); assert not (changed & ~touched).any()
        body = sprite_at(rig, wx, wys[i], changed.shape, 'body')
        ys, xs = np.nonzero(body); top = wys[i] + 12; left = wx + (300 - w) // 2
        lance = body.copy(); lance[:top + 22] = False; lance[top + 34:] = False; lance[:, :left + 88] = False
        d = dist[i]; sl = np.s_[MG:MG + s['ch'], MG:MG + s['cw']]
        recs.append(dict(G=(1.25, 2.1)[i], gap_px=s['gap_px'], gap_L=round(s['gap_px'] / PPL, 3), strip_px=s['strip_px'], strip_L=round(s['strip_px'] / PPL, 3),
                         axis_y=s['axis'] - MG, mouth_cards_x=s['tv'] - MG, mouth_paint_x=int(np.nonzero(s['fps'].any(0))[0].min() - MG),
                         rider_rows=[int(ys.min() - MG), int(ys.max() - MG)], rider_cols=[int(xs.min() - MG), int(xs.max() - MG)],
                         rider_middle_row_off_axis_px=round((ys.min() + ys.max()) / 2 - s['axis'], 2),
                         lance_px=int(lance.sum()), lance_rows=[int(np.nonzero(lance.any(1))[0].min() - MG), int(np.nonzero(lance.any(1))[0].max() - MG)],
                         lance_tip_x=int(np.nonzero(lance.any(0))[0].max() - MG), lance_tip_before_paint_mouth_px=int(np.nonzero(s['fps'].any(0))[0].min() - np.nonzero(lance.any(0))[0].max() - 1),
                         lance_clear_of_paint_px=round(float(d[lance].min()) - 1, 1), rider_clear_of_paint_px=round(float(d[body].min()) - 1, 1), rider_and_shadow_clear_of_paint_px=round(float(d[touched].min()) - 1, 1),
                         pivot=[round(piv[0] - MG, 2), round(piv[1] - MG, 2)], pivot_below_axis_px=round(piv[1] - s['axis'], 2),
                         pivot_outside_paint_px=round(-hp2.signed_depth(s['fps'], piv), 1), pivot_hurt_by_rule=bool(DT(~s['cards'])[round(piv[1]), round(piv[0])] - .5 <= HURT_R),
                         paint_clipped_px=int(s['fps'].sum() - s['fps'][sl].sum()), rider_clipped_px=int(touched.sum() - touched[sl].sum())))
        assert recs[-1]['lance_clear_of_paint_px'] >= CLEAR and recs[-1]['paint_clipped_px'] == 0 and recs[-1]['rider_clipped_px'] == 0, recs[-1]
        cells.append(im[sl].copy())
    # must-fail: boardD's own place for the rider (1.0 L before the cards' ends, pivot on the axis) must NOT pass the 20 px test in the tight cell
    L = lanes(1.25, F, T0); im = L['img'].copy(); b4 = im.copy(); hp.put_rider(im, (L['tv'] - PPL, L['axis']), rig)
    old_clear = round(float(cv.distanceTransform(np.uint8(~L['fps']), cv.DIST_L2, cv.DIST_MASK_PRECISE)[np.any(im != b4, axis=-1)].min()) - 1, 1)
    assert old_clear < CLEAR
    return cells, dict(lanes_moved_right_px=shift, same_steps_give_boardD_cells=same, cells=recs, must_fail_old_place_rider_clear_px=old_clear)


def bolt_pair(F, rig):
    floor = mp.get_patch(F[8], BW, CHA, *mp.POSITIONS[4]).copy(); pv = (BW // 2, hp.PIV['N'][1])
    ref_old, ro, _ = boards3.bolt_cell(floor, rig, None, None, cw=BW, ch=CHA, piv_xy=pv, card_size=True)
    new, rn, _ = boards3.bolt_cell(floor, rig, .35, .5, cw=BW, ch=CHA, piv_xy=pv)
    bare, rb, x = boards3.bolt_cell(floor, rig, None, None, cw=BW, ch=CHA, piv_xy=pv, card_size=True, people=False)

    def finish(arm):
        c = bare.copy(); hp.cross(c, (rb['shooter_x'], rb['shooter_y']), arm=arm); before = c.copy(); hp.put_rider(c, x['pivot'], rig); return c, before
    again, _ = finish(9); same = bool(np.array_equal(again, ref_old)); assert same      # the same steps with the old cross give honest_paint_3's cell
    old, crossed = finish(5)
    cr = np.any(crossed != bare, axis=-1); ys, xs = np.nonzero(cr)
    card = x['card']; end_cols = np.nonzero(card.any(0))[0]; cx = round(rb['shooter_x']); cy = round(rb['shooter_y'])
    rows_here = np.nonzero(card[:, cx])[0]
    seen_end = int((card & ~cr)[:, end_cols.min():cx + 1].sum()); all_end = int(card[:, end_cols.min():cx + 1].sum())
    big = np.any(ref_old != bare, axis=-1); big[:, BW // 2 - 80:BW // 2 + 80] = False
    return old, new, dict(cross_span_px=[int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)], cross_centre=[cx, cy], thin_mark_rows_at_cross=[int(rows_here.min()), int(rows_here.max())],
                          thin_mark_first_col=int(end_cols.min()), thin_mark_px_from_its_end_to_the_cross_centre=all_end, of_which_not_under_the_cross=seen_end,
                          old_cross_span_px=[int(np.ptp(np.nonzero(big.any(0))[0]) + 1), int(np.ptp(np.nonzero(big.any(1))[0]) + 1)],
                          same_steps_with_old_cross_give_v2_cell=same, old=ro, new={k: rn[k] for k in ('depth_vs_card_edge_px', 'depth_vs_painted_edge_px', 'shooter_x', 'shooter_y', 'paint_clipped_px')})


def build(F, rig):
    a2 = np.asarray(Image.open(hp3.ROOT / 'honest_paint_2' / 'boardA2_hit_edge.png').convert('RGB'))
    a2cell = lambda i, j: a2[84 + i * (CHA + 40 + 26 + 8) + 24:84 + i * (CHA + 40 + 26 + 8) + 24 + CHA, 12 + j * (CWA + 8):12 + j * (CWA + 8) + CWA]
    mid = (BW - CWA) // 2; pairs = []; info = {}
    for i, (kind, var, land) in enumerate((('cone', 'far', 1), ('lane', '', 2))):
        cells, rec = a2_pair(kind, var, land, F, rig)
        rec['middle_420_px_differing_from_boardA2'] = [int(np.any(cells[j][:, mid:mid + CWA] != a2cell(i, j), axis=-1).sum()) for j in range(2)]
        narrow, nrec = a2_pair(kind, var, land, F, rig, cw=CWA)
        rec['narrow_cell_by_these_steps_equals_boardA2'] = [bool(np.array_equal(narrow[j], a2cell(i, j))) for j in range(2)]
        rec['paint_px_in_420_cell'] = [nrec[v]['paint_px_in_cell'] for v in ('old', 'grown')]
        assert all(rec['narrow_cell_by_these_steps_equals_boardA2'])
        pairs.append(cells); info[kind] = rec
    old, new, info['bolt'] = bolt_pair(F, rig); pairs.append([old, new])
    way, info['way_out'] = way_pair(F, rig)
    Y0, Y1 = 50, 550; DW, DH = way[0].shape[1], Y1 - Y0; assert DW == BW
    GAP, LEFT, TOP, CAP = 10, 14, 60, 54
    W = 2 * LEFT + 2 * BW + GAP
    yline = TOP + CAP + 3 * (CHA + GAP) + 6; yd = yline + 44; H = yd + 18 + CAP + DH + 16
    im = Image.new('RGB', (W, H), BG); dr = ImageDraw.Draw(im)
    dr.text((LEFT, 14), 'Dusk Knight: where the rider is hurt', font=font(27, True), fill=INK)
    caps = (("Painted at the plan's size.", 'He is hurt standing here, clear of the mark.'), ('Painted at the honest size.', 'He is hurt standing here, on its edge.'))
    for j, (a, b) in enumerate(caps):
        xx = LEFT + j * (BW + GAP)
        dr.text((xx, TOP), a, font=font(17, True), fill=INK); dr.text((xx, TOP + 23), b, font=font(17), fill=INK)
    for i in range(3):
        for j in range(2): im.paste(Image.fromarray(pairs[i][j]), (LEFT + j * (BW + GAP), TOP + CAP + i * (CHA + GAP)))
    dr.text((LEFT, yline), 'Same attack, same reach, same rule. Only the paint on the floor changes.', font=font(18), fill=INK)
    dr.line([LEFT, yd, W - LEFT, yd], fill='#55585e', width=1)
    caps2 = (('Before: the tightest way out the plan allowed (1.25 L).', 'At this width none of 5 fresh readers saw a way through.'),
             ('Now: the tightest way out allowed (2.1 L).', 'At this width all 5 saw it.'))
    for j, (a, b) in enumerate(caps2):
        xx = LEFT + j * (DW + GAP)
        dr.text((xx, yd + 18), a, font=font(17, True), fill=INK); dr.text((xx, yd + 41), b, font=font(17), fill=INK)
        im.paste(Image.fromarray(way[j][Y0:Y1]), (xx, yd + 18 + CAP))
    im.save(HERE / 'brandon_honest_paint.jpg', quality=93, subsampling=0)
    im.save('/tmp/brandon3_lossless.png')
    info.update(size_px=list(im.size), cell_px=[BW, CHA], way_cell_px=[DW, DH], left_edges_x=[LEFT, LEFT + BW + GAP], cell_rows_y=[TOP + CAP + i * (CHA + GAP) for i in range(3)],
                way_cells_y=yd + 18 + CAP, caption_y=TOP, way_rows_cut=[Y0, Y1],
                words=['Dusk Knight: where the rider is hurt', *caps[0], *caps[1], 'Same attack, same reach, same rule. Only the paint on the floor changes.', *caps2[0], *caps2[1]])
    return info


if __name__ == '__main__':
    cv.setNumThreads(2)
    F = hp3.floors(); rig = hp2.LC.rigs()['KN1-1']
    info = build(F, rig); print('BRANDON 3', json.dumps(info, indent=1, default=float))
    p = HERE / 'numbers.json'; num = json.load(open(p)) if p.exists() else {}
    num['brandon'] = info; json.dump(num, open(p, 'w'), indent=1, default=float)
