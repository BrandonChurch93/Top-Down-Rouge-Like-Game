"""The twenty-sixth sheet: A BOAR RAIDER WALKING OVER THE BRIDGE'S PAVING, WAY (c) BESIDE WAY (a), TICK BY TICK (the
lead's mail of Dec 5, 2026, 12:51 AM MT: "PICKED: (c), yours ... IN THAT HAND-IN'S SHEET, one thing this sheet could
not show: a Boar Raider WALKING over (c) beside (a), tick by tick (six ticks), wide and upright, so that a body in
motion on the sharper joints is seen and not guessed").
  python3 assets-src/walls-la1/proof24.py <folder> <main's full sha> "<what is seen>" "<a fresh eye would fault>"
<folder> holds the stills of tests/world/floors/dev/walls-still.mjs --bridge --deck --packed --walk 6 --walk-from <tick>
for each way: <folder>/c (the tree's own six quiet twins, way (c), the pick) and <folder>/a (the same tree with
--offer <the six twins of assets-src/floor-la1/offer_paving.py ruled>: the earlier sum, way (a)). Each holds, for each
window, six stills `walk 0` to `walk 5` (six ticks of the rules one after the other, the knight standing) and beside
each `walk <k> bare` (that tick drawn from a copy of the state that holds no enemy; the scene is not shown the tick
again, so its camera and its shake are the tick's own in both), and with --walk-then <tick>,<m> the bare stills
`then 0 bare` on of m ticks at which the knight's blows shake the picture (the deck under the shake is measured on
them; they are not laid on the sheet).
NO TAKE. This script changes no pixel of a still but the 300 percent panels' tripling (nearest pixel) and the
JPEG's own loss of the sheet (quality 92). It PROVES before it writes:
  - the six files (a) was laid from are the earlier sum made anew here (ground.quiet without the fine), the six the
    tree holds are way (c)'s and differ from them, and no picture, painter or dev tool moved between the tree the
    stills were made on and the tree this sheet is made on; that tree holds the main named;
  - in each window both ways' stills hold the same six ticks one after the other, one view, one place of the knight
    and the same bodies of the rules at the same places; (a) and (c) are not equal pixel for pixel at any tick; a
    tick's still is not equal to the next tick's in the Boar's box;
  - THE BOAR IS READ BACK FROM THE DRAWN PICTURE at every tick: the px of that tick's still that differ from that
    tick's bare still in one box about its walk (the largest patch), and that patch MOVES along the walk from the
    first tick to the last; no other body of the rules and not the knight stands in that box; the scene's shake is
    the same in a tick's two stills.
It MEASURES for the Boar at each tick, on (a) and on (c), what the twenty-fourth sheet measured for the stand-ins
(proof23.py): APART (the mean distance in CIELAB between a px of the body and the px of the deck it covers), THE
GROUND'S SPREAD (the mean distance in CIELAB of the box's bare px from their own mean) and OUT (the share of the body's
px that lie farther from the ground's mean colour than 95 of a hundred of the ground's own px). And for THE DECK
ITSELF UNDER THE SHAKE, on the bare stills: FROM TICK TO TICK, the mean distance of the luminance between a px at a
tick and the same px at the next, in the panel (what the sharper joints of (c) cost where the picture moves).
It writes proof/twenty-sixth-sheet.json beside the sheet."""
import json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
FLOOR = os.path.join(HERE, '..', 'floor-la1')
sys.path.insert(0, FLOOR)
import proof7 as p7  # noqa: E402
import proof12 as p12  # noqa: E402
import proof22 as p22  # noqa: E402
import proof23 as p23  # noqa: E402
from proof import font, wrap  # noqa: E402
import importlib.util  # noqa: E402


def _floor(name):
    """The FLOOR's own module of that name (the walls' folder holds a make.py too)."""
    spec = importlib.util.spec_from_file_location('floor_' + name, os.path.join(FLOOR, name + '.py'))
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


ground = _floor('ground')
floor_make = _floor('make')

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
WINDOWS = (('wide', 'THE WIDE WINDOW 1920x1080'), ('phoneUpright', 'THE UPRIGHT PHONE 1179x2556'))
WAYS = (('a', '(a) AS RULED BEFORE'), ('c', '(c) THE PICK'))
PIECES = p22.PIECES
# THE PICKS of this sheet (none is a number of the game). The Boar that is followed: the rules' own id of it in this
# window's ride (found by --probe and from the stills' own facts: it walks, alone, toward the knight; EACH WINDOW
# RIDES ITS OWN RIDE, and the rules' bodies stand elsewhere in the upright phone's than in the wide window's). Its box, in L: so far before the
# place it holds at the first tick and past the place it holds at the last, over its feet and under them. The panel
# at 100 percent: its width and how far it reaches over and under the Boar's feet, in L. A tick's mark in the margin
# over a 300 percent panel: its length in px. The rest is proof12.py's (DIFFER, MIN_PX, GROUND_PCT).
BOAR = {'wide': 2, 'phoneUpright': 6}
BOAR_NAME = 'enemy_la1_boar_raider'
BOX_L = {'side': 0.36, 'over': 0.75, 'under': 0.25}
PANEL = {'w_L': 3.4, 'over_L': 1.45, 'under_L': 0.7}
ZOOM = 3
MARK = 12
SHAKE_PX = 3                      # the drawn Boar, less the shake and the state's walk, stays within so many px
CLEAR_L = 0.3                     # no other body's middle nearer the box than this


