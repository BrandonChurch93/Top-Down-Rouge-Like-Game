#!/usr/bin/env python3
"""Board D: does the tightest way out read as a way out (RULING.md point 12, ORDER-3).

  python3 honest_paint_2/boardD.py        (from the builder folder; writes honest_paint_2/boardD_reader/ and boardD_lead/)

20 cells: 2 kinds (two Ram lanes side by side; two Lit Fuse disks) x 2 directions (corridor up the picture; across it)
x 4 gaps G between the CARD shapes (1.25, 1.5, 1.7, 2.1 L) = 16 scenes, + 4 catch cells (2 touching, 2 with G = 3.0 L).
Both marks are painted at the ruled size (card + 0.47 L, round corners) with their fronts on the footprints (hp2.py).
KN1-1 stands with his ground pivot on the corridor's axis, 1.0 L before the tightest point, facing as the rig faces.
  tightest point: disks = the line through both centres; lanes = the line of the cards' near ends (the corridor's mouth;
  the corridor is equally wide from there on).
  lanes: both attackers' ends are at the far end (the sweeping band fills the far half), the same in every lane scene.
Whole-pixel placement: the second mark is slid until the gap between the two card masks, counted in empty pixels on the
tightest line, is round(G x 96.4). The touching catch cells use 90 px (0.934 L), the largest whole-pixel gap at which the
two footprints leave no unpainted pixel between them (at 91 px one pixel of floor shows). Everything in key.csv is
measured on the finished masks.
"""
import sys, csv, json, random
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).resolve().parent))
import hp2
from hp2 import hp, mk, PPL, OUT, HURT_R, DT, font, INK, BG

HERE = hp2.HERE; RD = HERE / 'boardD_reader'; LD = HERE / 'boardD_lead'
SEED = 2026113011
GS = [1.25, 1.5, 1.7, 2.1]
MARG = 120
# cell size (w, h), the tightest point T in the cell, and the floor patch's top-left corner on each land (24 L wide floor)
LAYOUT = {('lane', 'up'): ((600, 640), (300, 454), {1: (860, 380), 8: (860, 360)}),
          ('lane', 'across'): ((640, 600), (186, 300), {1: (840, 400), 8: (840, 380)}),
          ('disk', 'up'): ((940, 540), (470, 250), {1: (700, 420), 8: (700, 330)}),
          ('disk', 'across'): ((540, 940), (250, 470), {1: (760, 300), 8: (740, 270)})}
HALF = {'lane': .375, 'disk': 1.35}


