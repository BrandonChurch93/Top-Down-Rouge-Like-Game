#!/usr/bin/env python3
"""assets-src/walls-la2/proof_seventeenth.py: THE SEVENTEENTH WORKING SHEET OF LAND 2'S RIM: THE SQUAT SLABS' CURE, ONE
NEW TAKE EACH: TAKE 13, THE UPPER RUN ANEW WITH THE ONE GROUP OF STANDING STONES, AND TAKE 14, THE LEFT SIDE ANEW WITH
NO STONE, BOTH CUT IN SCRATCH ALONE (row O1735; the lead's fb96 of Dec 12, 2026, 10:32 PM MT: "(3) ... the squat slabs
of the upper run (take 2) and of the left side (take 4) are cured into the pictures form or taken out, by an edit of
the kept take or by one new take each, your pick of the means. A stone that stays is about twice as tall as it is wide
or more, tapered, mossed and lichened, and stands in a group of two to four or beside cut blocks, never alone. ...
(5) ONE GROUP of the pictures standing stones on the rim, with or without its low ruined wall: YES as a working look,
on ONE side or on the upper run, never on the lower run where it would cover the field; your pick of the place, one
take, on a sheet beside the lower left of the approved picture with your own list of faults"; his fb97 (4) of 10:37 PM
MT: "YES, one new take each, within fb96 (3); the one group of fb96 (5) may be one of those takes").

  RIM_SEVENTEENTH_SCRATCH=<an empty folder> python3 -B assets-src/walls-la2/proof_seventeenth.py

A WORKING LOOK ONLY. Nothing is cut into a piece of the repo, no key, nothing in a pack, no piece of make.py and no
file of src moves; no look is finished before Brandon has approved the look sample. Both takes were made before the
sixteenth sheet and stand in its record (RECIPE.md, SIXTEENTH SHEET); this sheet makes none.

WHAT IT DOES, by script, nothing painted:
 - TAKE 13, THE UPPER RUN: cut as make.py cuts the upper run today (`cut_take`, its strips as they are read, into
   the rim's one dark), its pieces in scratch. THE GROUP stands in its second strip (GROUP_PIECE). As the script
   cuts an upper run, a run is as deep as the shallowest strip's rows that are solid from end to end, and goes into
   the dark over TOP_SHARE of that depth from the wood's side: A STANDING STONE TALLER THAN THE RUN IS CUT OFF LEVEL AT
   THE RUN'S OUTER EDGE, AND WHAT IS LEFT OF IT GOES INTO THE DARK. Shown so (the cut as it is today), and beside it
   THE GROUP KEPT WHOLE: inside two outlines read by eye on the take at four times its px (STONES, PICKS: the two
   stones that reach into the dark) the take's own px are laid over the still as they are, out of the dark, their heads
   past the run's outer edge with them, brought to the still's px by one resizing as every piece is; none is painted
   (at an outline's edge that resizing blends the take's px and the still's over about one px). This second way is a
   look alone: a script of the cut that keeps a stone whole needs the stone's outline, which here is a pick by eye.
 - TAKE 14, THE LEFT SIDE: cut as takes 12 and 15 were (proof_fifteenth.py's `cut_of`): the foot held to the left
   side's as cut today less T14_HOLD_LESS, the stretches of T14_DROP dropped and laid with the take's own leaves, the
   whole foot waved, the run into the dark as the left side's, ONE figure on every px so that its runs as cut are as
   light as the left side's today. `cut_of` cuts a RIGHT side: so the take is turned over left for right into scratch,
   cut, and its pieces turned back; no px changes by the turning. The strips keep the names of the take's own order
   (a: its left strip).
 - SHOWN, the first page: the approved picture's lower left beside take 13's
   group; the upper left corner on the wide window at the game's own px: today (takes 2 and 4, a squat slab in the
   window), take 13 cut as the script cuts today, and the group kept whole (both over take 14's left wall); the group
   at twice the px both ways. The second page: takes 4 and 14 as the tool gave them, take 14's strips before and as
   cut, the left wall today and of take 14 about the knight on the upright phone. The third page: take 14's wall down
   its whole length. The fourth page: takes 2 and 13 as the tool gave them (with them the first page passed the bytes a page is held under). What is seen stands in the faults' file, in three parts (LEFT_SPLIT, LENGTH_SPLIT).
PROVED before a page is written: each take on disk is the take named (sha256); take 14 held reads on the same lines as
before and its foot reaches no further than its hold; as cut its foot is no deeper than the left side's as cut today,
its run is the left side's depth, its runs are as light as the left side's within LIGHT_NEAR, no straight stretch of
its foot's outline is longer than one L; every still is laid and proved as proof_third.py's `measure` proves it (the
camera's lines, the run's depth, the foot's reach, the ground's share); the still with the group kept whole differs
from the still as cut today, and only inside the outlines' box. BY THE MAKING, not by a proof: that what is laid inside
an outline is the take's own px. Written, not asserted: how far the stones stand past the line, how much of them the cut of
today takes, the lightness as drawn, the feet's reach.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True
_spec = importlib.util.spec_from_file_location('rim_sixteenth', os.path.join(HERE, 'proof_sixteenth.py'))
p16 = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(p16)
p15 = p16.p15
p14, p13, p11, p6, p3, mk, p1, p25, p35 = p15.p14, p15.p13, p15.p11, p15.p6, p15.p3, p15.mk, p15.p1, p15.p25, p15.p35
ps = p3.ps
MODEL = p6.MODEL
FAULT = os.path.join(HERE, 'seventeenth-sheet-faults.txt')
RECORD = 'seventeenth-sheet.json'
APPROVED = p15.APPROVED
TAKE2, TAKE4 = mk.SRC, mk.SRC_SIDE      # today's upper run and today's left side, as make.py names them
TAKE13 = 'original/rim_run_top_t2.png'
TAKE13_SHA = 'aeff9151cc0f255346f50c1285fb3b01746dbb63086ab1804b96642028511804'
TAKE13_PROMPT = 'prompts/take13_run_top.txt'
TAKE13_INPUTS = ('prompts/take13_input_run_top_no_stone.png', 'prompts/take13_input_approved_stones.png', APPROVED)     # in the order the tool was given them; the third by its path from the repo's root
TAKE13_MADE = 'Dec 12, 2026, 11:36 PM MT'       # STATED: my record's stamp of the one call
TAKE14 = 'original/rim_side_upright_t2.png'
TAKE14_SHA = 'fc879afda129aab4cd740093640eddbfcd1dea66add4eba7406b75dda3f9f514'
TAKE14_PROMPT = 'prompts/take14_side_left.txt'
TAKE14_INPUTS = ('prompts/take11_input_left_side_no_stone.png', APPROVED)
TAKE14_MADE = 'Dec 12, 2026, 11:37 PM MT'       # STATED: my record's stamp of the one call
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn)
# take 14, rows of the take, from and to, read by eye at 1.6 times its px with the line drawn in (the wood to the
# left): where a trunk or a root crosses the line or lies on it. The strips by the take's own order (a: the left one).
T14_DROP = {'a': ((1130, 1320), (1470, 1680)),
            'b': ((520, 650), (1300, 1410), (1810, 1945))}
T14_HOLD_FROM = p15.T12_HOLD_FROM       # px: proof_fourteenth.py's HOLD_FROM for take 14: take 12's
T14_HOLD_LESS = p15.T12_HOLD_LESS       # px: proof_fourteenth.py's HOLD_LESS for take 14: take 12's
GROUP_PIECE = 'b'           # the strip of take 13 that holds the group
GROUP_COLS = (925, 1300)    # columns of take 13 from the group's first stone to its last, read by eye
# the two stones of the group that reach into the run's dark: their outlines, px of take 13 (column, row), read by eye
# at four times the take's px; under their last row the cut of today lays no dark
STONES = (((943, 240), (1006, 240), (1010, 256), (1031, 342), (946, 342)),
          ((1076, 300), (1085, 292), (1101, 291), (1120, 299), (1128, 326), (1130, 342), (1069, 342)))
GROUP_RIGHT_L = 5.0         # the group's first column lies this far right of the knight in the corner's still, so that the whole group is in the columns shown
CORNER = p13.CORNER         # the wide window, the upper left corner
CORNER_BOX = (1290, 520)    # columns and rows of the corner's still shown at the game's own px, from its upper left corner
GROUP_ROOM = 45             # px of the still shown either side of the group at twice the px
GROUP_ROWS = (195, 85)      # rows of the still shown there: above the upper line and under it
WALL, GREY, CLOSE_WALL, LONG_WALL = p15.WALL, p15.GREY, p15.CLOSE_WALL, p15.LONG_WALL
STRIPS_AT, FOOT_ROOM, TAKES_AT = p15.STRIPS_AT, p15.FOOT_ROOM, p15.TAKES_AT
RUNS_AT = 0.55              # the two upper runs as the tool gave them are shown at this share of their px
STONES_BOX = (0, 560, 620, 941)     # take13_input.py's STONES: the approved picture's lower left, its px untouched
LENGTH_COLS = 440           # columns of each whole-length still shown at the game's own px, from the window's left edge
LEFT_SPLIT = '== THE LEFT SIDE =='
LENGTH_SPLIT = p15.LENGTH_SPLIT
LIT_L = p15.LIT_L
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, seventeenth sheet"
NOT_YET = 'NOT YET WRITTEN: this page is a first look for the builder alone and goes to nobody.'
SWAP = {'a': 'b', 'b': 'a'}     # the take's own strip a (its left one) is the turned take's strip b


def sha(b): return hashlib.sha256(b).hexdigest()


def cut14(make, scratch):
    """Take 14 turned over into scratch, cut by `cut_of` as a right side, its pieces turned back and named the take's own way."""
    raw = open(os.path.join(HERE, TAKE14), 'rb').read(); assert sha(raw) == TAKE14_SHA, 'take 14 on disk is not the take named'
    im = Image.open(io.BytesIO(raw)); assert im.mode == 'RGBA'
    over = os.path.join(scratch, 'take14_turned_over.png'); im.transpose(Image.FLIP_LEFT_RIGHT).save(over)
    assert np.array_equal(np.asarray(Image.open(over))[:, ::-1], np.asarray(im)), 'the take turned over is not the take, px for px'
    s, first, hold, _, light = p15.cut_of(make, scratch, 'x14', over, sha(open(over, 'rb').read()), {SWAP[k]: v for k, v in T14_DROP.items()}, T14_HOLD_FROM, T14_HOLD_LESS)
    hold = {SWAP[k]: {**v, 'the_line_is_column_of_the_take': im.width - v['the_line_is_column_of_the_take']} for k, v in sorted(hold.items(), key=lambda kv: SWAP[kv[0]])}
    deep = s['the_run']['depth_px']
    strips = {SWAP[n]: (p14.strip_before(scratch, first, n, deep).transpose(Image.FLIP_LEFT_RIGHT), p14.strip_after(s, 'x14' + n, deep).transpose(Image.FLIP_LEFT_RIGHT)) for n in ('a', 'b')}
    back = []
    for p in s['pieces']:
        q = dict(p); own = SWAP[p['name'][-1]]
        for key in ('run', 'foot'):
            to = os.path.join(scratch, f'left14_{own}_{key}.png'); Image.open(p[key]).transpose(Image.FLIP_LEFT_RIGHT).save(to); q[key] = to
        q['name'] = '14' + own; back.append(q)
    back.sort(key=lambda q: q['name'])
    as_cut = p15.as_cut(s, make['side_left'])
    for k in ('the_feet_depth_px', 'the_feet_solid_reach_L', 'the_leaves_laid', 'longest_straight_stretch_of_the_whole_foots_outline_px', 'the_feet_along_the_run'):
        as_cut[k] = dict(sorted(('14' + SWAP[n[-1]], v) for n, v in as_cut[k].items()))
    return {**s, 'pieces': back}, hold, {'px': list(im.size), 'bytes': len(raw), 'sha256': TAKE14_SHA}, light, strips, as_cut, first['columns_of_the_take'][0]