def load(folder, way, win, kind):
    facts = json.load(open(os.path.join(folder, way, 'FACTS.json')))
    row = next(s for s in facts['stills'] if s['window'] == win and s['kind'] == kind)
    im = Image.open(os.path.join(folder, way, os.path.basename(row['file']))).convert('RGB')
    assert im.size == (row['width'], row['height']), (im.size, row['file'])
    return facts, row, im


def git(*args):
    return subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', *args], cwd=HERE, capture_output=True, text=True, check=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout.strip()


def files(folder, facts_a, facts_c):
    """(a)'s six files are the earlier sum made anew here; the tree's six are way (c)'s, and differ from them."""
    assert facts_c['offer'] is None, ('(c) is laid from the tree\'s own files', facts_c['offer'])
    assert isinstance(facts_a['offer'], dict) or isinstance(facts_a['offer'], str), facts_a['offer']
    where = facts_a['offer']['folder'] if isinstance(facts_a['offer'], dict) else facts_a['offer']
    where = where if os.path.isabs(where) else os.path.join(HERE, '..', '..', where)
    differ = 0
    for p in PIECES:
        raw = np.asarray(Image.open(os.path.join(FLOOR, p + '.png')).convert('RGBA'))
        ruled = ground.quiet(raw, floor_make.QUIET, floor_make.QUIET_BODY)[0]
        fine = ground.quiet(raw, floor_make.QUIET, floor_make.QUIET_BODY, floor_make.QUIET_FINE_PX)[0]
        mine = np.asarray(Image.open(os.path.join(where, p + '_quiet.png')).convert('RGBA'))
        kept = np.asarray(Image.open(os.path.join(FLOOR, p + '_quiet.png')).convert('RGBA'))
        assert (mine == ruled).all(), (p, 'the file (a) was laid from is not the earlier sum')
        assert (kept == fine).all(), (p, 'the tree\'s twin is not way (c)')
        assert (mine[..., 3] == kept[..., 3]).all(), (p, 'alpha moved')
        differ += int((mine != kept).any(axis=2).sum())
    assert differ, 'the two ways hold the same px'
    return {'a_from': os.path.relpath(where, os.path.join(HERE, '..', '..')), 'px_of_the_six_twins_that_differ_between_a_and_c': differ, 'quiet': floor_make.QUIET, 'fine_px': floor_make.QUIET_FINE_PX}


def same_tree(stills_tree, here):
    """Nothing the stills are drawn from moved between the stills' tree and this one."""
    names = [n for n in git('diff', '--name-only', stills_tree, here).splitlines() if n]
    moved = [n for n in names if not (n.endswith('.md') or '/proof/' in n or n.startswith('assets-src/walls-la1/proof') or n.startswith('work/reports/'))]
    assert not moved, ('moved since the stills', moved)
    return names


def place(view, width, height, x, y):
    k = width / view['w']
    return width / 2 + (x - view['x']) * k, height / 2 + (y - view['y']) * k, k


