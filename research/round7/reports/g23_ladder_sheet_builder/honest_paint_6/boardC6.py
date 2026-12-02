#!/usr/bin/env python3
"""Seventh order, part B: Board C6. Ladders of the Bolt track's faint stretch, at the first frame and at half way (W1).

  nice python3 honest_paint_6/boardC6.py > honest_paint_6/boardC6_run.log     (from the builder folder; writes only honest_paint_6/)

By code, no generator call, 96.4 px per L. Imports, does not edit: honest_paint_5/boardC5.py (cell5, zones, measure, prove:
the W1 painter of Board C5), honest_paint_3/boards3.py (Board C3/C4's cell and track measure), hp4.half.
Cell = Board C4's cell (660 x 300, the floor at Board C2's place on each land, KN1-1, the grey cross at the shooter).
  first frame  nothing lit: the whole track at the ladder's strength. No surround (W1 puts one round the lit stretch only).
               Built here with boards3.bolt_cell's own steps so that the masks can be kept; proved equal to bolt_cell's cell.
  half way     boardC5.cell5(..., q = 0.5, 'W1'): lit from the shooter to the tip, 2 px dark surround, the rest at the strength.
Measures, on the cell before the rider and the cross are drawn, on pixels neither of them covers:
  first frame  faint less wash = mean L* of the track less mean L* of the wash within 6 px beside it (Board C3's measure);
               wash sd = the standard deviation of L* of that wash (the floor's own pattern under the wash);
  half way     lit less faint = mean L* of the whole lit stretch less mean L* of the whole faint stretch (surround not counted);
               contrast = WCAG contrast ratio, (Y1 + 0.05) / (Y2 + 0.05), of the mean relative luminance of the surround at
               the tip (middle third of the beam) against that of the faint stretch (middle third, the 40 columns after the tip);
  half size    the same on the cell reduced by an exact 2 x 2 average; a reduced pixel is of a zone if all four of its
               pixels are (the surround: if at least two of its four are, so it is a blend).
"""
import sys, json, csv, re
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'honest_paint_5'))
import boardC5 as c5
from boardC5 import hp5, hp4, hp3, hp2, boards, hp, mk, DT, font, INK, BG, mp, boards3, CW, CH, M2, footprint, BD6
LADDER = [(1, (.34, .42, .50)), (2, (.24, .36, .43, .50)), (3, (.30, .36, .43, .50)), (6, (.22, .36, .43, .50)), (7, (.28, .36, .43, .50)),
          (4, (.50, .65)), (5, (.50, .65)), (8, (.50, .65))]
