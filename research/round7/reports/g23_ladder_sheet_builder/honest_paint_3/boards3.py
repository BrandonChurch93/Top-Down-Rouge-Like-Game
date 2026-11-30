#!/usr/bin/env python3
"""Fourth order, parts 1 and 2: Board C3 (the Bolt track's faint stretch on pale and dark floors) and Brandon's picture mended.

  python3 honest_paint_3/boards3.py > honest_paint_3/boards3_run.log     (from the builder folder; writes only honest_paint_3/)

By code, no generator call, 96.4 px per L, 1:1. Imports, does not edit: honest_paint_2/hp2.py, boards.py, boardD.py.
Board C3 cell = Board C2's cell (660 x 300, the floor patch at the same place on each land, KN1-1 on the track's north
side at the farthest whole pixel at which the rule still hurts, a grey cross at the shooter's end), way 4:
  progress 0    the whole 0.22 L track at the faint strength (the first frame of the tell: nothing lit)
  progress 0.5  lit at full strength from the shooter to the tip at half way, the rest at the faint strength
The measure, per cell, on the pixels a viewer sees (pixels under the cross or the rider are left out):
  track  = the faint stretch;  beside = the wash within 6 px of the faint stretch on either side (not lit, not rim)
  dL*    = mean L* of track less mean L* of beside;  dE00 = CIEDE2000 between the two mean L*a*b* colours.
"""
import sys, json, csv, math
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).resolve().parent))
import hp3
from hp3 import hp2, boards, hp, mk, LP, PPL, HURT_R, DT, font, INK, BG, footprint, mp

HERE = hp3.HERE
CW, CH, M2 = 660, 300, 700


