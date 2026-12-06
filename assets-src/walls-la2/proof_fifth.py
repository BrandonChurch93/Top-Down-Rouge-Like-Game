"""LAND 2, THE RIM OF TREES AND ROOTS, THE FIFTH WORKING SHEET: THE LEFT SIDE CUT, BEFORE AND AFTER; AND ONE TAKE OF
THE RIGHT SIDE, NOTHING OF IT CUT (the lead's ruling of Dec 6, 2026, 4:34 AM MT on the fourth sheet: "(1) YES,
this side is the working side. Cut it next: the foot cut by script to the leaves' depth; every root inside the
line that is thick or lit is DROPPED; a thin tip may stay only as flat paint at the ground's own lightness, so that
no rider reads it as a thing to ride round. One row more, by script, no take: the side's bark is brought toward
the upper run's (darker and cooler) until the two read as one wood at 100 percent; say the figures. ... (3) YES:
the right side is a take of its own, lit from the upper left as the left is; go now, my look after").

  RIM_SHOWN_OUT=out/work/floors/rim-shown npx vitest run tests/world/floors/rim-shown.test.ts
  python3 assets-src/walls-la2/make.py
  python3 assets-src/walls-la2/proof_fifth.py

One page into assets-src/walls-la2/proof/, JPEG, with fifth-sheet.json beside it.
 - THE LEFT SIDE, BEFORE: the take's two strips as the fourth sheet laid them (proof_side.py, placed(): from a
   scratch folder, nothing cut). AFTER: the cut pieces of make.py (run_side_left_<a|b>.png and their feet), read
   back by their sha256. Both laid by the third sheet's own function in the same two windows (the wide window in
   the upper left corner, the upright phone at the left wall), the knight at the line, the view at the data's start.
 - THE RIGHT SIDE: take 5, NOT CUT INTO THE REPO: its two strips read and laid from a scratch folder as the fourth
   sheet laid the left's, at the right wall (the wide window in the upper right corner, the upright phone at the
   right wall). NEITHER its foot nor its bark is touched: it is shown as the tool gave it, for the lead's look.
PROVED before the page is written, on the DRAWN stills (measure() of proof_third.py, each of the three sets), and
for the two states side by side:
 - the still after is not the still before, px for px, in both windows;
 - THE FOOT: the rightmost column that differs from the bare still, off the bodies and under the upper foot,
   stands nearer the line after than before, and no further inside it than the deepest cut foot;
 - THE BARK AND THE DARK: the side as drawn (the columns left of the line, under the upper foot) is darker after
   than before; the figures of the upper run as drawn (its own depth past the upper line of the wide still) are
   written beside them, not asserted: a whole band's mean is its leaves' more than its bark's. THE BARK ITSELF is
   proved by make.py on the written pieces (its boxes of trunk alone: the side's as cut is as dark as the upper run's).
"""
import importlib.util, json, os, shutil, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True


def by_file(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


side = by_file('rim_side', 'proof_side.py')     # by its file: floor-la2 holds proof scripts of the same names
p3, mk = side.p3, side.mk
p1, p25, p35 = p3.p1, p3.p25, p3.p35
OUT, MODEL, MAIN = p3.OUT, p3.MODEL, p3.MAIN
TAKE_L = 'original/rim_side_upright_t1.png'
TAKE_R = 'original/rim_side_right_t1.png'
PROMPT_R = 'prompts/take5_side_right.txt'
FAULT = os.path.join(HERE, 'fifth-sheet-faults.txt')
SCRATCH_R = os.path.join(ROOT, 'out', 'work', 'floors', 'la2', 'side-right-scratch')
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn)
STILLS = side.STILLS                         # the fourth sheet's two windows, so that BEFORE is that sheet's
STILLS_R = (('wide', 'Computer 16:9', 'the upper right corner', 7.0, 1),
            ('phoneUpright', 'Upright phone 9:19.5', 'the right wall', 5.0, 0))
PHONE_ROWS, PHONE_UP_L = 960, side.PHONE_UP_L      # rows of the phone still shown (the fourth sheet showed more; the page must stay under the bound of bytes)
WIDE_BEFORE, WIDE_AFTER, WIDE_RIGHT, PHONE_COLS = 500, 680, 680, 440     # columns shown of each still, from its wall
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, fifth sheet"


