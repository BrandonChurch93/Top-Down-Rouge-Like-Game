"""LAND 2, THE RIM OF TREES AND ROOTS, THE FOURTH WORKING SHEET: ONE TAKE OF A SIDE IN THE GAME'S OWN VIEW, SHOWN
BESIDE THE UPPER RUN AT THE CORNER, BEFORE ANYTHING IS CUT (the lead's ruling of Dec 6, 2026, 4:25 AM MT: "One rim
seen from one place means THE GAME's OWN VIEW ... the UPPER run STAYS as it is ... and the SIDE runs are made
again in that same view: each tree upright, its foot on the line, trees overlapping one behind the other up the
screen, crowns reaching out into the dark; not a hedge seen from straight above. One take of one side, shown
beside the upper run at the corner, before anything is cut").

  RIM_SHOWN_OUT=out/work/floors/rim-shown npx vitest run tests/world/floors/rim-shown.test.ts
  python3 assets-src/walls-la2/make.py
  python3 assets-src/walls-la2/proof_side.py

One page into assets-src/walls-la2/proof/, JPEG, with fourth-sheet.json beside it. NOTHING OF THE TAKE IS CUT INTO
THE REPO: the take's two strips are read and laid by this script from a scratch folder (SCRATCH, thrown away), by
make.py's own function, so that the mock lays them as a cut would: at THE LINE (a strip's last column solid from
end to end), what lies past it over the dark, what lies inside it on the ground under the bodies.
THE TAKE'S PALE HAZE: right of each strip the tool laid a pale haze of soft px (alpha under SOLID_FROM) that the
words did not ask for. The mock lays the take's solid px alone (alpha SOLID_FROM and more); the tool's file is
untouched and the page shows it whole, haze and all.
The stills, the window's place and what is PROVED on the drawn stills are the third sheet's (proof_third.py,
measure()): the wide window in the upper left corner and the upright phone at the left wall, the knight at the
line, the view at the data's start.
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


p3 = by_file('rim_third', 'proof_third.py')     # by its file: floor-la2 holds a proof_third of its own
mk = by_file('rim_make', 'make.py')
p1, p25, p35 = p3.p1, p3.p25, p3.p35
OUT, MODEL, MAIN = p3.OUT, p3.MODEL, p3.MAIN
TAKE = 'original/rim_side_upright_t1.png'
PROMPT = 'prompts/take4_side_upright.txt'
FAULT = os.path.join(HERE, 'fourth-sheet-faults.txt')
SCRATCH = os.path.join(ROOT, 'out', 'work', 'floors', 'la2', 'side-scratch')
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn)
# window, the test's name of it, where; how far under the knight a join of the two strips lies, and which strip
# ends at it
STILLS = (('wide', 'Computer 16:9', 'the upper left corner', 7.0, 1),
          ('phoneUpright', 'Upright phone 9:19.5', 'the left wall', 5.0, 0))
PHONE_ROWS = 1250             # of the upright phone's still, the rows shown
PHONE_UP_L = 3.6              # ... beginning this far above the knight
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, fourth sheet"


def placed(cut, dark):
    """The take's two strips as a cut would lay them, into SCRATCH; the take's haze left out."""
    shutil.rmtree(SCRATCH, ignore_errors=True); os.makedirs(SCRATCH)
    im = Image.open(os.path.join(HERE, TAKE)); assert im.mode == 'RGBA'
    a = np.asarray(im).copy()
    soft = (a[..., 3] > 0) & (a[..., 3] < mk.SOLID_FROM)
    haze = {'px_soft': int(soft.sum()), 'share_of_the_picture': round(float(soft.mean()), 4), 'median_colour': [int(v) for v in np.median(a[soft][:, :3], 0)], 'median_alpha': int(np.median(a[soft][:, 3]))}
    a[soft] = 0
    Image.fromarray(a, 'RGBA').save(os.path.join(SCRATCH, 'solid_alone.png'))
    here, names = mk.HERE, mk.NAMES
    try:
        mk.HERE, mk.NAMES = SCRATCH, ('a', 'b')
        left = mk.cut_take('solid_alone.png', 'side', True, cut, dark)
    finally:
        mk.HERE, mk.NAMES = here, names
    for p in left['pieces']:
        p['run'], p['foot'] = os.path.join(SCRATCH, p['run']), os.path.join(SCRATCH, p['foot'])
    return left, haze


def main():
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0
    make = json.load(open(os.path.join(HERE, 'make.json')))
    for p in make['pieces']:
        for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    take_b = open(os.path.join(HERE, TAKE), 'rb').read()
    left, haze = placed(make['px_to_one_L'], make['the_dark'])
    make = {**make, 'left': left}
    stills, read, start, over = p3.measure(make, STILLS)
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    take = Image.open(os.path.join(HERE, TAKE))
    feet = [p['foot_depth_L'] for p in left['pieces']]
    numbers = {'made': 'python3 assets-src/walls-la2/proof_side.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL,
               'take': {'file': f'assets-src/walls-la2/{TAKE}', 'sha256': p1.sh256(take_b), 'px': list(take.size), 'mode': take.mode, 'bytes': len(take_b)},
               'prompt': {'file': f'assets-src/walls-la2/{PROMPT}', 'sha256': p1.sh256(open(os.path.join(HERE, PROMPT), 'rb').read())},
               'the_takes_haze_left_out_of_the_mock': haze,
               'the_strips_as_placed_in_scratch_not_cut_into_the_repo': {k: v for k, v in left.items() if k != 'pieces'} | {'pieces': [{k: v for k, v in p.items() if k not in ('run', 'foot', 'sha256')} for p in left['pieces']]},
               'the_datas_start_of_the_view': start, 'camera_wall_overscan_L': over, 'read_on_the_stills': read,
               'picks': {'STILLS': [list(s) for s in STILLS], 'PHONE_ROWS': PHONE_ROWS, 'PHONE_UP_L': PHONE_UP_L, 'and_the_third_sheets': 'proof_third.py: BODIES_AT, NEAR_PX, SHUT_L, OTHER_BED, SMALL_W'}, 'pages': []}
    rw, rp = read['wide'], read['phoneUpright']
    sw, lxw, lyw, ow, pw, kw, dw = stills['wide']; sp, lxp, lyp, op, pp, kp, dp = stills['phoneUpright']
    fmt = lambda r: (f"the left line's column {r['the_left_lines_column_read']} read on the still with the dark alone (asked {r['the_left_lines_column_asked']}); with the strips laid the first column that shows any ground is {r['the_first_column_that_shows_ground_with_the_runs_laid']}; "
                     + (f"the upper line's row {r['the_upper_lines_row_read']} read (asked {r['the_upper_lines_row_asked']}), first ground row {r['the_first_row_that_shows_ground_with_the_runs_laid']}; " if r['the_upper_lines_row_asked'] else '')
                     + f"the side's outer column {r['the_leftmost_column_that_differs_from_the_dark_alone']} read (asked {r['the_left_runs_outer_column_asked']}); its foot's rightmost column {r['the_left_foots_rightmost_column_read']}, {r['the_left_foots_reach_read_L']} L inside the line; "
                     f"the ground {r['the_grounds_share_of_the_window_read_on_the_still']} of the window (the test: {r['the_grounds_share_by_the_test']})")
    on_bg = Image.new('RGB', take.size, (118, 122, 112)); on_bg.paste(take, (0, 0), take)
    small = lambda im: im.resize((p3.SMALL_W, round(p3.SMALL_W * im.height / im.width)), Image.LANCZOS)
    y0 = int(kp[1] - PHONE_UP_L * pp); phone = lambda im: im.crop((0, y0, im.width, y0 + PHONE_ROWS))
    legend = [('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST, WORST FIRST', fault),
              ('WHAT THIS IS', f"ONE TAKE OF THE LEFT SIDE of land 2's rim IN THE GAME'S OWN VIEW (the lead's ruling of 4:25 AM MT: each tree upright, its foot on the line, the trees one behind the other up the screen, the crowns reaching out into the dark; the upper run stays as it is), shown BESIDE THE UPPER RUN AT THE CORNER, BEFORE ANYTHING IS CUT: "
               f"laid BY SCRIPT AS A MOCK in the wide window in the upper left corner of a walled map and in the upright phone at the left wall, the knight at the line, the view at the data's start {start}. NOTHING OF THIS TAKE IS CUT INTO THE REPO: its two strips are read and laid from a scratch folder as a cut would lay them. THE CORNER IS NO PIECE: the upper run is laid through and the side begins under it."),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE TAKE, generated, model {MODEL} named in the call: this sheet 1 made, 1 kept as a working picture, 0 approved (the rim so far 4 made, 4 kept as working; land 2 in all 15 made, 15 kept as working, 0 approved): assets-src/walls-la2/{TAKE}, the tool's file, bytes untouched "
               f"({take.width}x{take.height}, {take.mode}; sha256 {numbers['take']['sha256'][:12]}...; 9:16 asked, the tool gave one to three; transparent); the prompt whole in assets-src/walls-la2/{PROMPT}; passed in: a cut of the upper run's take; the approved picture, key LA2. "
               f"THE TAKE'S PALE HAZE: right of each strip the tool laid a pale haze of soft px the words did not ask for ({haze['share_of_the_picture']} of the picture, about colour {haze['median_colour']} at alpha {haze['median_alpha']} of 255); THE MOCK LAYS THE TAKE'S SOLID PX ALONE; the take whole, haze and all, is the picture at the lower right. "
               f"BY SCRIPT, IN SCRATCH (make.py's own function): each strip placed at THE LINE (its last column solid from end to end): {left['the_run']['depth_L']} L of it past the line, its outer {make['picks']['TOP_SHARE']} taken into the upper run's dark; {min(feet)} and {max(feet)} L of it inside the line, laid on the ground under the bodies; a strip is {left['the_run']['length_L']} L long. "
               f"THE UPPER RUN is the second sheet's (take 2, the same model, cut by make.py). BY THIS SCRIPT, A MOCK: the ground (the fourth sheet of the ground's), the feet, the dark, the runs, the three bodies over all; in the wide still a join of the two strips {dw} L under the knight, in the phone's {dp} L. NOT the game: nothing is packed and nothing is in src/."),
              ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, the landing of round T50; the bodies are as that main holds them)."),
              ('MEASURED BY THIS SCRIPT ON THE DRAWN STILLS (asserted before the page is written)', f"The still with the rim is not the still without it, nor the still with the dark alone, px for px, in both. THE WIDE WINDOW, THE UPPER LEFT CORNER ({rw['px_to_one_L']} px to one L): {fmt(rw)}. THE UPRIGHT PHONE, THE LEFT WALL ({rp['px_to_one_L']} px to one L): {fmt(rp)}. "
               "NOT MEASURED: how the corner's join and the strips' join read (seen, not measured); the right rim and the lower rim (none is made); the top strip of the interface is not drawn."),
              ('THE MARGINS', "Over each large still one tick: THE LEFT LINE (the rules' line of the left wall: no body passes it). At the left of each large still: the join of the two strips; of the wide still also THE UPPER LINE.")]
    under_t = f"WORKING pictures, not approved. Model {MODEL}; takes of this sheet 1 made, 1 kept as a working picture. Nothing of it is cut. Tree {here}."
    big = p1.margins(sw['run'], [lxw], [lyw, round(kw[1] + dw * pw)])
    ph = p1.margins(phone(sp['run']), [lxp], [round(kp[1] + dp * pp) - y0])
    for old in os.listdir(OUT):
        if 'rim of trees and roots, fourth sheet' in old and old.endswith('.jpg'): os.remove(os.path.join(OUT, old))
    p35.page(f"{T}: one take of the left side in the game's own view (the trees upright, one behind the other), laid by script as a mock beside the upper run at the corner, before anything is cut, the view at the data's start, the bodies as on main {MAIN[:8]}", under_t, legend,
             [(f"THE WIDE WINDOW IN THE UPPER LEFT CORNER, 100 percent ({sw['run'].width}x{sw['run'].height}), the view at the data's start", [[(f"A MOCK BY SCRIPT: the knight in the corner; the ground {rw['the_grounds_share_of_the_window_read_on_the_still']} of the window. The corner is no piece: the upper run is laid through, the side begins under it.", big, [])]]),
              (f"THE UPRIGHT PHONE AT THE LEFT WALL, {PHONE_ROWS} of its rows at 100 percent; small: the wide still without the rim and with the dark alone; the take whole at half its size", [[
                  (f"A MOCK BY SCRIPT: the knight at the left wall's line; the ground {rp['the_grounds_share_of_the_window_read_on_the_still']} of the window.", ph, []),
                  ("WITHOUT THE RIM, small.", small(sw['none']), []),
                  ("THE DARK ALONE, small.", small(sw['dark']), []),
                  (f"THE TAKE WHOLE on grey, at half its size (its own {take.width}x{take.height}), its pale haze as the tool gave it. The tool's file is untouched.", on_bg.resize((take.width // 2, take.height // 2), Image.LANCZOS), [])]])],
             f"{T}, one take of the left side in the game's own view laid by script as a mock, the bodies as on main {MAIN[:8]}", numbers)
    json.dump(numbers, open(os.path.join(OUT, 'fourth-sheet.json'), 'w'), indent=1)
    shutil.rmtree(SCRATCH, ignore_errors=True)
    print(json.dumps({'haze': haze, 'placed': numbers['the_strips_as_placed_in_scratch_not_cut_into_the_repo'], **{w: {k: v for k, v in r.items() if k != 'the_tests_row'} for w, r in read.items()}}, indent=1))


if __name__ == '__main__':
    main()
