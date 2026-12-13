#!/usr/bin/env python3
"""assets-src/floor-la1/proof_motion_wear.py: THE WORN EARTH WITH THE DARK SIDE OF ITS STEP OF SHARPENING BOUNDED, WHILE
THE VIEW MOVES, BESIDE THE WORN EARTH WITH THE MILD STEP AS IT WAS (row O2763 of work/OWED.md; the NOT DONE of the two
sheets of proof_motion_bound.py, which followed plain grass and said nothing of the wear). A sheet alone: no file of the
game moves.

  (the five pieces of wear as they were with the mild step, the files of the commit before 56612ec5, each held to
   proof/wear-sheet.json, with an offer.json, into out/work/floors/wear-mild: said in RECIPE.md)
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,phoneUpright --motion 6 --packed --out out/work/floors/mw-game-one
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,phoneUpright --motion 6 --offer out/work/floors/wear-mild --packed game --out out/work/floors/mw-mild-one
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,phoneUpright --view data --motion 6 --packed --out out/work/floors/mw-game-data
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,phoneUpright --view data --motion 6 --offer out/work/floors/wear-mild --packed --out out/work/floors/mw-mild-data
  (git rev-parse HEAD > TREE.txt in each folder)
  python3 assets-src/floor-la1/proof_motion_wear.py cut <the game's run> <the mild wear's run> whole|closer out/work/floors/mw-kept
  python3 assets-src/floor-la1/proof_motion_wear.py sheet out/work/floors/mw-kept "<main, in words>" <the faults' file> <the file of what is seen>
  (other windows: MOTION_WINDOWS=ipad,phoneSideways before the cuts and the sheet, as proof_motion.py reads it)

ONLY THE FIVE PIECES OF WEAR DIFFER between the two runs: the tile is the game's own bounded one in both. So the px in
which the two runs differ ARE worn earth, and the script needs no second naming of where the wear lies: THE BOX it
follows is the one, of the places looked at off the knight and the edge, in which the most px differ at the first step,
and THE WORN PX are the px of the followed ground that differ at any step. A px of worn earth in which the two runs never
differ (the bound left it as it was) is drawn alike in both, changes alike in both and is left out of the measure: the
measure is of the worn px THE BOUND CHANGED.

cut PROVES BEFORE IT WRITES, for each window: each still is the picture its FACTS names; the game's run names no offer;
the offer's five files are the mild pieces that were looked at (proof/wear-sheet.json) and none is a piece in use; the
two rides are of one seed, the same ticks and views; the steps are ticks one after the other and the view moves.
sheet PROVES: one tree; each cut is the file its record names; THE BOUND MOVES NO MORE THAN THE MILD STEP ON THE WORN
EARTH: in every pair of steps one after the other the mean change of a worn px with the bound is no greater than with
the mild step, and its spread over all steps no greater; the worn earth is still drawn fine (KEEPS).
It writes proof/motion-wear-sheet.json (other windows: proof/motion-wear-sheet-<windows>.json)."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
sys.path.insert(0, HERE)
import proof_motion as pm  # noqa: E402
import proof25 as p25      # noqa: E402
import proof35 as p35      # noqa: E402

WINDOWS, SHORT, VIEWS = pm.WINDOWS, pm.SHORT, pm.VIEWS
WEAR = ('wear_a', 'wear_b', 'wear_c', 'wear_d', 'wear_e')
ORDER = ('mild', 'bound')
WORD = {'mild': 'THE MILD STEP AS IT WAS', 'bound': 'ITS DARK SIDE BOUNDED'}
MARK = 'The worn earth with the bounded step of sharpening while the view moves'
DEC9 = list(WINDOWS) == ['wide', 'phoneUpright']
OTHERS = '' if DEC9 else 'the other two windows, '
RECORD = 'motion-wear-sheet.json' if DEC9 else f"motion-wear-sheet-{'-'.join(WINDOWS)}.json"
KEEPS = 0.8                        # the script's own, no number of the game: the bound's mean step on the worn px is at least this share of the mild's
FIRST = pm.SHOWN[0]                # the step shown at true size; the change shown is from it to the next


def worn_box(differ, knight):
    """The box in which the most px differ between the two runs, of the places looked at, off the knight and the edge."""
    H, W = differ.shape
    s = np.zeros((H + 1, W + 1), np.int64); s[1:, 1:] = differ.cumsum(0).cumsum(1)
    best, where = -1, None
    for y in range(pm.EDGE, H - pm.EDGE - pm.BOX[1], pm.GRID):
        for x in range(pm.EDGE, W - pm.EDGE - pm.BOX[0], pm.GRID):
            if abs(x + pm.BOX[0] / 2 - knight[0]) < pm.OFF_KNIGHT + pm.BOX[0] / 2 and abs(y + pm.BOX[1] / 2 - knight[1]) < pm.OFF_KNIGHT + pm.BOX[1] / 2: continue
            n = int(s[y + pm.BOX[1], x + pm.BOX[0]] - s[y, x + pm.BOX[0]] - s[y + pm.BOX[1], x] + s[y, x])
            if n > best: best, where = n, (x, y, x + pm.BOX[0], y + pm.BOX[1])
    return where, best


def step_on(a, mask):
    """How fine the worn px are drawn: the mean step between a worn px and its right and lower neighbour, of 255."""
    g = pm.grey(a)
    return float((np.abs(g[:, 1:] - g[:, :-1])[mask[:, :-1]].mean() + np.abs(g[1:] - g[:-1])[mask[:-1]].mean()) / 2)


def cut(game, mild, view_word, keep):
    assert view_word in VIEWS
    facts = {'bound': json.load(open(os.path.join(ROOT, game, 'FACTS.json'))), 'mild': json.load(open(os.path.join(ROOT, mild, 'FACTS.json')))}
    trees = {k: open(os.path.join(ROOT, f, 'TREE.txt')).read().strip() for k, f in (('bound', game), ('mild', mild))}
    assert trees['bound'] == trees['mild'], 'the two runs are not of one tree'
    os.makedirs(os.path.join(ROOT, keep), exist_ok=True)
    assert facts['bound'].get('offer') is None, 'the game\'s run names an offer'
    offer = facts['mild'].get('offer')
    looked = json.load(open(os.path.join(HERE, 'proof', 'wear-sheet.json')))['the_five_pieces_of_wear']
    assert offer is not None and offer['part'] == 'floor-la1' and offer['step'] == 'mild' and offer['files'] == sorted(f'{n}.png' for n in WEAR), 'the offer is not the five pieces of wear alone'
    in_use = {}
    for n in WEAR:
        got = pm.sha_of(os.path.join(offer['folder'], f'{n}.png')); in_use[n] = pm.sha_of(f'assets-src/floor-la1/{n}.png')
        assert got == looked[n]['sha256_offered'] and got != in_use[n], (n, 'the offered piece is not the mild piece that was looked at, or is the piece in use')
    assert facts['bound']['seed'] == facts['mild']['seed']
    f0 = facts['bound']
    out = {'made': f'python3 assets-src/floor-la1/proof_motion_wear.py cut {game} {mild} {view_word} {keep}', 'the_stills_tree': trees['bound'], 'the_runs': {k: facts[k]['made'] for k in ORDER}, 'seed': f0['seed'],
           'browser': f0['browser'], 'drawing': f0['drawing'], 'offer': offer, 'the_tile_in_use_sha256': pm.sha_of('assets-src/floor-la1/base.png'), 'the_pieces_in_use_sha256': in_use,
           'the_mild_pieces_sha256': {n: looked[n]['sha256_offered'] for n in WEAR}, 'windows': {}}
    for w in WINDOWS:
        steps, arrs = {}, {}
        for k in ORDER:
            mine = [s for s in facts[k]['stills'] if s['window'] == w]
            steps[k] = sorted((s for s in mine if s['kind'].startswith(pm.MOTION)), key=lambda s: s['step'])
            assert len(steps[k]) >= max(pm.SHOWN) + 1, (w, k, 'too few steps')
            for s in steps[k]: assert pm.sha_of(s['file']) == s['sha256'], (w, k, s['step'], 'the still is not the picture the facts name')
            arrs[k] = [pm.read(s['file']) for s in steps[k]]
        for a, b in zip(steps['bound'], steps['mild']):
            assert a['tick'] == b['tick'] and a['view'] == b['view'] and a['step'] == b['step'] and a['rider'] == b['rider'], (w, a['step'], 'the two rides are not one ride')
        st = steps['bound']
        for a, b in zip(st, st[1:]):
            assert b['tick'] == a['tick'] + 1, (w, 'the steps are not ticks one after the other')
            assert (b['view']['x'], b['view']['y']) != (a['view']['x'], a['view']['y']), (w, a['step'], 'the view did not move')
            assert b['view']['w'] == a['view']['w'] and b['view']['h'] == a['view']['h'], (w, 'the view changed its size')
        H, W = arrs['bound'][0].shape[:2]
        v0 = st[0]['view']; px = W / v0['w']
        assert abs(H / v0['h'] - px) < 1e-6 * px, (w, 'the still has not one px a L both ways')
        knight = (W / 2 + (st[0]['rider']['x'] - v0['x']) * px, H / 2 + (st[0]['rider']['y'] - v0['y']) * px)
        whole_differ = (arrs['bound'][0] != arrs['mild'][0]).any(axis=2)
        box, n_box = worn_box(whole_differ, knight)
        assert box is not None and n_box > 0, (w, 'no worn earth lies in a place looked at')
        boxes, crops = [], {k: [] for k in ORDER}
        for i, s in enumerate(st):
            mx, my = (s['view']['x'] - v0['x']) * px, (s['view']['y'] - v0['y']) * px
            ix, iy = int(round(mx)), int(round(my))
            bx = (box[0] - ix, box[1] - iy, box[2] - ix, box[3] - iy)
            assert bx[0] >= 0 and bx[1] >= 0 and bx[2] <= W and bx[3] <= H, (w, s['step'], 'the followed box left the window')
            boxes.append(bx)
            for k in ORDER: crops[k].append(arrs[k][i][bx[1]:bx[3], bx[0]:bx[2]])
        each = [(b != m).any(axis=2) for b, m in zip(crops['bound'], crops['mild'])]
        worn = np.logical_or.reduce(each)
        n_worn = int(worn.sum())
        assert n_worn > 0
        rec = {'px_a_L': round(px, 3), 'ticks': [s['tick'] for s in st], 'views': [s['view'] for s in st],
               'the_view_moves_a_step_px': [[round((b['view']['x'] - a['view']['x']) * px, 3), round((b['view']['y'] - a['view']['y']) * px, 3)] for a, b in zip(st, st[1:])],
               'px_of_the_window_that_differ_at_the_first_step': int(whole_differ.sum()), 'the_box_at_the_first_step': list(box), 'the_box_at_each_step': [list(b) for b in boxes],
               'px_of_the_box': pm.BOX[0] * pm.BOX[1], 'px_of_the_box_that_differ_each_step': [int(e.sum()) for e in each], 'worn_px_of_the_followed_ground': n_worn, 'runs': {}}
        Image.fromarray((worn * 255).astype(np.uint8)).save(os.path.join(ROOT, keep, f'worn-{view_word}-{w}.png'))
        rec['the_worn_px'] = {'file': f'{keep}/worn-{view_word}-{w}.png', 'sha256': pm.sha_of(f'{keep}/worn-{view_word}-{w}.png')}
        for k in ORDER:
            c = crops[k]
            r = {'mean_step_on_the_worn_px_each_step': [round(step_on(a, worn), 3) for a in c],
                 'mean_change_of_a_worn_px_between_two_steps': [round(float(np.abs(pm.grey(b) - pm.grey(a))[worn].mean()), 3) for a, b in zip(c, c[1:])],
                 'mean_change_of_a_px_of_the_box_between_two_steps': [round(float(np.abs(pm.grey(b) - pm.grey(a)).mean()), 3) for a, b in zip(c, c[1:])],
                 'mean_over_the_worn_px_of_a_px_spread_over_all_steps': round(float(np.stack([pm.grey(a) for a in c]).std(axis=0)[worn].mean()), 3),
                 'stills': [{'file': s['file'], 'sha256': s['sha256'], 'tick': s['tick']} for s in steps[k]], 'cuts': []}
            for s, a in zip(steps[k], c):
                name = f"{k}-{view_word}-{w}-step{s['step']}.png"
                Image.fromarray(a.astype(np.uint8)).save(os.path.join(ROOT, keep, name))
                r['cuts'].append({'file': f'{keep}/{name}', 'sha256': pm.sha_of(f'{keep}/{name}'), 'step': s['step'], 'tick': s['tick']})
            rec['runs'][k] = r
        out['windows'][w] = rec
        print(f"{view_word}, {w}: {rec['px_a_L']} px a L; the box {list(box)}, worn px {n_worn} of {rec['px_of_the_box']}; "
              + '; '.join(f"{k}: step {rec['runs'][k]['mean_step_on_the_worn_px_each_step']}, change {rec['runs'][k]['mean_change_of_a_worn_px_between_two_steps']}, spread {rec['runs'][k]['mean_over_the_worn_px_of_a_px_spread_over_all_steps']}" for k in ORDER))
    json.dump(out, open(os.path.join(ROOT, keep, f'wear-{view_word}.json'), 'w'), indent=1)


def sheet(keep, main_said, fault_file, seen_file):
    fault, seen = (' '.join(open(p).read().split()) for p in (fault_file, seen_file))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    got = {v: json.load(open(os.path.join(ROOT, keep, f'wear-{v}.json'))) for v in VIEWS}
    trees = {g['the_stills_tree'] for g in got.values()}
    assert len(trees) == 1, 'the rides are not of one tree'
    tree = trees.pop()
    f0 = got['whole']
    frames = json.load(open(os.path.join(ROOT, 'src', 'world', 'floors', 'frames.json')))
    assert len({g['seed'] for g in got.values()}) == 1 and frames['sharp'].get('dark_side') == 'bounded'
    for g in got.values():
        assert g['the_tile_in_use_sha256'] == pm.sha_of('assets-src/floor-la1/base.png') == frames['files']['base.png'], 'the tile in use is not the one the cuts were made with'
        for n in WEAR: assert g['the_pieces_in_use_sha256'][n] == pm.sha_of(f'assets-src/floor-la1/{n}.png') == frames['files'][f'{n}.png'], (n, 'the piece in use is not the one the cuts were made with')
    offer = f0['offer']
    numbers = {'made': 'python3 assets-src/floor-la1/proof_motion_wear.py sheet', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': f0['seed'],
               'the_pieces_in_use_bounded_sha256': f0['the_pieces_in_use_sha256'], 'the_mild_pieces_as_they_were_sha256': f0['the_mild_pieces_sha256'],
               'the_step': {'blur_px': offer['blur_px'], 'times': offer['times'], 'dark_reach_px': frames['sharp']['dark_reach_px']},
               'only_the_five_pieces_of_wear_differ_the_tile_is_the_bounded_one_in_both_runs': True, 'views': {}, 'pages': [], 'fault': fault, 'seen': seen}
    pics, worn = {}, {}
    for v in VIEWS:
        numbers['views'][v] = {}
        for w in WINDOWS:
            r = got[v]['windows'][w]
            assert pm.sha_of(r['the_worn_px']['file']) == r['the_worn_px']['sha256']
            worn[(v, w)] = np.asarray(Image.open(os.path.join(ROOT, r['the_worn_px']['file']))) > 0
            for k in ORDER:
                for c in r['runs'][k]['cuts']:
                    assert pm.sha_of(c['file']) == c['sha256'], (v, w, k, c['step'], 'the cut is not the file its record names')
                    pics[(v, w, k, c['step'])] = np.asarray(Image.open(os.path.join(ROOT, c['file'])).convert('RGB'))
            fine = {k: round(float(np.mean(r['runs'][k]['mean_step_on_the_worn_px_each_step'])), 3) for k in ORDER}
            pairs = {k: r['runs'][k]['mean_change_of_a_worn_px_between_two_steps'] for k in ORDER}
            change = {k: round(float(np.mean(pairs[k])), 3) for k in ORDER}
            box_change = {k: round(float(np.mean(r['runs'][k]['mean_change_of_a_px_of_the_box_between_two_steps'])), 3) for k in ORDER}
            spread = {k: r['runs'][k]['mean_over_the_worn_px_of_a_px_spread_over_all_steps'] for k in ORDER}
            assert all(b <= m for b, m in zip(pairs['bound'], pairs['mild'])), (v, w, 'the bound changes more between two steps than the mild step on the worn earth', pairs)
            assert spread['bound'] <= spread['mild'], (v, w, 'the bound spreads more over the steps than the mild step', spread)
            assert KEEPS * fine['mild'] <= fine['bound'] <= fine['mild'], (v, w, 'the worn earth with the bound is not drawn between KEEPS of the mild step and the mild step', fine)
            numbers['views'][v][w] = {'px_a_L': r['px_a_L'], 'ticks': r['ticks'], 'the_view_moves_a_step_px': r['the_view_moves_a_step_px'], 'the_box_at_the_first_step': r['the_box_at_the_first_step'],
                                      'px_of_the_box': r['px_of_the_box'], 'worn_px_of_the_followed_ground': r['worn_px_of_the_followed_ground'], 'px_of_the_box_that_differ_each_step': r['px_of_the_box_that_differ_each_step'],
                                      'mean_step_on_the_worn_px': {**fine, 'bound_times_mild': round(fine['bound'] / fine['mild'], 3)},
                                      'mean_change_of_a_worn_px_between_two_steps': {'mild_each_pair': pairs['mild'], 'bound_each_pair': pairs['bound'], **change, 'bound_times_mild': round(change['bound'] / change['mild'], 3)},
                                      'mean_change_of_a_px_of_the_whole_box': box_change, 'spread_of_a_worn_px_over_all_steps': spread,
                                      'cuts': {k: r['runs'][k]['cuts'] for k in ORDER}, 'the_worn_px': r['the_worn_px']}

    def said(v, w):
        r = numbers['views'][v][w]; f, c, sp, bc = r['mean_step_on_the_worn_px'], r['mean_change_of_a_worn_px_between_two_steps'], r['spread_of_a_worn_px_over_all_steps'], r['mean_change_of_a_px_of_the_whole_box']
        return (f"{VIEWS[v]}, {WINDOWS[w]}: {r['px_a_L']} px of the window a L; ticks {r['ticks'][0]} to {r['ticks'][-1]}, the view moves {abs(r['the_view_moves_a_step_px'][0][1])} px a step; worn px {r['worn_px_of_the_followed_ground']} of the box's {r['px_of_the_box']}; "
                f"MEAN STEP between neighbours on the worn px: the mild step {f['mild']}, the bound {f['bound']} of 255 ({f['bound_times_mild']} times); MEAN CHANGE of a worn px between two steps: the mild step {c['mild']}, the bound {c['bound']} ({c['bound_times_mild']} times), "
                f"pair by pair the mild step {c['mild_each_pair']}, the bound {c['bound_each_pair']}; the spread of a worn px over all the steps: {sp['mild']}, {sp['bound']}; over the whole box, grass and all, the mean change {bc['mild']}, {bc['bound']}.")

    def legend():
        return [
            ('A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE WORN EARTH OF LAND 1 WHILE THE VIEW MOVES, with the dark side of its step of sharpening BOUNDED (the five pieces in use on this tree) beside the same pieces with the MILD step as they were, at the Walled Courtyard (LA1.3), the knight riding, "
             "at steps of the rules one after the other, at the whole view and at the closer start. WHY: the two sheets of the bounded grass in motion followed plain grass and said nothing of the wear. The question: does the bounded worn earth shimmer (flicker, pop) more than it did with the mild step as the view moves. "
             "A sheet of stills cannot show motion itself: it shows the SAME PATCH OF GROUND at one step at true size, the change of that patch to the next step as a picture, and the measure on the worn px alone. THE RIGHT PANELS ARE THE GAME'S OWN FILES on this tree; the left panels are drawn with the mild pieces as they were, in a folder of out/ and in no pack of the game."),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. THE WORN EARTH: five pieces cut by script (assets-src/floor-la1/make.py) from the one take floor_earth_t7 (generated, model {pm.MODEL_THINGS}, its bytes untouched; earth takes made 10, in use 1, none approved), laid by the game's own lay. THE GRASS under them: the take floor_base_t9 (generated, model {pm.MODEL_BASE}), joined and cast by script, the bounded tile in both runs. "
             f"THE STEP is BY SCRIPT (assets-src/floor-la1/sharpen.py): blur {offer['blur_px']} px, {offer['times']} times in both (the script's own step, picked by eye; no number of the game); on the right its dark side bounded. ONLY THE FIVE PIECES OF WEAR DIFFER between the two runs, so the px in which the runs differ are worn earth: "
             "the box is the place off the knight and the edge where the most px differ, and the worn px are those of the followed ground that differ at any step (found by the script, named by nobody). A px of worn earth the bound left as it was is equal in both runs and is left out: THE MEASURE IS OF THE WORN PX THE BOUND CHANGED. Paving, stones and flowers in the box are the same files in both, not sharpened."),
            ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}. ONE RIDE, made twice at each view: the dev page's own ride of the real rules by inputs alone, seed {f0['seed']} "
             "(no committed replay; no stored ride recorded or played), once with the game's own files and once with the mild pieces; the two are of the same ticks and views at every step (asserted). The bare field is drawn (no enemy, no solid; the knight stays), by the page's own scene halfway between the tick before and its own tick. "
             f"Chrome {f0['browser']}, drawing {f0['drawing']}: the machine's software drawing, not a phone's or a computer's own chip."),
            ('PROVED AND MEASURED BY THIS SCRIPT ON THE CUTS (PNG)', "Each still was the picture its FACTS named when it was cut; the box follows the ground to the whole px; each cut is the file its record names; "
             f"THE BOUND MOVES NO MORE THAN THE MILD STEP ON THE WORN EARTH: in every pair of steps one after the other the mean change of a worn px with the bound is no greater than with the mild step, and its spread over all steps no greater (asserted); the bound's mean step on the worn px is at least {KEEPS} of the mild step's and no greater (asserted). "
             + ' '.join(said(v, w) for v in VIEWS)),
            ('THE MARGINS', f"A panel at 100 percent is the still's own px, not scaled: the true size of that window. A panel at 300 percent is the still's px each laid three by three, not smoothed, at the place of the box with the most worn px. THE PICTURE OF THE CHANGE is made by this script and is no picture of the game: each px is how much that px of the followed ground "
             f"changed from the step shown to the next, of 255, times {pm.GAIN}, white the most; THE PICTURE OF THE WORN PX is the script's too, white where the two runs differ at any step. The page is a JPEG of quality 92: its own loss lies over every panel alike."),
            ('WHAT IS SEEN', seen),
        ]
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. The step of sharpening is a working look under the guard. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if MARK in old and any(f', {SHORT[w]}, ' in old for w in WINDOWS): os.remove(os.path.join(p35.OUT, old))

    def pair(make, label, why, differ=True):
        row = [(label(k), make(k), []) for k in ORDER]
        assert row[0][1].size == row[1][1].size and (not differ or row[0][1].tobytes() != row[1][1].tobytes()), (why, 'the two panels of a row are equal')
        return [row]

    for n, w in enumerate(WINDOWS):
        blocks = []
        for v in VIEWS:
            r = numbers['views'][v][w]; c = r['mean_change_of_a_worn_px_between_two_steps']; f = r['mean_step_on_the_worn_px']
            m = worn[(v, w)]
            s = np.zeros((m.shape[0] + 1, m.shape[1] + 1), np.int64); s[1:, 1:] = m.cumsum(0).cumsum(1)
            nb = max(((int(s[y + pm.NEAR[1], x + pm.NEAR[0]] - s[y, x + pm.NEAR[0]] - s[y + pm.NEAR[1], x] + s[y, x]), -y, -x) for y in range(0, m.shape[0] - pm.NEAR[1] + 1, 10) for x in range(0, m.shape[1] - pm.NEAR[0] + 1, 10)))
            ny, nx = -nb[1], -nb[2]
            a = lambda k, st=FIRST: pics[(v, w, k, st)]                                     # noqa: E731
            chg = lambda k: np.clip(np.abs(pm.grey(a(k, FIRST + 1)) - pm.grey(a(k))) * pm.GAIN, 0, 255).astype(np.uint8)  # noqa: E731
            blocks.append((f"{VIEWS[v]}: ONE STEP AT TRUE SIZE (100 percent)", pair(lambda k: Image.fromarray(a(k)), lambda k: f"{WORD[k]}, 100 percent; mean step on the worn px {f[k]} of 255", (v, w, 'true'))))
            blocks.append((f"{VIEWS[v]}: THE SAME AT 300 PERCENT", pair(lambda k: Image.fromarray(a(k)[ny:ny + pm.NEAR[1], nx:nx + pm.NEAR[0]]).resize((pm.NEAR[0] * pm.TIMES, pm.NEAR[1] * pm.TIMES), Image.NEAREST), lambda k: f"{WORD[k]}, 300 percent, {pm.NEAR[0]} by {pm.NEAR[1]} px where the most is worn", (v, w, 'near'))))
            blocks.append((f"{VIEWS[v]}: ITS CHANGE TO THE NEXT STEP, by script", pair(lambda k: Image.fromarray(chg(k)).convert('RGB'), lambda k: f"{WORD[k]}; mean change of a worn px over all pairs {c[k]} of 255", (v, w, 'change'))))
            blocks.append((f"{VIEWS[v]}: THE WORN PX, by script", [[(f"white: the px of the box in which the two runs differ at any step, {r['worn_px_of_the_followed_ground']} of {r['px_of_the_box']}", Image.fromarray((m * 255).astype(np.uint8)).convert('RGB'), [])]]))
        width = max(2 * 28 + sum(p.width for _, p, _ in row) + 14 * (len(row) - 1) for _, rs in blocks for row in rs)
        for h_, _ in blocks: assert p25.font(23, True).getlength(h_) <= width - 2 * 28, ('a heading is wider than its page', h_)
        title = f"Dusk Knight - Working - {MARK}, beside the mild step as it was, LA1.3, step by step, {OTHERS}page {n + 1} of {len(WINDOWS)}, {SHORT[w]}, {main_said}"
        p35.page(title, under, legend(), blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, RECORD), 'w'), indent=1)
    for v in VIEWS:
        for w in WINDOWS: print(said(v, w))
    for pg in numbers['pages']: print(pg)


if __name__ == '__main__':
    if sys.argv[1] == 'cut': cut(*sys.argv[2:6])
    elif sys.argv[1] == 'sheet': sheet(*sys.argv[2:6])
    else: sys.exit('proof_motion_wear.py cut|sheet ...')
