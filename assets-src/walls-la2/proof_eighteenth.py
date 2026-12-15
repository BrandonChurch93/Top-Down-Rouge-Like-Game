#!/usr/bin/env python3
"""assets-src/walls-la2/proof_eighteenth.py: THE EIGHTEENTH WORKING SHEET OF LAND 2'S RIM: THE LOWER RUN (TAKE 16), LOW
GROWTH ALONE, AND THE LOWER TWO CORNERS BY SCRIPT, CUT IN SCRATCH ALONE (row O1735; the lead's fb95 of Dec 12, 2026:
"(b) YES, after (a): the lower run, a take of its own. (c) ... the lower two corners with the lower run. ... THE BAR:
working looks, not approved; nothing in a pack, no key, no file of src before the look sample is approved (the guard);
each take on a sheet beside the approved picture with your own list of faults; takes counted in your record"; his fb96
(5): the group of standing stones "never on the lower run where it would cover the field"; his fb99 (4) of Dec 13,
2026, 12:55 AM MT: "Go on with the slabs (takes 13 and 14) and the lower run").

  RIM_EIGHTEENTH_SCRATCH=<an empty folder> python3 -B assets-src/walls-la2/proof_eighteenth.py

A WORKING LOOK ONLY. Nothing is cut into a piece of the repo, no key, nothing in a pack, no piece of make.py and no
file of src moves; no look is finished before Brandon has approved the look sample. ONE take is made for this sheet:
take 16.

WHAT IT DOES, by script, nothing painted:
 - TAKE 16, THE LOWER RUN: three strips of low growth seen from above (fern, bramble, ivy, foxglove, a fallen log, a
   branch), their ragged edge UP (toward the field) and their dark band DOWN (toward the wood, off the window). The
   take is turned top for bottom into scratch, the tool's stray rows between its strips cleared (STRAY_ROWS), and cut
   as make.py cuts the upper run (`cut_take`, into the rim's one dark): THE LINE (no body passes it) is each strip's
   last row that is solid from end to end, so it lies at the foot of the deepest bay of the ragged edge; what stands
   past it toward the field is THE FOOT, laid on the ground under every body as every foot is. THE FOOT IS NOT HELD
   (the sides' feet are, to 33 px): the lead's fb99 (3) (c) names the straight foot of a held wall, and low growth
   alone may stand further out; how far it stands is written, not asserted.
 - THE LOWER TWO CORNERS ARE NO PIECE AND NO TAKE: as proof_third.py lays the upper left corner, turned over: the
   lower run is laid through to the window's edge and a side run ends at the lower line. The left wall is the left
   side as it is cut today (take 4, WITH ITS SQUAT SLAB, named below); the right wall is the sixteenth sheet's
   (takes 12 and 15, three pieces, lapped joins), cut anew in scratch as proof_sixteenth.py cuts it.
 - THE STILLS: `measure_low`, which is proof_third.py's `measure` with the window turned top for bottom (and left for
   right at the right corner): the ground and the bodies as they are at the lower wall are turned over, the pieces
   turned over with them, the still laid and proved as an upper left corner, and turned back at the end.

PROVED before a page is written: the take on disk is the take named (sha256); turned top for bottom and turned back
it is the take px for px but for the stray rows cleared; the approved picture's cut on the page is the committed
input px for px; every still is laid and proved as `measure` proves an upper left corner (the camera's two lines as
drawn, the side run's depth, the side foot's reach, the ground's share of the window), on the still turned over; no
two stills of the length are equal. WRITTEN, NOT ASSERTED: how far the lower run's foot stands past the line and how
far inside the line it is shut (a take whose foot is not held); the longest straight stretch of each foot's outline.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True
_spec = importlib.util.spec_from_file_location('rim_seventeenth', os.path.join(HERE, 'proof_seventeenth.py'))
p17 = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(p17)
p16, p15 = p17.p16, p17.p15
p14, p13, p11, p6, p3, mk, p1, p25, p35 = p15.p14, p15.p13, p15.p11, p15.p6, p15.p3, p15.mk, p15.p1, p15.p25, p15.p35
ps = p3.ps
MODEL = p6.MODEL
FAULT = os.path.join(HERE, 'eighteenth-sheet-faults.txt')
RECORD = 'eighteenth-sheet.json'
APPROVED = p15.APPROVED
TAKE4 = mk.SRC_SIDE
TAKE16 = 'original/rim_run_low_t1.png'
TAKE16_SHA = '36bbe41e5d8794d4a41f1353565245080524e6d3457301c9bc3ca2a12c9dc1f1'
TAKE16_PROMPT = 'prompts/take16_run_low.txt'
TAKE16_INPUTS = ('prompts/take13_input_run_top_no_stone.png', 'prompts/take16_input_approved_lower_right.png', APPROVED)     # in the order the tool was given them; the third by its path from the repo's root
TAKE16_MADE = 'Dec 13, 2026, 1:08 AM MT'        # MEASURED: the file's own stamp, read by `TZ=America/Boise date -r`
# PICKS (PLAN.md draws no rim of land 2; each a WORKING PICK under the lead's pr247 (1), read by floor reader 2)
# PICK 1: the lower run is LOW GROWTH ALONE seen from above: no trunk, no crown, no stone. PLAN.md is silent on land
# 2's rim; the pick rests on the lead's fb96 (5) ("never on the lower run where it would cover the field") and on the
# approved picture's lower edge, which holds a fallen log, ferns and foxgloves and no crown. TO UNDO: another take.
# PICK 2: the take is cut as the upper run is, turned top for bottom, ITS FOOT NOT HELD (the docstring). TO UNDO: hold
# it as proof_fifteenth.py's `cut_of` holds a side's.
# PICK 3: a stretch of rows that make.py's ROW_ON reads as a strip and that is no taller than this is the tool's stray
# (a leaf's tip standing clear of its strip): its px are cleared in the scratch copy, the take on disk untouched. TO UNDO: set it to 0.
STRAY_ROWS = 2
# PICK 4: the corners as proof_third.py lays the upper left one (the docstring). TO UNDO: a corner's own piece.
CORNER = p13.CORNER         # the wide window
CORNERS_AT = ('the lower left corner', 'the lower right corner')
CORNER_BOX = p17.CORNER_BOX     # columns and rows of a corner's still shown at the game's own px, from that corner
CORNER_SEAM_L = ps.SEAM_RIGHT_L         # a join of the lower run lies this far inside the knight (proof_second.py's)
SIDE_SEAM = p11.SEAM_CORNER             # a join of the side this far past the knight and the piece that ends at it (the sixth sheet's)
LENGTH_COLS = 1300          # columns of each whole-length still shown at the game's own px
LENGTH_FROM = 300           # ... beginning at this column of the window (right of the left wall, the knight and a body)
LENGTH_ROWS = 400           # ... and its lowest rows
TAKE_AT = 0.6               # the take as the tool gave it is shown at this share of its px
LOW_BOX = (1040, 560, 1672, 941)    # take16_input.py's box: the approved picture's lower right, its px untouched
LENGTH_SPLIT = p15.LENGTH_SPLIT
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, eighteenth sheet"
NOT_YET = 'NOT YET WRITTEN: this page is a first look for the builder alone and goes to nobody.'
OWN = {'a': "the take's lowest strip", 'b': "the take's middle strip", 'c': "the take's top strip"}     # a piece's name: its strip of the take as the tool gave it


def sha(b): return hashlib.sha256(b).hexdigest()


def edge_of(foot):
    """A horizontal foot's outline: for each column how far past the line its last solid px stands; the longest stretch
    over which that stays straight as make.py reads straight (EDGE_SOFT, STRAIGHT)."""
    from scipy import ndimage
    a = np.asarray(Image.open(foot).convert('RGBA'))[..., 3] >= mk.SOLID_FROM
    reach = np.where(a.any(0), a.shape[0] - np.argmax(a[::-1], 0), 0)
    e = ndimage.uniform_filter1d(reach.astype(float), size=mk.EDGE_SOFT, mode='nearest'); lo = best = 0
    for hi in range(len(e)):
        while e[lo:hi + 1].max() - e[lo:hi + 1].min() > mk.STRAIGHT: lo += 1
        best = max(best, hi - lo + 1)
    return {'px_5_25_50_75_95_100_of_100_columns': [int(np.percentile(reach, q)) for q in (5, 25, 50, 75, 95, 100)], 'longest_straight_stretch_px': int(best)}


def cut16(make, scratch):
    """Take 16 turned top for bottom into scratch, its stray rows cleared, cut as make.py cuts the upper run today, into
    the rim's one dark. The pieces stay turned over (the wood up), as the turned stills lay them."""
    raw = open(os.path.join(HERE, TAKE16), 'rb').read(); assert sha(raw) == TAKE16_SHA, 'take 16 on disk is not the take named'
    im = Image.open(io.BytesIO(raw)); assert im.mode == 'RGBA'
    a = np.asarray(im)[::-1].copy()
    on = (a[..., 3] >= mk.SOLID_FROM).mean(1) > mk.ROW_ON
    stretches = []; s = None
    for y, v in enumerate(list(on) + [False]):
        if v and s is None: s = y
        if not v and s is not None: stretches.append((s, y)); s = None
    stray = [st for st in stretches if st[1] - st[0] <= STRAY_ROWS]
    assert len(stretches) - len(stray) == len(mk.NAMES), ('take 16 does not read as three strips', stretches)
    cleared = 0
    for r0, r1 in stray: cleared += int((a[r0:r1, :, 3] > 0).sum()); a[r0:r1] = 0
    over = os.path.join(scratch, 'take16_turned.png'); Image.fromarray(a, 'RGBA').save(over)
    back = np.asarray(Image.open(over))[::-1]; differ = np.nonzero((back != np.asarray(im)).any(2).any(1))[0]
    own_rows = sorted(im.height - 1 - r for r0, r1 in stray for r in range(r0, r1))
    assert set(differ.tolist()) <= set(own_rows), 'the take turned over and back is not the take but for the stray rows'
    was = mk.HERE
    try:
        mk.HERE = scratch
        low = mk.cut_take('take16_turned.png', 'low16', False, make['px_to_one_L'], make['the_dark'])
    finally:
        mk.HERE = was
    for p in low['pieces']: p['run'], p['foot'] = os.path.join(scratch, p['run']), os.path.join(scratch, p['foot'])
    strips = {p['name']: Image.fromarray(a[p['rows_of_the_take'][0] - 4:p['foot_to'] + 4][::-1], 'RGBA') for p in low['pieces']}
    lines = {p['name']: p['foot_to'] + 4 - p['line'] for p in low['pieces']}       # the line's row in each strip's picture, turned back
    return low, {'px': list(im.size), 'bytes': len(raw), 'sha256': TAKE16_SHA}, {'the_takes_rows_cleared': own_rows, 'px_cleared': cleared}, strips, lines


