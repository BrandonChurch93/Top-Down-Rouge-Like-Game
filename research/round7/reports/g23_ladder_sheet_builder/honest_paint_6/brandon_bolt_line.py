#!/usr/bin/env python3
"""Eighth order, part A: Brandon's third picture, "the warning line of a shot" (RULING-BOARDS-6 BD7, RULING-BOARDS-7 BD9).

  bash <lead>/g2/slot.sh nice python3 honest_paint_6/brandon_bolt_line.py > honest_paint_6/brandon_bolt_line_run.log
  (from the builder folder; writes honest_paint_6/brandon_bolt_line.jpg, the key `brandon_bolt_line` of honest_paint_6/numbers.json
   and a lossless twin in /tmp for looking)

By code, no generator call. Imports, does not edit: honest_paint_6/boardC6.py (first_cell, lum, ratio), honest_paint_5/boardC5.py
(cell5: the painter of Boards C5 and C6), honest_paint_5/brandon_overlap.py (wrap and the page's sizes: page 1318 wide, cells 640 wide
at x 14 and 664, ground, ink, type 27 bold / 17 / 17 bold / 18 bold, the small cross hp.cross with arm 5).

The cells. `cell()` below is boardC5.cell5 / boardC6.first_cell step for step, with the shooter's cross and the rider on separate
switches. With both on it is proved 0 px from those painters and from the boards' own files. The page uses it with the cross off
and the rider on, because the boards' cross is a large one (arm 9, drawn before any reduction) and Brandon's pictures carry one small
cross (arm 5) drawn after any reduction, the same in every row. What leaving the board's cross out changes is measured and printed.
  left  = W1: the lit stretch with its 2 px dark surround (BD7);   right = W0: the same painter with the surround off.
  unlit stretch at BD9's strength: 0.65 on LA5 (snow), 0.50 on LA2 (dark ground). Tip at half way. First frame: nothing lit.
  phone size = the cell reduced by an exact 2 x 2 average (hp4.half); computer size = one to one, a 640 x 300 window of the 660 x 300 cell.
"""
import sys, json, csv, re
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE.parent / 'honest_paint_5'))
import boardC6 as c6
from boardC6 import c5, hp5, hp4, hp3, hp2, boards, hp, mk, DT, font, INK, BG, mp, boards3, CW, CH, M2, footprint, lum, ratio, y_of_L, fr
import brandon_overlap as bo
from brandon_overlap import wrap, BW, GAP, LEFT, PW, ARM
BD9 = {1: .50, 2: .50, 3: .50, 4: .50, 5: .65, 6: .50, 7: .50, 8: .50}       # RULING-BOARDS-7.md, BD9 point 1
SNOW, DARK = 5, 2
BOARD_ARM = 9                                                                  # hp.cross's own arm, the one cell5 draws

TITLE = 'Dusk Knight: the warning line of a shot'
UNDER = ("A regular enemy's shot gets no line. An elite's, a giant's, a boss's or a lord's shot gets this one.",          # ORDER-9: the lead's two lines, exactly
         'It shows the whole path at once. The bright part runs out from the shooter; when it reaches the far end, the shot flies.')
COLS = ('Chosen: the bright part has a thin dark edge.', 'Not chosen: no edge.')
ROWS = [dict(head='On snow, at phone size', kind='half', land=SNOW),
        dict(head='On snow, at computer size', kind='window', land=SNOW),
        dict(head='On dark ground, at phone size', kind='half', land=DARK),
        dict(head='The first moment, before any part is bright (phone size)', kind='first', labels=('Snow', 'Dark ground'))]
FOOT_HEAD = 'How it was chosen'
FOOT = ['On pale ground the bright part and the path behind it are nearly one colour. The thin dark edge shows where the bright part ends on every ground.',
        'Also tried and not chosen: a white core down the middle of the bright part. On pale ground it stood out less than the dark edge does,\nand it cannot work in the two colour-blind palettes, whose bright colours are nearly white already.',
        'How strongly the path shows before it is bright was set by eye, land by land, at phone size. It is a setting; the first build checks it on real floors.',
        'Small cross: where the shooter stands.']