def cut13(make, scratch):
    """Take 13 cut as make.py cuts the upper run today, into the rim's one dark, its pieces in scratch."""
    raw = open(os.path.join(HERE, TAKE13), 'rb').read(); assert sha(raw) == TAKE13_SHA, 'take 13 on disk is not the take named'
    open(os.path.join(scratch, 'take13.png'), 'wb').write(raw)
    was = mk.HERE
    try:
        mk.HERE = scratch
        top = mk.cut_take('take13.png', 'run13', False, make['px_to_one_L'], make['the_dark'])
    finally:
        mk.HERE = was
    for p in top['pieces']: p['run'], p['foot'] = os.path.join(scratch, p['run']), os.path.join(scratch, p['foot'])
    im = Image.open(io.BytesIO(raw))
    return top, {'px': list(im.size), 'bytes': len(raw), 'sha256': TAKE13_SHA}, np.asarray(im.convert('RGBA'))


def group_whole(still, st, top, take, seam, strip_L):
    """THE GROUP KEPT WHOLE (the docstring): the take's own px inside STONES laid over the still. Returns the still and what was laid."""
    _, line_x, line_y, _, pxl, knight, _ = st
    cut = mk_one_L(); k = [p['name'] for p in top['pieces']].index(GROUP_PIECE); p = top['pieces'][k]
    n = ps.ORDER.index(k)
    x0 = top['columns_of_the_take'][0]; r_top, line = p['rows_of_the_take'][0], p['line']; D = top['the_run']['depth_px']
    dark_to = line - D + int(np.ceil(mk.TOP_SHARE * D))          # the first row of the take on which the cut of today lays no dark
    assert all(max(y for _, y in poly) <= dark_to + 4 for poly in STONES), 'an outline ends under the dark'
    m = Image.new('L', (take.shape[1], take.shape[0]), 0); d = ImageDraw.Draw(m)
    for poly in STONES: d.polygon(list(poly), fill=255)
    M = (np.asarray(m) > 0) & (take[..., 3] >= mk.SOLID_FROM)
    M[:r_top] = False; M[dark_to:] = False
    cols = np.nonzero(M.any(0))[0]; c0, c1 = int(cols.min()), int(cols.max()) + 1
    rows = np.nonzero(M.any(1))[0]; y0 = int(rows.min())
    ov = take[y0:dark_to, c0:c1].copy(); ov[..., 3] = np.where(M[y0:dark_to, c0:c1], 255, 0)
    long_L = top['the_run']['length_L']; at0 = -(knight[0] / pxl + seam)
    a, b = round((n * long_L - at0) * pxl), round(((n + 1) * long_L - at0) * pxl)
    sx, sy = (b - a) / top['the_run']['length_px'], pxl / cut
    w, h = max(1, round((c1 - c0) * sx)), max(1, round((dark_to - y0) * sy))
    x, y = round(a + (c0 - x0) * sx), round(line_y - (line - y0) * sy)
    lay = Image.fromarray(ov, 'RGBA').resize((w, h), Image.LANCZOS)
    out = still.convert('RGBA'); out.alpha_composite(lay, (max(x, 0), max(y, 0)), (max(-x, 0), max(-y, 0))); out = out.convert('RGB')
    A, B = np.asarray(still).astype(int), np.asarray(out).astype(int); diff = np.abs(A - B).max(2) > 0
    assert diff.any(), 'the group kept whole is the group as cut today'
    ys, xs = np.nonzero(diff); assert xs.min() >= x and xs.max() < x + w and ys.min() >= max(y, 0) and ys.max() < y + h, 'the still differs outside the outlines\' box'
    above_edge = int(M[:line - D].sum()); in_dark = int(M[line - D:dark_to].sum())
    fact = {'the_group_stands_in_piece': p['name'], 'the_takes_columns_of_the_group': list(GROUP_COLS), 'the_groups_first_column_right_of_the_knight_L': round((a + (GROUP_COLS[0] - x0) * sx - knight[0]) / pxl, 3),
            'the_strips_first_row': r_top, 'the_line': line, 'the_run_as_cut_px': D, 'the_run_as_cut_L': round(D / cut, 4), 'the_cut_lays_dark_down_to_row': dark_to,
            'the_tallest_stone_stands_past_the_line_px': line - y0, 'the_tallest_stone_stands_past_the_line_L': round((line - y0) / cut, 4),
            'of_it_past_the_runs_outer_edge_px': line - D - y0, 'of_it_past_the_runs_outer_edge_L': round((line - D - y0) / cut, 4),
            'lit_whole_by_the_cut_of_today_px': line - dark_to, 'lit_whole_by_the_cut_of_today_L': round((line - dark_to) / cut, 4),
            'px_of_the_take_inside_the_outlines': int(M.sum()), 'of_them_past_the_runs_outer_edge_cut_off_today': above_edge, 'of_them_in_the_dark_today': in_dark,
            'laid_at_px_of_the_still': [x, y, w, h], 'rows_of_the_still_cut_by_the_windows_edge': max(-y, 0),
            'the_top_strip_covers_the_windows_upper_L': strip_L, 'the_window_shows_past_the_upper_line_L': round(line_y / pxl, 4), 'of_the_tallest_stone_under_the_top_strip_L': round(max(strip_L - y / pxl, 0), 3),
            'px_of_the_still_that_differ': int(diff.sum()), 'the_upper_line_is_row_of_the_still': line_y, 'one_L_is_px_of_the_still': round(pxl, 3)}
    box = (round(a + (GROUP_COLS[0] - x0) * sx), round(a + (GROUP_COLS[1] - x0) * sx))
    return out, fact, box