def turned(pieces, tag, how, scratch):
    out = []
    for p in pieces:
        q = dict(p)
        for key in ('run', 'foot'):
            to = os.path.join(scratch, f'{tag}_' + os.path.basename(p[key])); Image.open(os.path.join(HERE, p[key])).transpose(how).save(to); q[key] = to
        out.append(q)
    return out


def measure_low(make, at, along, right=False):
    """ONE still of the wide window at a lower corner, laid and PROVED as proof_third.py's `measure` proves an upper left
    corner, ON THE STILL TURNED OVER (top for bottom; at the right corner left for right as well), and turned back at the
    end. `make`: the lower run's pieces and the side's, turned over as the still is. `along`: ('seam', L): a join of the
    lower run lies so far inside the knight; ('column', px, L): the run's own length L begins at that column of the
    turned still. Returns (stills, read): what is read stands in the TURNED still's rows and columns, the true ones
    beside it."""
    shown = json.load(open(os.path.join(ROOT, 'out/work/floors/rim-shown/RIM_SHOWN.json')))
    start = p25.setting('field_zoom_start'); body = p25.setting('rider_body_radius_L'); over = p25.setting('camera_wall_overscan_L')
    assert shown['overscanL'] == over and start in shown['starts']
    pk, cut, tile, kit, appr, appr_sha = p3.dm.ground()
    cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows']
    win, name = CORNER; seam_down, above = SIDE_SEAM
    left = make['left']
    p1.BODIES = tuple((part, key, to) for (part, key, _), to in zip(p1.BODIES, p3.BODIES_AT))
    Wn, Hn = cfg[win]['width'], cfg[win]['height']
    row = next(r for r in shown['rows'] if r['shape'] == p3.SHAPE and r['window'] == name and r['start'] == start and r['at'] == at)
    assert row['up'] == 0 and row['down'] > 0 and row['right' if right else 'left'] > 0, row
    pxl = Wn / row['w']
    line_x, line_y = round(row['right' if right else 'left'] * pxl), round(row['down'] * pxl)        # of the still turned over
    kx, ky = p3.p4.KNIGHT_AT
    knight = (line_x + body * pxl, line_y + body * pxl)                                               # of the still turned over
    y1_L = ky + knight[1] / pxl
    if right:
        x1_L = kx + knight[0] / pxl; box = (x1_L - Wn / pxl, y1_L - Hn / pxl, x1_L, y1_L); sx = -1; true_knight = (Wn - knight[0], Hn - knight[1]); turn = Image.ROTATE_180
    else:
        x0_L = kx - knight[0] / pxl; box = (x0_L, y1_L - Hn / pxl, x0_L + Wn / pxl, y1_L); sx = 1; true_knight = (knight[0], Hn - knight[1]); turn = Image.FLIP_TOP_BOTTOM
    bare = p3.g4.compose(tile, box, cut, kit).resize((Wn, Hn), Image.LANCZOS).transpose(turn)
    keep = p1.BODIES; p1.BODIES = tuple((part, key, (sx * dx, -dy)) for part, key, (dx, dy) in keep)       # the two bodies on the ground's side of both lines
    try:
        bodies = p1.bodies_on((Wn, Hn), pxl, true_knight).transpose(turn)
    finally:
        p1.BODIES = keep
    along_y = -(knight[1] / pxl + seam_down)
    along_x = -(knight[0] / pxl + along[1]) if along[0] == 'seam' else along[2] - along[1] / pxl
    s = {w: p3.lay(bare, bodies, make, pxl, along_x, along_y, line_x, line_y, w, above) for w in ('none', 'dark', 'run')}
    N, D, R = (np.asarray(s[w]).astype(int) for w in ('none', 'dark', 'run'))
    assert not np.array_equal(R, N) and not np.array_equal(R, D) and not np.array_equal(D, N), (at, 'two stills are equal')
    off = np.asarray(bodies)[..., 3] == 0
    foot_up = round(max(p['foot_depth_px'] for p in make['pieces']) * pxl / cut)
    under = line_y + foot_up + p3.NEAR_PX                 # the rows past the lower run's foot
    # THE SIDE'S LINE on the still with the dark alone, and with the runs over another bed
    dd = (np.abs(D - N).max(2) > 0)[under:]
    left_read = int(np.nonzero(dd.any(0))[0].max()) + 1
    assert abs(left_read - line_x) <= p3.NEAR_PX, (at, 'the side\'s line as drawn is not the camera\'s', left_read, line_x)
    other = np.asarray(p3.lay(Image.new('RGB', (Wn, Hn), p3.OTHER_BED), bodies, make, pxl, along_x, along_y, line_x, line_y, 'run', above)).astype(int)
    shows = (other != R).any(2)
    first_col = int(np.argmax(shows[under:].any(0)))
    assert line_x - p3.NEAR_PX <= first_col, (at, 'ground shows past the side\'s line', first_col, line_x)
    # THE LOWER LINE
    past = line_x + round(max(p['foot_depth_px'] for p in left['pieces']) * pxl / cut) + p3.NEAR_PX
    up_read = int(np.nonzero((np.abs(D - N).max(2) > 0)[:, past:].any(1))[0].max()) + 1
    first_row = int(np.argmax(shows[:, past:].any(1)))
    assert abs(up_read - line_y) <= p3.NEAR_PX and line_y - p3.NEAR_PX <= first_row, (at, 'the lower line as drawn is not the camera\'s', up_read, first_row, line_y)
    # THE SIDE RUN'S WIDTH
    rd = (np.abs(R - D).max(2) > 0)[under:]
    run_left = int(np.nonzero(rd.any(0))[0].min()); deep_px = left['the_run']['depth_px'] * pxl / cut
    assert line_x - deep_px - p3.NEAR_PX <= run_left <= line_x - deep_px * (1 - make['picks']['TOP_SHARE']), (at, 'the side run as drawn is not its depth', run_left, line_x, deep_px)
    # THE SIDE FOOT'S REACH, AND THE LOWER FOOT'S
    dn = (np.abs(R - N).max(2) > 0) & off
    reach = int(np.nonzero(dn[under:].any(0))[0].max()) + 1
    foot_most = max(p['foot_depth_px'] for p in left['pieces']) * pxl / cut
    assert line_x < reach <= line_x + foot_most + p3.NEAR_PX, (at, 'the side foot reaches further than its pieces', reach, line_x, foot_most)
    low_reach = int(np.nonzero(dn[:, past:].any(1))[0].max()) + 1
    assert line_y < low_reach <= line_y + foot_up + p3.NEAR_PX, (at, 'the lower foot reaches further than its pieces', low_reach, line_y, foot_up)
    ground_read = (Wn - left_read) * (Hn - up_read) / (Wn * Hn)
    assert abs(ground_read - row['ground']) <= 2 * p3.NEAR_PX / min(Wn, Hn), (at, 'the ground\'s share as drawn is not the test\'s', ground_read, row['ground'])
    stills = {w: im.transpose(turn) for w, im in s.items()}
    read = {'window': [Wn, Hn], 'at': at, 'px_to_one_L': round(pxl, 3), 'the_tests_row': {k: (round(v, 4) if isinstance(v, float) else v) for k, v in row.items()},
            'read_on_the_still_turned_over': 'top for bottom and left for right' if right else 'top for bottom',
            'the_sides_line_column_asked': line_x, 'the_sides_line_column_read': left_read, 'the_first_column_that_shows_ground_with_the_runs_laid': first_col,
            'the_lower_lines_row_asked': line_y, 'the_lower_lines_row_read': up_read, 'the_first_row_that_shows_ground_with_the_runs_laid': first_row,
            'the_lower_line_is_true_row': Hn - line_y, 'the_sides_line_is_true_column': Wn - line_x if right else line_x,
            'the_side_runs_outer_column_asked': round(line_x - deep_px), 'the_first_column_that_differs_from_the_dark_alone': run_left,
            'the_side_foots_reach_read_L': round((reach - left_read) / pxl, 3), 'the_side_foot_is_shut_this_far_inside_its_line_L': round((first_col - line_x) / pxl, 3),
            'the_lower_foots_reach_read_L': round((low_reach - up_read) / pxl, 3), 'the_lower_foot_is_shut_this_far_inside_the_lower_line_L': round((first_row - line_y) / pxl, 3),
            'held_to_SHUT_L': False, 'the_grounds_share_of_the_window_read_on_the_still': round(ground_read, 4), 'the_grounds_share_by_the_test': round(row['ground'], 4),
            'share_of_px_that_differ_from_the_still_without_the_rim': round(float((np.abs(R - N).max(2) > 0).mean()), 3), 'the_knight_at_true_px': [round(v, 1) for v in true_knight],
            'the_lower_run_lies': list(along), 'a_join_of_the_side_lies_past_the_knight_L': seam_down}
    return stills, read, (start, over), (Wn, Hn, line_x, line_y, pxl)


