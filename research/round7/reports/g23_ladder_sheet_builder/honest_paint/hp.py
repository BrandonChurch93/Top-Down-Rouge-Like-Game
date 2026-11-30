#!/usr/bin/env python3
"""Honest paint: the card's shape grown outward by 0.445 L before mark_paint paints it. Boards A, B, C.

  python3 honest_paint/hp.py          (from the builder folder; about 1 minute; writes only honest_paint/)

Imports, does not edit: src/ladder_cells.py (floors, rigs, anchor, mount_proof, mark_paint) and src/proof.py (measure).
By code, no generator call. 96.4 px per L, 1:1. Rider: KN1-1, 91 px tall, mount_proof.pose with light=True
(dark edge, light companion, contact shadow), as on the ladder.
Marks: mark_paint.fixture (stage 1) + mark_paint.paint (default palette, progress 0.5). Nothing new in the paint:
  old   = paint(floor, card mask, the fixture's own motion and decor layers)
  grown = paint(floor, card mask dilated by a disk of 0.445 L, the same motion and decor layers)
Grown mask = every pixel whose centre is within 0.445 L + 0.5 px of a card-mask pixel centre (Euclidean distance
transform). The 0.5 px is the half pixel between an edge pixel's centre and the mask's boundary, so the painted
boundary moves out by 0.445 L = 42.9 px to the nearest whole pixel (proved in prove_measure()).
Turned marks (Board A cones, Board B): the fixture's three layers are drawn upright by mark_paint, then turned and
moved with cv.warpAffine (mask and motion: linear, cut at 127 as mark_paint cuts its mask; decor labels: nearest).
"""
import sys, json, csv, math
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent; ROOT = HERE.parent
sys.path.insert(0, str(ROOT / 'src'))
import ladder_cells as LC
import proof as LP
mp, mk = LC.mp, LC.mk
PPL = 96.4
GROW_L = 0.445; GROW = GROW_L * PPL            # 42.898 px
HURT_R = 0.32 * PPL                            # 30.848 px
OUT_PX = 30                                    # pivot 0.31 L (29.9 px) outside the card edge, as the ladder's -30 rung
STAGE = 1
F_ = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font = lambda s, b=False: ImageFont.truetype(FB if b else F_, s)
INK, BG = '#f2ecde', '#1d1f22'
S_LOCAL = 1100
# mark -> (fixture, card line in game-plan/ENEMIES-behaviours.md, name)
MARKS = {'cone': ('FX8-1', 82, 'Hook cone, 0.75 L reach, 55 degrees'),
         'lane': ('FX6-3', 204, 'Ram lane, 3.20 x 0.75 L'),
         'bolt': ('FX8-5', '239-241', 'Single Bolt line, 5.00 L, 0.22 L wide'),
         'disk': ('FX6-7', 278, 'Lit Fuse disk, radius 1.35 L')}
# anchor points in fixture coordinates (px from the fixture origin); every fixture points along +x
APEX = (-round(.375 * PPL), 0)                 # cone: the attacker's feet (mark_paint.fixture moves the cone's x by this)
_local = {}


def local(kind):
    if kind not in _local:
        o = S_LOCAL // 2
        s = mk.fixture(MARKS[kind][0], STAGE, S_LOCAL, S_LOCAL, o, o)
        _local[kind] = tuple(np.asarray(v).copy() for v in (s.mask, s.tick, s.decor))
    return _local[kind]


def place(kind, size, target, anchor=(0, 0), d=(1.0, 0.0)):
    """Layers of mark `kind` on a canvas of `size` (w, h): fixture point `anchor` lands on `target`, +x turned to unit d."""
    o = S_LOCAL // 2
    dx, dy = d
    ax, ay = o + anchor[0], o + anchor[1]
    M = np.float64([[dx, -dy, target[0] - (dx * ax - dy * ay)], [dy, dx, target[1] - (dy * ax + dx * ay)]])
    m, t, dec = local(kind)
    mask = cv.warpAffine(m, M, size, flags=cv.INTER_LINEAR) > 127
    tick = np.where(cv.warpAffine(t, M, size, flags=cv.INTER_LINEAR) > 127, 255, 0).astype(np.uint8)
    decor = cv.warpAffine(dec, M, size, flags=cv.INTER_NEAREST)
    return mask, tick, decor