def lay_all(scratch):
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    make = json.load(open(os.path.join(HERE, 'make.json')))
    cutL = make['side_left']
    for d in (make, cutL):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    one_L = make['px_to_one_L']
    s14, hold14, file14, light14, strips, as_cut14, y0 = cut14(make, scratch)
    print('cut 14', light14, [p['foot_depth_px'] for p in s14['pieces']], flush=True)
    for p in s14['pieces']: assert p['longest_straight_stretch_of_the_whole_foots_outline_px']['as_cut'] <= one_L, (p['name'], 'a straight stretch of its foot\'s outline is longer than one L')
    top13, file13, take13 = cut13(make, scratch)
    print('cut 13', top13['the_run'], [(p['name'], p['rows_of_the_take'], p['top'], p['line'], p['foot_depth_px']) for p in top13['pieces']], flush=True)
    share = s14['the_bark']['into_the_dark_over_this_share_of_the_depth']
    today = {**make, 'left': cutL, 'picks': {**make['picks'], 'TOP_SHARE': cutL['the_bark']['into_the_dark_over_this_share_of_the_depth']}}
    new_left = {**make, 'left': s14, 'picks': {**make['picks'], 'TOP_SHARE': share}}
    new_both = {**new_left, 'pieces': top13['pieces'], 'the_run': top13['the_run']}
    # THE WALLS, the upright phone
    win, name = WALL; assert p6.STILLS_L == ((win, name, 'the left wall') + tuple(p11.SEAM_WALL),)
    walls, read = {}, {}
    for k, m in (('left_today', today), ('left_take14', new_left)):
        s, r, start, over = p3.measure(m, p6.STILLS_L)
        walls[k] = (s[win][0]['run'], s[win][1], s[win][4], s[win][5]); read[k] = r[win]
        print(k, walls[k][0].size, flush=True)
    assert not np.array_equal(np.asarray(walls['left_today'][0]), np.asarray(walls['left_take14'][0]))
    # THE CORNER, the wide window
    cw, cname = CORNER; corner = ((cw, cname, 'the upper left corner') + tuple(p11.SEAM_CORNER),)
    k13 = [p['name'] for p in top13['pieces']].index(GROUP_PIECE)
    seam13 = round(GROUP_RIGHT_L - (ps.ORDER.index(k13) * top13['the_run']['length_L'] + (GROUP_COLS[0] - top13['columns_of_the_take'][0]) / one_L), 4)
    corners = {}
    s, r, _, _ = p3.measure(today, corner); corners['today'] = s[cw][0]['run']; read['corner_today'] = r[cw]
    was = ps.SEAM_RIGHT_L
    try:
        ps.SEAM_RIGHT_L = seam13
        s, r, _, _ = p3.measure(new_both, corner)
    finally:
        ps.SEAM_RIGHT_L = was
    corners['take13_as_cut_today'] = s[cw][0]['run']; read['corner_take13'] = r[cw]
    corners['take13_group_whole'], group, box = group_whole(s[cw][0]['run'], s[cw], top13, take13, seam13, r[cw]['the_tests_row']['strip'])
    group['a_join_of_the_upper_run_lies_right_of_the_knight_L'] = seam13; group['camera_wall_overscan_L'] = over
    print('corner', corners['today'].size, group, flush=True)
    # TAKE 14'S WALL DOWN ITS WHOLE LENGTH
    still0, _, pxl0, _ = walls['left_take14']; tall_L = still0.height / pxl0
    whole_L = s14['the_run']['length_L'] * len(s14['pieces']); n_len = int(np.ceil(whole_L / tall_L))
    down0, above0 = p11.SEAM_WALL; keys = ('the_foot_is_shut_this_far_inside_the_line_L', 'the_left_foots_reach_read_L')
    length, length_read = [still0], [{'a_join_lies_under_the_knight_L': down0, **{k: read['left_take14'][k] for k in keys}}]
    for j in range(1, n_len):
        down = down0 - j * tall_L
        s, r, _, _ = p3.measure(new_left, ((win, name, 'the left wall', down, above0),))
        assert not any(np.array_equal(np.asarray(s[win][0]['run']), np.asarray(q)) for q in length), 'two stills of the wall\'s length are equal'
        length.append(s[win][0]['run']); length_read.append({'a_join_lies_under_the_knight_L': round(down, 3), **{k: r[win][k] for k in keys}})
        print('length', j + 1, 'of', n_len, flush=True)
    whole = {'stills': length, 'read': length_read, 'the_window_is_L_tall': round(tall_L, 3), 'the_walls_pieces_once_each_L': round(whole_L, 3), 'pieces': [p['name'] for p in s14['pieces']], 'line_x': walls['left_take14'][1],
             'the_piece_that_ends_at_the_first_stills_join': s14['pieces'][above0]['name'], 'take_14s_pieces_are_long_px': s14['the_run']['length_px']}
    light = {k: p13.past_the_line(v[0], v[1], v[2], False) for k, v in walls.items()}
    made = {'take_13': {'as_cut': {'the_run': top13['the_run'], 'todays_upper_run': make['the_run'], 'the_feet_depth_px': {p['name']: p['foot_depth_px'] for p in top13['pieces']}, 'todays_feet_depth_px': {p['name']: p['foot_depth_px'] for p in make['pieces']},
                                   'the_lines': {p['name']: {k: p[k] for k in ('rows_of_the_take', 'top', 'line', 'foot_to')} for p in top13['pieces']}, 'into_the_rims_one_dark': make['the_dark'], 'the_takes_own_dark': top13['the_takes_own_dark']},
                        'the_group': group},
            'take_14': {'held': hold14, 'as_cut': as_cut14, 'the_lightness': light14, 'the_run': s14['the_run']},
            'the_left_side_as_cut_today': {'the_run': cutL['the_run'], 'the_feet_depth_px': {p['name']: p['foot_depth_px'] for p in cutL['pieces']},
                                           'the_feet_along_the_run': {p['name']: p14.reach_words(p14.reach_of(os.path.join(HERE, p['foot']), False)) for p in cutL['pieces']}},
            'mean_lightness_of_255_as_drawn_within_LIT_L_past_the_line': light}
    return walls, corners, read, made, (file13, file14), here, (start, over), strips, y0, whole, box, take13, top13


