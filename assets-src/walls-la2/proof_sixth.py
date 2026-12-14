"""LAND 2, THE RIM OF TREES AND ROOTS, THE SIXTH WORKING SHEET: THE UPPER LEFT CORNER WITH ONE PIECE THAT HIDES THE
JOIN, BEFORE ANY CUT OF IT; AND BOTH SIDES AS THE SCRIPT NOW CUTS THEM (the lead's rulings of Dec 6, 2026: 4:34 AM
MT, "THE CORNER stays owed after both sides stand: a sheet of the upper left corner with one piece that hides the
join, before any cut"; 5:22 AM MT, "(b) YES: by script first, a root shaded toward the leaves over its last
pixels; AND the foot's line broken: the laid leaves reach in and out by a few pixels along the run (a noise by
script from the take's own leaves, nothing painted), so no straight edge runs longer than about one length ...
(c) GO NOW: the right side cut the same way; then the corner's sheet").

  RIM_SHOWN_OUT=out/work/floors/rim-shown npx vitest run tests/world/floors/rim-shown.test.ts
  python3 assets-src/walls-la2/make.py
  python3 assets-src/walls-la2/proof_sixth.py

One page into assets-src/walls-la2/proof/, JPEG, with sixth-sheet.json beside it.
 - THE CORNER: take 6 (original/rim_corner_t1.png, the tool's file, NOT CUT INTO A PIECE: laid by this script
   alone): its soft px left out; every px times one figure (its bark, in boxes of trunk alone, as light as the
   left side's is before the dark); brought to the runs' size (CORNER_SCALE); the px of it named CORNER_AT laid on
   the corner of the two lines; and taken into the dark as the two runs are, by how far a px lies past the lines
   (in the corner's square: from the corner's point; how deep the dark begins there goes from the upper run's
   depth to the side's with the angle). It is laid over both runs and under every body. The upper left corner in
   the wide window and on the upright phone, WITHOUT it and WITH it.
 - THE LEFT WALL on the upright phone: the cut of the fifth sheet (the pieces of commit FIFTH, read from git into a
   scratch folder) beside the cut as make.py writes it now (ruling (b)).
 - THE RIGHT WALL on the upright phone: take 5 not cut (as the fifth sheet laid it) beside the cut pieces of
   make.py (run_side_right_<a|b>.png and their feet), laid turned over and turned back as the fifth sheet's.
PROVED before the page is written, on the DRAWN stills (measure() of proof_third.py, each set), and for each two
states side by side: the two stills are not equal px for px; THE CORNER: the still without the piece made again
from its parts is measure()'s own px for px; every px that differs with the piece lies where the piece is laid; the
piece lies over every column of the join the window shows (the upper line's row left of the left line); THE RIGHT WALL:
the foot after reaches less far inside the line than before and no further than its deepest piece, and the side as
drawn is darker. The edges of the laid leaves are proved by make.py on the pieces (no straight edge longer than one
L); the outline of the foot AS DRAWN is measured here beside it and written, not asserted.
"""
import importlib.util, json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True


def by_file(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


p5 = by_file('rim_fifth', 'proof_fifth.py')
side, p3, mk = p5.side, p5.p3, p5.mk
p1, p25, p35 = p3.p1, p3.p25, p3.p35
OUT, MODEL, MAIN = p3.OUT, p3.MODEL, p3.MAIN
TAKE_C, PROMPT_C = 'original/rim_corner_t1.png', 'prompts/take6_corner.txt'
TAKE_R = p5.TAKE_R
FAULT = os.path.join(HERE, 'sixth-sheet-faults.txt')
FIFTH = '5af2dba85c153accdf23b9cf68e6e3558026adf3'      # the fifth sheet's tree: the left side as cut then
SCRATCH = os.path.join(ROOT, 'out', 'work', 'floors', 'la2', 'sixth-scratch')
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn)
CORNER_AT = (560, 530)        # px of take 6 laid on the corner of the two lines: read by eye on the take at twice its px with the two lines drawn in, so that all that is trunk or root lies above the one or left of the other and only fern and ivy lie inside both
CORNER_SCALE = 0.7            # px of the cut to one px of take 6: its leaves and foxgloves as large as the runs' (read by eye on the two at their own px)
BARK_C = ((300, 90, 430, 300), (250, 300, 420, 400))       # boxes (left, top, right, bottom) of take 6 that hold trunk alone
STILLS_C = (('wide', 'Computer 16:9', 'the upper left corner', 7.0, 1),
            ('phoneUpright', 'Upright phone 9:19.5', 'the upper left corner', 5.0, 0))