COLS = 4
fr = lambda a: a.reshape(a.shape[0] // 2, 2, a.shape[1] // 2, 2).mean((1, 3))


def lum(rgb):
    """WCAG 2 relative luminance of sRGB pixels."""
    c = np.asarray(rgb, np.float64) / 255.0; lin = np.where(c <= .03928, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    return lin @ np.array([.2126, .7152, .0722])


def ratio(y1, y2):
    return round(float((max(y1, y2) + .05) / (min(y1, y2) + .05)), 2)


def y_of_L(L):
    return ((L + 16) / 116) ** 3 if L > 8 else L / 903.3


def first_cell(floor, rig, strength, people=True):
    """boards3.bolt_cell(floor, rig, strength, 0) step for step, keeping the masks."""
    big0 = cv.copyMakeBorder(floor, M2, M2, M2, M2, cv.BORDER_REFLECT); size = big0.shape[1::-1]
    piv = hp.rider_pivot((M2 + CW // 2, M2 + 112), rig)
    t = boards.slide('bolt', size, piv, 'N', (0, 0), (1, 0)); M = hp2.matrix(t)
    card, _, _ = hp.place('bolt', size, t); fp = footprint(card); sl = np.s_[M2:M2 + CH, M2:M2 + CW]
    src = M @ np.array([hp2.O + boards.SRC[0], hp2.O, 1.0])
    img = hp2.paint(big0, fp, None, None); inside = fp & (DT(fp) > hp2.RIM)
    faint = hp2.warp(hp2.beam_local('all'), size, M) & inside
    hp2.pale_on(img, fp, faint, strength); bare = img.copy()
    if people: hp.cross(img, src); hp.put_rider(img, piv, rig)
    seen = ~np.any(img != bare, axis=-1)
    beside = inside & ~faint & seen & (DT(~faint) <= 6)
    return img[sl].copy(), bare[sl].copy(), dict(track=(faint & seen)[sl], beside=beside[sl], faint=faint[sl])


def measure_first(bare, m):
    L = hp3.lab(bare)[..., 0]; a, b = L[m['track']], L[m['beside']]
    r = dict(track_px=int(m['track'].sum()), wash_px=int(m['beside'].sum()), track_L=round(float(a.mean()), 2), wash_L=round(float(b.mean()), 2),
             faint_less_wash=round(float(a.mean() - b.mean()), 2), wash_L_sd=round(float(b.std()), 2), track_L_sd=round(float(a.std()), 2))
    r['faint_less_wash_over_wash_sd'] = round(r['faint_less_wash'] / r['wash_L_sd'], 2) if r['wash_L_sd'] else ''
    Lh = hp3.lab(hp4.half(bare))[..., 0]; th, bh = fr(m['track']) == 1, fr(m['beside']) == 1
    r.update(half_track_px=int(th.sum()), half_wash_px=int(bh.sum()), half_faint_less_wash=round(float(Lh[th].mean() - Lh[bh].mean()), 2), half_wash_L_sd=round(float(Lh[bh].std()), 2))
    r['half_faint_less_wash_over_wash_sd'] = round(r['half_faint_less_wash'] / r['half_wash_L_sd'], 2) if r['half_wash_L_sd'] else ''
    return r


def measure_half_way(bare, m):
    r5 = c5.measure(bare, m); z, g = c5.zones(m); L = hp3.lab(bare)[..., 0]; Y = lum(bare)
    lit, faint = m['lit'] & m['seen'], m['faint'] & m['seen']
    r = dict(tip_x=r5['tip_x'], lit_whole_L=round(float(L[lit].mean()), 2), faint_whole_L=round(float(L[faint].mean()), 2), lit_px=int(lit.sum()), faint_px=int(faint.sum()))
    r['lit_less_faint_whole'] = round(r['lit_whole_L'] - r['faint_whole_L'], 2)
    r.update(surround_L=r5['sur_L'], faint_at_tip_L=r5['faint_L'], faint_at_tip_L_sd=r5['faint_L_sd'], surround_px=r5['sur_px'], faint_at_tip_px=r5['faint_px'],
             step_lit_surround=round(abs(r5['lit_L'] - r5['sur_L']), 2), step_surround_faint=round(abs(r5['sur_L'] - r5['faint_L']), 2),
             contrast_surround_faint=ratio(Y[z['sur']].mean(), Y[z['faint']].mean()), contrast_lit_surround=ratio(Y[z['lit']].mean(), Y[z['sur']].mean()),
             contrast_lit_faint=ratio(Y[z['lit']].mean(), Y[z['faint']].mean()),
             contrast_surround_faint_from_Lstar_means=ratio(y_of_L(r5['sur_L']), y_of_L(r5['faint_L'])))
    hb = hp4.half(bare); Lh = hp3.lab(hb)[..., 0]; Yh = lum(hb); midh = fr(g['mid']) == 1
    zl, zf = fr(z['lit']) == 1, fr(z['faint']) == 1; fs = fr(z['sur']); zs = (fs >= .5) & midh; lh, fh = fr(lit) == 1, fr(faint) == 1
    r.update(half_lit_less_faint_whole=round(float(Lh[lh].mean() - Lh[fh].mean()), 2), half_surround_L=round(float(Lh[zs].mean()), 2), half_surround_px=int(zs.sum()),
             half_surround_share_of_px=round(float(fs[zs].mean()), 2), half_step_lit_surround=round(float(abs(Lh[zl].mean() - Lh[zs].mean())), 2),
             half_step_surround_faint=round(float(abs(Lh[zs].mean() - Lh[zf].mean())), 2),
             half_contrast_surround_faint=ratio(Yh[zs].mean(), Yh[zf].mean()), half_contrast_lit_surround=ratio(Yh[zl].mean(), Yh[zs].mean()), half_contrast_lit_faint=ratio(Yh[zl].mean(), Yh[zf].mean()))
    return r


def prove(rig):
    """The contrast ratio on known colours; the first-frame measure and the contrast at the tip on a flat grey floor,
    against numbers read off single pixels by hand; must-fails."""
    res = {}; px = lambda h: np.uint8(mk.rgb(h))
    res['white_on_black'] = ratio(lum(np.uint8([255, 255, 255])), lum(np.uint8([0, 0, 0])))
    res['pale_on_dark_default_palette'] = ratio(lum(np.uint8(boards.P_)), lum(np.uint8(boards.D_)))
    res['must_fail_pale_on_dark_without_linearising'] = round(float(((np.uint8(boards.P_) / 255.0) @ np.array([.2126, .7152, .0722]) + .05) / ((np.uint8(boards.D_) / 255.0) @ np.array([.2126, .7152, .0722]) + .05)), 2)
    res['mid_grey_119_Y_from_Lstar_against_Y_direct'] = [round(y_of_L(float(hp3.lab(np.uint8([[[119, 119, 119]]]))[0, 0, 0])), 4), round(float(lum(np.uint8([119, 119, 119]))), 4)]
    assert res['white_on_black'] == 21.0 and abs(res['pale_on_dark_default_palette'] - 9.66) <= .011 and abs(res['must_fail_pale_on_dark_without_linearising'] - 9.66) > 1, res
    assert abs(res['mid_grey_119_Y_from_Lstar_against_Y_direct'][0] - res['mid_grey_119_Y_from_Lstar_against_Y_direct'][1]) < .002
    flat = np.full((CH, CW, 3), 119, np.uint8); Lof = lambda rgb: float(hp3.lab(np.uint8(rgb)[None, None])[0, 0, 0])
    # first frame
    cell, bare, m = first_cell(flat, rig, .35, people=False); r = measure_first(bare, m); ref = boards3.bolt_cell(flat, rig, .35, 0, people=False)
    ys, xs = np.nonzero(m['track']); ay = int(round((ys.min() + ys.max()) / 2)); ax = int((xs.min() + xs.max()) // 2)
    hand = Lof(bare[ay, ax]) - Lof(bare[ay - 20, ax]); assert m['track'][ay, ax] and m['beside'][ay - 14, ax] and not m['track'][ay - 14, ax]
    hand = Lof(bare[ay, ax]) - Lof(bare[ay - 14, ax])
    bad = measure_first(bare, dict(track=np.roll(m['track'], 8, axis=0), beside=np.roll(m['beside'], 8, axis=0)))
    res['first_frame_flat_floor'] = dict(faint_less_wash=r['faint_less_wash'], by_hand=round(hand, 2), wash_L_sd=r['wash_L_sd'], track_L_sd=r['track_L_sd'], half_faint_less_wash=r['half_faint_less_wash'], half_wash_L_sd=r['half_wash_L_sd'],
                                         px_differing_from_bolt_cell=hp5.differ(cell, ref[0]), bolt_cell_reads=ref[1]['dL'], must_fail_masks_slid_8_px_reads=bad['faint_less_wash'], must_fail_wash_L_sd=bad['wash_L_sd'])
    q = res['first_frame_flat_floor']
    assert abs(q['faint_less_wash'] - hand) < .011 and q['wash_L_sd'] == 0 and q['track_L_sd'] == 0 and q['px_differing_from_bolt_cell'] == 0 and q['bolt_cell_reads'] == q['faint_less_wash'], q
    assert abs(q['half_faint_less_wash'] - q['faint_less_wash']) < .2 and q['half_wash_L_sd'] == 0 and abs(q['must_fail_masks_slid_8_px_reads'] - q['faint_less_wash']) > 1 and q['must_fail_wash_L_sd'] > 1, q
    # half way, W1
    cell, bare, m = c5.cell5(flat, rig, .35, .5, 'W1', people=False); r = measure_half_way(bare, m); z, g = c5.zones(m); t, a = r['tip_x'], g['axis_y']
    D = np.uint8(boards.D_); assert (bare[a, t + 1] == D).all() and (bare[a, t + 2] == D).all()
    hs = ratio(lum(bare[a, t + 1]), lum(bare[a, t + 10])); hl = ratio(lum(bare[a, t - 5]), lum(bare[a, t + 1])); hlf = Lof(bare[a, t - 5]) - Lof(bare[a, t + 10])
    slid = measure_half_way(bare, {k: (np.roll(v, 8, axis=1) if k in ('lit', 'faint', 'sur', 'core') else v) for k, v in m.items()})
    res['half_way_flat_floor'] = dict(contrast_surround_faint=r['contrast_surround_faint'], by_hand=hs, contrast_lit_surround=r['contrast_lit_surround'], lit_surround_by_hand=hl,
                                      contrast_surround_faint_from_Lstar_means=r['contrast_surround_faint_from_Lstar_means'], lit_less_faint_whole=r['lit_less_faint_whole'], lit_less_faint_by_hand=round(hlf, 2),
                                      half_contrast_surround_faint=r['half_contrast_surround_faint'], half_surround_share_of_px=r['half_surround_share_of_px'],
                                      must_fail_masks_slid_8_px_contrast_surround_faint=slid['contrast_surround_faint'], must_fail_lit_less_faint=slid['lit_less_faint_whole'])
    q = res['half_way_flat_floor']
    assert q['contrast_surround_faint'] == q['by_hand'] and q['contrast_lit_surround'] == q['lit_surround_by_hand'] and abs(q['contrast_lit_surround'] - res['pale_on_dark_default_palette']) < .011, q
    assert abs(q['lit_less_faint_whole'] - q['lit_less_faint_by_hand']) < .011 and abs(q['must_fail_masks_slid_8_px_contrast_surround_faint'] - q['contrast_surround_faint']) > .5 and abs(q['must_fail_lit_less_faint'] - q['lit_less_faint_whole']) > .2, q
    return res


def board(cells, name, title, sub):
    """Rows: the lands in the ladder's order. Columns: the ladder. cells[(row, col)] = (cell, label)."""
    STRIP, GAP = 24, 8; rows_ = len(LADDER)
    im = Image.new('RGB', (12 + COLS * (CW + GAP) + 4, 60 + rows_ * (CH + STRIP + GAP) + 6), BG); dr = ImageDraw.Draw(im)
    dr.text((12, 8), title, font=font(17, True), fill=INK); dr.text((12, 34), sub, font=font(13), fill=INK); where = {}
    for (i, j), (cell, label) in cells.items():
        xx = 12 + j * (CW + GAP); yy = 60 + i * (CH + STRIP + GAP)
        dr.text((xx + 2, yy + 3), label, font=font(15, True), fill=INK); im.paste(Image.fromarray(cell), (xx, yy + STRIP)); where[label] = [xx, yy + STRIP]
    assert im.size[0] % 2 == 0 and im.size[1] % 2 == 0 and all(x % 2 == 0 and y % 2 == 0 for x, y in where.values())
    im.save(HERE / name, optimize=True)
    a = np.asarray(im); h = hp4.half(a); hn = name.replace('.png', '_half_size.png'); Image.fromarray(h).save(HERE / hn, optimize=True)
    for (i, j), (cell, label) in cells.items():                           # the reduced board's cells are the reduced cells
        x, y = where[label]; assert (h[y // 2:y // 2 + CH // 2, x // 2:x // 2 + CW // 2] == hp4.half(cell)).all()
    return dict(file=name, size_px=list(im.size), half_size_file=hn, half_size_px=[h.shape[1], h.shape[0]], cell_origins=where, strip_px=STRIP, rows=[f'LA{n}' for n, _ in LADDER])


if __name__ == '__main__':
    cv.setNumThreads(2)
    F = hp3.floors(); rig = hp2.LC.rigs()['KN1-1']
    pt = boards3.prove_track_measure(rig); p5 = c5.prove(rig); pv = prove(rig)
    print("PROOF OF BOARD C3'S TRACK MEASURE (run again)", json.dumps(pt)); print("PROOF OF BOARD C5'S STEP MEASURE, W1 (run again)", json.dumps(p5['W1']))
    print('PROOF OF THE CONTRAST RATIO AND OF THIS BOARD\'S MEASURES (known colours, flat floor, by hand, must-fails)', json.dumps(pv, indent=1))
    crops = {n: mp.get_patch(F[n], CW, CH, *mp.POSITIONS[4]).copy() for n, _ in LADDER}
    # the earlier boards' cells, to check these against the files
    b4 = json.load(open(HERE.parent / 'honest_paint_4' / 'numbers.json'))['boardC4']['boards']; b5 = json.load(open(HERE.parent / 'honest_paint_5' / 'numbers.json'))['boardC5']['boards']['half_way']
    old_first = {}; old_half = {}
    for k in ('first', 'raised'):
        a = np.asarray(Image.open(HERE.parent / 'honest_paint_4' / b4[k]['file']).convert('RGB'))
        for lab_, (x, y) in b4[k]['cell_origins'].items():
            if k == 'raised' and 'first frame' not in lab_: continue
            n = int(re.search(r'LA(\d)', lab_).group(1)); s = float(re.search(r'(?:stretch|to) (\d\.\d\d)', lab_).group(1)); old_first[(n, s)] = (a[y:y + CH, x:x + CW], b4[k]['file'])
    a = np.asarray(Image.open(HERE.parent / 'honest_paint_5' / b5['file']).convert('RGB'))
    for lab_, (x, y) in b5['cell_origins'].items():
        if 'W1' in lab_: n = int(re.search(r'LA(\d)', lab_).group(1)); s = float(re.search(r'faint (\d\.\d\d)', lab_).group(1)); old_half[(n, s)] = (a[y:y + CH, x:x + CW], b5['file'])
    table = []; first = {}; half = {}; chain = {}
    Lpale = round(float(hp3.lab(np.uint8(boards.P_)[None, None])[0, 0, 0]), 2)
    for i, (n, ladder) in enumerate(LADDER):
        Lc = round(hp3.mean_L(crops[n]), 2)
        for j, s in enumerate(ladder):
            c0, bare0, m0 = first_cell(crops[n], rig, s); r0 = measure_first(bare0, m0); ref = boards3.bolt_cell(crops[n], rig, s, 0)
            assert hp5.differ(c0, ref[0]) == 0 and ref[1]['dL'] == r0['faint_less_wash'] and ref[1]['beside_L_sd'] == r0['wash_L_sd'] and ref[1]['track_px'] == r0['track_px'], (n, s, ref[1], r0)
            c1, bare1, m1 = c5.cell5(crops[n], rig, s, .5, 'W1'); r1 = measure_half_way(bare1, m1)
            if (n, s) in old_first: chain[f'LA{n} {s:.2f} first frame'] = dict(file=old_first[(n, s)][1], px_differing=hp5.differ(c0, old_first[(n, s)][0]))
            if (n, s) in old_half: chain[f'LA{n} {s:.2f} half way'] = dict(file=old_half[(n, s)][1], px_differing=hp5.differ(c1, old_half[(n, s)][0]))
            note = 'BD6' if abs(s - BD6[n]) < 1e-9 else ''
            row = dict(land=f'LA{n}', strength=s, note=note, floor_crop_mean_Lstar=Lc)
            row.update({f'first_{k}': v for k, v in r0.items()}); row['first_lit_colour_L_less_unlit_track_L'] = round(Lpale - r0['track_L'], 2)
            row.update({f'half_way_{k}': v for k, v in r1.items()}); table.append(row); print('CELL', json.dumps(row))
            lab_ = f'LA{n}   faint {s:.2f}' + ('   (BD6)' if note else '')
            first[(i, j)] = (c0, lab_); half[(i, j)] = (c1, lab_)
    assert all(v['px_differing'] == 0 for v in chain.values()), chain
    # must-fail of the chain: a cell one step up the ladder must not equal the earlier board's cell
    mf = hp5.differ(first_cell(crops[1], rig, .42)[0], old_first[(1, .34)][0]); mf2 = hp5.differ(c5.cell5(crops[1], rig, .42, .5, 'W1')[0], old_half[(1, .34)][0]); assert mf > 300 and mf2 > 300
    print('CELLS AGAINST THE EARLIER BOARDS\' FILES', json.dumps(chain), '| must-fail, LA1 at 0.42 against the files\' 0.34 cells:', mf, mf2)
    info = dict(first_frame=board(first, 'boardC6_first_frame.png', 'Board C6, first frame of the tell (nothing lit): ladders of the Bolt track\'s faint stretch. Grey cross: the shooter.',
                                  'Rows: LA1, LA2, LA3, LA6, LA7, LA4, LA5, LA8. Columns: the ladder of strengths, lowest at the left. (BD6) marks the strength in force. Cells are 660 x 300 px at one to one; the file named half_size is this whole board reduced by 2 x 2 average.'),
                half_way=board(half, 'boardC6_half_way.png', 'Board C6, the tip at half way, W1 (2 px dark surround round the lit stretch): the same ladders.',
                               'Rows: LA1, LA2, LA3, LA6, LA7, LA4, LA5, LA8. Columns: the ladder of strengths, lowest at the left. (BD6) marks the strength in force. Cells are 660 x 300 px at one to one; the file named half_size is this whole board reduced by 2 x 2 average.'))
    print('TABLE  land strength | first frame: faint less wash (half size), wash sd (half size), ratio | lit colour less unlit track | half way: lit less faint whole (half size) | contrast surround : faint (half size) | step surround|faint (half size)')
    for t in table:
        print(f"  {t['land']} {t['strength']:.2f} {t['note']:3s} | {t['first_faint_less_wash']:+6.2f} ({t['first_half_faint_less_wash']:+6.2f}), sd {t['first_wash_L_sd']:5.2f} ({t['first_half_wash_L_sd']:5.2f}), {t['first_faint_less_wash_over_wash_sd']:5.2f} | {t['first_lit_colour_L_less_unlit_track_L']:6.2f} | "
              f"{t['half_way_lit_less_faint_whole']:6.2f} ({t['half_way_half_lit_less_faint_whole']:6.2f}) | {t['half_way_contrast_surround_faint']:5.2f} ({t['half_way_half_contrast_surround_faint']:5.2f}) | {t['half_way_step_surround_faint']:6.2f} ({t['half_way_half_step_surround_faint']:6.2f})")
    with open(HERE / 'boardC6_table.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(table[0])); w.writeheader(); w.writerows(table)
    json.dump(dict(boardC6=dict(ladders={f'LA{n}': list(l) for n, l in LADDER}, proof_of_track_measure=pt, proof_of_step_measure_W1=p5['W1'], proofs=pv, cells_against_earlier_boards=chain,
                                must_fail_chain_px=[mf, mf2], table=table, boards=info, faint_strengths_BD6=BD6, Lstar_of_pale=Lpale)), open(HERE / 'numbers.json', 'w'), indent=1, default=float)
    print('BOARDS', json.dumps(info))