def mk_one_L():
    return json.load(open(os.path.join(HERE, 'make.json')))['px_to_one_L']


def main():
    OUT, scratch = os.environ.get('RIM_SEVENTEENTH_OUT') or os.path.join(HERE, 'proof'), os.environ.get('RIM_SEVENTEENTH_SCRATCH')
    assert scratch, 'RIM_SEVENTEENTH_SCRATCH (an empty folder for the cut pieces, taken out again file by file) must be named'
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    os.makedirs(scratch, exist_ok=True); p6.SCRATCH = scratch
    assert not os.listdir(scratch), ('RIM_SEVENTEENTH_SCRATCH is not empty: a run that broke left its pieces', scratch)
    try:
        walls, corners, read, made, (file13, file14), here, (start, over), strips, y0, whole, box, take13, top13 = lay_all(scratch)
    finally:
        for f in sorted(os.listdir(scratch)): os.remove(os.path.join(scratch, f))        # the turned and held takes, the cut and turned pieces, file by file, also where a proof breaks

    appr_raw = p11.blob(APPROVED); appr_sha = sha(appr_raw)
    stones = Image.open(io.BytesIO(appr_raw)).convert('RGB').crop(STONES_BOX)
    shas = {f: sha(open(os.path.join(HERE, f), 'rb').read()) for f in (TAKE13_PROMPT, TAKE14_PROMPT) + TAKE13_INPUTS[:2] + TAKE14_INPUTS[:1]}
    G, M14, L = made['take_13']['the_group'], made['take_14'], made['the_left_side_as_cut_today']; lt = made['mean_lightness_of_255_as_drawn_within_LIT_L_past_the_line']
    C13 = made['take_13']['as_cut']

    def wall_cut(k, box_, at):
        still, line_x, pxl, knight = walls[k]; w, h = box_
        y_0 = min(max(0, int(knight[1] - h / 2)), still.height - h)
        c = still.crop((0, y_0, w, y_0 + h))
        if at != 1: c = c.resize((round(w * at), round(h * at)), Image.LANCZOS)
        return p1.margins(c, [round(line_x * at)], [])

    def corner_cut(k):
        w, h = CORNER_BOX; return p1.margins(corners[k].crop((0, 0, w, h)), [], [G['the_upper_line_is_row_of_the_still']])

    def group_cut(k):
        ly = G['the_upper_line_is_row_of_the_still']; up, down = GROUP_ROWS
        c = corners[k].crop((box[0] - GROUP_ROOM, ly - up, box[1] + GROUP_ROOM, ly + down))
        return p1.margins(c.resize((c.width * 2, c.height * 2), Image.NEAREST), [], [up * 2])

    def strip_pic(n, i):
        ticks = [round((r - y0) * STRIPS_AT) for st in T14_DROP[n] for r in st]
        im = strips[n][i]
        return p1.margins(p14.on_grey(im, STRIPS_AT), [round((im.width - FOOT_ROOM) * STRIPS_AT)], ticks)
    take_pic = lambda f, at: p14.on_grey(Image.open(os.path.join(HERE, f)).convert('RGBA'), at)
    gp = next(p for p in top13['pieces'] if p['name'] == GROUP_PIECE)
    group_take = p14.on_grey(Image.fromarray(take13[gp['rows_of_the_take'][0] - 8:gp['foot_to'] + 8, GROUP_COLS[0] - 30:GROUP_COLS[1] + 30], 'RGBA'), 1)

    faults = open(FAULT).read().strip() if os.path.exists(FAULT) else NOT_YET
    faults, _, rest = faults.partition(LEFT_SPLIT); seen_left, _, seen_length = rest.partition(LENGTH_SPLIT)
    faults, seen_left, seen_length = faults.strip(), seen_left.strip() or NOT_YET, seen_length.strip() or NOT_YET
    n_len = len(whole['stills']); n_pages = 4
    pct = lambda d: ', '.join(f"{n} {v['px_5_25_50_75_95_100_of_100_rows']}" for n, v in d.items())
    drawn = lambda H: ' '.join(f"Strip {n}: {v['rows_drawn_back']} rows ({v['share_of_its_rows']} of them), by {v['drawn_back_by_px_at_most']} px at most." for n, v in sorted(H.items()))
    dropped = ', '.join(f'strip {n}: ' + (', '.join(f'{a} to {b}' for a, b in v) or 'none') for n, v in T14_DROP.items())
    n_laid = {n: len(v) for n, v in M14['as_cut']['the_leaves_laid'].items()}; twice = sum(l['laid_once_before'] for v in M14['as_cut']['the_leaves_laid'].values() for l in v)
    slabs = ("THE SQUAT SLABS, NOT CURED IN THE REPO (the lead's fb96 (3): every sheet names them until they are cured)",
             "The squat slabs of the upper run (take 2) and of the left side (take 4) stand in the game's pieces as they stood: each alone at the foot of the trees, read as a gravestone. "
             "This sheet shows their cure as a WORKING LOOK IN SCRATCH: take 13 in the upper run's place and take 14 in the left side's. Nothing of it is cut into a piece of the repo before the lead's word and the look sample.")
    under_t = f"WORKING pictures, not approved. No take made for this sheet: takes 13 and 14 (model {MODEL}) were made before the sixteenth and stand in its record; both cut in scratch alone; no key, nothing in a pack. Tree {here}."
    legend = [('WHAT THIS SHEET IS', "Row O1735, land 2's rim, a WORKING LOOK ONLY. The lead's fb96 (3) and (5) and fb97 (4): the squat slabs of the upper run (take 2) and of the left side (take 4) cured by ONE NEW TAKE EACH; "
               "ONE GROUP of the approved picture's standing stones on the rim, on one side or on the upper run, beside the lower left of the approved picture. MY PICK OF THE PLACE: the upper run. "
               f"This is page 1 of {n_pages}: THE UPPER RUN AND THE GROUP; page 2: the left side; page 3: the left side down its whole length; page 4: takes 2 and 13 of the upper run as the tool gave them (with them this page passed the 3,000,000 B a page is held under). NOTHING IS CUT INTO A PIECE OF THE REPO, NO KEY, NOTHING IN A PACK, no piece of make.py and no file of src moves. "
               "NOT APPROVED: no look is finished before Brandon has approved the look sample."),
              ('TAKE 13, THE UPPER RUN ANEW', f"{TAKE13}, the tool's file, bytes untouched: {file13['px'][0]}x{file13['px'][1]} RGBA, {file13['bytes']:,} B, sha256 {file13['sha256']}. Generated {TAKE13_MADE} (my record's stamp), model {MODEL}, ONE call. "
               f"Its prompt whole: {TAKE13_PROMPT} (sha256 {shas[TAKE13_PROMPT]}). Its inputs, in order: {TAKE13_INPUTS[0]} (a stretch of take 2 that holds no stone; sha256 {shas[TAKE13_INPUTS[0]]}), {TAKE13_INPUTS[1]} "
               f"(the approved picture's lower left, cut by script, its px untouched; sha256 {shas[TAKE13_INPUTS[1]]}), then the approved picture whole (key LA2). "
               "COUNTED: this sheet none made; the rim 15 made, 15 kept as working; land 2 in all 26 made, 26 kept as working, 0 approved (my record's figures)."),
              ('TAKE 13 CUT AS THE SCRIPT CUTS THE UPPER RUN TODAY', f"make.py's `cut_take`, nothing painted, into the rim's one dark {C13['into_the_rims_one_dark']}: the run {C13['the_run']['depth_px']} px ({C13['the_run']['depth_L']} L) deep, {C13['the_run']['length_L']} L long "
               f"(today's: {C13['todays_upper_run']['depth_px']} px, {C13['todays_upper_run']['depth_L']} L deep, {C13['todays_upper_run']['length_L']} L long); the feet {list(C13['the_feet_depth_px'].values())} px deep (today's {list(C13['todays_feet_depth_px'].values())}). "
               f"THE GROUP stands in strip {GROUP_PIECE}. Its tallest stone stands {G['the_tallest_stone_stands_past_the_line_px']} px ({G['the_tallest_stone_stands_past_the_line_L']} L) past the line; the run as cut is {G['the_run_as_cut_px']} px deep and goes into the dark over its outer {mk.TOP_SHARE} "
               f"(only its {G['lit_whole_by_the_cut_of_today_px']} px, {G['lit_whole_by_the_cut_of_today_L']} L, nearest the line are lit whole). SO, AS THE SCRIPT CUTS TODAY, the stone's upper {G['of_it_past_the_runs_outer_edge_px']} px are cut off level at the run's outer edge and what is left goes into the dark: "
               f"of the {G['px_of_the_take_inside_the_outlines']} px inside the two outlines, {G['of_them_past_the_runs_outer_edge_cut_off_today']} are cut off and {G['of_them_in_the_dark_today']} lie in the dark."),
              ('THE GROUP KEPT WHOLE: A LOOK ALONE, BY SCRIPT', "Inside two outlines read by eye on the take at four times its px (the two stones that reach into the dark; PICKS) the take's own px are laid over the still as they are, out of the dark, their heads past the run's outer edge with them. "
               "They are brought to the still's px by one resizing as every piece is; none is painted (at an outline's edge that resizing blends the take's px and the still's over about one px). The third stone and the cut blocks lie under the dark and are the run's own in both stills. "
               f"MEASURED on the still: {G['px_of_the_still_that_differ']} px differ, all inside the outlines' box; the window's upper edge cuts {G['rows_of_the_still_cut_by_the_windows_edge']} rows of it. "
               f"THE TOP STRIP (the game's, NOT DRAWN on these stills) covers the window's upper {G['the_top_strip_covers_the_windows_upper_L']} L of the {G['the_window_shows_past_the_upper_line_L']} L the window holds past the upper line here (the test's row); "
               f"under its foot the camera shows {G['camera_wall_overscan_L']} L past the line (camera_wall_overscan_L). The tallest stone stands {G['the_tallest_stone_stands_past_the_line_L']} L past it: its upper {G['of_the_tallest_stone_under_the_top_strip_L']} L would lie under the strip."),
              ('THE VIEW', f"The camera's own lines at the data's start (field_zoom_start {start}; camera_wall_overscan_L {over}), from tests/world/floors/rim-shown.test.ts, shape {p3.SHAPE}; {CORNER[1]}, the knight in the upper left corner. "
               f"TODAY: the pieces of the repo (takes 2 and 4), a join of the upper run {ps.SEAM_RIGHT_L} L right of the knight (proof_second.py's), which brings two of take 2's squat slabs into the window. "
               f"TAKE 13: the same window, the upper run moved along so that the group's first column lies {GROUP_RIGHT_L} L right of the knight; the left wall there is take 14's (page 2). The corner's own piece is not laid on these stills (proof_third.py's `measure` lays the two runs alone)."),
              ('THE TREE', f"{here}. The bodies and the approved picture (sha256 {appr_sha}) are as this commit holds them, read from its own store where the sparse tree lays no file, none fetched."),
              ('MEASURED BY THIS SCRIPT (asserted before a page is written)', "Each take on disk is the take named (sha256). Every still is laid and proved as proof_third.py's `measure` proves it (the camera's two lines as drawn, the run's depth, the foot's reach, the ground's share of the window). "
               "The still with the group kept whole differs from the still as cut today, and only inside the outlines' box. BY THE MAKING, not by a proof: that a px laid inside an outline is the take's own. "
               "NOT MEASURED: how tall each stone is against its width (read by eye, below); whether the group reads as the approved picture's; whether the upper run of take 13 and the sides read as one wood."),
              slabs,
              ('SEEN ON THIS PAGE, AND THE PICKS ASKED OF THE LEAD', faults),
              ('THE MARGINS', "Beside each still of the corner and of the group one tick: THE UPPER LINE (no body passes it).")]
    blocks = [(f"TAKE 2 (today's upper run) AND TAKE 13 (new), as the tool gave them, at {RUNS_AT} of their px",
               [[("TAKE 2, TODAY'S UPPER RUN: its squat slabs stand alone or in twos at the foot of the trees.", take_pic(TAKE2, RUNS_AT), [])], [("TAKE 13, NEW: one group of three standing stones beside cut blocks in its second strip; no other stone.", take_pic(TAKE13, RUNS_AT), [])]]),
              ("THE APPROVED PICTURE'S LOWER LEFT (key LA2), px untouched, and TAKE 13'S GROUP",
               [[("Approved by Brandon: the standing stones and the low ruined wall. The group is held against it.", stones, []), ("TAKE 13, the group as the tool gave it, on grey.", group_take, [])]]),
              (f"THE UPPER LEFT CORNER AT THE GAME'S OWN PX, 100 percent, {CORNER[1]}",
               [[("TODAY (takes 2 and 4): squat slabs in the upper run and in the left wall.", corner_cut('today'), [])],
                [("TAKE 13 CUT AS THE SCRIPT CUTS TODAY (over take 14's left wall): the two tall stones cut off level and gone into the dark.", corner_cut('take13_as_cut_today'), [])],
                [("TAKE 13, THE GROUP KEPT WHOLE (a look alone; the same still with the take's own px laid inside two outlines).", corner_cut('take13_group_whole'), [])]]),
              ("THE GROUP AT TWICE THE GAME'S PX", [[("AS THE SCRIPT CUTS TODAY.", group_cut('take13_as_cut_today'), [])], [("KEPT WHOLE.", group_cut('take13_group_whole'), [])]])]
    numbers = {'sheet': T, 'row': 'O1735', 'tree': here, 'model': MODEL, 'takes_made_for_this_sheet': 0,
               'take_13': {'file': 'assets-src/walls-la2/' + TAKE13, **file13, 'prompt': 'assets-src/walls-la2/' + TAKE13_PROMPT, 'prompt_sha256': shas[TAKE13_PROMPT],
                           'inputs_in_order': ['assets-src/walls-la2/' + TAKE13_INPUTS[0], 'assets-src/walls-la2/' + TAKE13_INPUTS[1], TAKE13_INPUTS[2]], 'inputs_sha256': [shas[TAKE13_INPUTS[0]], shas[TAKE13_INPUTS[1]], appr_sha],
                           'made_STATED': TAKE13_MADE, 'cut_into_the_repo': False, 'cut_in_scratch': True},
               'take_14': {'file': 'assets-src/walls-la2/' + TAKE14, **file14, 'prompt': 'assets-src/walls-la2/' + TAKE14_PROMPT, 'prompt_sha256': shas[TAKE14_PROMPT],
                           'inputs_in_order': ['assets-src/walls-la2/' + TAKE14_INPUTS[0], TAKE14_INPUTS[1]], 'inputs_sha256': [shas[TAKE14_INPUTS[0]], appr_sha],
                           'made_STATED': TAKE14_MADE, 'cut_into_the_repo': False, 'cut_in_scratch': True, 'turned_over_for_the_cut_and_turned_back': True},
               'the_view': {'field_zoom_start': start, 'camera_wall_overscan_L': over, 'shape': p3.SHAPE, 'from': 'tests/world/floors/rim-shown.test.ts'},
               'made': made, 'read': read, 'the_whole_length': {k: v for k, v in whole.items() if k != 'stills'},
               'picks': {'T14_DROP': {k: [list(s) for s in v] for k, v in T14_DROP.items()}, 'T14_HOLD_FROM': T14_HOLD_FROM, 'T14_HOLD_LESS': T14_HOLD_LESS, 'GROUP_PIECE': GROUP_PIECE, 'GROUP_COLS': list(GROUP_COLS),
                         'STONES': [[list(c) for c in poly] for poly in STONES], 'GROUP_RIGHT_L': GROUP_RIGHT_L, 'CORNER': list(CORNER), 'CORNER_BOX': list(CORNER_BOX), 'GROUP_ROOM': GROUP_ROOM, 'GROUP_ROWS': list(GROUP_ROWS),
                         'WALL': list(WALL), 'GREY': list(GREY), 'CLOSE_WALL': list(CLOSE_WALL), 'LONG_WALL': list(LONG_WALL), 'STRIPS_AT': STRIPS_AT, 'TAKES_AT': TAKES_AT, 'RUNS_AT': RUNS_AT, 'FOOT_ROOM': FOOT_ROOM,
                         'STONES_BOX': list(STONES_BOX), 'LENGTH_COLS': LENGTH_COLS, 'LIT_L': LIT_L},
               'pages': []}
    probe = p11.ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def fits(bl):
        wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in bl for row in rows)
        for heading, _ in bl: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
    blocks4, blocks = blocks[:1], blocks[1:]
    fits(blocks)
    p35.page(f"{T}: THE SQUAT SLABS' CURE, ONE NEW TAKE EACH. Page 1: TAKE 13, THE UPPER RUN ANEW WITH THE ONE GROUP OF STANDING STONES, cut in scratch alone as the script cuts today and with the group kept whole, beside today's upper run and the lower left of the approved picture", under_t, legend, blocks,
             f"{T}, take 13, the upper run anew with one group of standing stones, as cut today and kept whole", numbers)
    # PAGE 2: THE LEFT SIDE
    words = (('left_today', "THE LEFT WALL as it is cut today (take 4): its squat slab."), ('left_take14', "THE LEFT WALL OF TAKE 14, cut in scratch: no stone."))
    legend2 = [('WHAT THIS PAGE IS', f"Page 2 of {n_pages} of the seventeenth sheet, row O1735, a WORKING LOOK ONLY: THE LEFT SIDE ANEW WITH NO STONE (take 14), the cure of take 4's squat slabs by one new take (the lead's fb96 (3), fb97 (4)), cut IN SCRATCH ALONE. NOT APPROVED."),
               ('TAKE 14, THE LEFT SIDE ANEW', f"{TAKE14}, the tool's file, bytes untouched: {file14['px'][0]}x{file14['px'][1]} RGBA, {file14['bytes']:,} B, sha256 {file14['sha256']}. Generated {TAKE14_MADE} (my record's stamp), model {MODEL}, ONE call. "
                f"Its prompt whole: {TAKE14_PROMPT} (sha256 {shas[TAKE14_PROMPT]}). Its inputs, in order: {TAKE14_INPUTS[0]} (sha256 {shas[TAKE14_INPUTS[0]]}), then the approved picture (key LA2)."),
               ('TAKE 14 CUT', "As takes 12 and 15 of the right side were (proof_fifteenth.py's `cut_of`), which cuts a RIGHT side: so the take is turned over left for right into scratch, cut, and its pieces turned back; no px changes by the turning (asserted px for px). "
                f"THE FOOT HELD, by script, nothing painted: to {next(iter(M14['held'].values()))['held_to_px']} px before the cut, take 12's two figures of the hold. {drawn(M14['held'])} "
                f"DROPPED: {sum(len(v) for v in T14_DROP.values())} stretches ({dropped}; rows of the take, read by eye), where a trunk or a root crosses the line or lies on it. "
                f"The take's own leaves of a free stretch are laid there ({', '.join(f'{n}: {v} parts' for n, v in sorted(n_laid.items()))}; laid a second time: {twice}); the whole foot waved; the run into the dark over {M14['as_cut']['into_the_dark_over_this_share_of_the_depth']} of its depth; "
                f"ONE figure {M14['the_lightness']['one_figure_on_every_px']} on every px, the colour kept."),
               ('THE VIEW', f"field_zoom_start {start}, {WALL[1]}, the knight against the left line; the upper run is not in this window."),
               ('MEASURED BY THIS SCRIPT (asserted before a page is written)', f"Held, take 14 reads on the same two lines as before and its foot reaches no further than its hold. AS CUT: THE FEET are {list(M14['as_cut']['the_feet_depth_px'].values())} px deep, "
                f"NO DEEPER THAN THE LEFT SIDE'S TODAY {list(L['the_feet_depth_px'].values())} px; THE RUN is {M14['the_run']['depth_L']} L deep, today's; ITS MEAN LIGHTNESS as cut is {M14['the_lightness']['take_11s_runs_as_cut']} of 255, today's {M14['the_lightness']['the_left_sides_runs_as_cut']} "
                f"(within make.py's LIGHT_NEAR {mk.LIGHT_NEAR}); THE LONGEST STRAIGHT STRETCH of a foot's outline is {[v['as_cut'] for v in M14['as_cut']['longest_straight_stretch_of_the_whole_foots_outline_px'].values()]} px, none longer than one L. "
                f"WRITTEN, NOT ASSERTED. THE FOOT'S REACH ALONG THE RUN, px at 5, 25, 50, 75, 95 and 100 of 100 rows: take 14 as the tool gave it {pct({n: v['the_foot_as_the_tool_gave_it'] for n, v in sorted(M14['held'].items())})}; as cut {pct(M14['as_cut']['the_feet_along_the_run'])}; today's left side {pct(L['the_feet_along_the_run'])}. "
                f"MEAN LIGHTNESS of 255 as drawn, within {LIT_L} L past the line: today's left wall {lt['left_today']}, take 14's {lt['left_take14']}. NOT MEASURED: whether take 14 reads as one wood with the right wall and the upper run; how much bark stands at the line."),
               slabs,
               ('SEEN ON THIS PAGE', seen_left),
               ('THE MARGINS', "Over each strip and each wall one tick: THE LINE (no body passes it). Beside a strip of take 14, ticks where a dropped stretch begins and ends.")]
    blocks2 = [("THE TAKES AS THE TOOL GAVE THEM, and take 14's strips",
                [[(f"TAKE 4, TODAY'S LEFT SIDE: its squat slabs. At {TAKES_AT} of its px.", take_pic(TAKE4, TAKES_AT), []), (f"TAKE 14, NEW: no stone. At {TAKES_AT} of its px.", take_pic(TAKE14, TAKES_AT), [])]
                 + [(f"14, strip {n}: {'AS CUT' if i else 'BEFORE'}. At {STRIPS_AT}.", strip_pic(n, i), []) for n in ('a', 'b') for i in (0, 1)]]),
               ("THE LEFT WALL ABOUT THE KNIGHT: at 100 percent, and a longer stretch at one px of two",
                [[(w, wall_cut(k, CLOSE_WALL, 1), []) for k, w in words] + [(w, wall_cut(k, LONG_WALL, 0.5), []) for k, w in (('left_today', "TODAY (take 4), the longer stretch."), ('left_take14', "TAKE 14, the longer stretch."))]])]
    fits(blocks2)
    p35.page(f"{T}, page 2: TAKE 14, THE LEFT SIDE ANEW WITH NO STONE, cut in scratch alone, beside the left side as it is cut today", under_t, legend2, blocks2,
             f"{T}, second page, take 14, the left side anew with no stone, beside the left side of today", numbers)
    # PAGE 3: TAKE 14'S WALL DOWN ITS WHOLE LENGTH
    lx = whole['line_x']; tall = whole['the_window_is_L_tall']; from_L = lambda j: round(j * tall, 1)
    length_pic = lambda j: p1.margins(whole['stills'][j].crop((0, 0, LENGTH_COLS, whole['stills'][j].height)), [lx], [])
    blocks3 = [(f"THE LEFT WALL OF TAKE 14, STILLS 1 TO {n_len}, 100 percent",
                [[(f"Still {j + 1} of {n_len}: {from_L(j)} L to {from_L(j + 1)} L of the length, the window's left {LENGTH_COLS} columns, its whole height.", length_pic(j), []) for j in range(n_len)]])]
    legend3 = [('WHAT THIS PAGE IS', f"Page 3 of {n_pages} of the seventeenth sheet, row O1735, a WORKING LOOK ONLY: THE LEFT WALL OF TAKE 14 down its whole length at the game's own size on the upright phone: "
                f"its {len(whole['pieces'])} pieces ({', '.join(whole['pieces'])}) one after the other, joined level as every side's are today, {whole['the_walls_pieces_once_each_L']} L in all, after which the wall begins anew. "
                f"The window ({WALL[1]}) is {tall} L tall at field_zoom_start {start}: so {n_len} stills, each the same window with the wall alone moved on by one window's height; the first is page 2's own. "
                "The ground and the bodies are the same in each (a still, not a walk). Read from left to right as from the top down. NOT APPROVED."),
               ('MEASURED BY THIS SCRIPT (asserted before the page is written)', "Each still is laid and proved as page 2's wall is (proof_third.py's `measure`); no two stills are equal. "
                + ' '.join(f"Still {j + 1}: the foot reaches {whole['read'][j]['the_left_foots_reach_read_L']} L, shut {whole['read'][j]['the_foot_is_shut_this_far_inside_the_line_L']} L inside the line." for j in range(n_len))
                + " NOT MEASURED: whether trees alike one above another read as one tree copied; whether a join shows (seen, below)."),
               ('SEEN ON THIS PAGE', seen_length),
               slabs,
               ('THE MARGINS', "Over each still one tick: THE LINE (no body passes it).")]
    fits(blocks3)
    p35.page(f"{T}, page 3: THE LEFT WALL OF TAKE 14 DOWN ITS WHOLE LENGTH at the game's own size on the upright phone, {n_len} stills", under_t, legend3, blocks3,
             f"{T}, third page, the left wall of take 14 down its whole length at the game's own size, stills 1 to {n_len}", numbers)
    # PAGE 4: THE TWO TAKES OF THE UPPER RUN AS THE TOOL GAVE THEM
    legend4 = [('WHAT THIS PAGE IS', f"Page 4 of {n_pages} of the seventeenth sheet, row O1735, a WORKING LOOK ONLY: TAKE 2 (today's upper run) AND TAKE 13 (new, page 1's) as the tool gave them, their px untouched but for the one resizing to "
                f"{RUNS_AT} of their px, on grey. They stood on page 1 until, with the list of what is seen, that page passed the bytes a page is held under; so they stand here. NOT APPROVED."),
               ('TAKE 13', f"{TAKE13}, sha256 {file13['sha256']}; its prompt, its inputs, its cut and what is seen of it stand on page 1."),
               slabs]
    fits(blocks4)
    p35.page(f"{T}, page 4: TAKES 2 AND 13 OF THE UPPER RUN AS THE TOOL GAVE THEM", under_t, legend4, blocks4,
             f"{T}, fourth page, takes 2 and 13 of the upper run as the tool gave them", numbers)
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1)
    written = {os.path.basename(p['file']) if isinstance(p, dict) and 'file' in p else str(p) for p in numbers['pages']}
    stale = sorted(f for f in os.listdir(OUT) if 'rim of trees and roots, seventeenth sheet' in f and f.endswith('.jpg') and not any(f in w or w in f for w in written))
    print(json.dumps({'pages': numbers['pages'], 'made': made, 'FORMER_PAGES_OF_THIS_SHEET_TO_TAKE_OUT_BY_HAND': stale}))


if __name__ == '__main__':
    main()