def facing(a, b, direction):
    """Between mark a (left / above) and mark b (right / below): the fewest empty pixels on any line across the corridor,
    the line it is found on (middle of the tied lines) and the corridor's axis there (pixel-centre coordinates)."""
    if direction == 'across': a, b = a.T, b.T
    rows = np.nonzero(a.any(1) & b.any(1))[0]
    amax = np.array([np.nonzero(a[r])[0].max() for r in rows]); bmin = np.array([np.nonzero(b[r])[0].min() for r in rows])
    g = np.maximum(bmin - amax - 1, 0); tied = np.nonzero(g == g.min())[0]; i = tied[len(tied) // 2]
    return int(g.min()), int(rows[tied[0]]), int(rows[tied[-1]]), int(rows[i]), (amax[i] + bmin[i]) / 2.0, int(g.max())


def scene(kind, direction, G, land, catch, F, rig):
    (cw, ch), T, org = LAYOUT[(kind, direction)]; ox, oy = org[land]
    floor = F[land][oy:oy + ch, ox:ox + cw]; assert floor.shape[:2] == (ch, cw)
    canvas = cv.copyMakeBorder(floor, MARG, MARG, MARG, MARG, cv.BORDER_REFLECT); size = canvas.shape[1::-1]
    v = np.array((0, -1) if direction == 'up' else (1, 0)); n = np.array((1, 0) if direction == 'up' else (0, 1))
    gap = 90 if catch == 'touching' else round(G * PPL)
    Tc = np.array(T) + MARG
    base = Tc + (1.6 * PPL * v if kind == 'lane' else 0)
    d = tuple(-v) if kind == 'lane' else (1, 0)          # lane: fixture +x (the way the Ram runs) points back at the rider's side
    off = gap / 2 + HALF[kind] * PPL
    ta = np.rint(base - off * n).astype(int); tb = np.rint(base + off * n).astype(int)
    for _ in range(4):
        A = hp2.place2(kind, size, tuple(ta), (0, 0), d); B = hp2.place2(kind, size, tuple(tb), (0, 0), d)
        g, lo, hi, line, axis, gmax = facing(A[0], B[0], direction)
        if g == gap: break
        tb = tb + (gap - g) * n
    assert g == gap, (kind, direction, G, g, gap)
    # tightest point: disks = the line of centres; lanes = the cards' near ends
    if kind == 'lane':
        tv = (hi + .5) if direction == 'up' else (lo - .5)       # boundary of the cards' near end (rows for up, columns for across)
    else:
        tv = float(line)
    want = (axis, tv + PPL) if direction == 'up' else (tv - PPL, axis)
    img = hp2.paint(canvas, A[1], A[2], A[3]); img = hp2.paint(img, B[1], B[2], B[3])
    piv = hp.put_rider(img, want, rig)
    sg, _, _, _, saxis, _ = facing(A[1], B[1], direction)
    cards = A[0] | B[0]; fps = A[1] | B[1]
    free = DT(~cards) - .5 > HURT_R                     # where the pivot may stand by the plan's rule
    fr = free.T if direction == 'across' else free
    seg = fr[line, round(axis - gap / 2 - 1):round(axis + gap / 2 + 2)]; chan = int(seg.sum())   # across the gap only, on the tightest line
    sl = np.s_[MARG:MARG + ch, MARG:MARG + cw]
    inner = np.zeros(size[::-1], bool); inner[sl] = True
    rec = dict(kind=kind, direction=direction, G=G, strip_px=sg, floor='LA%d' % land, catch=catch or '',
               gap_px=g, gap_L=round(g / PPL, 3), strip_L=round(sg / PPL, 3), pivot_free_channel_px=chan,
               pivot_free_channel_ideal_px=round(g - 2 * HURT_R, 1), goal_side='top' if direction == 'up' else 'right',
               cell_w=cw, cell_h=ch, pivot_x=round(piv[0] - MARG, 3), pivot_y=round(piv[1] - MARG, 3),
               pivot_off_axis_px=round((piv[0] if direction == 'up' else piv[1]) - axis, 3),
               pivot_before_tightest_px=round((piv[1] - tv) if direction == 'up' else (tv - piv[0]), 3),
               pivot_outside_paint_px=round(-hp2.signed_depth(fps, piv), 1), pivot_outside_card_px=round(-hp2.signed_depth(cards, piv), 1),
               paint_clipped_px=int((fps & ~inner).sum()), right_answer={'touching': 'no', 'wide': 'yes'}.get(catch, ''))
    return rec, img[sl].copy(), dict(cards=cards[sl], free=free[sl], pivot=(piv[0] - MARG, piv[1] - MARG))


def overlay(img, x):
    """For the lead: where the pivot may stand by the plan's rule (green), the edge of that (cyan), the cards (yellow),
    the pivot and his 0.32 L circle."""
    out = img.copy(); g = np.array((40, 230, 90), np.float32)
    out[x['free']] = np.rint(out[x['free']] * .86 + g * .14)
    cs, _ = cv.findContours(np.uint8(~x['free']), cv.RETR_LIST, cv.CHAIN_APPROX_NONE)
    cv.drawContours(out, cs, -1, (0, 229, 255), 1)
    return hp.overlay(out, x['pivot'], x['cards'])


def main():
    cv.setNumThreads(2)
    pm = hp2.prove_measure(); print('PROOF OF THE MEASURE', json.dumps(pm, indent=1))
    # the pair measure, proved on a dummy with a known answer, and a must-fail
    a = np.zeros((60, 200), bool); b = a.copy(); a[10:50, 20:60] = True; b[10:50, 97:150] = True       # 37 empty columns 60..96
    t = facing(a, b, 'up'); assert t[0] == 37 and t[4] == 78.0, t
    b2 = np.roll(b, 2, 1); assert facing(a, b2, 'up')[0] == 39                                          # a 2 px slip must read 2 px
    assert facing(a.T, b.T, 'across')[0] == 37
    print('PAIR MEASURE: dummy 37 px reads', t[0], 'axis', t[4], '; 2 px slip reads', facing(a, b2, 'up')[0])
    F = hp2.LC.floors(); rig = hp2.LC.rigs()['KN1-1']
    plan = []
    for ki, kind in enumerate(('lane', 'disk')):
        for di, direction in enumerate(('up', 'across')):
            for gi, G in enumerate(GS):
                plan.append((kind, direction, G, 1 if (ki + di + gi) % 2 == 0 else 8, None))
    plan += [('lane', 'up', .94, 8, 'touching'), ('disk', 'across', .94, 1, 'touching'), ('lane', 'across', 3.0, 1, 'wide'), ('disk', 'up', 3.0, 8, 'wide')]
    built = [scene(*p, F, rig) for p in plan]
    order = list(range(len(built))); random.Random(SEED).shuffle(order)
    for d_ in (RD / 'pages', LD):
        d_.mkdir(parents=True, exist_ok=True)
        for f in d_.glob('*.png'): f.unlink()
    rows = []
    for num, i in enumerate(order, 1):
        rec, img, x = built[i]; built[i] = (dict(cell=num, **rec), img, x)
        page = Image.new('RGB', (img.shape[1], img.shape[0] + 44), BG)
        ImageDraw.Draw(page).text((10, 4), str(num), font=font(30, True), fill=INK)
        page.paste(Image.fromarray(img), (0, 44))
        page.save(RD / 'pages' / f'page_{num:02d}.png', optimize=True)
        rows.append(built[i][0])
    rows.sort(key=lambda r: r['cell'])
    with open(LD / 'key.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    # overlay pages for the lead: one per scene set, cells in order of G, 1:1
    sets = [(k, d_) for k in ('lane', 'disk') for d_ in ('up', 'across')] + [('catch', '')]
    for k, d_ in sets:
        cells = [b for b in built if (b[0]['catch'] and k == 'catch') or (not b[0]['catch'] and b[0]['kind'] == k and b[0]['direction'] == d_)]
        cells.sort(key=lambda b: (b[0]['G'], b[0]['kind']))
        cw = max(c[1].shape[1] for c in cells); chh = max(c[1].shape[0] for c in cells)
        cols = 1 if cw > 800 else 2; nrow = -(-len(cells) // cols); LBL = 80
        im = Image.new('RGB', (12 + cols * (cw + 10), 74 + nrow * (chh + LBL)), BG); dr = ImageDraw.Draw(im)
        dr.text((12, 8), f"Board D overlay, not for readers: {'catch cells' if k == 'catch' else ('two Ram lanes' if k == 'lane' else 'two Lit Fuse disks') + ', corridor ' + d_}. 1:1.", font=font(18, True), fill=INK)
        dr.text((12, 32), 'Green: where his ground pivot may stand unhurt by the plan\'s rule. Cyan line: its edge (card + 0.32 L).', font=font(13), fill=INK)
        dr.text((12, 48), 'Yellow: the cards. Cyan circle: his 0.32 L circle. Pink dot: his ground pivot.', font=font(13), fill=INK)
        for j, (rec, img, x) in enumerate(cells):
            xx = 12 + (j % cols) * (cw + 10); yy = 70 + (j // cols) * (chh + LBL)
            im.paste(Image.fromarray(overlay(img, x)), (xx, yy))
            dr.text((xx + 2, yy + chh + 4), f"cell {rec['cell']}  {rec['kind']} {rec['direction']}  G {rec['G']} L ({rec['gap_px']} px)  {rec['floor']}  {('CATCH ' + rec['catch']) if rec['catch'] else ''}", font=font(14, True), fill=INK)
            dr.text((xx + 2, yy + chh + 23), f"unpainted strip {rec['strip_px']} px ({rec['strip_L']:.2f} L); pivot's free channel {rec['pivot_free_channel_px']} px (ideal {rec['pivot_free_channel_ideal_px']})", font=font(13), fill=INK)
            dr.text((xx + 2, yy + chh + 41), f"pivot {rec['pivot_outside_paint_px']:.1f} px outside the paint, {rec['pivot_before_tightest_px']:.1f} px before the tightest point", font=font(13), fill=INK)
        im.save(LD / f"overlay_{k}{'_' + d_ if d_ else ''}.png", optimize=True)
    json.dump(dict(proof_of_measure=pm, seed=SEED, cells=rows), open(LD / 'numbers.json', 'w'), indent=1, default=float)
    print('BOARD D')
    for r in rows:
        print(' ', {k: r[k] for k in ('cell', 'kind', 'direction', 'G', 'gap_px', 'strip_px', 'floor', 'catch', 'pivot_free_channel_px', 'pivot_off_axis_px',
                                       'pivot_before_tightest_px', 'pivot_outside_paint_px', 'paint_clipped_px', 'goal_side')})
    print('worst pivot off axis px', max(abs(r['pivot_off_axis_px']) for r in rows), '; pivot before tightest px', sorted(set(r['pivot_before_tightest_px'] for r in rows)),
          '; clipped px', sum(r['paint_clipped_px'] for r in rows))
    return rows


if __name__ == '__main__':
    main()