def grow(mask):
    return cv.distanceTransform(np.uint8(~mask), cv.DIST_L2, cv.DIST_MASK_PRECISE) <= GROW + .5


def paint(floor, mask, tick=None, decor=None):
    out, outer, pale, overflow = mk.paint(floor, mask, tick, 'default', mk.STEPS[STAGE], markings=decor)
    assert overflow == 0
    return out


def cross(img, xy, arm=9):
    """Small neutral cross for an attacker's feet point (light grey on a dark outline)."""
    im = Image.fromarray(img); d = ImageDraw.Draw(im); x, y = round(xy[0]), round(xy[1])
    for w, col in ((5, '#202224'), (3, '#e4e2dc')):
        e = arm + (1 if w == 5 else 0)
        d.line([x - e, y, x + e, y], fill=col, width=w); d.line([x, y - e, x, y + e], fill=col, width=w)
    img[:] = np.asarray(im)


def put_rider(img, want, rig):
    """Rider with his pivot as near `want` as whole pixels allow; returns the true pivot."""
    srgb, a, frac = rig; ax, ay = LC.anchor(a, frac)
    wx, wy = round(want[0] - ax), round(want[1] - ay)
    r = mp.pose(img[wy:wy + 240, wx:wx + 300].copy(), srgb, a, frac, light=True)
    img[wy:wy + 240, wx:wx + 300] = r[1]
    return (wx + ax, wy + ay)


def rider_pivot(want, rig):
    srgb, a, frac = rig; ax, ay = LC.anchor(a, frac)
    return (round(want[0] - ax) + ax, round(want[1] - ay) + ay)


def overlay(img, pivot, card=None, S=3):
    h, w = img.shape[:2]
    big = Image.fromarray(img).resize((w * S, h * S), Image.NEAREST); d = ImageDraw.Draw(big)
    if card is not None:
        cs, _ = cv.findContours(np.uint8(cv.resize(np.uint8(card), (w * S, h * S), interpolation=cv.INTER_NEAREST)), cv.RETR_LIST, cv.CHAIN_APPROX_NONE)
        for c in cs:
            pts = [tuple(p) for p in c[:, 0, :].tolist()]
            if len(pts) > 2: d.line(pts + pts[:1], fill='#ffe600', width=S)
    x, y = (pivot[0] + .5) * S, (pivot[1] + .5) * S; r = HURT_R * S
    d.ellipse([x - r, y - r, x + r, y + r], outline='#00e5ff', width=S)
    for ddx, ddy in ((1, 0), (0, 1)):
        d.line([x - 7 * S * ddx, y - 7 * S * ddy, x + 7 * S * ddx, y + 7 * S * ddy], fill='#ffffff', width=S)
    d.ellipse([x - S, y - S, x + S, y + S], fill='#ff00c8')
    return np.asarray(big.resize((w, h), Image.LANCZOS))


