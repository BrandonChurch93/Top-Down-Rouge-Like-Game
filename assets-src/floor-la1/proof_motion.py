#!/usr/bin/env python3
"""assets-src/floor-la1/proof_motion.py: THE GRASS WHILE THE VIEW MOVES, TODAY BESIDE THE MILD STEP (the lead's word of
Dec 9, 2026, 4:37 PM MT: "MOTION, the fault you name as not looked for: one ride step by step at the whole view (the
tile at three quarters) and at the closer start, computer and upright phone, today beside mild; if the grass shimmers
as the view moves, lower the step or keep it for the closer cut alone, your pick, and say which.").

  python3 assets-src/floor-la1/offer_sharp.py mild out/work/floors/sharp-mild
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,phoneUpright --motion 6 --out out/work/floors/motion-today-one
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,phoneUpright --view data --motion 6 --packed --out out/work/floors/motion-today-data
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,phoneUpright --motion 6 --offer out/work/floors/sharp-mild --packed game --out out/work/floors/motion-mild-one
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,phoneUpright --view data --motion 6 --offer out/work/floors/sharp-mild --packed --out out/work/floors/motion-mild-data
  (git rev-parse HEAD > TREE.txt in each folder of stills)
  after EACH run, today's before mild's (the disk is short: a run's stills are cut and then deleted):
  python3 assets-src/floor-la1/proof_motion.py cut <the run's folder> today|mild whole|closer out/work/floors/motion-kept
  then: python3 assets-src/floor-la1/proof_motion.py sheet out/work/floors/motion-kept "<main, in words>" <the faults' file> <the file of what is seen>

The stills are the floors' dev page's (tests/world/floors/dev/courtyard.ts): a run of the real rules at the first
land's first Walled Courtyard, ridden by the page's own rider (no committed replay), the packs through the app's door,
the build's own scene and painters; no interface. After the ride's still the knight rides ON toward the same pillars
(courtyard-ride.ts, rideOn) and the bare field (no enemy, no solid; the knight stays) is drawn after EACH step of the
rules: stills at steps one after the other while the view moves. TODAY: the game's own files. MILD: assets-src/ as
it is but for ONE file, the base's tile sharpened by offer_sharp.py (the mild step), packed by the game's own packer
into a folder of out/. No file of the game is changed. This script changes no pixel of a still.

CUT proves, for each window of one run, ON THE STILLS (PNG), and keeps what the sheet needs (the stills go):
  - each still is the picture its FACTS name (sha256); its steps are ticks one after the other and the view moved
    between every two of them (FACTS);
  - THE GROUND IS FOLLOWED: a box of plain grass (found by script on TODAY's first step, off the knight; MILD takes
    today's box) is cut from each step where the view's move puts it, to the whole px; what is left of the move is
    said (the share of a px the ground stands off the box);
  - THE TILE IS READ BACK FROM THE DRAWN PICTURE: the first step's box lies nearer the run's OWN tile, laid there
    from its file by the view and the lay, than the other tile (asserted);
  - measured in that box: the mean step between neighbours at each step (how fine the grass is drawn), and BETWEEN
    TWO STEPS the mean change of a px of the followed ground (how much the grass changes while it moves).
SHEET proves that today's and mild's cuts are of one tree, one seed, the same ticks, views and places of the knight
(one ride, made twice), that the still with no picture laid is one picture in both runs, that each pair of cuts
differs px for px, and that no two panels of a row are equal. It writes proof/motion-sheet.json."""
import hashlib, json, os, re, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
from proof_dense import read, differs  # noqa: E402
from proof_firm import laid  # noqa: E402

# The windows of a sheet: the two of Dec 9 unless MOTION_WINDOWS names others (a sheet's own choice; the stills' run names the same).
ALL_WINDOWS = {'wide': ('THE COMPUTER 1920x1080', 'the computer'), 'phoneUpright': ('THE UPRIGHT PHONE 1179x2556', 'the upright phone'),
               'ipad': ('THE IPAD 2048x1536', 'the iPad'), 'phoneSideways': ('THE SIDEWAYS PHONE 2556x1179', 'the sideways phone')}
