"""LAND 2, THE RIM OF TREES AND ROOTS, THE SECOND WORKING SHEET (the lead's rulings of Dec 6, 2026, 3:21 AM MT:
the camera of the upper rim, the ragged foot, and "the rim's depth is cut so that at the closer view the knight at
the wall's line still sees at least two thirds of the window as ground. Say the depth that gives on your next sheet").

  RIM_SHOWN_OUT=out/work/floors/rim-shown npx vitest run tests/world/floors/rim-shown.test.ts
  python3 assets-src/walls-la2/make.py
  python3 assets-src/walls-la2/proof_second.py [out/work/floors/rim-shown/RIM_SHOWN.json]

One page into assets-src/walls-la2/proof/, JPEG, with second-sheet.json beside it: the upper rim's RUN, cut by
make.py from the second take, laid BY SCRIPT AS A MOCK over land 2's working ground at the upper wall of a walled
map, the knight at the wall's line, in the wide window and in the upright phone at the data's start of the view.
Where the window stands is the rules' own camera's: the rows of RIM_SHOWN.json, which the test above writes (how
far the window reaches past the upper wall, the top strip's depth). The mock is not the game: land 2 has no pack
and the game lays no land 2 today.
THE ORDER LAID: the ground; the run's FOOT (the floor's part, on the ground's side of the line); the dark past
the line; the RUN (the wall's part, past the line alone); the bodies over all of it (they stand lower on the
screen than the upper wall).
PROVED before the page is written, on the DRAWN stills, for each window:
 - the still with the rim is not the still without it, px for px, and not the still with the dark alone;
 - THE LINE: on the still with the dark alone the first row that is the bare still's again is the row the camera
   gives the wall's line, within NEAR_PX; the still with the run, laid again over a bed of one colour in the ground's stead,
   first differs from itself in that row too: no ground shows past the line, and the foot is no second wall;
 - THE RUN'S DEPTH: the uppermost row in which the still with the run differs from the still with the dark alone
   stands the run's depth above the line, within NEAR_PX and what of its upper edge make.py has taken into the dark;
 - THE FOOT'S REACH: the lowest row that differs from the still without the rim (off the bodies) stands the
   deepest foot's depth under the line or less;
 - THE GROUND'S SHARE: the rows under the line as drawn, by the window's rows, is the share the test gives.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'floor-la2'))
import dusk_mock as dm      # noqa: E402
p1, p4, g4 = dm.p1, dm.p4, dm.g4
p25, p35 = p1.p25, p1.p35
OUT = os.path.join(HERE, 'proof')
MODEL = p1.MODEL
MAIN = '06f459f606e86668a4520d2e1f8d8023a53359e4'
TAKE = 'original/rim_run_top_t1.png'
PROMPT = 'prompts/take2_run_top.txt'
FAULT = os.path.join(HERE, 'second-sheet-faults.txt')
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn)
WINS = (('wide', 'Computer 16:9', 'THE WIDE WINDOW'), ('phoneUpright', 'Upright phone 9:19.5', 'THE UPRIGHT PHONE'))
WALL = ('Walled Courtyard', 'the upper wall')
ORDER = (0, 1, 2, 1, 0, 2)    # the pieces along the wall, by their place in make.json, again and again
SEAM_RIGHT_L = 4.0            # a join of two pieces lies this far right of the knight, so that it is in the still
PHONE_ROWS = 1000             # of the upright phone's still, the rows shown (from its top)
NEAR_PX = 2                   # a row read on a still from the row asked
OTHER_BED = (255, 0, 255)     # a bed of one colour no piece holds, laid in the ground's stead to read where ground shows
SMALL_W = 700                 # the width of the small stills
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, second sheet"


def piece(im, scale):
    return im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)


def lay(bare, bodies, make, pxl, x0_L, line_px, what):
    """The still: `what` is 'none' (the ground and the bodies), 'dark' (the dark past the line besides) or 'run'."""
    st = bare.convert('RGBA')
    if what != 'none':
        cut = make['px_to_one_L']; scale = pxl / cut
        runs = [Image.open(os.path.join(HERE, p['run'])) for p in make['pieces']]
        feet = [Image.open(os.path.join(HERE, p['foot'])) for p in make['pieces']]
        long_L = make['the_run']['length_L']
        if what == 'run':
            n = int(np.floor(x0_L / long_L))
            while n * long_L < x0_L + st.width / pxl:
                k = ORDER[n % len(ORDER)]
                x = round((n * long_L - x0_L) * pxl); nx = round(((n + 1) * long_L - x0_L) * pxl)
                f = feet[k].resize((nx - x, max(1, round(feet[k].height * scale))), Image.LANCZOS)
                st.alpha_composite(f, (max(x, 0), line_px), (max(-x, 0), 0)) if x < st.width else None
                n += 1
        ImageDraw.Draw(st).rectangle([0, 0, st.width, line_px - 1], fill=tuple(make['the_dark']) + (255,))
        if what == 'run':
            n = int(np.floor(x0_L / long_L)); deep = round(make['the_run']['depth_px'] * scale)
            while n * long_L < x0_L + st.width / pxl:
                k = ORDER[n % len(ORDER)]
                x = round((n * long_L - x0_L) * pxl); nx = round(((n + 1) * long_L - x0_L) * pxl)
                r = runs[k].resize((nx - x, deep), Image.LANCZOS)
                st.alpha_composite(r, (max(x, 0), line_px - deep), (max(-x, 0), 0))
                n += 1
    st.alpha_composite(bodies)
    return st.convert('RGB')


def main():
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    shown_at = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'out/work/floors/rim-shown/RIM_SHOWN.json')
    shown = json.load(open(shown_at))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0, 'the main named is not in this tree'
    make = json.load(open(os.path.join(HERE, 'make.json')))
    take_b = open(os.path.join(HERE, TAKE), 'rb').read()
    assert make['source']['sha256'] == p1.sh256(take_b), 'make.json is not of this take'
    for p in make['pieces']:
        for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    start = p25.setting('field_zoom_start'); body = p25.setting('rider_body_radius_L'); over = p25.setting('camera_wall_overscan_L')
    assert shown['overscanL'] == over and start in shown['starts'], (shown['overscanL'], shown['starts'])
    pk, cut, tile, kit, appr, appr_sha = dm.ground()
    assert abs(cut - make['px_to_one_L']) < 1e-9
    cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows']
    stills, read = {}, {}
    for win, name, _ in WINS:
        Wn, Hn = cfg[win]['width'], cfg[win]['height']
        row = next(r for r in shown['rows'] if r['shape'] == WALL[0] and r['window'] == name and r['start'] == start and r['at'] == WALL[1])
        pxl = Wn / row['w']
        assert abs(row['h'] * pxl - Hn) < 1, (win, 'the test\'s window is not this window', row['w'], row['h'])
        line_px = round(row['up'] * pxl)
        kx, ky = p4.KNIGHT_AT
        x0_L, y0_L = kx - Wn / 2 / pxl, ky - body - row['up']
        bare = g4.compose(tile, (x0_L, y0_L, x0_L + Wn / pxl, y0_L + Hn / pxl), cut, kit).resize((Wn, Hn), Image.LANCZOS)
        knight = (Wn / 2, line_px + body * pxl)
        bodies = p1.bodies_on((Wn, Hn), pxl, knight)
        # a join SEAM_RIGHT_L right of the knight: the pieces' own places along the wall begin there
        along = x0_L - (kx + SEAM_RIGHT_L)
        s = {w: lay(bare, bodies, make, pxl, along, line_px, w) for w in ('none', 'dark', 'run')}
        N, D, R = (np.asarray(s[w]).astype(int) for w in ('none', 'dark', 'run'))
        assert not np.array_equal(R, N) and not np.array_equal(R, D) and not np.array_equal(D, N), (win, 'two stills are equal')
        off = np.asarray(bodies)[..., 3] == 0
        dn = (np.abs(R - N).max(2) > 0)
        share = np.array([dn[y][off[y]].mean() if off[y].any() else 1.0 for y in range(Hn)])
        # THE LINE is read on the still with the dark alone: the first row that is the still without the rim's again
        line_read = int(np.nonzero((np.abs(D - N).max(2) > 0).any(1))[0].max()) + 1
        assert abs(line_read - line_px) <= NEAR_PX, (win, 'the line as drawn is not the camera\'s', line_read, line_px)
        # and on the still with the run: the same rim laid over a bed of ONE colour (OTHER_BED) in the ground's stead:
        # the first row in which the two stills differ is the first row that shows any ground at all
        other = lay(Image.new('RGB', (Wn, Hn), OTHER_BED), bodies, make, pxl, along, line_px, 'run')
        whole_to = int(np.argmax((np.asarray(other).astype(int) != R).any(2).any(1)))
        assert abs(whole_to - line_px) <= NEAR_PX, (win, 'ground shows past the line, or the foot is a second wall', whole_to, line_px)
        low = int(np.nonzero((dn & off).any(1))[0].max()) + 1
        foot_most = max(p['foot_depth_px'] for p in make['pieces']) * pxl / cut
        assert line_px < low <= line_px + foot_most + NEAR_PX, (win, 'the foot reaches further than its pieces', low, line_px, foot_most)
        dd = (np.abs(R - D).max(2) > 0).any(1)
        run_top = int(np.nonzero(dd)[0].min()); deep_px = make['the_run']['depth_px'] * pxl / cut
        assert line_px - deep_px - NEAR_PX <= run_top <= line_px - deep_px * (1 - make['picks']['TOP_SHARE']), (win, 'the run as drawn is not its depth', run_top, line_px, deep_px)
        ground_read = (Hn - line_read) / Hn
        assert abs(ground_read - row['ground']) <= NEAR_PX / Hn, (win, 'the ground\'s share as drawn is not the test\'s', ground_read, row['ground'])
        strip_px = round(row['strip'] * pxl)
        stills[win] = (s, line_px, strip_px, round(line_px - deep_px), pxl)
        read[win] = {'window': [Wn, Hn], 'px_to_one_L': round(pxl, 3), 'the_tests_row': {k: (round(v, 4) if isinstance(v, float) else v) for k, v in row.items()},
                     'the_line_row_asked': line_px, 'the_line_row_read_on_the_still': line_read, 'the_first_row_that_shows_ground_with_the_run_laid': whole_to, 'the_strips_foot_row': strip_px,
                     'the_runs_upper_row_asked': round(line_px - deep_px), 'the_uppermost_row_that_differs_from_the_dark_alone': run_top,
                     'the_runs_depth_L': make['the_run']['depth_L'], 'past_the_line_under_the_strips_foot_L': round(row['up'] - row['strip'], 4),
                     'the_foots_lowest_row_read': low, 'the_foots_reach_read_L': round((low - line_read) / pxl, 3),
                     'the_grounds_share_of_the_window_read_on_the_still': round(ground_read, 4), 'the_grounds_share_by_the_test': round(row['ground'], 4), 'of_the_hud_clear_rectangle_by_the_test': round(row['clear'], 4),
                     'share_of_px_that_differ_from_the_still_without_the_rim': round(float(dn.mean()), 3), 'the_knight_at_px': [round(v, 1) for v in knight]}
    walls = [r for r in shown['rows'] if 'wall' in r['at']]; corners = [r for r in shown['rows'] if 'corner' in r['at']]
    least = lambda rows, k: min(rows, key=lambda r: r[k])
    lw, lc = least(walls, 'ground'), least(corners, 'ground')
    at_start = sorted(((r['window'], round(r['ground'], 3), round(r['clear'], 3)) for r in walls if r['start'] == start and r['shape'] == WALL[0] and r['at'] == WALL[1]))
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    take = Image.open(os.path.join(HERE, TAKE))
    numbers = {'made': 'python3 assets-src/walls-la2/proof_second.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL,
               'take': {'file': f'assets-src/walls-la2/{TAKE}', 'sha256': p1.sh256(take_b), 'px': list(take.size), 'mode': take.mode, 'bytes': len(take_b)},
               'prompt': {'file': f'assets-src/walls-la2/{PROMPT}', 'sha256': p1.sh256(open(os.path.join(HERE, PROMPT), 'rb').read())},
               'the_cut': make, 'the_datas_start_of_the_view': start, 'camera_wall_overscan_L': over,
               'the_test': {'file': 'tests/world/floors/rim-shown.test.ts', 'its_rows': shown_at if not os.path.isabs(shown_at) else os.path.relpath(shown_at, ROOT), 'rows': len(shown['rows']), 'starts': shown['starts'],
                            'the_least_ground_at_a_wall': {k: (round(v, 4) if isinstance(v, float) else v) for k, v in lw.items()}, 'the_least_ground_in_a_corner': {k: (round(v, 4) if isinstance(v, float) else v) for k, v in lc.items()}},
               'read_on_the_stills': read, 'picks': {'ORDER': ORDER, 'SEAM_RIGHT_L': SEAM_RIGHT_L, 'PHONE_ROWS': PHONE_ROWS, 'NEAR_PX': NEAR_PX, 'OTHER_BED': OTHER_BED}, 'pages': []}
    rw, rp = read['wide'], read['phoneUpright']
    sw, lnw, stw, tw, _ = stills['wide']; sp, lnp, stp, tp, _ = stills['phoneUpright']
    on_bg = Image.new('RGB', take.size, (118, 122, 112)); on_bg.paste(take, (0, 0), take)
    wide_w = sw['run'].width
    small = lambda im: im.resize((SMALL_W, round(SMALL_W * im.height / im.width)), Image.LANCZOS)
    phone = lambda im: im.crop((0, 0, im.width, PHONE_ROWS))
    fmt = lambda r: f"the line's row {r['the_line_row_read_on_the_still']} read on the still with the dark alone (asked {r['the_line_row_asked']}); with the run laid, the first row that shows any ground (read by laying the same rim over a bed of one colour) is row {r['the_first_row_that_shows_ground_with_the_run_laid']}; the run's upper row {r['the_uppermost_row_that_differs_from_the_dark_alone']} read (asked {r['the_runs_upper_row_asked']}; its upper edge is the dark's own colour); the foot's lowest row {r['the_foots_lowest_row_read']}, {r['the_foots_reach_read_L']} L under the line; the ground {r['the_grounds_share_of_the_window_read_on_the_still']} of the window's rows (the test: {r['the_grounds_share_by_the_test']}; of the HUD-clear rectangle {r['of_the_hud_clear_rectangle_by_the_test']})"
    legend = [('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST, WORST FIRST', fault),
              ('THE DEPTH (the lead\'s word of 3:21 AM: "Say the depth that gives on your next sheet")', f"THE DEPTH A RIM SHOWS IS THE CAMERA'S, NOT THE PICTURE'S: at a walled map's edge the window stops with the wall's line camera_wall_overscan_L ({over} L, read from the data) inside the window's edge (game-plan/BALANCE-feel.md l.175), under the top strip's foot at the upper wall. "
               f"HELD BY A TEST, tests/world/floors/rim-shown.test.ts ({len(shown['rows'])} places: the Walled Courtyard and the Bridge, the plan's four windows, the starts {', '.join(str(s) for s in shown['starts'])}): with the knight at a wall's line at least two thirds of the window is ground everywhere; "
               f"the least is {lw['ground']:.3f} of the whole window ({lw['window']}, the start {lw['start']}, {lw['at']}; the strip counted as rim; {lw['clear']:.3f} of the HUD-clear rectangle). In a corner, where two rims show, the least is {lc['ground']:.3f} ({lc['window']}, the start {lc['start']}): under two thirds, over a half. "
               f"At the data's start {start}, the upper wall, (window, of the whole window, of the HUD-clear rectangle): {'; '.join(f'{w} {g} {c}' for w, g, c in at_start)}. "
               f"THE RUN AS CUT is {make['the_run']['depth_L']} L deep (the take's own px at the cut, not scaled) and {make['the_run']['length_L']} L long a piece; past it, to the window's edge and under the strip, the dark."),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE TAKE, generated, model {MODEL} named in the call: this sheet 1 made, 1 kept as a working picture, 0 approved (the rim so far 2 made, 2 kept as working; land 2 in all 13 made, 13 kept as working, 0 approved): assets-src/walls-la2/{TAKE}, the tool's file, bytes untouched "
               f"({take.width}x{take.height}, {take.mode}; sha256 {numbers['take']['sha256'][:12]}...; 16:9 asked, the tool gave three to one; transparent); the prompt whole in assets-src/walls-la2/{PROMPT}; passed in: a cut of the first look's left rim, enlarged, and the approved picture, key LA2. "
               f"BY SCRIPT (assets-src/walls-la2/make.py): each of the take's three strips cut at THE LINE (its lowest row solid from end to end) into a RUN, past the line, and a FOOT, on the ground's side; the three runs cut to one depth; the run's upper {make['picks']['TOP_SHARE']} taken into the dark (the median colour of the strips' upper rows), so that the trunks the take cuts off flat end in the dark. "
               f"BY THIS SCRIPT, A MOCK: the ground (the fourth sheet's, assets-src/floor-la2/ground4.py; its takes' model {MODEL}), the foot on it, the dark past the line, the run, the three bodies over all; the pieces in the order {ORDER}, a join {SEAM_RIGHT_L} L right of the knight. NOT the game: nothing is packed (no part.json here) and nothing is in src/."),
              ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, the landing of round T50: the data starts the view at {start}; the bodies are as that main holds them)."),
              ('MEASURED BY THIS SCRIPT ON THE DRAWN STILLS (asserted before the page is written)', f"The still with the rim is not the still without it, nor the still with the dark alone, px for px, in both windows. THE WIDE WINDOW ({rw['px_to_one_L']} px to one L): {fmt(rw)}. THE UPRIGHT PHONE ({rp['px_to_one_L']} px to one L): {fmt(rp)}. "
               f"By make.py: each run's lowest row is solid over {min(p['the_runs_lowest_row_share_solid'] for p in make['pieces'])} of its px or more; the feet reach {min(p['foot_depth_L'] for p in make['pieces'])} to {max(p['foot_depth_L'] for p in make['pieces'])} L into the ground. "
               "NOT MEASURED: any size of a tree; how the run reads beside a side rim or in a corner (none is made); the strip is not drawn."),
              ('THE MARGINS', "At the left of each large still, three ticks, from the top: the foot of the top strip of the interface (the strip itself is not drawn: above it the interface lies), the run's upper row, THE LINE (the rules' line of the upper wall: no body passes it). Over the wide still one tick: the join of two pieces.")]
    under = f"WORKING pictures, not approved. Model {MODEL}; takes of this sheet 1 made, 1 kept as a working picture. Tree {here}."
    seam_col = round(wide_w / 2 + SEAM_RIGHT_L * stills['wide'][4])
    big = p1.margins(sw['run'], [seam_col], [stw, tw, lnw])
    ph = p1.margins(phone(sp['run']), [], [stp, tp, lnp])
    for old in os.listdir(OUT):
        if 'second sheet' in old and old.endswith('.jpg'): os.remove(os.path.join(OUT, old))
    p35.page(f"{T}: the upper run cut low from one take, laid by script as a mock at the upper wall, the knight at the wall's line, the view at the data's start, the bodies as on main {MAIN[:8]}", under, legend,
             [(f"THE WIDE WINDOW, 100 percent ({sw['run'].width}x{sw['run'].height}), the view at the data's start", [[(f"A MOCK BY SCRIPT: the run and its foot at the upper wall, the dark past it; the ground {rw['the_grounds_share_of_the_window_read_on_the_still']} of the window. The knight stands at the line.", big, [])]]),
              (f"THE UPRIGHT PHONE, its upper {PHONE_ROWS} rows at 100 percent; and small: the wide still without the rim, with the dark alone, and the take whole", [[
                  (f"A MOCK BY SCRIPT: the upright phone, the top strip is deep here (not drawn): the ground {rp['the_grounds_share_of_the_window_read_on_the_still']} of the whole window, {rp['of_the_hud_clear_rectangle_by_the_test']} of the HUD-clear rectangle.", ph, []),
                  ("WITHOUT THE RIM (the ground beyond is the same ground), small.", small(sw['none']), []),
                  ("THE DARK ALONE past the line, small.", small(sw['dark']), [])]]),
              (f"THE TAKE WHOLE on grey, at {wide_w} px wide (its own {take.width}x{take.height})", [[("Three strips; each is cut into a run and a foot. The tool's file is untouched.", on_bg.resize((wide_w, round(wide_w * take.height / take.width)), Image.LANCZOS), [])]])],
             f"{T}, the upper run laid by script as a mock, the bodies as on main {MAIN[:8]}", numbers)
    json.dump(numbers, open(os.path.join(OUT, 'second-sheet.json'), 'w'), indent=1)
    print(json.dumps(read, indent=1))


if __name__ == '__main__':
    main()