def main():
    folder, main_sha, seen, fault = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    here = git('rev-parse', 'HEAD')
    assert len(main_sha) == 40
    cells, numbers = [], {'made': 'python3 assets-src/walls-la1/proof24.py', 'pick': {'boar': BOAR, 'box_L': BOX_L, 'panel': PANEL, 'zoom': ZOOM, 'clear_L': CLEAR_L, 'differ': p12.DIFFER, 'min_px': p12.MIN_PX, 'ground_pct': p12.GROUND_PCT}, 'windows': {}}
    for win, wname in WINDOWS:
        got = {way: {} for way, _ in WAYS}
        for way, _ in WAYS:
            facts, row, _ = load(folder, way, win, 'walk 0')
            walk = row['walk']
            n_ticks = len(walk['ticks'])
            got[way] = {'facts': facts, 'row': row, 'walk': walk, 'stills': [load(folder, way, win, f'walk {k}') for k in range(n_ticks)], 'bare': [load(folder, way, win, f'walk {k} bare') for k in range(n_ticks)],
                        'then': [load(folder, way, win, f'then {k} bare') for k in range(len(walk.get('then', [])))]}
        fa, fc = got['a']['facts'], got['c']['facts']
        assert fa['tree'] == fc['tree'], (fa['tree'], fc['tree'])
        walk = got['c']['walk']
        assert got['a']['walk'] == walk, (win, 'the two ways\' rides differ')
        ticks = walk['ticks']
        assert len(ticks) == 6, len(ticks)
        assert [t['tick'] for t in ticks] == list(range(ticks[0]['tick'], ticks[0]['tick'] + 6)), 'six ticks one after the other'
        row = got['c']['row']
        assert row['level'] == 'LA1.5' and row['deck'] is True
        W, H = row['width'], row['height']
        view = ticks[0]['view']
        for t in ticks:
            assert t['rider'] == ticks[0]['rider'], (win, 'the knight moved')
            assert max(abs(t['view'][k] - view[k]) for k in ('x', 'y', 'w', 'h')) * W / view['w'] < 0.01, (win, 'the view moved by a hundredth of a px or more')
            assert t['bare']['shake'] == t['shake'], (win, t['tick'], 'the bare still\'s shake is not the tick\'s')
            assert t['bare']['bodiesOfTheRulesLeftOut'] >= len(t['bodies'])
        boar = [next(b for b in t['bodies'] if b['id'] == BOAR[win]) for t in ticks]
        assert all(b['body'] == BOAR_NAME for b in boar)
        x_first, y_first, k = place(view, W, H, boar[0]['x'], boar[0]['y'])
        x_last, y_last, _ = place(view, W, H, boar[-1]['x'], boar[-1]['y'])
        step = float(np.hypot(x_last - x_first, y_last - y_first))
        assert step > 6, (win, 'the Boar walks less than a px a tick', step)
        x0, x1 = int(round(min(x_first, x_last) - BOX_L['side'] * k)), int(round(max(x_first, x_last) + BOX_L['side'] * k))
        y0, y1 = int(round(min(y_first, y_last) - BOX_L['over'] * k)), int(round(max(y_first, y_last) + BOX_L['under'] * k))
        box = (x0, y0, x1, y1)
        assert 0 <= x0 and x1 <= W and 0 <= y0 and y1 <= H, (win, box)
        far = CLEAR_L * k
        for t in ticks:
            for b in t['bodies']:
                if b['id'] == BOAR[win]: continue
                bx, by, _ = place(view, W, H, b['x'], b['y'])
                assert not (x0 - far < bx < x1 + far and y0 - far < by < y1 + 2 * far), (win, 'another body stands in or beside the Boar\'s box', b)
        # the panel at 100 percent: about the walk's middle, held inside the still
        pw = int(round(PANEL['w_L'] * k))
        px0 = min(max(int(round((x_first + x_last) / 2 - pw / 2)), 0), W - pw)
        panel = (px0, int(round(y_first - PANEL['over_L'] * k)), px0 + pw, int(round(y_first + PANEL['under_L'] * k)))
        assert panel[0] <= box[0] and box[2] <= panel[2] and panel[1] <= box[1] and box[3] <= panel[3], (win, panel, box)
        # the paving at each tick: the px that differ between the two ways' bare stills of that tick
        pavings = [p7.differ(got['a']['bare'][i][2], got['c']['bare'][i][2]) for i in range(6)]
        assert all(p.any() for p in pavings), (win, 'two bare stills of the two ways are equal pixel for pixel')
        paving = pavings[0]
        shake_px = [[round(-t['shake']['x'] * k, 2), round(-t['shake']['y'] * k, 2)] for t in ticks]   # the camera goes by the shake, the picture against it
        n = {'ticks': [t['tick'] for t in ticks], 'knight': ticks[0]['rider'], 'view': view, 'px_per_L': round(k, 3), 'box': list(box), 'panel': list(panel),
             'bodies_of_the_rules': len(ticks[0]['bodies']), 'px_of_the_first_bare_still_that_differ_between_a_and_c': int(paving.sum()),
             'the_shake': [{'tick': t['tick'], **t['shake']} for t in ticks], 'the_shake_moves_the_picture_px': shake_px, 'the_shake_rolls_the_picture_rad': [t['shake']['roll'] for t in ticks],
             'paving_of_the_box': round(float(paving[y0:y1, x0:x1].mean()), 3),
             'the_boar_in_the_state_L': [[round(b['x'], 4), round(b['y'], 4)] for b in boar], 'the_boar': BOAR[win], 'the_boar_from_the_knight_L': [round(boar[0]['x'] - ticks[0]['rider']['x'], 2) + 0.0, round(boar[0]['y'] - ticks[0]['rider']['y'], 2) + 0.0],
             'the_boar_moves_in_the_state_px': round(step, 2), 'the_boar_moves_in_the_state_px_across_and_down': [round(x_last - x_first, 2), round(y_last - y_first, 2)], 'ways': {}, 'a_from_c': []}
        pics = {}
        for way, _ in WAYS:
            rows, prev = [], None
            pics[way] = []
            for i, (facts, srow, im) in enumerate(got[way]['stills']):
                bare = got[way]['bare'][i][2]
                ab = np.asarray(bare.crop(box)).astype(np.int32)
                lb = p12.lab(ab)
                rest = p7.differ(im, bare)
                rest[y0:y1, x0:x1] = False
                aw = np.asarray(im.crop(box)).astype(np.int32)
                if prev is not None: assert (aw != prev).any(), (win, way, i, 'a tick\'s still equals the tick before in the Boar\'s box')
                prev = aw
                m = np.abs(aw - ab).max(axis=2) > p12.DIFFER
                lab_, cnt = ndimage.label(m)
                assert cnt, (win, way, i, 'no px of the drawn picture differs from the bare still in the Boar\'s box')
                m = lab_ == (int(np.argmax(ndimage.sum(m, lab_, range(1, cnt + 1)))) + 1)
                assert m.sum() >= p12.MIN_PX, (win, way, i, int(m.sum()))
                ys, xs = np.nonzero(m)
                assert xs.min() > 0 and ys.min() > 0 and xs.max() < m.shape[1] - 1 and ys.max() < m.shape[0] - 1, (win, way, i, 'the Boar is not whole in its box')
                lw = p12.lab(aw)
                share, spread, _ = p12.out_of(lw[m], lb[~m])
                apart = float(np.linalg.norm(lw[m] - lb[m], axis=1).mean())
                rows.append({'tick': ticks[i]['tick'], 'file': srow['file'], 'sha256': srow['sha256'], 'px': int(m.sum()),
                             'drawn_box': [int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0 + 1, int(ys.max()) + y0 + 1],
                             'drawn_middle': [round(float(xs.mean()) + x0, 2), round(float(ys.mean()) + y0, 2)],
                             'apart': round(apart, 2), 'ground_spread': round(spread, 2), 'out': round(share, 3), 'paving_under_the_body': round(float(pavings[i][y0:y1, x0:x1][m].mean()), 3),
                             'bare': {'file': got[way]['bare'][i][1]['file'], 'sha256': got[way]['bare'][i][1]['sha256']}, 'px_that_differ_from_the_bare_still_outside_the_box': int(rest.sum())})
                c = im.crop(box)
                pics[way].append((im.crop(panel), c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST)))
            moved = ((rows[-1]['drawn_middle'][0] - rows[0]['drawn_middle'][0]) * (x_last - x_first) + (rows[-1]['drawn_middle'][1] - rows[0]['drawn_middle'][1]) * (y_last - y_first)) / step
            assert moved > 0.5 * step, (win, way, 'the Boar read from the drawn picture does not move along its walk', moved, step)
            # THE SHAKE READ FROM THE DRAWN PICTURE: the patch's middle, less the shake's move of the picture and less the
            # state's walk, stays where it was at the first tick (the Boar's own stride moves the patch's middle a little)
            for i, r in enumerate(rows):
                r['drawn_middle_less_the_shake'] = [round(r['drawn_middle'][0] - shake_px[i][0], 2), round(r['drawn_middle'][1] - shake_px[i][1], 2)]
                bx, by, _ = place(view, W, H, boar[i]['x'], boar[i]['y'])
                r['drawn_less_the_shake_less_the_state'] = [round(r['drawn_middle_less_the_shake'][0] - bx, 2), round(r['drawn_middle_less_the_shake'][1] - by, 2)]
            off = [max(abs(r['drawn_less_the_shake_less_the_state'][a] - rows[0]['drawn_less_the_shake_less_the_state'][a]) for r in rows) for a in (0, 1)]
            assert max(off) < SHAKE_PX, (win, way, 'the drawn Boar is not where the state and the shake say', off)
            with_shake = [max(abs(r['drawn_middle'][a] - place(view, W, H, boar[i]['x'], boar[i]['y'])[a] - (rows[0]['drawn_middle'][a] - place(view, W, H, boar[0]['x'], boar[0]['y'])[a])) for i, r in enumerate(rows)) for a in (0, 1)]
            n['ways'][way] = {'ticks': rows, 'the_boar_moves_in_the_drawn_picture_px': round(moved, 2), 'the_drawn_boar_strays_from_the_state_and_the_shake_px': [round(v, 2) for v in off], 'and_from_the_state_alone_px': [round(v, 2) for v in with_shake],
                              'mean_of_six': {key: round(sum(r[key] for r in rows) / len(rows), 3) for key in ('apart', 'ground_spread', 'out')}}
            # THE DECK FROM TICK TO TICK, on the bare stills, in the panel
            lums = [p22.lum_of(got[way]['bare'][i][2].crop(panel)) for i in range(6)]
            steps = [float(np.abs(lums[i + 1] - lums[i]).mean()) for i in range(5)]
            n['ways'][way]['the_deck_from_tick_to_tick'] = {'each': [round(v, 3) for v in steps], 'mean': round(sum(steps) / len(steps), 3), 'px_of_the_panel_that_move': [int((np.abs(lums[i + 1] - lums[i]) > 0).sum()) for i in range(5)]}
        # UNDER THE SHAKE: the ticks of --walk-then, the bare stills alone, in the same panel
        then = walk.get('then', [])
        assert len(then) >= 2, (win, 'no ticks under the shake (--walk-then)')
        assert [t['tick'] for t in then] == list(range(then[0]['tick'], then[0]['tick'] + len(then))), 'the ticks under the shake follow one another'
        for t in then:
            assert t['rider'] == ticks[0]['rider'] and max(abs(t['view'][key] - view[key]) for key in ('x', 'y', 'w', 'h')) * W / view['w'] < 0.01, (win, 'the knight or the view moved before the ticks under the shake')
            assert t['shake']['amplitudeL'] > 0 and (t['shake']['x'] or t['shake']['y']), (win, t['tick'], 'no shake at a tick that is to show it')
            assert t['bare']['shake'] == t['shake']
        n['under_the_shake'] = {'ticks': [t['tick'] for t in then], 'the_shake_moves_the_picture_px': [[round(-t['shake']['x'] * k, 2), round(-t['shake']['y'] * k, 2)] for t in then], 'ways': {}}
        for way, _ in WAYS:
            lums = [p22.lum_of(im.crop(panel)) for _, _, im in got[way]['then']]
            steps = [float(np.abs(lums[i + 1] - lums[i]).mean()) for i in range(len(lums) - 1)]
            assert min(steps) > 0, (win, way, 'two bare stills under the shake are equal in the panel')
            n['under_the_shake']['ways'][way] = {'each': [round(v, 3) for v in steps], 'mean': round(sum(steps) / len(steps), 3), 'files': [{'file': r['file'], 'sha256': r['sha256']} for _, r, _ in got[way]['then']]}
        for i in range(len(then)):
            assert p7.differ(got['a']['then'][i][2], got['c']['then'][i][2]).any(), (win, i, 'the two ways\' bare stills under the shake are equal')
        for i in range(6):
            d = p7.differ(got['a']['stills'][i][2], got['c']['stills'][i][2])
            inpanel = int(d[panel[1]:panel[3], panel[0]:panel[2]].sum())
            assert d.any() and inpanel, (win, i, '(a) and (c) are equal pixel for pixel')
            n['a_from_c'].append({'tick': ticks[i]['tick'], 'px_that_differ_in_the_still': int(d.sum()), 'px_that_differ_in_the_panel': inpanel})
            # the body is one picture on either paving: nearly the same px read back
            pa, pc = n['ways']['a']['ticks'][i]['px'], n['ways']['c']['ticks'][i]['px']
            assert abs(pa - pc) <= 0.15 * max(pa, pc), (win, i, pa, pc)
        numbers['windows'][win] = n
        numbers['tree'], numbers['browser'], numbers['drawing'], numbers['made_stills'] = fc['tree'], fc['browser'], fc['drawing'], fc['made']
        numbers['files'] = files(folder, fa, fc)
        cells.append((wname, win, pics, n))
    numbers['the_sheet_is_made_on'] = here
    numbers['moved_between_the_stills_tree_and_this_one'] = same_tree(numbers['tree'], here)
    subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'merge-base', '--is-ancestor', main_sha, numbers['tree']], cwd=HERE, check=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    numbers['the_tree_holds_main'] = main_sha
    dw, du = numbers['windows']['wide'], numbers['windows']['phoneUpright']
    fl = numbers['files']
    m6 = lambda n, w, key: n['ways'][w]['mean_of_six'][key]
    tt = lambda n, w: n['ways'][w]['the_deck_from_tick_to_tick']['mean']
    rng = lambda n, w, key: f"{min(r[key] for r in n['ways'][w]['ticks'])} to {max(r[key] for r in n['ways'][w]['ticks'])}"
    short = main_sha[:8]
    most = lambda n: max(max(abs(v[0]), abs(v[1])) for v in n['the_shake_moves_the_picture_px'])
    listed = lambda rows: '; '.join(f'{v[0]}, {v[1]}' for v in rows)
    if most(dw) == 0 and most(du) == 0:
        calm = ("AT THESE SIX TICKS THE SCENE'S SHAKE READS 0 in both windows: the camera stands still, and each window's six rows are one place of the deck. THE BARE DECK FROM TICK TO TICK "
                f"(the bare stills, the panel; the mean distance of the luminance, of 255, between a px at a tick and the same px at the next, the mean of the five steps): wide (a) {tt(dw, 'a')}, (c) {tt(dw, 'c')}; upright (a) {tt(du, 'a')}, (c) {tt(du, 'c')} "
                "(0 where nothing but the rules' bodies moves; over 0 where the knight's own sweep and its sparks cross the panel, as the pictures show).")
    else:
        calm = ("THE SHAKE IS ON at these ticks, as the game draws: the knight fights and the scene's own shake moves the whole picture from tick to tick (the camera goes by the scene's shake, the picture against it; in px, across then down: "
                f"wide {listed(dw['the_shake_moves_the_picture_px'])}; upright {listed(du['the_shake_moves_the_picture_px'])}).")
    us = lambda n, w: n['under_the_shake']['ways'][w]['mean']
    still = most(dw) == 0 and most(du) == 0
    stray = lambda n: max(n['ways']['c']['the_drawn_boar_strays_from_the_state_and_the_shake_px'])
    alone = lambda n: max(n['ways']['c']['and_from_the_state_alone_px'])
    if still:
        where = (f"ITS PLACE IS READ FROM THE DRAWN PICTURE TOO: the patch's middle, less the state's walk, stays within {stray(dw)} px (wide) and {stray(du)} px (upright) of its place at the first tick over the six (the Boar's own stride moves the patch's middle). "
                 "THE WALK, MEASURED on the drawn picture (the middle of the patch, first tick to last, along the way the state says it walks):")
    else:
        where = (f"THE SHAKE IS READ FROM THE DRAWN PICTURE TOO: the patch's middle, less the shake's move and less the state's walk, stays within {stray(dw)} px (wide) and {stray(du)} px (upright) of its place at the first tick over the six "
                 f"(less the walk alone it strays by {alone(dw)} and {alone(du)} px: the shake). THE WALK, MEASURED on the drawn picture (the middle of the patch, first tick to last, along the way the state says it walks; the shake of the two ticks is in it):")
    legend = [
        ('THE ORDER', "The lead, Dec 5, 12:51 AM MT, on the twenty-fourth sheet: \"PICKED: (c), yours. ... ONE small hand-in for T46 on T45's landed main (I name it): the six twins remade by make.py with (c) ... IN THAT HAND-IN'S SHEET, one thing this sheet could not show: "
         "a Boar Raider WALKING over (c) beside (a), tick by tick (six ticks), wide and upright, so that a body in motion on the sharper joints is seen and not guessed.\""),
        ('THE TWO WAYS (by script; NO TAKE)', f"(c) THE PICK, as this tree holds it: assets-src/floor-la1/make.py makes each quiet twin from its loud piece by ground.quiet: a soft blur of {fl['fine_px']} px parts the piece into THE LARGE and THE FINE, the large goes {fl['quiet']} of the way to the piece's own middle colour, "
         f"the fine (the joints' dark line, a stone's lit edge) is laid back whole. (a) AS RULED BEFORE (Dec 4, 4:00 PM MT): each px {fl['quiet']} of the way, the fine with it; laid here from six files under out/ (assets-src/floor-la1/offer_paving.py ruled) through the still tool's --offer; nothing of the tree is moved for it. "
         f"PROVED by this script: the six files (a) is laid from are that sum made anew here, px for px; the tree's six twins are way (c)'s, px for px; {fl['px_of_the_six_twins_that_differ_between_a_and_c']} px of the six differ between the two, alpha equal. The lay of the deck (cell, share, turns, alpha) is the same in both."),
        ('THE STILLS', f"The tree: agent/world-floors {numbers['tree']}; it holds main {main_sha} (T45 landed; PROVED: an ancestor), later than the 9:28 PM main, so the bodies are that main's. Made by {numbers['made_stills']} (and --offer for (a)); the land's pack laid anew under out/ by pipeline/art/pack.mjs from the tree's sources; LA1.5 (the first Bridge), seed 20261202, the page's own ride (NO COMMITTED REPLAY); then the knight stands and the rules alone move what moves. "
         f"{calm} "
         f"Ticks {dw['ticks'][0]} to {dw['ticks'][-1]} of each window's own ride (60 ticks are one second of the rules' clock as this tree's FACTS say: tick 208 is 3.47 s; six ticks are a tenth of a second). The browser {numbers['browser']}, its drawing {numbers['drawing']}. "
         f"PROVED by this script, for each window: both ways hold the same six ticks one after the other, one view (it moves by less than a hundredth of a px), one place of the knight and the same bodies of the rules at the same places; (a) and (c) are not equal pixel for pixel at any tick "
         f"(wide, tick {dw['ticks'][0]}: {dw['a_from_c'][0]['px_that_differ_in_the_still']} px of the still differ, {dw['a_from_c'][0]['px_that_differ_in_the_panel']} of the panel; upright: {du['a_from_c'][0]['px_that_differ_in_the_still']}, {du['a_from_c'][0]['px_that_differ_in_the_panel']}); "
         "a tick's still is not equal to the tick before in the Boar's box; no file the stills are drawn from moved between that tree and the one this sheet is made on. The dev page shows no interface."),
        ('THE BOAR', f"A BOAR RAIDER OF THE RULES' OWN (no stand-in), walking toward the knight. EACH WINDOW RIDES ITS OWN RIDE (MEASURED: the rules' bodies stand elsewhere in the upright phone's ride than in the wide window's at the same tick; why: UNKNOWN, not looked into), so each window follows its own Boar: "
         f"wide, the body the rules number {dw['the_boar']}, at {dw['the_boar_from_the_knight_L'][0]}, {dw['the_boar_from_the_knight_L'][1]} L from the knight at the first tick ({dw['bodies_of_the_rules']} bodies live); upright, the body numbered {du['the_boar']}, at {du['the_boar_from_the_knight_L'][0]}, {du['the_boar_from_the_knight_L'][1]} L ({du['bodies_of_the_rules']} live). It is READ BACK FROM THE DRAWN PICTURE at every tick: the px of that tick's still that differ from THAT TICK'S BARE STILL "
         f"(the same tick drawn from a copy of the state that holds no enemy; the rules' state is not touched and the scene is not shown the tick again, so the camera and the shake are the same in both: PROVED from the scene's own shake of the two pictures) by more than {p12.DIFFER} of 255 in a channel, the largest patch in one box about its walk (wide: columns {dw['box'][0]} to {dw['box'][2]}, rows {dw['box'][1]} to {dw['box'][3]}; upright: columns {du['box'][0]} to {du['box'][2]}, rows {du['box'][1]} to {du['box'][3]}); "
         f"PROVED: no other body of the rules and not the knight stands in or beside that box at any of the six ticks. {where} wide {dw['ways']['c']['the_boar_moves_in_the_drawn_picture_px']} px on (c), {dw['ways']['a']['the_boar_moves_in_the_drawn_picture_px']} on (a) "
         f"(the state says {dw['the_boar_moves_in_the_state_px']} px); upright {du['ways']['c']['the_boar_moves_in_the_drawn_picture_px']} px on (c), {du['ways']['a']['the_boar_moves_in_the_drawn_picture_px']} on (a) (the state: {du['the_boar_moves_in_the_state_px']}). "
         f"Of the px under the Boar {dw['ways']['c']['ticks'][0]['paving_under_the_body']} (wide, first tick) to {dw['ways']['c']['ticks'][-1]['paving_under_the_body']} (last) are paving (the px that differ between the two ways' bare stills of that tick); upright {du['ways']['c']['ticks'][0]['paving_under_the_body']} to {du['ways']['c']['ticks'][-1]['paving_under_the_body']}."),
        ('MEASURED ON THE STILLS (PNG, by this script; a row\'s numbers stand over it)', "As the twenty-fourth sheet measured the stand-ins: APART is the mean distance in CIELAB between a px of the body and the px of the deck it covers (from `walk bare`); THE GROUND'S SPREAD the mean distance of the box's bare px from their own mean colour; "
         f"OUT the share of the body's px that lie farther from the ground's mean colour than {p12.GROUND_PCT} of a hundred of the ground's own px. THE MEAN OF THE SIX TICKS: wide, (a) apart {m6(dw, 'a', 'apart')}, the ground's spread {m6(dw, 'a', 'ground_spread')}, OUT {m6(dw, 'a', 'out')}; (c) apart {m6(dw, 'c', 'apart')}, spread {m6(dw, 'c', 'ground_spread')}, OUT {m6(dw, 'c', 'out')}. "
         f"Upright, (a) apart {m6(du, 'a', 'apart')}, spread {m6(du, 'a', 'ground_spread')}, OUT {m6(du, 'a', 'out')}; (c) apart {m6(du, 'c', 'apart')}, spread {m6(du, 'c', 'ground_spread')}, OUT {m6(du, 'c', 'out')}. OUT from tick to tick: wide (a) {rng(dw, 'a', 'out')}, (c) {rng(dw, 'c', 'out')}; upright (a) {rng(du, 'a', 'out')}, (c) {rng(du, 'c', 'out')}. "
         f"THE DECK ITSELF UNDER THE KNIGHT'S BLOWS (NOT SHOWN on this sheet; the same rides, ticks {dw['under_the_shake']['ticks'][0]} to {dw['under_the_shake']['ticks'][-1]}, the bare stills, the same panel): each blow of the knight shakes the whole picture "
         f"(the scene's shake moves it by, in px across then down, wide {listed(dw['under_the_shake']['the_shake_moves_the_picture_px'])}; upright {listed(du['under_the_shake']['the_shake_moves_the_picture_px'])}), and the deck's px change with it. "
         f"The mean distance of the luminance (of 255) between a px at a tick and the same px at the next, the mean of the steps: wide (a) {us(dw, 'a')}, (c) {us(dw, 'c')}; upright (a) {us(du, 'a')}, (c) {us(du, 'c')}: the sharper joints change more where the picture shakes."),
        ('WHAT IS SEEN', seen),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', "NO NEW TAKE. The paving is the kept WORKING take assets-src/floor-la1/original/floor_decals_t6.png (generated, model gpt_image_2_6_flare; the decals: 6 takes made, 3 in use; 0 approved; assets-src/floor-la1/RECIPE.md), cut into six pieces by script; both ways are made from those six by script. "
         f"The ground and the flowers are the floor's kept working takes as the tree holds them; the knight and the Boar are their painters' pictures as main {short} packs them. Nothing here is approved: what Brandon has not seen is not approved."),
        ('THE MARGINS', f"Each row is one tick; the tick stands over it. FIRST AND SECOND: the still at 100 percent, not scaled, on (a) and on (c): the same box in every row ({PANEL['w_L']} L wide, from {PANEL['over_L']} L over the Boar's feet at the first tick to {PANEL['under_L']} L under them; "
         f"wide: columns {dw['panel'][0]} to {dw['panel'][2]}, rows {dw['panel'][1]} to {dw['panel'][3]}; upright: columns {du['panel'][0]} to {du['panel'][2]}, rows {du['panel'][1]} to {du['panel'][3]}). THIRD AND FOURTH: the Boar's box at {ZOOM}00 percent, nearest px, on (a) and on (c): the same box in every row. "
         "THE TICKS in the margin over each 300 percent panel: GREY, the column of the drawn Boar's middle at the first tick; RED, its column at this row's tick: the red tick leaves the grey one as the Boar walks" + ('.' if still else ', and goes to and fro with the shake (a row\'s line names the column less the shake).')),
        ('NOT SHOWN', "The stills under the shake (measured above, not laid on the sheet: a still cannot show a flicker); more than a tenth of a second of the walk (six ticks, as ordered: a whole stride is longer); the iPad and the sideways phone; a Hound walking (LA1.5 brings Boar Raiders alone in this ride's first 24 s); a crowd of the late ride; the deck under the other four lands' light; the walk in motion (a sheet holds stills)."),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    pad, gap, top = 28, 12, 84
    cell_w = max(pics['a'][0][0].width for _, _, pics, _ in cells)
    inset_w = max(pics['a'][0][1].width for _, _, pics, _ in cells)
    W = pad + 2 * cell_w + 2 * inset_w + 3 * gap + pad
    text_w = W - 2 * pad
    title = f"Dusk Knight: land 1, TWENTY-SIXTH SHEET: A BOAR RAIDER WALKING OVER THE BRIDGE'S PAVING, way (c) beside way (a), six ticks one after the other; the tree holds main {short} (T45 landed); the wide window and the upright phone"
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. No new take. Way (c) is the lead's pick and what this tree's make.py makes; way (a) is laid beside it for this sheet alone."
    rows_h = sum(6 * (top + max(pics['a'][0][0].height, pics['a'][0][1].height) + 14) + 74 for _, _, pics, _ in cells)
    height = pad + p7.head_height(title, under, text_w) + p23.lay_legend(None, legend, pad, 0, text_w) + 20 + rows_h + 140 + 2 * pad
    sheet = Image.new('RGB', (W, height), PAPER)
    dr = ImageDraw.Draw(sheet)
    y = p7.head(dr, pad, pad, title, under, text_w)
    y = p23.lay_legend(dr, legend, pad, y, text_w) + 20
    xs = (pad, pad + cell_w + gap, pad + 2 * cell_w + 2 * gap, pad + 2 * cell_w + 3 * gap + inset_w)
    for wname, win, pics, n in cells:
        dr.text((pad, y), f"LA1.5, THE BRIDGE'S DECK: {wname}", font=font(22, True), fill=INK); y += 36
        for x, label in zip(xs, ('(a) AS RULED BEFORE, 100 percent', '(c) THE PICK, 100 percent', f'(a), the Boar at {ZOOM}00 percent', f'(c), the Boar at {ZOOM}00 percent')):
            dr.text((x, y), label, font=font(16, True), fill=INK)
        y += 38
        first = {way: n['ways'][way]['ticks'][0]['drawn_middle'][0] for way, _ in WAYS}
        less = lambda r: '' if still else f" (less the shake {r['drawn_middle_less_the_shake'][0]})"
        for i in range(6):
            ra, rc = n['ways']['a']['ticks'][i], n['ways']['c']['ticks'][i]
            dr.text((pad, y), f"TICK {ra['tick']}", font=font(17, True), fill=INK)
            dr.text((pad + 110, y), f"(a): the Boar's middle at column {ra['drawn_middle'][0]}{less(ra)}; apart {ra['apart']}, the ground's spread {ra['ground_spread']}, OUT {ra['out']}", font=font(16), fill=INK)
            dr.text((pad + 110, y + 22), f"(c): the Boar's middle at column {rc['drawn_middle'][0]}{less(rc)}; apart {rc['apart']}, the ground's spread {rc['ground_spread']}, OUT {rc['out']}", font=font(16), fill=INK)
            if i:
                ta, tc = n['ways']['a']['the_deck_from_tick_to_tick']['each'][i - 1], n['ways']['c']['the_deck_from_tick_to_tick']['each'][i - 1]
                more = f"; the bare deck from the tick before, in the panel: (a) {ta}, (c) {tc}"
            else: more = ''
            sx, sy = n['the_shake_moves_the_picture_px'][i]
            dr.text((pad + 110, y + 44), (f"the scene's shake reads 0{more}" if still else f"the shake moves the picture by {sx} px across, {sy} px down{more}"), font=font(16), fill=DIM)
            y += top
            for j, (way, _) in enumerate(WAYS):
                sheet.paste(pics[way][i][0], (xs[j], y))
                sheet.paste(pics[way][i][1], (xs[2 + j], y))
                r = n['ways'][way]['ticks'][i]
                for col, ink in ((first[way], DIM), (r['drawn_middle'][0], RED)):
                    mx = xs[2 + j] + int(round((col - n['box'][0]) * ZOOM))
                    dr.line([(mx, y - MARK - 2), (mx, y - 3)], fill=ink, width=2)
            y += max(pics['a'][i][0].height, pics['a'][i][1].height) + 14
        y += 24
    for ln in wrap(dr, p7.CLOSING, font(22, True), text_w): dr.text((pad, y), ln, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    out = p7.save(sheet, f"Dusk Knight - Working - A Boar Raider walking over the Bridge's paving, way (c) beside way (a), six ticks, the tree holds main {short} - twenty-sixth sheet", numbers, 'twenty-sixth-sheet.json')
    print(json.dumps(out))
    for win in ('wide', 'phoneUpright'):
        n = numbers['windows'][win]
        print(win, 'box', n['box'], 'panel', n['panel'], 'paving of the box', n['paving_of_the_box'], 'state px', n['the_boar_moves_in_the_state_px'])
        for way in ('a', 'c'):
            print(' ', way, n['ways'][way]['the_boar_moves_in_the_drawn_picture_px'], n['ways'][way]['mean_of_six'], [(r['px'], r['drawn_middle'][0], r['apart'], r['ground_spread'], r['out']) for r in n['ways'][way]['ticks']])


if __name__ == '__main__':
    main()