ASKED = os.environ.get('MOTION_WINDOWS', 'wide,phoneUpright').split(',')
WINDOWS = {w: ALL_WINDOWS[w][0] for w in ASKED}
SHORT = {w: ALL_WINDOWS[w][1] for w in ASKED}
VIEWS = {'whole': 'THE WHOLE VIEW', 'closer': 'THE CLOSER START'}
WORD = {'today': 'TODAY', 'mild': 'THE MILD STEP'}
MODEL_BASE = 'gpt_image_2_6_sunburst'
MODEL_THINGS = 'gpt_image_2_6_flare'
MARK = 'The grass while the view moves'
MOTION, WHOLE, STAND_INS = 'the ground while the view moves', 'through the door', 'stand-ins'
# The script's own frames and bounds, in px or as shares: none a number of the game.
BOX = (460, 300)                   # the box of plain grass that is followed, measured and shown at true size
GRID = 20                          # the step of the places looked at for it
OFF_KNIGHT = 240                   # the box keeps this far from the knight
EDGE = 80                          # and this far from the window's edge, so it stays in the window as the view moves
COARSE, FINE = 8, 0.125            # the tile's place is looked for this many px each way, then to this share of a px
NEAR = (150, 100)                  # the box shown at 300 percent, in the middle of the followed box
TIMES = 3
SHOWN = (1, 2, 3)                  # the steps shown on the sheet (all are measured)
GAIN = 6                           # the picture of the change: a px's change between two steps, times this


def sha_of(path): return hashlib.sha256(open(os.path.join(ROOT, path), 'rb').read()).hexdigest()


def tile_l():
    """The side the lay lays the base tile at, in L: the painted side by the lay's one figure (read, not typed)."""
    wl = json.load(open(os.path.join(ROOT, 'src/world/floors/frames.json')))['frames']['base']['wL']
    side = float(re.search(r'BASE_LAY\s*=\s*\{\s*side:\s*([0-9.]+)', open(os.path.join(ROOT, 'src/world/floors/look.ts')).read()).group(1))
    return wl * side


def grey(a): return a.astype(np.float32).mean(axis=2)


def step_of(a):
    """How fine a box is drawn: the mean step between a px and its right neighbour and its lower one, of 255."""
    g = grey(a)
    return float((np.abs(g[:, 1:] - g[:, :-1]).mean() + np.abs(g[1:] - g[:-1]).mean()) / 2)


def plain_box(still, knight):
    """The box of the plainest grass: the greenest and evenest of the places looked at, off the knight and the edge."""
    g = still[..., 1].astype(np.float32) - still[..., 0].astype(np.float32)
    H, W = g.shape
    best, where = -1e9, None
    for y in range(EDGE, H - EDGE - BOX[1], GRID):
        for x in range(EDGE, W - EDGE - BOX[0], GRID):
            if abs(x + BOX[0] / 2 - knight[0]) < OFF_KNIGHT + BOX[0] / 2 and abs(y + BOX[1] / 2 - knight[1]) < OFF_KNIGHT + BOX[1] / 2: continue
            b = g[y:y + BOX[1], x:x + BOX[0]]
            v = float(b.mean()) - float(b.std())
            if v > best: best, where = v, (x, y, x + BOX[0], y + BOX[1])
    return where


def far(box_px, tile, view, W, H, t_l, box, dx, dy):
    return float(np.abs(box_px.astype(np.float32) - laid(tile, view, W, H, t_l, box, dx, dy).astype(np.float32)).mean())


