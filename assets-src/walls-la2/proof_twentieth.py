#!/usr/bin/env python3
"""assets-src/walls-la2/proof_twentieth.py: THE TWENTIETH WORKING SHEET OF LAND 2'S RIM: THE GROUP OF STANDING STONES
KEPT WHOLE IN THE UPPER RUN'S CUT, AND WHAT THE TOP STRIP COVERS OF ITS TALLEST STONE IN THE FOUR WINDOWS (row O1735;
the lead's fb100 of Dec 13, 2026, 1:46 AM MT, (2): "THE GROUP KEPT WHOLE (your pick 2): YES as a working look in
scratch. ... The outline in make.py is yours with floor reader 2; whether the games draw takes a runs depth from its
piece is read before that cut ... ONE thing on the sheet of that cut: what the top strip covers of the tallest stone
at the upper wall in each of the four windows (0.146 L on the computer by your figure)." His bar: "working looks, not
approved; nothing in a pack, no key, no file of src before the look sample is approved; takes counted in your record").

  RIM_TWENTIETH_SCRATCH=<an empty folder> python3 -B assets-src/walls-la2/proof_twentieth.py
  RIM_TWENTIETH_SCRATCH=<an empty folder> RIM_TWENTIETH_LOOK=<a folder> python3 -B assets-src/walls-la2/proof_twentieth.py

A WORKING LOOK ONLY. Nothing is cut into a piece of the repo, no key, nothing in a pack, no piece of make.py and no
file of src moves; no look is finished before Brandon has approved the look sample. NO TAKE WAS MADE FOR THIS SHEET:
take 13 (the seventeenth sheet's) and take 17 (the nineteenth's) are cut anew in scratch.

THE SCRATCH FOLDER (K1's word of Dec 13, 2026, 2:03:23 AM MT: "the pieces of a run lie under your clones own ignored
out folder, in ONE folder ... The script removes nothing there itself"): the cut pieces are written there and LEFT
there; this script takes no file out, of that folder or of any other. It asks the folder empty before it begins; the
pieces are taken out by hand after the run, each by its whole path.
THE SECOND FORM (RIM_TWENTIETH_LOOK): a first look for the builder alone. The same cut and the same stills, proved the
same way; no page and no record are written; the stills' cuts are written as they are into the folder named, for the
builder's eye to write what is seen (the faults' file) before the pages are made.

WHAT IT DOES, by script, nothing painted:
 - TAKE 13, THE UPPER RUN, cut as make.py cuts the upper run today (`cut_take`, into the rim's one dark), its pieces
   in scratch. As that cut reads, a run is as deep as the shallowest strip's rows that are solid from end to end and
   goes into the dark over TOP_SHARE of that depth: A STANDING STONE TALLER THAN THE RUN IS CUT OFF LEVEL AT THE RUN'S
   OUTER EDGE, AND WHAT IS LEFT OF IT GOES INTO THE DARK (the seventeenth sheet).
 - THE GROUP KEPT WHOLE IN THE CUT, A PIECE AND NO LONGER AN OVERLAY: the piece of the strip that holds the group
   (GROUP_PIECE) is made DEEPER than the other two: as deep as the tallest stone stands past the line. Its rows
   nearest the line are the run as cut, px for px. Inside the two outlines read by eye (STONES, PICK 1) every solid px
   of the take is laid as the take has it, out of the dark; past the run's outer edge the piece is clear but for
   those px (its clear px hold the rim's dark at alpha 0, so that a resizing draws no pale edge). THE HEAD IS WHOLE:
   the seventeenth sheet's look ended at the first row make.py reads as the strip's (ROW_ON) and so took the tallest
   stone's uppermost rows off level; here the outline's solid px stand up to the stone's own first row.
   Every still lays it as every piece of the upper run is laid (proof_third.py's `lay`: each piece by its own depth,
   its last row on the line), as the game's draw lays a run's pieces each by its own frame (src/world/floors/walls.ts
   l.374 to l.381; read, held by no test).
 - THE LEFT WALL on these stills is take 17's, its joins lapped (the nineteenth sheet; PICK 3), cut by that sheet's
   own `cut17`.
 - THE FOUR WINDOWS (config/showcase.json), the knight in the upper left corner, the camera's own lines at the data's
   start (the rows of tests/world/floors/rim-shown.test.ts): each laid twice, the group cut off level and kept whole.
   The upper run is moved along so that the group's first column lies GROUP_RIGHT_L right of the knight (PICK 2).
   THE TOP STRIP is not drawn by these stills; its foot is the test's row (`strip`), marked in the margin, and shown
   a second time beside it with the rows it covers laid under flat grey (a mark by script, not the game's strip).
PROVED before a page is written: each take on disk is the take named (sha256); the deeper piece's rows nearest the
line are the run as cut but inside the outlines, where they are the take's own; past the run's outer edge it holds
nothing but the outlines' solid px; every still is laid and proved as proof_third.py's `measure` proves it; in every
window, above the run's outer edge, the two stills differ only in the two stones' columns; the stone's first row read
on the still is the row asked; what the strip covers, read on the still, is what the test's row gives. Written, not
asserted: the px that differ under the run's outer edge (the deeper piece is brought to the still's px by a resizing
of its own); the figures at a start of the view of 1, from the test's rows, on no still.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True
_spec = importlib.util.spec_from_file_location('rim_nineteenth', os.path.join(HERE, 'proof_nineteenth.py'))
p19 = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(p19)
p17, p16, p15 = p19.p17, p19.p16, p19.p15
p14, p13, p11, p6, p3, mk, p1, p25, p35 = p15.p14, p15.p13, p15.p11, p15.p6, p15.p3, p15.mk, p15.p1, p15.p25, p15.p35
ps = p3.ps
MODEL = p6.MODEL
FAULT = os.path.join(HERE, 'twentieth-sheet-faults.txt')
RECORD = 'twentieth-sheet.json'
APPROVED = p15.APPROVED
TAKE13, TAKE13_SHA = p17.TAKE13, p17.TAKE13_SHA
TAKE17, TAKE17_SHA = p19.TAKE17, p19.TAKE17_SHA
GROUP_PIECE = p17.GROUP_PIECE           # the strip of take 13 that holds the group
GROUP_COLS = p17.GROUP_COLS             # columns of take 13 from the group's first stone to its last, read by eye (the seventeenth sheet's)
# PICKS (PLAN.md draws no rim of land 2; each a WORKING PICK under the lead's pr247 (1), to be read by floor reader 2)
# PICK 1: THE OUTLINES of the two stones that reach into the run's dark are the seventeenth sheet's own (px of take
# 13, column and row, read by eye at four times the take's px), and inside them ONLY THE TAKE'S SOLID PX count
# (make.py's SOLID_FROM, its own word for a solid px): so the outline's flat upper edge takes nothing in that the
# take does not hold, and the stone's head ends where the take's does. PLAN.md is silent on land 2's rim; the pick
# rests on the lead's fb100 (2): "The outline in make.py is yours with floor reader 2". UNLIKE the seventeenth sheet's
# look, nothing is cleared above the strip's first row. TO UNDO: lay the pieces as cut (`top`) in the deeper piece's
# place (`whole`): the stones are cut off level at the run's outer edge as on the seventeenth sheet.
STONES = p17.STONES
# PICK 2: the group's first column lies this far right of the knight in every window, so that the whole group stands
# in the upright phone's window too (the seventeenth sheet had it further right, on the computer alone). The plan's
# files give no place for the group; the lead's fb96 (5) leaves the place to me. TO UNDO: p17.GROUP_RIGHT_L.
GROUP_RIGHT_L = 2.0
# PICK 3: the left wall on these stills is take 17's, its joins lapped: my pick (1) of the nineteenth sheet, held by
# the lead's fb101 (3) ("Take 17 lapped is the WORKING left side in scratch"). TO UNDO: make.json's own left side.
WINDOWS = (('wide', 'Computer 16:9'), ('ipad', 'iPad 4:3'), ('phoneUpright', 'Upright phone 9:19.5'), ('phoneSideways', 'Sideways phone 19.5:9'))
AT = 'the upper left corner'
ROUND = 2                   # of 255, a channel a px: two stills differ at a px where they differ by more
GROUP_ROOM, GROUP_ROWS = p17.GROUP_ROOM, p17.GROUP_ROWS     # the group at twice the px: px either side, rows above the line and under it (the seventeenth sheet's)
CLOSE = WINDOWS[0]          # the window of the close view
CROP_RIGHT_L = 0.6          # a corner's cut ends this far right of the group's last column ...
CROP_UNDER_L = 1.3          # ... and this far under the upper line
GREY = p15.GREY
STONES_BOX = p17.STONES_BOX             # the approved picture's lower left, its px untouched
PHONES_SPLIT = '== THE PHONES =='       # in the faults' file: what stands after this line is written on the second page
NAME_MOST = 235             # letters of a page's name: with its size and its ending a file's name stays under 255
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, twentieth sheet"
NOT_YET = 'NOT YET WRITTEN: this page is a first look for the builder alone and goes to nobody.'


def sha(b): return hashlib.sha256(b).hexdigest()


def cut13_whole(make, scratch):
    """Take 13 cut as make.py cuts the upper run today, its pieces in scratch (the take itself is read where it lies,
    no copy); then THE DEEPER PIECE of the group's strip (the docstring). Returns the cut, the cut with the deeper
    piece in the group's place, the take's file, and what was made."""
    src = os.path.join(HERE, TAKE13)
    raw = open(src, 'rb').read(); assert sha(raw) == TAKE13_SHA, 'take 13 on disk is not the take named'
    was = mk.HERE
    try:
        mk.HERE = scratch                       # cut_take writes its pieces beside the name it is given: an absolute name is read where it lies
        top = mk.cut_take(src, 'run13', False, make['px_to_one_L'], make['the_dark'])
    finally:
        mk.HERE = was
    top['source']['file'] = 'assets-src/walls-la2/' + TAKE13
    for p in top['pieces']: p['run'], p['foot'] = os.path.join(scratch, p['run']), os.path.join(scratch, p['foot'])
    take = np.asarray(Image.open(io.BytesIO(raw)).convert('RGBA'))
    k = [p['name'] for p in top['pieces']].index(GROUP_PIECE); p = top['pieces'][k]
    x0, x1 = top['columns_of_the_take']; r_top, line = p['rows_of_the_take'][0], p['line']; D = top['the_run']['depth_px']
    dark_to = line - D + int(np.ceil(mk.TOP_SHARE * D))         # the first row of the take on which the cut of today lays no dark
    assert all(max(y for _, y in poly) <= dark_to + 4 for poly in STONES), 'an outline ends under the dark'
    m = Image.new('L', (take.shape[1], take.shape[0]), 0); d = ImageDraw.Draw(m)
    for poly in STONES: d.polygon(list(poly), fill=255)
    M = (np.asarray(m) > 0) & (take[..., 3] >= mk.SOLID_FROM)
    M[dark_to:] = False                                         # under the dark the run as cut is the take's own already
    rows = np.nonzero(M.any(1))[0]; cols = np.nonzero(M.any(0))[0]
    y0, c0, c1 = int(rows.min()), int(cols.min()), int(cols.max()) + 1
    assert x0 <= c0 and c1 <= x1, 'an outline leaves the columns cut'
    assert y0 < line - D, 'no stone stands past the run\'s outer edge: nothing to keep whole'
    if k: assert top['pieces'][k - 1]['rows_of_the_take'][1] <= y0, 'the stone\'s head reaches into the strip above'
    run = np.asarray(Image.open(p['run']).convert('RGBA')); assert run.shape == (D, x1 - x0, 4), run.shape
    piece = np.zeros((line - y0, x1 - x0, 4), np.uint8); piece[..., :3] = np.asarray(make['the_dark'], np.uint8)
    piece[-D:] = run
    inside = M[y0:line, x0:x1]
    piece[inside] = np.concatenate([take[y0:line, x0:x1, :3][inside], np.full((int(inside.sum()), 1), 255, np.uint8)], 1)
    to = os.path.join(scratch, f'run13_{GROUP_PIECE}_whole.png'); Image.fromarray(piece, 'RGBA').save(to)
    back = np.asarray(Image.open(to)); assert np.array_equal(back, piece)
    # PROVED ON THE PIECE
    low = back[-D:]; in_low = inside[-D:]
    assert np.array_equal(low[~in_low], run[~in_low]), 'outside the outlines the deeper piece\'s rows nearest the line are not the run as cut'
    assert np.array_equal(low[in_low][:, :3], take[line - D:line, x0:x1, :3][in_low]) and (low[in_low][:, 3] == 255).all(), 'inside the outlines a px is not the take\'s own'
    up = back[:-D]; in_up = inside[:-D]
    assert (up[~in_up][:, 3] == 0).all() and (up[in_up][:, 3] == 255).all() and np.array_equal(up[in_up][:, :3], take[y0:line - D, x0:x1, :3][in_up]), 'past the run\'s outer edge the deeper piece holds more than the outlines\' solid px'
    assert in_up.any() and in_low.any()
    cut = make['px_to_one_L']
    fact = {'the_group_stands_in_piece': p['name'], 'the_takes_columns_of_the_group': list(GROUP_COLS), 'the_takes_columns_of_the_two_stones': [c0, c1],
            'the_strips_first_row_by_make_py': r_top, 'the_tallest_stones_first_solid_row': y0, 'the_line': line,
            'the_seventeenth_sheets_look_took_off_level_rows': max(r_top - y0, 0), 'solid_px_of_the_outlines_in_those_rows': int(M[y0:max(r_top, y0)].sum()),
            'the_run_as_cut_px': D, 'the_run_as_cut_L': round(D / cut, 4), 'the_cut_lays_dark_down_to_row': dark_to,
            'the_deeper_piece_px': [x1 - x0, line - y0], 'the_deeper_piece_is_deep_L': round((line - y0) / cut, 4), 'the_other_pieces_are_deep_px': D,
            'the_tallest_stone_stands_past_the_line_px': line - y0, 'the_tallest_stone_stands_past_the_line_L': round((line - y0) / cut, 4),
            'of_it_past_the_runs_outer_edge_px': line - D - y0, 'of_it_past_the_runs_outer_edge_L': round((line - D - y0) / cut, 4),
            'px_of_the_take_inside_the_outlines': int(M.sum()), 'of_them_past_the_runs_outer_edge': int(in_up.sum()), 'of_them_in_the_dark_as_cut_today': int(in_low.sum()),
            'the_deeper_piece_sha256': sha(open(to, 'rb').read()), 'the_deeper_piece_bytes': os.path.getsize(to), 'one_L_is_px_of_the_take': cut}
    whole = {**top, 'pieces': [({**q, 'run': to} if q['name'] == GROUP_PIECE else q) for q in top['pieces']]}
    return top, whole, {'px': [int(take.shape[1]), int(take.shape[0])], 'bytes': len(raw), 'sha256': TAKE13_SHA}, fact, (k, x0, y0, c0, c1, line, D)


def covered(win, sA, sB, row, top, geo, seam, shown_rows, Wn):
    """ONE WINDOW: the two stills held against one another and what the top strip covers of the tallest stone, read on
    the still with the group kept whole. Returns the facts and the group's columns of the still."""
    k, x0, y0, c0, c1, line, D = geo
    stills_A, line_x, line_y, _, pxl, knight, _ = sA
    A, B = np.asarray(stills_A['run']).astype(int), np.asarray(sB[0]['run']).astype(int)
    assert sB[1:3] == (line_x, line_y) and sB[4] == pxl, (win, 'the two stills are not of one window')
    cut = top['px_to_one_L']; scale = pxl / cut
    edge = line_y - max(1, round(D * scale))                     # the run's outer edge as `lay` lays a piece as cut
    top_asked = line_y - max(1, round((line - y0) * scale))      # the deeper piece's first row as `lay` lays it
    long_L = top['the_run']['length_L']; at0 = -(knight[0] / pxl + seam); n = ps.ORDER.index(k)
    a, b = round((n * long_L - at0) * pxl), round(((n + 1) * long_L - at0) * pxl); sx = (b - a) / top['the_run']['length_px']
    at = lambda c: round(a + (c - x0) * sx)
    box, stone = (at(GROUP_COLS[0]), at(GROUP_COLS[1])), (at(c0), at(c1))
    assert 0 <= box[0] and box[1] <= A.shape[1], (win, 'the group is not whole in the window', box, A.shape)
    assert top_asked >= 0, (win, 'the window\'s upper edge cuts the stone')
    pad = ps.NEAR_PX + int(np.ceil(3 * max(scale, 1)))           # a resizing spreads a px over so many
    diff = np.abs(A - B).max(2) > ROUND
    up = diff[:edge]; assert up.any(), (win, 'above the run\'s outer edge the group kept whole is the group cut off level')
    ys, xs = np.nonzero(up)
    assert stone[0] - pad <= xs.min() and xs.max() < stone[1] + pad, (win, 'above the run\'s outer edge the stills differ outside the two stones\' columns', int(xs.min()), int(xs.max()), stone)
    top_read = int(ys.min()); assert abs(top_read - top_asked) <= ps.NEAR_PX + 1, (win, 'the stone\'s first row as drawn is not the row asked', top_read, top_asked)
    strip_px = row['strip'] * pxl; stone_L = (line - y0) / cut
    cov_L = (strip_px - top_read) / pxl; by_rows = stone_L - (row['up'] - row['strip'])
    assert abs(cov_L - by_rows) <= (ps.NEAR_PX + 2) / pxl, (win, 'what the strip covers as drawn is not what the test\'s row gives', cov_L, by_rows)
    low = diff[edge:].copy(); far = low.copy(); far[:, max(stone[0] - pad, 0):stone[1] + pad] = False
    worst = int(np.abs(A - B).max(2)[edge:][far].max()) if far.any() else 0
    at_1 = next(r for r in shown_rows if r['start'] == 1)
    pxl_1 = Wn / at_1['w']; cov_1 = stone_L - (at_1['up'] - at_1['strip'])
    fact = {'one_L_is_px_of_the_still': round(pxl, 3), 'the_left_line_is_column': line_x, 'the_upper_line_is_row': line_y, 'the_top_strips_foot_is_row': round(strip_px),
            'the_top_strip_covers_the_windows_upper_L': round(row['strip'], 4), 'the_window_shows_past_the_upper_line_L': round(row['up'], 4), 'of_it_under_the_strips_foot_L': round(row['up'] - row['strip'], 4),
            'the_runs_outer_edge_is_row': edge, 'the_tallest_stones_first_row_asked': top_asked, 'the_tallest_stones_first_row_read': top_read,
            'the_tallest_stone_stands_past_the_line_L': round(stone_L, 4), 'the_tallest_stone_stands_past_the_line_px_of_the_still': line_y - top_read,
            'THE_TOP_STRIP_COVERS_OF_THE_TALLEST_STONE_px': round(strip_px - top_read, 1), 'THE_TOP_STRIP_COVERS_OF_THE_TALLEST_STONE_L': round(cov_L, 3), 'by_the_tests_row_L': round(by_rows, 3),
            'that_share_of_the_stone': round(cov_L / stone_L, 3), 'of_the_stone_shown_under_the_strip_L': round(stone_L - cov_L, 3),
            'the_groups_columns_of_the_still': list(box), 'the_two_stones_columns_of_the_still': list(stone), 'the_groups_first_column_right_of_the_knight_L': round((box[0] - knight[0]) / pxl, 3),
            'px_that_differ_above_the_runs_outer_edge': int(up.sum()), 'px_that_differ_under_it_in_the_stones_columns': int(low.sum() - far.sum()),
            'px_that_differ_under_it_elsewhere_WRITTEN_NOT_ASSERTED': int(far.sum()), 'the_greatest_difference_there_of_255': worst,
            'at_a_start_of_1_BY_THE_TESTS_ROW_ON_NO_STILL': {'one_L_is_px': round(pxl_1, 3), 'the_top_strip_covers_the_windows_upper_L': round(at_1['strip'], 4), 'the_window_shows_past_the_upper_line_L': round(at_1['up'], 4),
                                                             'THE_TOP_STRIP_COVERS_OF_THE_TALLEST_STONE_L': round(cov_1, 3), 'px': round(cov_1 * pxl_1, 1)}}
    return fact, box