def cell(floor, rig, strength, q, way, cross=True, rider=True):
    """boardC5.cell5 (q a number) or boardC6.first_cell (q None: nothing lit), step for step; the cross and the rider on switches.
    Returns the cell, the masks (cell frame) and the shooter's spot in the cell."""
    big0 = cv.copyMakeBorder(floor, M2, M2, M2, M2, cv.BORDER_REFLECT); size = big0.shape[1::-1]
    piv = hp.rider_pivot((M2 + CW // 2, M2 + 112), rig)
    t = boards.slide('bolt', size, piv, 'N', (0, 0), (1, 0)); M = hp2.matrix(t)
    card, _, _ = hp.place('bolt', size, t); fp = footprint(card); sl = np.s_[M2:M2 + CH, M2:M2 + CW]
    src = M @ np.array([hp2.O + boards.SRC[0], hp2.O, 1.0])
    img = hp2.paint(big0, fp, None, None); inside = fp & (DT(fp) > hp2.RIM)
    sur = np.zeros(fp.shape, bool)
    if q is None:
        lit = np.zeros(fp.shape, bool); faint = hp2.warp(hp2.beam_local('all'), size, M) & inside
        hp2.pale_on(img, fp, faint, strength)
    else:
        lit_l, rest_l = hp4.beam4(q); lit = hp2.warp(lit_l, size, M) & inside; faint = hp2.warp(rest_l, size, M) & inside
        hp2.pale_on(img, fp, faint, strength)
        if way == 'W1':
            sur = (cv.dilate(np.uint8(lit), c5.SUR) > 0) & ~lit & inside; mk.alpha_blend(img, boards.D_, sur)
        hp2.pale_on(img, fp, lit, 1.0)
    bare = img.copy()
    if cross: hp.cross(img, src)
    if rider: hp.put_rider(img, piv, rig)
    body = np.zeros(fp.shape, bool)
    if rider:
        b2 = bare.copy(); hp.put_rider(b2, piv, rig); body = np.any(b2 != bare, axis=-1)
    m = dict(lit=lit[sl], faint=(faint & ~sur)[sl], track=(lit | faint)[sl], sur=sur[sl], fp=fp[sl], inside=inside[sl], body=body[sl], fp_px_outside_cell=int(fp.sum() - fp[sl].sum()))
    return img[sl].copy(), m, (float(src[0]) - M2, float(src[1]) - M2)


def bb(m):
    ys, xs = np.nonzero(m); return [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]


def cells(F, rig):
    """Every cell of the page, with its proofs."""
    crop = {n: mp.get_patch(F[n], CW, CH, *mp.POSITIONS[4]).copy() for n in (SNOW, DARK)}
    b6 = json.load(open(HERE / 'numbers.json'))['boardC6']['boards']
    b5 = json.load(open(HERE.parent / 'honest_paint_5' / 'numbers.json'))['boardC5']['boards']['half_way']
    img6 = {k: np.asarray(Image.open(HERE / b6[k]['file']).convert('RGB')) for k in b6}
    img6h = {k: np.asarray(Image.open(HERE / b6[k]['half_size_file']).convert('RGB')) for k in b6}
    img5 = np.asarray(Image.open(HERE.parent / 'honest_paint_5' / b5['file']).convert('RGB'))

    def of6(k, n, s, half=False):
        x, y = next(v for lab_, v in b6[k]['cell_origins'].items() if lab_.startswith(f'LA{n}   faint {s:.2f}'))
        return img6h[k][y // 2:y // 2 + CH // 2, x // 2:x // 2 + CW // 2] if half else img6[k][y:y + CH, x:x + CW]

    def of5(n, way):
        x, y = next(v for lab_, v in b5['cell_origins'].items() if lab_.startswith(f'LA{n}   {way} '))
        return img5[y:y + CH, x:x + CW]

    P = {}; proof = {}
    for n in (SNOW, DARK):
        s = BD9[n]; name = {SNOW: 'snow', DARK: 'dark ground'}[n]
        for way, q in (('W1', .5), ('W0', .5), ('first', None)):
            w_ = 'W1' if way == 'first' else way
            full, m, src = cell(crop[n], rig, s, q, w_)                          # as the boards paint it: cross (arm 9) and rider
            page, m2, src2 = cell(crop[n], rig, s, q, w_, cross=False)           # as the page uses it: rider, no cross yet
            assert src == src2 and all((m[k] == m2[k]).all() for k in ('lit', 'faint', 'sur', 'fp', 'body'))
            ref = c6.first_cell(crop[n], rig, s)[0] if q is None else c5.cell5(crop[n], rig, s, q, way)[0]
            d = np.any(full != page, axis=-1); cx, cy = round(src[0]), round(src[1])
            box = np.zeros(d.shape, bool); box[cy - BOARD_ARM - 3:cy + BOARD_ARM + 4, cx - BOARD_ARM - 3:cx + BOARD_ARM + 4] = True
            hd = np.any(hp4.half(full) != hp4.half(page), axis=-1)
            r = dict(land=f'LA{n}', strength=s, painted='first frame, nothing lit' if q is None else f'{way}, tip at half way',
                     px_differing_from_the_painter_of_the_boards=hp5.differ(full, ref),
                     px_differing_from_board_C6_file=hp5.differ(full, of6('first_frame' if q is None else 'half_way', n, s)) if way != 'W0' else 'not on Board C6 (W0); see the W0 chain',
                     half_size_px_differing_from_board_C6_half_size_file=hp5.differ(hp4.half(full), of6('first_frame' if q is None else 'half_way', n, s, True)) if way != 'W0' else 'not on Board C6 (W0)',
                     board_cross_left_out=dict(px_differing=int(d.sum()), bbox=bb(d), all_inside_the_cross_box=bool(not (d & ~box).any()), px_on_the_rider=int((d & m['body']).sum()),
                                               half_size_px_differing=int(hd.sum()), half_size_bbox=bb(hd)),
                     shooter_spot_in_cell=[round(src[0], 2), round(src[1], 2)], band_px_outside_the_cell=m['fp_px_outside_cell'])
            assert r['px_differing_from_the_painter_of_the_boards'] == 0 and r['board_cross_left_out']['all_inside_the_cross_box'] and 100 < r['board_cross_left_out']['px_differing'] <= (2 * BOARD_ARM + 7) ** 2, r
            assert way == 'W0' or (r['px_differing_from_board_C6_file'] == 0 and r['half_size_px_differing_from_board_C6_half_size_file'] == 0), r
            proof[f'{name}, {way}'] = r; P[(n, way)] = dict(full=page, half=hp4.half(page), m=m, src=src, board=full)
    # W0 chain: the same painter, surround off, at the strength Board C5 was painted with, equals Board C5's W0 cell in its file
    chain = {}
    for n in (SNOW, DARK):
        a = cell(crop[n], rig, c5.BD6[n], .5, 'W0')[0]; chain[f'LA{n} W0 at {c5.BD6[n]:.2f} against boardC5_half_way.png'] = hp5.differ(a, of5(n, 'W0'))
        chain[f'LA{n} W1 at {c5.BD6[n]:.2f} against boardC5_half_way.png'] = hp5.differ(cell(crop[n], rig, c5.BD6[n], .5, 'W1')[0], of5(n, 'W1'))
    assert all(v == 0 for v in chain.values()), chain
    mf = dict(snow_W0_against_board_C6_W1_cell=hp5.differ(P[(SNOW, 'W0')]['board'], of6('half_way', SNOW, BD9[SNOW])),
              snow_W1_at_065_against_board_C6_cell_at_050=hp5.differ(P[(SNOW, 'W1')]['board'], of6('half_way', SNOW, .50)),
              dark_first_frame_against_board_C6_cell_at_043=hp5.differ(P[(DARK, 'first')]['board'], of6('first_frame', DARK, .43)),
              snow_W0_at_065_against_board_C5_W0_cell_at_050=hp5.differ(P[(SNOW, 'W0')]['board'], of5(SNOW, 'W0')))
    assert all(v > 300 for v in mf.values()), mf
    # left and right of a row: W1 and W0 differ only in the surround's own pixels
    pair = {}
    for n in (SNOW, DARK):
        a, b = P[(n, 'W1')], P[(n, 'W0')]; d = np.any(a['full'] != b['full'], axis=-1); sur = a['m']['sur']; band = a['m']['inside']
        hd = np.any(a['half'] != b['half'], axis=-1); surh = fr(sur) > 0
        f = np.any(a['full'] != P[(n, 'first')]['full'], axis=-1)
        pair[f'LA{n}'] = dict(px_differing=int(d.sum()), surround_px=int(sur.sum()), px_differing_outside_the_surround=int((d & ~sur).sum()), surround_px_not_differing=int((sur & ~d).sum()),
                              surround_px_on_the_track=int((sur & a['m']['track']).sum()), surround_px_on_the_wash_beside_the_track=int((sur & ~a['m']['track'] & band).sum()),
                              surround_px_outside_the_band=int((sur & ~band).sum()), surround_px_under_the_rider=int((sur & a['m']['body']).sum()),
                              half_size_px_differing=int(hd.sum()), half_size_px_differing_that_hold_no_surround_px=int((hd & ~surh).sum()),
                              must_fail_W1_against_first_frame_px_differing_outside_the_surround=int((f & ~sur).sum()))
        q = pair[f'LA{n}']
        assert q['px_differing_outside_the_surround'] == 0 and q['half_size_px_differing_that_hold_no_surround_px'] == 0 and q['surround_px_outside_the_band'] == 0 and q['px_differing'] > 300, q
        assert q['must_fail_W1_against_first_frame_px_differing_outside_the_surround'] > 300, q
    # row 2's window: 640 of the cell's 660 columns, the same in both cells
    a = P[(SNOW, 'W1')]; m = a['m']; fb = bb(m['fp']); x0 = (fb[0] + fb[2] + 1 - BW) // 2; x0 = max(0, min(CW - BW, x0)); cut = np.ones(CW, bool); cut[x0:x0 + BW] = False
    tip = int(np.nonzero(m['lit'].any(0))[0].max()); far = int(np.nonzero(m['track'].any(0))[0].max()); rb = bb(m['body'])
    win = dict(x0=x0, w=BW, h=CH, cut_columns_left=[0, x0 - 1], cut_columns_right=[x0 + BW, CW - 1], band_bbox_in_cell=fb, band_px_cut=int(m['fp'][:, cut].sum()), track_px_cut=int(m['track'][:, cut].sum()),
               rider_bbox_in_cell=rb, rider_px_cut=int(m['body'][:, cut].sum()), tip_x_in_cell=tip, track_far_end_x_in_cell=far, shooter_spot_in_cell=[round(a['src'][0], 2), round(a['src'][1], 2)],
               tip_x_in_window=tip - x0, track_far_end_x_in_window=far - x0, floor_columns_left_of_the_band_in_window=fb[0] - x0, floor_columns_right_of_the_band_in_window=x0 + BW - 1 - fb[2],
               px_differing_W1_against_W0_in_cut_columns=int(np.any(a['full'][:, cut] != P[(SNOW, 'W0')]['full'][:, cut], axis=-1).sum()))
    assert win['band_px_cut'] == 0 and win['rider_px_cut'] == 0 and x0 + ARM + 3 <= round(a['src'][0]) < x0 + BW - ARM - 3 and x0 < tip < far < x0 + BW, win
    return P, proof, chain, mf, pair, win


def check_foot(F, rig):
    """The foot's second line says the white core stood out less on pale ground than the dark edge does, and that white is close
    to the other two palettes' bright colours. The lead's numbers (RULING-BOARDS-6.md, BD7): W2's core against the faint stretch 2.05 to
    2.30 to 1 on the three pale lands, W1's surround against it 7.39 to 8.28 to 1 (ratios of the zones' mean L*); white over the other
    two palettes' bright colours 1.34 to 1. Recomputed here from Board C5's table and from the colours."""
    t = list(csv.DictReader(open(HERE.parent / 'honest_paint_5' / 'boardC5_table.csv'))); res = {}; lead = {4: (2.05, 8.28), 5: (2.28, 7.46), 8: (2.30, 7.39)}
    for n in (4, 5, 8, 1, 2, 6):
        r = {x['way']: x for x in t if x['land'] == f'LA{n}'}
        core = ratio(y_of_L(float(r['W2']['lit_L'])), y_of_L(float(r['W2']['faint_L']))); sur = ratio(y_of_L(float(r['W1']['sur_L'])), y_of_L(float(r['W1']['faint_L'])))
        res[f'LA{n}'] = dict(faint_strength=float(r['W2']['faint_strength']), W2_core_L=float(r['W2']['lit_L']), W2_faint_L=float(r['W2']['faint_L']), W1_surround_L=float(r['W1']['sur_L']), W1_faint_L=float(r['W1']['faint_L']),
                             W2_core_against_faint=core, W2_core_itself_against_faint=ratio(y_of_L(float(r['W2']['core_Lstar'])), y_of_L(float(r['W2']['faint_L']))), W2_core_itself_L=float(r['W2']['core_Lstar']), W1_surround_against_faint=sur, the_leads=list(lead[n]) if n in lead else None,
                             differs_from_the_leads_by=[round(core - lead[n][0], 2), round(sur - lead[n][1], 2)] if n in lead else None, core_stood_out_less=bool(core < sur))
    pale = [res[f'LA{n}'] for n in (4, 5, 8)]
    out = dict(from_board_C5_table=res, pale_lands_W2_core_against_faint=[min(p['W2_core_against_faint'] for p in pale), max(p['W2_core_against_faint'] for p in pale)],
               pale_lands_W1_surround_against_faint=[min(p['W1_surround_against_faint'] for p in pale), max(p['W1_surround_against_faint'] for p in pale)],
               pale_lands_W2_core_itself_against_faint=[min(p['W2_core_itself_against_faint'] for p in pale), max(p['W2_core_itself_against_faint'] for p in pale)],
               largest_difference_from_the_leads=max(abs(v) for p in pale for v in p['differs_from_the_leads_by']), the_leads_ranges=dict(W2=[2.05, 2.30], W1=[7.39, 8.28]))
    # the same two ratios at BD9's strength on snow (0.65, the strength the page shows), painted now
    crop = mp.get_patch(F[SNOW], CW, CH, *mp.POSITIONS[4]).copy(); now = {}
    for way in ('W1', 'W2'):
        _, bare, m = c5.cell5(crop, rig, BD9[SNOW], .5, way, people=False); r = c5.measure(bare, m); now[way] = r
    out['snow_at_0.65'] = dict(W2_core_against_faint=ratio(y_of_L(now['W2']['lit_L']), y_of_L(now['W2']['faint_L'])), W1_surround_against_faint=ratio(y_of_L(now['W1']['sur_L']), y_of_L(now['W1']['faint_L'])))
    W = np.uint8([255, 255, 255]); cols = {'default #FF9EB5': '#FF9EB5', 'red_green #A6E9FF': '#A6E9FF', 'blue_yellow #FFD6C2': '#FFD6C2'}
    out['white_over_bright_colour'] = {k: ratio(lum(W), lum(np.uint8(mk.rgb(v)))) for k, v in cols.items()}
    out['white_core_FFF0F4_over_bright_colour'] = {k: ratio(lum(np.uint8(mk.rgb('#FFF0F4'))), lum(np.uint8(mk.rgb(v)))) for k, v in cols.items()}
    out['default_bright_is_the_paint_s'] = bool(tuple(int(v) for v in boards.P_) == tuple(int(v) for v in mk.rgb('#FF9EB5')))
    out['must_fail_white_over_black'] = ratio(lum(W), lum(np.uint8([0, 0, 0])))
    out['agrees_with_the_lead'] = dict(W2_range=out['pale_lands_W2_core_against_faint'] == [2.05, 2.30], W1_range=out['pale_lands_W1_surround_against_faint'] == [7.39, 8.28],
                                       white_1_34=bool(out['white_over_bright_colour']['red_green #A6E9FF'] == 1.34 and out['white_over_bright_colour']['blue_yellow #FFD6C2'] == 1.34))
    out['the_line_is_true'] = bool(all(p['core_stood_out_less'] for p in pale) and out['snow_at_0.65']['W2_core_against_faint'] < out['snow_at_0.65']['W1_surround_against_faint']
                                   and max(out['white_over_bright_colour']['red_green #A6E9FF'], out['white_over_bright_colour']['blue_yellow #FFD6C2']) < 1.5)
    assert out['must_fail_white_over_black'] == 21.0 and out['default_bright_is_the_paint_s']
    return out


def build(P, win):
    items = []; pics = []; rules = []; y = 14                         # items: (text, font, x, y, room); pics: (name, array, x, y, cross xy, key)

    def put(text, f, x, room, pitch):
        nonlocal y
        for ln in wrap(text, f, room): items.append((ln, f, x, y, room)); y += pitch

    put(TITLE, font(27, True), LEFT, PW - 2 * LEFT, 38)
    for t in UNDER:
        assert len(wrap(t, font(17), PW - 2 * LEFT)) == 1, t
        put(t, font(17), LEFT, PW - 2 * LEFT, 23)
    y += 13
    yc = y
    for j, t in enumerate(COLS):
        y = yc; put(t, font(17, True), LEFT + j * (BW + GAP), BW, 23)
    y += 10; rows = []
    hx = lambda s: ((s[0] - .5) / 2, (s[1] - .5) / 2)
    for i, R in enumerate(ROWS):
        if i: rules.append(y); y += 16
        y0 = y; put(R['head'], font(18, True), LEFT, PW - 2 * LEFT, 25); y += 7; ytop = y
        if R['kind'] == 'first': keys = [(SNOW, 'first'), (DARK, 'first')]
        else: keys = [(R['land'], 'W1'), (R['land'], 'W0')]
        for j, k in enumerate(keys):
            if R['kind'] == 'window': a = P[k]['full'][:, win['x0']:win['x0'] + BW]; cr = (P[k]['src'][0] - win['x0'], P[k]['src'][1])
            else: a = P[k]['half']; cr = hx(P[k]['src'])
            x = LEFT + j * (BW + GAP) + (BW - a.shape[1]) // 2
            pics.append((f'row {i + 1} {"left" if j == 0 else "right"}', np.ascontiguousarray(a), x, y, cr, (k, R['kind'])))
        y += a.shape[0] + 9; ylab = None
        if R.get('labels'):
            ylab = y
            for j, t in enumerate(R['labels']):
                f = font(17); w_ = round(f.getlength(t)); items.append((t, f, LEFT + j * (BW + GAP) + (BW - w_) // 2, y, w_ + 4))
            y += 23
        y += 12
        rows.append(dict(row=i + 1, heading=R['head'], y_range=[y0, y - 1], heading_y=y0, pictures_y=[ytop, ytop + a.shape[0] - 1], labels_y=[ylab, ylab + 22] if ylab else None,
                         picture_px=list(a.shape[1::-1]), pictures_x=[[p[2], p[2] + a.shape[1] - 1] for p in pics[-2:]]))
    rules.append(y); y += 16; yf = y
    put(FOOT_HEAD, font(18, True), LEFT, PW - 2 * LEFT, 27)
    for t in FOOT:                                                          # '\n' in a foot line: a break set here, at a clause, where the plain wrap would break inside one
        for part in t.split('\n'): put(part, font(17), LEFT, PW - 2 * LEFT, 24)
    PH = y + 10
    im = Image.new('RGB', (PW, PH), BG); dr = ImageDraw.Draw(im)
    for yy in rules: dr.line([LEFT, yy, PW - LEFT, yy], fill='#55585e', width=1)
    fit = []; boxes = []
    for text, f, x, yy, room in items:
        dr.text((x, yy), text, font=f, fill=INK); b = dr.textbbox((x, yy), text, font=f)
        fit.append(dict(text=text, x=x, y=yy, drawn_width_px=b[2] - b[0], room_px=room, spare_px=x + room - b[2], rows=[b[1], b[3] - 1], spare_to_page_edge_px=PW - b[2])); boxes.append(b)
        assert b[0] >= x - 2 and b[2] <= x + room and b[2] <= PW - LEFT + 2 and b[3] <= PH, text
    rects = [(x, yy, x + a.shape[1], yy + a.shape[0]) for _, a, x, yy, _, _ in pics]
    hit = lambda p, q: p[0] < q[2] and q[0] < p[2] and p[1] < q[3] and q[1] < p[3]
    under = [(fit[i]['text'], pics[k][0]) for i, b in enumerate(boxes) for k, r in enumerate(rects) if hit(b, r)]
    clash = [(fit[i]['text'], fit[k]['text']) for i in range(len(boxes)) for k in range(i) if hit(boxes[i], boxes[k])]
    on_rule = [(fit[i]['text'], yy) for i, b in enumerate(boxes) for yy in rules if b[1] <= yy < b[3]]
    assert not under and not clash and not on_rule, (under, clash, on_rule)
    for _, a, x, yy, _, _ in pics: im.paste(Image.fromarray(a), (x, yy))
    # proof on the finished page, before the crosses: each picture's place holds its cell
    page0 = np.asarray(im).copy(); placed = {}
    for name, a, x, yy, _, (k, kind) in pics:
        ref = P[k]['full'][:, win['x0']:win['x0'] + BW] if kind == 'window' else hp4.half(P[k]['full'])
        ok = (k[0], 'W0' if k[1] == 'W1' else 'W1'); other = P[ok]['full'][:, win['x0']:win['x0'] + BW] if kind == 'window' else hp4.half(P[ok]['full'])
        got = page0[yy:yy + a.shape[0], x:x + a.shape[1]]
        placed[name] = dict(land=f'LA{k[0]}', strength=BD9[k[0]], painted=k[1], size='one to one, window' if kind == 'window' else 'half size, whole cell', px=list(a.shape[1::-1]), at=[x, yy],
                            px_differing_from_its_cell=hp5.differ(got, ref), must_fail_px_differing_from_another_cell=hp5.differ(got, other))
        assert placed[name]['px_differing_from_its_cell'] == 0 and placed[name]['must_fail_px_differing_from_another_cell'] > 100, placed[name]
    # the small crosses, after any reduction: the same arm in every row
    crosses = []
    for name, a, x, yy, cr, (k, kind) in pics:
        arr = np.asarray(im.crop((x, yy, x + a.shape[1], yy + a.shape[0]))).copy()
        m = P[k]['m']; body = m['body'][:, win['x0']:win['x0'] + BW] if kind == 'window' else fr(m['body']) > 0
        old = np.any(P[k]['board'] != P[k]['full'], axis=-1); old = old[:, win['x0']:win['x0'] + BW] if kind == 'window' else np.any(hp4.half(P[k]['board']) != hp4.half(P[k]['full']), axis=-1)
        before = arr.copy(); hp.cross(arr, cr, arm=ARM); ch = np.any(arr != before, axis=-1); ys, xs = np.nonzero(ch)
        crosses.append(dict(picture=name, at_in_picture=[round(cr[0]), round(cr[1])], at_on_page=[x + round(cr[0]), yy + round(cr[1])], span_px=[int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)],
                            px_changed=int(ch.sum()), px_on_the_rider=int((ch & body).sum()), board_cross_px_here=int(old.sum()), board_cross_px_the_small_cross_would_not_cover=int((old & ~ch).sum())))
        im.paste(Image.fromarray(arr), (x, yy))
    assert {tuple(c['span_px']) for c in crosses} == {(2 * ARM + 3, 2 * ARM + 3)} and all(c['px_on_the_rider'] == 0 for c in crosses), crosses
    final = np.asarray(im); outside = np.ones(final.shape[:2], bool)
    for r in rects: outside[r[1]:r[3], r[0]:r[2]] = False
    assert not np.any(final[outside] != page0[outside])
    im.save(HERE / 'brandon_bolt_line.jpg', quality=93, subsampling=0); im.save('/tmp/brandon_bolt_line_lossless.png')
    back = np.asarray(Image.open(HERE / 'brandon_bolt_line.jpg').convert('RGB')).astype(int)
    words = [TITLE, *UNDER, *COLS, *[R['head'] for R in ROWS], *[t for R in ROWS for t in R.get('labels', ())], FOOT_HEAD, *[t.replace('\n', ' ') for t in FOOT]]
    banned = [w for w in words if re.search(r'\b(W[0-2]|LA\d|BD\d|Board|board|bolt_|ghost|surround|way [0-9A-Z]|faint|strength 0)\b|_', w)]; assert not banned, banned
    return dict(file='brandon_bolt_line.jpg', size_px=[PW, PH], megapixels=round(PW * PH / 1e6, 3), cells_x=[LEFT, LEFT + BW + GAP], cell_width=BW,
                jpeg_quality=93, jpeg_largest_channel_error=int(np.abs(back - final.astype(int)).max()), jpeg_mean_channel_error=round(float(np.abs(back - final.astype(int)).mean()), 3),
                head_y_range=[0, rows[0]['y_range'][0] - 1], rows=rows, rules_y=rules, foot_y_range=[yf, PH - 1], pictures=placed, crosses=crosses, cross_arm=ARM,
                text_lines=fit, text_line_count=len(fit), least_spare_px=min(f['spare_px'] for f in fit if f['room_px'] > 300), lines_under_a_picture=under, lines_on_each_other=clash, lines_on_a_rule=on_rule, words=words)


if __name__ == '__main__':
    cv.setNumThreads(2)
    F = hp3.floors(); rig = hp2.LC.rigs()['KN1-1']
    foot = check_foot(F, rig); print('THE FOOT LINE\'S TWO RATIOS AGAINST BOARD C5\'S TABLE', json.dumps(foot, indent=1))
    P, proof, chain, mf, pair, win = cells(F, rig)
    print('CELLS AGAINST THE BOARDS', json.dumps(proof, indent=1)); print('W0 AND W1 CHAIN TO BOARD C5\'S FILE', json.dumps(chain), '| must-fails:', json.dumps(mf))
    print('LEFT AGAINST RIGHT (W1 against W0)', json.dumps(pair, indent=1)); print('ROW 2 WINDOW', json.dumps(win, indent=1))
    info = build(P, win); print('PAGE', json.dumps(info, indent=1, default=float))
    p = HERE / 'numbers.json'; num = json.load(open(p))
    num['brandon_bolt_line'] = dict(strengths_BD9=BD9, foot_line_check=foot, cells_against_the_boards=proof, chain_to_board_C5=chain, must_fail_px=mf, left_against_right=pair, row_2_window=win, page=info)
    json.dump(num, open(p, 'w'), indent=1, default=float)
