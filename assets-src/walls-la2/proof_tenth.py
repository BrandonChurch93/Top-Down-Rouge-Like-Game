"""LAND 2, THE RIM OF TREES AND ROOTS, THE TENTH WORKING SHEET: TAKE 10 OF THE RIGHT SIDE CUT make.py'S WAY, IN
SCRATCH ALONE, AND THE JOIN OF TWO STRIPS MENDED (my picks (b) and (c) on the ninth sheet, which the lead let me
build on, Dec 6, 2026, 7:30 PM MT: "(b) take 10 of the right cut on a TENTH sheet first, stones and roots across the
line dropped, lightness brought to the left, nothing packed; (c) the level line where two strips join mended with
(b)").

  RIM_SHOWN_OUT=out/work/floors/rim-shown npx vitest run tests/world/floors/rim-shown.test.ts
  python3 assets-src/walls-la2/proof_tenth.py

One page into assets-src/walls-la2/proof/, JPEG, with tenth-sheet.json beside it. NOTHING IS CUT INTO A PIECE OF THE
REPO: the pieces of take 10 are written into a scratch folder under out/ and thrown away; no piece of make.py
moves; nothing is in a pack or in the game; the rim rides nothing.
 - THE CUT (cut10): make.py's own `side_of`, as it cuts take 5: the take's soft px left out, the line read, in every
   stretch of T10_DROP (where a root, a trunk or a stone crosses the line: read by eye on the take at twice its size
   with the line drawn in) the leaves of a stretch free of them laid, the foot waved, ONE figure on every px so that
   its runs as cut are as light as the left side's runs as cut. Take 10 holds more root across its line than leaves
   beside it: its free stretches run out, so stretches are laid a second time (make.py's `twice`, made for this
   sheet; how many is written).
 - THE JOIN (ragged_start, lay_joined): a strip's first JOIN_LAP px along the run are cut ragged by the lightness
   of its own leaves (make.py's RAG and SOFT, as it begins the laid leaves past the line), and the strip is laid so
   much earlier, OVER the end of the strip before it; so no strip ends on a level line. The strip before it lies
   where it lay.
PROVED before the page is written, on the DRAWN stills: every two stills set side by side differ px for px; the
right side with take 10 cut is nearer the left side's lightness as drawn than take 10 not cut is; with the join
mended nothing differs from the wall laid end to end above the lap, px within the lap do differ, and the step of
lightness from the row over the old join to the row under it is smaller than laid end to end.
Written, not asserted: the reach, the straight stretch, the spread of lightness, the stretches laid twice.
"""
import importlib.util, json, os, shutil, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True


