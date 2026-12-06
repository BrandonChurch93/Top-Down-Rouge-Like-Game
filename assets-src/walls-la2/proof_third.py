"""LAND 2, THE RIM OF TREES AND ROOTS, THE THIRD WORKING SHEET: THE LEFT RUN, SEEN FROM ABOVE, AND THE UPPER LEFT
CORNER BY SCRIPT (the lead's word of Dec 6, 2026, 4:06 AM MT on my picks of 3:50 AM: "YOUR PICKS STAND AS
WORKING (the roots of the foot cut to half a body's radius past the line; the corner at 0.617 stands; the left run
next)").

  RIM_SHOWN_OUT=out/work/floors/rim-shown npx vitest run tests/world/floors/rim-shown.test.ts
  python3 assets-src/walls-la2/make.py
  python3 assets-src/walls-la2/proof_third.py

One page into assets-src/walls-la2/proof/, JPEG, with third-sheet.json beside it. A MOCK BY SCRIPT, as the second
sheet's (proof_second.py): the fourth sheet's ground, the feet on it, the dark past the lines, the runs, the
bodies over all; the window placed as the rules' own camera places it (the rows of RIM_SHOWN.json):
 - THE WIDE WINDOW IN THE UPPER LEFT CORNER of a walled map, the knight in the corner, the view at the data's start;
 - THE UPRIGHT PHONE AT THE LEFT WALL, the knight at the wall's line, PHONE_ROWS of its rows.
THE CORNER IS NO PIECE: the upper run is laid through to the window's left edge and the left run begins under it,
at the upper line; what that join looks like is on the page and among the faults.
PROVED before the page is written, on the DRAWN stills, for each:
 - the still with the rim is not the still without it nor the still with the dark alone, px for px;
 - THE LEFT LINE: on the still with the dark alone, in the rows under the upper line, the first column that is the
   bare still's again is the column the camera gives the left wall's line (within NEAR_PX); the still with the runs,
   laid again over a bed of one colour, first differs from itself at that column or no further than SHUT_L
   inside it: no ground shows past the line and the foot is no second wall; THE UPPER LINE the same by rows, in the columns right of the left line;
 - THE LEFT RUN'S WIDTH: the leftmost column in which the still with the runs differs from the still with the dark
   alone (under the upper line) stands the run's depth left of the line, within NEAR_PX and what of its outer
   edge make.py has taken into the dark;
 - THE FOOT'S REACH: the rightmost column that differs from the bare still, off the bodies and under the upper
   foot, stands no further right of the line than the deepest foot;
 - THE GROUND'S SHARE of the window as drawn is the share the test gives.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True
import importlib.util          # noqa: E402
# the rim's second sheet's script by its FILE and under another name: floor-la2 holds a proof_second and a
# proof_third of its own, which the ground's scripts import by those names
_spec = importlib.util.spec_from_file_location('rim_second', os.path.join(HERE, 'proof_second.py'))
ps = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(ps)
dm, p1, p4, g4, p25, p35 = ps.dm, ps.p1, ps.p4, ps.g4, ps.p25, ps.p35
OUT = os.path.join(HERE, 'proof')
MODEL, MAIN = ps.MODEL, ps.MAIN
TAKE = 'original/rim_run_left_t1.png'
PROMPT = 'prompts/take3_run_left.txt'
FAULT = os.path.join(HERE, 'third-sheet-faults.txt')
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn)
# window, the test's name of it, where; then how the left run lies in it: how far under the knight a join of two of
# its pieces lies, and which piece (by its place in make.json) ends at that join. The wide still shows a join and
# the root flares of the second piece; the phone's shows the third piece's largest flare, whose tips reach furthest.
STILLS = (('wide', 'Computer 16:9', 'the upper left corner', 6.0, 1),
          ('phoneUpright', 'Upright phone 9:19.5', 'the left wall', 12.0, 2))
# the two bodies beside the knight, both on the ground's side of the left line (the ground's sheets lay one to the
# knight's left, which here would be past the wall)
BODIES_AT = ((1.5, 1.7), (1.25, 0.2))
SHAPE = 'Walled Courtyard'
ORDER = ps.ORDER
PHONE_ROWS = 1100             # of the upright phone's still, the rows shown
PHONE_UP_L = 2.2              # ... beginning this far above the knight
NEAR_PX = ps.NEAR_PX
SHUT_L = 0.1                  # in the stretch of a run a still shows, the foot may be shut (no ground through it) this far inside the line and no further
OTHER_BED = ps.OTHER_BED
SMALL_W = 620
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, third sheet"


def lay(bare, bodies, make, pxl, along_x, along_y, line_x, line_y, what, above):
    """`what`: 'none', 'dark' or 'run'. `line_y` 0: no upper wall in the window."""
    st = bare.convert('RGBA')
    W, H = st.size
    if what != 'none':
        cut = make['px_to_one_L']; scale = pxl / cut
        top, left = make, make['left']
        def run_of(d, key, horizontal, at0, line, far):
            """Lay a run's pieces (`key`: 'run' or 'foot') along its wall: the upper run in the second sheet's ORDER, the
            left run's three one after the other, piece `above` ending at the join."""
            long_L = d['the_run']['length_L']
            n = int(np.floor(at0 / long_L))
            span = (W if horizontal else H) / pxl
            while n * long_L < at0 + span:
                im = Image.open(os.path.join(HERE, d['pieces'][ORDER[n % len(ORDER)] if horizontal else (above + 1 + n) % len(d['pieces'])][key]))
                a, b = round((n * long_L - at0) * pxl), round(((n + 1) * long_L - at0) * pxl)
                if horizontal:
                    deep = max(1, round(im.height * scale)); im = im.resize((b - a, deep), Image.LANCZOS)
                    y = line - deep if key == 'run' else line
                    if a < W: st.alpha_composite(im, (max(a, 0), max(y, 0)), (max(-a, 0), max(-y, 0)))
                else:
                    deep = max(1, round(im.width * scale)); im = im.resize((deep, b - a), Image.LANCZOS)
                    x = line - deep if key == 'run' else line
                    lo = max(a, far)            # a side run begins under the upper line
                    if lo < min(b, H): st.alpha_composite(im, (max(x, 0), lo), (max(-x, 0), lo - a))
                n += 1
        if what == 'run':
            run_of(left, 'foot', False, along_y, line_x, line_y)
            if line_y: run_of(top, 'foot', True, along_x, line_y, 0)
        d = ImageDraw.Draw(st); dark = tuple(make['the_dark']) + (255,)
        d.rectangle([0, 0, line_x - 1, H], fill=dark)
        if line_y: d.rectangle([0, 0, W, line_y - 1], fill=dark)
        if what == 'run':
            run_of(left, 'run', False, along_y, line_x, line_y)
            if line_y: run_of(top, 'run', True, along_x, line_y, 0)
    st.alpha_composite(bodies)
    return st.convert('RGB')


