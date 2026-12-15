#!/usr/bin/env python3
"""assets-src/walls-la2/proof_nineteenth.py: THE NINETEENTH WORKING SHEET OF LAND 2'S RIM: TAKE 17, THE LEFT SIDE ANEW
WITH THE WORDS OF TAKE 15, CUT IN SCRATCH ALONE, ITS JOINS LAPPED (row O1735; the lead's fb100 of Dec 13, 2026, 1:46 AM
MT, (3): "Take 14 is not the working left side ... ONE take more with the words of take 15. Until that take is on a
sheet, take 4 stays in scratch as it is, its slab named on every sheet." His bar: "working looks, not approved;
nothing in a pack, no key, no file of src before the look sample is approved; takes counted in your record").

  RIM_NINETEENTH_SCRATCH=<an empty folder> python3 -B assets-src/walls-la2/proof_nineteenth.py
  RIM_NINETEENTH_SCRATCH=<an empty folder> RIM_NINETEENTH_LOOK=<a folder> python3 -B assets-src/walls-la2/proof_nineteenth.py

A WORKING LOOK ONLY. Nothing is cut into a piece of the repo, no key, nothing in a pack, no piece of make.py and no
file of src moves; no look is finished before Brandon has approved the look sample. ONE TAKE WAS MADE FOR THIS SHEET,
by the tool, not by this script: take 17 (original/rim_side_upright_t3.png, its prompt prompts/take17_side_left.txt).

THE SCRATCH FOLDER (K1's word of Dec 13, 2026, 2:03:23 AM MT: "the pieces of a run lie under your clones own ignored
out folder, in ONE folder ... The script removes nothing there itself"): the turned and held take and the cut, lapped
and turned pieces are written there and LEFT there; this script takes no file out, of that folder or of any other. It
asks the folder empty before it begins; the pieces are taken out by hand after the run, each by its whole path.
THE SECOND FORM (RIM_NINETEENTH_LOOK): a first look for the builder alone. The same cut and the same stills, proved
the same way; no page and no record are written; the stills are written as they are into the folder named, for the
builder's eye to write what is seen (the faults' file) before the pages are made.

WHAT IT DOES, by script, nothing painted:
 - TAKE 17, THE LEFT SIDE: cut as take 14 was on the seventeenth sheet (proof_fifteenth.py's `cut_of`, which cuts a
   RIGHT side: the take is turned over left for right into scratch, cut, and its pieces turned back; no px changes by
   the turning, asserted px for px): the foot held to the left side's as cut today less T17_HOLD_LESS, the stretches
   of T17_DROP dropped and laid with the take's own leaves, the whole foot waved, the run into the dark as the left
   side's, ONE figure on every px so that its runs as cut are as light as the left side's today. The strips keep the
   names of the take's own order (a: its left strip).
 - THE JOINS LAPPED (my pick 5 of the seventeenth sheet, read by floor reader 2; the lead's fb99: the lap is the
   better join): proof_sixteenth.py's `lapped` on the pieces as cut, before they are turned back: the last LAP_PX rows
   of a piece and the first LAP_PX rows of the piece after it lie over one another; in that band a px is the one
   piece's or the other's, none blended, and the edge between them is make.py's own ragged edge. SHOWN BOTH WAYS:
   the same two pieces joined level, as every side's are today, and lapped.
 - SHOWN, the first page: takes 4 (today's left side), 14 (kept, not the working left side) and 17 (new) as the tool
   gave them; take 17's strips before and as cut; the left wall today, of take 17 joined level and lapped, about the
   knight on the upright phone; the two joins at twice the game's px, level beside lapped; the approved picture. The
   second page: the lapped wall of take 17 down its whole length. What is seen stands in the faults' file, in two
   parts (LENGTH_SPLIT).
PROVED before a page is written: the take on disk is the take named (sha256); held, it reads on the same lines as
before and its foot reaches no further than its hold; as cut its foot is no deeper than the left side's as cut today,
its run is the left side's depth, its runs are as light as the left side's within LIGHT_NEAR, no straight stretch of
its foot's outline is longer than one L; in a lapped join every px is one piece's or the other's own, each piece gives
px to it, and its edge is level over less than the run's whole depth; every still is laid and proved as
proof_third.py's `measure` proves it (the camera's lines, the run's depth, the foot's reach, the ground's share); the
lapped wall differs from the level one and from today's; no two stills of the length are equal. Written, not
asserted: the feet's reach along the run, the lightness as drawn, how unlike the rows are that meet at a level join.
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
MODEL = p6.MODEL
FAULT = os.path.join(HERE, 'nineteenth-sheet-faults.txt')
RECORD = 'nineteenth-sheet.json'
APPROVED = p15.APPROVED
TAKE4 = mk.SRC_SIDE                     # today's left side, as make.py names it
TAKE14 = p17.TAKE14                     # the seventeenth sheet's left side: kept as a take, not the working left side (fb100 (3))
TAKE17 = 'original/rim_side_upright_t3.png'
TAKE17_SHA = '8388b83008e84dcbd9a897a9f0e5481b75c4f6f453f2fa02da6a10dcdcf63c78'
TAKE17_PROMPT = 'prompts/take17_side_left.txt'
TAKE17_INPUTS = ('prompts/take11_input_left_side_no_stone.png', APPROVED)       # in the order the tool was given them; the second by its path from the repo's root
TAKE17_MADE = 'Dec 13, 2026, 2:01 AM MT'                                        # STATED: my record's stamp of the one call (the file's own time: 2:01:01 AM MT)
# PICKS (PLAN.md draws no rim of land 2; each a WORKING PICK under the lead's pr247 (1), to be read by floor reader 2)
# PICK 1: take 17's drops BY EYE, rows of the take, from and to, read at twice its px with the line drawn in (the wood
# to the left): where a root crosses the line or lies on it. The strips by the take's own order (a: the left one).
# PLAN.md is silent on land 2's rim; the pick rests on the lead's fb100 (3) (the take on a sheet) and on the way takes
# 12, 14 and 15 were cut. TO UNDO: set a strip's stretches to () and the take's own px stand at the line there.
T17_DROP_EYE = {'a': ((1075, 1135),), 'b': ((425, 495),)}
# PICK 4: TWO STRETCHES MORE, BY THE GUARD AND NOT BY THE EYE. With PICK 1 alone make.py's own guard stops the cut
# (lay_leaves: no straight stretch of a foot's outline longer than one L; the lead's ruling of Dec 6, 2026): the
# take's fringe is a row of like scallops, and as cut it ran straight for 100 px in strip b (rows 2004 to 2104, the
# plain ivy of its lower end) and for 121 px in strip a (rows 1286 to 1407), where no root and no trunk stands (seen
# by me on the take at three times its px). Each stretch here is 40 px at the middle of such a run, the first that
# the guard let through (a probe of mine in scratch, 3 cuts, Dec 13, 2026, 2:20 AM MT; read whole by floor reader 2
# before it ran): the take's own leaves of a free stretch are laid there as at a root. NEITHER LIES WITHIN LAP_PX +
# JOIN OF AN END OF ITS STRIP (asserted in `cut17`), so a lapped join is of the take's own px. A pick the guard
# chose is no pick of the eye: the look stays a look. TO UNDO: set a strip's stretches to (); the guard then
# stops the cut, and the cure is another take with a looser fringe.
T17_DROP_GUARD = {'a': ((1326, 1366),), 'b': ((2034, 2074),)}
T17_DROP = {k: tuple(sorted(T17_DROP_EYE[k] + T17_DROP_GUARD[k])) for k in ('a', 'b')}
# PICK 2: the hold's two figures are take 12's, as takes 14 and 15 took them. TO UNDO: figures of take 17's own.
T17_HOLD_FROM = p15.T12_HOLD_FROM       # px: proof_fourteenth.py's HOLD_FROM for take 17: take 12's
T17_HOLD_LESS = p15.T12_HOLD_LESS       # px: proof_fourteenth.py's HOLD_LESS for take 17: take 12's
# PICK 3: the joins are LAPPED as the sixteenth sheet lapped the right wall's (my pick 5 of the seventeenth sheet, read
# by floor reader 2; the lead's fb99: the lap is the better join), over the sixteenth sheet's own LAP_PX; the level
# join is shown beside it. TO UNDO: lay the level pieces (`level`) down the length in the lapped ones' place.
LAP_PX = p16.LAP_PX                     # px of the take along the run over which two pieces lap at a join (the sixteenth sheet's)
JOIN_DOWN_L = p16.JOIN_DOWN_L           # a join is shown this far under the knight ...
JOIN_BOX = p16.JOIN_BOX                 # ... in so many columns, so many rows above the join and under it, at twice the game's px (the sixteenth sheet's)
WALL, GREY, CLOSE_WALL = p15.WALL, p15.GREY, p15.CLOSE_WALL
APPROVED_AT, STRIPS_AT, FOOT_ROOM, TAKES_AT = p15.APPROVED_AT, p15.STRIPS_AT, p15.FOOT_ROOM, p15.TAKES_AT
LENGTH_COLS = p17.LENGTH_COLS           # columns of each whole-length still shown at the game's own px, from the window's left edge
LENGTH_SPLIT = p15.LENGTH_SPLIT
LIT_L = p15.LIT_L
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, nineteenth sheet"
NOT_YET = 'NOT YET WRITTEN: this page is a first look for the builder alone and goes to nobody.'
SWAP = p17.SWAP                         # the take's own strip a (its left one) is the turned take's strip b
FLIP = Image.FLIP_LEFT_RIGHT


def sha(b): return hashlib.sha256(b).hexdigest()


def cut17(make, scratch):
    """Take 17 turned over into scratch and cut by `cut_of` as a right side; its pieces joined level and lapped
    (proof_sixteenth.py's `lapped`, on the pieces as cut), both turned back and named the take's own way."""
    raw = open(os.path.join(HERE, TAKE17), 'rb').read(); assert sha(raw) == TAKE17_SHA, 'take 17 on disk is not the take named'
    im = Image.open(io.BytesIO(raw)); assert im.mode == 'RGBA'
    over = os.path.join(scratch, 'take17_turned_over.png'); im.transpose(FLIP).save(over)
    assert np.array_equal(np.asarray(Image.open(over))[:, ::-1], np.asarray(im)), 'the take turned over is not the take, px for px'
    s, first, hold, _, light = p15.cut_of(make, scratch, 'x17', over, sha(open(over, 'rb').read()), {SWAP[k]: v for k, v in T17_DROP.items()}, T17_HOLD_FROM, T17_HOLD_LESS)
    hold = {SWAP[k]: {**v, 'the_line_is_column_of_the_take': im.width - v['the_line_is_column_of_the_take']} for k, v in sorted(hold.items(), key=lambda kv: SWAP[kv[0]])}
    deep = s['the_run']['depth_px']
    strips = {SWAP[n]: (p14.strip_before(scratch, first, n, deep).transpose(FLIP), p14.strip_after(s, 'x17' + n, deep).transpose(FLIP)) for n in ('a', 'b')}
    laps, joins = p16.lapped(s, scratch, 'lap')
    own = lambda name: '17' + SWAP[name[-1]]

    def back(side, tag):
        out = []
        for p in side['pieces']:
            q = dict(p)
            for key in ('run', 'foot'):
                to = os.path.join(scratch, f'left17_{tag}_{own(p["name"])[-1]}_{key}.png'); Image.open(p[key]).transpose(FLIP).save(to); q[key] = to
                assert np.array_equal(np.asarray(Image.open(to))[:, ::-1], np.asarray(Image.open(p[key]))), 'a piece turned back is not the piece, px for px'
            q['name'] = own(p['name']); out.append(q)
        return {**side, 'pieces': sorted(out, key=lambda q: q['name'])}
    level, lapped = back(s, 'level'), back(laps, 'lap')
    joins = sorted(({**j, 'the_piece_that_ends': own(j['the_piece_that_ends']), 'the_piece_that_begins': own(j['the_piece_that_begins'])} for j in joins), key=lambda j: j['the_piece_that_ends'])
    as_cut = p15.as_cut(s, make['side_left'])
    for v in as_cut['the_leaves_laid'].values():        # the strip the laid leaves come from, told the take's own way as every name here
        for l in v: l['the_leaves_are_those_of'] = own(l['the_leaves_are_those_of'])
    y_0, long_px = first['columns_of_the_take'][0], s['the_run']['length_px']
    for k, v in T17_DROP.items():                       # PICK 4: no dropped stretch reaches into a lapped join
        for (a, b) in v: assert a - y_0 >= LAP_PX + mk.JOIN and y_0 + long_px - b >= LAP_PX + mk.JOIN, (k, a, b, 'a dropped stretch lies within LAP_PX + JOIN of its strip\'s end')
    for k in ('the_feet_depth_px', 'the_feet_solid_reach_L', 'the_leaves_laid', 'longest_straight_stretch_of_the_whole_foots_outline_px', 'the_feet_along_the_run'):
        as_cut[k] = dict(sorted((own(n), v) for n, v in as_cut[k].items()))
    return level, lapped, joins, hold, {'px': list(im.size), 'bytes': len(raw), 'sha256': TAKE17_SHA}, light, strips, as_cut, first['columns_of_the_take'][0]


def lay_all(scratch):
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    make = json.load(open(os.path.join(HERE, 'make.json')))
    cutL = make['side_left']
    for d in (make, cutL):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    one_L = make['px_to_one_L']
    level, lapped, joins, hold17, file17, light17, strips, as_cut17, y0 = cut17(make, scratch)
    print('cut 17', light17, [p['foot_depth_px'] for p in level['pieces']], [p['foot_depth_px'] for p in lapped['pieces']], flush=True)
    for p in level['pieces']: assert p['longest_straight_stretch_of_the_whole_foots_outline_px']['as_cut'] <= one_L, (p['name'], 'a straight stretch of its foot\'s outline is longer than one L')
    share = level['the_bark']['into_the_dark_over_this_share_of_the_depth']
    picks = lambda sh: {**make['picks'], 'TOP_SHARE': sh}
    today = {**make, 'left': cutL, 'picks': picks(cutL['the_bark']['into_the_dark_over_this_share_of_the_depth'])}
    m_level, m_lap = {**make, 'left': level, 'picks': picks(share)}, {**make, 'left': lapped, 'picks': picks(share)}
    # THE WALLS, the upright phone
    win, name = WALL; assert p6.STILLS_L == ((win, name, 'the left wall') + tuple(p11.SEAM_WALL),)
    walls, read = {}, {}
    for k, m in (('left_today', today), ('left_take17_level', m_level), ('left_take17_lapped', m_lap)):
        s, r, start, over = p3.measure(m, p6.STILLS_L)
        walls[k] = (s[win][0]['run'], s[win][1], s[win][4], s[win][5]); read[k] = r[win]
        print(k, walls[k][0].size, flush=True)
    still = lambda k: np.asarray(walls[k][0])
    assert not np.array_equal(still('left_take17_level'), still('left_take17_lapped')), 'the lapped wall is the level one'
    assert not np.array_equal(still('left_today'), still('left_take17_lapped')), 'take 17\'s wall is today\'s'
    # THE TWO JOINS, level and lapped: the same window, a join JOIN_DOWN_L under the knight
    at_joins = []
    for above in range(len(lapped['pieces'])):
        pair = {}
        for k, m in (('level', m_level), ('lapped', m_lap)):
            s, r, _, _ = p3.measure(m, ((win, name, 'the left wall', JOIN_DOWN_L, above),))
            pair[k] = (s[win][0]['run'], s[win][1], s[win][4], s[win][5])
        at_joins.append(pair); print('join', above + 1, flush=True)
    # THE LAPPED WALL DOWN ITS WHOLE LENGTH, the seventeenth sheet's way
    still0, _, pxl0, _ = walls['left_take17_lapped']; tall_L = still0.height / pxl0
    whole_L = lapped['the_run']['length_L'] * len(lapped['pieces']); n_len = int(np.ceil(whole_L / tall_L))
    down0, above0 = p11.SEAM_WALL; keys = ('the_foot_is_shut_this_far_inside_the_line_L', 'the_left_foots_reach_read_L')
    length, length_read = [still0], [{'a_join_lies_under_the_knight_L': down0, **{k: read['left_take17_lapped'][k] for k in keys}}]
    for j in range(1, n_len):
        down = down0 - j * tall_L
        s, r, _, _ = p3.measure(m_lap, ((win, name, 'the left wall', down, above0),))
        assert not any(np.array_equal(np.asarray(s[win][0]['run']), np.asarray(q)) for q in length), 'two stills of the wall\'s length are equal'
        length.append(s[win][0]['run']); length_read.append({'a_join_lies_under_the_knight_L': round(down, 3), **{k: r[win][k] for k in keys}})
        print('length', j + 1, 'of', n_len, flush=True)
    whole = {'stills': length, 'read': length_read, 'the_window_is_L_tall': round(tall_L, 3), 'the_walls_pieces_once_each_L': round(whole_L, 3), 'pieces': [p['name'] for p in lapped['pieces']], 'line_x': walls['left_take17_lapped'][1],
             'the_piece_that_ends_at_the_first_stills_join': lapped['pieces'][above0]['name'], 'joined_level_it_would_be_L': round(level['the_run']['length_L'] * len(level['pieces']), 3),
             'every_piece_is_drawn_on_the_length_px_of_the_take': lapped['the_run']['length_px'], 'take_17s_pieces_are_long_px': level['the_run']['length_px'], 'LAP_PX': LAP_PX}
    light = {k: p13.past_the_line(v[0], v[1], v[2], False) for k, v in walls.items()}
    made = {'take_17': {'held': hold17, 'as_cut': as_cut17, 'the_lightness': light17, 'the_run': level['the_run']},
            'the_left_side_as_cut_today': {'the_run': cutL['the_run'], 'the_feet_depth_px': {p['name']: p['foot_depth_px'] for p in cutL['pieces']},
                                           'the_feet_along_the_run': {p['name']: p14.reach_words(p14.reach_of(os.path.join(HERE, p['foot']), False)) for p in cutL['pieces']}},
            'the_joins_lapped': joins, 'the_joins_level': p16.step_at(level),
            'mean_lightness_of_255_as_drawn_within_LIT_L_past_the_line': light}
    return walls, read, made, file17, here, (start, over), strips, y0, whole, at_joins


def main():
    OUT, scratch, look = os.environ.get('RIM_NINETEENTH_OUT') or os.path.join(HERE, 'proof'), os.environ.get('RIM_NINETEENTH_SCRATCH'), os.environ.get('RIM_NINETEENTH_LOOK')
    assert scratch, 'RIM_NINETEENTH_SCRATCH (an empty folder for the cut pieces; this script takes none out) must be named'
    assert os.path.isdir(scratch) and not os.listdir(scratch), ('RIM_NINETEENTH_SCRATCH is no folder or is not empty: the pieces of a former run lie there', scratch)
    p6.SCRATCH = scratch
    walls, read, made, file17, here, (start, over), strips, y0, whole, at_joins = lay_all(scratch)

    def wall_cut(k, box, at):
        still, line_x, pxl, knight = walls[k]; w, h = box
        y_0 = min(max(0, int(knight[1] - h / 2)), still.height - h)
        c = still.crop((0, y_0, w, y_0 + h))
        if at != 1: c = c.resize((round(w * at), round(h * at)), Image.LANCZOS)
        return p1.margins(c, [round(line_x * at)], [])

    def join_cut(i, k):
        still, line_x, pxl, knight = at_joins[i][k]; cols, up, under = JOIN_BOX
        y_j = round(knight[1] + JOIN_DOWN_L * pxl); x_0 = max(0, line_x + FOOT_ROOM - cols)       # FOOT_ROOM px of the ground's side, the wood to the left
        c = still.crop((x_0, y_j - up, line_x + FOOT_ROOM, y_j + under))
        return p1.margins(c.resize((c.width * 2, c.height * 2), Image.NEAREST), [(line_x - x_0) * 2], [up * 2])

    def strip_pic(n, i):
        ticks = [round((r - y0) * STRIPS_AT) for st in T17_DROP[n] for r in st]
        im = strips[n][i]
        return p1.margins(p14.on_grey(im, STRIPS_AT), [round((im.width - FOOT_ROOM) * STRIPS_AT)], ticks)
    lx = whole['line_x']; n_len = len(whole['stills']); names = whole['pieces']; n_j = len(names)
    length_pic = lambda j: p1.margins(whole['stills'][j].crop((0, 0, LENGTH_COLS, whole['stills'][j].height)), [lx], [])
    if look:        # A FIRST LOOK FOR THE BUILDER ALONE: the stills as they are, no page, no record
        assert os.path.isdir(look), ('RIM_NINETEENTH_LOOK is no folder', look)
        for k in walls: wall_cut(k, CLOSE_WALL, 1).save(os.path.join(look, f'look19_{k}.jpg'), quality=86)
        for i in range(n_j):
            for k in ('level', 'lapped'): join_cut(i, k).save(os.path.join(look, f'look19_join{i + 1}_{k}.jpg'), quality=86)
        for n in ('a', 'b'):
            for i in (0, 1): strip_pic(n, i).save(os.path.join(look, f'look19_strip_{n}_{"as_cut" if i else "before"}.jpg'), quality=86)
        for j in range(n_len): length_pic(j).save(os.path.join(look, f'look19_length{j + 1}.jpg'), quality=80)
        print(json.dumps({'A_FIRST_LOOK_NO_PAGE_WRITTEN': sorted(os.listdir(look)), 'made': made, 'the_whole_length': {k: v for k, v in whole.items() if k != 'stills'}}))
        return

    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    appr_raw = p11.blob(APPROVED); appr_sha = sha(appr_raw)
    appr = Image.open(io.BytesIO(appr_raw)).convert('RGB'); appr = appr.resize((round(appr.width * APPROVED_AT), round(appr.height * APPROVED_AT)), Image.LANCZOS)
    prompt_sha = sha(open(os.path.join(HERE, TAKE17_PROMPT), 'rb').read()); input_sha = sha(open(os.path.join(HERE, TAKE17_INPUTS[0]), 'rb').read())
    take_pic = lambda f: p14.on_grey(Image.open(os.path.join(HERE, f)).convert('RGBA'), TAKES_AT)
    faults = open(FAULT).read().strip() if os.path.exists(FAULT) else NOT_YET
    faults, _, seen_length = faults.partition(LENGTH_SPLIT); faults, seen_length = faults.strip(), seen_length.strip() or NOT_YET
    M17, L = made['take_17'], made['the_left_side_as_cut_today']; lt = made['mean_lightness_of_255_as_drawn_within_LIT_L_past_the_line']
    J, JL = made['the_joins_lapped'], made['the_joins_level']
    pct = lambda d: ', '.join(f"{n} {v['px_5_25_50_75_95_100_of_100_rows']}" for n, v in d.items())
    drawn = lambda H: ' '.join(f"Strip {n}: {v['rows_drawn_back']} rows ({v['share_of_its_rows']} of them), by {v['drawn_back_by_px_at_most']} px at most." for n, v in sorted(H.items()))
    dropped, by_guard = (', '.join(f'strip {n}: ' + (', '.join(f'{a} to {b}' for a, b in v) or 'none') for n, v in d.items()) for d in (T17_DROP_EYE, T17_DROP_GUARD))
    dropped_px = ', '.join(f'strip {n}: {sum(b - a for a, b in v)} px' for n, v in T17_DROP.items())
    n_laid = {n: len(v) for n, v in M17['as_cut']['the_leaves_laid'].items()}; twice = sum(l['laid_once_before'] for v in M17['as_cut']['the_leaves_laid'].values() for l in v)
    n_pages = 2
    slabs = ("THE SQUAT SLABS, NOT CURED IN THE REPO (the lead's fb96 (3): every sheet names them until they are cured)",
             "The squat slabs of the upper run (take 2) and of the left side (take 4) stand in the game's pieces as they stood: each alone at the foot of the trees, read as a gravestone. "
             "Their cure is shown as WORKING LOOKS IN SCRATCH alone: take 13 in the upper run's place (the seventeenth sheet) and, on this sheet, take 17 in the left side's. By the lead's fb100 (3) take 4 stays as it is until his word on this sheet. "
             "Nothing of it is cut into a piece of the repo before the lead's word and the look sample.")
    band = ("THE LOWER RUN'S LEVEL DARK BAND, NOT CURED (the lead's fb100 (4)(a): every sheet names it until it is cured)",
            f"Past the lower line the camera shows {over} L (camera_wall_overscan_L); under the lower run of take 16 (the eighteenth sheet) that stretch ends in one level dark band. RULED A FAULT. Its cure comes when the lower run is cut into a piece, on a sheet first: "
            "growth that goes on and darkens unevenly, a second, deeper row behind the line. The lower run is not on this sheet and is not cut into a piece of the repo with the band in sight.")
    under_t = f"WORKING pictures, not approved. One take made for this sheet: take 17 (model {MODEL}); cut in scratch alone; no key, nothing in a pack. Tree {here}."
    legend = [('WHAT THIS SHEET IS', "Row O1735, land 2's rim, a WORKING LOOK ONLY. The lead's fb100 (3): take 14 (the seventeenth sheet) is not the working left side; ONE take more of the left side with the words of take 15, on a sheet. "
               f"This is page 1 of {n_pages}: TAKE 17 beside today's left side (take 4) and take 14, cut IN SCRATCH ALONE, its two joins level and lapped; page 2: its wall down its whole length. "
               "NOTHING IS CUT INTO A PIECE OF THE REPO, NO KEY, NOTHING IN A PACK, no piece of make.py and no file of src moves. NOT APPROVED: no look is finished before Brandon has approved the look sample."),
              ('THE TAKE MADE', f"TAKE 17: {TAKE17}, the tool's file, bytes untouched: {file17['px'][0]}x{file17['px'][1]} RGBA, {file17['bytes']:,} B, sha256 {file17['sha256']}. Generated {TAKE17_MADE} (my record's stamp), model {MODEL}, ONE call. "
               f"Its prompt whole: {TAKE17_PROMPT} (sha256 {prompt_sha}): take 14's, with take 15's words of the trunks (none stout, well back behind a bank of ivy and fern, no broken stump, no pale bare wood) and of the ends (plain ivy alike) turned left for right, "
               "and one sentence of my own naming take 14's fault (no trunk and no bark at the edge toward the clearing). "
               f"Its inputs, in order: {TAKE17_INPUTS[0]} (sha256 {input_sha}), then the approved picture (key LA2): take 14's own two. "
               "COUNTED: this sheet 1 made, 1 kept as working; the rim 17 made, 17 kept as working; land 2 in all 28 made, 28 kept as working, 0 approved (my record's figures)."),
              ('TAKE 17 CUT', "As take 14 was (proof_fifteenth.py's `cut_of`), which cuts a RIGHT side: so the take is turned over left for right into scratch, cut, and its pieces turned back; no px changes by the turning (asserted px for px). "
               f"THE FOOT HELD, by script, nothing painted: to {next(iter(M17['held'].values()))['held_to_px']} px before the cut, take 12's two figures of the hold. {drawn(M17['held'])} "
               f"DROPPED: {sum(len(v) for v in T17_DROP.values())} stretches, rows of the take (take 14: five). BY EYE, read at twice its px, where a root crosses the line or lies on it: {dropped}. "
               f"BY THE GUARD AND NOT BY THE EYE: {by_guard}: with the stretches by eye alone make.py's own guard stopped the cut (no straight stretch of a foot's outline longer than one L): the take's fringe is a row of like scallops and as cut it ran straight for 100 px in strip b and 121 px in strip a, "
               f"in plain ivy where no root stands; each of these is 40 px at the middle of such a run, the first the guard let through, and neither lies within a lapped join. In all {dropped_px} of the {M17['the_run']['length_px']} px of a strip. "
               f"The take's own leaves of a free stretch are laid there ({', '.join(f'{n}: {v} parts' for n, v in sorted(n_laid.items()))}; laid a second time: {twice}); the whole foot waved; the run into the dark over {M17['as_cut']['into_the_dark_over_this_share_of_the_depth']} of its depth; "
               f"ONE figure {M17['the_lightness']['one_figure_on_every_px']} on every px, the colour kept."),
              ('THE JOINS LAPPED, BY SCRIPT', f"proof_sixteenth.py's `lapped`: the last {LAP_PX} px of a piece and the first {LAP_PX} px of the piece after it lie over one another; in that band a px is the one piece's or the other's own px, none blended, none painted, "
               "and the edge between them is make.py's own ragged edge (a ramp along the run, moved by the lightness of the coming piece's leaves), so that it runs round whole leaves. "
               f"Each piece is shorter by {LAP_PX} px: every piece is drawn on {whole['every_piece_is_drawn_on_the_length_px_of_the_take']} px of the take; the wall is {whole['the_walls_pieces_once_each_L']} L before it begins anew (joined level it would be {whole['joined_level_it_would_be_L']} L). "
               "Take 17's prompt asked both ends of each strip plain ivy alike. Shown both ways: the same two pieces joined level, and lapped."),
              ('THE VIEW', f"The camera's own lines at the data's start (field_zoom_start {start}; camera_wall_overscan_L {over}), from tests/world/floors/rim-shown.test.ts, shape {p3.SHAPE}; {WALL[1]}, the knight against the left line; the upper run is not in this window. "
               f"A join's close view: the same window with a join {JOIN_DOWN_L} L under the knight."),
              ('THE TREE', f"{here}. The bodies and the approved picture (sha256 {appr_sha}) are as this commit holds them, read from its own store where the sparse tree lays no file, none fetched. Take 4: {TAKE4}; take 14: {TAKE14} (sha256 {p17.TAKE14_SHA})."),
              ('MEASURED BY THIS SCRIPT (asserted before a page is written)', "The take on disk is the take named (sha256). Held, take 17 reads on the same two lines as before and its foot reaches no further than its hold. "
               f"AS CUT: THE FEET are {list(M17['as_cut']['the_feet_depth_px'].values())} px deep, NO DEEPER THAN THE LEFT SIDE'S TODAY {list(L['the_feet_depth_px'].values())} px; THE RUN is {M17['the_run']['depth_L']} L deep, today's; "
               f"ITS MEAN LIGHTNESS as cut is {M17['the_lightness']['take_11s_runs_as_cut']} of 255, today's {M17['the_lightness']['the_left_sides_runs_as_cut']} (within make.py's LIGHT_NEAR {mk.LIGHT_NEAR}); "
               f"THE LONGEST STRAIGHT STRETCH of a foot's outline is {[v['as_cut'] for v in M17['as_cut']['longest_straight_stretch_of_the_whole_foots_outline_px'].values()]} px, none longer than one L. "
               "IN A LAPPED JOIN every px is one piece's or the other's own, each piece gives px to it, and its edge is level over less than the run's whole depth. The lapped wall differs from the level one and from today's. "
               f"WRITTEN, NOT ASSERTED. A JOIN'S EDGE, the longest stretch that stays within make.py's STRAIGHT ({mk.STRAIGHT} px), of the run's {J[0]['run']['of_columns']} px across: level {J[0]['run']['of_columns']} px (the whole); lapped "
               + ', '.join(f"join {i + 1} {j['run']['longest_stretch_of_the_edge_within_STRAIGHT_px']} px" for i, j in enumerate(J))
               + ". THE TWO ROWS THAT MEET AT A LEVEL JOIN differ by " + ', '.join(f"{j['at_the_join']} (join {i + 1}; the ending piece's own rows one under the other: median {j['its_own_rows_median']}, 95 of 100 under {j['its_own_rows_95_of_100']})" for i, j in enumerate(JL))
               + f" of 255, a channel a px. THE FOOT'S REACH ALONG THE RUN, px at 5, 25, 50, 75, 95 and 100 of 100 rows: take 17 as the tool gave it {pct({n: v['the_foot_as_the_tool_gave_it'] for n, v in sorted(M17['held'].items())})}; as cut {pct(M17['as_cut']['the_feet_along_the_run'])}; today's left side {pct(L['the_feet_along_the_run'])}. "
               f"MEAN LIGHTNESS of 255 as drawn, within {LIT_L} L past the line: today's left wall {lt['left_today']}, take 17's joined level {lt['left_take17_level']}, lapped {lt['left_take17_lapped']}. "
               "NOT MEASURED: whether take 17 reads as one wood with the right wall and the upper run; how much bark stands near the line; whether a lapped join still shows (seen, below)."),
              slabs, band,
              ('SEEN ON THIS PAGE, AND MY PICKS', faults),
              ('THE MARGINS', "Over each strip and each wall one tick: THE LINE (no body passes it). Beside a strip of take 17, ticks where a dropped stretch begins and ends. Beside a join's close view one tick: where the ending piece ends (lapped: the band lies above it).")]
    words = (('left_today', "THE LEFT WALL as it is cut today (take 4): its squat slab."), ('left_take17_level', "THE LEFT WALL OF TAKE 17, cut in scratch, JOINED LEVEL (as every side is today)."), ('left_take17_lapped', "THE SAME WALL OF TAKE 17, ITS JOINS LAPPED."))
    blocks = [(f"THE TAKES AS THE TOOL GAVE THEM, at {TAKES_AT} of their px, and TAKE 17'S STRIPS at {STRIPS_AT}",
               [[("TAKE 4, TODAY'S LEFT SIDE: its squat slabs.", take_pic(TAKE4), []), ("TAKE 14 (the seventeenth sheet's): kept as a take, NOT the working left side.", take_pic(TAKE14), []), ("TAKE 17, NEW.", take_pic(TAKE17), [])]
                + [(f"17, strip {n}: {'AS CUT' if i else 'BEFORE'}.", strip_pic(n, i), []) for n in ('a', 'b') for i in (0, 1)]]),
              (f"THE LEFT WALL AT THE GAME'S OWN PX, 100 percent, {WALL[1]}, about the knight", [[(w, wall_cut(k, CLOSE_WALL, 1), []) for k, w in words]]),
              ("THE TWO JOINS AT TWICE THE GAME'S PX: LEVEL, AND LAPPED",
               [[(f"Join {i + 1}, {names[i]} ends, {names[(i + 1) % n_j]} begins: {'LAPPED' if k == 'lapped' else 'LEVEL'}.", join_cut(i, k), []) for k in ('level', 'lapped')] for i in range(n_j)]),
              (f"THE APPROVED PICTURE OF LAND 2 (key LA2), whole, at {APPROVED_AT} of its px", [[("Approved by Brandon. The rim is held against it.", appr, [])]])]
    numbers = {'sheet': T, 'row': 'O1735', 'tree': here, 'model': MODEL, 'takes_made_for_this_sheet': 1,
               'take_17': {'file': 'assets-src/walls-la2/' + TAKE17, **file17, 'prompt': 'assets-src/walls-la2/' + TAKE17_PROMPT, 'prompt_sha256': prompt_sha,
                           'inputs_in_order': ['assets-src/walls-la2/' + TAKE17_INPUTS[0], TAKE17_INPUTS[1]], 'inputs_sha256': [input_sha, appr_sha],
                           'made_STATED': TAKE17_MADE, 'cut_into_the_repo': False, 'cut_in_scratch': True, 'turned_over_for_the_cut_and_turned_back': True},
               'the_view': {'field_zoom_start': start, 'camera_wall_overscan_L': over, 'shape': p3.SHAPE, 'from': 'tests/world/floors/rim-shown.test.ts'},
               'made': made, 'read': {'the_walls': read}, 'the_whole_length': {k: v for k, v in whole.items() if k != 'stills'},
               'a_word_on_two_keys': "made.take_17.the_lightness.take_11s_runs_as_cut is proof_fourteenth.py's key, kept by proof_fifteenth.py's `cut_of`: here it holds TAKE 17's figure, not take 11's.",
               'picks': {'T17_DROP': {k: [list(s) for s in v] for k, v in T17_DROP.items()}, 'T17_DROP_BY_EYE': {k: [list(s) for s in v] for k, v in T17_DROP_EYE.items()}, 'T17_DROP_BY_THE_GUARD': {k: [list(s) for s in v] for k, v in T17_DROP_GUARD.items()}, 'T17_HOLD_FROM': T17_HOLD_FROM, 'T17_HOLD_LESS': T17_HOLD_LESS, 'LAP_PX': LAP_PX, 'JOIN_DOWN_L': JOIN_DOWN_L, 'JOIN_BOX': list(JOIN_BOX),
                         'WALL': list(WALL), 'GREY': list(GREY), 'CLOSE_WALL': list(CLOSE_WALL), 'APPROVED_AT': APPROVED_AT, 'STRIPS_AT': STRIPS_AT, 'TAKES_AT': TAKES_AT, 'FOOT_ROOM': FOOT_ROOM, 'LENGTH_COLS': LENGTH_COLS, 'LIT_L': LIT_L},
               'pages': []}
    probe = p11.ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def fits(bl, lg):
        wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in bl for row in rows)
        for heading, _ in bl: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
        # the legend's heads are laid on ONE line each (proof23.py's `lay_legend`, never wrapped): the first pages of this sheet cut the band's head at the page's edge
        for head, _ in lg: assert probe.textlength(head, font=p25.font(p25.p23.LEGEND_PT, True)) <= wide_page, ("a legend's head is wider than the page and would be cut", head, wide_page)
    # PAGE 2, made ready before a page is written, so that no page is written if a heading does not fit
    tall = whole['the_window_is_L_tall']; from_L = lambda j: round(j * tall, 1)
    blocks2 = [(f"THE LEFT WALL OF TAKE 17, LAPPED, STILLS 1 TO {n_len}, 100 percent",
                [[(f"Still {j + 1} of {n_len}: {from_L(j)} L to {from_L(j + 1)} L of the length, the window's left {LENGTH_COLS} columns, its whole height.", length_pic(j), []) for j in range(n_len)]])]
    legend2 = [('WHAT THIS PAGE IS', f"Page 2 of {n_pages} of the nineteenth sheet, row O1735, a WORKING LOOK ONLY: THE LEFT WALL OF TAKE 17, ITS JOINS LAPPED, down its whole length at the game's own size on the upright phone: "
                f"its {len(names)} pieces ({', '.join(names)}) one after the other, {whole['the_walls_pieces_once_each_L']} L in all, after which the wall begins anew. "
                f"The window ({WALL[1]}) is {tall} L tall at field_zoom_start {start}: so {n_len} stills, each the same window with the wall alone moved on by one window's height; the first is page 1's own. "
                "The ground and the bodies are the same in each (a still, not a walk). Read from left to right as from the top down. NOT APPROVED."),
               ('MEASURED BY THIS SCRIPT (asserted before the page is written)', "Each still is laid and proved as page 1's wall is (proof_third.py's `measure`); no two stills are equal. "
                + ' '.join(f"Still {j + 1}: the foot reaches {whole['read'][j]['the_left_foots_reach_read_L']} L, shut {whole['read'][j]['the_foot_is_shut_this_far_inside_the_line_L']} L inside the line." for j in range(n_len))
                + " NOT MEASURED: whether trees alike one above another read as one tree copied; whether a join shows (seen, below)."),
               ('SEEN ON THIS PAGE', seen_length),
               slabs, band,
               ('THE MARGINS', "Over each still one tick: THE LINE (no body passes it).")]
    fits(blocks, legend); fits(blocks2, legend2)
    p35.page(f"{T}: TAKE 17, THE LEFT SIDE ANEW WITH THE WORDS OF TAKE 15, cut in scratch alone, ITS JOINS LEVEL AND LAPPED, beside the left side of today (take 4), take 14 and the approved picture", under_t, legend, blocks,
             f"{T}, take 17, the left side anew with the words of take 15, its joins level and lapped, beside today's left side and the approved picture", numbers)
    p35.page(f"{T}, page 2: THE LEFT WALL OF TAKE 17, ITS JOINS LAPPED, DOWN ITS WHOLE LENGTH at the game's own size on the upright phone, {n_len} stills", under_t, legend2, blocks2,
             f"{T}, second page, the lapped left wall of take 17 down its whole length at the game's own size, stills 1 to {n_len}", numbers)
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1)
    written = {os.path.basename(p['file']) if isinstance(p, dict) and 'file' in p else str(p) for p in numbers['pages']}
    stale = sorted(f for f in os.listdir(OUT) if 'rim of trees and roots, nineteenth sheet' in f and f.endswith('.jpg') and not any(f in w or w in f for w in written))
    print(json.dumps({'pages': numbers['pages'], 'made': made, 'FORMER_PAGES_OF_THIS_SHEET_TO_TAKE_OUT_BY_HAND': stale}))


if __name__ == '__main__':
    main()