def lay_all(scratch):
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    make = json.load(open(os.path.join(HERE, 'make.json')))
    cutL = make['side_left']
    for d in (make, cutL):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    low, file16, stray, strips, lines = cut16(make, scratch)
    print('cut 16', low['the_run'], [(p['name'], p['rows_of_the_take'], p['top'], p['line'], p['foot_depth_px']) for p in low['pieces']], stray['px_cleared'], flush=True)
    feet = {p['name']: edge_of(p['foot']) for p in low['pieces']}
    feet_top = {p['name']: edge_of(os.path.join(HERE, p['foot'])) for p in make['pieces']}
    # THE RIGHT WALL, the sixteenth sheet's: takes 12 and 15, three pieces, lapped
    s12, _, _, _, _ = p15.cut_of(make, scratch, '12', p16.TAKE12, p16.TAKE12_SHA, p15.T12_DROP, p15.T12_HOLD_FROM, p15.T12_HOLD_LESS)
    s15, _, _, _, _ = p15.cut_of(make, scratch, '15', p16.TAKE15, p16.TAKE15_SHA, p16.T15_DROP, p16.T15_HOLD_FROM, p16.T15_HOLD_LESS)
    by_name = {p['name']: p for s in (s12, s15) for p in s['pieces']}
    laps, _ = p16.lapped({**s15, 'pieces': [by_name[t + n] for t, n in p16.WALL_PIECES]}, scratch, 'lap')
    share_r = s15['the_bark']['into_the_dark_over_this_share_of_the_depth']; share_l = cutL['the_bark']['into_the_dark_over_this_share_of_the_depth']
    print('the right wall', [p['name'] for p in laps['pieces']], flush=True)
    base = {**make, 'the_run': low['the_run']}
    mL = {**base, 'pieces': low['pieces'], 'left': {**cutL, 'pieces': turned(cutL['pieces'], 'L', Image.FLIP_TOP_BOTTOM, scratch)}, 'picks': {**make['picks'], 'TOP_SHARE': share_l}}
    mR = {**base, 'pieces': turned(low['pieces'], 'R', Image.FLIP_LEFT_RIGHT, scratch), 'left': {**laps, 'pieces': turned(laps['pieces'], 'R', Image.ROTATE_180, scratch)}, 'picks': {**make['picks'], 'TOP_SHARE': share_r}}
    corners, read = {}, {}
    for k, (m, at, right) in {'left': (mL, CORNERS_AT[0], False), 'right': (mR, CORNERS_AT[1], True)}.items():
        s, r, view, geo = measure_low(m, at, ('seam', CORNER_SEAM_L), right)
        corners[k] = (s['run'], geo); read['corner_' + k] = r
        print('corner', k, s['run'].size, r['the_lower_foots_reach_read_L'], r['the_lower_foot_is_shut_this_far_inside_the_lower_line_L'], flush=True)
    # THE LOWER RUN DOWN ITS WHOLE LENGTH: the left corner's window, the run alone moved on
    Wn, Hn, line_x, line_y, pxl = corners['left'][1]
    step_L = LENGTH_COLS / pxl; whole_L = low['the_run']['length_L'] * len(low['pieces']); n_len = int(np.ceil(whole_L / step_L))
    length, length_read = [], []
    for j in range(n_len):
        s, r, _, _ = measure_low(mL, CORNERS_AT[0], ('column', LENGTH_FROM, round(j * step_L, 4)))
        assert not any(np.array_equal(np.asarray(s['run']), np.asarray(q)) for q in length), 'two stills of the run\'s length are equal'
        length.append(s['run']); length_read.append({'the_runs_length_begins_at_L': round(j * step_L, 3), **{k: r[k] for k in ('the_lower_foots_reach_read_L', 'the_lower_foot_is_shut_this_far_inside_the_lower_line_L')}})
        print('length', j + 1, 'of', n_len, flush=True)
    whole = {'stills': length, 'read': length_read, 'a_still_shows_L': round(step_L, 3), 'the_runs_pieces_once_each_L': round(whole_L, 3), 'pieces_in_order': [low['pieces'][i]['name'] for i in ps.ORDER[:len(low['pieces'])]]}
    made = {'the_run': low['the_run'], 'todays_upper_run': make['the_run'], 'the_feet_depth_px': {p['name']: p['foot_depth_px'] for p in low['pieces']}, 'the_feet_depth_L': {p['name']: p['foot_depth_L'] for p in low['pieces']},
            'the_lines': {p['name']: {k: p[k] for k in ('rows_of_the_take', 'top', 'line', 'foot_to')} for p in low['pieces']}, 'the_pieces_are': OWN,
            'rows_are_of_the_take_turned_top_for_bottom': True, 'into_the_rims_one_dark': make['the_dark'], 'the_takes_own_dark': low['the_takes_own_dark'], 'into_the_dark_over_this_share_of_the_depth': mk.TOP_SHARE,
            'stray_rows': stray, 'the_feet_outlines': feet, 'todays_upper_runs_feet_outlines': feet_top, 'todays_upper_runs_feet_depth_px': {p['name']: p['foot_depth_px'] for p in make['pieces']},
            'the_left_wall': {'take': 'assets-src/walls-la2/' + TAKE4, 'as': 'make.json side_left, the pieces of the repo'}, 'the_right_wall': {'takes': ['assets-src/walls-la2/' + p16.TAKE12, 'assets-src/walls-la2/' + p16.TAKE15], 'pieces': [p['name'] for p in laps['pieces']], 'as': 'proof_sixteenth.py, lapped'}}
    return corners, read, made, file16, here, view, strips, lines, whole