def lay_all(scratch):
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    make = json.load(open(os.path.join(HERE, 'make.json')))
    cutL = make['side_left']
    for d in (make, cutL):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    one_L = make['px_to_one_L']
    level17, lapped17, _, _, file17, light17, _, _, _ = p19.cut17(make, scratch)
    print('cut 17', light17, [p['foot_depth_px'] for p in lapped17['pieces']], flush=True)
    top, whole, file13, piece, geo = cut13_whole(make, scratch)
    print('cut 13', top['the_run'], piece, flush=True)
    share = level17['the_bark']['into_the_dark_over_this_share_of_the_depth']
    left = {**make, 'left': lapped17, 'picks': {**make['picks'], 'TOP_SHARE': share}}
    m_level = {**left, 'pieces': top['pieces'], 'the_run': top['the_run']}
    m_whole = {**left, 'pieces': whole['pieces'], 'the_run': top['the_run']}
    seam = round(GROUP_RIGHT_L - (ps.ORDER.index(geo[0]) * top['the_run']['length_L'] + (GROUP_COLS[0] - geo[1]) / one_L), 4)
    shown = json.load(open(os.path.join(ROOT, 'out/work/floors/rim-shown/RIM_SHOWN.json')))
    cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows']
    stills, facts, read, boxes = {}, {}, {}, {}
    was = ps.SEAM_RIGHT_L
    try:
        ps.SEAM_RIGHT_L = seam
        for win, name in WINDOWS:
            which = ((win, name, AT) + tuple(p11.SEAM_CORNER),)
            sA, rA, start, over = p3.measure(m_level, which)
            sB, rB, _, _ = p3.measure(m_whole, which)
            rows = [r for r in shown['rows'] if r['shape'] == p3.SHAPE and r['window'] == name and r['at'] == AT]
            row = next(r for r in rows if r['start'] == start)
            facts[win], boxes[win] = covered(win, sA[win], sB[win], row, {**top, 'px_to_one_L': one_L}, geo, seam, rows, cfg[win]['width'])
            stills[win] = {'level': sA[win][0]['run'], 'whole': sB[win][0]['run']}; read[win] = {'cut_off_level': rA[win], 'kept_whole': rB[win]}
            print(win, facts[win], flush=True)
    finally:
        ps.SEAM_RIGHT_L = was
    made = {'take_13': {'as_cut': {'the_run': top['the_run'], 'todays_upper_run': make['the_run'], 'the_feet_depth_px': {p['name']: p['foot_depth_px'] for p in top['pieces']},
                                   'the_lines': {p['name']: {k: p[k] for k in ('rows_of_the_take', 'top', 'line', 'foot_to')} for p in top['pieces']}, 'into_the_rims_one_dark': make['the_dark']},
                        'the_group_kept_whole': piece},
            'the_left_wall': {'take_17_lapped': {'the_run': lapped17['the_run'], 'pieces': [p['name'] for p in lapped17['pieces']], 'the_lightness': light17}},
            'a_join_of_the_upper_run_lies_right_of_the_knight_L': seam,
            'WHAT_THE_TOP_STRIP_COVERS_OF_THE_TALLEST_STONE': facts}
    return stills, facts, read, made, (file13, file17), here, (start, over), boxes


