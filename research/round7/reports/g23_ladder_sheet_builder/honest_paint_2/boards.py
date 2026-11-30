#!/usr/bin/env python3
"""Boards A2, C2, B2 and Brandon's picture at the ruled size (ORDER-3, RULING.md points 3 to 6 and 10).

  python3 honest_paint_2/boards.py > honest_paint_2/boards_run.log      (from the builder folder; writes only honest_paint_2/)

Shared parts and the fronts on the footprints are in hp2.py. By code, no generator call, 96.4 px per L, 1:1.
Rider place on A2 and C2: the farthest whole-pixel place at which the plan's rule still hurts, i.e. the pivot's distance
outside the card's edge is the largest the pixel grid allows that is not more than 30.848 px.
Board B2's ways 2 and 3 paint in layers (one wash, then every front, then every rim) with mark_paint's own colours,
strengths, rim widths and blend (layered()); layered() on one mark is proved equal, byte for byte, to mark_paint.paint.
"""
import sys, json, csv, math
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).resolve().parent))
import hp2
from hp2 import hp, mk, LP, PPL, OUT, HURT_R, DT, font, INK, BG, footprint

HERE = hp2.HERE
SRC = (-round(2.5 * PPL), 0)        # the bolt's shooter's end in fixture coordinates (the course's first point)
D_, P_, F_, K_ = map(mk.rgb, mk.PALETTES['default'])
WASH = .25 + .10 * np.clip(mk.STEPS[hp.STAGE], 0, 1)     # as mark_paint.paint computes it (a numpy float: the blend is then done in float64, as paint's is)


def bolt_front(img, fp, size, M, way):
    """The shot's track on the painted band (ruling point 6). way: 2 = whole beam at 50%; 3 = lit to the tip only;
    4 = lit to the tip, the rest at 35%. Returns nothing; draws inside the rims."""
    if way == 2: hp2.pale_on(img, fp, hp2.warp(hp2.beam_local('all'), size, M), .5)
    if way in (3, 4): hp2.pale_on(img, fp, hp2.warp(hp2.beam_local('lit'), size, M), 1.0)
    if way == 4: hp2.pale_on(img, fp, hp2.warp(hp2.beam_local('rest'), size, M), .35)


def slide(kind, size, piv, side, anchor, d):
    """Lay the mark with its axis through the pivot, then slide it along the normal until the pivot is the farthest
    whole pixel outside the card edge at which the 0.32 L circle still reaches the card."""
    t = [round(piv[0]), round(piv[1])]
    for _ in range(4):
        card = hp2.warp(hp.local(kind)[0], size, hp2.matrix(t, anchor, d))
        k = math.floor(LP.measure(card, piv, side) + HURT_R + 1e-9)
        if k == 0: break
        t[1 if side == 'N' else 0] += k
    return t


# ---------------------------------------------------------------- Board A2
CWA, CHA, MARG = hp.CWA, hp.CHA, hp.MARG