def prove_measure():
    """The depth measure and the grow step, proved on dummies with a known answer before either is trusted."""
    st = LP.self_test(); assert all(s['ok'] for s in st)
    m = np.zeros((240, 300), bool); m[100:200, 100:250] = True            # card box: rows 100..199, cols 100..249
    g = grow(m)
    res = dict(ladder_self_test_ok=len(st))
    # known answers: card N edge at y = 99.5; grown edge ideally at 99.5 - 42.898 = 56.602
    piv = (175.0, 69.5)
    res['box_card_depth_N'] = LP.measure(m, piv, 'N'); res['box_grown_depth_N'] = LP.measure(g, piv, 'N')
    res['box_grown_depth_N_ideal'] = round(-30 + GROW, 3)
    res['box_card_depth_W'] = LP.measure(m, (69.5, 150.0), 'W'); res['box_grown_depth_W'] = LP.measure(g, (69.5, 150.0), 'W')
    assert res['box_card_depth_N'] == -30 and res['box_card_depth_W'] == -30
    assert abs(res['box_grown_depth_N'] - res['box_grown_depth_N_ideal']) <= .5 and abs(res['box_grown_depth_W'] - res['box_grown_depth_N_ideal']) <= .5
    # round corners: on the diagonal from the box corner pixel (100, 100) the grown mask must end at 0.445 L, not at a square corner
    diag = [k for k in range(1, 60) if g[100 - k, 100 - k]]
    res['corner_reach_px_on_diagonal'] = round(max(diag) * math.sqrt(2), 2); res['corner_reach_if_square'] = round(43 * math.sqrt(2), 2)
    assert abs(res['corner_reach_px_on_diagonal'] - GROW) <= 1.0
    # must-fail: the same pivot read 3 px off must show a 3 px error
    wrong = LP.measure(g, (175.0, 72.5), 'N'); res['must_fail_3px_shift_reads'] = wrong
    assert abs(wrong - res['box_grown_depth_N'] - 3) < 1e-9
    return res


# ---------------------------------------------------------------- Board A
CWA, CHA = 420, 340
MARG = 700
PIV = {'N': (210, 112), 'W': (130, 170)}