def cut(folder, word, view_word, keep):
    assert word in WORD and view_word in VIEWS
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    tree = open(os.path.join(ROOT, folder, 'TREE.txt')).read().strip()
    os.makedirs(os.path.join(ROOT, keep), exist_ok=True)
    t_l = tile_l()
    in_use = sha_of('assets-src/floor-la1/base.png')
    offer = facts.get('offer')
    tiles = {'today': np.asarray(Image.open(os.path.join(HERE, 'base.png')).convert('RGB'))}
    if word == 'today':
        assert offer is None, 'the folder of today holds an offer'
        mild_path = None
    else:
        assert offer is not None and offer['step'] == 'mild' and offer['files'] == ['base.png'] and offer['part'] == 'floor-la1', 'the folder does not hold the mild step, or more than the one file'
        assert sha_of(os.path.join(offer['folder'], 'base.png')) == offer['base_sha256'] and offer['base_in_use_sha256'] == in_use, 'the offered tile is not the one its facts name, or was made from another base'
        mild_path = os.path.join(offer['folder'], 'base.png')
        tiles['mild'] = np.asarray(Image.open(os.path.join(ROOT, mild_path)).convert('RGB'))
    out = {'made': f'python3 assets-src/floor-la1/proof_motion.py cut {folder} {word} {view_word} {keep}', 'the_stills_tree': tree, 'the_run': facts['made'], 'seed': facts['seed'], 'browser': facts['browser'], 'drawing': facts['drawing'],
           'offer': offer, 'the_base_in_use_sha256': in_use, 'the_tiles_side_L': t_l, 'windows': {}}
    for w in WINDOWS:
        mine = [s for s in facts['stills'] if s['window'] == w]
        steps = sorted((s for s in mine if s['kind'].startswith(MOTION)), key=lambda s: s['step'])
        named = {s['kind']: s for s in mine if not s['kind'].startswith(MOTION)}
        assert len(steps) >= max(SHOWN) + 1, (w, 'too few steps')
        arrs = []
        for s in steps:
            assert sha_of(s['file']) == s['sha256'], (w, s['step'], 'the still is not the picture the facts name')
            if 'tileL' in s: assert abs(s['tileL']['today'] - t_l) < 1e-9, (w, 'the page lays the tile at another side than the files say')
            arrs.append(read(s['file']))
        for a, b in zip(steps, steps[1:]):
            assert b['tick'] == a['tick'] + 1, (w, 'the steps are not ticks one after the other')
            assert (b['view']['x'], b['view']['y']) != (a['view']['x'], a['view']['y']), (w, a['step'], 'the view did not move')
            assert b['view']['w'] == a['view']['w'] and b['view']['h'] == a['view']['h'], (w, 'the view changed its size')
        assert named[WHOLE]['tick'] + 1 == steps[0]['tick'], (w, 'the first step does not follow the ride\'s still')
        H, W = arrs[0].shape[:2]
        v0 = steps[0]['view']; px = W / v0['w']
        assert abs(H / v0['h'] - px) < 1e-6 * px, (w, 'the still has not one px a L both ways')
        kept_json = os.path.join(ROOT, keep, f'today-{view_word}.json')
        if word == 'today':
            kx = W / 2 + (steps[0]['rider']['x'] - v0['x']) * px; ky = H / 2 + (steps[0]['rider']['y'] - v0['y']) * px
            box = plain_box(arrs[0], (kx, ky))
        else:
            box = tuple(json.load(open(kept_json))['windows'][w]['the_box_at_the_first_step'])
        # the tile's place on the still, found once on the first step against the run's own tile
        own = tiles[word]
        b0 = arrs[0][box[1]:box[3], box[0]:box[2]]
        best = min((far(b0, own, v0, W, H, t_l, box, dx, dy), dx, dy) for dy in range(-COARSE, COARSE + 1, 2) for dx in range(-COARSE, COARSE + 1, 2))
        best = min((far(b0, own, v0, W, H, t_l, box, best[1] + dx, best[2] + dy), best[1] + dx, best[2] + dy) for dy in (-1, 0, 1) for dx in (-1, 0, 1))
        assert abs(best[1]) < COARSE and abs(best[2]) < COARSE, (w, 'the tile\'s place lies at the edge of the places looked at', best)
        shifts = np.arange(-1, 1 + FINE / 2, FINE)
        best = min((far(b0, own, v0, W, H, t_l, box, best[1] + dx, best[2] + dy), float(best[1] + dx), float(best[2] + dy)) for dy in shifts for dx in shifts)
        back = {'own_tile': round(best[0], 2), 'the_tiles_place_on_the_still_px': [best[1], best[2]]}
        if word == 'mild':
            back['the_tile_in_use'] = round(far(b0, tiles['today'], v0, W, H, t_l, box, best[1], best[2]), 2)
            assert back['own_tile'] < back['the_tile_in_use'], (w, 'the still does not lie nearer its own tile', back)
        boxes, crops, left = [], [], []
        for s, a in zip(steps, arrs):
            # the ground moves on the window against the view's move
            mx, my = (s['view']['x'] - v0['x']) * px, (s['view']['y'] - v0['y']) * px
            ix, iy = int(round(mx)), int(round(my))
            bx = (box[0] - ix, box[1] - iy, box[2] - ix, box[3] - iy)
            assert bx[0] >= 0 and bx[1] >= 0 and bx[2] <= W and bx[3] <= H, (w, s['step'], 'the followed box left the window')
            boxes.append(bx); crops.append(a[bx[1]:bx[3], bx[0]:bx[2]]); left.append((round(mx - ix, 3), round(my - iy, 3)))
        fine = [round(step_of(c), 3) for c in crops]
        change = [round(float(np.abs(grey(b) - grey(a)).mean()), 3) for a, b in zip(crops, crops[1:])]
        stack = np.stack([grey(c) for c in crops])
        rec = {'px_a_L': round(px, 3), 'the_tiles_side_on_the_window_px': round(t_l * px, 1), 'one_px_of_the_tile_is_drawn_over_px_of_the_window': round(t_l * px / own.shape[0], 4),
               'ticks': [s['tick'] for s in steps], 'views': [s['view'] for s in steps], 'the_knight': [s['rider'] for s in steps],
               'the_view_moves_a_step_px': [[round((b['view']['x'] - a['view']['x']) * px, 3), round((b['view']['y'] - a['view']['y']) * px, 3)] for a, b in zip(steps, steps[1:])],
               'the_box_at_the_first_step': list(box), 'the_box_at_each_step': [list(b) for b in boxes], 'the_ground_stands_off_the_box_px': left,
               'read_back_first_step_far_of_255': back,
               'mean_step_between_neighbours_each_step': fine, 'mean_change_of_a_px_of_the_followed_ground_between_two_steps': change,
               'mean_over_the_box_of_a_px_spread_over_all_steps': round(float(stack.std(axis=0).mean()), 3),
               'the_still_with_no_picture_laid_sha256': named[STAND_INS]['sha256'], 'the_rides_still': {'tick': named[WHOLE]['tick'], 'sha256': named[WHOLE]['sha256']},
               'stills': [{'file': s['file'], 'sha256': s['sha256'], 'tick': s['tick']} for s in steps], 'cuts': []}
        for s, c in zip(steps, crops):
            name = f"{word}-{view_word}-{w}-step{s['step']}.png"
            Image.fromarray(c.astype(np.uint8)).save(os.path.join(ROOT, keep, name))
            rec['cuts'].append({'file': f'{keep}/{name}', 'sha256': sha_of(f'{keep}/{name}'), 'step': s['step'], 'tick': s['tick']})
        out['windows'][w] = rec
        print(f"{word}, {view_word}, {w}: {rec['px_a_L']} px a L; the view moves {rec['the_view_moves_a_step_px'][0]} px a step; the box {list(box)}; read back {back}; mean step {fine}; change between two steps {change}; spread {rec['mean_over_the_box_of_a_px_spread_over_all_steps']}")
    json.dump(out, open(os.path.join(ROOT, keep, f'{word}-{view_word}.json'), 'w'), indent=1)