def right_placed(make):
    """Take 5 as a cut would lay it, read LEFT FOR RIGHT into SCRATCH_R (the reader wants the wood on the left),
    its haze left out; and the upper run's pieces turned over beside it, for a still that is laid turned over."""
    shutil.rmtree(SCRATCH_R, ignore_errors=True); os.makedirs(SCRATCH_R)
    im = Image.open(os.path.join(HERE, TAKE_R)); assert im.mode == 'RGBA'
    a = np.asarray(im).copy()
    soft = (a[..., 3] > 0) & (a[..., 3] < mk.SOLID_FROM)
    haze = {'px_soft': int(soft.sum()), 'share_of_the_picture': round(float(soft.mean()), 4), 'median_alpha': int(np.median(a[soft][:, 3]))}
    a[soft] = 0
    Image.fromarray(np.ascontiguousarray(a[:, ::-1]), 'RGBA').save(os.path.join(SCRATCH_R, 'solid_alone_turned.png'))
    here, names = mk.HERE, mk.NAMES
    try:
        mk.HERE, mk.NAMES = SCRATCH_R, ('a', 'b')
        right = mk.cut_take('solid_alone_turned.png', 'side_right', True, make['px_to_one_L'], make['the_dark'], names=('a', 'b'))
    finally:
        mk.HERE, mk.NAMES = here, names
    for p in right['pieces']: p['run'], p['foot'] = os.path.join(SCRATCH_R, p['run']), os.path.join(SCRATCH_R, p['foot'])
    top = []
    for p in make['pieces']:
        q = dict(p)
        for key in ('run', 'foot'):
            to = os.path.join(SCRATCH_R, 'turned_' + p[key]); Image.open(os.path.join(HERE, p[key])).transpose(Image.FLIP_LEFT_RIGHT).save(to); q[key] = to
        top.append(q)
    return {**make, 'pieces': top, 'left': right}, right, haze


def drawn(still, line_x, under):
    """The side as drawn: the columns left of the line, under the upper foot: mean lightness, mean red less blue."""
    a = np.asarray(still).astype(float)[under:, :line_x]
    return {'mean_lightness': round(float((a @ [0.299, 0.587, 0.114]).mean()), 2), 'mean_red_less_blue': round(float((a[..., 0] - a[..., 2]).mean()), 2), 'mean_colour': [round(float(v), 1) for v in a.reshape(-1, 3).mean(0)]}


