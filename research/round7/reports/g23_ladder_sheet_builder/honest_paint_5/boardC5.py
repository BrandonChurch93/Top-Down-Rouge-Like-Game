#!/usr/bin/env python3
"""Sixth order, part B: Board C5. Three ways of drawing the Bolt's lit stretch, on six lands.

  nice python3 honest_paint_5/boardC5.py > honest_paint_5/boardC5_run.log     (from the builder folder; writes only honest_paint_5/)

By code, no generator call, 96.4 px per L. Imports, does not edit: honest_paint_3/boards3.py (Board C3/C4's cell), hp4.beam4.
Cell = Board C4's cell (660 x 300, the floor at Board C2's place on each land, KN1-1, the grey cross at the shooter), the
faint stretch at BD6's strength for the land. The track runs left to right in the cell, the shooter at its left end.
  W0  as now: lit stretch = the paint's pale colour at full strength, no line round it.
  W1  W0, and a dark surround in the paint's dark colour, 2 px (the lit stretch grown by a 5 x 5 round element, less the
      lit stretch itself; the cone's travelling arc has its surround the same way, grown by 7 x 7). It lies along both
      sides, round the tip and round the shooter's end (under the cross). Painted over the faint stretch, under the lit.
  W2  W0, and a core of #FFF0F4 along the middle: one third of the beam's width, round ends, its two ends touching the
      beam's two ends on the middle line (so the middle line is core from the shooter to the tip). No surround.
Measures, on the cell before the rider and the cross are drawn, on pixels neither of them covers:
  middle third = the rows within a sixth of the beam's width of its middle line; tip = the last lit column on that line;
  lit zone   = the lit stretch, middle third, the 40 columns up to and with the tip;
  faint zone = the faint stretch (not the surround), middle third, the 40 columns after the tip;
  surround zone (W1) = the surround, middle third, after the tip;
  step = the largest L* difference between neighbouring zones along the middle across the tip
         (W0, W2: lit | faint;  W1: lit | surround and surround | faint);
  lit less wash = mean L* of the whole lit stretch less mean L* of the wash within 6 px beside it (beside the surround in W1);
  half size: the cell reduced by an exact 2 x 2 average; a reduced pixel is of the lit or faint zone if all four of its
  pixels are; of the surround zone if at least two of its four are and it lies in the middle rows.
"""
import sys, json, csv
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import hp5
from hp5 import hp4, hp3, hp2, boards, hp, mk, PPL, DT, font, INK, BG, mp
sys.path.insert(0, str(HERE.parent / 'honest_paint_3'))
import boards3
from boards3 import CW, CH, M2, footprint
WAYS = ('W0', 'W1', 'W2'); WAYWORD = {'W0': 'W0 as now', 'W1': 'W1 dark surround 2 px', 'W2': 'W2 pale core'}
LANDS = (4, 5, 8, 1, 2, 6)
BD6 = {1: .34, 2: .24, 3: .30, 4: .50, 5: .50, 6: .22, 7: .28, 8: .50}       # RULING-BOARDS-4.md, BD6 (the lead's table)
CORE = mk.rgb('#FFF0F4'); BW = .22; SUR = cv.getStructuringElement(cv.MORPH_ELLIPSE, (5, 5)); ZL = 40
_core = {}


def core_local(q):
    """The W2 core upright: a course a third of the beam's width whose round ends touch the beam's ends on the middle line."""
    if round(q, 4) not in _core:
        s = mk.Shapes(hp2.S, hp2.S, hp2.O, hp2.O)
        s.course([(x, 0) for x in np.linspace(-2.5 - BW / 3, 5.0 * (q - .5) + BW / 3, 100)], BW / 3); _core[round(q, 4)] = np.asarray(s.mask).copy()
    return _core[round(q, 4)]