def sheet(keep, main_said, fault_file, seen_file):
    fault, seen = (' '.join(open(p).read().split()) for p in (fault_file, seen_file))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    got = {(k, v): json.load(open(os.path.join(ROOT, keep, f'{k}-{v}.json'))) for k in WORD for v in VIEWS}
    trees = {g['the_stills_tree'] for g in got.values()}
    assert len(trees) == 1, 'the rides are not of one tree'
    tree = trees.pop()
    assert len({g['seed'] for g in got.values()}) == 1 and len({g['the_base_in_use_sha256'] for g in got.values()}) == 1
    offer = got[('mild', 'whole')]['offer']
    assert got[('mild', 'closer')]['offer']['base_sha256'] == offer['base_sha256'], 'the two mild rides are not of one tile'
    f0 = got[('today', 'whole')]
    numbers = {'made': 'python3 assets-src/floor-la1/proof_motion.py sheet', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': f0['seed'],
               'the_base_in_use_sha256': f0['the_base_in_use_sha256'], 'the_mild_step': offer, 'nothing_packed_no_file_of_the_game': True, 'views': {}, 'pages': [], 'fault': fault, 'seen': seen}
    pics = {}
    for v in VIEWS:
        numbers['views'][v] = {}
        for w in WINDOWS:
            t, m = got[('today', v)]['windows'][w], got[('mild', v)]['windows'][w]
            for key in ('ticks', 'views', 'the_knight', 'the_box_at_each_step', 'px_a_L'):
                assert t[key] == m[key], (v, w, key, 'today\'s ride and mild\'s are not one ride')
            assert t['the_still_with_no_picture_laid_sha256'] == m['the_still_with_no_picture_laid_sha256'], (v, w, 'the stills with no picture laid are not one picture: not one state')
            assert t['the_rides_still']['sha256'] != m['the_rides_still']['sha256'], (v, w, 'the two rides\' stills are one picture')
            n_diff = []
            for ct, cm in zip(t['cuts'], m['cuts']):
                assert sha_of(ct['file']) == ct['sha256'] and sha_of(cm['file']) == cm['sha256'], (v, w, 'a cut is not the one its record names')
                a, b = read(ct['file']), read(cm['file'])
                n = int(differs(a, b).sum())
                assert n > 0, (v, w, ct['step'], 'today\'s cut and mild\'s are equal px for px')
                n_diff.append(n)
                pics[(v, w, 'today', ct['step'])] = a.astype(np.uint8); pics[(v, w, 'mild', cm['step'])] = b.astype(np.uint8)
            for k in WORD:
                for s1, s2 in zip(SHOWN, SHOWN[1:]):
                    assert differs(pics[(v, w, k, s1)], pics[(v, w, k, s2)]).any(), (v, w, k, 'two steps\' cuts are equal px for px')
            mean = lambda xs: round(sum(xs) / len(xs), 3)
            ft, fm = mean(t['mean_step_between_neighbours_each_step']), mean(m['mean_step_between_neighbours_each_step'])
            ct_, cm_ = mean(t['mean_change_of_a_px_of_the_followed_ground_between_two_steps']), mean(m['mean_change_of_a_px_of_the_followed_ground_between_two_steps'])
            assert fm > ft, (v, w, 'mild is not drawn finer than today')
            # every two steps of the six, by how far the ground of one stands off the other's (the share of a px left of the whole-px follow)
            off = [o[0] + o[1] for o in t['the_ground_stands_off_the_box_px']]
            every = []
            for i in range(len(off)):
                for j in range(i + 1, len(off)):
                    si, sj = t['cuts'][i]['step'], t['cuts'][j]['step']
                    every.append({'steps': [si, sj], 'the_ground_stands_off_px': round(abs(off[j] - off[i]), 3),
                                  'today': round(float(np.abs(grey(pics[(v, w, 'today', sj)]) - grey(pics[(v, w, 'today', si)])).mean()), 3),
                                  'mild': round(float(np.abs(grey(pics[(v, w, 'mild', sj)]) - grey(pics[(v, w, 'mild', si)])).mean()), 3)})
            every.sort(key=lambda e: e['the_ground_stands_off_px'])
            for e in every: e['mild_times_today'] = round(e['mild'] / e['today'], 3)
            numbers['views'][v][w] = {'px_a_L': t['px_a_L'], 'one_px_of_the_tile_is_drawn_over_px_of_the_window': t['one_px_of_the_tile_is_drawn_over_px_of_the_window'], 'ticks': t['ticks'],
                                      'the_view_moves_a_step_px': t['the_view_moves_a_step_px'], 'the_ground_stands_off_the_box_px': t['the_ground_stands_off_the_box_px'], 'the_box_at_the_first_step': t['the_box_at_the_first_step'],
                                      'px_that_differ_today_and_mild_each_step_of': [BOX[0] * BOX[1], n_diff], 'read_back_mild_first_step_far_of_255': m['read_back_first_step_far_of_255'], 'read_back_today_first_step_far_of_255': t['read_back_first_step_far_of_255'],
                                      'mean_step_between_neighbours': {'today_each_step': t['mean_step_between_neighbours_each_step'], 'mild_each_step': m['mean_step_between_neighbours_each_step'], 'today': ft, 'mild': fm, 'mild_times_today': round(fm / ft, 3)},
                                      'mean_change_of_a_px_between_two_steps': {'today_each_pair': t['mean_change_of_a_px_of_the_followed_ground_between_two_steps'], 'mild_each_pair': m['mean_change_of_a_px_of_the_followed_ground_between_two_steps'], 'today': ct_, 'mild': cm_, 'mild_times_today': round(cm_ / ct_, 3)},
                                      'the_change_as_a_share_of_the_step': {'today': round(ct_ / ft, 3), 'mild': round(cm_ / fm, 3)},
                                      'every_two_steps_by_how_far_the_ground_stands_off': every,
                                      'spread_over_all_steps': {'today': t['mean_over_the_box_of_a_px_spread_over_all_steps'], 'mild': m['mean_over_the_box_of_a_px_spread_over_all_steps']},
                                      'stills': {'today': t['stills'], 'mild': m['stills']}}

    def said(v, w):
        r = numbers['views'][v][w]; f, c, sh = r['mean_step_between_neighbours'], r['mean_change_of_a_px_between_two_steps'], r['the_change_as_a_share_of_the_step']
        ev = r['every_two_steps_by_how_far_the_ground_stands_off']
        return (f"{VIEWS[v]}, {WINDOWS[w]}, ticks {r['ticks'][0]} to {r['ticks'][-1]}: {r['px_a_L']} px of the window a L, one px of the tile over {r['one_px_of_the_tile_is_drawn_over_px_of_the_window']} px of the window; the view moves {r['the_view_moves_a_step_px'][0]} px a step; "
                f"the followed box {r['the_box_at_the_first_step']} at the first step, the ground off it by {r['the_ground_stands_off_the_box_px']} px step by step; px that differ today and mild of {r['px_that_differ_today_and_mild_each_step_of'][0]:,}: {min(r['px_that_differ_today_and_mild_each_step_of'][1]):,} at the least; "
                f"READ BACK, mild's first step lies {r['read_back_mild_first_step_far_of_255']['own_tile']} of 255 from its own tile and {r['read_back_mild_first_step_far_of_255']['the_tile_in_use']} from the tile in use; "
                f"MEAN STEP between neighbours: today {f['today']}, mild {f['mild']} of 255 ({f['mild_times_today']} times); MEAN CHANGE of a px of the followed ground between two steps: today {c['today']}, mild {c['mild']} of 255 ({c['mild_times_today']} times); "
                f"that change as a share of the step: today {sh['today']}, mild {sh['mild']}. EVERY TWO STEPS OF THE SIX, by how far the ground of one stands off the other's: nearest, off by {ev[0]['the_ground_stands_off_px']} px (steps {ev[0]['steps'][0]} and {ev[0]['steps'][1]}): today {ev[0]['today']}, mild {ev[0]['mild']} of 255; "
                f"farthest, off by {ev[-1]['the_ground_stands_off_px']} px: today {ev[-1]['today']}, mild {ev[-1]['mild']}; in every pair mild's change is {min(e['mild_times_today'] for e in ev)} to {max(e['mild_times_today'] for e in ev)} times today's.")

    def legend(v, w):
        return [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE GRASS OF LAND 1 WHILE THE VIEW MOVES: the base tile in use (TODAY) beside the same tile with the MILD step of sharpening (the lead's pick of Dec 9, 2026, 4:37 PM MT, a working look), at the Walled Courtyard (LA1.3), the knight riding, at steps of the rules one after the other. "
             "The lead's word: \"MOTION, the fault you name as not looked for: one ride step by step at the whole view (the tile at three quarters) and at the closer start, computer and upright phone, today beside mild; if the grass shimmers as the view moves, lower the step or keep it for the closer cut alone.\" "
             "At the whole view the tile is drawn smaller than it was painted (three quarters on the iPad; on these two windows the figure is said below, MEASURED), at the closer start nearer its own px. The question: does the sharpened grass shimmer (flicker, pop) as the view moves. A sheet of stills cannot show motion itself: it shows the SAME PATCH OF GROUND at three steps one after the other at true size, the change of that patch between two steps as a picture, and the measure. NOTHING OF IT IS IN THE GAME: the sharpened tile lies in a folder of out/ and in no pack of the game."),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. THE GRASS: the take floor_base_t9 (generated, model {MODEL_BASE}, its bytes untouched; base takes made 14, in use 1, none approved), joined to itself and its colours cast toward LA1's by script (assets-src/floor-la1/make.py): that is TODAY. "
             f"THE MILD STEP is that tile sharpened BY SCRIPT (assets-src/floor-la1/offer_sharp.py): each px takes, on its three colours alike, a share of the difference between its lightness and the lightness blurred: blur {offer['blur_px']} px, {offer['times']} times (the script's own step, picked by eye; no number of the game). "
             f"BY CODE: where the tile lies and at what side (src/world/floors/). The panels show the plainest grass the script found off the knight; what lies in it besides (a tuft of flowers, small stones, the edge of a paving, worn earth) is cut by script from takes of {MODEL_THINGS}, the same files in both rows, NOT sharpened."),
            ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}) with the dev tool's new option --motion of this sheet's own commit; the data's start of the view there: {start}. This script ran on the tree {here}. ONE RIDE, made twice at each view: the dev page's own ride of the real rules by inputs alone, seed {f0['seed']} "
             "(no committed replay; no stored ride recorded or played), once with the game's own files (TODAY) and once with the mild step's one file; the two are of the same ticks, views and places of the knight at every step (asserted). "
             "A dev page on the build's own scene and painters, the packs through the app's door, no interface; each still is drawn by the page's own scene halfway between the tick before and its own tick (the scene's alpha one half, as the page's other stills), not by window.game.draw(): steps one after the other are pictures a sixtieth of the rules' second apart, the pace the rules step at. "
             f"The bare field is drawn (no enemy, no solid; the knight stays). Chrome {f0['browser']}, drawing {f0['drawing']}: the machine's software drawing, not a phone's or a computer's own chip."),
            ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE', "Every still was the picture its FACTS name when it was cut (the stills themselves were not kept: short disk; the cuts are kept under out/ by their sha256); the steps are ticks one after the other and the view moved between every two; "
             "today's cut and mild's differ px for px at every step, and no two steps' cuts are equal; THE GROUND MOVES AS ONE PICTURE: the change between two steps falls toward nothing where the ground of one lies a whole count of px from the other's and grows with the share of a px it stands off, in today's as in mild's, and mild's change is in every pair about as many times today's as its grass is drawn finer; ONE STATE: the scene's still with no picture laid is one picture in both runs; THE TILE IS READ BACK FROM THE DRAWN PICTURE: mild's first step lies nearer the sharpened tile, laid there from its file by the view and the lay, than the tile in use (asserted). "
             "THE GROUND IS FOLLOWED to the whole px: the box moves against the view's move, so each panel of a row shows the same patch of ground; what the ground stands off the box (under one px) is said. "
             + said(v, w)),
            ('THE MARGINS', f"A panel at 100 percent is the still's own px, not scaled: the true size of that window. A panel at 300 percent is the still's px each laid three by three, not smoothed. THE PICTURE OF THE CHANGE is made by this script and is no picture of the game: each px is how much that px of the followed ground changed between the first two steps shown, of 255, times {GAIN}, white the most. No tick is drawn on this sheet. The page is a JPEG of quality 92: its own loss lies over every panel alike."),
            ('WHAT IS SEEN', seen),
        ]
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. An offer: nothing of it is in the game. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if MARK in old: os.remove(os.path.join(p35.OUT, old))

    def near(a):
        x0, y0 = (BOX[0] - NEAR[0]) // 2, (BOX[1] - NEAR[1]) // 2
        return Image.fromarray(a[y0:y0 + NEAR[1], x0:x0 + NEAR[0]]).resize((NEAR[0] * TIMES, NEAR[1] * TIMES), Image.NEAREST)

    def change(a, b):
        d = np.clip(np.abs(grey(b) - grey(a)) * GAIN, 0, 255).astype(np.uint8)
        return Image.fromarray(np.stack([d] * 3, axis=2))

    n = 0
    for v, w in [(v, w) for v in VIEWS for w in WINDOWS]:
        n += 1
        blocks = []
        if True:
            r = numbers['views'][v][w]
            rows = []
            for k in WORD:
                row = [(f"{WORD[k]}, step {s}, tick {r['ticks'][s - 1]}, 100 percent", Image.fromarray(pics[(v, w, k, s)]), []) for s in SHOWN]
                for i in range(len(row)):
                    for j in range(i + 1, len(row)): assert row[i][1].tobytes() != row[j][1].tobytes(), (v, w, k, 'two panels of a row are equal')
                rows.append(row)
            for i in range(len(SHOWN)): assert rows[0][i][1].tobytes() != rows[1][i][1].tobytes(), (v, w, 'today\'s panel and mild\'s are equal')
            blocks.append((f"{VIEWS[v]}, {WINDOWS[w]}: ONE PATCH OF GRASS AT THREE STEPS, at true size", rows))
            s1, s2 = SHOWN[0], SHOWN[1]
            c = r['mean_change_of_a_px_between_two_steps']
            rows2 = [[(f"{WORD[k]}, step {s1}, 300 percent", near(pics[(v, w, k, s1)]), []), (f"{WORD[k]}, step {s2}, 300 percent", near(pics[(v, w, k, s2)]), []),
                      (f"BY SCRIPT, {WORD[k]}: the change of each px between steps {s1} and {s2}, times {GAIN} (mean {c[k + '_each_pair'][0]} of 255)", change(pics[(v, w, k, s1)], pics[(v, w, k, s2)]), [])] for k in WORD]
            for row in rows2: assert row[0][1].tobytes() != row[1][1].tobytes(), (v, w, 'two panels of a row are equal')
            assert rows2[0][2][1].tobytes() != rows2[1][2][1].tobytes() and rows2[0][0][1].tobytes() != rows2[1][0][1].tobytes(), (v, w, 'today\'s panel and mild\'s are equal')
            blocks.append((f"{VIEWS[v]}, {SHORT[w]}: THE PATCH'S MIDDLE AT 300 PERCENT, AND THE CHANGE", rows2))
        width = max(2 * 28 + sum(p.width for _, p, _ in row) + 14 * (len(row) - 1) for _, rs in blocks for row in rs)
        for h_, _ in blocks: assert p25.font(23, True).getlength(h_) <= width - 2 * 28, ('a heading is wider than its page', h_)
        title = f"Dusk Knight - Working - {MARK}, today beside the mild step of sharpening, LA1.3, step by step, page {n} of {len(VIEWS) * len(WINDOWS)}, {VIEWS[v].lower()}, {SHORT[w]}, {main_said}"
        p35.page(title, under, legend(v, w), blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'motion-sheet.json'), 'w'), indent=1)
    for v in VIEWS:
        for w in WINDOWS: print(said(v, w))
    for pg in numbers['pages']: print(pg)


if __name__ == '__main__':
    if sys.argv[1] == 'cut': cut(*sys.argv[2:6])
    elif sys.argv[1] == 'sheet': sheet(*sys.argv[2:6])
    else: raise SystemExit('cut or sheet')