def board_a2(F, rig):
    rows = [('cone', 'far', 1, 'Hook cone: rider at the far arc'), ('lane', '', 2, 'Ram lane'), ('bolt', '', 8, 'Single Bolt line'),
            ('disk', '', 1, 'Lit Fuse disk'), ('cone', 'apex', 2, 'Hook cone as first ordered (east / south): rider behind the attacker')]
    cells = []; table = []
    for kind, var, land, title in rows:
        for side in ('N', 'W'):
            floor = hp.mp.get_patch(F[land], CWA, CHA, *hp.mp.POSITIONS[4]).copy()
            big0 = cv.copyMakeBorder(floor, MARG, MARG, MARG, MARG, cv.BORDER_REFLECT); size = big0.shape[1::-1]
            piv = hp.rider_pivot((MARG + hp.PIV[side][0], MARG + hp.PIV[side][1]), rig)
            if kind == 'cone':
                d = {('far', 'W'): (-1, 0), ('far', 'N'): (0, -1), ('apex', 'W'): (1, 0), ('apex', 'N'): (0, 1)}[(var, side)]; anchor = hp.APEX
            else:
                d, anchor = ((-1, 0) if side == 'W' and kind in ('lane', 'bolt') else (1, 0)), (0, 0)
            t = slide(kind, size, piv, side, anchor, d); M = hp2.matrix(t, anchor, d)
            card, tick, decor = hp.place(kind, size, t, anchor, d)                 # the fixture as it is (card size)
            _, fp, ftick, fdec = hp2.place2(kind, size, t, anchor, d)              # the footprint and the front on it
            sl = np.s_[MARG:MARG + CHA, MARG:MARG + CWA]; pc = (piv[0] - MARG, piv[1] - MARG)
            for ver, mask in (('old', card), ('grown', fp)):
                if ver == 'old': img = hp.paint(big0, card, tick, decor)
                else:
                    img = hp2.paint(big0, fp, ftick, fdec)
                    if kind == 'bolt': bolt_front(img, fp, size, M, 3)
                if kind == 'cone': hp.cross(img, t)
                if kind == 'bolt':
                    s = M @ np.array([hp2.O + SRC[0], hp2.O, 1.0])
                    if MARG <= s[0] < MARG + CWA and MARG <= s[1] < MARG + CHA: hp.cross(img, s)
                hp.put_rider(img, piv, rig)
                dp = LP.measure(mask[sl], pc, side); dc = LP.measure(card[sl], pc, side)
                table.append(dict(board='A2', mark=kind, variant=var or '-', fixture=hp.MARKS[kind][0], side=side, paint=ver, floor='LA%d' % land,
                                  pivot_x=round(pc[0], 3), pivot_y=round(pc[1], 3), depth_vs_card_edge_px=round(dc, 3),
                                  circle_reaches_into_card_px=round(HURT_R + dc, 3), depth_vs_painted_edge_px=round(dp, 3),
                                  depth_vs_painted_edge_L=round(dp / PPL, 3), true_depth_in_paint_px=round(hp2.signed_depth(mask, piv), 1),
                                  card_area_L2=round(float(card.sum()) / PPL ** 2, 3), painted_area_L2=round(float(mask.sum()) / PPL ** 2, 3)))
                cells.append(dict(row=title, kind=kind, side=side, ver=ver, img=img[sl].copy(), card=card[sl], pivot=pc, dp=dp, dc=dc))
    for ov in (False, True):
        GAP, LEFT, TOP, LBL = 8, 12, 84, 40
        W = LEFT + 4 * (CWA + GAP); H = TOP + 5 * (CHA + LBL + 26 + GAP)
        im = Image.new('RGB', (W, H), BG); dr = ImageDraw.Draw(im)
        dr.text((12, 8), 'Honest paint, Board A2: the hit edge' + (' - OVERLAY' if ov else '') + '. Old = the card\'s size. Grown = the card\'s shape + 0.47 L (45.3 px), front on the footprint.', font=font(20, True), fill=INK)
        dr.text((12, 36), 'By code, 96.4 px per L, 1:1. KN1-1 stands in the same place in both cells of a pair: the farthest whole pixel outside the card\'s edge at which the rule still hurts (30.848 px wanted). '
                + ('Cyan: 0.32 L circle. Yellow: the card. Pink dot: the pivot.' if ov else 'Grey cross: the attacker\'s feet.'), font=font(13), fill=INK)
        for i in range(5):
            yy = TOP + i * (CHA + LBL + 26 + GAP)
            dr.text((LEFT, yy), cells[i * 4]['row'] + f"  ({hp.MARKS[cells[i * 4]['kind']][0]}, card line {hp.MARKS[cells[i * 4]['kind']][1]})", font=font(16, True), fill=INK)
            for j in range(4):
                c = cells[i * 4 + j]; xx = LEFT + j * (CWA + GAP)
                im.paste(Image.fromarray(hp.overlay(c['img'], c['pivot'], c['card']) if ov else c['img']), (xx, yy + 24))
                dr.text((xx + 2, yy + 24 + CHA + 3), f"{c['side']} side, {'OLD paint' if c['ver'] == 'old' else 'GROWN paint'}", font=font(14, True), fill=INK)
                dr.text((xx + 2, yy + 24 + CHA + 21), f"pivot vs painted edge {c['dp']:+.1f} px ({c['dp'] / PPL:+.2f} L); vs card edge {c['dc']:+.1f} px", font=font(13), fill=INK)
        im.save(HERE / f"boardA2_hit_edge{'_overlay' if ov else ''}.png", optimize=True)
    return table, cells