def by_file(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


p9 = by_file('rim_ninth', 'proof_ninth.py')
p8 = p9.p8; p7 = p8.p7; p6 = p7.p6
p5, p3, mk, p1, p25, p35 = p6.p5, p6.p3, p6.mk, p6.p1, p6.p25, p6.p35
OUT, MODEL, LUM = p6.OUT, p6.MODEL, p6.LUM
MAIN = p9.MAIN                  # the landing of round T53: the bodies are as it holds them
TAKE10, PROMPT10, PASSED_IN10 = p9.TAKE10, p9.PROMPT10, p9.PASSED_IN10
FAULT = os.path.join(HERE, 'tenth-sheet-faults.txt')
SCRATCH = os.path.join(ROOT, 'out', 'work', 'floors', 'la2', 'tenth-scratch')
# where a root, a trunk or a stone crosses the line of take 10 or stands in the band the laid leaves take: rows of
# the take, from and to, read by eye on the take at twice its size with the line drawn in (col 116 of its left
# strip 'a', col 485 of its right strip 'b'); a strip's name, then its stretches
T10_DROP = {'a': ((285, 452), (745, 895), (1000, 1245), (1395, 1545), (1690, 1800), (1870, 1975)),
            'b': ((300, 608), (935, 1212), (1380, 1515), (1665, 1975))}
# rows that are no drop, yet no source of leaves: a trunk stands there nearer the line than the laid leaves begin
T10_SHUT = {'b': ((150, 300), (1215, 1380), (1515, 1665))}
# boxes (left, top, right, bottom) of the take that hold trunk alone, read by eye on the same picture
T10_BARK = ((150, 160, 180, 250), (175, 610, 250, 700), (175, 1570, 220, 1650), (505, 220, 580, 290), (505, 1290, 580, 1340), (530, 1570, 630, 1680))
JOIN_LAP = 60                   # px of the cut along the run: a strip's ragged start, laid over the end of the strip before it (about one cluster of take 10's leaves)
JOIN_SPECK = 40                 # px: a patch of the ragged start smaller than this that hangs on nothing is left out (a lone px of leaf reads as dust)
JOIN_LIT = 4                    # of 255: a px lighter than the dark by so much counts as lit when the leaves' lightness is read for the ragged start
CLOSE = (260, 170, 2)           # columns and rows of the right wall's still shown about the join, and how many times its size
SHOWN_TAKE = 2                  # the cut strips are shown at one px of so many
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, tenth sheet"
LAY = p3.lay
SEEN = {}


def cut10(make):
    """Take 10 cut by make.py's `side_of` into SCRATCH (make.py reads and writes beside itself: for the call its
    folder is SCRATCH, which holds links to the takes and to the pieces as cut). Returns the side, its paths whole."""
    for f in os.listdir(HERE):
        if f.endswith('.png') or f == 'original': os.symlink(os.path.join(HERE, f), os.path.join(SCRATCH, f))
    here = mk.HERE
    try:
        mk.HERE = SCRATCH; mk.BARK['side_right_10'] = T10_BARK
        side = mk.side_of(TAKE10, 'side10', 'side_right_10', make['px_to_one_L'], make, drop=T10_DROP, shut=T10_SHUT, mirror=True, as_light_as=make['side_left'], twice=True)
    finally:
        mk.HERE = here; del mk.BARK['side_right_10']
    for p in side['pieces']: p['run'], p['foot'] = os.path.join(SCRATCH, p['run']), os.path.join(SCRATCH, p['foot'])
    return side


def ragged_start(file, to, dark):
    """A piece (upright, the run going down) with its first JOIN_LAP rows cut ragged: a px of row i stays where
    (i + 0.5) / JOIN_LAP + RAG * (the lightness of the leaves there - 0.5) is over 0.5, as make.py begins its laid
    leaves past the line: lit leaves first, the dark between them last. Nothing is painted."""
    a = np.asarray(Image.open(file).convert('RGBA')).copy(); band = a[:JOIN_LAP].astype(np.float32)
    lum = band[..., :3] @ np.asarray(LUM, dtype=np.float32); lit = (band[..., 3] >= 255) & (lum > float(np.asarray(dark, dtype=float) @ LUM) + JOIN_LIT)
    lo, hi = np.percentile(lum[lit], 25), np.percentile(lum[lit], 90)
    light = np.clip((lum - lo) / max(hi - lo, 1.0), 0, 1)
    light = np.asarray(Image.fromarray((light * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(mk.SOFT))).astype(np.float32) / 255
    ramp = ((np.arange(JOIN_LAP) + 0.5) / JOIN_LAP)[:, None]
    keep = (ramp + mk.RAG * (light - 0.5) > 0.5) & (a[:JOIN_LAP, :, 3] > 0)
    # no dust: a patch that does not hang on the strip's own body and is smaller than JOIN_SPECK is left out
    lab, n = ndimage.label(np.concatenate([keep, a[JOIN_LAP:JOIN_LAP + 1, :, 3] > 0]))
    size = np.bincount(lab.ravel(), minlength=n + 1); hangs = np.zeros(n + 1, bool); hangs[np.unique(lab[-1])] = True
    keep &= (hangs | (size >= JOIN_SPECK))[lab[:-1]]
    a[:JOIN_LAP, :, 3] = np.where(keep, a[:JOIN_LAP, :, 3], 0)
    Image.fromarray(a, 'RGBA').save(to)
    return round(float(keep.mean()), 4)


def lay_joined(bare, bodies, make, pxl, along_x, along_y, line_x, line_y, what, above):
    """The third sheet's lay; but a side that names `join_px` has each strip laid so many px of the cut EARLIER, over
    the end of the strip before it (its ragged start); the strip that ends at the join in the window lies where the
    third sheet's lay puts it. The upright phone at a side wall alone: no upper run in the window."""
    left = make['left']
    if what != 'run' or not left.get('join_px'): return LAY(bare, bodies, make, pxl, along_x, along_y, line_x, line_y, what, above)
    assert line_y == 0, 'the joined lay is laid where no upper run is in the window'
    st = LAY(bare, Image.new('RGBA', bodies.size, (0, 0, 0, 0)), make, pxl, along_x, along_y, line_x, line_y, 'dark', above).convert('RGBA')
    W, H = st.size; cut = make['px_to_one_L']; scale = pxl / cut
    long_L = left['the_run']['length_L']; step = long_L - left['join_px'] / cut
    n0 = int(np.floor(along_y / long_L)) + 1                    # the strip that begins at the join in the window
    start = lambda n: (n0 - 1) * long_L + (n - (n0 - 1)) * step
    joins = [round((start(n) + left['join_px'] / cut - along_y) * pxl) for n in range(n0 - 2, n0 + 3)]
    SEEN['joins_in_the_window'] = [y for y in joins if 0 <= y < H]; SEEN['lap_px_of_the_still'] = int(np.ceil(left['join_px'] * scale))
    for key in ('foot', 'run'):
        for n in range(n0 - 2, n0 + 3):
            a, b = round((start(n) - along_y) * pxl), round((start(n) + long_L - along_y) * pxl)
            if b <= 0 or a >= H: continue
            im = Image.open(left['pieces'][(above + 1 + n) % len(left['pieces'])][key])
            deep = max(1, round(im.width * scale)); im = im.resize((deep, b - a), Image.LANCZOS)
            x = line_x - deep if key == 'run' else line_x; lo = max(a, 0)
            st.alpha_composite(im, (max(x, 0), lo), (max(-x, 0), lo - a))
    st.alpha_composite(bodies)
    return st.convert('RGB')


def step_at(still, y, x0, x1, near=40):
    """The step of lightness from row y - 1 to row y over the columns x0 to x1, and the same between every two rows
    within `near` of it (their median): a level line reads where the first stands far over the second."""
    a = np.asarray(still).astype(float)[:, x0:x1] @ LUM
    d = np.abs(np.diff(a, axis=0)).mean(1)
    return round(float(d[y - 1]), 2), round(float(np.median(np.concatenate([d[y - 1 - near:y - 1], d[y:y + near]]))), 2)


def main():
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    for d in (SCRATCH, p9.SCRATCH, p8.SCRATCH, p6.SCRATCH): shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0
    make = json.load(open(os.path.join(HERE, 'make.json'))); cut = make['px_to_one_L']
    cutL, cutR = make['side_left'], make['side_right']
    for d in (make, cutL, cutR):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    with_left = lambda d, m=make: {**m, 'left': d, 'picks': {**m['picks'], 'TOP_SHARE': d['the_bark']['into_the_dark_over_this_share_of_the_depth']}}
    win = 'phoneUpright'
    side10 = cut10(make)
    light = side10['as_light_as_the_other_side']
    assert abs(light['its_runs_as_cut_now']['mean_lightness'] - light['the_other_sides_runs_as_cut']['mean_lightness']) <= mk.LIGHT_NEAR
    laid = [l for p in side10['pieces'] for l in p['the_leaves_laid']]
    joined = {**side10, 'join_px': JOIN_LAP, 'pieces': []}; kept = {}
    for p in side10['pieces']:
        q = dict(p)
        for key in ('run', 'foot'):
            q[key] = p[key][:-4] + '_ragged.png'; kept[f"{p['name']}_{key}"] = ragged_start(p[key], q[key], make['the_dark'])
        joined['pieces'].append(q)
    turned = lambda d, tag: {**p6.turned(make, d, tag), 'picks': {**make['picks'], 'TOP_SHARE': d['the_bark']['into_the_dark_over_this_share_of_the_depth']}}
    p3.lay = lay_joined
    try:
        sL = {'now': p3.measure(with_left(cutL), p6.STILLS_L)}
        sR = {'now': p3.measure(turned(cutR, 'turned'), p6.STILLS_R, mirrored=True)}
        keep = p5.TAKE_R
        try:
            p5.TAKE_R = TAKE10; make_r, _, haze10 = p5.right_placed(make)
        finally:
            p5.TAKE_R = keep
        sR['10'] = p3.measure(make_r, p6.STILLS_R, mirrored=True, shut=False)
        shutil.rmtree(p5.SCRATCH_R, ignore_errors=True)
        sR['cut'] = p3.measure(turned(side10, 'turned10'), p6.STILLS_R, mirrored=True)
        tj = turned(joined, 'turned10j'); tj['left']['join_px'] = JOIN_LAP
        sR['joined'] = p3.measure(tj, p6.STILLS_R, mirrored=True)
    finally:
        p3.lay = LAY
    still = lambda s, w='run': s[0][win][0][w]
    arr = lambda s, w='run': np.asarray(still(s, w)).astype(int)
    # PROVED ON THE DRAWN STILLS
    line_l, pxl = sL['now'][0][win][1], sL['now'][0][win][4]; Wn, Hn = still(sL['now']).size
    line_r = sR['now'][0][win][1]; assert all(sR[k][0][win][1] == line_r for k in sR)
    keys = list(sR)
    for i, a in enumerate(keys):
        for b in keys[i + 1:]:
            assert arr(sR[a]).shape == arr(sR[b]).shape and not np.array_equal(arr(sR[a]), arr(sR[b])), (a, b, 'two stills set side by side are equal')
    assert not np.array_equal(arr(sL['now']), arr(sR['cut'])[:, ::-1])
    walls = {'left': {}, 'right': {}}
    for k in sR:
        past = np.asarray(still(sR[k])).astype(float)[:, Wn - line_r:]
        walls['right'][k] = {**p8.foot_read(still(sR[k]), still(sR[k], 'none'), line_r, pxl, True),
                             'longest_straight_stretch_of_the_foots_outline_as_drawn_L': p6.outline(still(sR[k]), still(sR[k], 'none'), None, line_r, pxl, cut, True),
                             'the_side_as_drawn_past_the_line': {**p6.drawn(still(sR[k]), Wn - line_r, Wn, 0), 'spread_of_its_lightness': round(float((past @ LUM).std()), 2)},
                             'the_foot_is_shut_this_far_inside_the_line_L': sR[k][1][win]['the_foot_is_shut_this_far_inside_the_line_L']}
    past = np.asarray(still(sL['now'])).astype(float)[:, :line_l]
    walls['left']['now'] = {**p8.foot_read(still(sL['now']), still(sL['now'], 'none'), line_l, pxl),
                            'longest_straight_stretch_of_the_foots_outline_as_drawn_L': p6.outline(still(sL['now']), still(sL['now'], 'none'), None, line_l, pxl, cut),
                            'the_side_as_drawn_past_the_line': {**p6.drawn(still(sL['now']), 0, line_l, 0), 'spread_of_its_lightness': round(float((past @ LUM).std()), 2)}}
    D = lambda k: walls['right'][k]['the_side_as_drawn_past_the_line']
    DL = walls['left']['now']['the_side_as_drawn_past_the_line']
    assert abs(D('cut')['mean_lightness'] - DL['mean_lightness']) < abs(D('10')['mean_lightness'] - DL['mean_lightness']), ('the cut does not bring take 10 nearer the left side\'s lightness as drawn', D('cut'), D('10'), DL)
    walls['right']['cut']['px_of_100_that_differ_from_the_wall_as_cut_now'] = round(100 * float((np.abs(arr(sR['cut']) - arr(sR['now'])).max(2) > 0).mean()), 2)
    # THE JOIN: the old join's row is the one the third sheet's lay puts it at; the mended lay's lap ends there
    seam_down = sR['cut'][0][win][6]; knight = sR['cut'][0][win][5]
    join_y = round(knight[1] + seam_down * pxl); lap = SEEN['lap_px_of_the_still']
    assert SEEN['joins_in_the_window'] == [join_y], ('the join in the window is not where the third sheet\'s lay puts it, or there are two', SEEN, join_y)
    d = np.abs(arr(sR['joined']) - arr(sR['cut'])).max(2) > 0
    assert not d[:join_y - lap - p7.HOLD_NEAR].any(), 'with the join mended a px differs above the lap: the strip before it moved'
    assert d[join_y - lap:join_y].any(), 'nothing of the ragged start is drawn over the end of the strip before it'
    x0, x1 = Wn - line_r - round(1.2 * pxl), Wn - line_r + round(0.5 * pxl)      # the columns a level line would read in: the foot and the lit part of the run
    steps = {k: dict(zip(('from_the_row_over_the_join_to_the_row_under_it', 'between_two_rows_near_it_half_of_them'), step_at(still(sR[k]), join_y, x0, x1))) for k in ('now', 'cut', 'joined')}
    assert steps['joined']['from_the_row_over_the_join_to_the_row_under_it'] < steps['cut']['from_the_row_over_the_join_to_the_row_under_it'], ('the mend does not lessen the step at the join', steps)
    walls['right']['joined'].update({'px_that_differ_from_the_wall_laid_end_to_end': int(d.sum()), 'none_above_the_lap': True, 'of_them_within_the_lap': int(d[join_y - lap:join_y].sum()), 'the_lap_px_of_the_still': lap, 'the_joins_row': join_y})
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    b = open(os.path.join(HERE, TAKE10), 'rb').read(); im = Image.open(os.path.join(HERE, TAKE10))
    take = {'file': f'assets-src/walls-la2/{TAKE10}', 'sha256': p1.sh256(b), 'px': list(im.size), 'mode': im.mode, 'bytes': len(b), 'model': MODEL, 'prompt': f'assets-src/walls-la2/{PROMPT10}',
            'prompt_sha256': p1.sh256(open(os.path.join(HERE, PROMPT10), 'rb').read()), 'passed_in_in_this_order': list(PASSED_IN10), 'soft_px_left_out': haze10,
            'as_cut_in_scratch': {k: v for k, v in side10.items() if k not in ('pieces', 'source')} | {'pieces': [{k: v for k, v in p.items() if k not in ('run', 'foot', 'sha256')} for p in side10['pieces']]},
            'stretches_laid': len(laid), 'of_them_with_leaves_laid_once_before': sum(1 for l in laid if l['laid_once_before']),
            'the_ragged_starts_share_of_px_kept': kept}
    numbers = {'made': 'python3 assets-src/walls-la2/proof_tenth.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL, 'take_10': take, 'the_walls_on_the_phone': walls, 'the_step_of_lightness_at_the_join_of_255': steps,
               'the_datas_start_of_the_view': sR['now'][2], 'camera_wall_overscan_L': sR['now'][3], 'px_to_one_L_of_the_still': round(pxl, 3),
               'picks': {'T10_DROP': {k: [list(v) for v in d] for k, d in T10_DROP.items()}, 'T10_SHUT': {k: [list(v) for v in d] for k, d in T10_SHUT.items()}, 'T10_BARK': [list(v) for v in T10_BARK],
                         'JOIN_LAP': JOIN_LAP, 'JOIN_SPECK': JOIN_SPECK, 'JOIN_LIT': JOIN_LIT, 'CLOSE': list(CLOSE), 'SHOWN_TAKE': SHOWN_TAKE, 'and_make_pys': 'every pick of its make.json; RAG, SOFT, LIGHT_NEAR; `twice`',
                         'and_the_seventh_sheets': 'proof_seventh.py: HOLD_NEAR', 'and_the_sixth_sheets': 'proof_sixth.py: STILLS_L, STILLS_R, WALL_BOX, WALL_UP_L'}, 'pages': []}
    wr = walls['right']; R = lambda w: w['reach_inside_the_line_L']
    reach = lambda w: f"{R(w)['a_twentieth_of_the_rows_reach_no_further_than']} to {R(w)['all_but_a_twentieth']} L (half the rows {R(w)['half_of_them']}, the most {R(w)['most']})"
    S = lambda k: steps[k]['from_the_row_over_the_join_to_the_row_under_it']; Sn = lambda k: steps[k]['between_two_rows_near_it_half_of_them']
    n_drop = sum(len(v) for v in T10_DROP.values()); twice = take['of_them_with_leaves_laid_once_before']
    legend = [('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST, WORST FIRST', fault),
              ('WHAT THIS IS', "My picks (b) and (c) on the ninth sheet, which the lead let me build on (Dec 6, 2026, 7:30 PM MT) before the lead's look at that sheet: (b) TAKE 10 OF THE RIGHT SIDE CUT make.py's way, the stones and roots across its line dropped, its lightness brought to the left side's; "
               "(c) THE LEVEL LINE WHERE TWO STRIPS JOIN, mended. "
               f"All of it laid BY SCRIPT AS A MOCK on the upright phone, the knight at the line, the view at the data's start {sR['now'][2]}. NOTHING IS CUT INTO A PIECE OF THE REPO: take 10's pieces are cut into a scratch folder and thrown away; no piece of make.py moves; nothing is in a pack or in the game; the rim rides nothing."),
              ('THE CUT, WHAT THE SCRIPT DID (the take\'s bytes are untouched)', f"make.py's own cut of a side, as it cuts take 5: the take's soft px left out; THE LINE read (a strip's last column solid from end to end); in {n_drop} stretches read by eye, where a root, a trunk or a stone crosses the line, "
               f"the leaves of a stretch free of them are laid over what stood there ({take['stretches_laid']} stretches laid, long ones in parts); the foot is waved; the run goes into the upper run's dark; ONE figure on every px ({light['one_figure_now']}) makes its runs as cut as light as the left side's runs as cut "
               f"({light['its_runs_as_cut_now']['mean_lightness']} and {light['the_other_sides_runs_as_cut']['mean_lightness']} of 255, within {mk.LIGHT_NEAR}: asserted). "
               f"TAKE 10 HOLDS MORE ROOT ACROSS ITS LINE THAN LEAVES BESIDE IT: its free stretches run out, and {twice} of the {take['stretches_laid']} laid stretches are leaves laid once before (make.py could not cut such a take; it has a switch for it now, `twice`, which no piece of the repo is cut with: "
               "make.py run again writes every piece as it was, byte for byte). WHAT STANDS PAST THE LINE, INSIDE THE WOOD, IS NOT DROPPED: trunks, roots, and the stones that stand deeper than the laid leaves begin."),
              ('THE JOIN, WHAT THE SCRIPT DID', f"Laid end to end, a strip ends on a level line and the next begins under it (the ninth sheet's fault 6; today's cut has it too). THE MEND: a strip's first {JOIN_LAP} px along the run ({round(JOIN_LAP / cut, 3)} L) are cut ragged by the lightness of its own leaves "
               f"(lit leaves first, the dark between them last: make.py's own rule for the edge at which laid leaves begin; a patch of fewer than {JOIN_SPECK} px that hangs on nothing is left out), and the strip is laid so much earlier, OVER the end of the strip before it. Nothing is painted. The strip before it lies where it lay; the run of two strips is shorter by the lap. "
               "A game that draws the rim would lay its strips the same way: the ragged start cut into each piece, each laid over the one before."),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TAKES, generated, model {MODEL} named in each call: THIS SHEET NONE MADE (the rim so far 10 made, 10 kept as working; land 2 in all 21 made, 21 kept as working, 0 approved). "
               f"TAKE 10 (the ninth sheet's): {take['file']} ({take['px'][0]}x{take['px'][1]}, {take['mode']}; sha256 {take['sha256'][:12]}...), its prompt whole in {take['prompt']}. THE SIDES AS CUT NOW: takes 4 and 5, cut by make.py. "
               "BY THIS SCRIPT, A MOCK: the ground (the fourth sheet of the ground's), the cut of take 10 in scratch, the ragged starts, the lay, the dark, the bodies (the game's own frames)."),
              ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, the landing of round T53; the bodies are as that main holds them)."),
              ('MEASURED BY THIS SCRIPT ON THE DRAWN STILLS (asserted before the page is written)', "EVERY TWO STILLS SET SIDE BY SIDE DIFFER px for px (the right wall's four; the left wall against the right turned over). "
               f"THE RIGHT SIDE AS DRAWN PAST ITS LINE, mean lightness of 255: the left side as cut now {DL['mean_lightness']}; the right as cut now {D('now')['mean_lightness']}; take 10 not cut {D('10')['mean_lightness']}; TAKE 10 CUT {D('cut')['mean_lightness']}: nearer the left's than not cut (asserted). "
               f"THE JOIN: with the mend {wr['joined']['px_that_differ_from_the_wall_laid_end_to_end']} px differ from the wall laid end to end, none above the lap ({lap} px of the still over the join's row), {wr['joined']['of_them_within_the_lap']} within it; "
               f"the step of lightness from the row over the join to the row under it, over the foot and the lit part of the run: as cut now {S('now')} (between two rows near it, half of them: {Sn('now')}); take 10 cut, end to end {S('cut')} ({Sn('cut')}); MENDED {S('joined')} ({Sn('joined')}): smaller than end to end (asserted). "
               f"WRITTEN, NOT ASSERTED: the spread of lightness: left {DL['spread_of_its_lightness']}, right now {D('now')['spread_of_its_lightness']}, take 10 not cut {D('10')['spread_of_its_lightness']}, cut {D('cut')['spread_of_its_lightness']}; red less blue: left {DL['mean_red_less_blue']}, right now {D('now')['mean_red_less_blue']}, not cut {D('10')['mean_red_less_blue']}, cut {D('cut')['mean_red_less_blue']}; "
               f"the foot's reach inside the line, from the twentieth part of the rows that reach least to the twentieth that reach most: as cut now {reach(wr['now'])}; take 10 not cut {reach(wr['10'])}; cut {reach(wr['cut'])}; the left's {reach(walls['left']['now'])}; "
               f"the longest straight stretch of the foot's outline: as cut now {wr['now']['longest_straight_stretch_of_the_foots_outline_as_drawn_L']} L, take 10 cut {wr['cut']['longest_straight_stretch_of_the_foots_outline_as_drawn_L']} L. "
               "NOT MEASURED: whether a stone inside the wood still reads as a gravestone (seen); whether leaves laid twice read as a pattern (seen); whether the two walls read as one wood (seen); the corners and the upper run (none is made with these)."),
              ('THE MARGINS', "Over each wall's still one tick: THE RIGHT LINE (on the left wall's still THE LEFT LINE). The rules' line: no body passes it. Beside each close cut one tick: THE JOIN'S ROW. The strips on grey carry no tick.")]
    under_t = f"WORKING pictures, not approved. Model {MODEL}; no take made for this sheet; take 10 is cut in scratch alone, by script; none is cut into a piece of the repo. Tree {here}."
    ww_, wh_ = p6.WALL_BOX
    kL, pL = sL['now'][0][win][5], sL['now'][0][win][4]; yL = int(kL[1] - p6.WALL_UP_L * pL)
    wall_l = lambda s: p1.margins(still(s).crop((0, yL, ww_, yL + wh_)), [line_l], [])
    wall_r = lambda s: p1.margins(still(s).crop((Wn - ww_, yL, Wn, yL + wh_)), [ww_ - line_r], [])
    yJ = join_y - wh_ * 2 // 3
    wall_j = lambda s: p1.margins(still(s).crop((Wn - ww_, yJ, Wn, yJ + wh_)), [ww_ - line_r], [join_y - yJ])
    cw, ch, cz = CLOSE

    def close(s):
        c = still(s).crop((Wn - cw, join_y - ch * 2 // 3, Wn, join_y - ch * 2 // 3 + ch))
        return p1.margins(c.resize((cw * cz, ch * cz), Image.NEAREST), [], [(ch * 2 // 3) * cz])

    def strips():
        """Take 10's two strips as cut in scratch, foot and run side by side on grey, the first half of their length."""
        out = []
        for p in side10['pieces']:
            run, foot = Image.open(p['run']).convert('RGBA'), Image.open(p['foot']).convert('RGBA')
            w = Image.new('RGBA', (foot.width + run.width, run.height), (118, 122, 112, 255)); w.alpha_composite(foot, (0, 0)); w.alpha_composite(run, (foot.width, 0))
            out.append(w.convert('RGB').resize((w.width // SHOWN_TAKE, w.height // SHOWN_TAKE), Image.LANCZOS))
        both = Image.new('RGB', (sum(o.width for o in out) + 14, out[0].height), (245, 244, 240)); x = 0
        for o in out: both.paste(o, (x, 0)); x += o.width + 14
        return both.crop((0, 0, both.width, wh_ + 18))
    assert not np.array_equal(np.asarray(close(sR['cut'])), np.asarray(close(sR['joined']))) and not np.array_equal(np.asarray(close(sR['now'])), np.asarray(close(sR['cut'])))
    for old_page in os.listdir(OUT):
        if 'rim of trees and roots, tenth sheet' in old_page and old_page.endswith('.jpg'): os.remove(os.path.join(OUT, old_page))
    blocks = [(f"THE RIGHT WALL ON THE UPRIGHT PHONE, 100 percent, {ww_} columns by {wh_} rows",
               [[("AS CUT NOW (take 5, cut by make.py).", wall_r(sR['now']), []),
                 ("TAKE 10, NOT CUT (the ninth sheet's still).", wall_r(sR['10']), []),
                 ("TAKE 10 CUT in scratch: leaves alone across the line, as light as the left.", wall_r(sR['cut']), [])]]),
              ("THE TWO WALLS OF ONE WINDOW, 100 percent; and take 10's strips as cut, one px of 2",
               [[("THE LEFT WALL AS CUT NOW (take 4).", wall_l(sL['now']), []),
                 ("THE RIGHT WALL, TAKE 10 CUT.", wall_r(sR['cut']), []),
                 ("TAKE 10'S TWO STRIPS AS CUT, on grey, their upper part.", strips(), [])]]),
              ("THE JOIN OF TWO STRIPS ON THE RIGHT WALL, 100 percent",
               [[("AS CUT NOW: laid end to end.", wall_j(sR['now']), []),
                 ("TAKE 10 CUT: laid end to end.", wall_j(sR['cut']), []),
                 ("TAKE 10 CUT, THE JOIN MENDED: a ragged start over the strip before.", wall_j(sR['joined']), [])]]),
              (f"THE JOIN CLOSE, {cz} times its size, {cw} columns by {ch} rows, the same place in each",
               [[("AS CUT NOW.", close(sR['now']), []),
                 ("TAKE 10 CUT, end to end.", close(sR['cut']), []),
                 ("TAKE 10 CUT, MENDED.", close(sR['joined']), [])]])]
    wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in blocks for row in rows)       # the page's width less its two margins (proof35.py, page)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for heading, _ in blocks: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
    p35.page(f"{T}: take 10 of the right side cut in scratch, its stones and roots across the line dropped, as light as the left; the join of two strips mended; nothing cut into a piece; laid as a mock, the view at the data's start, the bodies as on main {MAIN[:8]}", under_t, legend, blocks,
             f"{T}, take 10 of the right side cut in scratch and the join of two strips mended, the bodies as on main {MAIN[:8]}", numbers)
    json.dump(numbers, open(os.path.join(OUT, 'tenth-sheet.json'), 'w'), indent=1)
    looks = os.path.join(ROOT, 'out', 'work', 'floors', 'rim-tenth'); os.makedirs(looks, exist_ok=True)     # the stills whole, for the eye; never committed
    still(sL['now']).save(os.path.join(looks, 'wall_L_now.png'))
    for k, s in sR.items(): still(s).save(os.path.join(looks, f'wall_R_{k}.png'))
    for d in (SCRATCH, p9.SCRATCH, p8.SCRATCH, p6.SCRATCH): shutil.rmtree(d, ignore_errors=True)
    print(json.dumps({'walls': walls, 'steps': steps, 'take10': {k: v for k, v in take.items() if k != 'as_cut_in_scratch'}, 'join_y': join_y, 'pages': numbers['pages']}))


if __name__ == '__main__':
    main()