def bolt_cell(floor, rig, strength, progress, cw=CW, ch=CH, piv_xy=None, card_size=False, people=True):
    """One cell. Returns the cell, and what was measured."""
    big0 = cv.copyMakeBorder(floor, M2, M2, M2, M2, cv.BORDER_REFLECT); size = big0.shape[1::-1]
    px, py = piv_xy or (cw // 2, 112)
    piv = hp.rider_pivot((M2 + px, M2 + py), rig)
    t = boards.slide('bolt', size, piv, 'N', (0, 0), (1, 0)); M = hp2.matrix(t)
    card, tick, decor = hp.place('bolt', size, t); fp = footprint(card)
    sl = np.s_[M2:M2 + ch, M2:M2 + cw]; pc = (piv[0] - M2, piv[1] - M2)
    src = M @ np.array([hp2.O + boards.SRC[0], hp2.O, 1.0])
    if card_size:                                   # the fixture as it is, at the card's size (Board A2's "old" cell)
        img = hp.paint(big0, card, tick, decor); faint = lit = np.zeros_like(card)
    else:
        img = hp2.paint(big0, fp, None, None)
        core = fp & (DT(fp) > hp2.RIM)
        if progress == 0:
            faint = hp2.warp(hp2.beam_local('all'), size, M) & core; lit = np.zeros_like(faint)
        else:
            lit = hp2.warp(hp2.beam_local('lit'), size, M) & core; faint = hp2.warp(hp2.beam_local('rest'), size, M) & core
            hp2.pale_on(img, fp, lit, 1.0)
        hp2.pale_on(img, fp, faint, strength)
    bare = img.copy()
    if people:
        hp.cross(img, src); hp.put_rider(img, piv, rig)
    rec = dict(depth_vs_card_edge_px=round(LP.measure(card[sl], pc, 'N'), 3), depth_vs_painted_edge_px=round(LP.measure((card if card_size else fp)[sl], pc, 'N'), 3),
               shooter_x=round(float(src[0] - M2), 1), shooter_y=round(float(src[1] - M2), 1),
               paint_clipped_px=int((card if card_size else fp).sum() - (card if card_size else fp)[sl].sum()))
    if not card_size:
        seen = ~np.any(img != bare, axis=-1)
        rec.update(track_measure(bare[sl], faint[sl], lit[sl], core[sl], seen[sl]))
    return img[sl].copy(), rec, dict(card=card[sl], fp=(card if card_size else fp)[sl], pivot=pc)


def track_measure(cell, faint, lit, core, seen):
    track = faint & seen
    beside = core & ~faint & ~lit & seen & (DT(~faint) <= 6)
    lab = hp3.lab(cell); a, b = lab[track], lab[beside]; ma, mb = a.mean(0), b.mean(0)
    out = dict(track_px=int(track.sum()), beside_px=int(beside.sum()), track_L=round(float(ma[0]), 2), beside_L=round(float(mb[0]), 2),
               dL=round(float(ma[0] - mb[0]), 2), dE00=round(hp3.de2000(ma, mb), 2),
               track_L_sd=round(float(a[:, 0].std()), 2), beside_L_sd=round(float(b[:, 0].std()), 2))
    # not asked for, one number more: how far the lit stretch stands off the faint one (only where something is lit)
    ls = lit & seen
    if ls.any():
        ml = lab[ls].mean(0); out.update(lit_L=round(float(ml[0]), 2), lit_less_faint_dL=round(float(ml[0] - ma[0]), 2), lit_faint_dE00=round(hp3.de2000(ml, ma), 2))
    else:
        out.update(lit_L='', lit_less_faint_dL='', lit_faint_dE00='')
    return out


def prove_track_measure(rig):
    """On a flat grey floor the faint track and the wash beside it are each one colour, so the measure must read the L*
    difference of those two colours exactly and both spreads must be 0. Must-fail: the track's mask slid 8 px must not."""
    flat = np.full((CH, CW, 3), 119, np.uint8)
    cell, rec, x = bolt_cell(flat, rig, .35, 0, people=False)
    big0 = cv.copyMakeBorder(flat, M2, M2, M2, M2, cv.BORDER_REFLECT)
    cols = {tuple(c) for c in cell.reshape(-1, 3)}
    res = dict(flat_floor_colours_in_cell=len(cols), track_L=rec['track_L'], beside_L=rec['beside_L'], dL=rec['dL'], dE00=rec['dE00'],
               track_L_sd=rec['track_L_sd'], beside_L_sd=rec['beside_L_sd'])
    assert rec['track_L_sd'] == 0 and rec['beside_L_sd'] == 0 and rec['dL'] > 1
    # the two colours read off two single pixels by hand: the track's middle and a wash pixel 5 px above the track
    yy = int(np.nonzero(np.all(cell[:, CW // 2] == cell[:, CW // 2][np.argmax(hp3.lab(cell[:, CW // 2][None])[0][:, 0])], axis=-1))[0].mean())
    tr, ws = cell[yy, CW // 2], cell[yy - 11 - 5, CW // 2]
    res['hand_track_rgb'] = [int(v) for v in tr]; res['hand_wash_rgb'] = [int(v) for v in ws]
    res['hand_dL'] = round(float(hp3.lab(tr[None, None])[0, 0, 0] - hp3.lab(ws[None, None])[0, 0, 0]), 2)
    assert abs(res['hand_dL'] - rec['dL']) < .005, res
    # must-fail: slide the track's mask 8 px down; the "track" then holds wash pixels and the spread is no longer 0
    size = big0.shape[1::-1]; piv = hp.rider_pivot((M2 + CW // 2, M2 + 112), rig); t = boards.slide('bolt', size, piv, 'N', (0, 0), (1, 0))
    card, _, _ = hp.place('bolt', size, t); fp = footprint(card); core = fp & (DT(fp) > hp2.RIM); sl = np.s_[M2:M2 + CH, M2:M2 + CW]
    faint = hp2.warp(hp2.beam_local('all'), size, hp2.matrix(t)) & core
    bad = track_measure(cell, np.roll(faint, 8, 0)[sl], np.zeros_like(faint)[sl], core[sl], np.ones((CH, CW), bool))
    res['must_fail_8px_slide_reads_dL'] = bad['dL']; res['must_fail_track_L_sd'] = bad['track_L_sd']
    assert abs(bad['dL'] - rec['dL']) > 1 and bad['track_L_sd'] > 0
    # colour maths: known values
    res['Lstar_of_white'] = round(hp3.mean_L(np.full((1, 1, 3), 255, np.uint8)), 3); res['Lstar_of_black'] = round(hp3.mean_L(np.zeros((1, 1, 3), np.uint8)), 3)
    res['dE00_same_colour'] = hp3.de2000([50, 10, -10], [50, 10, -10]); res['dE00_L50_to_L51_grey'] = round(hp3.de2000([50, 0, 0], [51, 0, 0]), 4)
    assert res['Lstar_of_white'] == 100 and res['Lstar_of_black'] == 0 and res['dE00_same_colour'] == 0 and abs(res['dE00_L50_to_L51_grey'] - .9992) < 2e-4
    return res


def board_c3(F, rig):
    # the floor crop is Board C2's: 660 x 300 at the same place on every land
    crops = {n: mp.get_patch(F[n], CW, CH, *mp.POSITIONS[4]).copy() for n in F}
    Ls = {n: dict(cell_crop_mean_Lstar=round(hp3.mean_L(crops[n]), 2), whole_floor_mean_Lstar=round(hp3.mean_L(F[n]), 2)) for n in F}
    palest = max(Ls, key=lambda n: Ls[n]['cell_crop_mean_Lstar']); darkest = min(Ls, key=lambda n: Ls[n]['cell_crop_mean_Lstar'])
    lands = [1, palest, darkest]; table = []; files = []
    for n in lands:
        cells = []
        for strength in (.35, .50):
            for progress in (0, .5):
                cell, rec, x = bolt_cell(crops[n], rig, strength, progress)
                rec = dict(board='C3', floor=f'LA{n}', floor_crop_mean_Lstar=Ls[n]['cell_crop_mean_Lstar'], strength=strength, progress=progress, **rec)
                table.append(rec); cells.append((cell, rec))
        role = 'the floor already seen' if n == 1 else ('the palest floor' if n == palest else 'the darkest floor')
        im = Image.new('RGB', (12 + 2 * (CW + 8), 70 + 2 * (CH + 50)), BG); dr = ImageDraw.Draw(im)
        dr.text((12, 8), f"Board C3: the Bolt track's faint stretch on LA{n} ({role}, crop mean L* {Ls[n]['cell_crop_mean_Lstar']}). 1:1. Grey cross: the shooter.", font=font(17, True), fill=INK)
        dr.text((12, 34), 'Left: the first frame of the tell (nothing lit). Right: the tip at half way. Top row: faint stretch at 0.35. Bottom row: at 0.50.', font=font(13), fill=INK)
        for j, (cell, rec) in enumerate(cells):
            xx = 12 + (j % 2) * (CW + 8); yy = 60 + (j // 2) * (CH + 50)
            im.paste(Image.fromarray(cell), (xx, yy))
            dr.text((xx + 2, yy + CH + 4), f"LA{n}  strength {rec['strength']:.2f}  progress {rec['progress']}", font=font(13, True), fill=INK)
            dr.text((xx + 2, yy + CH + 22), f"faint track L* {rec['track_L']} less wash beside it L* {rec['beside_L']} = {rec['dL']:+.2f};  CIEDE2000 {rec['dE00']}", font=font(13), fill=INK)
        name = f'boardC3_LA{n}_{"seen" if n == 1 else "palest" if n == palest else "darkest"}.png'
        im.save(HERE / name, optimize=True); files.append(name)
    # LA1 at 0.35, progress 0.5 must be Board C2's cell 4, pixel for pixel
    c2 = np.asarray(Image.open(hp3.ROOT / 'honest_paint_2' / 'boardC2_bolt_four_ways.png').convert('RGB'))
    c2cell = c2[60 + CH + 50:60 + CH + 50 + CH, 12 + CW + 8:12 + CW + 8 + CW]
    mine = bolt_cell(crops[1], rig, .35, .5)[0]
    same = bool(np.array_equal(c2cell, mine)); assert same
    return table, dict(floors=Ls, palest=f'LA{palest}', darkest=f'LA{darkest}', files=files, LA1_035_half_equals_boardC2_cell_4=same)


def brandon2(F, rig):
    """Brandon's picture, mended (RULING-BOARDS-2 BD2): the bolt pair in wide cells (640 x 340) with C2 way 4 on the right;
    the added pair's words speak of the width. The cone and lane pairs are cut, pixel for pixel, from Board A2's PNG."""
    import boardD
    a2 = np.asarray(Image.open(hp3.ROOT / 'honest_paint_2' / 'boardA2_hit_edge.png').convert('RGB'))
    CWA, CHA = hp.CWA, hp.CHA
    cell = lambda i, j: a2[84 + i * (CHA + 40 + 26 + 8) + 24:84 + i * (CHA + 40 + 26 + 8) + 24 + CHA, 12 + j * (CWA + 8):12 + j * (CWA + 8) + CWA]
    pairs = [(cell(0, 0), cell(0, 1)), (cell(1, 0), cell(1, 1))]                 # cone N, lane N: old, grown
    BW = 640
    floor = mp.get_patch(F[8], BW, CHA, *mp.POSITIONS[4]).copy()                 # Board A2's bolt floor (LA8), the same place, 640 wide
    old, ro, _ = bolt_cell(floor, rig, None, None, cw=BW, ch=CHA, piv_xy=(BW // 2, hp.PIV['N'][1]), card_size=True)
    new, rn, _ = bolt_cell(floor, rig, .35, .5, cw=BW, ch=CHA, piv_xy=(BW // 2, hp.PIV['N'][1]))
    # the wide old cell must hold Board A2's old bolt cell in its middle 420 columns
    mid = (BW - CWA) // 2; same_old = bool(np.array_equal(old[:, mid:mid + CWA], cell(2, 0)))
    diff_new = int(np.any(new[:, mid:mid + CWA] != cell(2, 1), axis=-1).sum())   # differs only by way 4's faint stretch
    way = [boardD.scene('lane', 'across', G, 1, None, F, rig) for G in (1.25, 2.1)]
    Y0, Y1 = 50, 550; DW, DH = way[0][1].shape[1], Y1 - Y0
    oldjpg = np.asarray(Image.open(hp3.ROOT / 'honest_paint_2' / 'brandon_honest_paint.jpg').convert('RGB'))
    GAP, LEFT, TOP, CAP = 10, 14, 60, 54
    W = 2 * LEFT + 2 * DW + GAP; XA = (W - (2 * CWA + GAP)) // 2; assert 2 * BW + GAP == 2 * DW + GAP
    yline = TOP + CAP + 3 * (CHA + GAP) + 6; yd = yline + 44; H = yd + 18 + CAP + DH + 16
    im = Image.new('RGB', (W, H), BG); dr = ImageDraw.Draw(im)
    dr.text((XA, 14), 'Dusk Knight: where the rider is hurt', font=font(27, True), fill=INK)
    caps = (("Painted at the plan's size.", 'He is hurt standing here, clear of the mark.'), ('Painted at the honest size.', 'He is hurt standing here, on its edge.'))
    for j, (a, b) in enumerate(caps):
        xx = XA + j * (CWA + GAP)
        dr.text((xx, TOP), a, font=font(17, True), fill=INK); dr.text((xx, TOP + 23), b, font=font(17), fill=INK)
    for i in range(2):
        for j in range(2): im.paste(Image.fromarray(pairs[i][j]), (XA + j * (CWA + GAP), TOP + CAP + i * (CHA + GAP)))
    for j, c in enumerate((old, new)): im.paste(Image.fromarray(c), (LEFT + j * (BW + GAP), TOP + CAP + 2 * (CHA + GAP)))
    dr.text((LEFT, yline), 'Same attack, same reach, same rule. Only the paint on the floor changes.', font=font(18), fill=INK)
    dr.line([LEFT, yd, W - LEFT, yd], fill='#55585e', width=1)
    caps2 = (('Before: the tightest way out the plan allowed (1.25 L).', 'At this width none of 5 fresh readers saw a way through.'),
             ('Now: the tightest way out allowed (2.1 L).', 'At this width all 5 saw it.'))
    for j, (a, b) in enumerate(caps2):
        xx = LEFT + j * (DW + GAP)
        dr.text((xx, yd + 18), a, font=font(17, True), fill=INK); dr.text((xx, yd + 41), b, font=font(17), fill=INK)
        im.paste(Image.fromarray(way[j][1][Y0:Y1]), (xx, yd + 18 + CAP))
        assert dr.textlength(a, font=font(17, True)) <= DW and dr.textlength(b, font=font(17)) <= DW
    im.save(HERE / 'brandon_honest_paint.jpg', quality=93, subsampling=0)
    keep = ('kind', 'direction', 'G', 'floor', 'gap_px', 'gap_L', 'strip_px', 'strip_L', 'pivot_free_channel_px', 'paint_clipped_px')
    return dict(size_px=list(im.size), layout='cone and lane pairs centred; bolt pair and way-out pair full width; one centre gutter for all four pairs at x = %d' % (LEFT + BW),
                bolt_cell_px=[BW, CHA], bolt_old=ro, bolt_new={k: rn[k] for k in ('depth_vs_card_edge_px', 'depth_vs_painted_edge_px', 'shooter_x', 'shooter_y', 'paint_clipped_px')},
                bolt_old_middle_420_equals_boardA2_old_cell=same_old, bolt_new_middle_420_px_differing_from_boardA2_grown_cell=diff_new,
                cone_and_lane_cells='cut from honest_paint_2/boardA2_hit_edge.png, pixel for pixel',
                way_out_pair=[{k: r[0][k] for k in keep} for r in way], old_picture_px=list(oldjpg.shape[1::-1]))


if __name__ == '__main__':
    cv.setNumThreads(2)
    pm = hp2.prove_measure(); print('PROOF OF THE MEASURE', json.dumps(pm, indent=1))
    F = hp3.floors(); rig = hp2.LC.rigs()['KN1-1']
    pt = prove_track_measure(rig); print('PROOF OF THE TRACK MEASURE', json.dumps(pt, indent=1))
    tc, info = board_c3(F, rig); print('BOARD C3', json.dumps(info, indent=1))
    for r in tc: print(' ', json.dumps(r))
    with open(HERE / 'boardC3_track.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(tc[0])); w.writeheader(); w.writerows(tc)
    bs = brandon2(F, rig); print('BRANDON', json.dumps(bs, indent=1, default=float))
    json.dump(dict(proof_of_measure=pm, proof_of_track_measure=pt, boardC3=info, boardC3_cells=tc, brandon=bs), open(HERE / 'numbers.json', 'w'), indent=1, default=float)
