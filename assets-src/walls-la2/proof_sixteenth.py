"""LAND 2, THE RIM OF TREES AND ROOTS, THE SIXTEENTH WORKING SHEET: TAKE 15 OF THE RIGHT SIDE IN TAKE 11'S PLACE, THE
RIGHT WALL CUT FROM TAKES 12 AND 15 BY TURNS, ITS JOINS LAPPED, IN SCRATCH ALONE (row O1735; the lead's fb98 of Dec
12, 2026, 11:41 PM MT: "ONE take more of the kind of take 12 (trees unlike in girth, lean and roots, no stone) to
stand in the place of take 11 in the turns; the wall is then cut from take 12 and the new take by turns on the
sixteenth sheet, and no further take of the right wall before my word on that sheet." And: "Two of them I ask you to
cure with the new take or to say why not: the broken stump as the lightest thing on the wall, and the level lines
where two pieces meet." His bar: "working looks, not approved; nothing in a pack, no key, no file of src before the
look sample is approved").

  RIM_SHOWN_OUT=out/work/floors/rim-shown node_modules/.bin/vitest run tests/world/floors/rim-shown.test.ts --fsModuleCache=false
  RIM_SIXTEENTH_SCRATCH=<an empty folder> python3 -B assets-src/walls-la2/proof_sixteenth.py

Pages into assets-src/walls-la2/proof/ (or into RIM_SIXTEENTH_OUT), JPEG, with sixteenth-sheet.json beside them. The
script takes NO file out of its out folder: a former page of this sheet whose name has changed is named on its last
line and taken out by hand, by its whole path. ONE TAKE WAS MADE FOR THIS SHEET, by the tool, not by this script:
take 15 (original/rim_side_right_t5.png, its prompt prompts/take15_side_right.txt). NOTHING IS CUT INTO A PIECE OF THE
REPO: the pieces of both takes are written into the scratch folder and taken out again, file by file; no piece of
make.py moves, no key, nothing in a pack or in the game.
 - THE CUT OF EACH TAKE: proof_fifteenth.py's `cut_of` (proof_fourteenth.py's `cut11` told another take). TAKE 12 is
   cut with the fifteenth sheet's own picks. TAKE 15's drops are read anew by eye on the take at twice its size with
   the line drawn in; its hold's figures are take 12's.
 - THE STUMP (the lead's fb98): it stands in take 12's strip a. A new take cannot take it out of take 12, and a
   stump darkened by hand would be painted. So THE WALL IS CUT FROM THREE PIECES: take 15's first, take 12's strip b,
   take 15's second (WALL_PIECES); take 12's strip a, the stump's, is LEFT OUT of the wall (the take's file stands
   whole). Take 15's prompt asks no stump and no pale bare wood.
 - THE LEVEL LINES (the lead's fb98): a new take alone cannot cure them, for a join's other half is take 12's end. So
   THE JOINS ARE LAPPED BY SCRIPT, nothing painted, no px blended (`lapped`): the last LAP_PX rows of a piece and the
   first LAP_PX rows of the piece after it lie over one another; in that band a px is the one piece's or the
   other's, and the edge between them is make.py's own ragged edge (a ramp along the run moved by the lightness of the
   coming piece's leaves, RAG and SOFT), so that it runs round whole leaves and not level across the wall. Each piece
   is shorter by LAP_PX. Take 15's prompt asks ends of plain ivy alike, so that an edge round leaves has leaves to
   run round. SHOWN BOTH WAYS: the same three pieces joined level, as every side's are today, and lapped.
 - SHOWN, the first page: takes 12 and 15 as the tool gave them; take 15's strips before and as cut; the left wall as
   cut today, the right wall of the three pieces joined level and lapped, about the knight and over a longer
   stretch; the three joins at twice the game's px, level beside lapped; the approved picture. The pages after it:
   the lapped wall down its whole length at the game's own size, LENGTH_PER_PAGE stills a page (proof_fourteenth.py's
   way). What is seen there stands in the faults' file after the line LENGTH_SPLIT.
 - NOT SHOWN: the upper right corner (the twelfth sheet's stands); the fifteenth sheet's wall of takes 11 and 12 (its
   own pages stand).
PROVED before a page is written: each take on disk is the take named (sha256); held, each reads on the same lines as
before and its foot reaches no further than its hold; AS CUT each foot is no deeper than the left side's as cut,
each run is the left side's depth, each take's runs are as light as the left side's within LIGHT_NEAR, no straight
stretch of a foot's outline is longer than one L (make.py's own assert); in a lapped join every px is one piece's or
the other's own px, each piece gives px to it, and its edge is level over less than the run's whole depth; the lapped
wall differs from the level one; no two stills of the length are equal. Written, not asserted: the feet's reach
along the run, the rows drawn back, the leaves laid, the lightness as drawn, how level each join's edge is.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True
_spec = importlib.util.spec_from_file_location('rim_fifteenth', os.path.join(HERE, 'proof_fifteenth.py'))
p15 = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(p15)
p14, p13, p11, p6, p3, mk, p1, p25, p35 = p15.p14, p15.p13, p15.p11, p15.p6, p15.p3, p15.mk, p15.p1, p15.p25, p15.p35
MODEL = p6.MODEL
FAULT = os.path.join(HERE, 'sixteenth-sheet-faults.txt')
RECORD = 'sixteenth-sheet.json'
APPROVED = p15.APPROVED
TAKE12, TAKE12_SHA = p15.TAKE12, p15.TAKE12_SHA
TAKE15 = 'original/rim_side_right_t5.png'
TAKE15_SHA = '2c874b922d26ad04787f1f8af091f58224340272c822e2ac517be3445afece0f'
TAKE15_PROMPT = 'prompts/take15_side_right.txt'
TAKE15_INPUTS = ('prompts/take11_input_left_side_no_stone.png', APPROVED)      # in the order the tool was given them; the second by its path from the repo's root
TAKE15_MADE = 'Dec 12, 2026, 11:44 PM MT'                                      # STATED: my record's stamp of the one call
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn)
# take 15, rows of the take, from and to, read by eye at twice its size with the line drawn in (the wood to the
# right): where a trunk or a root crosses the line. Its strip a: none read.
T15_DROP = {'a': (), 'b': ((1150, 1290), (1850, 1900))}
T15_HOLD_FROM = p15.T12_HOLD_FROM       # px: proof_fourteenth.py's HOLD_FROM for take 15: take 12's
T15_HOLD_LESS = p15.T12_HOLD_LESS       # px: proof_fourteenth.py's HOLD_LESS for take 15: take 12's
WALL_PIECES = (('15', 'b'), ('12', 'b'), ('15', 'a'))      # the wall's pieces one after the other: a take, its strip; take 12's strip a (the stump's) left out
LAP_PX = 2 * mk.JOIN        # px of the take along the run over which two pieces lap at a join (twice make.py's JOIN)
JOIN_DOWN_L = 2.0           # a join is shown this far under the knight ...
JOIN_BOX = (300, 150, 70)   # ... in so many columns from FOOT_ROOM px on the ground's side of the line, so many rows above the join and under it, at twice the game's px
WALL, GREY, CLOSE_WALL, LONG_WALL = p15.WALL, p15.GREY, p15.CLOSE_WALL, p15.LONG_WALL
APPROVED_AT, STRIPS_AT, FOOT_ROOM, TAKES_AT = p15.APPROVED_AT, p15.STRIPS_AT, p15.FOOT_ROOM, p15.TAKES_AT
LENGTH_COLS = p15.LENGTH_COLS
LENGTH_PER_PAGE = 2         # stills of the whole length on one page (a page stays under the sheets' limit of bytes)
LENGTH_SPLIT = p15.LENGTH_SPLIT
LIT_L = p15.LIT_L
LUM = p14.LUM
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, sixteenth sheet"
NOT_YET = 'NOT YET WRITTEN: this page is a first look for the builder alone and goes to nobody.'


def level_run(edge):
    """The longest stretch of columns over which a join's edge stays within make.py's STRAIGHT px: px."""
    best = 0
    for i in range(len(edge)):
        lo = hi = edge[i]; j = i
        while j + 1 < len(edge) and max(hi, edge[j + 1]) - min(lo, edge[j + 1]) <= mk.STRAIGHT:
            j += 1; lo, hi = min(lo, edge[j]), max(hi, edge[j])
        best = max(best, j - i + 1)
    return best


def lapped(side, scratch, tag):
    """THE JOINS LAPPED (the docstring). `side`: pieces written the right way round, a row of the file a px along the
    run. Returns the side with every piece shorter by LAP_PX, written into `scratch`, and what each join holds."""
    n = len(side['pieces']); keys = ('run', 'foot')
    arr = [{k: np.asarray(Image.open(p[k]).convert('RGBA')) for k in keys} for p in side['pieces']]
    wide = max(a['foot'].shape[1] for a in arr)
    for a in arr:       # a right side's foot is written with its last column at the line: every foot on one width
        f = a['foot']; a['foot'] = np.concatenate([np.zeros((f.shape[0], wide - f.shape[1], 4), np.uint8), f], 1)
        assert a['run'].shape[0] == f.shape[0] > 4 * LAP_PX
    assert len({a['run'].shape[1] for a in arr}) == 1, 'the runs are not of one depth'
    ramp = ((np.arange(LAP_PX) + 0.5) / LAP_PX)[:, None]
    pieces, joins = [], []
    for i, p in enumerate(side['pieces']):
        q = dict(p); nxt = arr[(i + 1) % n]; fact = {'the_piece_that_ends': p['name'], 'the_piece_that_begins': side['pieces'][(i + 1) % n]['name']}
        for key in keys:
            A = arr[i][key]; ends, begins = A[len(A) - LAP_PX:], nxt[key][:LAP_PX]
            solid = begins[..., 3] > 0
            lum = begins[..., :3].astype(np.float32) @ LUM
            light = np.clip(lum / (2 * max(float(np.median(lum[solid])) if solid.any() else 1.0, 1.0)), 0, 1)
            light = np.asarray(Image.fromarray((light * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(mk.SOFT))).astype(np.float32) / 255     # whole leaves, no single px
            light = np.where(solid, light, 0.5)                                 # where the coming piece holds nothing, the ramp alone
            w = ramp + mk.RAG * (light - 0.5) > 0.5                             # True: the coming piece's px
            band = np.where(w[..., None], begins, ends)
            assert (np.where(w[..., None], band == begins, band == ends)).all(), 'a px of a lapped join is neither piece\'s own'
            assert w.any() and not w.all(), 'a lapped join holds one piece alone'
            edge = (~w).sum(0)                                                  # a column: how many of its rows are still the ending piece's
            fact[key] = {'px_of_the_piece_that_begins': int(w.sum()), 'share': round(float(w.mean()), 4), 'the_edge_lies_rows_into_the_band_least_and_most': [int(edge.min()), int(edge.max())],
                         'longest_stretch_of_the_edge_within_STRAIGHT_px': level_run(edge), 'of_columns': int(w.shape[1])}
            if key == 'run': assert fact[key]['longest_stretch_of_the_edge_within_STRAIGHT_px'] < w.shape[1], 'a lapped join\'s edge is level across the whole run'
            out = np.concatenate([A[LAP_PX:len(A) - LAP_PX], band], 0)
            to = os.path.join(scratch, f'{tag}_' + os.path.basename(p[key])); Image.fromarray(np.ascontiguousarray(out), 'RGBA').save(to); q[key] = to
        q['foot_depth_px'] = wide
        pieces.append(q); joins.append(fact)
    cut = mk_one_L(); long_px = side['the_run']['length_px'] - LAP_PX
    return {**side, 'pieces': pieces, 'the_run': {**side['the_run'], 'length_px': long_px, 'length_L': round(long_px / cut, 4)}}, joins


def step_at(side):
    """Written, not asserted: how unlike the two rows are that meet at a level join, beside a piece's own rows one
    under the other (mean difference of 255, a channel a px, the run alone)."""
    out = []
    runs = [np.asarray(Image.open(p['run']).convert('RGB')).astype(np.float32) for p in side['pieces']]
    for i, p in enumerate(side['pieces']):
        A, B = runs[i], runs[(i + 1) % len(runs)]
        own = np.abs(np.diff(A, axis=0)).mean((1, 2))
        out.append({'the_piece_that_ends': p['name'], 'at_the_join': round(float(np.abs(A[-1] - B[0]).mean()), 2), 'its_own_rows_median': round(float(np.median(own)), 2), 'its_own_rows_95_of_100': round(float(np.percentile(own, 95)), 2)})
    return out


def lay_all(scratch):
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    make = json.load(open(os.path.join(HERE, 'make.json')))
    cutL = make['side_left']
    for d in (make, cutL):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    s12, _, hold12, file12, light12 = p15.cut_of(make, scratch, '12', TAKE12, TAKE12_SHA, p15.T12_DROP, p15.T12_HOLD_FROM, p15.T12_HOLD_LESS)
    print('cut 12', light12, [p['foot_depth_px'] for p in s12['pieces']], flush=True)
    s15, first15, hold15, file15, light15 = p15.cut_of(make, scratch, '15', TAKE15, TAKE15_SHA, T15_DROP, T15_HOLD_FROM, T15_HOLD_LESS)
    print('cut 15', light15, [p['foot_depth_px'] for p in s15['pieces']], flush=True)
    one_L = make['px_to_one_L']
    for s in (s12, s15):
        for p in s['pieces']: assert p['longest_straight_stretch_of_the_whole_foots_outline_px']['as_cut'] <= one_L, (p['name'], 'a straight stretch of its foot\'s outline is longer than one L')
    deep = s15['the_run']['depth_px']; assert deep == s12['the_run']['depth_px']; y0 = s15['columns_of_the_take'][0]
    strips = {n: (p14.strip_before(scratch, first15, n, deep).copy(), p14.strip_after(s15, '15' + n, deep)) for n in ('a', 'b')}      # the soft-out take in scratch is take 15's: it was cut last
    by_name = {p['name']: p for s in (s12, s15) for p in s['pieces']}
    level = {**s15, 'pieces': [by_name[t + n] for t, n in WALL_PIECES]}        # BY TURNS, on take 15's length, joined level
    laps, joins = lapped(level, scratch, 'lap')
    share = s15['the_bark']['into_the_dark_over_this_share_of_the_depth']; assert share == s12['the_bark']['into_the_dark_over_this_share_of_the_depth']
    trl = p6.turned(make, level, 'level'); trl['picks'] = {**make['picks'], 'TOP_SHARE': share}
    trt = p6.turned(make, laps, 'laps'); trt['picks'] = {**make['picks'], 'TOP_SHARE': share}
    win, name = WALL; wall = ((win, name, 'the right wall') + tuple(p11.SEAM_WALL),)
    assert p6.STILLS_L == ((win, name, 'the left wall') + tuple(p11.SEAM_WALL),), 'the left wall is laid otherwise than the right'
    walls, read = {}, {}
    for k, (m, w, kw) in {'left_today': ({**make, 'left': cutL, 'picks': {**make['picks'], 'TOP_SHARE': cutL['the_bark']['into_the_dark_over_this_share_of_the_depth']}}, p6.STILLS_L, {}),
                          'right_level': (trl, wall, {'mirrored': True}),
                          'right_lapped': (trt, wall, {'mirrored': True})}.items():
        s, r, start, over = p3.measure(m, w, **kw)
        walls[k] = (s[win][0]['run'], s[win][1], s[win][4], s[win][5]); read[k] = r[win]
        print(k, walls[k][0].size, flush=True)
    assert not np.array_equal(np.asarray(walls['right_level'][0]), np.asarray(walls['right_lapped'][0])), 'the lapped wall is the level one'
    # THE THREE JOINS, level and lapped: the same window, a join JOIN_DOWN_L under the knight
    at_joins = []
    for above in range(len(WALL_PIECES)):
        pair = {}
        for k, m in (('level', trl), ('lapped', trt)):
            s, r, _, _ = p3.measure(m, ((win, name, 'the right wall', JOIN_DOWN_L, above),), mirrored=True)
            pair[k] = (s[win][0]['run'], s[win][1], s[win][4], s[win][5])
        at_joins.append(pair); print('join', above + 1, flush=True)
    # THE LAPPED WALL DOWN ITS WHOLE LENGTH, proof_fourteenth.py's way
    still0, _, pxl0, _ = walls['right_lapped']; tall_L = still0.height / pxl0
    whole_L = laps['the_run']['length_L'] * len(laps['pieces']); n_len = int(np.ceil(whole_L / tall_L))
    down0, above0 = p11.SEAM_WALL; keys = ('the_foot_is_shut_this_far_inside_the_line_L', 'the_left_foots_reach_read_L')
    length, length_read = [still0], [{'a_join_lies_under_the_knight_L': down0, **{k: read['right_lapped'][k] for k in keys}}]
    for j in range(1, n_len):
        down = down0 - j * tall_L
        s, r, _, _ = p3.measure(trt, ((win, name, 'the right wall', down, above0),), mirrored=True)
        assert not any(np.array_equal(np.asarray(s[win][0]['run']), np.asarray(q)) for q in length), 'two stills of the wall\'s length are equal'
        length.append(s[win][0]['run']); length_read.append({'a_join_lies_under_the_knight_L': round(down, 3), **{k: r[win][k] for k in keys}})
        print('length', j + 1, 'of', n_len, flush=True)
    whole = {'stills': length, 'read': length_read, 'the_window_is_L_tall': round(tall_L, 3), 'the_walls_pieces_once_each_L': round(whole_L, 3), 'pieces': [p['name'] for p in laps['pieces']], 'line_x': walls['right_lapped'][1],
             'the_piece_that_ends_at_the_first_stills_join': laps['pieces'][above0]['name'], 'joined_level_it_would_be_L': round(level['the_run']['length_L'] * len(level['pieces']), 3),
             'every_piece_is_drawn_on_the_length_px_of_the_take': laps['the_run']['length_px'], 'take_15s_pieces_are_long_px': s15['the_run']['length_px'], 'take_12s_pieces_are_long_px': s12['the_run']['length_px'], 'LAP_PX': LAP_PX}
    light = {k: p13.past_the_line(v[0], v[1], v[2], k != 'left_today') for k, v in walls.items()}
    made = {'take_12': {'held': hold12, 'as_cut': p15.as_cut(s12, cutL), 'the_lightness': light12}, 'take_15': {'held': hold15, 'as_cut': p15.as_cut(s15, cutL), 'the_lightness': light15},
            'the_left_side_as_cut_today': {'the_run': cutL['the_run'], 'the_feet_depth_px': {p['name']: p['foot_depth_px'] for p in cutL['pieces']},
                                           'the_feet_along_the_run': {p['name']: p14.reach_words(p14.reach_of(os.path.join(HERE, p['foot']), False)) for p in cutL['pieces']}},
            'the_joins_lapped': joins, 'the_joins_level': step_at(level),
            'mean_lightness_of_255_as_drawn_within_LIT_L_past_the_line': light}
    return walls, read, made, (file12, file15), here, (start, over), strips, y0, whole, at_joins


def main():
    OUT, scratch = os.environ.get('RIM_SIXTEENTH_OUT') or os.path.join(HERE, 'proof'), os.environ.get('RIM_SIXTEENTH_SCRATCH')
    assert scratch, 'RIM_SIXTEENTH_SCRATCH (an empty folder for the cut pieces, taken out again file by file) must be named'
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    os.makedirs(scratch, exist_ok=True); p6.SCRATCH = scratch
    assert not os.listdir(scratch), ('RIM_SIXTEENTH_SCRATCH is not empty: a run that broke left its pieces', scratch)
    try:
        walls, read, made, (file12, file15), here, (start, over), strips, y0, whole, at_joins = lay_all(scratch)
    finally:
        for f in sorted(os.listdir(scratch)): os.remove(os.path.join(scratch, f))        # the held takes, the cut, lapped and turned pieces, file by file, also where a proof breaks

    appr = Image.open(io.BytesIO(p11.blob(APPROVED))).convert('RGB')
    appr_sha = hashlib.sha256(p11.blob(APPROVED)).hexdigest()
    appr = appr.resize((round(appr.width * APPROVED_AT), round(appr.height * APPROVED_AT)), Image.LANCZOS)
    prompt_sha = hashlib.sha256(open(os.path.join(HERE, TAKE15_PROMPT), 'rb').read()).hexdigest()
    input_sha = hashlib.sha256(open(os.path.join(HERE, TAKE15_INPUTS[0]), 'rb').read()).hexdigest()

    def wall_cut(k, box, at):
        still, line_x, pxl, knight = walls[k]; w, h = box; right = k != 'left_today'
        y_0 = min(max(0, int(knight[1] - h / 2)), still.height - h); x_0 = still.width - w if right else 0
        c = still.crop((x_0, y_0, x_0 + w, y_0 + h))
        if at != 1: c = c.resize((round(w * at), round(h * at)), Image.LANCZOS)
        return p1.margins(c, [round(((w - line_x) if right else line_x) * at)], [])
    words = (('left_today', "THE LEFT WALL as it is cut today (take 4)."), ('right_level', "THE RIGHT WALL OF TAKES 15, 12, 15, JOINED LEVEL (as every side is today)."), ('right_lapped', "THE SAME RIGHT WALL, ITS JOINS LAPPED."))

    def join_cut(i, k):
        still, line_x, pxl, knight = at_joins[i][k]; cols, up, under = JOIN_BOX
        y_j = round(knight[1] + JOIN_DOWN_L * pxl); x_l = still.width - line_x           # the right line's own column
        c = still.crop((x_l - FOOT_ROOM, y_j - up, x_l - FOOT_ROOM + cols, y_j + under))
        return p1.margins(c.resize((c.width * 2, c.height * 2), Image.NEAREST), [FOOT_ROOM * 2], [up * 2])

    def strip_pic(n, i):
        ticks = [round((r - y0) * STRIPS_AT) for st in T15_DROP[n] for r in st]
        return p1.margins(p14.on_grey(strips[n][i], STRIPS_AT), [round(FOOT_ROOM * STRIPS_AT)], ticks)
    take_pic = lambda f: p14.on_grey(Image.open(os.path.join(HERE, f)).convert('RGBA'), TAKES_AT)
    names = whole['pieces']; n_j = len(names)
    blocks = [(f"THE TWO TAKES AS THE TOOL GAVE THEM, at {TAKES_AT} of their px, and TAKE 15'S STRIPS at {STRIPS_AT}",
               [[("TAKE 12 (the fifteenth sheet's). Its left strip, the stump's, is left out of the wall.", take_pic(TAKE12), []), ("TAKE 15, NEW.", take_pic(TAKE15), [])]
                + [(f"15, strip {n}: {'AS CUT' if i else 'BEFORE'}.", strip_pic(n, i), []) for n in ('a', 'b') for i in (0, 1)]]),
              (f"THE WALLS AT THE GAME'S OWN PX, 100 percent, {WALL[1]}, about the knight", [[(w, wall_cut(k, CLOSE_WALL, 1), []) for k, w in words]]),
              ("THE THREE JOINS AT TWICE THE GAME'S PX: LEVEL, AND LAPPED",
               [[(f"Join {i + 1}, {names[i]} ends, {names[(i + 1) % n_j]} begins: {'LAPPED' if k == 'lapped' else 'LEVEL'}.", join_cut(i, k), []) for k in ('level', 'lapped')] for i in range(n_j)]),
              (f"THE APPROVED PICTURE OF LAND 2 (key LA2), whole, at {APPROVED_AT} of its px", [[("Approved by Brandon. The rim is held against it.", appr, [])]])]
    faults = open(FAULT).read().strip() if os.path.exists(FAULT) else NOT_YET
    faults, _, seen_length = faults.partition(LENGTH_SPLIT); faults, seen_length = faults.strip(), seen_length.strip() or NOT_YET
    M = made; A, B, L = M['take_12'], M['take_15'], M['the_left_side_as_cut_today']; lt = M['mean_lightness_of_255_as_drawn_within_LIT_L_past_the_line']
    pct = lambda d: ', '.join(f"{n} {v['px_5_25_50_75_95_100_of_100_rows']}" for n, v in d.items())
    n_laid = {n: len(v) for n, v in B['as_cut']['the_leaves_laid'].items()}; twice = sum(l['laid_once_before'] for v in B['as_cut']['the_leaves_laid'].values() for l in v)
    drawn = lambda H: ' '.join(f"Strip {n}: {v['rows_drawn_back']} rows ({v['share_of_its_rows']} of them), by {v['drawn_back_by_px_at_most']} px at most." for n, v in H.items())
    n_len = len(whole['stills']); n_pages = 1 + int(np.ceil(n_len / LENGTH_PER_PAGE))
    J, JL = M['the_joins_lapped'], M['the_joins_level']
    dropped = ', '.join(f'strip {n}: ' + (', '.join(f'{a} to {b}' for a, b in v) or 'none') for n, v in T15_DROP.items())
    legend = [('WHAT THIS SHEET IS', "Row O1735, land 2's rim, a WORKING LOOK ONLY. The lead's fb98: ONE take more of take 12's kind to stand in take 11's place, the wall cut from take 12 and the new take by turns on this sheet; "
               "and two faults of the fifteenth sheet cured with it or said why not: THE BROKEN STUMP as the lightest thing on the wall, and THE LEVEL LINES where two pieces meet. All IN SCRATCH ALONE, on a sheet first. "
               f"This is page 1 of {n_pages}; the pages after it show the wall down its whole length. NOTHING IS CUT INTO A PIECE OF THE REPO, NO KEY, NOTHING IN A PACK, no piece of make.py and no file of src moves. "
               "NOT APPROVED: no look is finished before Brandon has approved the look sample."),
              ('THE TAKE MADE', f"TAKE 15: {TAKE15}, the tool's file, bytes untouched: {file15['px'][0]}x{file15['px'][1]} RGBA, {file15['bytes']:,} B, sha256 {file15['sha256']}. Generated {TAKE15_MADE} (my record's stamp), model {MODEL}, ONE call. "
               f"Its prompt whole: {TAKE15_PROMPT} (sha256 {prompt_sha}): take 12's with no stump and no pale bare wood asked, no stout trunk, the trunks further back behind the ivy, and both ends of each strip plain ivy alike. "
               f"Its inputs, in order: {TAKE15_INPUTS[0]} (sha256 {input_sha}), then the approved picture (key LA2). "
               "COUNTED: this sheet 1 made, 1 kept as working. Takes 13 and 14 (the slabs' cure, for the sheet after this) were made before it and are not on this sheet: the rim 15 made, 15 kept as working; land 2 in all 26 made, 26 kept as working, 0 approved (my record's figures)."),
              ('TAKE 15 CUT', f"As take 12 was on the fifteenth sheet (proof_fifteenth.py's `cut_of`). THE FOOT HELD, by script, nothing painted: to {next(iter(B['held'].values()))['held_to_px']} px before the cut, take 12's two figures of the hold. {drawn(B['held'])} "
               f"DROPPED: {sum(len(v) for v in T15_DROP.values())} stretches ({dropped}; rows of the take, read by eye at twice its px), where a trunk or a root crosses the line. "
               f"The take's own leaves of a free stretch are laid there ({', '.join(f'strip {n}: {v} parts' for n, v in n_laid.items())}; laid a second time: {twice}); the whole foot waved; the run into the upper run's dark over {B['as_cut']['into_the_dark_over_this_share_of_the_depth']} of its depth; "
               f"ONE figure {B['the_lightness']['one_figure_on_every_px']} on every px, the colour kept. TAKE 12 is cut with the fifteenth sheet's own picks (its figure {A['the_lightness']['one_figure_on_every_px']})."),
              ('THE STUMP: LEFT OUT OF THE WALL', f"The broken stump stands in take 12's strip a. A new take cannot take it out of take 12, and a stump darkened by hand would be painted. So the wall is cut from THREE pieces: {', '.join(names)} "
               f"(take 15's first strip, take 12's strip b, take 15's second), {whole['the_walls_pieces_once_each_L']} L in all, after which it begins anew; take 12's strip a is in no piece of the wall (the take's file stands whole). "
               "Take 15's prompt asked no stump and no pale bare wood. The price: where the wall begins anew, take 15's second strip meets its first (join 3)."),
              ('THE LEVEL LINES: THE JOINS LAPPED, BY SCRIPT', f"A new take alone cannot cure them: a join's other half is take 12's end. So the last {LAP_PX} px of a piece and the first {LAP_PX} px of the piece after it lie over one another (LAP_PX, twice make.py's JOIN); "
               "in that band a px is the one piece's or the other's own px, none blended, none painted, and the edge between them is make.py's own ragged edge (a ramp along the run, moved by the lightness of the coming piece's leaves), so that it runs round whole leaves. "
               f"Each piece is shorter by {LAP_PX} px: every piece is drawn on {whole['every_piece_is_drawn_on_the_length_px_of_the_take']} px of the take (joined level the wall would be {whole['joined_level_it_would_be_L']} L). "
               "Take 15's prompt asked both ends of each strip plain ivy alike. Shown both ways: the same three pieces joined level, and lapped."),
              ('THE VIEW', f"As on the fifteenth sheet: the camera's own lines at the data's start (field_zoom_start {start}; camera_wall_overscan_L {over}), from tests/world/floors/rim-shown.test.ts, shape {p3.SHAPE}; "
               f"a right wall's still laid turned over and turned back, the knight against the line. A join's close view: the same window with a join {JOIN_DOWN_L} L under the knight. NO LONGER STRETCH at one px of two on this page (the fifteenth sheet's first page had one): with it the page is over this folder's 3,000,000 B a page, and the pages after this show the whole length at 100 percent."),
              ('THE TREE', f"{here}. The bodies and the approved picture (sha256 {appr_sha}) are as this commit holds them, read from its own store where the sparse tree lays no file, none fetched. Take 12: {TAKE12}, sha256 {file12['sha256']}."),
              ('MEASURED BY THIS SCRIPT (asserted before a page is written)', "Each take on disk is the take named (sha256). Held, each reads on the same two lines as before and its foot reaches no further than its hold. "
               f"AS CUT: THE FEET are {list(A['as_cut']['the_feet_depth_px'].values())} px (take 12) and {list(B['as_cut']['the_feet_depth_px'].values())} px (take 15) deep, a strip each, NO DEEPER THAN THE LEFT SIDE'S {list(L['the_feet_depth_px'].values())} px. "
               f"THE RUNS are {B['as_cut']['the_run']['depth_L']} L deep, the left side's; THEIR MEAN LIGHTNESS as cut is {A['the_lightness']['take_11s_runs_as_cut']} (take 12) and {B['the_lightness']['take_11s_runs_as_cut']} (take 15) of 255, the left side's {B['the_lightness']['the_left_sides_runs_as_cut']} (within make.py's LIGHT_NEAR {mk.LIGHT_NEAR}). "
               f"THE LONGEST STRAIGHT STRETCH of a foot's outline is {[v['as_cut'] for v in A['as_cut']['longest_straight_stretch_of_the_whole_foots_outline_px'].values()]} px (take 12) and {[v['as_cut'] for v in B['as_cut']['longest_straight_stretch_of_the_whole_foots_outline_px'].values()]} px (take 15), none longer than one L. "
               "IN A LAPPED JOIN every px is one piece's or the other's own, each piece gives px to it, and its edge is level over less than the run's whole depth. The lapped wall differs from the level one; with the cut feet the ground shows through within proof_third.py's SHUT_L of the line. "
               f"WRITTEN, NOT ASSERTED. A JOIN'S EDGE, the longest stretch that stays within make.py's STRAIGHT ({mk.STRAIGHT} px), of the run's {J[0]['run']['of_columns']} px across: level {J[0]['run']['of_columns']} px (the whole); lapped "
               + ', '.join(f"join {i + 1} {j['run']['longest_stretch_of_the_edge_within_STRAIGHT_px']} px" for i, j in enumerate(J))
               + ". THE TWO ROWS THAT MEET AT A LEVEL JOIN differ by " + ', '.join(f"{j['at_the_join']} (join {i + 1}; the ending piece's own rows one under the other: median {j['its_own_rows_median']}, 95 of 100 under {j['its_own_rows_95_of_100']})" for i, j in enumerate(JL))
               + f" of 255, a channel a px. THE FOOT'S REACH ALONG THE RUN, px at 5, 25, 50, 75, 95 and 100 of 100 rows: take 15 as the tool gave it {pct({n: v['the_foot_as_the_tool_gave_it'] for n, v in B['held'].items()})}; as cut {pct(B['as_cut']['the_feet_along_the_run'])}; the left side as cut {pct(L['the_feet_along_the_run'])}. "
               f"MEAN LIGHTNESS of 255 as drawn, within {LIT_L} L past the line, {WALL[1]}: the left wall {lt['left_today']}, the right wall joined level {lt['right_level']}, lapped {lt['right_lapped']}. "
               "NOT MEASURED: whether the two sides read as one wood; whether a lapped join still shows; whether the wall reads as one tree copied (seen, on the pages after this)."),
              ('THE SLABS, NOT CURED (the lead\'s fb96 (3): every sheet names them until they are cured)', "The squat slabs of the upper run (take 2) and of the left side (take 4) stand as they stood: each alone at the foot of the trees, read as a gravestone. "
               "The left wall on this sheet is that left side as cut today. Their cure is one new take each (takes 13 and 14, made, not yet on a sheet): the sheet after this; nothing of it is on this sheet. The right side (takes 12 and 15) holds no stone."),
              ('SEEN ON THIS SHEET, AND THE PICKS ASKED OF THE LEAD', faults),
              ('THE MARGINS', "Over each strip and each wall one tick: THE LINE (no body passes it). Beside a strip of take 15, ticks where a dropped stretch begins and ends. Beside a join's close view one tick: where the ending piece ends (lapped: the band lies above it).")]
    under_t = f"WORKING pictures, not approved. One take made for this sheet: take 15 (model {MODEL}); both takes cut in scratch alone; no key, nothing in a pack. Tree {here}."
    numbers = {'sheet': T, 'row': 'O1735', 'tree': here, 'model': MODEL, 'takes_made_for_this_sheet': 1,
               'take_15': {'file': 'assets-src/walls-la2/' + TAKE15, **file15, 'prompt': 'assets-src/walls-la2/' + TAKE15_PROMPT, 'prompt_sha256': prompt_sha, 'inputs_in_order': ['assets-src/walls-la2/' + TAKE15_INPUTS[0], TAKE15_INPUTS[1]], 'first_input_sha256': input_sha,
                           'made_STATED': TAKE15_MADE, 'cut_into_the_repo': False, 'cut_in_scratch': True},
               'take_12': {'file': 'assets-src/walls-la2/' + TAKE12, **file12, 'cut_into_the_repo': False, 'cut_in_scratch': True, 'its_strip_left_out_of_the_wall': 'a'},
               'the_view': {'field_zoom_start': start, 'camera_wall_overscan_L': over, 'shape': p3.SHAPE, 'from': 'tests/world/floors/rim-shown.test.ts'},
               'made': made, 'read': {'the_walls': read}, 'the_whole_length': {k: v for k, v in whole.items() if k != 'stills'},
               'picks': {'T15_DROP': {k: [list(s) for s in v] for k, v in T15_DROP.items()}, 'T15_HOLD_FROM': T15_HOLD_FROM, 'T15_HOLD_LESS': T15_HOLD_LESS, 'WALL_PIECES': [list(w) for w in WALL_PIECES], 'LAP_PX': LAP_PX,
                         'JOIN_DOWN_L': JOIN_DOWN_L, 'JOIN_BOX': list(JOIN_BOX), 'T12_DROP': {k: [list(s) for s in v] for k, v in p15.T12_DROP.items()}, 'T12_HOLD_FROM': p15.T12_HOLD_FROM, 'T12_HOLD_LESS': p15.T12_HOLD_LESS,
                         'WALL': list(WALL), 'GREY': list(GREY), 'CLOSE_WALL': list(CLOSE_WALL), 'APPROVED_AT': APPROVED_AT, 'STRIPS_AT': STRIPS_AT, 'TAKES_AT': TAKES_AT, 'FOOT_ROOM': FOOT_ROOM,
                         'LENGTH_COLS': LENGTH_COLS, 'LENGTH_PER_PAGE': LENGTH_PER_PAGE, 'LIT_L': LIT_L},
               'pages': []}
    wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in blocks for row in rows)
    probe = p11.ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for heading, _ in blocks: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
    p35.page(f"{T}: TAKE 15 OF THE RIGHT SIDE in take 11's place (no stump, plain ends) and THE RIGHT WALL CUT FROM TAKES 12 AND 15 BY TURNS, the stump's strip left out, ITS JOINS LAPPED, in scratch alone, beside the same wall joined level, the left side and the approved picture", under_t, legend, blocks,
             f"{T}, take 15 and the right wall cut from takes 12 and 15 by turns with its joins lapped, beside the same wall joined level and the approved picture", numbers)
    # THE PAGES AFTER IT: the lapped wall down its whole length
    lx = whole['line_x']

    def length_pic(j):
        im = whole['stills'][j]; x_0 = im.width - LENGTH_COLS
        return p1.margins(im.crop((x_0, 0, im.width, im.height)), [LENGTH_COLS - lx], [])
    tall = whole['the_window_is_L_tall']
    from_L = lambda j: round(j * tall, 1)
    ordinal = ('second', 'third', 'fourth', 'fifth')
    for k in range(n_pages - 1):
        js = list(range(k * LENGTH_PER_PAGE, min((k + 1) * LENGTH_PER_PAGE, n_len)))
        stills_w = f"stills {js[0] + 1} to {js[-1] + 1}" if len(js) > 1 else f"still {js[0] + 1}"
        blocks2 = [(f"THE WALL, {stills_w.upper()} OF {n_len}, 100 percent",
                    [[(f"Still {j + 1} of {n_len}: {from_L(j)} L to {from_L(j + 1)} L of the length, the window's right {LENGTH_COLS} columns, its whole height.", length_pic(j), []) for j in js]])]
        legend2 = [('WHAT THIS PAGE IS', f"Page {k + 2} of {n_pages} of the sixteenth sheet, row O1735, a WORKING LOOK ONLY, by the lead's fb98: THE RIGHT WALL CUT FROM TAKES 12 AND 15 BY TURNS, ITS JOINS LAPPED, down its whole length at the game's own size on the upright phone: "
                    f"its {len(whole['pieces'])} pieces ({', '.join(whole['pieces'])}) one after the other, {whole['the_walls_pieces_once_each_L']} L in all, after which the wall begins anew. "
                    f"The window ({WALL[1]}) is {tall} L tall at field_zoom_start {start}: so {n_len} stills, each the same window with the wall alone moved on by one window's height; the first is the first page's own. "
                    "The ground and the bodies are the same in each (a still, not a walk). Read from left to right as from the top down. NOT APPROVED."),
                   ('MEASURED BY THIS SCRIPT (asserted before the page is written)', "Each still is laid and proved as the first page's right wall is (proof_third.py's `measure`: the camera's line, the run's depth, the foot's reach, the ground's share); no two stills are equal. "
                    + ' '.join(f"Still {j + 1}: the foot reaches {whole['read'][j]['the_left_foots_reach_read_L']} L, shut {whole['read'][j]['the_foot_is_shut_this_far_inside_the_line_L']} L inside the line." for j in js)
                    + " NOT MEASURED: whether trees alike one above another still read as one tree copied; whether a join shows (seen, below)."),
                   ('SEEN ON THESE PAGES', seen_length),
                   ('THE SLABS, NOT CURED', "The squat slabs of the upper run (take 2) and of the left side (take 4) stand as they stood; their cure (takes 13 and 14) comes on the sheet after this (the lead's fb96 (3)). The right wall holds no stone."),
                   ('THE MARGINS', "Over each still one tick: THE LINE (no body passes it).")]
        p35.page(f"{T}, {ordinal[k]} page: THE RIGHT WALL CUT FROM TAKES 12 AND 15 BY TURNS, ITS JOINS LAPPED, DOWN ITS WHOLE LENGTH at the game's own size on the upright phone, {stills_w} of {n_len}", under_t, legend2, blocks2,
                 f"{T}, {ordinal[k]} page, the lapped right wall down its whole length at the game's own size, {stills_w}", numbers)
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1)
    written = {os.path.basename(p['file']) if isinstance(p, dict) and 'file' in p else str(p) for p in numbers['pages']}
    stale = sorted(f for f in os.listdir(OUT) if 'rim of trees and roots, sixteenth sheet' in f and f.endswith('.jpg') and not any(f in w or w in f for w in written))
    print(json.dumps({'pages': numbers['pages'], 'made': made, 'FORMER_PAGES_OF_THIS_SHEET_TO_TAKE_OUT_BY_HAND': stale}))


def mk_one_L():
    return json.load(open(os.path.join(HERE, 'make.json')))['px_to_one_L']


if __name__ == '__main__':
    main()