# ---------------------------------------------------------------- Board C2
def board_c2(F, rig):
    CW, CH, M2 = 660, 300, 700
    floor = hp.mp.get_patch(F[1], CW, CH, *hp.mp.POSITIONS[4]).copy()
    big0 = cv.copyMakeBorder(floor, M2, M2, M2, M2, cv.BORDER_REFLECT); size = big0.shape[1::-1]
    piv = hp.rider_pivot((M2 + CW // 2, M2 + 112), rig)
    t = slide('bolt', size, piv, 'N', (0, 0), (1, 0)); M = hp2.matrix(t)
    card, tick, _ = hp.place('bolt', size, t); fp = footprint(card)
    src = M @ np.array([hp2.O + SRC[0], hp2.O, 1.0])
    sl = np.s_[M2:M2 + CH, M2:M2 + CW]; pc = (piv[0] - M2, piv[1] - M2)
    names = ['1. Band only (rims and wash), with the fixture\'s tick', '2. Band + the 0.22 L beam, whole length, pale at 50%, with the tick',
             '3. Band + the beam lit from the shooter to the tip (half way), pale at full strength', '4. As 3, with the stretch beyond the tip at 35%']
    table = []; cells = []
    for way, name in enumerate(names, 1):
        if way <= 2:
            img = hp2.paint(big0, fp, tick, None)
            if way == 2:    # the beam stops at the tick's own dark surround, so the tick stays as the fixture draws it
                keep = cv.dilate(np.uint8(tick > 0), cv.getStructuringElement(cv.MORPH_ELLIPSE, (7, 7))) > 0
                hp2.pale_on(img, fp, hp2.warp(hp2.beam_local('all'), size, M) & ~keep, .5)
        else:
            img = hp2.paint(big0, fp, None, None); bolt_front(img, fp, size, M, way)
        hp.cross(img, src); hp.put_rider(img, piv, rig)
        dp = LP.measure(fp[sl], pc, 'N'); dc = LP.measure(card[sl], pc, 'N')
        cells.append((name, img[sl].copy(), dp, dc))
        table.append(dict(board='C2', version=name, depth_vs_card_edge_px=round(dc, 3), depth_vs_painted_edge_px=round(dp, 3),
                          painted_width_px=int(fp[:, round(piv[0])].sum()), painted_width_L=round(int(fp[:, round(piv[0])].sum()) / PPL, 3),
                          beam_width_px=int(card[:, round(piv[0])].sum()), painted_area_L2=round(float(fp.sum()) / PPL ** 2, 3),
                          paint_clipped_px=int(fp.sum() - fp[sl].sum())))
    for ov in (False, True):
        im = Image.new('RGB', (12 + 2 * (CW + 8), 70 + 2 * (CH + 50)), BG); dr = ImageDraw.Draw(im)
        dr.text((12, 8), 'Honest paint, Board C2: the Bolt track four ways' + (' - OVERLAY' if ov else '') + '. 1:1. Footprint = the 0.22 L line + 0.47 L. Grey cross: the shooter\'s end.', font=font(17, True), fill=INK)
        dr.text((12, 34), 'KN1-1 beside the line\'s middle, on its north side, at the farthest whole pixel at which the rule still hurts.', font=font(13), fill=INK)
        for j, (name, cell, dp, dc) in enumerate(cells):
            xx = 12 + (j % 2) * (CW + 8); yy = 60 + (j // 2) * (CH + 50)
            im.paste(Image.fromarray(hp.overlay(cell, pc, card[sl]) if ov else cell), (xx, yy))
            dr.text((xx + 2, yy + CH + 4), name, font=font(13, True), fill=INK)
            dr.text((xx + 2, yy + CH + 22), f"pivot vs painted edge {dp:+.1f} px ({dp / PPL:+.2f} L); vs card edge {dc:+.1f} px", font=font(13), fill=INK)
        im.save(HERE / f"boardC2_bolt_four_ways{'_overlay' if ov else ''}.png", optimize=True)
    return table


# ---------------------------------------------------------------- Board B2
def rings(mask):
    dt = DT(mask)
    return mask & (dt <= mk.DARK_PX), mask & (dt > mk.DARK_PX) & (dt <= mk.DARK_PX + mk.LIGHT_PX), mask & (dt > mk.DARK_PX + mk.LIGHT_PX)


def layered(floor, marks, way, wash=WASH):
    """marks: list of (footprint, motion layer or None, markings layer or None, extra) where extra(img) draws the bolt's
    track. One wash over the union of the marks' insides at one mark's strength; then every front; then every dark outer
    line; then every pale inner line. way 3: a dark outer line is left out where it lies inside another mark's footprint.
    Colours, strengths, widths and blend are mark_paint.paint's."""
    out = np.array(floor, dtype=np.uint8, copy=True); R = [rings(m[0]) for m in marks]
    ucore = np.zeros(out.shape[:2], bool)
    for _, _, core in R: ucore |= core
    mk.alpha_blend(out, F_, ucore, wash)
    for (fp, motion, markings, extra), (_, _, core) in zip(marks, R):
        if markings is not None:
            mk.alpha_blend(out, K_, core & (markings == 1), .82); mk.alpha_blend(out, P_, core & (markings == 2), .85)
        if motion is not None:
            m = np.uint8(motion > 0); sur = cv.dilate(m, cv.getStructuringElement(cv.MORPH_ELLIPSE, (7, 7))) > 0
            mk.alpha_blend(out, D_, sur & core); mk.alpha_blend(out, P_, (motion > 0) & core)
        if extra: extra(out)
    dropped = 0
    for i, (outer, _, _) in enumerate(R):
        if way == 3:
            other = np.zeros_like(ucore)
            for j, m in enumerate(marks):
                if j != i: other |= m[0]
            dropped += int((outer & other).sum()); outer = outer & ~other
        mk.alpha_blend(out, D_, outer)
    for _, pale, _ in R: mk.alpha_blend(out, P_, pale)
    return out, dropped


def prove_layered(F):
    """layered() on one mark must equal mark_paint.paint byte for byte; a changed wash must not."""
    floor = hp.mp.get_patch(F[1], 700, 500, *hp.mp.POSITIONS[4]).copy(); res = {}
    for kind in ('cone', 'lane', 'disk'):
        _, fp, tk, dec = hp2.place2(kind, (700, 500), (350, 250))
        a = hp2.paint(floor, fp, tk, dec); b, _ = layered(floor, [(fp, tk, dec, None)], 2)
        res[kind + '_differing_px'] = int(np.any(a != b, axis=-1).sum()); assert res[kind + '_differing_px'] == 0
        c, _ = layered(floor, [(fp, tk, dec, None)], 2, wash=WASH + .02)
        res[kind + '_must_fail_differing_px'] = int(np.any(a != c, axis=-1).sum()); assert res[kind + '_must_fail_differing_px'] > 1000
    return res


def board_b2(F, rig):
    PW, PH, PAD, DEG, u = hp.PW, hp.PH, hp.PAD, hp.DEG, hp.u
    fl = F[1]; x0 = (fl.shape[1] - PW) // 2
    top = 550; frame = np.pad(fl[:, x0:x0 + PW], ((top, PH - top - fl.shape[0]), (0, 0), (0, 0)), mode='reflect')
    big0 = cv.copyMakeBorder(frame, PAD, PAD, PAD, PAD, cv.BORDER_REFLECT); size = big0.shape[1::-1]
    P = np.array(hp.rider_pivot((PAD + PW / 2, PAD + .47 * PH), rig)); L = PPL
    spec = [('Lit Fuse disk', 'disk', P + 1.2 * L * u(DEG['disk']), (0, 0), (1, 0), P + 1.2 * L * u(DEG['disk']))]
    e = u(DEG['lane']); spec.append(('Ram lane', 'lane', P + 2.0 * L * e, (round(1.6 * L), 0), tuple(-e), P + 5.2 * L * e))
    e = u(DEG['bolt']); spec.append(('Single Bolt line', 'bolt', P + 4.0 * L * e, SRC, tuple(-e), P + 4.0 * L * e))
    for n in ('cone1', 'cone2'):
        e = u(DEG[n]); spec.append((f'Hook cone {n[-1]}', 'cone', P + .85 * L * e, hp.APEX, tuple(-e), P + .85 * L * e))
    marks = []
    for name, kind, t, anchor, d, att in spec:
        card, fp, tk, dec = hp2.place2(kind, size, tuple(t), anchor, d); M = hp2.matrix(tuple(t), anchor, d)
        extra = (lambda img, fp=fp, M=M: bolt_front(img, fp, size, M, 3)) if kind == 'bolt' else None
        marks.append((name, card, fp, tk, dec, extra, att))
    inner = np.zeros(size[::-1], bool); inner[PAD:PAD + PH, PAD:PAD + PW] = True
    union = np.zeros_like(inner); count = np.zeros(size[::-1], np.uint8); per = []
    for name, card, fp, tk, dec, extra, att in marks:
        union |= fp; count += fp
        per.append(dict(mark=name, card_area_L2=round(float(card.sum()) / L ** 2, 3), area_L2=round(float(fp.sum()) / L ** 2, 3), px=int(fp.sum()),
                        clipped_px=int((fp & ~inner).sum()), pivot_depth_in_paint_px=round(hp2.signed_depth(fp, P), 1),
                        pivot_depth_in_card_px=round(hp2.signed_depth(card, P), 1)))
    stats = dict(marks=per, sum_of_marks_L2=round(sum(p['area_L2'] for p in per), 3), union_L2=round(float(union.sum()) / L ** 2, 3),
                 union_px=int((union & inner).sum()), share_of_frame=round(float((union & inner).sum()) / (PW * PH), 4),
                 sum_of_marks_px_less_union_px=int(sum(p['px'] for p in per) - union.sum()),      # Board B's 'overlap_px', for comparison
                 px_under_two_or_more_marks=int((count >= 2).sum()), px_under_three_or_more_marks=int((count >= 3).sum()),
                 most_marks_on_one_px=int(count.max()),
                 rider_pivot_in_frame=[round(float(P[0] - PAD), 2), round(float(P[1] - PAD), 2)], bearings_deg_anticlockwise_from_east=DEG,
                 frame_L=[round(PW / L, 2), round(PH / L, 2)])
    lay = [(m[2], m[3], m[4], m[5]) for m in marks]
    for way, tag in ((1, 'way1_wash_stacks'), (2, 'way2_one_wash'), (3, 'way3_one_wash_inner_rims_thin')):
        if way == 1:
            img = big0.copy()
            for name, card, fp, tk, dec, extra, att in marks:
                img = hp2.paint(img, fp, tk, dec)
                if extra: extra(img)
        else:
            img, dropped = layered(big0, lay, way)
            if way == 3: stats['way3_dark_rim_px_left_out'] = dropped
        for m in marks: hp.cross(img, m[6])
        hp.put_rider(img, P, rig)
        view = img[PAD:PAD + PH, PAD:PAD + PW]
        Image.fromarray(view).save(HERE / f"boardB2_frame_{tag}_1179x2556.jpg", quality=92)
        cy = round(P[1]) - PAD
        Image.fromarray(view[cy - 550:cy + 550]).save(HERE / f"boardB2_crop_{tag}_1179x1100.png", optimize=True)
    return stats


# ---------------------------------------------------------------- Brandon's picture
def brandon(cells, F, rig):
    """Three pairs from Board A2 (cone, lane, bolt; N side) and, added by the lead at 11:36 AM MT, one way-out pair:
    Board D's crossing lanes on LA1 at 1.25 L and at 2.1 L between the cards (boardD.scene, the same code the readers'
    cells came from; the 2.1 L one is checked to be the readers' cell 6 pixel for pixel)."""
    import boardD
    pick = [c for c in cells if c['side'] == 'N' and c['row'] in ('Hook cone: rider at the far arc', 'Ram lane', 'Single Bolt line')]
    assert len(pick) == 6
    way = [boardD.scene('lane', 'across', G, 1, None, F, rig) for G in (1.25, 2.1)]
    page6 = np.asarray(Image.open(HERE / 'boardD_reader' / 'pages' / 'page_06.png').convert('RGB'))[44:]
    same6 = bool(np.array_equal(page6, way[1][1]))
    Y0, Y1 = 50, 550                                    # the same rows cut from both way-out cells (all paint lies inside them)
    for rec, img, x in way: assert not (np.any(img[:Y0] != F[1][400:400 + Y0, 840:840 + 640]) or np.any(img[Y1:] != F[1][400 + Y1:1000, 840:840 + 640]))
    DW, DH = way[0][1].shape[1], Y1 - Y0
    GAP, LEFT, TOP, CAP = 10, 14, 60, 54
    W = 2 * LEFT + 2 * DW + GAP; XA = (W - (2 * CWA + GAP)) // 2
    yline = TOP + CAP + 3 * (CHA + GAP) + 6; yd = yline + 44; H = yd + 18 + CAP + DH + 16
    im = Image.new('RGB', (W, H), BG); dr = ImageDraw.Draw(im)
    dr.text((XA, 14), 'Dusk Knight: where the rider is hurt', font=font(27, True), fill=INK)
    caps = (("Painted at the plan's size.", 'He is hurt standing here, clear of the mark.'), ('Painted at the honest size.', 'He is hurt standing here, on its edge.'))
    for j, (a, b) in enumerate(caps):
        xx = XA + j * (CWA + GAP)
        dr.text((xx, TOP), a, font=font(17, True), fill=INK); dr.text((xx, TOP + 23), b, font=font(17), fill=INK)
    for i in range(3):
        for j in range(2):
            im.paste(Image.fromarray(pick[i * 2 + j]['img']), (XA + j * (CWA + GAP), TOP + CAP + i * (CHA + GAP)))
    dr.text((XA, yline), 'Same attack, same reach, same rule. Only the paint on the floor changes.', font=font(18), fill=INK)
    dr.line([LEFT, yd, W - LEFT, yd], fill='#55585e', width=1)
    caps2 = (('Before: the tightest way out the plan allowed.', '0 of 5 fresh readers saw a way through.'), ('Now: the tightest way out allowed.', '5 of 5 saw it.'))
    for j, (a, b) in enumerate(caps2):
        xx = LEFT + j * (DW + GAP)
        dr.text((xx, yd + 18), a, font=font(17, True), fill=INK); dr.text((xx, yd + 41), b, font=font(17), fill=INK)
        im.paste(Image.fromarray(way[j][1][Y0:Y1]), (xx, yd + 18 + CAP))
    im.save(HERE / 'brandon_honest_paint.jpg', quality=93, subsampling=0)
    keep = ('kind', 'direction', 'G', 'floor', 'gap_px', 'gap_L', 'strip_px', 'strip_L', 'pivot_free_channel_px', 'pivot_off_axis_px',
            'pivot_before_tightest_px', 'pivot_outside_paint_px', 'paint_clipped_px')
    return dict(size_px=list(im.size), way_out_pair=[{k: r[0][k] for k in keep} for r in way], right_cell_equals_reader_page_06=same6,
                way_out_crop_rows=[Y0, Y1], way_out_cell_px=[DW, DH])


if __name__ == '__main__':
    cv.setNumThreads(2)
    pm = hp2.prove_measure(); print('PROOF OF THE MEASURE', json.dumps(pm, indent=1))
    F = hp2.LC.floors(); rig = hp2.LC.rigs()['KN1-1']
    pl = prove_layered(F); print('PROOF OF THE LAYERED PAINT', json.dumps(pl, indent=1))
    sizes = {}
    for k in hp.MARKS:
        m = hp.local(k)[0] > 127; g = footprint(m); ys, xs = np.nonzero(m); gy, gx = np.nonzero(g)
        sizes[k] = dict(fixture=hp.MARKS[k][0], card_px=[int(np.ptp(xs) + 1), int(np.ptp(ys) + 1)], footprint_px=[int(np.ptp(gx) + 1), int(np.ptp(gy) + 1)],
                        footprint_L=[round((np.ptp(gx) + 1) / PPL, 3), round((np.ptp(gy) + 1) / PPL, 3)],
                        card_area_L2=round(float(m.sum()) / PPL ** 2, 3), footprint_area_L2=round(float(g.sum()) / PPL ** 2, 3),
                        times=round(float(g.sum()) / float(m.sum()), 2))
    print('MARK SIZES', json.dumps(sizes, indent=1))
    ta, cells = board_a2(F, rig)
    tc = board_c2(F, rig)
    sb = board_b2(F, rig)
    bs = brandon(cells, F, rig)
    for name, tab in (('boardA2_depths.csv', ta), ('boardC2_depths.csv', tc)):
        with open(HERE / name, 'w', newline='') as f:
            w = csv.DictWriter(f, fieldnames=list(tab[0])); w.writeheader(); w.writerows(tab)
    json.dump(dict(proof_of_measure=pm, proof_of_layered_paint=pl, mark_sizes=sizes, boardB2=sb, brandon=bs), open(HERE / 'numbers.json', 'w'), indent=1, default=float)
    print('BOARD A2')
    for r in ta: print(' ', r['mark'], r['variant'], r['side'], r['paint'], 'vs card', r['depth_vs_card_edge_px'], 'circle into card', r['circle_reaches_into_card_px'],
                       'vs painted', r['depth_vs_painted_edge_px'], 'true depth in paint', r['true_depth_in_paint_px'], 'area L2', r['painted_area_L2'])
    print('BOARD C2')
    for r in tc: print(' ', json.dumps(r, default=float))
    print('BOARD B2', json.dumps(sb, indent=1, default=float))
    print('BRANDON', json.dumps(bs, indent=1, default=float))