STILLS_L = (('phoneUpright', 'Upright phone 9:19.5', 'the left wall', 5.0, 0),)
STILLS_R = (('phoneUpright', 'Upright phone 9:19.5', 'the right wall', 5.0, 0),)
WIDE_BOX = (760, 700)         # columns and rows shown of the wide still, from its upper left corner
PHONE_BOX = (560, 900, 260)   # columns and rows shown of the phone's corner still, and the row it begins at
WALL_BOX = (400, 880)         # columns and rows shown of each wall's still on the phone
WALL_UP_L = 3.0               # ... beginning this far above the knight
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, sixth sheet"
LUM = np.array([0.299, 0.587, 0.114])


def corner_take(make):
    """Take 6 for the mock: its soft px left out, every px times ONE figure. Returns (RGBA float array, facts)."""
    im = Image.open(os.path.join(HERE, TAKE_C)); assert im.mode == 'RGBA'
    a = np.asarray(im).astype(np.float32)
    soft = (a[..., 3] > 0) & (a[..., 3] < mk.SOLID_FROM)
    haze = {'px_soft': int(soft.sum()), 'share_of_the_picture': round(float(soft.mean()), 4)}
    a[a[..., 3] < mk.SOLID_FROM] = 0; a[..., 3] = np.where(a[..., 3] > 0, 255, 0)
    px = np.concatenate([a[y0:y1, x0:x1].reshape(-1, 4) for (x0, y0, x1, y1) in BARK_C]); px = px[px[:, 3] > 0][:, :3]
    own = float(np.median(px @ LUM))
    bark = make['side_left']['the_bark']
    gain = round(bark['one_figure_on_every_px'] * bark['as_the_tool_gave_it']['this_takes']['median_lightness'] / own, 4)
    a[..., :3] = np.clip(a[..., :3] * gain, 0, 255)
    return a, {'the_takes_soft_px_left_out': haze, 'bark_as_the_tool_gave_it': {'px': int(len(px)), 'median': [float(v) for v in np.median(px, 0)], 'median_lightness': round(own, 1)},
               'one_figure_on_every_px': gain, 'so_that_its_bark_is_as_light_as': 'the left side\'s before the dark: the left take\'s bark as the tool gave it times the left side\'s own figure',
               'the_left_sides': {'as_the_tool_gave_it': bark['as_the_tool_gave_it']['this_takes']['median_lightness'], 'its_figure': bark['one_figure_on_every_px']}}


def corner_layer(take, size, pxl, line_x, line_y, make):
    """The piece as laid in a window: (an RGBA layer of the window's size, the box it is laid in)."""
    W, H = size; cut = make['px_to_one_L']; f = CORNER_SCALE * pxl / cut
    w, h = round(take.shape[1] * f), round(take.shape[0] * f)
    im = Image.fromarray(np.clip(take + 0.5, 0, 255).astype(np.uint8), 'RGBA').resize((w, h), Image.LANCZOS)
    x0, y0 = round(line_x - CORNER_AT[0] * f), round(line_y - CORNER_AT[1] * f)
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); layer.paste(im, (x0, y0))
    a = np.asarray(layer).astype(np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    up, lf = (line_y - yy) / pxl, (line_x - xx) / pxl                # L past the upper line, past the left line
    lit = make['side_left']['the_bark']['lit_depth_L']['upper']      # both runs are lit this deep from their line
    full_up, full_left = make['the_run']['depth_L'], make['side_left']['the_run']['depth_L']
    both = (up > 0) & (lf > 0)
    d = np.where(both, np.hypot(up, lf), np.maximum(up, lf))
    turn = np.where(both, np.arctan2(np.maximum(lf, 0), np.maximum(up, 1e-9)) / (np.pi / 2), np.where(lf > 0, 1.0, 0.0))
    full = full_up + (full_left - full_up) * turn
    dark = mk.smooth((d - lit) / (full - lit)) * (d > 0)
    a[..., :3] = a[..., :3] * (1 - dark[..., None]) + np.asarray(make['the_dark'], dtype=np.float32) * dark[..., None]
    return Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8), 'RGBA'), [max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)]