def measure(make, which=None, mirrored=False, shut=True):
    """The stills of `which` (STILLS), laid and PROVED: (stills, read, the data's start, the overscan).
    `mirrored`: THE RIGHT WALL. The window is the camera's at the right wall (the test's row of it); the still is
    laid and proved left for right (the ground and the bodies turned over, `make` holding pieces turned over), and
    turned back at the end: what is read stands in the turned still's columns, the right line's own column beside it.
    `shut=False`: A TAKE NOT CUT. How far its foot is shut inside the line is read and written, not held to SHUT_L."""
    shown_at = os.path.join(ROOT, 'out/work/floors/rim-shown/RIM_SHOWN.json')
    shown = json.load(open(shown_at))
    start = p25.setting('field_zoom_start'); body = p25.setting('rider_body_radius_L'); over = p25.setting('camera_wall_overscan_L')
    assert shown['overscanL'] == over and start in shown['starts']
    pk, cut, tile, kit, appr, appr_sha = dm.ground()
    cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows']
    left = make['left']
    stills, read = {}, {}
    p1.BODIES = tuple((part, key, to) for (part, key, _), to in zip(p1.BODIES, BODIES_AT))
    for win, name, at, seam_down, above in (which or STILLS):
        Wn, Hn = cfg[win]['width'], cfg[win]['height']
        row = next(r for r in shown['rows'] if r['shape'] == SHAPE and r['window'] == name and r['start'] == start and r['at'] == at)
        pxl = Wn / row['w']
        line_x, line_y = round(row['right' if mirrored else 'left'] * pxl), round(row['up'] * pxl)
        kx, ky = p4.KNIGHT_AT
        knight = (line_x + body * pxl, (line_y + body * pxl) if line_y else Hn / 2)
        x0_L, y0_L = kx - knight[0] / pxl, ky - knight[1] / pxl
        if mirrored:      # the ground and the bodies as they are at the right wall, then turned over
            x1_L = kx + knight[0] / pxl
            bare = g4.compose(tile, (x1_L - Wn / pxl, y0_L, x1_L, y0_L + Hn / pxl), cut, kit).resize((Wn, Hn), Image.LANCZOS).transpose(Image.FLIP_LEFT_RIGHT)
            keep = p1.BODIES; p1.BODIES = tuple((part, key, (-dx, dy)) for part, key, (dx, dy) in keep)
            bodies = p1.bodies_on((Wn, Hn), pxl, (Wn - knight[0], knight[1])).transpose(Image.FLIP_LEFT_RIGHT); p1.BODIES = keep
        else:
            bare = g4.compose(tile, (x0_L, y0_L, x0_L + Wn / pxl, y0_L + Hn / pxl), cut, kit).resize((Wn, Hn), Image.LANCZOS)
            bodies = p1.bodies_on((Wn, Hn), pxl, knight)
        along_y = -(knight[1] / pxl + seam_down)            # a join `seam_down` under the knight
        along_x = -(knight[0] / pxl + ps.SEAM_RIGHT_L)
        s = {w: lay(bare, bodies, make, pxl, along_x, along_y, line_x, line_y, w, above) for w in ('none', 'dark', 'run')}
        N, D, R = (np.asarray(s[w]).astype(int) for w in ('none', 'dark', 'run'))
        assert not np.array_equal(R, N) and not np.array_equal(R, D) and not np.array_equal(D, N), (win, 'two stills are equal')
        off = np.asarray(bodies)[..., 3] == 0
        foot_up = round(max(p['foot_depth_px'] for p in make['pieces']) * pxl / cut) if line_y else 0
        under = line_y + foot_up + NEAR_PX                  # the rows under the upper run's foot
        # THE LEFT LINE on the still with the dark alone, and with the runs over another bed
        dd = (np.abs(D - N).max(2) > 0)[under:]
        left_read = int(np.nonzero(dd.any(0))[0].max()) + 1
        assert abs(left_read - line_x) <= NEAR_PX, (win, 'the left line as drawn is not the camera\'s', left_read, line_x)
        other = np.asarray(lay(Image.new('RGB', (Wn, Hn), OTHER_BED), bodies, make, pxl, along_x, along_y, line_x, line_y, 'run', above)).astype(int)
        shows = (other != R).any(2)
        first_col = int(np.argmax(shows[under:].any(0)))
        assert line_x - NEAR_PX <= first_col and (not shut or first_col <= line_x + SHUT_L * pxl), (win, 'ground shows past the left line, or the foot is a second wall', first_col, line_x)
        up_read = first_row = 0
        if line_y:
            right = line_x + round(max(p['foot_depth_px'] for p in left['pieces']) * pxl / cut) + NEAR_PX
            up_read = int(np.nonzero((np.abs(D - N).max(2) > 0)[:, right:].any(1))[0].max()) + 1
            first_row = int(np.argmax(shows[:, right:].any(1)))
            assert abs(up_read - line_y) <= NEAR_PX and line_y - NEAR_PX <= first_row <= line_y + SHUT_L * pxl, (win, 'the upper line as drawn is not the camera\'s', up_read, first_row, line_y)
        # THE LEFT RUN'S WIDTH
        rd = (np.abs(R - D).max(2) > 0)[under:]
        run_left = int(np.nonzero(rd.any(0))[0].min()); deep_px = left['the_run']['depth_px'] * pxl / cut
        assert line_x - deep_px - NEAR_PX <= run_left <= line_x - deep_px * (1 - make['picks']['TOP_SHARE']), (win, 'the left run as drawn is not its depth', run_left, line_x, deep_px)
        # THE FOOT'S REACH
        dn = (np.abs(R - N).max(2) > 0) & off
        reach = int(np.nonzero(dn[under:].any(0))[0].max()) + 1
        foot_most = max(p['foot_depth_px'] for p in left['pieces']) * pxl / cut
        assert line_x < reach <= line_x + foot_most + NEAR_PX, (win, 'the left foot reaches further than its pieces', reach, line_x, foot_most)
        ground_read = (Wn - left_read) * (Hn - up_read) / (Wn * Hn)
        assert abs(ground_read - row['ground']) <= 2 * NEAR_PX / min(Wn, Hn), (win, 'the ground\'s share as drawn is not the test\'s', ground_read, row['ground'])
        if mirrored: s = {w: im.transpose(Image.FLIP_LEFT_RIGHT) for w, im in s.items()}
        stills[win] = (s, line_x, line_y, round(line_x - deep_px), pxl, knight, seam_down)
        read[win] = {'window': [Wn, Hn], 'at': at, 'px_to_one_L': round(pxl, 3), 'the_tests_row': {k: (round(v, 4) if isinstance(v, float) else v) for k, v in row.items()},
                     'the_left_lines_column_asked': line_x, 'the_left_lines_column_read': left_read, 'the_first_column_that_shows_ground_with_the_runs_laid': first_col,
                     'the_upper_lines_row_asked': line_y, 'the_upper_lines_row_read': up_read, 'the_first_row_that_shows_ground_with_the_runs_laid': first_row,
                     'the_left_runs_outer_column_asked': round(line_x - deep_px), 'the_leftmost_column_that_differs_from_the_dark_alone': run_left,
                     'the_left_runs_depth_L': left['the_run']['depth_L'], 'the_left_foots_rightmost_column_read': reach, 'the_left_foots_reach_read_L': round((reach - left_read) / pxl, 3),
                     'the_grounds_share_of_the_window_read_on_the_still': round(ground_read, 4), 'the_grounds_share_by_the_test': round(row['ground'], 4),
                     'share_of_px_that_differ_from_the_still_without_the_rim': round(float((np.abs(R - N).max(2) > 0).mean()), 3), 'the_knight_at_px': [round(v, 1) for v in knight],
                     'a_join_of_the_left_run_lies_under_the_knight_L': seam_down, 'the_piece_that_ends_at_it': left['pieces'][above]['name'],
                     'the_foot_is_shut_this_far_inside_the_line_L': round((first_col - line_x) / pxl, 3), 'held_to_SHUT_L': shut,
                     **({'read_on_the_still_turned_over': True, 'the_right_lines_column_asked': Wn - line_x, 'the_right_lines_column_read': Wn - left_read} if mirrored else {})}
    return stills, read, start, over


