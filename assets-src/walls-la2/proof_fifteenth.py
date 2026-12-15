"""LAND 2, THE RIM OF TREES AND ROOTS, THE FIFTEENTH WORKING SHEET: TAKE 12 OF THE RIGHT SIDE, AND THE RIGHT WALL CUT
FROM TAKES 11 AND 12 BY TURNS, IN SCRATCH ALONE (row O1735; the lead's fb97 (3) of Dec 12, 2026, 10:37 PM MT: "If
three forks alike one above another read there as one tree copied, to your eye or to floor reader 2s, make the ONE
take more that you offer (trees that lean both ways and differ in girth) without asking me again, and cut the wall
from both takes by turns." Both eyes read so on the fourteenth sheet's second page: mine in its faults' file, floor
reader 2's in his line of Dec 12, 2026, 11:00 PM MT. His bar: "working looks, not approved; nothing in a pack, no
key, no file of src before the look sample is approved").

  RIM_SHOWN_OUT=out/work/floors/rim-shown node_modules/.bin/vitest run tests/world/floors/rim-shown.test.ts --fsModuleCache=false
  RIM_FIFTEENTH_OUT=<a folder outside the clone> RIM_FIFTEENTH_SCRATCH=<an empty folder outside the clone> python3 -B assets-src/walls-la2/proof_fifteenth.py

Pages into RIM_FIFTEENTH_OUT, JPEG, with fifteenth-sheet.json beside them (both folders MUST be named: the script
takes a former page of this sheet out of its out folder, and that folder is never the tracked proof/; the pages are
laid into proof/ by copy). ONE TAKE WAS MADE FOR THIS SHEET, by the tool, not by this script: take 12
(original/rim_side_right_t4.png, its prompt prompts/take12_side_right.txt). NOTHING IS CUT INTO A PIECE OF THE REPO:
the pieces of both takes are written into the scratch folder and taken out again, file by file; no piece of make.py
moves, no key, nothing in a pack or in the game.
 - THE CUT OF EACH TAKE (cut_of): proof_fourteenth.py's own `cut11` (the run held, the foot held, make.py's
   `cut_take`, one figure on every px), told the take, its drops and its two figures of the hold. Where that file's
   asserts speak of "take 11" they speak here of the take it was told. TAKE 11 is cut with the fourteenth sheet's
   own picks. TAKE 12's drops are read anew by eye on the take at three times its size with the line drawn in; its
   hold's figures are tried anew (HOLD_FROM 14 gives it no share that holds its foot; with 10 and the drops of
   roots alone its strip b kept a straight stretch of 99 to 106 px, over one L, at its rows 468 to 568 and 209 to
   315; with the stretch 480 to 560 dropped as well and the drop at its first root begun at row 300, both pass):
   PICKS BY TRIAL, not by rule.
 - BY TURNS: the right wall's pieces one after the other are take 11's first, take 12's first, take 11's second,
   take 12's second. Proof_third.py's `lay` draws every piece of a side on ONE length: take 11's. Take 12's pieces
   are longer by a few px of the take and are drawn on take 11's length (the share stands in the record).
 - SHOWN, the first page: takes 11 and 12 as the tool gave them; take 12's strips before and as cut; the left wall
   as cut today, the right wall of take 11 alone (the fourteenth sheet's) and the right wall by turns, about the
   knight and over a longer stretch; the approved picture. The pages after it: the right wall by turns down its
   whole length at the game's own size, LENGTH_PER_PAGE stills a page (proof_fourteenth.py's way: the same window,
   the wall alone moved on by one window's height each time, each laid and proved by `measure`). What is seen there
   stands in the faults' file after the line LENGTH_SPLIT.
 - NOT SHOWN: the upper right corner (the twelfth sheet's stands; over the wall by turns it lies on take 11's first
   piece, as on the fourteenth sheet).
PROVED before a page is written: each take on disk is the take named (sha256); held, each reads on the same lines as
before and its foot reaches no further than its hold; AS CUT each foot is no deeper than the left side's as cut,
each run is the left side's depth, each take's runs are as light as the left side's within LIGHT_NEAR, no straight
stretch of a foot's outline is longer than one L (make.py's own assert); the wall by turns differs from the wall of
take 11 alone; no two stills of the length are equal. Written, not asserted: the feet's reach along the run, the
rows drawn back, the leaves laid, the lightness as drawn.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True
_spec = importlib.util.spec_from_file_location('rim_fourteenth', os.path.join(HERE, 'proof_fourteenth.py'))
p14 = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(p14)
p13, p11, p6, p3, mk, p1, p25, p35 = p14.p13, p14.p11, p14.p6, p14.p3, p14.mk, p14.p1, p14.p25, p14.p35
MODEL = p6.MODEL
FAULT = os.path.join(HERE, 'fifteenth-sheet-faults.txt')
RECORD = 'fifteenth-sheet.json'
APPROVED = p14.APPROVED
TAKE11, TAKE11_SHA = p14.TAKE11, p14.TAKE11_SHA
TAKE12 = 'original/rim_side_right_t4.png'
TAKE12_SHA = 'cd741583284b405fc05b3dacd0d6b886c81cc8010bb9f7f33e66d23eef17ae7f'
TAKE12_PROMPT = 'prompts/take12_side_right.txt'
TAKE12_INPUTS = ('prompts/take11_input_left_side_no_stone.png', APPROVED)      # in the order the tool was given them; the second by its path from the repo's root
TAKE12_MADE = 'Dec 12, 2026, 10:52 PM MT'                                      # STATED: my record's stamp of the one call
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn)
# take 12, rows of the take, from and to, read by eye at three times its size with the line drawn in (col 104 of its
# left strip 'a', col 478 of its right strip 'b'; the wood to the right): where a root or a trunk crosses the line;
# b's (480, 560) is no root: a level stretch of the held foot, its leaves laid from elsewhere (the docstring)
T12_DROP = {'a': ((125, 245), (385, 450), (765, 865), (1245, 1330), (1550, 1605), (1780, 1840)),
            'b': ((300, 360), (480, 560), (685, 840), (1385, 1660), (1935, 2060))}
T12_HOLD_FROM = 10          # px: proof_fourteenth.py's HOLD_FROM for take 12
T12_HOLD_LESS = 5           # px: proof_fourteenth.py's HOLD_LESS for take 12
WALL, GREY, CLOSE_WALL, LONG_WALL = p14.WALL, p14.GREY, p14.CLOSE_WALL, p14.LONG_WALL
APPROVED_AT, STRIPS_AT, FOOT_ROOM = p14.APPROVED_AT, p14.STRIPS_AT, p14.FOOT_ROOM
TAKES_AT = 0.3              # the two takes as the tool gave them are shown at this share of their px
LENGTH_COLS = p14.LENGTH_COLS
LENGTH_PER_PAGE = 3         # stills of the whole length on one page (a page stays under the sheets' limit of bytes)
LENGTH_SPLIT = p14.LENGTH_SPLIT
LIT_L = p14.LIT_L
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, fifteenth sheet"
NOT_YET = 'NOT YET WRITTEN: this page is a first look for the builder alone and goes to nobody.'


def cut_of(make, scratch, tag, take, sha, drop, hold_from, hold_less):
    """proof_fourteenth.py's `cut11` told another take: its names of the take, the drops and the hold are set for
    the one call and set back. The pieces as cut are given the take's `tag` (file and name), so that two takes
    lie in one scratch folder."""
    names = ('TAKE11', 'TAKE11_SHA', 'T11_DROP', 'HOLD_FROM', 'HOLD_LESS'); was = {k: getattr(p14, k) for k in names}
    try:
        p14.TAKE11, p14.TAKE11_SHA, p14.T11_DROP, p14.HOLD_FROM, p14.HOLD_LESS = take, sha, drop, hold_from, hold_less
        side, first, hold, file, light = p14.cut11(make, scratch)
    finally:
        for k, v in was.items(): setattr(p14, k, v)
    for p in side['pieces']:
        for key in ('run', 'foot'):
            to = os.path.join(scratch, f'{tag}_' + os.path.basename(p[key])); os.replace(p[key], to); p[key] = to
        p['name'] = tag + p['name']
    return side, first, hold, file, light


def as_cut(side, left_today):
    laid = {p['name']: [{k: l[k] for k in ('rows_of_the_take', 'laid_from_to', 'the_leaves_are_those_of', 'of_its_rows', 'the_feet_differ_at_the_joins_px', 'laid_once_before', 'violet_px_laid_with_them')} for l in p.get('the_leaves_laid', ())] for p in side['pieces']}
    return {'the_run': side['the_run'], 'the_feet_depth_px': {p['name']: p['foot_depth_px'] for p in side['pieces']}, 'the_feet_solid_reach_L': {p['name']: p['foot_solid_reach_L'] for p in side['pieces']}, 'the_leaves_laid': laid,
            'longest_straight_stretch_of_the_whole_foots_outline_px': {p['name']: p.get('longest_straight_stretch_of_the_whole_foots_outline_px') for p in side['pieces']},
            'into_the_dark_over_this_share_of_the_depth': side['the_bark']['into_the_dark_over_this_share_of_the_depth'],
            'the_feet_along_the_run': {p['name']: p14.reach_words(p14.reach_of(p['foot'], True)) for p in side['pieces']}}


def lay_all(scratch):
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    make = json.load(open(os.path.join(HERE, 'make.json')))
    cutL = make['side_left']
    for d in (make, cutL):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    s11, _, hold11, file11, light11 = cut_of(make, scratch, '11', TAKE11, TAKE11_SHA, p14.T11_DROP, p14.HOLD_FROM, p14.HOLD_LESS)
    print('cut 11', light11, [p['foot_depth_px'] for p in s11['pieces']], flush=True)
    s12, first12, hold12, file12, light12 = cut_of(make, scratch, '12', TAKE12, TAKE12_SHA, T12_DROP, T12_HOLD_FROM, T12_HOLD_LESS)
    print('cut 12', light12, [p['foot_depth_px'] for p in s12['pieces']], flush=True)
    one_L = make['px_to_one_L']
    for s in (s11, s12):
        for p in s['pieces']: assert p['longest_straight_stretch_of_the_whole_foots_outline_px']['as_cut'] <= one_L, (p['name'], 'a straight stretch of its foot\'s outline is longer than one L')
    deep = s12['the_run']['depth_px']; assert deep == s11['the_run']['depth_px']; y0 = s12['columns_of_the_take'][0]
    strips = {n: (p14.strip_before(scratch, first12, n, deep).copy(), p14.strip_after(s12, '12' + n, deep)) for n in ('a', 'b')}      # the soft-out take in scratch is take 12's: it was cut last
    assert len(s11['pieces']) == len(s12['pieces']) == 2
    turns = {**s11, 'pieces': [s11['pieces'][0], s12['pieces'][0], s11['pieces'][1], s12['pieces'][1]]}       # BY TURNS, on take 11's length
    share = s11['the_bark']['into_the_dark_over_this_share_of_the_depth']; assert share == s12['the_bark']['into_the_dark_over_this_share_of_the_depth']
    tr11 = p6.turned(make, s11, 'only11'); tr11['picks'] = {**make['picks'], 'TOP_SHARE': share}
    trt = p6.turned(make, turns, 'turns'); trt['picks'] = {**make['picks'], 'TOP_SHARE': share}
    win, name = WALL; wall = ((win, name, 'the right wall') + tuple(p11.SEAM_WALL),)
    assert p6.STILLS_L == ((win, name, 'the left wall') + tuple(p11.SEAM_WALL),), 'the left wall is laid otherwise than the right'
    walls, read = {}, {}
    for k, (m, w, kw) in {'left_today': ({**make, 'left': cutL, 'picks': {**make['picks'], 'TOP_SHARE': cutL['the_bark']['into_the_dark_over_this_share_of_the_depth']}}, p6.STILLS_L, {}),
                          'right_take11': (tr11, wall, {'mirrored': True}),
                          'right_turns': (trt, wall, {'mirrored': True})}.items():
        s, r, start, over = p3.measure(m, w, **kw)
        walls[k] = (s[win][0]['run'], s[win][1], s[win][4], s[win][5]); read[k] = r[win]
        print(k, walls[k][0].size, flush=True)
    assert not np.array_equal(np.asarray(walls['right_take11'][0]), np.asarray(walls['right_turns'][0])), 'the right wall by turns is the wall of take 11 alone'
    # THE WALL BY TURNS DOWN ITS WHOLE LENGTH (the lead's fb97 (3)), proof_fourteenth.py's way
    still0, _, pxl0, _ = walls['right_turns']; tall_L = still0.height / pxl0
    whole_L = turns['the_run']['length_L'] * len(turns['pieces']); n_len = int(np.ceil(whole_L / tall_L))
    down0, above0 = p11.SEAM_WALL; keys = ('the_foot_is_shut_this_far_inside_the_line_L', 'the_left_foots_reach_read_L')
    length, length_read = [still0], [{'a_join_lies_under_the_knight_L': down0, **{k: read['right_turns'][k] for k in keys}}]
    for j in range(1, n_len):
        down = down0 - j * tall_L
        s, r, _, _ = p3.measure(trt, ((win, name, 'the right wall', down, above0),), mirrored=True)
        assert not any(np.array_equal(np.asarray(s[win][0]['run']), np.asarray(q)) for q in length), 'two stills of the wall\'s length are equal'
        length.append(s[win][0]['run']); length_read.append({'a_join_lies_under_the_knight_L': round(down, 3), **{k: r[win][k] for k in keys}})
        print('length', j + 1, 'of', n_len, flush=True)
    whole = {'stills': length, 'read': length_read, 'the_window_is_L_tall': round(tall_L, 3), 'the_walls_pieces_once_each_L': round(whole_L, 3), 'pieces': [p['name'] for p in turns['pieces']], 'line_x': walls['right_turns'][1],
             'the_piece_that_ends_at_the_first_stills_join': turns['pieces'][above0]['name'],
             'every_piece_is_drawn_on_the_length_px_of_the_take': s11['the_run']['length_px'], 'take_12s_pieces_are_long_px': s12['the_run']['length_px'], 'take_12_is_drawn_at_this_share_of_its_length': round(s11['the_run']['length_px'] / s12['the_run']['length_px'], 4)}
    light = {k: p13.past_the_line(v[0], v[1], v[2], k != 'left_today') for k, v in walls.items()}
    made = {'take_11': {'held': hold11, 'as_cut': as_cut(s11, cutL), 'the_lightness': light11}, 'take_12': {'held': hold12, 'as_cut': as_cut(s12, cutL), 'the_lightness': light12},
            'the_left_side_as_cut_today': {'the_run': cutL['the_run'], 'the_feet_depth_px': {p['name']: p['foot_depth_px'] for p in cutL['pieces']},
                                           'the_feet_along_the_run': {p['name']: p14.reach_words(p14.reach_of(os.path.join(HERE, p['foot']), False)) for p in cutL['pieces']}},
            'mean_lightness_of_255_as_drawn_within_LIT_L_past_the_line': light}
    return walls, read, made, (file11, file12), here, (start, over), strips, y0, whole


def main():
    OUT, scratch = os.environ.get('RIM_FIFTEENTH_OUT'), os.environ.get('RIM_FIFTEENTH_SCRATCH')
    assert OUT and scratch, 'RIM_FIFTEENTH_OUT (where the pages are written) and RIM_FIFTEENTH_SCRATCH (an empty folder for the cut pieces, taken out again file by file) must both be named'
    assert os.path.realpath(OUT) != os.path.realpath(os.path.join(HERE, 'proof')), 'the pages are written outside the tracked proof/ and laid there by copy'
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    os.makedirs(scratch, exist_ok=True); p6.SCRATCH = scratch
    assert not os.listdir(scratch), ('RIM_FIFTEENTH_SCRATCH is not empty: a run that broke left its pieces', scratch)
    try:
        walls, read, made, (file11, file12), here, (start, over), strips, y0, whole = lay_all(scratch)
    finally:
        for f in sorted(os.listdir(scratch)): os.remove(os.path.join(scratch, f))        # the held takes, the cut pieces and the turned pieces, file by file, also where a proof breaks

    appr = Image.open(io.BytesIO(p11.blob(APPROVED))).convert('RGB')
    appr_sha = hashlib.sha256(p11.blob(APPROVED)).hexdigest()
    appr = appr.resize((round(appr.width * APPROVED_AT), round(appr.height * APPROVED_AT)), Image.LANCZOS)
    prompt_sha = hashlib.sha256(open(os.path.join(HERE, TAKE12_PROMPT), 'rb').read()).hexdigest()
    input_sha = hashlib.sha256(open(os.path.join(HERE, TAKE12_INPUTS[0]), 'rb').read()).hexdigest()

    def wall_cut(k, box, at):
        still, line_x, pxl, knight = walls[k]; w, h = box; right = k != 'left_today'
        y_0 = min(max(0, int(knight[1] - h / 2)), still.height - h); x_0 = still.width - w if right else 0
        c = still.crop((x_0, y_0, x_0 + w, y_0 + h))
        if at != 1: c = c.resize((round(w * at), round(h * at)), Image.LANCZOS)
        return p1.margins(c, [round(((w - line_x) if right else line_x) * at)], [])
    words = (('left_today', "THE LEFT WALL as it is cut today (take 4)."), ('right_take11', "THE RIGHT WALL OF TAKE 11 ALONE (the fourteenth sheet's)."), ('right_turns', "THE RIGHT WALL OF TAKES 11 AND 12 BY TURNS."))

    def strip_pic(n, i):
        ticks = [round((r - y0) * STRIPS_AT) for st in T12_DROP[n] for r in st]
        return p1.margins(p14.on_grey(strips[n][i], STRIPS_AT), [round(FOOT_ROOM * STRIPS_AT)], ticks)
    take_pic = lambda f: p14.on_grey(Image.open(os.path.join(HERE, f)).convert('RGBA'), TAKES_AT)
    blocks = [(f"THE TWO TAKES AS THE TOOL GAVE THEM, at {TAKES_AT} of their px, and TAKE 12'S STRIPS at {STRIPS_AT}",
               [[("TAKE 11 (the thirteenth sheet's).", take_pic(TAKE11), []), ("TAKE 12, NEW.", take_pic(TAKE12), [])]
                + [(f"12, strip {n}: {'AS CUT' if i else 'BEFORE'}.", strip_pic(n, i), []) for n in ('a', 'b') for i in (0, 1)]]),
              (f"THE WALLS AT THE GAME'S OWN PX, 100 percent, {WALL[1]}, about the knight", [[(w, wall_cut(k, CLOSE_WALL, 1), []) for k, w in words]]),
              (f"A LONGER STRETCH OF EACH WALL, one px of two, {WALL[1]}", [[(w, wall_cut(k, LONG_WALL, 0.5), []) for k, w in words]]),
              (f"THE APPROVED PICTURE OF LAND 2 (key LA2), whole, at {APPROVED_AT} of its px", [[("Approved by Brandon. The rim is held against it.", appr, [])]])]
    faults = open(FAULT).read().strip() if os.path.exists(FAULT) else NOT_YET
    faults, _, seen_length = faults.partition(LENGTH_SPLIT); faults, seen_length = faults.strip(), seen_length.strip() or NOT_YET
    M = made; A, B, L = M['take_11'], M['take_12'], M['the_left_side_as_cut_today']; lt = M['mean_lightness_of_255_as_drawn_within_LIT_L_past_the_line']
    pct = lambda d: ', '.join(f"{n} {v['px_5_25_50_75_95_100_of_100_rows']}" for n, v in d.items())
    n_laid = {n: len(v) for n, v in B['as_cut']['the_leaves_laid'].items()}; twice = sum(l['laid_once_before'] for v in B['as_cut']['the_leaves_laid'].values() for l in v)
    drawn = lambda H: ' '.join(f"Strip {n}: {v['rows_drawn_back']} rows ({v['share_of_its_rows']} of them), by {v['drawn_back_by_px_at_most']} px at most." for n, v in H.items())
    n_len = len(whole['stills']); n_pages = 1 + int(np.ceil(n_len / LENGTH_PER_PAGE))
    legend = [('WHAT THIS SHEET IS', "Row O1735, land 2's rim, a WORKING LOOK ONLY. The lead's fb97 (3): on the fourteenth sheet's second page three forks alike one above another read as ONE TREE COPIED, to my eye and to floor reader 2's; "
               "so the ONE take more is made (trees unlike in girth, lean and roots) and THE RIGHT WALL IS CUT FROM BOTH TAKES BY TURNS, by make.py's own way, IN SCRATCH ALONE, on a sheet first. "
               f"This is page 1 of {n_pages}; the pages after it show the wall by turns down its whole length. NOTHING IS CUT INTO A PIECE OF THE REPO, NO KEY, NOTHING IN A PACK, no piece of make.py and no file of src moves. "
               "NOT APPROVED: no look is finished before Brandon has approved the look sample."),
              ('THE TAKE MADE', f"TAKE 12: {TAKE12}, the tool's file, bytes untouched: {file12['px'][0]}x{file12['px'][1]} RGBA, {file12['bytes']:,} B, sha256 {file12['sha256']}. Generated {TAKE12_MADE} (my record's stamp), model {MODEL}, ONE call, ONE take, kept as a working take. "
               f"Its prompt whole: {TAKE12_PROMPT} (sha256 {prompt_sha}): take 11's with the trees asked unlike one another in girth, lean and roots and set back behind the ivy. Its inputs, in order: {TAKE12_INPUTS[0]} (sha256 {input_sha}), then the approved picture of land 2. "
               "COUNTED: this sheet 1 made, 1 kept as working (the rim 12 made, 12 kept as working; land 2 in all 23 made, 23 kept as working, 0 approved: my record's figures)."),
              ('TAKE 12 CUT', f"As take 11 was on the fourteenth sheet (proof_fourteenth.py's `cut11`). THE FOOT HELD, by script, nothing painted: to {next(iter(B['held'].values()))['held_to_px']} px before the cut (the left side's foot as cut is {max(L['the_feet_depth_px'].values())} px deep; {T12_HOLD_LESS} px less), "
               f"each row drawn back by one share of the foot's slow depth past {T12_HOLD_FROM} px (take 11: {p14.HOLD_FROM} px; with that take 12's foot found no share that holds it): PICKS BY TRIAL. {drawn(B['held'])} "
               f"DROPPED: {sum(len(v) for v in T12_DROP.values())} stretches ({', '.join(f'strip {n}: ' + ', '.join(f'{a} to {b}' for a, b in v) for n, v in T12_DROP.items())}; rows of the take, read by eye at three times its px), where a root or a trunk crosses the line; "
               "strip b's 480 to 560 is no root but a stretch the hold left level, longer than one L with what stood beside it. "
               f"The take's own leaves of a free stretch are laid there ({', '.join(f'strip {n}: {v} parts' for n, v in n_laid.items())}; laid a second time: {twice}); the whole foot waved; the run into the upper run's dark over {B['as_cut']['into_the_dark_over_this_share_of_the_depth']} of its depth (the left side's share); "
               f"ONE figure {B['the_lightness']['one_figure_on_every_px']} on every px, the colour kept. TAKE 11 is cut with the fourteenth sheet's own picks (its figure {A['the_lightness']['one_figure_on_every_px']})."),
              ('BY TURNS', f"The right wall's pieces one after the other: {', '.join(whole['pieces'])} (take 11's first strip, take 12's first, take 11's second, take 12's second), {whole['the_walls_pieces_once_each_L']} L in all, after which the wall begins anew. "
               f"Every piece is drawn on ONE length, take 11's ({whole['every_piece_is_drawn_on_the_length_px_of_the_take']} px of the take): take 12's pieces are {whole['take_12s_pieces_are_long_px']} px long and are drawn at {whole['take_12_is_drawn_at_this_share_of_its_length']} of their length. "
               "A join of two pieces is laid as every join of a side is: one piece ends, the next begins, nothing blended."),
              ('THE VIEW', f"As on the fourteenth sheet: the camera's own lines at the data's start (field_zoom_start {start}; camera_wall_overscan_L {over}), from tests/world/floors/rim-shown.test.ts, shape {p3.SHAPE}; "
               "a right wall's still laid turned over and turned back, the knight against the line."),
              ('THE TREE', f"{here}. The bodies and the approved picture (sha256 {appr_sha}) are as this commit holds them, read from its own store where the sparse tree lays no file, none fetched. Take 11: {TAKE11}, sha256 {file11['sha256']}."),
              ('MEASURED BY THIS SCRIPT (asserted before a page is written)', "Each take on disk is the take named (sha256). Held, each reads on the same two lines as before and its foot reaches no further than its hold. "
               f"AS CUT: THE FEET are {list(A['as_cut']['the_feet_depth_px'].values())} px (take 11) and {list(B['as_cut']['the_feet_depth_px'].values())} px (take 12) deep, a strip each, NO DEEPER THAN THE LEFT SIDE'S {list(L['the_feet_depth_px'].values())} px; "
               f"THE RUNS are {B['as_cut']['the_run']['depth_L']} L deep, the left side's; THEIR MEAN LIGHTNESS as cut is {A['the_lightness']['take_11s_runs_as_cut']} (take 11) and {B['the_lightness']['take_11s_runs_as_cut']} (take 12) of 255, the left side's {B['the_lightness']['the_left_sides_runs_as_cut']} (within make.py's LIGHT_NEAR {mk.LIGHT_NEAR}); "
               f"THE LONGEST STRAIGHT STRETCH of a foot's outline is {[v['as_cut'] for v in A['as_cut']['longest_straight_stretch_of_the_whole_foots_outline_px'].values()]} px (take 11) and {[v['as_cut'] for v in B['as_cut']['longest_straight_stretch_of_the_whole_foots_outline_px'].values()]} px (take 12), one L being {round(mk_one_L(), 2)} px. "
               "The wall by turns differs from the wall of take 11 alone; with the cut feet the ground shows through within proof_third.py's SHUT_L of the line. "
               f"WRITTEN, NOT ASSERTED. THE FOOT'S REACH ALONG THE RUN, px at 5, 25, 50, 75, 95 and 100 of 100 rows: take 12 as the tool gave it {pct({n: v['the_foot_as_the_tool_gave_it'] for n, v in B['held'].items()})}; as cut {pct(B['as_cut']['the_feet_along_the_run'])}; take 11 as cut {pct(A['as_cut']['the_feet_along_the_run'])}; the left side as cut {pct(L['the_feet_along_the_run'])}. "
               f"MEAN LIGHTNESS of 255 as drawn, within {LIT_L} L past the line, {WALL[1]}: the left wall {lt['left_today']}, the right wall of take 11 alone {lt['right_take11']}, by turns {lt['right_turns']}. "
               "NOT MEASURED: whether the two sides read as one wood; whether the wall still reads as one tree copied (seen, on the pages after this)."),
              ('THE SLABS, NOT CURED (the lead\'s fb96 (3): every sheet names them until they are cured)', "The squat slabs of the upper run (take 2) and of the left side (take 4) stand as they stood: each alone at the foot of the trees, reading as a gravestone. "
               "The left wall on this sheet is that left side as cut today. Their cure (into the approved picture's form, or taken out) is one new take each, after this sheet; nothing of it is on this sheet. The right side (takes 11 and 12) holds no stone."),
              ('SEEN ON THIS SHEET, AND THE PICKS ASKED OF THE LEAD', faults),
              ('THE MARGINS', "Over each strip and each wall one tick: THE LINE (no body passes it). Beside a strip of take 12, ticks where a dropped stretch begins and ends.")]
    under_t = f"WORKING pictures, not approved. One take made for this sheet: take 12 (model {MODEL}); both takes cut in scratch alone; no key, nothing in a pack. Tree {here}."
    for old in os.listdir(OUT):
        if 'rim of trees and roots, fifteenth sheet' in old and old.endswith('.jpg'): os.remove(os.path.join(OUT, old))
    numbers = {'sheet': T, 'row': 'O1735', 'tree': here, 'model': MODEL, 'takes_made_for_this_sheet': 1,
               'take_12': {'file': 'assets-src/walls-la2/' + TAKE12, **file12, 'prompt': 'assets-src/walls-la2/' + TAKE12_PROMPT, 'prompt_sha256': prompt_sha, 'inputs_in_order': ['assets-src/walls-la2/' + TAKE12_INPUTS[0], TAKE12_INPUTS[1]], 'first_input_sha256': input_sha,
                           'made_STATED': TAKE12_MADE, 'cut_into_the_repo': False, 'cut_in_scratch': True},
               'take_11': {'file': 'assets-src/walls-la2/' + TAKE11, **file11, 'cut_into_the_repo': False, 'cut_in_scratch': True},
               'the_view': {'field_zoom_start': start, 'camera_wall_overscan_L': over, 'shape': p3.SHAPE, 'from': 'tests/world/floors/rim-shown.test.ts'},
               'made': made, 'read': {'the_walls': read}, 'the_whole_length': {k: v for k, v in whole.items() if k != 'stills'},
               'picks': {'T12_DROP': {k: [list(s) for s in v] for k, v in T12_DROP.items()}, 'T12_HOLD_FROM': T12_HOLD_FROM, 'T12_HOLD_LESS': T12_HOLD_LESS, 'T11_DROP': {k: [list(s) for s in v] for k, v in p14.T11_DROP.items()}, 'T11_HOLD_FROM': p14.HOLD_FROM, 'T11_HOLD_LESS': p14.HOLD_LESS,
                         'WALL': list(WALL), 'GREY': list(GREY), 'CLOSE_WALL': list(CLOSE_WALL), 'LONG_WALL': list(LONG_WALL), 'APPROVED_AT': APPROVED_AT, 'STRIPS_AT': STRIPS_AT, 'TAKES_AT': TAKES_AT, 'FOOT_ROOM': FOOT_ROOM,
                         'LENGTH_COLS': LENGTH_COLS, 'LENGTH_PER_PAGE': LENGTH_PER_PAGE, 'LIT_L': LIT_L},
               'pages': []}
    wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in blocks for row in rows)
    probe = p11.ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for heading, _ in blocks: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
    p35.page(f"{T}: TAKE 12 OF THE RIGHT SIDE (trees unlike in girth, lean and roots) and THE RIGHT WALL CUT FROM TAKES 11 AND 12 BY TURNS, in scratch alone, beside the wall of take 11 alone, the left side and the approved picture", under_t, legend, blocks,
             f"{T}, take 12 and the right wall cut from takes 11 and 12 by turns, beside take 11 alone and the approved picture", numbers)
    # THE PAGES AFTER IT: the wall by turns down its whole length (the lead's fb97 (3))
    lx = whole['line_x']

    def length_pic(j):
        im = whole['stills'][j]; x_0 = im.width - LENGTH_COLS
        return p1.margins(im.crop((x_0, 0, im.width, im.height)), [LENGTH_COLS - lx], [])
    tall = whole['the_window_is_L_tall']
    from_L = lambda j: round(j * tall, 1)
    ordinal = ('second', 'third', 'fourth')
    for k in range(n_pages - 1):
        js = list(range(k * LENGTH_PER_PAGE, min((k + 1) * LENGTH_PER_PAGE, n_len)))
        blocks2 = [(f"THE WALL BY TURNS, STILLS {js[0] + 1} TO {js[-1] + 1} OF {n_len}, 100 percent",
                    [[(f"Still {j + 1} of {n_len}: {from_L(j)} L to {from_L(j + 1)} L of the length, the window's right {LENGTH_COLS} columns, its whole height.", length_pic(j), []) for j in js]])]
        legend2 = [('WHAT THIS PAGE IS', f"Page {k + 2} of {n_pages} of the fifteenth sheet, row O1735, a WORKING LOOK ONLY, by the lead's fb97 (3): the cut right wall \"down its whole length at the games own size on the upright phone, in as many stills as the wall is long\", "
                    f"now THE WALL CUT FROM TAKES 11 AND 12 BY TURNS: its {len(whole['pieces'])} pieces ({', '.join(whole['pieces'])}) one after the other, {whole['the_walls_pieces_once_each_L']} L in all, after which the wall begins anew. "
                    f"The window ({WALL[1]}) is {tall} L tall at field_zoom_start {start}: so {n_len} stills, each the same window with the wall alone moved on by one window's height; the first is the first page's own. "
                    "The ground and the bodies are the same in each (a still, not a walk). Read from left to right as from the top down. NOT APPROVED."),
                   ('MEASURED BY THIS SCRIPT (asserted before the page is written)', "Each still is laid and proved as the first page's right wall is (proof_third.py's `measure`: the camera's line, the run's depth, the foot's reach, the ground showing through within SHUT_L of the line); no two of them are equal. "
                    + ' '.join(f"Still {j + 1}: the foot reaches {whole['read'][j]['the_left_foots_reach_read_L']} L, shut {whole['read'][j]['the_foot_is_shut_this_far_inside_the_line_L']} L inside the line." for j in js)
                    + " NOT MEASURED: whether trees alike one above another still read as one tree copied (seen, below)."),
                   ('SEEN ON THESE PAGES: THE ONE TREE', seen_length),
                   ('THE SLABS, NOT CURED', "The squat slabs of the upper run (take 2) and of the left side (take 4) stand as they stood; their cure comes after this sheet (the lead's fb96 (3)). The right wall holds no stone."),
                   ('THE MARGINS', "Over each still one tick: THE LINE (no body passes it).")]
        p35.page(f"{T}, {ordinal[k]} page: THE RIGHT WALL CUT FROM TAKES 11 AND 12 BY TURNS DOWN ITS WHOLE LENGTH at the game's own size on the upright phone, stills {js[0] + 1} to {js[-1] + 1} of {n_len}", under_t, legend2, blocks2,
                 f"{T}, {ordinal[k]} page, the right wall by turns down its whole length at the game's own size, stills {js[0] + 1} to {js[-1] + 1}", numbers)
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1)
    print(json.dumps({'pages': numbers['pages'], 'made': made}))


def mk_one_L():
    return json.load(open(os.path.join(HERE, 'make.json')))['px_to_one_L']


if __name__ == '__main__':
    main()