def main():
    OUT, scratch, look = os.environ.get('RIM_TWENTIETH_OUT') or os.path.join(HERE, 'proof'), os.environ.get('RIM_TWENTIETH_SCRATCH'), os.environ.get('RIM_TWENTIETH_LOOK')
    assert scratch, 'RIM_TWENTIETH_SCRATCH (an empty folder for the cut pieces; this script takes none out) must be named'
    assert os.path.isdir(scratch) and not os.listdir(scratch), ('RIM_TWENTIETH_SCRATCH is no folder or is not empty: the pieces of a former run lie there', scratch)
    p6.SCRATCH = scratch
    stills, facts, read, made, (file13, file17), here, (start, over), boxes = lay_all(scratch)
    P = made['take_13']['the_group_kept_whole']; C13 = made['take_13']['as_cut']

    def corner_cut(win, shut):
        f = facts[win]; still = stills[win]['whole']; pxl = f['one_L_is_px_of_the_still']
        w, h = min(still.width, boxes[win][1] + round(CROP_RIGHT_L * pxl)), min(still.height, f['the_upper_line_is_row'] + round(CROP_UNDER_L * pxl))
        c = still.crop((0, 0, w, h))
        if shut: ImageDraw.Draw(c).rectangle([0, 0, w - 1, f['the_top_strips_foot_is_row'] - 1], fill=GREY)
        return p1.margins(c, [f['the_left_line_is_column']], [f['the_top_strips_foot_is_row'], f['the_upper_line_is_row']])

    def group_cut(k):
        win = CLOSE[0]; f = facts[win]; ly = f['the_upper_line_is_row']; up, down = GROUP_ROWS; up = min(up, ly); box = boxes[win]
        c = stills[win][k].crop((box[0] - GROUP_ROOM, ly - up, box[1] + GROUP_ROOM, ly + down))
        return p1.margins(c.resize((c.width * 2, c.height * 2), Image.NEAREST), [], [(f['the_top_strips_foot_is_row'] - (ly - up)) * 2, up * 2])
    if look:        # A FIRST LOOK FOR THE BUILDER ALONE: the cuts as they are, no page, no record
        assert os.path.isdir(look), ('RIM_TWENTIETH_LOOK is no folder', look)
        for k in ('level', 'whole'): group_cut(k).save(os.path.join(look, f'look20_group_{k}.jpg'), quality=84)
        for win, _ in WINDOWS:
            for shut in (False, True): corner_cut(win, shut).save(os.path.join(look, f'look20_{win}_{"strip_shut" if shut else "as_laid"}.jpg'), quality=80)
        print(json.dumps({'A_FIRST_LOOK_NO_PAGE_WRITTEN': sorted(os.listdir(look)), 'made': made}))
        return

    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    appr_raw = p11.blob(APPROVED); appr_sha = sha(appr_raw)
    stones = Image.open(io.BytesIO(appr_raw)).convert('RGB').crop(STONES_BOX)
    take13 = Image.open(os.path.join(HERE, TAKE13)).convert('RGBA')
    gl = C13['the_lines'][GROUP_PIECE]
    group_take = p14.on_grey(take13.crop((GROUP_COLS[0] - 30, P['the_tallest_stones_first_solid_row'] - 12, GROUP_COLS[1] + 30, gl['foot_to'] + 8)), 1)
    faults = open(FAULT).read().strip() if os.path.exists(FAULT) else NOT_YET
    faults, _, seen_phones = faults.partition(PHONES_SPLIT); faults, seen_phones = faults.strip(), seen_phones.strip() or NOT_YET
    names = dict(WINDOWS); n_pages = 2
    G17 = json.load(open(os.path.join(HERE, 'proof', p17.RECORD)))['made']['take_13']['the_group']      # the seventeenth sheet's own record of its look
    F = lambda win: facts[win]; F1 = lambda win: facts[win]['at_a_start_of_1_BY_THE_TESTS_ROW_ON_NO_STILL']
    line_of = lambda win: (f"{names[win]} ({F(win)['one_L_is_px_of_the_still']} px to one L): the strip covers the window's upper {F(win)['the_top_strip_covers_the_windows_upper_L']} L of the {F(win)['the_window_shows_past_the_upper_line_L']} L it holds past the upper line; "
                           f"the stone's first row is row {F(win)['the_tallest_stones_first_row_read']} (asked {F(win)['the_tallest_stones_first_row_asked']}), the strip's foot row {F(win)['the_top_strips_foot_is_row']}: "
                           f"THE STRIP COVERS {F(win)['THE_TOP_STRIP_COVERS_OF_THE_TALLEST_STONE_L']} L ({F(win)['THE_TOP_STRIP_COVERS_OF_THE_TALLEST_STONE_px']} px, {F(win)['that_share_of_the_stone']} of the stone); {F(win)['of_the_stone_shown_under_the_strip_L']} L of it stand under the strip's foot.")
    line_1 = lambda win: f"{names[win]}: {F1(win)['THE_TOP_STRIP_COVERS_OF_THE_TALLEST_STONE_L']} L ({F1(win)['px']} px at {F1(win)['one_L_is_px']} px to one L; the strip {F1(win)['the_top_strip_covers_the_windows_upper_L']} L of {F1(win)['the_window_shows_past_the_upper_line_L']} L)"
    slabs = ("THE SQUAT SLABS, NOT CURED IN THE REPO (the lead's fb96 (3): every sheet names them until they are cured)",
             "The squat slabs of the upper run (take 2) and of the left side (take 4) stand in the game's pieces as they stood: each alone at the foot of the trees, read as a gravestone. "
             "Their cure is shown as WORKING LOOKS IN SCRATCH alone: on this sheet take 13 in the upper run's place, its group kept whole, and take 17 lapped in the left side's (the nineteenth sheet; the lead's fb101 (3): the working left side in scratch). "
             "Nothing of it is cut into a piece of the repo before the lead's word and the look sample.")
    band = ("THE LOWER RUN'S LEVEL DARK BAND, NOT CURED (the lead's fb100 (4)(a): every sheet names it until it is cured)",
            f"Past the lower line the camera shows {over} L (camera_wall_overscan_L); under the lower run of take 16 (the eighteenth sheet) that stretch ends in one level dark band. RULED A FAULT. Its cure comes when the lower run is cut into a piece, on a sheet first: "
            "growth that goes on and darkens unevenly, a second, deeper row behind the line. The lower run is not on this sheet and is not cut into a piece of the repo with the band in sight.")
    under_t = f"WORKING pictures, not approved. No take made for this sheet: takes 13 and 17 (model {MODEL}) stand in the records of the sixteenth and the nineteenth; both cut in scratch alone; no key, nothing in a pack. Tree {here}."
    legend = [('WHAT THIS SHEET IS', "Row O1735, land 2's rim, a WORKING LOOK ONLY. The lead's fb100 (2): THE GROUP OF STANDING STONES KEPT WHOLE in the upper run's cut, as a working look in scratch, and ONE thing on the sheet of that cut: "
               f"what the top strip covers of the tallest stone at the upper wall in each of the four windows. This is page 1 of {n_pages}: the cut, the computer and the iPad; page 2: the two phones. "
               "NOTHING IS CUT INTO A PIECE OF THE REPO, NO KEY, NOTHING IN A PACK, no piece of make.py and no file of src moves. NOT APPROVED: no look is finished before Brandon has approved the look sample."),
              ('THE TAKES', f"NONE MADE FOR THIS SHEET. TAKE 13, the upper run with the one group: {TAKE13}, the tool's file, bytes untouched: {file13['px'][0]}x{file13['px'][1]} RGBA, {file13['bytes']:,} B, sha256 {file13['sha256']} (its prompt and inputs: the seventeenth sheet). "
               f"TAKE 17, the left side: {TAKE17}, sha256 {file17['sha256']} (the nineteenth sheet). Model {MODEL}."),
              ('THE CUT OF TODAY, AND THE GROUP KEPT WHOLE IN THE CUT, BY SCRIPT', f"make.py's `cut_take`, nothing painted, into the rim's one dark {C13['into_the_rims_one_dark']}: a run {P['the_run_as_cut_px']} px ({P['the_run_as_cut_L']} L) deep, dark over its outer {mk.TOP_SHARE}. "
               f"The group's tallest stone stands {P['the_tallest_stone_stands_past_the_line_px']} px ({P['the_tallest_stone_stands_past_the_line_L']} L) past the line: so, as the script cuts today, its upper {P['of_it_past_the_runs_outer_edge_px']} px are cut off level and what is left goes into the dark. "
               f"KEPT WHOLE: the piece of strip {GROUP_PIECE} is made {P['the_deeper_piece_px'][1]} px deep, the other two stay {P['the_other_pieces_are_deep_px']} px. Its {P['the_run_as_cut_px']} rows nearest the line are the run as cut, px for px; inside two outlines read by eye on the take at four times its px "
               f"(the two stones that reach into the dark; PICK 1) every solid px of the take is laid as the take has it: {P['px_of_the_take_inside_the_outlines']} px, {P['of_them_past_the_runs_outer_edge']} of them past the run's outer edge and {P['of_them_in_the_dark_as_cut_today']} where the cut of today lays dark. "
               "Past the run's outer edge the piece is clear but for those px. No px is painted and none blended in the piece; a still brings it to the window's px by one resizing, as every piece. "
               f"THE HEAD IS WHOLE: the seventeenth sheet's look ended at the strip's first row as make.py reads it (row {P['the_strips_first_row_by_make_py']}) and took the stone's uppermost {P['the_seventeenth_sheets_look_took_off_level_rows']} rows ({P['solid_px_of_the_outlines_in_those_rows']} solid px) off level; "
               f"so that sheet's {G17['the_tallest_stone_stands_past_the_line_px']} px ({G17['the_tallest_stone_stands_past_the_line_L']} L) and its {G17['of_the_tallest_stone_under_the_top_strip_L']} L under the strip on the computer were too little: the stone is {P['the_tallest_stone_stands_past_the_line_px']} px tall. The third stone and the cut blocks lie under the dark and are the run's own (the lead's fb100 (1): no take)."),
              ("WHAT THE TOP STRIP COVERS OF THE TALLEST STONE, THE FOUR WINDOWS", f"MEASURED on the stills, at the data's start of the view (field_zoom_start {start}). " + ' '.join(line_of(w) for w, _ in WINDOWS)
               + f" IN ALL FOUR the window shows {over} L past the upper line under the strip's foot (camera_wall_overscan_L; tests/world/floors/rim-shown.test.ts holds it), so what the strip covers is what the stone stands taller than {over} L. "
               "AT A START OF THE VIEW OF 1 (the nearer view; by the test's rows, on no still): " + '; '.join(line_1(w) for w, _ in WINDOWS)
               + ". THE STRIP IS NOT DRAWN by these stills: whether the game draws it shut or lets the field show through is not read here (UNKNOWN). The stills on the right lay its place under flat grey, a mark by script."),
              ("READ BEFORE THIS CUT: THE GAME'S DRAW (the lead's fb100 (2))", "A READ OF MINE of src/world/floors/walls.ts, l.374 to l.381, STATED until a test holds it (none does): every piece of a run is laid by ITS OWN frame's depth and anchor on the face line (f.hL, f.ay). "
               "So by this read one piece of the upper run may be deeper than the others, as here. ONE THING RESTS ON THE FIRST PIECE ALONE (l.288, l.310): how far past the wall the things of the land stand is read from the run's first piece; "
               "the group's piece is the take's second strip (b); whether it is ever the first of a run in the game is UNKNOWN. A failing test first is owed at that cut. "
               "UNKNOWN, not read: whether the packer keeps such a frame's clear rows and its anchor (the sheets' builder's); whether land 2's pack would hold things past the wall. Nothing of it is built: no key, no pack, no file of src."),
              ('THE VIEW', f"The camera's own lines at the data's start (field_zoom_start {start}; camera_wall_overscan_L {over}), from tests/world/floors/rim-shown.test.ts, shape {p3.SHAPE}; the four windows of config/showcase.json, the knight in the upper left corner. "
               f"The upper run is moved along so that the group's first column lies {GROUP_RIGHT_L} L right of the knight (PICK 2; the run's pieces begin {abs(made['a_join_of_the_upper_run_lies_right_of_the_knight_L'])} L {'left' if made['a_join_of_the_upper_run_lies_right_of_the_knight_L'] < 0 else 'right'} of him). The left wall is take 17's, lapped (PICK 3). "
               "The corner's own piece is not laid (proof_third.py's `measure` lays the two runs alone)."),
              ('THE TREE', f"{here}. The bodies and the approved picture (sha256 {appr_sha}) are as this commit holds them, read from its own store where the sparse tree lays no file, none fetched."),
              ('MEASURED BY THIS SCRIPT (asserted before a page is written)', "Each take on disk is the take named (sha256). THE DEEPER PIECE: its rows nearest the line are the run as cut but inside the outlines, where they are the take's own px; past the run's outer edge it holds nothing but the outlines' solid px. "
               "Every still is laid and proved as proof_third.py's `measure` proves it (the camera's two lines as drawn, the left run's depth, the foot's reach, the ground's share of the window). "
               f"IN EVERY WINDOW: above the run's outer edge the still with the group kept whole differs from the still cut off level (by more than {ROUND} of 255) only in the two stones' columns; the stone's first row read is the row asked within {ps.NEAR_PX + 1} px; "
               "what the strip covers, read on the still, is what the test's row gives. "
               "WRITTEN, NOT ASSERTED: under the run's outer edge, outside the stones' columns, px that differ by more than that: "
               + ', '.join(f"{names[w]} {F(w)['px_that_differ_under_it_elsewhere_WRITTEN_NOT_ASSERTED']} (at most {F(w)['the_greatest_difference_there_of_255']} of 255)" for w, _ in WINDOWS)
               + ": the deeper piece is brought to the still's px by a resizing of its own, a row's share of a px apart from the other pieces'. "
               "NOT MEASURED: how the stones' cut edge against the dark reads; whether the group reads as the approved picture's; how the strip itself is drawn."),
              slabs, band,
              ('SEEN ON THIS PAGE, AND MY PICKS', faults),
              ('THE MARGINS', "Beside each still two ticks: THE TOP STRIP'S FOOT (the upper one) and THE UPPER LINE (no body passes it). Over a corner's still one tick: THE LEFT LINE.")]
    cap = lambda win: f"{names[win]}: THE GROUP KEPT WHOLE. The strip covers {F(win)['THE_TOP_STRIP_COVERS_OF_THE_TALLEST_STONE_L']} L of the tallest stone ({F(win)['THE_TOP_STRIP_COVERS_OF_THE_TALLEST_STONE_px']} px)."
    cap_shut = lambda win: f"{names[win]}: the same, THE TOP STRIP'S PLACE LAID UNDER FLAT GREY (a mark by script, not the game's strip)."
    corner_rows = lambda win: [[(cap(win), corner_cut(win, False), []), (cap_shut(win), corner_cut(win, True), [])]]
    blocks = [(f"THE GROUP AT TWICE THE GAME'S PX, {CLOSE[1]}", [[("AS THE SCRIPT CUTS TODAY: the two tall stones cut off level, what is left in the dark.", group_cut('level'), []), ("KEPT WHOLE IN THE CUT: the deeper piece.", group_cut('whole'), [])]]),
              ("THE APPROVED PICTURE'S LOWER LEFT (key LA2), px untouched, and TAKE 13'S GROUP",
               [[("Approved by Brandon: the standing stones and the low ruined wall. The group is held against it.", stones, []), ("TAKE 13, the group as the tool gave it, on grey.", group_take, [])]]),
              (f"THE UPPER LEFT CORNER, 100 percent: {names['wide']}", corner_rows('wide')),
              (f"THE UPPER LEFT CORNER, 100 percent: {names['ipad']}", corner_rows('ipad'))]
    blocks2 = [(f"THE UPPER LEFT CORNER, 100 percent: {names['phoneUpright']}", corner_rows('phoneUpright')),
               (f"THE UPPER LEFT CORNER, 100 percent: {names['phoneSideways']}", corner_rows('phoneSideways'))]
    legend2 = [('WHAT THIS PAGE IS', f"Page 2 of {n_pages} of the twentieth sheet, row O1735, a WORKING LOOK ONLY: THE GROUP KEPT WHOLE at the upper wall on THE TWO PHONES, the knight in the upper left corner, at the game's own size, "
                "each still as laid and, beside it, a second time with the top strip's place under flat grey. The cut, the takes and the proofs stand on page 1. NOT APPROVED."),
               ("WHAT THE TOP STRIP COVERS OF THE TALLEST STONE, THE TWO PHONES", f"MEASURED on the stills, field_zoom_start {start}. " + ' '.join(line_of(w) for w in ('phoneUpright', 'phoneSideways'))
                + " AT A START OF THE VIEW OF 1 (by the test's rows, on no still): " + '; '.join(line_1(w) for w in ('phoneUpright', 'phoneSideways')) + "."),
               ('SEEN ON THIS PAGE', seen_phones),
               slabs, band,
               ('THE MARGINS', "Beside each still two ticks: THE TOP STRIP'S FOOT (the upper one) and THE UPPER LINE. Over each still one tick: THE LEFT LINE.")]
    numbers = {'sheet': T, 'row': 'O1735', 'tree': here, 'model': MODEL, 'takes_made_for_this_sheet': 0,
               'take_13': {'file': 'assets-src/walls-la2/' + TAKE13, **file13, 'cut_into_the_repo': False, 'cut_in_scratch': True},
               'take_17': {'file': 'assets-src/walls-la2/' + TAKE17, **file17, 'cut_into_the_repo': False, 'cut_in_scratch': True, 'its_joins': 'lapped'},
               'the_view': {'field_zoom_start': start, 'camera_wall_overscan_L': over, 'shape': p3.SHAPE, 'at': AT, 'windows': [list(w) for w in WINDOWS], 'from': 'tests/world/floors/rim-shown.test.ts'},
               'made': made, 'read': read,
               'picks': {'STONES': [[list(c) for c in poly] for poly in STONES], 'GROUP_PIECE': GROUP_PIECE, 'GROUP_COLS': list(GROUP_COLS), 'GROUP_RIGHT_L': GROUP_RIGHT_L, 'the_left_wall': 'take 17, lapped',
                         'ROUND': ROUND, 'GROUP_ROOM': GROUP_ROOM, 'GROUP_ROWS': list(GROUP_ROWS), 'CLOSE': list(CLOSE), 'CROP_RIGHT_L': CROP_RIGHT_L, 'CROP_UNDER_L': CROP_UNDER_L, 'GREY': list(GREY), 'STONES_BOX': list(STONES_BOX)},
               'pages': []}
    probe = p11.ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def fits(bl, lg, name):
        wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in bl for row in rows)
        for heading, _ in bl: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
        # the legend's heads are laid on ONE line each (proof23.py's `lay_legend`, never wrapped)
        for head, _ in lg: assert probe.textlength(head, font=p25.font(p25.p23.LEGEND_PT, True)) <= wide_page, ("a legend's head is wider than the page and would be cut", head, wide_page)
        assert len(name) <= NAME_MOST, ('a page\'s name is too long for a file\'s', len(name))
    name1 = f"{T}, the group of standing stones kept whole in the upper run's cut, what the top strip covers of its tallest stone, the computer and the iPad"
    name2 = f"{T}, second page, the group kept whole at the upper wall on the two phones, what the top strip covers of its tallest stone"
    fits(blocks, legend, name1); fits(blocks2, legend2, name2)      # before a page is written, so that no page is written if a head does not fit
    p35.page(f"{T}: THE GROUP OF STANDING STONES KEPT WHOLE IN THE UPPER RUN'S CUT (take 13, cut in scratch alone), AND WHAT THE TOP STRIP COVERS OF ITS TALLEST STONE at the upper wall in the four windows. Page 1: the cut, the computer and the iPad", under_t, legend, blocks, name1, numbers)
    p35.page(f"{T}, page 2: THE GROUP KEPT WHOLE AT THE UPPER WALL ON THE TWO PHONES, and what the top strip covers of its tallest stone", under_t, legend2, blocks2, name2, numbers)
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1); open(os.path.join(OUT, RECORD), 'a').write('\n')
    written = {os.path.basename(p['file']) if isinstance(p, dict) and 'file' in p else str(p) for p in numbers['pages']}
    stale = sorted(f for f in os.listdir(OUT) if 'rim of trees and roots, twentieth sheet' in f and f.endswith('.jpg') and not any(f in w or w in f for w in written))
    print(json.dumps({'pages': numbers['pages'], 'made': made, 'FORMER_PAGES_OF_THIS_SHEET_TO_TAKE_OUT_BY_HAND': stale}))


if __name__ == '__main__':
    main()