def board_a(F, rig):
    rows = [('cone', 'far', 1, 'Hook cone: rider at the far arc'), ('lane', '', 2, 'Ram lane'), ('bolt', '', 8, 'Single Bolt line'),
            ('disk', '', 1, 'Lit Fuse disk'), ('cone', 'apex', 2, 'Hook cone as ordered (east / south): rider behind the attacker')]
    cells = []; table = []
    for kind, var, land, title in rows:
        for side in ('N', 'W'):
            floor = mp.get_patch(F[land], CWA, CHA, *mp.POSITIONS[4]).copy()
            big0 = cv.copyMakeBorder(floor, MARG, MARG, MARG, MARG, cv.BORDER_REFLECT); size = big0.shape[1::-1]
            piv = rider_pivot((MARG + PIV[side][0], MARG + PIV[side][1]), rig)
            if kind == 'cone':   # far: aimed at the rider's side (W-side pair west, N-side pair north); apex: as ordered (east, south)
                d = {('far', 'W'): (-1, 0), ('far', 'N'): (0, -1), ('apex', 'W'): (1, 0), ('apex', 'N'): (0, 1)}[(var, side)]
                anchor = APEX
            else:   # lane and bolt lie east-west; on the W-side pair they run west, so the rider is at the far end, not at the attacker's end
                d, anchor = ((-1, 0) if side == 'W' and kind in ('lane', 'bolt') else (1, 0)), (0, 0)
            # first lay: the mark's axis through the pivot, then slide it along the normal until the card edge is OUT_PX from the pivot
            t = [round(piv[0]), round(piv[1])]
            for _ in range(3):
                card, tick, decor = place(kind, size, t, anchor, d)
                dep = LP.measure(card, piv, side)
                k = round(dep + OUT_PX)
                if k == 0: break
                t[1 if side == 'N' else 0] += k
            attacker = tuple(t) if kind == 'cone' else None
            sl = np.s_[MARG:MARG + CHA, MARG:MARG + CWA]
            pc = (piv[0] - MARG, piv[1] - MARG)
            for ver, mask in (('old', card), ('grown', grow(card))):
                img = paint(big0, mask, tick, decor)
                if attacker: cross(img, attacker)
                put_rider(img, piv, rig)
                cell = img[sl].copy(); cm = mask[sl]; cc = card[sl]
                dp = LP.measure(cm, pc, side); dc = LP.measure(cc, pc, side)
                table.append(dict(board='A', mark=kind, variant=var or '-', fixture=MARKS[kind][0], side=side, paint=ver, floor='LA%d' % land,
                                  pivot_x=round(pc[0], 3), pivot_y=round(pc[1], 3), depth_vs_card_edge_px=round(dc, 3),
                                  depth_vs_painted_edge_px=round(dp, 3), depth_vs_painted_edge_L=round(dp / PPL, 3),
                                  card_area_L2=round(float(card.sum()) / PPL ** 2, 3), painted_area_L2=round(float(mask.sum()) / PPL ** 2, 3)))
                cells.append(dict(row=title, kind=kind, side=side, ver=ver, img=cell, card=cc, pivot=pc, dp=dp, dc=dc))
    for ov in (False, True):
        GAP, LEFT, TOP, LBL = 8, 12, 84, 40
        W = LEFT + 4 * (CWA + GAP); H = TOP + 5 * (CHA + LBL + 26 + GAP)
        im = Image.new('RGB', (W, H), BG); dr = ImageDraw.Draw(im)
        dr.text((12, 8), 'Honest paint, Board A: the hit edge' + (' - OVERLAY' if ov else '') + '. Old = the card\'s size. Grown = the card\'s shape + 0.445 L (42.9 px), same paint.', font=font(20, True), fill=INK)
        dr.text((12, 36), 'By code, 96.4 px per L, 1:1. KN1-1 stands in the same place in both cells of a pair: ground pivot 30 px (0.31 L) outside the card\'s edge. '
                'Small grey cross: the attacker\'s feet.' + (' Cyan: 0.32 L circle. Yellow: the card\'s outline. Pink dot: the pivot.' if ov else ''), font=font(13), fill=INK)
        for i in range(5):
            yy = TOP + i * (CHA + LBL + 26 + GAP)
            dr.text((LEFT, yy), cells[i * 4]['row'] + f"  ({MARKS[cells[i * 4]['kind']][0]}, card line {MARKS[cells[i * 4]['kind']][1]})", font=font(16, True), fill=INK)
            for j in range(4):
                c = cells[i * 4 + j]; xx = LEFT + j * (CWA + GAP)
                im.paste(Image.fromarray(overlay(c['img'], c['pivot'], c['card']) if ov else c['img']), (xx, yy + 24))
                dr.text((xx + 2, yy + 24 + CHA + 3), f"{c['side']} side, {'OLD paint' if c['ver'] == 'old' else 'GROWN paint'}", font=font(14, True), fill=INK)
                dr.text((xx + 2, yy + 24 + CHA + 21), f"pivot vs painted edge {c['dp']:+.1f} px ({c['dp'] / PPL:+.2f} L); vs card edge {c['dc']:+.1f} px", font=font(13), fill=INK)
        im.save(HERE / f"boardA_hit_edge{'_overlay' if ov else ''}.png", optimize=True)
    return table


# ---------------------------------------------------------------- Board B
PW, PH = 1179, 2556
PAD = 300
DEG = dict(cone1=215, cone2=315, lane=55, bolt=5, disk=120)      # bearings from the rider, degrees anticlockwise from east (north up)


def u(theta):
    a = math.radians(theta); return np.array([math.cos(a), -math.sin(a)])