def cell5(floor, rig, strength, q, way, people=True):
    """One cell: boards3.bolt_cell's geometry and paint, the tip at q, the lit stretch drawn in `way`."""
    big0 = cv.copyMakeBorder(floor, M2, M2, M2, M2, cv.BORDER_REFLECT); size = big0.shape[1::-1]
    piv = hp.rider_pivot((M2 + CW // 2, M2 + 112), rig)
    t = boards.slide('bolt', size, piv, 'N', (0, 0), (1, 0)); M = hp2.matrix(t)
    card, _, _ = hp.place('bolt', size, t); fp = footprint(card); sl = np.s_[M2:M2 + CH, M2:M2 + CW]
    src = M @ np.array([hp2.O + boards.SRC[0], hp2.O, 1.0])
    img = hp2.paint(big0, fp, None, None); inside = fp & (DT(fp) > hp2.RIM)
    lit_l, rest_l = hp4.beam4(q); lit = hp2.warp(lit_l, size, M) & inside; faint = hp2.warp(rest_l, size, M) & inside
    sur = np.zeros_like(lit); core = np.zeros_like(lit)
    hp2.pale_on(img, fp, faint, strength)
    if way == 'W1':
        sur = (cv.dilate(np.uint8(lit), SUR) > 0) & ~lit & inside; mk.alpha_blend(img, boards.D_, sur)
    hp2.pale_on(img, fp, lit, 1.0)
    if way == 'W2':
        core = hp2.warp(core_local(q), size, M) & lit; mk.alpha_blend(img, CORE, core)
    bare = img.copy()
    if people: hp.cross(img, src); hp.put_rider(img, piv, rig)
    seen = ~np.any(img != bare, axis=-1)
    m = dict(lit=lit[sl], faint=(faint & ~sur)[sl], sur=sur[sl], core=core[sl], inside=inside[sl], seen=seen[sl])
    return img[sl].copy(), bare[sl].copy(), m


def zones(m):
    """The zones at 1:1 (bool masks) and the tip."""
    ys, xs = np.nonzero(m['lit']); xa = int(xs.min() + 30); rows = np.nonzero(m['lit'][:, xa])[0]; r0, r1 = int(rows.min()), int(rows.max()); wpx = r1 - r0 + 1
    c = (r0 + r1) / 2; mid = np.zeros(m['lit'].shape, bool); mid[[r for r in range(r0, r1 + 1) if abs(r - c) <= wpx / 6]] = True
    axis = int(round(c)); tip = int(np.nonzero(m['lit'][axis])[0].max())
    X = np.arange(m['lit'].shape[1])[None, :]; before = (X > tip - ZL) & (X <= tip); after = (X > tip) & (X <= tip + ZL)
    z = dict(lit=m['lit'] & mid & before & m['seen'], faint=m['faint'] & mid & after & m['seen'], sur=m['sur'] & mid & (X > tip - 1) & (X <= tip + 4) & m['seen'])
    wash = m['inside'] & ~m['lit'] & ~m['faint'] & ~m['sur'] & m['seen'] & (DT(~(m['lit'] | m['sur'])) <= 6)
    return z, dict(tip_x=tip, axis_y=axis, beam_rows=wpx, middle_rows=int(mid[:, 0].sum()), mid=mid, wash=wash, whole_lit=m['lit'] & m['seen'])


def measure(bare, m):
    z, g = zones(m); L = hp3.lab(bare)[..., 0]; r = dict(tip_x=g['tip_x'], axis_y=g['axis_y'], beam_rows=g['beam_rows'], middle_rows=g['middle_rows'])
    for k in ('lit', 'faint', 'sur'):
        n = int(z[k].sum()); r[f'{k}_px'] = n; r[f'{k}_L'] = round(float(L[z[k]].mean()), 2) if n else ''; r[f'{k}_L_sd'] = round(float(L[z[k]].std()), 2) if n else ''
    chain = [('lit', r['lit_L'])] + ([('surround', r['sur_L'])] if r['sur_px'] else []) + [('faint', r['faint_L'])]
    steps = [(abs(a[1] - b[1]), f'{a[0]} | {b[0]}') for a, b in zip(chain, chain[1:])]; r['step'], r['step_between'] = round(max(steps)[0], 2), max(steps)[1]
    r['steps_all'] = '; '.join(f'{n} {d:.2f}' for d, n in steps)
    r['lit_whole_L'] = round(float(L[g['whole_lit']].mean()), 2); r['wash_beside_L'] = round(float(L[g['wash']].mean()), 2); r['wash_beside_px'] = int(g['wash'].sum())
    r['lit_whole_less_wash'] = round(r['lit_whole_L'] - r['wash_beside_L'], 2)
    r['faint_less_wash'] = round(r['faint_L'] - r['wash_beside_L'], 2)
    # ---- half size
    Lh = hp3.lab(hp4.half(bare))[..., 0]; fr = lambda a: a.reshape(a.shape[0] // 2, 2, a.shape[1] // 2, 2).mean((1, 3))
    midh = fr(g['mid']) == 1; zl, zf = fr(z['lit']) == 1, fr(z['faint']) == 1; fs = fr(z['sur']); zs = (fs >= .5) & midh
    r['half_lit_px'], r['half_faint_px'], r['half_sur_px'] = int(zl.sum()), int(zf.sum()), int(zs.sum())
    r['half_lit_L'] = round(float(Lh[zl].mean()), 2); r['half_faint_L'] = round(float(Lh[zf].mean()), 2)
    r['half_sur_L'] = round(float(Lh[zs].mean()), 2) if zs.any() else ''; r['half_sur_share_of_px'] = round(float(fs[zs].mean()), 2) if zs.any() else ''
    ch = [('lit', r['half_lit_L'])] + ([('surround', r['half_sur_L'])] if zs.any() else []) + [('faint', r['half_faint_L'])]
    sh = [(abs(a[1] - b[1]), f'{a[0]} | {b[0]}') for a, b in zip(ch, ch[1:])]; r['half_step'], r['half_step_between'] = round(max(sh)[0], 2), max(sh)[1]
    r['half_steps_all'] = '; '.join(f'{n} {d:.2f}' for d, n in sh)
    return r


def prove(rig):
    """Flat grey floor: every zone is one colour, so each zone's L* must be that colour's and its spread 0, and the step
    must equal the difference read off single pixels by hand. Must-fail: the painter's masks slid 8 px along the track against the picture."""
    flat = np.full((CH, CW, 3), 119, np.uint8); res = {}; Lof = lambda rgb: float(hp3.lab(np.uint8(rgb)[None, None])[0, 0, 0])
    for way in WAYS:
        cell, bare, m = cell5(flat, rig, .35, .5, way, people=False); r = measure(bare, m); t, a = r['tip_x'], r['axis_y']
        hand_lit, hand_faint = Lof(bare[a, t - 5]), Lof(bare[a, t + 10]); o = dict(tip_x=t, axis_y=a, beam_rows=r['beam_rows'], middle_rows=r['middle_rows'], lit_L=r['lit_L'], faint_L=r['faint_L'], lit_L_sd=r['lit_L_sd'], faint_L_sd=r['faint_L_sd'], step=r['step'], step_between=r['step_between'])
        assert r['faint_L_sd'] == 0 and abs(r['faint_L'] - hand_faint) < .005 and r['faint_px'] == ZL * r['middle_rows'] - (2 * r['middle_rows'] if way == 'W1' else 0), (way, r)      # W1: the surround's 2 columns are not the faint stretch
        if way == 'W2':
            pure = m['core'] & zones(m)[0]['lit']; o['core_L_by_hand'] = round(hand_lit, 2); o['Lstar_of_FFF0F4'] = round(Lof(CORE), 2); o['lit_zone_px_not_core'] = int(r['lit_px'] - pure.sum())
            o['core_rows'] = int(m['core'][:, t - 30].sum()); o['core_ends_at_tip'] = bool(m['core'][a, t] and not m['core'][a, t + 1]); o['core_reaches_shooter_end'] = int(np.nonzero(m['core'][a])[0].min()) == int(np.nonzero(m['lit'][a])[0].min())
            assert abs(hand_lit - Lof(CORE)) < .005 and o['lit_zone_px_not_core'] <= 8 and abs(r['lit_L'] - hand_lit) < .5 and o['core_rows'] == r['middle_rows'] and o['core_ends_at_tip'] and o['core_reaches_shooter_end'], o
        else:
            assert r['lit_L_sd'] == 0 and abs(r['lit_L'] - hand_lit) < .005 and abs(hand_lit - Lof(boards.P_)) < .005 and r['lit_px'] >= ZL * r['middle_rows'] - 4, (way, r)
        if way == 'W1':
            D = np.uint8(boards.D_); run = [bool((bare[a, t + i] == D).all()) for i in range(0, 5)]; side = [bool((bare[a - r['beam_rows'] // 2 - i, t - 60] == D).all()) for i in range(0, 5)]
            o['dark_px_after_the_tip_on_the_middle_line'] = sum(run); o['dark_px_above_the_beam_60_px_before_the_tip'] = sum(side); o['surround_L'] = r['sur_L']; o['surround_L_sd'] = r['sur_L_sd']; o['Lstar_of_dark'] = round(Lof(boards.D_), 2)
            assert run == [False, True, True, False, False] and sum(side) == 2 and r['sur_L_sd'] == 0 and abs(r['sur_L'] - Lof(boards.D_)) < .005, o
            hand_step = max(hand_lit - Lof(boards.D_), hand_faint - Lof(boards.D_))
        else:
            assert r['sur_px'] == 0; hand_step = abs(hand_lit - hand_faint)
        o['step_by_hand'] = round(hand_step, 2); assert abs(r['step'] - hand_step) < (.5 if way == 'W2' else .011), o      # zone means are kept to 0.01
        bad = measure(bare, {k: (np.roll(v, 8, axis=1) if k in ('lit', 'faint', 'sur', 'core') else v) for k, v in m.items()})      # the painter's masks slid 8 px along the track against the picture
        o['must_fail_masks_slid_8_px__step'] = bad['step']; o['must_fail_lit_L_sd'] = bad['lit_L_sd']
        assert bad['lit_L_sd'] > 1 and abs(bad['step'] - r['step']) > 1, (way, bad)
        o['half_step'] = r['half_step']; o['half_steps_all'] = r['half_steps_all']; o['half_sur_share_of_px'] = r['half_sur_share_of_px']
        res[way] = o
    return res


def board(grid, name, title, sub, cols):
    STRIP, GAP = 24, 8; rows_ = (len(grid) + cols - 1) // cols
    im = Image.new('RGB', (12 + cols * (CW + GAP) + 4, 60 + rows_ * (CH + STRIP + GAP) + 6), BG); dr = ImageDraw.Draw(im)
    dr.text((12, 8), title, font=font(17, True), fill=INK); dr.text((12, 34), sub, font=font(13), fill=INK); where = {}
    for j, (cell, label) in enumerate(grid):
        xx = 12 + (j % cols) * (CW + GAP); yy = 60 + (j // cols) * (CH + STRIP + GAP)
        dr.text((xx + 2, yy + 3), label, font=font(15, True), fill=INK); im.paste(Image.fromarray(cell), (xx, yy + STRIP)); where[label] = [xx, yy + STRIP]
    assert im.size[0] % 2 == 0 and im.size[1] % 2 == 0 and all(x % 2 == 0 and y % 2 == 0 for x, y in where.values())
    im.save(HERE / name, optimize=True)
    return im, dict(file=name, size_px=list(im.size), cell_origins=where)


if __name__ == '__main__':
    cv.setNumThreads(2)
    F = hp3.floors(); rig = hp2.LC.rigs()['KN1-1']
    pt = boards3.prove_track_measure(rig); pv = prove(rig)
    print("PROOF OF BOARD C3'S TRACK MEASURE (run again)", json.dumps(pt)); print('PROOF OF THE STEP MEASURE (flat floor, by hand, must-fail)', json.dumps(pv, indent=1))
    crops = {n: mp.get_patch(F[n], CW, CH, *mp.POSITIONS[4]).copy() for n in LANDS}
    table = []; grid = []; quarters = []; chain = {}
    for n in LANDS:
        s = BD6[n]; Lc = round(hp3.mean_L(crops[n]), 2); Lf = hp3.lab(crops[n])[..., 0]; Lp99 = round(float(np.percentile(Lf, 99)), 2); Lmax = round(float(Lf.max()), 2)
        c4 = boards3.bolt_cell(crops[n], rig, s, .5)                       # Board C4's own cell builder at the same strength
        for way in WAYS:
            cell, bare, m = cell5(crops[n], rig, s, .5, way); r = measure(bare, m)
            if way == 'W0':
                chain[f'LA{n}'] = dict(px_differing_from_board_C4s_cell=hp5.differ(cell, c4[0]), lit_less_faint_whole_width_as_C4=c4[1]['lit_less_faint_dL'], faint_less_wash_as_C4=c4[1]['dL'])
                assert chain[f'LA{n}']['px_differing_from_board_C4s_cell'] == 0
            table.append(dict(land=f'LA{n}', way=way, faint_strength=s, floor_crop_mean_Lstar=Lc, floor_crop_Lstar_99th_percentile=Lp99, floor_crop_Lstar_max=Lmax, core_Lstar=round(float(hp3.lab(np.uint8(CORE)[None, None])[0, 0, 0]), 2) if way == 'W2' else '', **r)); grid.append((cell, f'LA{n}   {WAYWORD[way]}   faint {s:.2f}'))
            print('CELL', json.dumps(table[-1]))
        if n in (4, 5, 8):
            for way in ('W1', 'W2'):
                for q, word in ((.25, 'one quarter'), (.75, 'three quarters')):
                    cell, bare, m = cell5(crops[n], rig, s, q, way); r = measure(bare, m)
                    quarters.append((cell, f'LA{n}   {WAYWORD[way]}   tip at {word}', dict(land=f'LA{n}', way=way, tip_at=q, faint_strength=s, **r)))
    print('W0 CELLS AGAINST BOARD C4', json.dumps(chain))
    im, info = board(grid, 'boardC5_half_way.png', 'Board C5, the tip at half way: three ways of drawing the Bolt\'s lit stretch, six lands. 1:1. Grey cross: the shooter.',
                     'Columns: W0 as now; W1 a 2 px dark surround round the lit stretch; W2 a pale core (#FFF0F4), a third of the beam\'s width. Faint stretch at BD6\'s strength.', 3)
    a = np.asarray(im); h = hp4.half(a); Image.fromarray(h).save(HERE / 'boardC5_half_way_half_size.png', optimize=True)
    for (cell, label) in grid:                                              # the reduced board's cells are the reduced cells
        x, y = info['cell_origins'][label]; assert (h[y // 2:y // 2 + CH // 2, x // 2:x // 2 + CW // 2] == hp4.half(cell)).all()
    info = dict(half_way=info, half_size=dict(file='boardC5_half_way_half_size.png', size_px=[h.shape[1], h.shape[0]]))
    _, info['quarters'] = board([(c, l) for c, l, _ in quarters], 'boardC5_quarters.png', 'Board C5, the tip at one quarter and at three quarters: W1 and W2 on LA4, LA5 and LA8. 1:1.',
                                'Left: one quarter. Right: three quarters. Rows: land, then W1 and W2.', 2)
    print('TABLE (half way)   land way | lit mid L* | faint mid L* | surround L* | step (between) | lit whole less wash | step at half size (between)')
    for t in table:
        print(f"  {t['land']} {t['way']} | {t['lit_L']:6.2f} | {t['faint_L']:6.2f} | {t['sur_L'] if t['sur_L'] != '' else '   -  '} | {t['step']:6.2f} ({t['step_between']}) | {t['lit_whole_less_wash']:+6.2f} | {t['half_step']:6.2f} ({t['half_step_between']})")
    passes = {w: dict(step_at_least_12_on_lands=[t['land'] for t in table if t['way'] == w and t['step'] >= 12], smallest_step=min(t['step'] for t in table if t['way'] == w),
                      smallest_step_half_size=min(t['half_step'] for t in table if t['way'] == w)) for w in WAYS}
    print('STEP OF 12 L* OR MORE, BY WAY (the lead\'s pass line, counted)', json.dumps(passes))
    for c, l, r in quarters: print('QUARTER', json.dumps(r))
    with open(HERE / 'boardC5_table.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(table[0])); w.writeheader(); w.writerows(table)
    p = HERE / 'numbers.json'; num = json.load(open(p)) if p.exists() else {}
    num['boardC5'] = dict(proof_of_step_measure=pv, proof_of_track_measure=pt, w0_cells_against_board_C4=chain, table=table, quarters=[r for _, _, r in quarters], step_at_least_12=passes, boards=info, faint_strengths_BD6=BD6)
    json.dump(num, open(p, 'w'), indent=1, default=float)
    print('BOARDS', json.dumps(info))