def with_corner(take, make, which):
    """The stills of proof_third's measure() (all its own proofs held WITHOUT the piece), and beside each the same
    still made again from the same parts with the piece laid over the runs and under the bodies. The still made
    again without the piece is proved equal, px for px, to measure()'s own, so the two differ by the piece alone."""
    plain = p3.lay; args = {}

    def lay(bare, bodies, mk_, pxl, along_x, along_y, line_x, line_y, what, above):
        if what == 'run' and bare.getpixel((0, 0)) != tuple(p3.OTHER_BED): args[bare.size] = (bare, bodies, mk_, pxl, along_x, along_y, line_x, line_y, what, above)
        return plain(bare, bodies, mk_, pxl, along_x, along_y, line_x, line_y, what, above)
    try:
        p3.lay = lay; s0, r0, start, over = p3.measure(make, which)
    finally:
        p3.lay = plain
    out = {}
    for win in s0:
        a = args[s0[win][0]['run'].size]; bare, bodies = a[0], a[1]
        under = lambda: plain(bare, Image.new('RGBA', bodies.size, (0, 0, 0, 0)), *a[2:]).convert('RGBA')
        again = under(); again.alpha_composite(bodies)
        assert np.array_equal(np.asarray(again.convert('RGB')), np.asarray(s0[win][0]['run'])), (win, 'the still made again without the piece is not measure()\'s own')
        layer, box = corner_layer(take, bare.size, a[3], a[6], a[7], make)
        st = under(); st.alpha_composite(layer); st.alpha_composite(bodies)
        out[win] = (st.convert('RGB'), layer, box, bodies)
    return s0, r0, start, over, out


def fifth_left():
    """The left side's pieces as the fifth sheet's tree holds them, into SCRATCH."""
    show = lambda path: subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', f'{FIFTH}:assets-src/walls-la2/{path}'], cwd=ROOT, capture_output=True, check=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout
    old = json.loads(show('make.json'))['side_left']
    for p in old['pieces']:
        for key in ('run', 'foot'):
            b = show(p[key]); assert p1.sh256(b) == p['sha256'][p[key]], (p[key], 'is not the fifth sheet\'s')
            to = os.path.join(SCRATCH, 'fifth_' + p[key]); open(to, 'wb').write(b); p[key] = to
    return old


def turned(make, d, tag):
    """`make` for a still laid turned over: the upper run's pieces and those of `d` (written the right way) turned left for right into SCRATCH."""
    def over(p):
        q = dict(p)
        for key in ('run', 'foot'):
            to = os.path.join(SCRATCH, f'{tag}_' + os.path.basename(p[key])); Image.open(os.path.join(HERE, p[key])).transpose(Image.FLIP_LEFT_RIGHT).save(to); q[key] = to
        return q
    return {**make, 'pieces': [over(p) for p in make['pieces']], 'left': {**d, 'pieces': [over(p) for p in d['pieces']]}}


def outline(run, none, bodies_off, line_x, pxl, cut, right=False):
    """THE FOOT'S OUTLINE AS DRAWN: for each row the column furthest inside the line that differs from the still
    without the rim (rows a body covers there left out); the longest stretch, in L, over which it stays straight
    as make.py reads straight (EDGE_SOFT, STRAIGHT, brought to the window's px)."""
    from scipy import ndimage
    R, N = np.asarray(run).astype(int), np.asarray(none).astype(int)
    if right: R, N = R[:, ::-1], N[:, ::-1]
    dn = (np.abs(R - N).max(2) > 0)
    reach = np.where(dn.any(1), dn.shape[1] - np.argmax(dn[:, ::-1], 1), 0) - line_x
    k = pxl / cut
    e = ndimage.uniform_filter1d(reach.astype(float), size=max(1, round(mk.EDGE_SOFT * k)), mode='nearest'); lo = best = 0
    for hi in range(len(e)):
        while e[lo:hi + 1].max() - e[lo:hi + 1].min() > mk.STRAIGHT * k: lo += 1
        best = max(best, hi + 1 - lo)
    return round(best / pxl, 2)


def drawn(still, x0, x1, y0):
    a = np.asarray(still).astype(float)[y0:, x0:x1]
    return {'mean_lightness': round(float((a @ LUM).mean()), 2), 'mean_red_less_blue': round(float((a[..., 0] - a[..., 2]).mean()), 2)}


