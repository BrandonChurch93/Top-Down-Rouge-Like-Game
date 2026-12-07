"""LAND 2, THE RIM OF TREES AND ROOTS, THE NINTH WORKING SHEET: TAKE 8'S LEAVES WITH THEIR REACH HELD TO TODAY'S AND
LAPPED OVER THE WALL; AND ONE NEW TAKE OF THE RIGHT SIDE, NOT CUT (the lead's three YES of Dec 6, 2026, 4:48 PM MT
on the eighth sheet's picks: "(1) none of the three is cut as it is; (2) take 8 with its reach held to todays and
lapped a few pixels over the wall, on a ninth sheet first, after the hand-in; (3) the second figure dropped, one new
take of the right side, a sheet first").

  RIM_SHOWN_OUT=out/work/floors/rim-shown npx vitest run tests/world/floors/rim-shown.test.ts
  python3 assets-src/walls-la2/proof_ninth.py

One page into assets-src/walls-la2/proof/, JPEG, with ninth-sheet.json beside it. NOTHING IS CUT INTO A PIECE: no
file of make.py moves, nothing is in a pack or in the game; the rim rides nothing.
 - TAKE 8 HELD AND LAPPED (held_foot): the take's two strips read as the eighth sheet reads them (THE LINE: a
   strip's last column solid from end to end). Each strip is PARTED INTO ITS LEAVES (leaves_of: every px goes to
   the lit spot it lies nearest by the way that crosses the least dark), and a leaf is kept whole or dropped
   whole, so that every edge is a leaf's own. ON THE GROUND'S SIDE the take's own outline, row by row, is kept
   where it is shallow and its tongues are cut back to today's deepest foot less half a leaf; a leaf is kept if
   its middle lies inside that outline and no px of it lies past today's reach. ON THE WALL'S SIDE a leaf may go as far as LAP px of the take past the
   line: one that lies whole within the lap is kept whole, one that goes on past it fades from whole at the line
   to nothing at the lap's end. The foot so made is laid at the eighth sheet's size and lightness, OVER the run
   (the eighth laid it under), so that the wall's picture no longer ends on one straight upright line. The line of
   the rules does not move.
 - TAKE 10 (original/rim_side_right_t2.png, the right side anew): laid NOT CUT at the right wall as the fifth sheet
   laid take 5 (its soft px left out, its two strips read by make.py's cut into a scratch folder), beside the right
   wall as cut now.
PROVED before the page is written, on the DRAWN stills: every two stills set side by side differ px for px; with
the held and lapped foot nothing differs from the wall with today's foot farther past the line than the lap, and
px within the lap do differ; its reach as drawn, row by row, is no farther than today's (within HOLD_NEAR px).
Written, not asserted: the longest straight stretch of each foot's outline; the right side's lightness and spread.
"""
import importlib.util, json, os, shutil, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True