def main():
    OUT, scratch = os.environ.get('RIM_EIGHTEENTH_OUT') or os.path.join(HERE, 'proof'), os.environ.get('RIM_EIGHTEENTH_SCRATCH')
    assert scratch, 'RIM_EIGHTEENTH_SCRATCH (an empty folder for the cut pieces, taken out again file by file) must be named'
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    os.makedirs(scratch, exist_ok=True); p6.SCRATCH = scratch
    assert not os.listdir(scratch), ('RIM_EIGHTEENTH_SCRATCH is not empty: a run that broke left its pieces', scratch)
    try:
        corners, read, made, file16, here, (start, over), strips, lines, whole = lay_all(scratch)
    finally:
        for f in sorted(os.listdir(scratch)): os.remove(os.path.join(scratch, f))        # the turned take, the cut and turned pieces, file by file, also where a proof breaks

    appr_raw = p11.blob(APPROVED); appr_sha = sha(appr_raw)
    low_right = Image.open(io.BytesIO(appr_raw)).convert('RGB').crop(LOW_BOX)
    assert np.array_equal(np.asarray(low_right), np.asarray(Image.open(os.path.join(HERE, TAKE16_INPUTS[1])).convert('RGB'))), 'the approved picture\'s cut is not the committed input'
    shas = {f: sha(open(os.path.join(HERE, f), 'rb').read()) for f in (TAKE16_PROMPT,) + TAKE16_INPUTS[:2]}
    Wn, Hn, line_x, line_y, pxl = corners['left'][1]; cw, ch = CORNER_BOX

    def corner_cut(k):
        still = corners[k][0]
        if k == 'left': return p1.margins(still.crop((0, Hn - ch, cw, Hn)), [line_x], [ch - line_y])
        return p1.margins(still.crop((Wn - cw, Hn - ch, Wn, Hn)), [cw - line_x], [ch - line_y])
    length_pic = lambda j: p1.margins(whole['stills'][j].crop((LENGTH_FROM, Hn - LENGTH_ROWS, LENGTH_FROM + LENGTH_COLS, Hn)), [], [LENGTH_ROWS - line_y])
    take_pic = p14.on_grey(Image.open(os.path.join(HERE, TAKE16)).convert('RGBA'), TAKE_AT)

    faults = open(FAULT).read().strip() if os.path.exists(FAULT) else NOT_YET
    faults, _, seen_length = faults.partition(LENGTH_SPLIT)
    faults, seen_length = faults.strip(), seen_length.strip() or NOT_YET
    n_len = len(whole['stills']); n_pages = 2
    F, FT = made['the_feet_outlines'], made['todays_upper_runs_feet_outlines']
    pct = lambda d: ', '.join(f"{n} {v['px_5_25_50_75_95_100_of_100_columns']}" for n, v in sorted(d.items()))
    straight = lambda d: [v['longest_straight_stretch_px'] for _, v in sorted(d.items())]
    rl, rr = read['corner_left'], read['corner_right']
    slabs = ("THE SQUAT SLABS, NOT CURED IN THE REPO (the lead's fb96 (3): every sheet names them until they are cured)",
             "The squat slabs of the upper run (take 2) and of the left side (take 4) stand in the game's pieces as they stood: each alone at the foot of the trees, read as a gravestone. "
             "THE LEFT WALL OF THIS SHEET'S LOWER LEFT CORNER IS TAKE 4'S, as it is cut today, slab and all; their cure as a working look is the seventeenth sheet's (takes 13 and 14, in scratch). "
             "Nothing of it is cut into a piece of the repo before the lead's word and the look sample.")
    under_t = f"WORKING pictures, not approved. ONE take made for this sheet: take 16 (model {MODEL}); cut in scratch alone; no key, nothing in a pack. Tree {here}."
    legend = [('WHAT THIS SHEET IS', "Row O1735, land 2's rim, a WORKING LOOK ONLY. The lead's fb95 (b) and (c) and fb99 (4): THE LOWER RUN, a take of its own, and THE LOWER TWO CORNERS with it, beside the approved picture. "
               f"This is page 1 of {n_pages}: the take, the approved picture's lower right, the two corners; page 2: the lower run down its whole length. "
               "NOTHING IS CUT INTO A PIECE OF THE REPO, NO KEY, NOTHING IN A PACK, no piece of make.py and no file of src moves. NOT APPROVED: no look is finished before Brandon has approved the look sample."),
              ('TAKE 16, THE LOWER RUN', f"{TAKE16}, the tool's file, bytes untouched: {file16['px'][0]}x{file16['px'][1]} RGBA, {file16['bytes']:,} B, sha256 {file16['sha256']}. Generated {TAKE16_MADE} (the file's own stamp), model {MODEL}, ONE call. "
               f"Its prompt whole: {TAKE16_PROMPT} (sha256 {shas[TAKE16_PROMPT]}). Its inputs, in order: {TAKE16_INPUTS[0]} (a stretch of take 2 that holds no stone, for the hand; sha256 {shas[TAKE16_INPUTS[0]]}), {TAKE16_INPUTS[1]} "
               f"(the approved picture's lower right, cut by script, its px untouched; sha256 {shas[TAKE16_INPUTS[1]]}), then the approved picture whole (key LA2). "
               "COUNTED: this sheet 1 made, 1 kept as working; the rim 16 made, 16 kept as working; land 2 in all 27 made, 27 kept as working, 0 approved (my record's figures)."),
              ('MY PICK OF ITS KIND (a working pick, read by floor reader 2 under the lead\'s pr247 (1))', "LOW GROWTH ALONE, seen from above: fern, bramble, ivy, foxglove, one fallen mossed log, one branch; NO TRUNK, NO CROWN, NO STONE. "
               "The lower wall is the near edge: a crown there would cover the field (the lead's fb96 (5) rules the stones off the lower run for that), and the approved picture's own lower edge holds a fallen log, ferns and foxgloves and no crown. "
               "The lead's fb99 (3) (b) and (c) were in the prompt: the flowers and ferns at uneven distances, the edge going in and out. TO UNDO: another take."),
              ('TAKE 16 CUT', f"Turned top for bottom into scratch and cut by make.py's `cut_take` as the upper run is, nothing painted, into the rim's one dark {made['into_the_rims_one_dark']} over its outer {mk.TOP_SHARE}: "
               f"the run {made['the_run']['depth_px']} px ({made['the_run']['depth_L']} L) deep and {made['the_run']['length_L']} L long (today's upper run: {made['todays_upper_run']['depth_px']} px, {made['todays_upper_run']['depth_L']} L deep). "
               f"The tool's stray rows cleared in the scratch copy: {len(made['stray_rows']['the_takes_rows_cleared'])} rows of the take ({made['stray_rows']['the_takes_rows_cleared']}), {made['stray_rows']['px_cleared']} px. "
               f"THE LINE lies at the foot of each strip's deepest bay; THE FEET, what stands past it toward the field, are {list(made['the_feet_depth_px'].values())} px ({list(made['the_feet_depth_L'].values())} L) deep and ARE NOT HELD "
               f"(today's upper run's feet: {list(made['todays_upper_runs_feet_depth_px'].values())} px; a side's foot is held to 33 px). A FOOT IS LAID ON THE GROUND UNDER EVERY BODY (make.py l.17 to l.18)."),
              ('THE CORNERS, NO PIECE AND NO TAKE', "As proof_third.py lays the upper left corner, turned over: the lower run is laid through to the window's edge and the side run ends at the lower line. "
               "LEFT: the left side as it is cut today (take 4). RIGHT: the sixteenth sheet's wall (takes 12 and 15, three pieces, lapped joins), cut anew in scratch."),
              ('THE VIEW', f"The camera's own lines at the data's start (field_zoom_start {start}; camera_wall_overscan_L {over}), from tests/world/floors/rim-shown.test.ts, shape {p3.SHAPE}; {CORNER[1]}, the knight in the corner; "
               f"a join of the lower run {CORNER_SEAM_L} L inside the knight. The window shows {rl['the_tests_row']['down']} L past the lower line (the test's row). The stills show the lowest {ch} rows and the {cw} columns at the corner, at the game's own px."),
              ('THE TREE', f"{here}. The bodies and the approved picture (sha256 {appr_sha}) are as this commit holds them, read from its own store where the sparse tree lays no file, none fetched."),
              ('MEASURED BY THIS SCRIPT (asserted before a page is written)', "The take on disk is the take named (sha256); turned top for bottom and back it is the take px for px but for the stray rows; the approved picture's cut is the committed input px for px. "
               "Each still is laid and proved, turned over, as proof_third.py's `measure` proves an upper left corner: the camera's two lines as drawn, the side run's depth, the side foot's reach, the ground's share of the window "
               f"(read {rl['the_grounds_share_of_the_window_read_on_the_still']} and {rr['the_grounds_share_of_the_window_read_on_the_still']}, the test's {rl['the_grounds_share_by_the_test']}). "
               f"WRITTEN, NOT ASSERTED. THE LOWER FOOT as drawn reaches {rl['the_lower_foots_reach_read_L']} L past the lower line at the left corner and {rr['the_lower_foots_reach_read_L']} L at the right; "
               f"it is shut (no ground through it) {rl['the_lower_foot_is_shut_this_far_inside_the_lower_line_L']} L and {rr['the_lower_foot_is_shut_this_far_inside_the_lower_line_L']} L inside the line there. "
               f"THE FOOT'S OUTLINE along each piece, px past the line at 5, 25, 50, 75, 95 and 100 of 100 columns: {pct(F)} (today's upper run: {pct(FT)}); "
               f"its longest straight stretch (make.py's EDGE_SOFT and STRAIGHT): {straight(F)} px, today's upper run's {straight(FT)} px; one L is {round(mk_one_L(), 2)} px. "
               "NOT MEASURED: whether the low growth reads as the approved picture's; whether it reads as one wood with the sides; how a corner reads (seen, below)."),
              slabs,
              ('SEEN ON THIS PAGE, AND THE PICKS', faults),
              ('THE MARGINS', "Over each corner's still one tick: THE SIDE'S LINE; at its left one tick: THE LOWER LINE (no body passes either).")]
    blocks = [(f"TAKE 16 as the tool gave it, at {TAKE_AT} of its px, on grey",
               [[("TAKE 16, NEW: three strips of the near edge; the ragged edge up (toward the field), the dark band down (toward the wood).", take_pic, [])]]),
              ("THE APPROVED PICTURE'S LOWER RIGHT (key LA2), px untouched",
               [[("Approved by Brandon: the fallen log, the ferns and foxgloves of its lower edge. The lower run is held against it.", low_right, [])]]),
              (f"THE LOWER LEFT CORNER AT THE GAME'S OWN PX, 100 percent, {CORNER[1]}",
               [[("TAKE 16 under the left wall of today (take 4).", corner_cut('left'), [])]]),
              (f"THE LOWER RIGHT CORNER AT THE GAME'S OWN PX, 100 percent, {CORNER[1]}",
               [[("TAKE 16 under the right wall of the sixteenth sheet (takes 12 and 15).", corner_cut('right'), [])]])]
    numbers = {'sheet': T, 'row': 'O1735', 'tree': here, 'model': MODEL, 'takes_made_for_this_sheet': 1,
               'take_16': {'file': 'assets-src/walls-la2/' + TAKE16, **file16, 'prompt': 'assets-src/walls-la2/' + TAKE16_PROMPT, 'prompt_sha256': shas[TAKE16_PROMPT],
                           'inputs_in_order': ['assets-src/walls-la2/' + TAKE16_INPUTS[0], 'assets-src/walls-la2/' + TAKE16_INPUTS[1], TAKE16_INPUTS[2]], 'inputs_sha256': [shas[TAKE16_INPUTS[0]], shas[TAKE16_INPUTS[1]], appr_sha],
                           'made_MEASURED_the_files_stamp': TAKE16_MADE, 'cut_into_the_repo': False, 'cut_in_scratch': True, 'turned_top_for_bottom_for_the_cut': True},
               'the_view': {'field_zoom_start': start, 'camera_wall_overscan_L': over, 'shape': p3.SHAPE, 'from': 'tests/world/floors/rim-shown.test.ts'},
               'made': made, 'read': read, 'the_whole_length': {k: v for k, v in whole.items() if k != 'stills'},
               'picks': {'STRAY_ROWS': STRAY_ROWS, 'CORNER': list(CORNER), 'CORNERS_AT': list(CORNERS_AT), 'CORNER_BOX': list(CORNER_BOX), 'CORNER_SEAM_L': CORNER_SEAM_L, 'SIDE_SEAM': list(SIDE_SEAM),
                         'LENGTH_COLS': LENGTH_COLS, 'LENGTH_FROM': LENGTH_FROM, 'LENGTH_ROWS': LENGTH_ROWS, 'TAKE_AT': TAKE_AT, 'LOW_BOX': list(LOW_BOX)},
               'pages': []}
    probe = p11.ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def fits(bl):
        wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in bl for row in rows)
        for heading, _ in bl: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
    fits(blocks)
    p35.page(f"{T}: THE LOWER RUN, A TAKE OF ITS OWN (take 16), LOW GROWTH ALONE, AND THE LOWER TWO CORNERS BY SCRIPT, cut in scratch alone, beside the lower right of the approved picture", under_t, legend, blocks,
             f"{T}, take 16, the lower run of low growth alone, with the lower two corners by script", numbers)
    # PAGE 2: THE LOWER RUN DOWN ITS WHOLE LENGTH
    from_L = lambda j: round(j * whole['a_still_shows_L'], 1)
    blocks2 = [(f"THE LOWER RUN OF TAKE 16, STILLS 1 TO {n_len}, 100 percent",
                [[(f"Still {j + 1} of {n_len}: {from_L(j)} L to {from_L(j + 1)} L of the length; columns {LENGTH_FROM} to {LENGTH_FROM + LENGTH_COLS} of the window, its lowest {LENGTH_ROWS} rows.", length_pic(j), [])] for j in range(n_len)])]
    legend2 = [('WHAT THIS PAGE IS', f"Page 2 of {n_pages} of the eighteenth sheet, row O1735, a WORKING LOOK ONLY: THE LOWER RUN OF TAKE 16 down its whole length at the game's own size on {CORNER[1]}: "
                f"its {len(whole['pieces_in_order'])} pieces ({', '.join(f'{n}, {OWN[n]}' for n in whole['pieces_in_order'])}) one after the other, joined level as the upper run's are today, {whole['the_runs_pieces_once_each_L']} L in all; "
                f"along a wall the pieces then come in proof_second.py's ORDER {list(ps.ORDER)}. Each still is the lower left corner's window with the run alone moved on by {whole['a_still_shows_L']} L (the columns shown); "
                "the ground and the bodies are the same in each (a still, not a walk). Read from the top down as from left to right along the wall. NOT APPROVED."),
               ('MEASURED BY THIS SCRIPT (asserted before the page is written)', "Each still is laid and proved as page 1's corner is; no two stills are equal. WRITTEN, NOT ASSERTED: "
                + ' '.join(f"Still {j + 1}: the foot reaches {whole['read'][j]['the_lower_foots_reach_read_L']} L, shut {whole['read'][j]['the_lower_foot_is_shut_this_far_inside_the_lower_line_L']} L inside the line." for j in range(n_len))
                + " NOT MEASURED: whether a plant read twice reads as one plant copied; whether a join shows (seen, below)."),
               ('SEEN ON THIS PAGE', seen_length),
               slabs,
               ('THE MARGINS', "At the left of each still one tick: THE LOWER LINE (no body passes it).")]
    fits(blocks2)
    p35.page(f"{T}, page 2: THE LOWER RUN OF TAKE 16 DOWN ITS WHOLE LENGTH at the game's own size, {n_len} stills", under_t, legend2, blocks2,
             f"{T}, second page, the lower run of take 16 down its whole length at the game's own size, stills 1 to {n_len}", numbers)
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1)
    written = {os.path.basename(p['file']) if isinstance(p, dict) and 'file' in p else str(p) for p in numbers['pages']}
    stale = sorted(f for f in os.listdir(OUT) if 'rim of trees and roots, eighteenth sheet' in f and f.endswith('.jpg') and not any(f in w or w in f for w in written))
    print(json.dumps({'pages': numbers['pages'], 'made': made, 'FORMER_PAGES_OF_THIS_SHEET_TO_TAKE_OUT_BY_HAND': stale}))


def mk_one_L():
    return json.load(open(os.path.join(HERE, 'make.json')))['px_to_one_L']


if __name__ == '__main__':
    main()