def board_b(F, rig):
    fl = F[1]; x0 = (fl.shape[1] - PW) // 2
    top = 550; frame = np.pad(fl[:, x0:x0 + PW], ((top, PH - top - fl.shape[0]), (0, 0), (0, 0)), mode='reflect')
    big0 = cv.copyMakeBorder(frame, PAD, PAD, PAD, PAD, cv.BORDER_REFLECT); size = big0.shape[1::-1]
    P = np.array(rider_pivot((PAD + PW / 2, PAD + .47 * PH), rig))
    L = PPL
    spec = []   # name, kind, target, anchor, d, attacker
    spec.append(('Lit Fuse disk', 'disk', P + 1.2 * L * u(DEG['disk']), (0, 0), (1, 0), P + 1.2 * L * u(DEG['disk'])))
    e = u(DEG['lane']); spec.append(('Ram lane', 'lane', P + 2.0 * L * e, (round(1.6 * L), 0), tuple(-e), P + 5.2 * L * e))
    e = u(DEG['bolt']); spec.append(('Single Bolt line', 'bolt', P + 4.0 * L * e, (-round(2.5 * L), 0), tuple(-e), P + 4.0 * L * e))
    for n in ('cone1', 'cone2'):
        e = u(DEG[n]); spec.append((f'Hook cone {n[-1]}', 'cone', P + .85 * L * e, APEX, tuple(-e), P + .85 * L * e))
    layers = [(name,) + place(kind, size, tuple(t), anchor, d) + (att,) for name, kind, t, anchor, d, att in spec]
    inner = np.zeros(size[::-1], bool); inner[PAD:PAD + PH, PAD:PAD + PW] = True
    stats = {}; outs = {}
    for ver in ('old', 'grown'):
        img = big0.copy(); union = np.zeros_like(inner); per = []
        for name, card, tick, decor, att in layers:      # painted in this order, one over the other, never merged
            mask = card if ver == 'old' else grow(card)
            clipped = int((mask & ~inner).sum())
            img = paint(img, mask, tick, decor); union |= mask
            pv = (P[0], P[1])
            sd = cv.distanceTransform(np.uint8(mask), cv.DIST_L2, cv.DIST_MASK_PRECISE)[round(P[1]), round(P[0])] - .5 if mask[round(P[1]), round(P[0])] \
                else -(cv.distanceTransform(np.uint8(~mask), cv.DIST_L2, cv.DIST_MASK_PRECISE)[round(P[1]), round(P[0])] - .5)
            per.append(dict(mark=name, area_L2=round(float(mask.sum()) / L ** 2, 3), px=int(mask.sum()), clipped_px=clipped,
                            pivot_depth_in_paint_px=round(float(sd), 1)))
        for name, card, tick, decor, att in layers: cross(img, att)
        put_rider(img, P, rig)
        view = img[PAD:PAD + PH, PAD:PAD + PW]
        stats[ver] = dict(marks=per, sum_of_marks_L2=round(sum(p['area_L2'] for p in per), 3), union_L2=round(float(union.sum()) / L ** 2, 3),
                          union_px=int((union & inner).sum()), share_of_frame=round(float((union & inner).sum()) / (PW * PH), 4),
                          overlap_px=int(sum(p['px'] for p in per) - union.sum()))
        Image.fromarray(view).save(HERE / f"boardB_frame_{ver}_1179x2556.jpg", quality=92)
        cy = round(P[1]) - PAD
        Image.fromarray(view[cy - 550:cy + 550]).save(HERE / f"boardB_crop_{ver}_1179x1100.png", optimize=True)
        outs[ver] = view
    stats['rider_pivot_in_frame'] = [round(float(P[0] - PAD), 2), round(float(P[1] - PAD), 2)]
    stats['bearings_deg_anticlockwise_from_east'] = DEG
    stats['frame_L'] = [round(PW / L, 2), round(PH / L, 2)]
    return stats