def by_file(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


p8 = by_file('rim_eighth', 'proof_eighth.py')
p7 = p8.p7; p6 = p7.p6
p5, p3, mk, p1, p25, p35 = p6.p5, p6.p3, p6.mk, p6.p1, p6.p25, p6.p35
OUT, MODEL, LUM = p6.OUT, p6.MODEL, p6.LUM
MAIN = 'd76bc4f5fa369c3bba11f42389b0def180772ee1'       # the landing of round T53: the bodies are as it holds them
FAULT = os.path.join(HERE, 'ninth-sheet-faults.txt')
SCRATCH = os.path.join(ROOT, 'out', 'work', 'floors', 'la2', 'ninth-scratch')
LEAVES8 = p8.LEAVES[1]          # ('8', the take, its prompt)
TAKE10 = 'original/rim_side_right_t2.png'
PROMPT10 = 'prompts/take10_side_right.txt'
PASSED_IN10 = ('prompts/take3_input_run_top_crop.png', 'LA2', 'prompts/take5_input_left_side_crop.png')
LAP = 30                        # px of the take: how far past the line, over the wall, a leaf may go ("a few pixels": 13.5 of the cut; the second strip is solid 31 past its line)
LEAF_SOFT = 1.5                 # px of the take: the lightness is smoothed so much before the leaves are parted
LEAF_SPOT = 5                   # px of the take: a leaf has one lit spot within so far (a leaf of take 8's ivy is about seven times this across, read by eye)
LEAF_HALF = 17                  # px of the take: half a leaf; the held outline lies so far short of today's reach, since a leaf is kept by its middle
CLOSE = (150, 260, 3)           # columns and rows of the left wall's still shown about the line, and how many times its size
SHOWN_TAKE = 2                  # the takes are shown at one px of so many
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, ninth sheet"


def leaves_of(cut, solid):
    """The strip parted into its leaves: each px goes to the lit spot it lies nearest by the way that crosses the least
    dark (scipy's watershed from the lit spots of the smoothed lightness). 0: no leaf (not solid)."""
    light = ndimage.gaussian_filter(cut[..., :3].astype(float) @ LUM, LEAF_SOFT)
    spots = ndimage.gaussian_filter(light, LEAF_SPOT)
    peak = (spots == ndimage.maximum_filter(spots, size=2 * LEAF_SPOT + 1)) & solid
    marks, n = ndimage.label(peak)
    marks = marks.astype(np.int32); marks[~solid] = -1
    lab = ndimage.watershed_ift(np.clip(255 - light, 0, 255).astype(np.uint8), marks)
    lab[~solid] = 0; lab[lab < 0] = 0
    return lab, n


def held_foot(tag, path, want_light, reach_cut):
    """Take 8's two feet held to `reach_cut` px of the cut and lapped as far as LAP px of the take over the wall, into SCRATCH."""
    a, solid, strips = p8.strips_of(os.path.join(HERE, path))
    reach = int(np.floor(reach_cut / p8.LEAF_SCALE))
    small, facts = [], []
    for st in strips:
        r0, r1 = st['rows']; line = st['the_line']
        assert line - LAP >= st['first_column_solid_from_end_to_end'], ('the strip is not solid as far past its line as the lap', st)
        c0, c1 = line - LAP, st['the_foots_last_column'] + 1
        cut = a[r0:r1, c0:c1].copy(); s = solid[r0:r1, c0:c1].copy()
        xx = np.broadcast_to(np.arange(c0, c1)[None, :], s.shape)
        lab, n = leaves_of(cut, s); idx = np.arange(1, n + 1)
        # THE GROUND'S SIDE: the take's own outline, row by row, its tongues cut back to today's deepest less half a leaf;
        # a leaf is kept if its middle lies inside that outline and no px of it lies past today's reach
        own = np.where(s.any(1), s.shape[1] - np.argmax(s[:, ::-1], 1) + c0 - 1 - line, 0).astype(float)
        soft = ndimage.gaussian_filter1d(own, LEAF_SPOT * 2, mode='nearest')
        most = reach - LEAF_HALF
        bound = np.minimum(soft, most)                           # the take's own outline, its tongues cut back
        over = (line - xx).astype(float)                         # px past the line, into the wall
        at = np.array(ndimage.center_of_mass(s, lab, idx))       # each leaf's middle: row, column
        mid_past = at[:, 1] + c0 - line - bound[np.clip(np.rint(at[:, 0]).astype(int), 0, len(bound) - 1)]
        out_g = (mid_past > 0) | (ndimage.maximum(xx - line, lab, idx) > reach)     # the leaf's middle lies past the held outline, or the leaf goes past today's reach: dropped whole
        out_w = ndimage.maximum(over, lab, idx) >= LAP                               # the leaf goes on past the lap's end: it fades
        on_g = ndimage.maximum(-over, lab, idx) >= 0                                 # the leaf has a px on the ground's side or on the line
        keep = np.isin(lab, idx[~out_g]) & s
        whole = np.isin(lab, idx[~out_g & ~out_w]) & s
        alpha = np.where(keep, 255.0, 0.0)
        alpha = np.where((over > 0) & ~whole, alpha * np.clip(1 - over / LAP, 0, 1), alpha)
        cut[..., 3] = (alpha + 0.5).astype(np.uint8)
        c1 = min(c1, line + reach + 1); assert not keep[:, c1 - c0:].any(), 'a kept leaf lies past the reach'
        cut = cut[:, :c1 - c0]
        facts.append({'leaves_found': int(n), 'dropped_whole_past_the_held_outline': int(out_g.sum()), 'kept_whole_over_the_wall': int((~out_g & ~out_w & (ndimage.maximum(over, lab, idx) > 0)).sum()),
                      'faded_over_the_wall': int((~out_g & out_w).sum()), 'with_a_px_on_the_grounds_side': int(on_g.sum()),
                      'the_takes_own_reach_px': [int(own.min()), int(own.max())], 'the_held_outline_px_of_the_take': [round(float(bound.min()), 1), round(float(bound.max()), 1)]})
        im = Image.fromarray(cut, 'RGBA')
        sm = np.asarray(im.resize((max(1, round(im.width * p8.LEAF_SCALE)), round(im.height * p8.LEAF_SCALE)), Image.LANCZOS)).astype(np.float32)
        small.append(sm)
    wide = max(x.shape[1] for x in small)
    small = [np.concatenate([x, np.zeros((x.shape[0], wide - x.shape[1], 4), np.float32)], 1) for x in small]
    lap_cut = LAP * p8.LEAF_SCALE
    px = np.concatenate([x[x[..., 3] >= mk.SOLID_FROM][:, :3] for x in small])
    gain = float(want_light / (px @ LUM).mean())
    long = p8.mk_len(); feet = []
    for name, order in (('a', (0, 1, 0)), ('b', (1, 0, 1))):
        whole = np.concatenate([small[i] for i in order], 0)
        assert whole.shape[0] >= long, (tag, 'three strips do not reach a run\'s length')
        whole = whole[:long].copy(); whole[..., :3] = np.clip(whole[..., :3] * gain, 0, 255)
        to = os.path.join(SCRATCH, f'leaves{tag}_held_{name}_foot.png'); Image.fromarray((whole + 0.5).astype(np.uint8), 'RGBA').save(to)
        feet.append(to)
    cut_px = json.load(open(os.path.join(HERE, 'make.json')))['px_to_one_L']
    return feet, int(np.ceil(wide - lap_cut)), lap_cut, {'file': f'assets-src/walls-la2/{path}', 'strips': strips, 'px_of_the_cut_to_one_of_its_own': p8.LEAF_SCALE, 'the_reach_held_px_of_the_take': reach, 'the_reach_held_px_of_the_cut': reach_cut,
                                           'the_lap_px_of_the_take': LAP, 'the_lap_px_of_the_cut': lap_cut, 'the_lap_L': round(lap_cut / cut_px, 3), 'the_foots_depth_px_as_laid': round(wide - lap_cut, 1), 'the_foots_depth_L': round((wide - lap_cut) / cut_px, 3),
                                           'the_leaves_of_the_two_strips': facts, 'one_figure_on_every_px': round(gain, 4), 'asked': round(want_light, 2)}


LAY = p3.lay


def lay_lapped(bare, bodies, make, pxl, along_x, along_y, line_x, line_y, what, above):
    """The third sheet's lay; but a left side that names `lap_px` has its feet laid OVER its run, beginning so many px
    of the cut past the line (the upright phone at the left wall alone: no upper run in the window)."""
    left = make['left']
    if what != 'run' or not left.get('lap_px'): return LAY(bare, bodies, make, pxl, along_x, along_y, line_x, line_y, what, above)
    assert line_y == 0, 'a lapped foot is laid where no upper run is in the window'
    blank = os.path.join(SCRATCH, 'no_foot.png')
    if not os.path.exists(blank): Image.new('RGBA', (1, p8.mk_len()), (0, 0, 0, 0)).save(blank)
    none = {**left, 'pieces': [{**p, 'foot': blank} for p in left['pieces']]}
    st = LAY(bare, Image.new('RGBA', bodies.size, (0, 0, 0, 0)), {**make, 'left': none}, pxl, along_x, along_y, line_x, line_y, what, above).convert('RGBA')
    W, H = st.size; scale = pxl / make['px_to_one_L']; long_L = left['the_run']['length_L']
    n = int(np.floor(along_y / long_L))
    while n * long_L < along_y + H / pxl:
        im = Image.open(left['pieces'][(above + 1 + n) % len(left['pieces'])]['foot'])
        a, b = round((n * long_L - along_y) * pxl), round(((n + 1) * long_L - along_y) * pxl)
        im = im.resize((max(1, round(im.width * scale)), b - a), Image.LANCZOS)
        x = line_x - round(left['lap_px'] * scale); lo = max(a, 0)
        if lo < min(b, H): st.alpha_composite(im, (x, lo), (0, lo - a))
        n += 1
    st.alpha_composite(bodies)
    return st.convert('RGB')


def main():
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    for d in (SCRATCH, p8.SCRATCH, p6.SCRATCH): shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0
    make = json.load(open(os.path.join(HERE, 'make.json'))); cut = make['px_to_one_L']
    cutL, cutR = make['side_left'], make['side_right']
    for d in (make, cutL, cutR):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    with_left = lambda d, m=make: {**m, 'left': d, 'picks': {**m['picks'], 'TOP_SHARE': d['the_bark']['into_the_dark_over_this_share_of_the_depth']}}
    win = 'phoneUpright'
    today = np.concatenate([a[a[..., 3] >= mk.SOLID_FROM][:, :3].astype(float) for a in (np.asarray(Image.open(os.path.join(HERE, p['foot']))) for p in cutL['pieces'])])
    want = float((today @ LUM).mean())
    reach_cut = max(p['foot_depth_px'] for p in cutL['pieces'])
    tag, path, prompt8 = LEAVES8
    feet8, deep8, facts8 = p8.foot_of(tag, path, want)
    feet_h, deep_h, lap_cut, facts_h = held_foot(tag, path, want, reach_cut)
    shod = lambda feet, deep, **more: {**cutL, **more, 'pieces': [{**p, 'foot': f, 'foot_depth_px': deep} for p, f in zip(cutL['pieces'], feet)]}
    p3.lay = lay_lapped
    try:
        sL = {'now': p3.measure(with_left(cutL), p6.STILLS_L), '8': p3.measure(with_left(shod(feet8, deep8)), p6.STILLS_L),
              'held': p3.measure(with_left(shod(feet_h, deep_h, lap_px=lap_cut)), p6.STILLS_L)}
        # THE RIGHT WALL: as cut now; take 10, not cut
        tr = p6.turned(make, cutR, 'turned'); tr['picks'] = {**make['picks'], 'TOP_SHARE': cutR['the_bark']['into_the_dark_over_this_share_of_the_depth']}
        sR = {'now': p3.measure(tr, p6.STILLS_R, mirrored=True)}
        keep = p5.TAKE_R
        try:
            p5.TAKE_R = TAKE10; make_r, right10, haze10 = p5.right_placed(make)
        finally:
            p5.TAKE_R = keep
        sR['10'] = p3.measure(make_r, p6.STILLS_R, mirrored=True, shut=False)      # not cut: its shut foot is read and written, a fault, not held
        shutil.rmtree(p5.SCRATCH_R, ignore_errors=True)
    finally:
        p3.lay = LAY
    still = lambda s, w='run': s[0][win][0][w]
    arr = lambda s, w='run': np.asarray(still(s, w)).astype(int)
    # PROVED ON THE DRAWN STILLS
    walls = {'left': {}, 'right': {}}
    line_l, pxl = sL['now'][0][win][1], sL['now'][0][win][4]; Wn = still(sL['now']).width
    line_r = sR['now'][0][win][1]; assert sR['10'][0][win][1] == line_r
    for name, group in (('the left wall', sL), ('the right wall', sR)):
        keys = list(group)
        for i, a in enumerate(keys):
            for b in keys[i + 1:]:
                assert arr(group[a]).shape == arr(group[b]).shape and not np.array_equal(arr(group[a]), arr(group[b])), (name, a, b, 'two stills set side by side are equal')
    d = np.abs(arr(sL['8']) - arr(sL['now'])).max(2) > 0
    assert d.any() and not d[:, :line_l].any(), 'a px past the left line differs with take 8\'s foot as the eighth laid it: the wall itself moved'
    walls['left']['8'] = {'px_that_differ_from_the_wall_with_todays_foot': int(d.sum()), 'all_of_them_on_the_grounds_side_of_the_line': True}
    lap_px = int(np.ceil(lap_cut * pxl / cut)) + p7.HOLD_NEAR
    d = np.abs(arr(sL['held']) - arr(sL['now'])).max(2) > 0
    assert d.any() and not d[:, :line_l - lap_px].any(), 'with the held and lapped foot a px differs farther past the line than the lap: the wall itself moved'
    over = d[:, line_l - lap_px:line_l]
    assert over.any(), 'nothing of the lap is drawn over the wall'
    walls['left']['held'] = {'px_that_differ_from_the_wall_with_todays_foot': int(d.sum()), 'of_them_past_the_line_over_the_wall': int(over.sum()), 'none_farther_past_the_line_than_px': lap_px,
                             'rows_of_100_in_which_the_lap_shows_over_the_wall': round(100 * float(over.any(1).mean()), 1),
                             'the_laps_farthest_column_past_the_line_row_by_row_px': {k: int(np.percentile((over.shape[1] - np.argmax(over, 1))[over.any(1)], q)) for k, q in (('a_twentieth_of_the_rows_no_more_than', 5), ('half_of_them', 50), ('all_but_a_twentieth', 95))}}
    for k in sL:
        walls['left'].setdefault(k, {}).update({**p8.foot_read(still(sL[k]), still(sL[k], 'none'), line_l, pxl),
                                                'longest_straight_stretch_of_the_foots_outline_as_drawn_L': p6.outline(still(sL[k]), still(sL[k], 'none'), None, line_l, pxl, cut),
                                                'the_foots_reach_read_L': sL[k][1][win]['the_left_foots_reach_read_L']})
    R = lambda w: w['reach_inside_the_line_L']
    assert R(walls['left']['held'])['most'] <= R(walls['left']['now'])['most'] + p7.HOLD_NEAR / pxl, ('the held foot reaches farther than today\'s', R(walls['left']['held']), R(walls['left']['now']))
    assert R(walls['left']['held'])['most'] < R(walls['left']['8'])['most']
    for k in sR:
        past = np.asarray(still(sR[k])).astype(float)[:, Wn - line_r:]
        walls['right'][k] = {**p8.foot_read(still(sR[k]), still(sR[k], 'none'), line_r, pxl, True),
                             'longest_straight_stretch_of_the_foots_outline_as_drawn_L': p6.outline(still(sR[k]), still(sR[k], 'none'), None, line_r, pxl, cut, True),
                             'the_side_as_drawn_past_the_line': {**p6.drawn(still(sR[k]), Wn - line_r, Wn, 0), 'spread_of_its_lightness': round(float((past @ LUM).std()), 2)},
                             'the_foot_is_shut_this_far_inside_the_line_L': sR[k][1][win]['the_foot_is_shut_this_far_inside_the_line_L']}
    d = np.abs(arr(sR['10']) - arr(sR['now'])).max(2) > 0
    walls['right']['10']['px_of_100_that_differ_from_the_wall_as_cut_now'] = round(100 * float(d.mean()), 2)
    past = np.asarray(still(sL['now'])).astype(float)[:, :line_l]
    walls['left']['now']['the_side_as_drawn_past_the_line'] = {**p6.drawn(still(sL['now']), 0, line_l, 0), 'spread_of_its_lightness': round(float((past @ LUM).std()), 2)}
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    takes = {}
    for t, f, pr, passed in (('8', path, prompt8, p8.PASSED_IN['8']), ('10', TAKE10, PROMPT10, PASSED_IN10)):
        b = open(os.path.join(HERE, f), 'rb').read(); im = Image.open(os.path.join(HERE, f))
        takes[t] = {'file': f'assets-src/walls-la2/{f}', 'sha256': p1.sh256(b), 'px': list(im.size), 'mode': im.mode, 'bytes': len(b), 'model': MODEL, 'prompt': f'assets-src/walls-la2/{pr}',
                    'prompt_sha256': p1.sh256(open(os.path.join(HERE, pr), 'rb').read()), 'passed_in_in_this_order': list(passed)}
    takes['8']['as_the_eighth_laid_it'] = facts8; takes['8']['held_and_lapped'] = facts_h
    takes['10']['soft_px_left_out_of_the_mock'] = haze10
    takes['10']['its_strips_as_placed_in_scratch_not_cut_into_the_repo'] = {k: v for k, v in right10.items() if k not in ('pieces', 'source')} | {'pieces': [{k: v for k, v in p.items() if k not in ('run', 'foot', 'sha256')} for p in right10['pieces']]}
    numbers = {'made': 'python3 assets-src/walls-la2/proof_ninth.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL, 'the_takes': takes, 'the_walls_on_the_phone': walls,
               'the_feet_of_the_left_side_as_cut_now_mean_lightness': round(want, 2), 'the_datas_start_of_the_view': sL['now'][2], 'camera_wall_overscan_L': sL['now'][3], 'px_to_one_L_of_the_still': round(pxl, 3),
               'picks': {'LAP': LAP, 'LEAF_SOFT': LEAF_SOFT, 'LEAF_SPOT': LEAF_SPOT, 'LEAF_HALF': LEAF_HALF, 'CLOSE': list(CLOSE), 'SHOWN_TAKE': SHOWN_TAKE, 'and_the_eighth_sheets': 'proof_eighth.py: LEAF_SCALE, LEAF_GAP', 'and_the_seventh_sheets': 'proof_seventh.py: HOLD_NEAR',
                         'and_make_pys': 'SOLID_FROM, FULL, END_IN; the picks of its make.json', 'and_the_sixth_sheets': 'proof_sixth.py: STILLS_L, STILLS_R, WALL_BOX, WALL_UP_L'}, 'pages': []}
    wl, wr = walls['left'], walls['right']
    reach = lambda w: f"{R(w)['a_twentieth_of_the_rows_reach_no_further_than']} to {R(w)['all_but_a_twentieth']} L (half the rows {R(w)['half_of_them']}, the most {R(w)['most']})"
    D = lambda k: wr[k]['the_side_as_drawn_past_the_line']
    t8, t10 = takes['8'], takes['10']; hl = wl['held']; far = hl['the_laps_farthest_column_past_the_line_row_by_row_px']; lv = facts_h['the_leaves_of_the_two_strips']
    legend = [('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST, WORST FIRST', fault),
              ('WHAT THIS IS', "The two rows the lead ruled on the eighth sheet (Dec 6, 2026, 4:48 PM MT): (2) TAKE 8'S LEAVES WITH THEIR REACH HELD TO TODAY'S AND LAPPED A FEW PX OVER THE WALL, as the left wall's foot, beside today's foot and beside take 8 as the eighth sheet laid it; "
               "(3) ONE NEW TAKE OF THE RIGHT SIDE (take 10), NOT CUT, beside the right wall as cut now. The second figure is dropped (ruling 1 and 3). "
               f"All of it laid BY SCRIPT AS A MOCK on the upright phone, the knight at the line, the view at the data's start {sL['now'][2]}. NOTHING IS CUT INTO A PIECE; no file of make.py moves; nothing is in a pack or in the game; the rim rides nothing."),
              ('TAKE 8 HELD AND LAPPED, WHAT THE SCRIPT DID (the take\'s bytes are untouched)', f"The take's two strips are read as on the eighth sheet (THE LINE: a strip's last column solid from end to end) and laid at the same size ({p8.LEAF_SCALE} px of the cut to one of the take) and lightness (times {facts_h['one_figure_on_every_px']}). "
               f"Each strip is PARTED INTO ITS LEAVES by script (every px to the lit spot it lies nearest by the way that crosses the least dark: {lv[0]['leaves_found']} and {lv[1]['leaves_found']} leaves found), and a leaf is kept whole or dropped whole, so that every edge is a leaf's own and no straight cut. "
               f"ON THE GROUND'S SIDE the take's own outline, row by row (it reaches {lv[0]['the_takes_own_reach_px'][1]} and {lv[1]['the_takes_own_reach_px'][1]} px of the take at its tongues), is kept where it is shallow and its tongues are cut back, leaf by leaf, to today's deepest foot ({reach_cut} px of the cut, {round(reach_cut / cut, 3)} L) less half a leaf: "
               f"a leaf is kept if its middle lies inside that outline and no px of it lies past today's reach, else dropped ({lv[0]['dropped_whole_past_the_held_outline']} and {lv[1]['dropped_whole_past_the_held_outline']} leaves). "
               f"ON THE WALL'S SIDE a leaf may go as far as {LAP} px of the take past the line ({lap_cut} px of the cut, {facts_h['the_lap_L']} L): {lv[0]['kept_whole_over_the_wall']} and {lv[1]['kept_whole_over_the_wall']} leaves lie whole within that lap and are kept whole; one that goes on past it fades from whole at the line to nothing at the lap's end ({lv[0]['faded_over_the_wall']} and {lv[1]['faded_over_the_wall']}). "
               "The foot is laid OVER the run (the eighth laid it under). Nothing is painted. The line of the rules does not move: the foot is flat, on the ground and on the wall's edge, under every body."),
              ('TAKE 10, HOW IT IS LAID', f"NOT CUT: as the fifth sheet laid take 5. Its soft px (alpha under {mk.SOLID_FROM}: {haze10['px_soft']} px, {haze10['share_of_the_picture']} of the picture) are left out, its two strips are read by make.py's own cut into a scratch folder and laid at the right wall; "
               "neither its foot nor its bark nor its lightness is touched. Beside it THE RIGHT WALL AS CUT NOW (take 5, cut by make.py, as light as the left)."),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TAKES, generated, model {MODEL} named in each call: this sheet 1 made, 1 kept as a working picture, 0 approved (the rim so far 10 made, 10 kept as working; land 2 in all 21 made, 21 kept as working, 0 approved). "
               f"TAKE 10: {t10['file']} ({t10['px'][0]}x{t10['px'][1]}, {t10['mode']}; sha256 {t10['sha256'][:12]}...; 9:16 asked, the tool gave one to three; transparent), its prompt whole in {t10['prompt']} (take 5's and one paragraph more on what take 5 lacked); "
               f"passed in, in this order: {PASSED_IN10[0]}, the approved picture of land 2 (key LA2), {PASSED_IN10[2]}. "
               f"TAKE 8 (the eighth sheet's, not made again): {t8['file']} (sha256 {t8['sha256'][:12]}...). THE SIDES AS CUT NOW: takes 4 and 5, cut by make.py. "
               "BY THIS SCRIPT, A MOCK: the ground (the fourth sheet of the ground's), the feet as laid, the hold, the lap, the dark, the runs, the bodies (the game's own frames)."),
              ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, the landing of round T53; the bodies are as that main holds them)."),
              ('MEASURED BY THIS SCRIPT ON THE DRAWN STILLS (asserted before the page is written)', "EVERY TWO STILLS SET SIDE BY SIDE DIFFER px for px (the left wall's three, the right wall's two). "
               f"THE LEFT WALL with take 8 as the eighth laid it differs from the wall with today's foot on the ground's side of the line alone ({wl['8']['px_that_differ_from_the_wall_with_todays_foot']} px). "
               f"WITH THE HELD AND LAPPED FOOT {hl['px_that_differ_from_the_wall_with_todays_foot']} px differ, {hl['of_them_past_the_line_over_the_wall']} of them over the wall, none farther past the line than {hl['none_farther_past_the_line_than_px']} px of the still: the wall behind the lap does not move. "
               f"The lap shows over the wall in {hl['rows_of_100_in_which_the_lap_shows_over_the_wall']} of 100 rows; where it shows it goes {far['a_twentieth_of_the_rows_no_more_than']} to {far['all_but_a_twentieth']} px past the line (half the rows {far['half_of_them']}). "
               f"THE FOOT'S REACH INSIDE THE LINE AS DRAWN, row by row, from the twentieth part of the rows that reach least to the twentieth that reach most: today {reach(wl['now'])}; take 8 as the eighth laid it {reach(wl['8'])}; take 8 held {reach(wl['held'])}: no farther than today's (asserted, within {p7.HOLD_NEAR} px). "
               f"WRITTEN, NOT ASSERTED: the longest stretch of the foot's outline that stays straight as make.py reads straight: today {wl['now']['longest_straight_stretch_of_the_foots_outline_as_drawn_L']} L, take 8 {wl['8']['longest_straight_stretch_of_the_foots_outline_as_drawn_L']} L, held {wl['held']['longest_straight_stretch_of_the_foots_outline_as_drawn_L']} L. "
               f"THE RIGHT WALL: take 10 not cut reaches {reach(wr['10'])} inside the line where the wall as cut now reaches {reach(wr['now'])}; its foot is shut (no ground through it) {wr['10']['the_foot_is_shut_this_far_inside_the_line_L']} L inside the line (as cut now {wr['now']['the_foot_is_shut_this_far_inside_the_line_L']} L); "
               f"the side as drawn past its line: mean lightness {D('10')['mean_lightness']} (as cut now {D('now')['mean_lightness']}; the left's {wl['now']['the_side_as_drawn_past_the_line']['mean_lightness']}), spread of lightness {D('10')['spread_of_its_lightness']} (now {D('now')['spread_of_its_lightness']}; the left's {wl['now']['the_side_as_drawn_past_the_line']['spread_of_its_lightness']}), "
               f"red less blue {D('10')['mean_red_less_blue']} (now {D('now')['mean_red_less_blue']}; the left's {wl['now']['the_side_as_drawn_past_the_line']['mean_red_less_blue']}). "
               "NOT MEASURED: whether the straight line is gone to the eye (seen); whether the lapped leaves read as grown up the wall (seen); whether take 10 reads as one wood with the left (seen); the corners and the upper run (none is made with these)."),
              ('THE MARGINS', "Over each wall's still one tick: THE LEFT LINE (on the right wall's stills THE RIGHT LINE). The rules' line: no body passes it. The takes carry no tick.")]
    under_t = f"WORKING pictures, not approved. Model {MODEL}; takes of this sheet 1 made, 1 kept as working; none is cut into a piece; the hold and the lap are by script, in memory. Tree {here}."
    ww_, wh_ = p6.WALL_BOX
    kL, pL = sL['now'][0][win][5], sL['now'][0][win][4]; yL = int(kL[1] - p6.WALL_UP_L * pL)
    wall_l = lambda s: p1.margins(still(s).crop((0, yL, ww_, yL + wh_)), [line_l], [])
    wall_r = lambda s: p1.margins(still(s).crop((Wn - ww_, yL, Wn, yL + wh_)), [ww_ - line_r], [])
    cw, ch, cz = CLOSE; cy = int(kL[1] + 2 * pL)

    def close(s):
        c = still(s).crop((line_l - cw // 2, cy, line_l + cw - cw // 2, cy + ch))
        return p1.margins(c.resize((cw * cz, ch * cz), Image.NEAREST), [(cw // 2) * cz], [])

    def on_grey(f):
        im = Image.open(os.path.join(HERE, f)).convert('RGBA'); bg = Image.new('RGB', im.size, (118, 122, 112)); bg.paste(im, (0, 0), im)
        return bg.resize((im.width // SHOWN_TAKE, im.height // SHOWN_TAKE), Image.LANCZOS)
    assert not np.array_equal(np.asarray(close(sL['8'])), np.asarray(close(sL['held']))) and not np.array_equal(np.asarray(close(sL['now'])), np.asarray(close(sL['held'])))
    for old_page in os.listdir(OUT):
        if 'rim of trees and roots, ninth sheet' in old_page and old_page.endswith('.jpg'): os.remove(os.path.join(OUT, old_page))
    blocks = [(f"THE LEFT WALL ON THE UPRIGHT PHONE, 100 percent, {ww_} columns by {wh_} rows",
               [[("TODAY'S FOOT (the seventh sheet's cut).", wall_l(sL['now']), []),
                 ("TAKE 8'S LEAVES AS THE EIGHTH SHEET LAID THEM: under the run, their own reach.", wall_l(sL['8']), []),
                 ("TAKE 8'S LEAVES HELD TO TODAY'S REACH AND LAPPED OVER THE WALL, by script.", wall_l(sL['held']), [])]]),
              (f"THE LEFT LINE CLOSE, {cz} times its size, {cw} columns by {ch} rows, the same place in each",
               [[("TODAY'S FOOT.", close(sL['now']), []),
                 ("TAKE 8 AS THE EIGHTH LAID IT: the leaves begin on the line.", close(sL['8']), []),
                 ("TAKE 8 HELD AND LAPPED: the leaves go over the wall's edge.", close(sL['held']), [])]]),
              (f"THE RIGHT WALL ON THE UPRIGHT PHONE, 100 percent; and take 10 whole on grey, one px of {SHOWN_TAKE}",
               [[("AS CUT NOW (take 5, cut by make.py).", wall_r(sR['now']), []),
                 ("TAKE 10, NOT CUT: its foot, bark and lightness as the tool gave them.", wall_r(sR['10']), []),
                 ("TAKE 10 WHOLE. The file on disk is untouched.", on_grey(TAKE10), [])]])]
    wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in blocks for row in rows)       # the page's width less its two margins (proof35.py, page)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for heading, _ in blocks: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
    p35.page(f"{T}: take 8's leaves with their reach held to today's and lapped a few px over the wall; one new take of the right side, not cut; nothing cut into a piece; laid as a mock, the view at the data's start, the bodies as on main {MAIN[:8]}", under_t, legend, blocks,
             f"{T}, take 8's leaves held to today's reach and lapped over the wall, one new take of the right side not cut, the bodies as on main {MAIN[:8]}", numbers)
    json.dump(numbers, open(os.path.join(OUT, 'ninth-sheet.json'), 'w'), indent=1)
    looks = os.path.join(ROOT, 'out', 'work', 'floors', 'rim-ninth'); os.makedirs(looks, exist_ok=True)     # the stills whole, for the eye; never committed
    for k, s in sL.items(): still(s).save(os.path.join(looks, f'wall_L_{k}.png'))
    for k, s in sR.items(): still(s).save(os.path.join(looks, f'wall_R_{k}.png'))
    for d in (SCRATCH, p8.SCRATCH, p6.SCRATCH): shutil.rmtree(d, ignore_errors=True)
    print(json.dumps({'walls': walls, 'held': facts_h, 'take10': takes['10']['its_strips_as_placed_in_scratch_not_cut_into_the_repo'], 'haze10': haze10, 'pages': numbers['pages']}))


if __name__ == '__main__':
    main()
