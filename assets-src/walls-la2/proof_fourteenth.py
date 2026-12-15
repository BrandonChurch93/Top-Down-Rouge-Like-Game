"""LAND 2, THE RIM OF TREES AND ROOTS, THE FOURTEENTH WORKING SHEET: TAKE 11 OF THE RIGHT SIDE CUT make.py'S WAY, IN
SCRATCH ALONE (row O1735; my pick (2) on the thirteenth sheet, built on by the lead's rule that a seat builds on its
pick unless he says no; his fb95 of Dec 12, 2026, 9:34 PM MT, (a): "no stone, the lefts thin trunks and ivy, its
foot no deeper into the field than the lefts", and his bar: "working looks, not approved; nothing in a pack, no key,
no file of src before the look sample is approved").

  RIM_SHOWN_OUT=out/work/floors/rim-shown node_modules/.bin/vitest run tests/world/floors/rim-shown.test.ts --fsModuleCache=false
  RIM_FOURTEENTH_OUT=<a folder outside the clone> RIM_FOURTEENTH_SCRATCH=<an empty folder outside the clone> python3 -B assets-src/walls-la2/proof_fourteenth.py

Two pages into RIM_FOURTEENTH_OUT, JPEG, with fourteenth-sheet.json beside them (both folders MUST be named: the
script takes a former page of this sheet out of its out folder, and that folder is never the tracked proof/; the
pages are laid into proof/ by copy). NO TAKE IS MADE. NOTHING IS CUT INTO A PIECE OF THE REPO: the pieces of take 11 are
written into the scratch folder and taken out again, file by file; no piece of make.py moves, no key, nothing in a
pack or in the game.
 - THE RUN HELD (the thirteenth sheet's): what the take holds deeper in the wood than the left side's run is left out.
 - THE FOOT HELD (held, new here; nothing painted): the take's foot is held to the left side's foot as cut less
   HOLD_LESS px (the wave of the cut lays a stretch up to make.py's WAVE further in). Each row's own px are DRAWN
   BACK across the line by ONE share of the foot's SLOW depth past HOLD_FROM (the row's reach read over one L of
   rows): the least share that brings the strip's deepest row to the hold. The draw follows the slow depth alone,
   so a whole clump moves together, the outline keeps its own small shape, and a thin stretch (slow depth under
   HOLD_FROM) stays as the tool gave it. The moved px are laid over the take's own from make.py's OWN_OVER px past
   the line on, beginning at make.py's ragged edge (RAG and SOFT): the way make.py's wave moves a stretch in its
   place. Past the line the run loses no px.
   TRIED BEFORE THIS AND LEFT (each stopped at make.py's own assert, a straight stretch of the whole foot's outline
   longer than one L, or at this file's, a foot deeper than the left's): a level cap at the hold (a level stretch);
   every row drawn back by one share of its own reach (the thin stretches went level); the slow depth with
   HOLD_FROM at WAVE_KEEP, 12 and 16 and HOLD_LESS at 0 and 7. HOLD_FROM 14 with HOLD_LESS 5 is the one pair of
   those tried that passes both: PICKS by trial, not by rule; a new take or other rows dropped want them tried anew.
 - THE CUT (cut11): make.py's own `cut_take`, as it cuts take 5: the take's soft px left out, the line read, in every
   stretch of T11_DROP (where a root or a trunk crosses the line: read by eye on the take at three times its size
   with the line drawn in) the take's own leaves of a stretch free of them laid, the whole foot waved, the run taken
   into the upper run's dark over the left side's share of its depth, and ONE figure on every px, found here so
   that its runs as cut are as light as the left side's runs as cut (make.py's LIGHT_NEAR).
 - SHOWN: the two strips before and after; four of the dropped stretches at twice their px, before and after; the
   right wall with take 11 cut beside take 11 not cut (the thirteenth sheet's) and the left wall as cut today; the
   upper right corner over take 11 cut, with and without the upper left's piece turned over; the approved picture.
 - THE SECOND PAGE (the lead's fb97 (3) of Dec 12, 2026, 10:37 PM MT: "show the cut right wall down its whole length
   at the games own size on the upright phone, in as many stills as the wall is long"): the first page's still of
   the cut right wall, then the same window with the wall alone moved on by one window's height each time
   (proof_third.py's `seam_down`), each laid and proved by `measure`, until every piece has been shown once; of
   each still the window's right LENGTH_COLS columns at their own px. What is seen there stands in the faults'
   file after the line LENGTH_SPLIT.
PROVED before the page is written: the take on disk is the take named (sha256); held, it reads on the same lines as
before and its foot reaches no further than the hold; AS CUT its foot is no deeper than the left side's as cut, its
run is the left side's depth, its runs are as light as the left side's within LIGHT_NEAR; the right wall with take
11 cut differs from take 11 not cut; the corner's proofs are the twelfth sheet's. Written, not asserted: the feet's
reach along the run beside the left's, the rows drawn back, the leaves laid, the lightness as drawn.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True
_spec = importlib.util.spec_from_file_location('rim_thirteenth', os.path.join(HERE, 'proof_thirteenth.py'))
p13 = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(p13)
p12, p11 = p13.p12, p13.p11
p7, p6, p3, mk, p1, p25, p35 = p13.p7, p13.p6, p13.p3, p13.mk, p13.p1, p13.p25, p13.p35
MODEL = p6.MODEL
FAULT = os.path.join(HERE, 'fourteenth-sheet-faults.txt')
RECORD = 'fourteenth-sheet.json'
TAKE11, TAKE11_SHA, APPROVED = p13.TAKE11, p13.TAKE11_SHA, p13.APPROVED
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn)
# where a root or a trunk crosses the line of take 11: rows of the take, from and to, read by eye on the take at three
# times its size with the line drawn in (col 90 of its left strip 'a', col 469 of its right strip 'b'; the wood to the right)
T11_DROP = {'a': ((215, 290), (470, 595), (1165, 1245), (1500, 1645), (1885, 2010)),
            'b': ((200, 315), (545, 610), (925, 1010), (1535, 1650))}
T11_SHUT = {}               # rows that are no drop, yet no source of leaves (none read so far)
HOLD_FROM = 14              # px: where the foot's slow depth is under this, nothing is drawn back: its thin stretches stay as the tool gave them
HOLD_STEPS = 30             # halvings in the search of the hold's share
HOLD_LESS = 5               # px: the take's foot is held to the left side's foot as cut less this, before the cut
TWICE = False               # make.py's `twice`: not needed, the take holds more leaves than root at its line
WALL, CORNER, GREY = p13.WALL, p13.CORNER, p13.GREY
CLOSE_WALL = p13.CLOSE_WALL
LONG_WALL = (520, 1000)     # columns and rows of a wall's still shown at one px of two, about the knight
APPROVED_AT = 0.4           # the approved picture is shown at this share of its px
STRIPS_AT = 0.4             # the strips, before and after, at this share of their px
FOOT_ROOM = 60              # px of the ground's side shown beside a strip's line
CLOSE_DEEP = 110            # px of the wood's side shown past the line in a stretch at twice its px
CLOSE_ROWS = 40             # rows shown before and after such a stretch
CLOSE_UPS = (('a', 1), ('a', 3), ('b', 0), ('b', 3))    # the stretches of T11_DROP shown at twice their px: a strip, then which of its stretches
LENGTH_COLS = 600           # columns of each whole-length still shown at the game's own px, from the window's right edge: the wall, its foot, the knight and ground beside them
LENGTH_SPLIT = '== THE LENGTH =='     # in the faults' file: what stands after this line is written on the second page
LIT_L = p13.LIT_L
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, fourteenth sheet"
LUM = np.array([0.299, 0.587, 0.114], dtype=np.float32)     # make.py's own, for the ragged edge


def reach_of(file, mirrored):
    """How far a foot as written reaches inside the line, a row of the take: px. A mirrored side's foot is written the
    take's own way round (its last column at the line); the left's with its first column at the line."""
    on = np.asarray(Image.open(file))[..., 3] > 0
    if mirrored: on = on[:, ::-1]
    return np.where(on.any(1), on.shape[1] - np.argmax(on[:, ::-1], 1), 0)


def reach_words(r):
    thin = r < mk.WAVE_KEEP
    return {'px_5_25_50_75_95_100_of_100_rows': [int(v) for v in np.percentile(r, (5, 25, 50, 75, 95, 100))],
            'share_of_rows_thinner_than_WAVE_KEEP': round(float(thin.mean()), 4),
            'longest_stretch_thinner_than_WAVE_KEEP_px': int(max((len(s) for s in ''.join('x' if v else ' ' for v in thin).split()), default=0))}


def held(make, scratch):
    """Take 11 with its soft px left out, its run held to the left side's depth and its foot held to the left side's
    foot as cut less HOLD_LESS, written into `scratch` as take11_held.png (the take's own way round). Returns the first
    reading (lines, depth), the hold's own figures, and the take's file facts."""
    raw = open(os.path.join(HERE, TAKE11), 'rb').read(); assert hashlib.sha256(raw).hexdigest() == TAKE11_SHA, 'the take on disk is not the take named'
    im = Image.open(io.BytesIO(raw)); assert im.mode == 'RGBA'
    a = np.asarray(im).copy(); a[a[..., 3] < mk.SOLID_FROM] = 0
    Image.fromarray(a, 'RGBA').save(os.path.join(scratch, 'take11_soft_out.png'))
    cut, dark, cutL = make['px_to_one_L'], make['the_dark'], make['side_left']
    read = lambda f, tag: mk.cut_take(f, tag, True, cut, dark, names=('a', 'b'), soft_out=True, mirror=True)
    first = read('take11_soft_out.png', 'read11')
    deep = cutL['the_run']['depth_px']; assert first['the_run']['depth_px'] >= deep, 'the take\'s run is shallower than the left side\'s'
    hold = max(p['foot_depth_px'] for p in cutL['pieces']) - HOLD_LESS; assert hold > mk.WAVE_KEEP
    m = a[:, ::-1]                                  # the take read left for right, as make.py reads a mirrored side: a view, what is written here is written into the take's own array
    y0, y1 = first['columns_of_the_take']; over = mk.OWN_OVER; size = int(round(cut)) | 1
    out = {}
    for p in first['pieces']:
        r0, line = p['rows_of_the_take'][0], p['line']
        m[:, r0:line - deep] = 0                    # THE RUN HELD: what lies deeper in the wood than the left side's run
        B = m[y0:y1, line - over:p['foot_to'] + 1].astype(np.float32); n_y, n_x = B.shape[:2]      # a row of the take a row; column 0 lies `over` px past the line, the ground to the right
        on = B[:, over:, 3] > 0
        reach = np.where(on.any(1), on.shape[1] - np.argmax(on[:, ::-1], 1), 0)
        base = ndimage.uniform_filter1d(reach.astype(float), size, mode='nearest')     # the foot's slow depth: the row's reach read over one L of rows
        drawn = lambda share: np.minimum(np.ceil(share * np.clip(base - HOLD_FROM, 0, None)).astype(int), np.clip(reach - mk.WAVE_KEEP, 0, None))
        lo, hi = 0.0, 1.0
        if int(reach.max()) <= hold: hi = 0.0
        for _ in range(HOLD_STEPS):                 # THE FOOT HELD: the least share of the slow depth that brings the strip's deepest row to the hold
            mid = (lo + hi) / 2
            if (reach - drawn(mid)).max() <= hold: hi = mid
            else: lo = mid
        draw = drawn(hi); assert (reach - draw <= hold).all(), ('no share of the slow depth holds the foot', p['name'], hold)
        x = np.arange(n_x)[None, :]; at = x + draw[:, None]; ok = at < n_x
        new = np.where(ok[..., None], B[np.arange(n_y)[:, None], np.clip(at, 0, n_x - 1)], 0)       # the row's own px, moved toward the wood
        lum = new[..., :3] @ LUM
        light = np.clip(lum / (2 * max(float(np.median(lum[new[..., 3] > 0])), 1.0)), 0, 1)
        light = np.asarray(Image.fromarray((light * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(mk.SOFT))).astype(np.float32) / 255     # whole leaves, no single px
        ramp = np.clip(x / over, 0, 1)              # 0 where the moved px begin (`over` px past the line), 1 from the line on
        w = ((x >= over) | ((ramp + mk.RAG * (light - 0.5) > 0.5) & (new[..., 3] > 0))) & (draw > 0)[:, None]      # inside the line all; past it only where the moved px is solid: the run loses none
        m[y0:y1, line - over:p['foot_to'] + 1] = np.where(w[..., None], new, B).astype(np.uint8)
        out[p['name']] = {'the_line_is_column_of_the_take': im.width - line, 'the_foot_as_the_tool_gave_it': reach_words(reach), 'held_to_px': int(hold),
                          'share_of_the_slow_depth_drawn_back': round(hi, 4), 'the_slow_depth_is_read_over_rows': size, 'rows_drawn_back': int((draw > 0).sum()), 'share_of_its_rows': round(float((draw > 0).mean()), 4), 'drawn_back_by_px_at_most': int(draw.max()),
                          'px_laid_past_the_line': int(w[:, :over].sum())}
    Image.fromarray(a, 'RGBA').save(os.path.join(scratch, 'take11_held.png'))
    again = read('take11_held.png', 'read11')
    assert [p['line'] for p in again['pieces']] == [p['line'] for p in first['pieces']] and again['the_run']['depth_px'] == deep, 'the held take reads on other lines, or its run is not the left side\'s depth'
    assert max(p['foot_depth_px'] for p in again['pieces']) <= hold, ('the held foot reaches further than the hold', [p['foot_depth_px'] for p in again['pieces']], hold)
    return first, out, {'px': list(im.size), 'bytes': len(raw), 'sha256': TAKE11_SHA}


def cut11(make, scratch):
    """The held take cut by make.py's `cut_take` into `scratch`: the drops, the whole foot's wave, the left side's
    share into the dark, ONE figure on every px so that its runs as cut are as light as the left side's runs as cut."""
    cut, cutL = make['px_to_one_L'], make['side_left']
    share = cutL['the_bark']['into_the_dark_over_this_share_of_the_depth']
    assert share == round(1 - (1 - mk.TOP_SHARE) * make['the_run']['depth_px'] / cutL['the_run']['depth_px'], 4), 'the left side\'s share is not make.py\'s rule'
    want = mk.run_as_cut(cutL)['mean_lightness']                # read while make.py's folder is its own
    here = mk.HERE
    try:
        mk.HERE = scratch
        first, hold, file11 = held(make, scratch)
        one = lambda g: mk.cut_take('take11_held.png', 'side11', True, cut, make['the_dark'], names=('a', 'b'), top_share=share, soft_out=True, drop=T11_DROP, gains=[g] * 3, mirror=True, shut=T11_SHUT, twice=TWICE)
        tried = []; g = 1.0
        for _ in range(mk.LIGHT_STEPS):            # a secant, no more cuts than make.py's halvings: the lightness goes with the figure nearly on a line
            side = one(g); got = mk.run_as_cut(side)['mean_lightness']; tried.append([g, got])
            if abs(got - want) <= mk.LIGHT_NEAR / 4: break
            if len(tried) == 1: g = round(g * want / got, 4)
            else: (g0, m0), (g1, m1) = tried[-2:]; g = round(g1 + (want - m1) * (g1 - g0) / (m1 - m0), 4)
        assert abs(got - want) <= mk.LIGHT_NEAR, ('take 11\'s runs as cut are not as light as the left side\'s', tried, want)
    finally:
        mk.HERE = here
    for p in side['pieces']: p['run'], p['foot'] = os.path.join(scratch, p['run']), os.path.join(scratch, p['foot'])
    assert side['the_run']['depth_px'] == cutL['the_run']['depth_px'], 'take 11\'s run as cut is not the left side\'s depth'
    left_foot = max(p['foot_depth_px'] for p in cutL['pieces'])
    assert max(p['foot_depth_px'] for p in side['pieces']) <= left_foot, ('take 11\'s foot as cut is deeper than the left side\'s', [p['foot_depth_px'] for p in side['pieces']], left_foot)
    side['the_bark'] = {'into_the_dark_over_this_share_of_the_depth': share}
    light = {'the_left_sides_runs_as_cut': want, 'take_11s_runs_as_cut': got, 'one_figure_on_every_px': g, 'figures_tried_and_the_lightness_each_gave': tried}
    return side, first, hold, file11, light


def strip_before(scratch, first, name, deep):
    """A strip of the take with its soft px left out, the take's own way round: FOOT_ROOM px of the ground's side, then `deep` px of the wood."""
    p = next(p for p in first['pieces'] if p['name'] == name); y0, y1 = first['columns_of_the_take']
    im = Image.open(os.path.join(scratch, 'take11_soft_out.png')); col = im.width - p['line']       # the first column of the wood
    return im.crop((col - FOOT_ROOM, y0, col + deep, y1))


def strip_after(side, name, deep):
    """The same strip as cut: its foot and its run as written, set at the line."""
    p = next(p for p in side['pieces'] if p['name'] == name)
    foot, run = Image.open(p['foot']).convert('RGBA'), Image.open(p['run']).convert('RGBA')
    out = Image.new('RGBA', (FOOT_ROOM + deep, run.height), (0, 0, 0, 0))
    out.paste(foot, (FOOT_ROOM - foot.width, 0)); out.paste(run.crop((0, 0, deep, run.height)), (FOOT_ROOM, 0))
    return out


def on_grey(im, at, how=Image.LANCZOS):
    bg = Image.new('RGB', im.size, GREY); bg.paste(im, (0, 0), im)
    return bg if at == 1 else bg.resize((round(im.width * at), round(im.height * at)), how)


def lay_all(scratch):
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    make = json.load(open(os.path.join(HERE, 'make.json')))
    cutL, cutR = make['side_left'], make['side_right']
    for d in (make, cutL, cutR):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    side, first, hold, file11, light_cut = cut11(make, scratch)
    print('cut', light_cut, [p['foot_depth_px'] for p in side['pieces']], flush=True)
    deep = side['the_run']['depth_px']; y0 = side['columns_of_the_take'][0]
    strips = {n: (strip_before(scratch, first, n, deep).copy(), strip_after(side, n, deep)) for n in ('a', 'b')}
    feet = {'take_11_as_cut': {p['name']: reach_words(reach_of(p['foot'], True)) for p in side['pieces']},
            'the_left_side_as_cut_today': {p['name']: reach_words(reach_of(os.path.join(HERE, p['foot']), False)) for p in cutL['pieces']}}
    not_cut, _, _, _ = p13.placed(make, scratch)                                    # the thirteenth sheet's: take 11 placed, not cut
    trc = p6.turned(make, side, 'cut11'); trc['picks'] = {**make['picks'], 'TOP_SHARE': side['the_bark']['into_the_dark_over_this_share_of_the_depth']}
    trn = {**trc, 'left': not_cut, 'picks': make['picks']}
    win, name = WALL; wall = ((win, name, 'the right wall') + tuple(p11.SEAM_WALL),)
    assert p6.STILLS_L == ((win, name, 'the left wall') + tuple(p11.SEAM_WALL),), 'the left wall is laid otherwise than the right'
    walls, read = {}, {}
    for k, (m, w, kw) in {'left_today': ({**make, 'left': cutL, 'picks': {**make['picks'], 'TOP_SHARE': cutL['the_bark']['into_the_dark_over_this_share_of_the_depth']}}, p6.STILLS_L, {}),
                          'right_take11': (trn, wall, {'mirrored': True, 'shut': False}),
                          'right_cut11': (trc, wall, {'mirrored': True})}.items():
        s, r, start, over = p3.measure(m, w, **kw)
        walls[k] = (s[win][0]['run'], s[win][1], s[win][4], s[win][5]); read[k] = r[win]
        print(k, walls[k][0].size, flush=True)
    assert not np.array_equal(np.asarray(walls['right_take11'][0]), np.asarray(walls['right_cut11'][0])), 'the right wall with take 11 cut is take 11 not cut'
    # THE CUT RIGHT WALL DOWN ITS WHOLE LENGTH (the lead's fb97 (3)): the same still, the wall alone moved on by one
    # window's height each time (proof_third.py's `seam_down`: where a join of the side run lies under the knight),
    # until every piece of the side has been shown once whole; after that the wall begins anew.
    still0, _, pxl0, _ = walls['right_cut11']; tall_L = still0.height / pxl0
    whole_L = side['the_run']['length_L'] * len(side['pieces']); n_len = int(np.ceil(whole_L / tall_L))
    down0, above0 = p11.SEAM_WALL
    length, length_read = [still0], [{'a_join_lies_under_the_knight_L': down0, **{k: read['right_cut11'][k] for k in ('the_foot_is_shut_this_far_inside_the_line_L', 'the_left_foots_reach_read_L')}}]
    for j in range(1, n_len):
        down = down0 - j * tall_L
        s, r, _, _ = p3.measure(trc, ((win, name, 'the right wall', down, above0),), mirrored=True)
        assert not any(np.array_equal(np.asarray(s[win][0]['run']), np.asarray(q)) for q in length), 'two stills of the wall\'s length are equal'
        length.append(s[win][0]['run']); length_read.append({'a_join_lies_under_the_knight_L': round(down, 3), **{k: r[win][k] for k in ('the_foot_is_shut_this_far_inside_the_line_L', 'the_left_foots_reach_read_L')}})
        print('length', j + 1, 'of', n_len, flush=True)
    whole = {'stills': length, 'read': length_read, 'the_window_is_L_tall': round(tall_L, 3), 'the_walls_pieces_once_each_L': round(whole_L, 3), 'pieces': [p['name'] for p in side['pieces']], 'line_x': walls['right_cut11'][1]}
    light = {k: p13.past_the_line(v[0], v[1], v[2], k != 'left_today') for k, v in walls.items()}
    take6, facts6 = p6.corner_take(make); take7, _, _, _ = p7.corner_take7(make, take6, facts6)
    for_right = {**make, 'side_left': cutR}
    take6r, facts6r = p6.corner_take(for_right); take7r, _, _, _ = p7.corner_take7(for_right, take6r, facts6r)
    cw, cn = CORNER
    c_stills, c_read, c_facts = p12.corner(trc, {'as_left': (take7, trc), 'as_right': (take7r, {**trc, 'side_left': cutR})}, cw, cn)
    c_read = {k: v for k, v in c_read.items() if k != 'as_right'}
    print('corner', cw, c_stills['none'].size, flush=True)
    laid = {p['name']: [{k: l[k] for k in ('rows_of_the_take', 'laid_from_to', 'the_leaves_are_those_of', 'of_its_rows', 'the_feet_differ_at_the_joins_px', 'laid_once_before', 'violet_px_laid_with_them')} for l in p.get('the_leaves_laid', ())] for p in side['pieces']}
    made = {'take_11_held': hold, 'take_11_as_cut': {'the_run': side['the_run'], 'the_feet_depth_px': {p['name']: p['foot_depth_px'] for p in side['pieces']}, 'the_feet_solid_reach_L': {p['name']: p['foot_solid_reach_L'] for p in side['pieces']},
                                                   'the_leaves_laid': laid, 'longest_straight_stretch_of_the_whole_foots_outline_px': {p['name']: p.get('longest_straight_stretch_of_the_whole_foots_outline_px') for p in side['pieces']},
                                                   'into_the_dark_over_this_share_of_the_depth': side['the_bark']['into_the_dark_over_this_share_of_the_depth'], 'the_lightness': light_cut},
            'the_left_side_as_cut_today': {'the_run': cutL['the_run'], 'the_feet_depth_px': {p['name']: p['foot_depth_px'] for p in cutL['pieces']}},
            'the_feet_along_the_run': feet, 'mean_lightness_of_255_as_drawn_within_LIT_L_past_the_line': light}
    return walls, read, (c_stills, c_read, c_facts), made, file11, here, (start, over), strips, y0, whole


def main():
    OUT, scratch = os.environ.get('RIM_FOURTEENTH_OUT'), os.environ.get('RIM_FOURTEENTH_SCRATCH')
    assert OUT and scratch, 'RIM_FOURTEENTH_OUT (where the page is written) and RIM_FOURTEENTH_SCRATCH (an empty folder for the cut pieces, taken out again file by file) must both be named'
    assert os.path.realpath(OUT) != os.path.realpath(os.path.join(HERE, 'proof')), 'the page is written outside the tracked proof/ and laid there by copy'
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    os.makedirs(scratch, exist_ok=True); p6.SCRATCH = scratch
    assert not os.listdir(scratch), ('RIM_FOURTEENTH_SCRATCH is not empty: a run that broke left its pieces', scratch)
    try:
        walls, read, (c_stills, c_read, c_facts), made, file11, here, (start, over), strips, y0, whole = lay_all(scratch)
    finally:
        for f in sorted(os.listdir(scratch)): os.remove(os.path.join(scratch, f))        # the held take, the cut pieces and the turned pieces, file by file, also where a proof breaks

    appr = Image.open(io.BytesIO(p11.blob(APPROVED))).convert('RGB')
    appr_sha = hashlib.sha256(p11.blob(APPROVED)).hexdigest()
    appr = appr.resize((round(appr.width * APPROVED_AT), round(appr.height * APPROVED_AT)), Image.LANCZOS)

    def wall_cut(k, box, at):
        still, line_x, pxl, knight = walls[k]; w, h = box; right = k != 'left_today'
        y_0 = min(max(0, int(knight[1] - h / 2)), still.height - h); x_0 = still.width - w if right else 0
        c = still.crop((x_0, y_0, x_0 + w, y_0 + h))
        if at != 1: c = c.resize((round(w * at), round(h * at)), Image.LANCZOS)
        return p1.margins(c, [round(((w - line_x) if right else line_x) * at)], [])
    words = (('left_today', "THE LEFT WALL as it is cut today (take 4)."), ('right_take11', "THE RIGHT WALL WITH TAKE 11 NOT CUT (the thirteenth sheet's)."), ('right_cut11', "THE RIGHT WALL WITH TAKE 11 CUT."))
    sw, sh = p12.SHOWN; cw_, ch_ = p12.CLOSE; line_x, line_y = c_facts[0], c_facts[1]

    def corner_cut(k, close):
        im = c_stills[k]
        if close:
            x_0 = im.width - cw_; y_0 = max(0, line_y - p12.CLOSE_UP)
            return p1.margins(im.crop((x_0, y_0, x_0 + cw_, y_0 + ch_)), [im.width - line_x - x_0], [line_y - y_0])
        x_0 = im.width - sw
        return p1.margins(im.crop((x_0, 0, x_0 + sw, sh)).resize((round(sw * p12.SHOWN_AT), round(sh * p12.SHOWN_AT)), Image.LANCZOS), [round((im.width - line_x - x_0) * p12.SHOWN_AT)], [round(line_y * p12.SHOWN_AT)])
    c_words = (('none', "TAKE 11 CUT UNDER THE UPPER RUN, NO PIECE."), ('as_left', "THE SAME WITH THE UPPER LEFT'S PIECE TURNED OVER, as it is made for the left side."))

    def strip_pic(n, i):
        ticks = [round((r - y0) * STRIPS_AT) for st in T11_DROP[n] for r in st]
        return p1.margins(on_grey(strips[n][i], STRIPS_AT), [round(FOOT_ROOM * STRIPS_AT)], ticks)

    def close_up(n, j, i):
        s0, s1 = T11_DROP[n][j]; im = strips[n][i]
        c = im.crop((0, s0 - y0 - CLOSE_ROWS, FOOT_ROOM + CLOSE_DEEP, s1 - y0 + CLOSE_ROWS))
        return p1.margins(on_grey(c, 1).resize((c.width * 2, c.height * 2), Image.NEAREST), [FOOT_ROOM * 2], [CLOSE_ROWS * 2, (s1 - s0 + CLOSE_ROWS) * 2])
    closes = [[(f"Strip {n}, rows {T11_DROP[n][j][0]} to {T11_DROP[n][j][1]}: {'AS CUT' if i else 'BEFORE'}.", close_up(n, j, i), []) for n, j in CLOSE_UPS[k:k + 2] for i in (0, 1)] for k in (0, 2)]
    blocks = [(f"TAKE 11, ITS TWO STRIPS BEFORE AND AS CUT, at {STRIPS_AT} of their px",
               [[(f"Strip {n}: {'AS CUT' if i else 'BEFORE (soft px left out)'}.", strip_pic(n, i), []) for n in ('a', 'b') for i in (0, 1)]]),
              ("FOUR OF THE NINE DROPPED STRETCHES, at twice their px", closes),
              (f"THE WALLS AT THE GAME'S OWN PX, 100 percent, {WALL[1]}, about the knight", [[(w, wall_cut(k, CLOSE_WALL, 1), []) for k, w in words]]),
              (f"A LONGER STRETCH OF EACH WALL, one px of two, {WALL[1]}", [[(w, wall_cut(k, LONG_WALL, 0.5), []) for k, w in words]]),
              (f"THE UPPER RIGHT CORNER OVER TAKE 11 CUT, {CORNER[1]}: one px of two, and 100 percent", [[(w, corner_cut(k, False), []) for k, w in c_words], [(w, corner_cut(k, True), []) for k, w in c_words]]),
              (f"THE APPROVED PICTURE OF LAND 2 (key LA2), whole, at {APPROVED_AT} of its px", [[("Approved by Brandon. The rim is held against it.", appr, [])]])]
    faults = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT YET WRITTEN: this page is a first look for the builder alone and goes to nobody.'
    faults, _, seen_length = faults.partition(LENGTH_SPLIT); faults, seen_length = faults.strip(), seen_length.strip() or 'NOT YET WRITTEN: this page is a first look for the builder alone and goes to nobody.'
    M = made; H, C, L = M['take_11_held'], M['take_11_as_cut'], M['the_left_side_as_cut_today']; F = M['the_feet_along_the_run']; lt = M['mean_lightness_of_255_as_drawn_within_LIT_L_past_the_line']
    pct = lambda d: ', '.join(f"{n} {v['px_5_25_50_75_95_100_of_100_rows']}" for n, v in d.items())
    thin = lambda d: ', '.join(f"{n} {v['share_of_rows_thinner_than_WAVE_KEEP']} of its rows, longest {v['longest_stretch_thinner_than_WAVE_KEEP_px']} px" for n, v in d.items())
    n_laid = {n: len(v) for n, v in C['the_leaves_laid'].items()}; twice = sum(l['laid_once_before'] for v in C['the_leaves_laid'].values() for l in v)
    legend = [('WHAT THIS SHEET IS', "Row O1735, land 2's rim, a WORKING LOOK ONLY. My pick (2) on the thirteenth sheet, built on: take 11 of the right side CUT by make.py's own way, IN SCRATCH ALONE, on a sheet first: "
               "its foot held no deeper than the left's (the lead's fb95 (a)), its roots across the line dropped, its runs brought to the left's lightness. NO TAKE MADE. NOTHING IS CUT INTO A PIECE OF THE REPO, NO KEY, NOTHING IN A PACK, "
               "no piece of make.py and no file of src moves. NOT APPROVED: no look is finished before Brandon has approved the look sample."),
              ('THE TAKE', f"{TAKE11}, the tool's file, bytes untouched: {file11['px'][0]}x{file11['px'][1]} RGBA, {file11['bytes']:,} B, sha256 {file11['sha256']}. Generated for the thirteenth sheet (Dec 12, 2026, 9:54 PM MT), model {MODEL}; "
               "its prompt, its inputs and its count stand there. COUNTED: this sheet 0 made (the rim 11 made, 11 kept as working; land 2 in all 22 made, 22 kept as working, 0 approved: my record's figures)."),
              ('THE FOOT HELD, BY SCRIPT, NOTHING PAINTED', f"The left side's foot as cut is {max(L['the_feet_depth_px'].values())} px deep; make.py's wave lays a stretch up to {mk.WAVE} px further in. So the take's foot is held to {next(iter(H.values()))['held_to_px']} px before the cut ({HOLD_LESS} px less; that figure and the {HOLD_FROM} px below are PICKS BY TRIAL: of those tried, the one pair with which make.py's own asserts and this sheet's pass): "
               "each row is drawn back across the line by one share of the foot's slow depth (its reach read over one L of rows) past %d px, the least share that brings the strip's deepest row to the hold; so a whole clump moves together, the outline keeps its small shape and a thin stretch stays as the tool gave it; the moved px are laid over the take's own from a ragged edge past the line on (the way make.py's wave moves a stretch in its place). " % HOLD_FROM
               + ' '.join(f"Strip {n}: {v['rows_drawn_back']} rows ({v['share_of_its_rows']} of them), by {v['drawn_back_by_px_at_most']} px at most." for n, v in H.items())
               + " THE RUN is held to the left side's depth as on the thirteenth sheet."),
              ('THE CUT', f"make.py's `cut_take`, as it cuts take 5. DROPPED: {sum(len(v) for v in T11_DROP.values())} stretches where a root or a trunk crosses the line ({', '.join(f'strip {n}: ' + ', '.join(f'{a} to {b}' for a, b in v) for n, v in T11_DROP.items())}; rows of the take, read by eye at three times its px), "
               f"the take's own leaves of a stretch free of them laid there ({', '.join(f'strip {n}: {v} parts' for n, v in n_laid.items())}; laid a second time: {twice}); the whole foot waved; the run into the upper run's dark over {C['into_the_dark_over_this_share_of_the_depth']} of its depth (the left side's share); "
               f"ONE figure {C['the_lightness']['one_figure_on_every_px']} on every px, the colour kept."),
              ('THE VIEW', f"As on the thirteenth sheet: the camera's own lines at the data's start (field_zoom_start {start}; camera_wall_overscan_L {over}), from tests/world/floors/rim-shown.test.ts, shape {p3.SHAPE}; "
               "a right wall's still laid turned over and turned back, the knight against the line."),
              ('THE TREE', f"{here}. The bodies and the approved picture (sha256 {appr_sha}) are as this commit holds them, read from its own store where the sparse tree lays no file, none fetched."),
              ('MEASURED BY THIS SCRIPT (asserted before the page is written)', "The take on disk is the take named (sha256). Held, it reads on the same two lines as before and its foot reaches no further than the hold. "
               f"AS CUT: THE FOOT is {list(C['the_feet_depth_px'].values())} px deep, a strip each, NO DEEPER THAN THE LEFT SIDE'S {list(L['the_feet_depth_px'].values())} px; THE RUN is {C['the_run']['depth_L']} L deep, the left side's; "
               f"ITS RUNS AS CUT have the mean lightness {C['the_lightness']['take_11s_runs_as_cut']} of 255, the left side's {C['the_lightness']['the_left_sides_runs_as_cut']} (within make.py's LIGHT_NEAR {mk.LIGHT_NEAR}); "
               "no straight stretch of the foot's outline runs longer than one L (make.py's own assert). The right wall with take 11 cut differs from take 11 not cut; with the cut foot the ground shows through within proof_third.py's SHUT_L of the line. The corner: the twelfth sheet's proofs. "
               f"WRITTEN, NOT ASSERTED. THE FOOT'S REACH ALONG THE RUN, px at 5, 25, 50, 75, 95 and 100 of 100 rows: take 11 as the tool gave it {pct({n: v['the_foot_as_the_tool_gave_it'] for n, v in H.items()})}; as cut {pct(F['take_11_as_cut'])}; the left side as cut {pct(F['the_left_side_as_cut_today'])}. "
               f"THINNER THAN WAVE_KEEP ({mk.WAVE_KEEP} px): take 11 as cut {thin(F['take_11_as_cut'])}; the left side as cut {thin(F['the_left_side_as_cut_today'])}. "
               f"MEAN LIGHTNESS of 255 as drawn, within {LIT_L} L past the line, {WALL[1]}: the left wall {lt['left_today']}, the right wall with take 11 not cut {lt['right_take11']}, with take 11 cut {lt['right_cut11']}. "
               "NOT MEASURED: whether the two sides read as one wood; whether a laid stretch shows as laid (seen, below)."),
              ('SEEN ON THIS SHEET, AND THE PICKS ASKED OF THE LEAD', faults),
              ('THE MARGINS', "Over each strip, each wall and each corner one tick: THE LINE (no body passes it). Beside a strip, ticks where a dropped stretch begins and ends; beside a stretch at twice its px, the same two. Beside each corner one tick: THE UPPER LINE.")]
    under_t = f"WORKING pictures, not approved. No take made for this sheet; take 11 (model {MODEL}) cut in scratch alone; no key, nothing in a pack. Tree {here}."
    for old in os.listdir(OUT):
        if 'rim of trees and roots, fourteenth sheet' in old and old.endswith('.jpg'): os.remove(os.path.join(OUT, old))
    numbers = {'sheet': T, 'row': 'O1735', 'tree': here, 'model': MODEL, 'takes_made_for_this_sheet': 0,
               'take_11': {'file': 'assets-src/walls-la2/' + TAKE11, **file11, 'cut_into_the_repo': False, 'cut_in_scratch': True},
               'the_view': {'field_zoom_start': start, 'camera_wall_overscan_L': over, 'shape': p3.SHAPE, 'from': 'tests/world/floors/rim-shown.test.ts'},
               'made': made, 'read': {'the_walls': read, 'the_upper_right_corner': c_read},
               'picks': {'T11_DROP': {k: [list(s) for s in v] for k, v in T11_DROP.items()}, 'T11_SHUT': {k: [list(s) for s in v] for k, v in T11_SHUT.items()}, 'TWICE': TWICE, 'HOLD_LESS': HOLD_LESS, 'HOLD_FROM': HOLD_FROM, 'WALL': list(WALL), 'CORNER': list(CORNER), 'GREY': list(GREY),
                         'CLOSE_WALL': list(CLOSE_WALL), 'LONG_WALL': list(LONG_WALL), 'APPROVED_AT': APPROVED_AT, 'STRIPS_AT': STRIPS_AT, 'FOOT_ROOM': FOOT_ROOM, 'CLOSE_DEEP': CLOSE_DEEP, 'CLOSE_ROWS': CLOSE_ROWS, 'CLOSE_UPS': [list(c) for c in CLOSE_UPS], 'LIT_L': LIT_L},
               'pages': []}
    wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in blocks for row in rows)
    probe = p11.ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for heading, _ in blocks: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
    p35.page(f"{T}: take 11 of the right side CUT make.py's way IN SCRATCH ALONE, its foot held no deeper than the left's, its roots across the line dropped, its runs as light as the left's, beside take 11 not cut, the left side and the approved picture", under_t, legend, blocks,
             f"{T}, take 11 of the right side cut in scratch, its foot held to the left's, beside take 11 not cut, the left side and the approved picture", numbers)
    # THE SECOND PAGE: the cut right wall down its whole length (the lead's fb97 (3))
    n_len = len(whole['stills']); lx = whole['line_x']

    def length_pic(j):
        im = whole['stills'][j]; x_0 = im.width - LENGTH_COLS
        return p1.margins(im.crop((x_0, 0, im.width, im.height)), [LENGTH_COLS - lx], [])
    from_L = lambda j: round(j * whole['the_window_is_L_tall'], 1)
    blocks2 = [(f"THE CUT RIGHT WALL, {n_len} STILLS ONE UNDER THE OTHER, 100 percent",
                [[(f"Still {j + 1} of {n_len}: the wall from {from_L(j)} L to {from_L(j + 1)} L of its length, the window's right {LENGTH_COLS} columns, its whole height.", length_pic(j), []) for j in range(n_len)]])]
    legend2 = [('WHAT THIS PAGE IS', "The second page of the fourteenth sheet, row O1735, a WORKING LOOK ONLY, by the lead's fb97 (3) of Dec 12, 2026, 10:37 PM MT: \"show the cut right wall down its whole length at the games own size on the upright phone, in as many stills as the wall is long.\" "
                f"The right wall is take 11 as cut in scratch on the first page: its {len(whole['pieces'])} pieces ({', '.join(whole['pieces'])}) one after the other, {whole['the_walls_pieces_once_each_L']} L in all, after which the wall begins anew. "
                f"The window ({WALL[1]}) is {whole['the_window_is_L_tall']} L tall at field_zoom_start {start}: so {n_len} stills, each the same window with the wall alone moved on by one window's height; the first is the first page's own. "
                "The ground and the bodies are the same in each (a still, not a walk). Read from left to right as from the top down. NOT APPROVED."),
               ('MEASURED BY THIS SCRIPT (asserted before the page is written)', "Each still is laid and proved as the first page's right wall is (proof_third.py's `measure`: the camera's line, the run's depth, the foot's reach, the ground showing through within SHUT_L of the line); no two of them are equal. "
                + ' '.join(f"Still {j + 1}: the foot reaches {r['the_left_foots_reach_read_L']} L, shut {r['the_foot_is_shut_this_far_inside_the_line_L']} L inside the line." for j, r in enumerate(whole['read']))
                + " NOT MEASURED: whether forks alike one above another read as one tree copied (seen, below)."),
               ('SEEN ON THIS PAGE: THE ONE TREE', seen_length),
               ('THE MARGINS', "Over each still one tick: THE LINE (no body passes it).")]
    numbers['the_whole_length'] = {k: v for k, v in whole.items() if k != 'stills'}; numbers['picks']['LENGTH_COLS'] = LENGTH_COLS
    p35.page(f"{T}, second page: THE CUT RIGHT WALL DOWN ITS WHOLE LENGTH at the game's own size on the upright phone, in as many stills as the wall is long", under_t, legend2, blocks2,
             f"{T}, second page, the cut right wall down its whole length at the game's own size", numbers)
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1)
    print(json.dumps({'pages': numbers['pages'], 'made': made}))


if __name__ == '__main__':
    main()