# ---------------------------------------------------------------- Board C
def board_c(F, rig):
    CW, CH = 460, 300; M2 = 700
    floor = mp.get_patch(F[1], CW, CH, *mp.POSITIONS[4]).copy()
    big0 = cv.copyMakeBorder(floor, M2, M2, M2, M2, cv.BORDER_REFLECT); size = big0.shape[1::-1]
    piv = rider_pivot((M2 + 230, M2 + 112), rig)
    t = [round(piv[0]), round(piv[1])]
    for _ in range(3):
        card, tick, decor = place('bolt', size, t)
        k = round(LP.measure(card, piv, 'N') + OUT_PX)
        if k == 0: break
        t[1] += k
    g = grow(card); sl = np.s_[M2:M2 + CH, M2:M2 + CW]; pc = (piv[0] - M2, piv[1] - M2)
    core = np.where(card, 255, 0).astype(np.uint8)
    vers = [('(i) the card\'s 0.22 L line (mark_paint FX8-5 as it is)', card, tick, decor),
            ('(ii) grown by 0.445 L, rims and fill only', g, None, None),
            ('(iii) grown, plus a bright 0.22 L core line (paint\'s motion colour)', g, core, None)]
    table = []; cells = []
    for name, mask, tk, dc in vers:
        img = paint(big0, mask, tk, dc); put_rider(img, piv, rig)
        dp = LP.measure(mask[sl], pc, 'N'); dcard = LP.measure(card[sl], pc, 'N')
        cells.append((name, img[sl].copy(), dp, dcard))
        table.append(dict(board='C', version=name, depth_vs_card_edge_px=round(dcard, 3), depth_vs_painted_edge_px=round(dp, 3),
                          painted_width_px=int(mask[:, round(piv[0])].sum()), painted_area_L2=round(float(mask.sum()) / PPL ** 2, 3)))
    for ov in (False, True):
        im = Image.new('RGB', (12 + 3 * (CW + 8), 70 + CH + 50), BG); dr = ImageDraw.Draw(im)
        dr.text((12, 8), 'Honest paint, Board C: the Bolt line three ways' + (' - OVERLAY' if ov else '') + '. 1:1, KN1-1 with his pivot 30 px (0.31 L) north of the card line\'s edge.', font=font(17, True), fill=INK)
        for j, (name, cell, dp, dcard) in enumerate(cells):
            xx = 12 + j * (CW + 8)
            im.paste(Image.fromarray(overlay(cell, pc, card[sl]) if ov else cell), (xx, 44))
            dr.text((xx + 2, 44 + CH + 4), name, font=font(13, True), fill=INK)
            dr.text((xx + 2, 44 + CH + 22), f"pivot vs painted edge {dp:+.1f} px ({dp / PPL:+.2f} L); vs card edge {dcard:+.1f} px", font=font(13), fill=INK)
        im.save(HERE / f"boardC_bolt_three_ways{'_overlay' if ov else ''}.png", optimize=True)
    return table


if __name__ == '__main__':
    cv.setNumThreads(2)
    pm = prove_measure(); print('PROOF OF THE MEASURE', json.dumps(pm, indent=1))
    F = LC.floors(); rig = LC.rigs()['KN1-1']
    sizes = {}
    for k in MARKS:
        m = local(k)[0] > 127; ys, xs = np.nonzero(m)
        sizes[k] = dict(fixture=MARKS[k][0], mask_w_px=int(np.ptp(xs) + 1), mask_h_px=int(np.ptp(ys) + 1), w_L=round((np.ptp(xs) + 1) / PPL, 3), h_L=round((np.ptp(ys) + 1) / PPL, 3),
                        area_L2=round(float(m.sum()) / PPL ** 2, 3), grown_area_L2=round(float(grow(m).sum()) / PPL ** 2, 3))
    print('MARK SIZES', json.dumps(sizes, indent=1))
    ta = board_a(F, rig)
    tc = board_c(F, rig)
    sb = board_b(F, rig)
    with open(HERE / 'boardA_depths.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(ta[0])); w.writeheader(); w.writerows(ta)
    with open(HERE / 'boardC_depths.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(tc[0])); w.writeheader(); w.writerows(tc)
    json.dump(dict(proof_of_measure=pm, mark_sizes=sizes, boardB=sb), open(HERE / 'numbers.json', 'w'), indent=1, default=float)
    print('BOARD A'); [print(' ', r['mark'], r['variant'], r['side'], r['paint'], 'vs card', r['depth_vs_card_edge_px'], 'vs painted', r['depth_vs_painted_edge_px'], 'area L2', r['painted_area_L2']) for r in ta]
    print('BOARD C'); [print(' ', r) for r in tc]
    print('BOARD B', json.dumps(sb, indent=1, default=float))