def main():
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0
    make = json.load(open(os.path.join(HERE, 'make.json')))
    take_b = open(os.path.join(HERE, TAKE), 'rb').read()
    assert make['left']['source']['sha256'] == p1.sh256(take_b), 'make.json is not of this take'
    for d in (make, make['left']):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    stills, read, start, over = measure(make)
    left = make['left']
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    take = Image.open(os.path.join(HERE, TAKE))
    numbers = {'made': 'python3 assets-src/walls-la2/proof_third.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL,
               'take': {'file': f'assets-src/walls-la2/{TAKE}', 'sha256': p1.sh256(take_b), 'px': list(take.size), 'mode': take.mode, 'bytes': len(take_b)},
               'prompt': {'file': f'assets-src/walls-la2/{PROMPT}', 'sha256': p1.sh256(open(os.path.join(HERE, PROMPT), 'rb').read())},
               'the_cut': make, 'the_datas_start_of_the_view': start, 'camera_wall_overscan_L': over, 'read_on_the_stills': read,
               'picks': {'STILLS': [list(s) for s in STILLS], 'ORDER': ORDER, 'BODIES_AT': [list(b) for b in BODIES_AT], 'PHONE_ROWS': PHONE_ROWS, 'PHONE_UP_L': PHONE_UP_L, 'NEAR_PX': NEAR_PX, 'SHUT_L': SHUT_L, 'OTHER_BED': OTHER_BED}, 'pages': []}
    rw, rp = read['wide'], read['phoneUpright']
    sw, lxw, lyw, ow, pw, kw, dw = stills['wide']; sp, lxp, lyp, op, pp, kp, dp = stills['phoneUpright']
    fmt = lambda r: (f"the left line's column {r['the_left_lines_column_read']} read on the still with the dark alone (asked {r['the_left_lines_column_asked']}); with the runs laid the first column that shows any ground is {r['the_first_column_that_shows_ground_with_the_runs_laid']}; "
                     + (f"the upper line's row {r['the_upper_lines_row_read']} read (asked {r['the_upper_lines_row_asked']}), first ground row {r['the_first_row_that_shows_ground_with_the_runs_laid']}; " if r['the_upper_lines_row_asked'] else '')
                     + f"the left run's outer column {r['the_leftmost_column_that_differs_from_the_dark_alone']} read (asked {r['the_left_runs_outer_column_asked']}; its outer edge is the dark's own colour); the left foot's rightmost column {r['the_left_foots_rightmost_column_read']}, {r['the_left_foots_reach_read_L']} L inside the line; "
                     f"the ground {r['the_grounds_share_of_the_window_read_on_the_still']} of the window (the test: {r['the_grounds_share_by_the_test']})")
    on_bg = Image.new('RGB', take.size, (118, 122, 112)); on_bg.paste(take, (0, 0), take)
    small = lambda im: im.resize((SMALL_W, round(SMALL_W * im.height / im.width)), Image.LANCZOS)
    y0 = int(kp[1] - PHONE_UP_L * pp); phone = lambda im: im.crop((0, y0, im.width, y0 + PHONE_ROWS))
    legend = [('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST, WORST FIRST', fault),
              ('WHAT THIS IS', f"THE LEFT RUN of land 2's rim, from ONE take of three upright strips seen from above (take 3 of the rim; the lead's word of 4:06 AM MT: the pick stands as working), cut by script as the upper run was, and laid BY SCRIPT AS A MOCK: in the wide window in the upper left corner of a walled map, and in the upright phone at the left wall, the knight at the line, the view at the data's start {start}. "
               f"THE CORNER IS NO PIECE: the upper run is laid through to the window's left edge and the left run begins under it. THE FOOT'S ROOTS: the take was asked for a foot of soft low growth alone, every root ending inside the strip; it gave roots across the line in two of its three strips all the same (the feet reach {min(p['foot_depth_L'] for p in left['pieces'])} to {max(p['foot_depth_L'] for p in left['pieces'])} L inside the line). "
               "Cutting the roots of a foot short BY SCRIPT was tried on the upper run's take and thrown away: two rules by colour both tore holes into the leaves (looked at; nothing kept)."),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE TAKE, generated, model {MODEL} named in the call: this sheet 1 made, 1 kept as a working picture, 0 approved (the rim so far 3 made, 3 kept as working; land 2 in all 14 made, 14 kept as working, 0 approved): assets-src/walls-la2/{TAKE}, the tool's file, bytes untouched "
               f"({take.width}x{take.height}, {take.mode}; sha256 {numbers['take']['sha256'][:12]}...; 9:16 asked, the tool gave one to three; transparent); the prompt whole in assets-src/walls-la2/{PROMPT}; passed in: a cut of the first look's left rim, enlarged; a cut of the upper run's take; the approved picture, key LA2. "
               f"BY SCRIPT (assets-src/walls-la2/make.py): each strip cut at THE LINE (its last column solid from end to end) into a RUN, past the line ({left['the_run']['depth_L']} L deep, {left['the_run']['length_L']} L long), and a FOOT; the run's outer {make['picks']['TOP_SHARE']} taken into the upper run's dark. THE UPPER RUN is the second sheet's (take 2, the same model). "
               f"BY THIS SCRIPT, A MOCK: the ground (the fourth sheet's), the feet, the dark, the runs, the three bodies over all (the two beside the knight laid on the ground's side of the line: a pick of this mock); in the wide still a join of two left pieces {dw} L under the knight and the second piece's root flares above it; in the phone's the third piece, whose flare reaches furthest. NOT the game: nothing is packed (no part.json) and nothing is in src/."),
              ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, the landing of round T50; the bodies are as that main holds them)."),
              ('MEASURED BY THIS SCRIPT ON THE DRAWN STILLS (asserted before the page is written)', f"The still with the rim is not the still without it, nor the still with the dark alone, px for px, in both. THE WIDE WINDOW, THE UPPER LEFT CORNER ({rw['px_to_one_L']} px to one L): {fmt(rw)}. THE UPRIGHT PHONE, THE LEFT WALL ({rp['px_to_one_L']} px to one L): {fmt(rp)}. "
               "NOT MEASURED: how the corner's join reads (it is seen, not measured); the right rim and the lower rim (none is made); the top strip of the interface is not drawn."),
              ('THE MARGINS', "Over each large still one tick: THE LEFT LINE (the rules' line of the left wall: no body passes it). At the left of the wide still two ticks: THE UPPER LINE, and the join of two pieces of the left run.")]
    under_t = f"WORKING pictures, not approved. Model {MODEL}; takes of this sheet 1 made, 1 kept as a working picture. Tree {here}."
    seam_row = round(kw[1] + dw * pw)
    big = p1.margins(sw['run'], [lxw], [lyw, seam_row])
    ph = p1.margins(phone(sp['run']), [lxp], [])
    for old in os.listdir(OUT):
        if 'third sheet' in old and old.endswith('.jpg'): os.remove(os.path.join(OUT, old))
    tw = sw['run'].width
    p35.page(f"{T}: the left run seen from above, cut from one take, laid by script as a mock in the upper left corner and at the left wall, the view at the data's start, the bodies as on main {MAIN[:8]}", under_t, legend,
             [(f"THE WIDE WINDOW IN THE UPPER LEFT CORNER, 100 percent ({sw['run'].width}x{sw['run'].height}), the view at the data's start", [[(f"A MOCK BY SCRIPT: the knight in the corner; the ground {rw['the_grounds_share_of_the_window_read_on_the_still']} of the window. The corner is no piece: the two runs are laid one beside the other.", big, [])]]),
              (f"THE UPRIGHT PHONE AT THE LEFT WALL, {PHONE_ROWS} of its rows at 100 percent; small: the wide still without the rim and with the dark alone; the take whole at half its size", [[
                  (f"A MOCK BY SCRIPT: the knight at the left wall's line; the ground {rp['the_grounds_share_of_the_window_read_on_the_still']} of the window.", ph, []),
                  ("WITHOUT THE RIM, small.", small(sw['none']), []),
                  ("THE DARK ALONE, small.", small(sw['dark']), []),
                  (f"THE TAKE WHOLE on grey, at half its size (its own {take.width}x{take.height}). The tool's file is untouched.", on_bg.resize((take.width // 2, take.height // 2), Image.LANCZOS), [])]])],
             f"{T}, the left run laid by script as a mock, the bodies as on main {MAIN[:8]}", numbers)
    json.dump(numbers, open(os.path.join(OUT, 'third-sheet.json'), 'w'), indent=1)
    print(json.dumps({w: {k: v for k, v in r.items() if k != 'the_tests_row'} for w, r in read.items()}, indent=1))


if __name__ == '__main__':
    main()