def main():
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    shutil.rmtree(SCRATCH, ignore_errors=True); os.makedirs(SCRATCH)
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0
    make = json.load(open(os.path.join(HERE, 'make.json'))); cut = make['px_to_one_L']
    cutL, cutR = make['side_left'], make['side_right']
    for d in (make, cutL, cutR):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    with_left = lambda d: {**make, 'left': d, 'picks': {**make['picks'], 'TOP_SHARE': d['the_bark']['into_the_dark_over_this_share_of_the_depth']}}
    # THE CORNER: without the piece, with it
    take, take_facts = corner_take(make)
    s0, r0, start, over, s1 = with_corner(take, with_left(cutL), STILLS_C)
    corner = {}
    for win in ('wide', 'phoneUpright'):
        still, layer, box, bodies = s1[win]
        B, A = np.asarray(s0[win][0]['run']).astype(int), np.asarray(still).astype(int)
        line_x, line_y, pxl = s0[win][1], s0[win][2], s0[win][4]
        diff = np.abs(A - B).max(2) > 0
        assert diff.any(), (win, 'the still with the piece is the still without it')
        ys, xs = np.nonzero(diff); got = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        assert box[0] <= got[0] and box[1] <= got[1] and got[2] <= box[2] and got[3] <= box[3], (win, 'a px differs outside the box the piece is laid in', got, box)
        solid = np.asarray(layer)[..., 3] == 255
        assert not (diff & (np.asarray(layer)[..., 3] == 0)).any(), (win, 'a px differs where the piece is not laid')
        join = solid[line_y - 1:line_y + 1, :line_x].all(0)            # the upper line's row left of the left line: the join the window shows
        assert join.all(), (win, 'the piece does not lie over the whole join', float(join.mean()))
        off = np.asarray(bodies)[..., 3] == 0
        step = lambda S: float(np.abs(S[line_y, :line_x] - S[line_y - 1, :line_x]).max(1)[off[line_y, :line_x] & off[line_y - 1, :line_x]].mean())
        inside = solid[line_y:, line_x:]
        corner[win] = {'px_that_differ': int(diff.sum()), 'the_box_that_holds_them': got, 'the_box_the_piece_is_laid_in': box, 'px_of_take_6_to_one_px_of_the_window': round(cut / (CORNER_SCALE * pxl), 3),
                       'share_of_the_joins_columns_under_the_piece': float(join.mean()), 'the_join_shown_px': line_x,
                       'mean_step_across_the_upper_line_left_of_the_left_line_of_255': {'without': round(step(B), 1), 'with': round(step(A), 1)},
                       'the_piece_reaches_inside_the_lines_L': {'past_the_left_line': round(float(np.nonzero(inside.any(0))[0].max() + 1) / pxl, 3), 'past_the_upper_line': round(float(np.nonzero(inside.any(1))[0].max() + 1) / pxl, 3)},
                       'the_lines_as_drawn_without_the_piece': [r0[win]['the_left_lines_column_read'], r0[win]['the_upper_lines_row_read']],
                       'share_of_the_ground_inside_both_lines_the_piece_lies_over': round(float(inside.mean()), 4), 'px_of_the_piece_inside_both_lines': int(inside.sum())}
    # THE LEFT WALL: the fifth sheet's cut, the cut now
    old = fifth_left()
    sLb, rLb, _, _ = p3.measure(with_left(old), STILLS_L)
    sLa, rLa, _, _ = p3.measure(with_left(cutL), STILLS_L)
    # THE RIGHT WALL: take 5 not cut, the cut now
    make_r, right_take, haze_r = p5.right_placed(make)
    sRb, rRb, _, _ = p3.measure(make_r, STILLS_R, mirrored=True, shut=False)
    shutil.rmtree(p5.SCRATCH_R, ignore_errors=True)
    tr = turned(make, cutR, 'turned'); tr['picks'] = {**make['picks'], 'TOP_SHARE': cutR['the_bark']['into_the_dark_over_this_share_of_the_depth']}
    sRa, rRa, _, _ = p3.measure(tr, STILLS_R, mirrored=True)
    win = 'phoneUpright'; walls = {}
    for name, sb, sa, rb, ra, d, right in (('left', sLb, sLa, rLb, rLa, cutL, False), ('right', sRb, sRa, rRb, rRa, cutR, True)):
        B, A = np.asarray(sb[win][0]['run']).astype(int), np.asarray(sa[win][0]['run']).astype(int)
        assert B.shape == A.shape and not np.array_equal(B, A), (name, 'the still after is the still before')
        line_x, pxl = sa[win][1], sa[win][4]; Wn = A.shape[1]
        fb, fa = rb[win]['the_left_foots_rightmost_column_read'], ra[win]['the_left_foots_rightmost_column_read']
        deepest = max(p['foot_depth_px'] for p in d['pieces']) * pxl / cut
        assert line_x < fa <= line_x + deepest + p3.NEAR_PX, (name, 'the foot reaches further than its pieces', fa, line_x, deepest)
        cols = (Wn - line_x, Wn) if right else (0, line_x)
        db, da = drawn(sb[win][0]['run'], *cols, 0), drawn(sa[win][0]['run'], *cols, 0)
        if right: assert fa < fb and da['mean_lightness'] < db['mean_lightness'], ('the right side after reaches no less, or is no darker', fa, fb, db, da)
        walls[name] = {'share_of_px_that_differ_after_from_before': round(float((np.abs(A - B).max(2) > 0).mean()), 4),
                       'the_foots_reach_read_L': {'before': rb[win]['the_left_foots_reach_read_L'], 'after': ra[win]['the_left_foots_reach_read_L']},
                       'the_side_as_drawn_past_the_line': {'before': db, 'after': da},
                       'longest_straight_stretch_of_the_foots_outline_as_drawn_L': {'before': outline(sb[win][0]['run'], sb[win][0]['none'], None, line_x, pxl, cut, right),
                                                                                    'after': outline(sa[win][0]['run'], sa[win][0]['none'], None, line_x, pxl, cut, right)}}
    shutil.rmtree(SCRATCH, ignore_errors=True)
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    take_c = Image.open(os.path.join(HERE, TAKE_C)); take_cb = open(os.path.join(HERE, TAKE_C), 'rb').read()
    laid_all = {k: [l for p in d['pieces'] for l in p['the_leaves_laid']] for k, d in (('left', cutL), ('right', cutR))}
    edge = lambda ls, key, w: max(l['longest_straight_edge_px'][key][w] for l in ls)
    numbers = {'made': 'python3 assets-src/walls-la2/proof_sixth.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL,
               'the_corners_take': {'file': f'assets-src/walls-la2/{TAKE_C}', 'sha256': p1.sh256(take_cb), 'px': list(take_c.size), 'mode': take_c.mode, 'bytes': len(take_cb), **take_facts},
               'the_corners_prompt': {'file': f'assets-src/walls-la2/{PROMPT_C}', 'sha256': p1.sh256(open(os.path.join(HERE, PROMPT_C), 'rb').read())},
               'the_corner': corner, 'the_walls_on_the_phone': walls, 'the_left_side_cut': cutL, 'the_right_side_cut': cutR, 'the_left_side_of_the_fifth_sheet': FIFTH,
               'the_datas_start_of_the_view': start, 'camera_wall_overscan_L': over,
               'read_on_the_stills': {'the_corner_without': r0, 'the_left_before': rLb, 'the_left_after': rLa, 'the_right_before': rRb, 'the_right_after': rRa},
               'picks': {'CORNER_AT': list(CORNER_AT), 'CORNER_SCALE': CORNER_SCALE, 'BARK_C': [list(b) for b in BARK_C], 'STILLS_C': [list(s) for s in STILLS_C], 'STILLS_L': [list(s) for s in STILLS_L], 'STILLS_R': [list(s) for s in STILLS_R],
                         'WIDE_BOX': list(WIDE_BOX), 'PHONE_BOX': list(PHONE_BOX), 'WALL_BOX': list(WALL_BOX), 'WALL_UP_L': WALL_UP_L,
                         'and_make_pys': 'make.py: RIGHT_DROP, RIGHT_SHUT, WAVE, WAVE_KEEP, BARE, GROW, WAVE_SOFT, WAVE_LONG, WAVE_FULL, EDGE_SOFT, STRAIGHT, SHADE, SHADE_BY, BARK', 'and_the_third_sheets': 'proof_third.py: BODIES_AT, NEAR_PX, SHUT_L, OTHER_BED'}, 'pages': []}
    cw, cp = corner['wide'], corner['phoneUpright']
    bR = cutR['the_bark']
    one_L = round(cut, 1)
    legend = [('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST, WORST FIRST', fault),
              ('WHAT THIS IS', "THREE THINGS of the lead's rulings of Dec 6, 2026 (4:34 and 5:22 AM MT). (1) THE UPPER LEFT CORNER WITH ONE PIECE THAT HIDES THE JOIN, in two windows, without it and with it: one take, NOT CUT into a piece, laid by this script alone. "
               "(2) THE LEFT SIDE with ruling (b): a root is shaded toward the leaves over its last px, and the laid leaves reach in and out along the run. (3) THE RIGHT SIDE CUT the same way (ruling (c)), beside take 5 as the tool gave it. "
               f"All of it laid BY SCRIPT AS A MOCK, the knight at the lines, the view at the data's start {start}. Nothing of it is in a pack or in the game."),
              ('THE CORNER, WHAT THE SCRIPT DID (this script; the take\'s bytes are untouched)', f"Take 6 holds one great oak in the corner of an L of wood. Its soft px are left out; every px is taken times ONE figure, {take_facts['one_figure_on_every_px']} "
               f"(its bark, boxes of trunk alone, median lightness {take_facts['bark_as_the_tool_gave_it']['median_lightness']} of 255 as the tool gave it, is made as light as the left side's is before the dark); "
               f"it is brought to the runs' size, {CORNER_SCALE} px of the cut to one of its own (my pick by eye: its leaves and foxgloves as large as the runs'), so one px of the wide window is {cw['px_of_take_6_to_one_px_of_the_window']} px of the take; "
               f"its px {list(CORNER_AT)} lies on the corner of the two lines (my pick by eye at twice the take's px: all that is trunk or root lies past one line or the other, only fern and ivy inside both); and it goes into the dark as the runs do, by how far a px lies past the lines. "
               "It is laid over both runs and under every body. The two lines do not move: the knight stands at both."),
              ('BOTH SIDES, WHAT THE SCRIPT DOES NOW (assets-src/walls-la2/make.py)', f"THE SHADE: what is not laid and lies within {mk.SHADE} px of the laid leaves is taken toward the leaves' own shade (the darker quarter of the laid leaves), by {mk.SHADE_BY} at their edge, never lighter than it was. "
               f"THE WAVE: each laid stretch is moved across the line row by row by up to {mk.WAVE} px (drawn back only so far that {mk.WAVE_KEEP} px of its foot stay inside the line), and begins up to {mk.GROW} px nearer or farther past the line, by the lightness of its own leaves along the run (nothing painted), nought at its joins. "
               f"AT A JOIN (new since the fifth sheet): a stretch whose own foot is under {mk.WAVE_KEEP} px for more than {mk.BARE} px of the run counts against it when the stretches are picked, a stretch with too little foot is moved in by what it lacks, and next to a join the laid foot reaches no farther than its neighbour's plus a px a px of the run, so that the foot takes no square step. "
               f"PROVED BY make.py ON THE PIECES (asserted): the edge at which the laid leaves begin, read as its mean over {mk.EDGE_SOFT} px, stays within {mk.STRAIGHT} px for at most {edge(laid_all['left'], 'where_the_leaves_begin', 'with_it')} px on the left side "
               f"and {edge(laid_all['right'], 'where_the_leaves_begin', 'with_it')} px on the right (one L is {one_L} px); without the wave it would for {edge(laid_all['left'], 'where_the_leaves_begin', 'without_the_wave')} and {edge(laid_all['right'], 'where_the_leaves_begin', 'without_the_wave')} px. "
               f"THE RIGHT SIDE: {sum(len(v) for v in make['picks']['RIGHT_DROP'].values())} stretches of take 5 where a root, a trunk or a stone crosses the line (read by eye at twice its px), the take's own leaves laid over each; "
               f"its bark, as the tool gave it {bR['as_the_tool_gave_it']['this_takes']['median']} (lightness {bR['as_the_tool_gave_it']['this_takes']['median_lightness']}), is taken times ONE figure {bR['one_figure_on_every_px']}: as cut {bR['as_cut']['this_after']['median']} ({bR['as_cut']['this_after']['median_lightness']}) "
               f"beside the upper run's {bR['as_cut']['the_upper_runs']['median']} ({bR['as_cut']['the_upper_runs']['median_lightness']}); the left side's figure is {cutL['the_bark']['one_figure_on_every_px']}."),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TAKES, generated, model {MODEL} named in each call: this sheet 1 made, 1 kept as a working picture, 0 approved (the rim so far 6 made, 6 kept as working; land 2 in all 17 made, 17 kept as working, 0 approved). "
               f"TAKE 6, THE CORNER: assets-src/walls-la2/{TAKE_C} ({take_c.width}x{take_c.height}, {take_c.mode}; sha256 {numbers['the_corners_take']['sha256'][:12]}...; 1:1 and a transparent ground asked); the prompt whole in assets-src/walls-la2/{PROMPT_C}; "
               "passed in: a cut of the upper run's take, the approved picture LA2, a cut of the left side's take. THE SIDES: takes 4 and 5, cut by make.py. THE UPPER RUN: take 2. BY THIS SCRIPT, A MOCK: the ground (the fourth sheet of the ground's), the feet, the dark, the runs, the corner's piece, the bodies (the game's own frames)."),
              ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, the landing of round T50; the bodies are as that main holds them)."),
              ('MEASURED BY THIS SCRIPT ON THE DRAWN STILLS (asserted before the page is written)', f"THE CORNER: the still with the piece is not the still without it ({cw['px_that_differ']} px differ in the wide window, {cp['px_that_differ']} on the phone), and every px that differs lies in the box the piece is laid in "
               f"(wide: they lie in {cw['the_box_that_holds_them']}, the piece in {cw['the_box_the_piece_is_laid_in']}; phone: {cp['the_box_that_holds_them']} in {cp['the_box_the_piece_is_laid_in']}). THE JOIN (the upper line's row left of the left line, {cw['the_join_shown_px']} px of it in the wide window, {cp['the_join_shown_px']} on the phone): "
               f"the piece lies solid over every column of it; the mean step of colour across that row is {cw['mean_step_across_the_upper_line_left_of_the_left_line_of_255']['without']} of 255 without the piece and {cw['mean_step_across_the_upper_line_left_of_the_left_line_of_255']['with']} with it (wide), "
               f"{cp['mean_step_across_the_upper_line_left_of_the_left_line_of_255']['without']} and {cp['mean_step_across_the_upper_line_left_of_the_left_line_of_255']['with']} (phone). No px differs where the piece is not laid: the two lines are where they were (wide: column {cw['the_lines_as_drawn_without_the_piece'][0]}, row {cw['the_lines_as_drawn_without_the_piece'][1]}), under the piece. "
               f"THE PIECE REACHES INSIDE BOTH LINES, where a body walks: {cw['the_piece_reaches_inside_the_lines_L']['past_the_left_line']} L past the left line and {cw['the_piece_reaches_inside_the_lines_L']['past_the_upper_line']} L past the upper one (wide; {cw['px_of_the_piece_inside_both_lines']} px, {cw['share_of_the_ground_inside_both_lines_the_piece_lies_over']} of the ground the window shows); "
               f"the sides' feet reach {round(max(p['foot_depth_px'] for p in cutL['pieces']) / cut, 3)} and {round(max(p['foot_depth_px'] for p in cutR['pieces']) / cut, 3)} L. "
               f"THE WALLS ON THE PHONE: after is not before, px for px (left {walls['left']['share_of_px_that_differ_after_from_before']} of the still's px differ, right {walls['right']['share_of_px_that_differ_after_from_before']}). THE RIGHT FOOT reaches {walls['right']['the_foots_reach_read_L']['before']} L inside the line before the cut and {walls['right']['the_foots_reach_read_L']['after']} L after; "
               f"the right side as drawn is darker ({walls['right']['the_side_as_drawn_past_the_line']['before']['mean_lightness']} to {walls['right']['the_side_as_drawn_past_the_line']['after']['mean_lightness']} of 255). THE LEFT FOOT reaches {walls['left']['the_foots_reach_read_L']['before']} L before (b) and {walls['left']['the_foots_reach_read_L']['after']} L after. "
               f"THE FOOT'S OUTLINE AS DRAWN, the longest stretch that stays straight as make.py reads straight (written, not asserted): left {walls['left']['longest_straight_stretch_of_the_foots_outline_as_drawn_L']['before']} L before, {walls['left']['longest_straight_stretch_of_the_foots_outline_as_drawn_L']['after']} L after; "
               f"right {walls['right']['longest_straight_stretch_of_the_foots_outline_as_drawn_L']['before']} L before, {walls['right']['longest_straight_stretch_of_the_foots_outline_as_drawn_L']['after']} L after. "
               "NOT MEASURED: whether a root of the piece or of a side is left inside a line (SEEN at own px; no script tells a root from a leaf); whether the corner reads as one wood (seen); the other three corners and the lower rim (none is made)."),
              ('THE MARGINS', "Over each still one tick: THE LEFT LINE (on the right wall's stills THE RIGHT LINE). At the left of the corner's stills one tick: THE UPPER LINE. The rules' lines: no body passes them.")]
    under_t = f"WORKING pictures, not approved. Model {MODEL}; takes of this sheet 1 made, 1 kept as a working picture. The corner's take is not cut. Tree {here}."
    sw0, lxw, lyw = s0['wide'][0]['run'], s0['wide'][1], s0['wide'][2]; sp0, lxp, lyp = s0['phoneUpright'][0]['run'], s0['phoneUpright'][1], s0['phoneUpright'][2]
    cw_, ch_ = WIDE_BOX; pw_, ph_, py_ = PHONE_BOX; ww_, wh_ = WALL_BOX
    wide = lambda s: p1.margins(s.crop((0, 0, cw_, ch_)), [lxw], [lyw])
    phone = lambda s: p1.margins(s.crop((0, py_, pw_, py_ + ph_)), [lxp], [lyp - py_])
    kL, pL = sLa[win][5], sLa[win][4]; yL = int(kL[1] - WALL_UP_L * pL); lxL = sLa[win][1]; Wp = sLa[win][0]['run'].width
    wall_l = lambda s: p1.margins(s.crop((0, yL, ww_, yL + wh_)), [lxL], [])
    wall_r = lambda s: p1.margins(s.crop((Wp - ww_, yL, Wp, yL + wh_)), [ww_ - sRa[win][1]], [])
    on_bg = Image.new('RGB', take_c.size, (118, 122, 112)); on_bg.paste(take_c, (0, 0), take_c)
    for old_page in os.listdir(OUT):
        if 'rim of trees and roots, sixth sheet' in old_page and old_page.endswith('.jpg'): os.remove(os.path.join(OUT, old_page))
    p35.page(f"{T}: the upper left corner with one piece that hides the join, without it and with it, one take not cut; the left side with a root shaded and the leaves reaching in and out; the right side cut as the left; laid by script as a mock, the view at the data's start, the bodies as on main {MAIN[:8]}", under_t, legend,
             [(f"THE UPPER LEFT CORNER IN THE WIDE WINDOW, 100 percent, its left {cw_} columns by its upper {ch_} rows",
               [[("WITHOUT THE PIECE: the upper run is laid through, the left side begins under the upper line.", wide(sw0), []),
                 ("WITH THE PIECE (take 6, not cut, laid by script): one great oak over the join.", wide(s1['wide'][0]), [])]]),
              (f"THE UPPER LEFT CORNER ON THE UPRIGHT PHONE, 100 percent, {pw_} columns by {ph_} rows from row {py_}; take 6 whole at a third",
               [[("WITHOUT THE PIECE.", phone(sp0), []),
                 ("WITH THE PIECE.", phone(s1['phoneUpright'][0]), []),
                 (f"TAKE 6 WHOLE on grey, at a third of its size (its own {take_c.width}x{take_c.height}). The tool's file is untouched.", on_bg.resize((take_c.width // 3, take_c.height // 3), Image.LANCZOS), [])]]),
              (f"THE WALLS ON THE UPRIGHT PHONE, 100 percent, {ww_} columns by {wh_} rows each",
               [[("THE LEFT WALL, the fifth sheet's cut.", wall_l(sLb[win][0]['run']), []),
                 ("THE LEFT WALL NOW: roots shaded toward the leaves, the leaves reaching in and out.", wall_l(sLa[win][0]['run']), []),
                 ("THE RIGHT WALL, take 5 not cut (the fifth sheet's).", wall_r(sRb[win][0]['run']), []),
                 ("THE RIGHT WALL CUT BY SCRIPT as the left is.", wall_r(sRa[win][0]['run']), [])]])],
             f"{T}, the upper left corner with one piece that hides the join, both sides as cut now, the bodies as on main {MAIN[:8]}", numbers)
    json.dump(numbers, open(os.path.join(OUT, 'sixth-sheet.json'), 'w'), indent=1)
    for w in ('wide', 'phoneUpright'):
        s0[w][0]['run'].save(f'/tmp/g/six_{w}_without.png'); s1[w][0].save(f'/tmp/g/six_{w}_with.png')
    for n, s in (('Lb', sLb), ('La', sLa), ('Rb', sRb), ('Ra', sRa)): s[win][0]['run'].save(f'/tmp/g/six_wall_{n}.png')
    print(json.dumps({'corner': corner, 'walls': walls, 'take': take_facts, 'pages': numbers['pages']}))


if __name__ == '__main__':
    main()