def main():
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0
    make = json.load(open(os.path.join(HERE, 'make.json')))
    cutL = make['side_left']
    for d in (make, cutL):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    assert cutL['source']['sha256'] == p1.sh256(open(os.path.join(HERE, TAKE_L), 'rb').read())
    bark = cutL['the_bark']; share = bark['into_the_dark_over_this_share_of_the_depth']
    # BEFORE: the fourth sheet's; AFTER: the cut
    before, haze_l = side.placed(make['px_to_one_L'], make['the_dark'])
    sb, rb, start, over = p3.measure({**make, 'left': before}, STILLS)
    sa, ra, _, _ = p3.measure({**make, 'left': cutL, 'picks': {**make['picks'], 'TOP_SHARE': share}}, STILLS)
    shutil.rmtree(side.SCRATCH, ignore_errors=True)
    two = {}
    upper = None
    for win in ('wide', 'phoneUpright'):
        B, A = np.asarray(sb[win][0]['run']).astype(int), np.asarray(sa[win][0]['run']).astype(int)
        assert B.shape == A.shape and not np.array_equal(B, A), (win, 'the still after is the still before')
        line_x, line_y, pxl = sa[win][1], sa[win][2], sa[win][4]
        fb, fa = rb[win]['the_left_foots_rightmost_column_read'], ra[win]['the_left_foots_rightmost_column_read']
        deepest = max(p['foot_depth_px'] for p in cutL['pieces']) * pxl / make['px_to_one_L']
        assert line_x < fa < fb and fa <= line_x + deepest + p3.NEAR_PX, (win, 'the foot after reaches no less than before, or further than its pieces', fa, fb, line_x, deepest)
        under = (line_y + round(max(p['foot_depth_px'] for p in make['pieces']) * pxl / make['px_to_one_L']) + p3.NEAR_PX) if line_y else 0
        db, da = drawn(sb[win][0]['run'], line_x, under), drawn(sa[win][0]['run'], line_x, under)
        if line_y:      # the upper run as drawn in this window: its own depth past the upper line, right of the left foot
            right = line_x + round(max(p['foot_depth_px'] for p in before['pieces']) * pxl / make['px_to_one_L']) + p3.NEAR_PX
            u = np.asarray(sa[win][0]['run']).astype(float)[line_y - round(make['the_run']['depth_px'] * pxl / make['px_to_one_L']):line_y, right:]
            upper = {'mean_lightness': round(float((u @ [0.299, 0.587, 0.114]).mean()), 2), 'mean_red_less_blue': round(float((u[..., 0] - u[..., 2]).mean()), 2), 'mean_colour': [round(float(v), 1) for v in u.reshape(-1, 3).mean(0)]}
        assert da['mean_lightness'] < db['mean_lightness'], (win, 'the side as drawn is not darker after', db, da)
        two[win] = {'share_of_px_that_differ_after_from_before': round(float((np.abs(A - B).max(2) > 0).mean()), 4),
                    'the_foots_reach_read_L': {'before': rb[win]['the_left_foots_reach_read_L'], 'after': ra[win]['the_left_foots_reach_read_L']},
                    'the_side_as_drawn_left_of_the_line': {'before': db, 'after': da}, 'the_upper_run_as_drawn_in_the_wide_window': upper}
    # THE RIGHT SIDE: take 5, laid turned over and turned back
    make_r, right, haze_r = right_placed(make)
    sr, rr, _, _ = p3.measure(make_r, STILLS_R, mirrored=True, shut=False)      # not cut: its shut foot is read and written, a fault, not held
    shutil.rmtree(SCRATCH_R, ignore_errors=True)
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    take_r = Image.open(os.path.join(HERE, TAKE_R)); take_rb = open(os.path.join(HERE, TAKE_R), 'rb').read()
    feet_b, feet_a, feet_r = ([p['foot_depth_L'] for p in d['pieces']] for d in (before, cutL, right))
    laid = [l for p in cutL['pieces'] for l in p['the_leaves_laid']]
    numbers = {'made': 'python3 assets-src/walls-la2/proof_fifth.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL,
               'the_left_side_cut': cutL, 'the_left_side_before_as_the_fourth_sheet_laid_it': {k: v for k, v in before.items() if k != 'pieces'} | {'feet_L': feet_b},
               'the_left_takes_haze_left_out': haze_l,
               'the_right_take': {'file': f'assets-src/walls-la2/{TAKE_R}', 'sha256': p1.sh256(take_rb), 'px': list(take_r.size), 'mode': take_r.mode, 'bytes': len(take_rb)},
               'the_right_takes_prompt': {'file': f'assets-src/walls-la2/{PROMPT_R}', 'sha256': p1.sh256(open(os.path.join(HERE, PROMPT_R), 'rb').read())},
               'the_right_takes_soft_px_left_out_of_the_mock': haze_r,
               'the_right_strips_as_placed_in_scratch_not_cut_into_the_repo': {k: v for k, v in right.items() if k not in ('pieces', 'source')} | {'pieces': [{k: v for k, v in p.items() if k not in ('run', 'foot', 'sha256')} for p in right['pieces']]},
               'the_datas_start_of_the_view': start, 'camera_wall_overscan_L': over,
               'read_on_the_stills': {'the_left_before': rb, 'the_left_after': ra, 'the_right': rr}, 'before_and_after': two,
               'picks': {'STILLS': [list(s) for s in STILLS], 'STILLS_R': [list(s) for s in STILLS_R], 'PHONE_ROWS': PHONE_ROWS, 'PHONE_UP_L': PHONE_UP_L, 'WIDE_BEFORE': WIDE_BEFORE, 'WIDE_AFTER': WIDE_AFTER, 'WIDE_RIGHT': WIDE_RIGHT, 'PHONE_COLS': PHONE_COLS,
                         'and_make_pys': 'make.py: SIDE_DROP, OVER, JOIN, RAG, SOFT, NEAR, BLOOM, TWIN, BARK', 'and_the_third_sheets': 'proof_third.py: BODIES_AT, NEAR_PX, SHUT_L, OTHER_BED, SMALL_W'}, 'pages': []}
    w2, f2 = two['wide'], two['phoneUpright']
    sw, lxw, lyw, _, pw, kw, dw = sa['wide']; sp, lxp, lyp, _, pp, kp, dp = sa['phoneUpright']
    swr, lxwr, lywr, _, pwr, kwr, dwr = sr['wide']; spr, lxpr, _, _, ppr, kpr, dpr = sr['phoneUpright']
    Ww, Wp = sw['run'].width, sp['run'].width
    on_bg = Image.new('RGB', take_r.size, (118, 122, 112)); on_bg.paste(take_r, (0, 0), take_r)
    small = lambda im: im.resize((p3.SMALL_W, round(p3.SMALL_W * im.height / im.width)), Image.LANCZOS)
    y0 = int(kp[1] - PHONE_UP_L * pp); y0r = int(kpr[1] - PHONE_UP_L * ppr)
    side_d = lambda t: f"{t['the_side_as_drawn_left_of_the_line']['before']['mean_lightness']} before, {t['the_side_as_drawn_left_of_the_line']['after']['mean_lightness']} after (red less blue {t['the_side_as_drawn_left_of_the_line']['before']['mean_red_less_blue']} before, {t['the_side_as_drawn_left_of_the_line']['after']['mean_red_less_blue']} after)"
    legend = [('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST, WORST FIRST', fault),
              ('WHAT THIS IS', "TWO THINGS, both of the lead's ruling of 4:34 AM MT on the fourth sheet. (1) THE LEFT SIDE of land 2's rim CUT BY SCRIPT, BEFORE AND AFTER: the foot is leaves alone, and the bark is brought toward the upper run's. (2) ONE TAKE OF THE RIGHT SIDE, a take of its own, lit from the upper left as the left is, laid as the tool gave it: NOTHING OF IT IS CUT, neither its foot nor its bark is touched; it waits on the lead's look. "
               f"All of it laid BY SCRIPT AS A MOCK, the knight at the line, the view at the data's start {start}. THE CORNER IS NO PIECE: the upper run is laid through and a side begins under it; the corner's sheet is owed after both sides stand."),
              ('THE LEFT SIDE, WHAT THE SCRIPT DID (assets-src/walls-la2/make.py)', f"THE FOOT: where a root, a trunk or a stone crosses the line ({sum(len(v) for v in make['picks']['SIDE_DROP'].values())} stretches of the take, listed in make.py, read by eye at twice the take's size) ALL that lay inside the line is thrown away, thick or thin, lit or not, and the take's own leaves of a stretch without one are laid there, from {make['picks']['OVER']} px past the line on, so that a root ends under leaves: {len(laid)} lays, "
               f"each from the stretch whose foot reaches as far as the take's own where the two meet (they differ there by {min(l['the_feet_differ_at_the_joins_px'] for l in laid)} to {max(l['the_feet_differ_at_the_joins_px'] for l in laid)} px), none laid twice. NO TIP IS KEPT AS PAINT. The feet reached {min(feet_b)} and {max(feet_b)} L inside the line; now {min(feet_a)} and {max(feet_a)} L. "
               f"THE BARK, THE FIGURES (boxes of trunk alone, listed in make.py; median colour, red green blue of 255). AS THE TOOL GAVE THEM the two takes' bark is one lightness and the side's is the BLUER: upper {bark['as_the_tool_gave_it']['the_upper_takes']['median']} (lightness {bark['as_the_tool_gave_it']['the_upper_takes']['median_lightness']}), side {bark['as_the_tool_gave_it']['this_takes']['median']} ({bark['as_the_tool_gave_it']['this_takes']['median_lightness']}). "
               f"AS CUT the upper run's bark is the DARKER, because its trunks stand in the part that goes into the dark: upper {bark['as_cut']['the_upper_runs']['median']} (lightness {bark['as_cut']['the_upper_runs']['median_lightness']}). So, by script, two things: the side goes into the dark over its outer {share} of its depth (the upper run: {bark['the_upper_runs_share']}), so that it is lit {bark['lit_depth_L']['this_after']} L deep from the line as the upper run is (it was {bark['lit_depth_L']['this_before']} L); its bark was then {bark['as_cut']['this_before_the_figures']['median']} ({bark['as_cut']['this_before_the_figures']['median_lightness']}); "
               f"and every px is taken times ONE figure, {bark['one_figure_on_every_px']}, the one with which the side's bark as cut is as dark as the upper run's: {bark['as_cut']['this_after']['median']} ({bark['as_cut']['this_after']['median_lightness']}), read back from the written pieces; channel by channel that is {bark['this_after_less_the_upper_runs_a_channel']} from the upper run's (red, green, blue). DARKER, as the lead read it. COOLER it is not made: by the measure the side's bark was already the bluer of the two, and it stays a little so; a figure a channel that made the bark the upper run's made the leaves, most of the side, warmer than the upper run's, and is not used. The take's pale haze is left out, as on the fourth sheet."),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TAKES, generated, model {MODEL} named in each call: this sheet 1 made, 1 kept as a working picture, 0 approved (the rim so far 5 made, 5 kept as working; land 2 in all 16 made, 16 kept as working, 0 approved). THE RIGHT SIDE: assets-src/walls-la2/{TAKE_R}, the tool's file, bytes untouched "
               f"({take_r.width}x{take_r.height}, {take_r.mode}; sha256 {numbers['the_right_take']['sha256'][:12]}...; 9:16 asked, the tool gave one to three; transparent); the prompt whole in assets-src/walls-la2/{PROMPT_R}; passed in: a cut of the upper run's take, the approved picture (key LA2), a cut of the left side's take. As placed in scratch: {right['the_run']['depth_L']} L past the line, {min(feet_r)} and {max(feet_r)} L inside it. "
               f"THE LEFT SIDE: take 4 (the fourth sheet's), cut by make.py into run_side_left_a/b.png and their feet. THE UPPER RUN: take 2 (the second sheet's). BY THIS SCRIPT, A MOCK: the ground (the fourth sheet of the ground's), the feet, the dark, the runs, the three bodies over all. The right wall's stills are laid turned over by the left wall's own function and turned back. NOT the game: nothing is packed and nothing is in src/."),
              ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, the landing of round T50; the bodies are as that main holds them)."),
              ('MEASURED BY THIS SCRIPT ON THE DRAWN STILLS (asserted before the page is written)', f"BEFORE AND AFTER: the still after is not the still before, px for px, in both windows ({w2['share_of_px_that_differ_after_from_before']} of the wide still's px differ, {f2['share_of_px_that_differ_after_from_before']} of the phone's). THE FOOT'S REACH inside the line, read on the stills: wide {w2['the_foots_reach_read_L']['before']} L before, {w2['the_foots_reach_read_L']['after']} L after; phone {f2['the_foots_reach_read_L']['before']} L before, {f2['the_foots_reach_read_L']['after']} L after. "
               f"THE SIDE AS DRAWN (the columns left of the line), mean lightness of 255: wide {side_d(w2)}; phone {side_d(f2)}; THE UPPER RUN AS DRAWN in the wide window, its own depth: {upper['mean_lightness']} (red less blue {upper['mean_red_less_blue']}); these are whole bands, leaves and all, written and not asserted but for 'darker after'. "
               f"Each of the three sets of stills is proved as the third sheet's are (the line read on the still with the dark alone; no ground past it; the run's width; the foot's reach; the ground's share): THE LEFT LINE's column, wide {ra['wide']['the_left_lines_column_read']} read (asked {ra['wide']['the_left_lines_column_asked']}), phone {ra['phoneUpright']['the_left_lines_column_read']} ({ra['phoneUpright']['the_left_lines_column_asked']}); "
               f"THE RIGHT LINE's column, wide {rr['wide']['the_right_lines_column_read']} read (asked {rr['wide']['the_right_lines_column_asked']}), phone {rr['phoneUpright']['the_right_lines_column_read']} ({rr['phoneUpright']['the_right_lines_column_asked']}); the right foot reaches {rr['wide']['the_left_foots_reach_read_L']} and {rr['phoneUpright']['the_left_foots_reach_read_L']} L inside the line; "
               f"the ground's share of the window at the right wall {rr['phoneUpright']['the_grounds_share_of_the_window_read_on_the_still']} (the test: {rr['phoneUpright']['the_grounds_share_by_the_test']}), in the upper right corner {rr['wide']['the_grounds_share_of_the_window_read_on_the_still']} ({rr['wide']['the_grounds_share_by_the_test']}). "
               "NOT MEASURED: whether a root is left inside the line (SEEN: the cut's whole foot looked at at twice its size; no script tells a root from a leaf); how the two woods read side by side (seen); the lower rim (none is made); the top strip of the interface is not drawn."),
              ('THE MARGINS', "Over each still one tick: THE LINE of its wall (the rules' line: no body passes it). At the left of each still: the join of the two strips; of the wide stills also THE UPPER LINE.")]
    under_t = f"WORKING pictures, not approved. Model {MODEL}; takes of this sheet 1 made, 1 kept as a working picture. The right side is not cut. Tree {here}."
    seam = lambda k, d, p, off=0: round(k[1] + d * p) - off
    wide_l = lambda s, cols: p1.margins(s.crop((0, 0, cols, s.height)), [lxw], [lyw, seam(kw, dw, pw)])
    ph_l = lambda s: p1.margins(s.crop((0, y0, PHONE_COLS, y0 + PHONE_ROWS)), [lxp], [seam(kp, dp, pp, y0)])
    wide_r = p1.margins(swr['run'].crop((Ww - WIDE_RIGHT, 0, Ww, swr['run'].height)), [WIDE_RIGHT - lxwr], [lywr, seam(kwr, dwr, pwr)])
    ph_r = p1.margins(spr['run'].crop((Wp - PHONE_COLS, y0r, Wp, y0r + PHONE_ROWS)), [PHONE_COLS - lxpr], [seam(kpr, dpr, ppr, y0r)])
    for old in os.listdir(OUT):
        if 'rim of trees and roots, fifth sheet' in old and old.endswith('.jpg'): os.remove(os.path.join(OUT, old))
    p35.page(f"{T}: the left side cut by script (its foot leaves alone, its bark brought toward the upper run's), before and after; and one take of the right side, nothing of it cut; laid by script as a mock, the view at the data's start, the bodies as on main {MAIN[:8]}", under_t, legend,
             [(f"THE LEFT SIDE IN THE WIDE WINDOW, THE UPPER LEFT CORNER, 100 percent: before, its left {WIDE_BEFORE} columns; after, its left {WIDE_AFTER}",
               [[("BEFORE (the fourth sheet's): the take's strips as the tool gave them, roots and stones across the line.", wide_l(sb['wide'][0]['run'], WIDE_BEFORE), []),
                 (f"AFTER, CUT BY SCRIPT: the foot leaves alone; the bark as dark as the upper run's, its colour kept; lit as deep from the line as the upper run. The ground {ra['wide']['the_grounds_share_of_the_window_read_on_the_still']} of the window.", wide_l(sw['run'], WIDE_AFTER), [])]]),
              (f"THE UPRIGHT PHONE, 100 percent, {PHONE_ROWS} rows by {PHONE_COLS} columns: the left wall before, after; the right wall, take 5; take 5 whole at a third",
               [[("THE LEFT WALL, BEFORE.", ph_l(sb['phoneUpright'][0]['run']), []),
                 ("THE LEFT WALL, AFTER, CUT BY SCRIPT.", ph_l(sp['run']), []),
                 ("THE RIGHT WALL: TAKE 5, NOT CUT, its foot and its bark as the tool gave them.", ph_r, []),
                 (f"TAKE 5 WHOLE on grey, at a third of its size (its own {take_r.width}x{take_r.height}). The tool's file is untouched.", on_bg.resize((take_r.width // 3, take_r.height // 3), Image.LANCZOS), [])]]),
              (f"THE WIDE WINDOW, THE UPPER RIGHT CORNER, take 5 not cut, its right {WIDE_RIGHT} columns at 100 percent; small: no rim; the dark alone",
               [[(f"TAKE 5, NOT CUT, beside the upper run. The ground {rr['wide']['the_grounds_share_of_the_window_read_on_the_still']} of the window. The corner is no piece.", wide_r, []),
                 ("WITHOUT THE RIM, small.", small(swr['none']), []),
                 ("THE DARK ALONE, small.", small(swr['dark']), [])]])],
             f"{T}, the left side cut by script before and after, one take of the right side not cut, the bodies as on main {MAIN[:8]}", numbers)
    json.dump(numbers, open(os.path.join(OUT, 'fifth-sheet.json'), 'w'), indent=1)
    print(json.dumps({'before_and_after': two, 'bark': bark, 'right': {w: {k: v for k, v in r.items() if k != 'the_tests_row'} for w, r in rr.items()}, 'right_placed': numbers['the_right_strips_as_placed_in_scratch_not_cut_into_the_repo']['the_run'], 'feet': [feet_b, feet_a, feet_r]}, indent=1))


if __name__ == '__main__':
    main()
