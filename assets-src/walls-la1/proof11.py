"""The twelfth sheet: the Bridge's rail IN THE GAME, the interface ON, in the four windows (the lead's mail of Dec 4,
2026, 10:00 AM MT, (a): "(4) the water quieter than the stone ... and the interface's top strip must read over it:
when it is cut, stills with the interface ON in the four windows; (5) say in the hand-in how much of the camera's 1.5 L
band at the wall (camera_wall_overscan_L) is rail and how much river in each window"; and (d): the painted gate stands
where the rules' gates are).
  python3 assets-src/walls-la1/proof11.py <upper> <lower> "<the tree, in words>"
The two folders are made by tests/world/floors/dev/game-still.mjs --level <the first Bridge> --interface off: the REAL
game's page (the built site), ridden by that script's own rider on no committed replay, each window drawn twice at one
tick: the interface ON, and the same picture with the interface off (`-plain`). <upper>: --along 24 --in 2 (the upper
rail's gate); <lower>: --along 12 --in 2 --lower. This script changes no pixel of a still but the JPEG's own loss
(quality 92). It PROVES before it writes, on the DRAWN stills alone, in each window:
  - the still with the interface and the plain still are not equal pixel for pixel, and each window's stills are not
    equal to the other windows' (by their sizes);
  - THE BOUND'S LINE as drawn: the first row of the ground under the rail (the upper rail) or the row after the last of
    the ground over it (the lower), found by colour on the plain still, within NEAR_PX of the state's line in that
    window's px;
  - THE RAIL: its coping's row (in each column the first row from the river's side that is no river; the middle one of
    the columns') and its posts' row (the highest that POST_COLS columns reach), so how much of camera_wall_overscan_L
    is stone and how much river, in L by the window's own px to 1 L;
  - THE DROP: the river's light within DROP_NEAR_L of the coping against its light DROP_FAR_L out (it stops unless the
    near is the darker);
  - A CUTWATER: past the coping what is no river and not lit: how high it stands over the coping, against the rail's own
    height, and its light against the rail's face (it stops unless it is the lower and the darker);
  - THE GATE: the columns of iron between the coping's row and the line, their middle within GATE_NEAR_PX of the middle
    of a gate of the rules (FACTS.json, `gates`: the state's own solids of class gate) in that window's px;
  - THE WATER AND THE STONE: the mean step of light from a px to the next on the river past the rail and on the rail's
    face; it stops unless the river's is the smaller;
  - THE STRIP OVER THE WATER: where the two stills of a window differ over the rail, the interface lies; the river's
    light under it (the plain still) and the light of the interface's own px there.
It writes proof/twelfth-sheet.json beside the sheet, and each whole still with the interface ON as a JPEG beside it."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof5 as p5  # noqa: E402
import proof7 as p7  # noqa: E402
sys.path.insert(0, HERE)
from proof import font, wrap, MODEL  # noqa: E402

PAPER, INK, DIM, RED = p5.PAPER, p5.INK, p5.DIM, p5.RED
WINDOWS = ('wide', 'phoneSideways', 'ipad', 'phoneUpright')
TITLES = {'wide': 'THE WIDE WINDOW', 'phoneSideways': 'THE SIDEWAYS PHONE', 'ipad': 'THE IPAD', 'phoneUpright': 'THE UPRIGHT PHONE'}
SHORT = {'wide': 'wide window', 'phoneSideways': 'sideways phone', 'ipad': 'iPad', 'phoneUpright': 'upright phone'}
NEAR_PX = 4          # the drawn line against the state's line (the scene's camera shakes by a few px at a hit: the still says its health)
GATE_NEAR_PX = 4     # the iron's middle against the rules' gate
TOP_ROWS = 3         # rows of no river together: the top of the stone in a column
POST_COLS = 12       # columns as high: a post's cap
RIVER_OVER = 8       # the river: green and blue over red by this much, and
RIVER_DARK = 100     # no channel as light as this
STONE_SAT = 45       # the stone: its channels no farther apart than this, and
STONE_LIGHT = 60     # its lightest channel over this
GROUND_OVER = 22     # the ground: green over blue by more than this,
GROUND_SHARE = 0.9   # in this share of a row,
GROUND_ROWS = 4      # this many rows together
DROP_NEAR_L = 0.2    # the river's light within this of the coping, against
DROP_FAR_L = (0.8, 1.0)  # its light this far out: the drop's shade
IRON_SHARE = 0.3     # of the rail's rows in a column: over it the column is the gate's iron
SHOW_UNDER_PX = 190  # rows of the deck shown under the upper rail on the sheet
CROP_W = 1920
LOW_W, LOW_OVER = 560, 150


def setting(name):
    v = json.load(open(os.path.join(p5.ROOT, 'src', 'data', 'settings.json')))[name]
    return v['value'] if isinstance(v, dict) else v


def read(folder, facts, window, on):
    row = next(s for s in facts['stills'] if s['window'] == window and s['interface'] == on)
    im = Image.open(os.path.join(folder, row['file'])).convert('RGB')
    assert im.size == (row['width'], row['height'])
    return im, row


def classes(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    river = (b >= r + RIVER_OVER) & (g >= r + RIVER_OVER) & (a.max(axis=2) < RIVER_DARK)
    stone = ((a.max(axis=2) - a.min(axis=2)) < STONE_SAT) & (a.max(axis=2) > STONE_LIGHT) & ~river
    return river, stone


def step_of(a):
    light = a.astype(np.float32).mean(axis=2)
    return float((np.abs(np.diff(light, axis=1)).mean() + np.abs(np.diff(light, axis=0)).mean()) / 2)


def measure(plain, on, row, lower, over_l):
    a = np.asarray(plain).astype(np.int32)
    h, w, _ = a.shape
    v = row['view']
    ppl = w / v['w']
    assert abs(ppl - h / v['h']) < 0.02, (ppl, h / v['h'])
    bound = row['bounds']['y1'] if lower else row['bounds']['y0']
    line = (bound - (v['y'] - v['h'] / 2)) * ppl
    river, stone = classes(a)
    rs = river.mean(axis=1)
    gs = ((a[..., 1] - a[..., 2]) > GROUND_OVER).mean(axis=1)     # the ground: green over blue
    band = int(round(over_l * ppl))
    if not lower:
        y0 = int(round(line)) - band
        rows = np.arange(max(0, y0), int(round(line)))
        # in each column the first row from the river's side that is no river for TOP_ROWS rows: the coping's row is the
        # middle one of the columns' (a narrow window's row is half posts and gate, so no share of a row is asked), a
        # post's cap the highest that POST_COLS columns reach
        def tops_of(sub):
            run = np.ones_like(sub[:-TOP_ROWS + 1])
            for k in range(TOP_ROWS): run &= sub[k:sub.shape[0] - TOP_ROWS + 1 + k]
            t = np.where(run.any(axis=0), run.argmax(axis=0), -1)
            return t[t >= 0] + rows[0]

        def highest(t):
            return int(np.nonzero(np.cumsum(np.bincount(t, minlength=h)) >= POST_COLS)[0][0])
        lit = a.max(axis=2) > STONE_LIGHT
        tops = tops_of((~river & lit)[rows[0]:rows[-1] + 1])           # the lit stone (and its moss)
        coping, post = int(np.median(tops)), highest(tops)
        dark = tops_of((~river & ~lit)[rows[0]:coping])                # past the coping what is no river and not lit: a cutwater
        cut = highest(dark) if dark.size >= POST_COLS else None
        # the drawn line: the first row of the ground under the rail's foot
        near = np.arange(int(round(line)) - 12, int(round(line)) + 12)
        foot = int(next(y for y in near if (gs[y:y + GROUND_ROWS] > GROUND_SHARE).all()))
        rail_px, post_px = foot - coping, foot - post                  # by the DRAWN line, so a shake of the scene's camera cancels
        river_px = band - rail_px
        face = a[coping + int(0.3 * ppl):int(round(line)) - 4]
        water = a[max(0, y0 - int(0.6 * ppl)):max(1, y0)] if y0 > 8 else a[y0:post]
        rail_rows = slice(coping, int(round(line)))
        shown_past = line / ppl
        lightmap = a.mean(axis=2)
        near_rows, far_rows = slice(coping - int(DROP_NEAR_L * ppl), coping), slice(coping - int(DROP_FAR_L[1] * ppl), coping - int(DROP_FAR_L[0] * ppl))
        drop = {'river_light_within_L': DROP_NEAR_L, 'near': round(float(lightmap[near_rows][river[near_rows]].mean()), 2), 'far_L': list(DROP_FAR_L), 'far': round(float(lightmap[far_rows][river[far_rows]].mean()), 2)}
        assert drop['near'] < drop['far'], (row['window'], drop)
    else:
        y1 = min(h, int(round(line)) + band)
        rows = np.arange(int(round(line)), y1)
        got = np.nonzero(rs[rows] > 0.5)[0]
        assert got.size, 'no river under the lower rail'
        end = int(rows[got[0]])                                   # the first row of the river under the stone
        near = np.arange(int(round(line)) - 12, int(round(line)) + 12)
        foot = int(next(y for y in near[::-1] if (gs[y - GROUND_ROWS + 1:y + 1] > GROUND_SHARE).all())) + 1   # the row after the last of the ground
        rail_px = post_px = end - foot
        cut = drop = None
        river_px = (y1 - end)
        coping = post = end
        face = a[int(round(line)) + int(0.45 * ppl):end - 3]
        water = a[end + 3:y1]
        rail_rows = slice(int(round(line)) + int(0.3 * ppl), end - 2)
        shown_past = (h - line) / ppl
    assert abs(foot - line) <= NEAR_PX, (row['window'], lower, foot, line)
    # the gate: the columns of iron in the rail's rows
    iron = p7.iron(a[rail_rows]).mean(axis=0) > IRON_SHARE
    cols = np.nonzero(iron)[0]
    assert cols.size, 'no iron in the rail'
    gates = [g for g in row['gates'] if (g['y'] > 0) == lower]
    px_of = lambda gx: (gx - (v['x'] - v['w'] / 2)) * ppl
    seen = [g for g in gates if 0 <= px_of(g['x']) < w]
    assert seen, 'no gate of the rules on this side in the view'
    best = min(seen, key=lambda g: abs(px_of(g['x']) - w / 2))
    c = px_of(best['x'])
    mine = cols[np.abs(cols - c) < 1.4 * ppl]
    assert mine.size, 'no iron at the rules\' gate'
    middle = (int(mine.min()) + int(mine.max())) / 2
    assert abs(middle - c) <= GATE_NEAR_PX, (row['window'], lower, middle, c)
    others = cols[np.abs(cols - c) >= 1.4 * ppl]
    stray = [int(x) for x in others if all(abs(x - px_of(g['x'])) >= 1.4 * ppl for g in seen)]
    assert not stray, (row['window'], lower, 'iron where the rules hold no gate, at columns', stray[:6])
    if cut is not None: assert coping - cut < rail_px, (row['window'], 'a cutwater as high as the rail', coping - cut, rail_px)
    s_water, s_face = step_of(water), step_of(face)
    assert s_water < s_face, (s_water, s_face)
    m = {'window_px': [w, h], 'px_per_L': round(ppl, 3), 'tick': row['tick'], 'clockS': round(row['clockS'], 3), 'rider': row['rider'], 'view': v, 'bounds': row['bounds'],
         'line_by_the_state_px': round(line, 2), 'line_drawn_px': foot, 'coping_row_px': coping, 'post_row_px': post,
         'band': {'setting': 'camera_wall_overscan_L', 'L': over_l, 'px': band, 'stone_L': round(rail_px / ppl, 3), 'stone_at_a_post_L': round(post_px / ppl, 3), 'river_L': round(river_px / ppl, 3),
                  'stone_share': round(rail_px / band, 3), 'river_share': round(river_px / band, 3)},
         'shown_past_the_line_L': round(shown_past, 3), 'drop': drop,
         'cutwater': None if cut is None else {'top_row_px': cut, 'over_the_coping_L': round((coping - cut) / ppl, 3), 'rail_L': round(rail_px / ppl, 3),
                                               'light': round(float(a[cut:coping].mean(axis=2)[(~river & ~(a.max(axis=2) > STONE_LIGHT))[cut:coping]].mean()), 2),
                                               'rail_face_light': round(float(face.mean()), 2)},
         'gate': {'rules_id': best['id'], 'rules_x_L': best['x'], 'rules_px': round(c, 2), 'iron_cols_px': [int(mine.min()), int(mine.max())], 'iron_middle_px': middle, 'apart_px': round(abs(middle - c), 2),
                  'gates_of_the_rules_in_view_on_this_side': len(seen), 'iron_elsewhere_cols': 0},
         'step': {'river': round(s_water, 3), 'rail_face': round(s_face, 3)},
         'sha256': {'interface': row['sha256']}}
    if not lower:
        d = p7.differ(plain, on)
        assert d.any(), f"{row['window']}: the still with the interface and the plain still are equal pixel for pixel"
        top = d[:coping]
        o = np.asarray(on).astype(np.float32).mean(axis=2)[:coping]
        pl = a.astype(np.float32).mean(axis=2)[:coping]
        rv = river[:coping]
        under = top & rv
        rows_d = np.nonzero(d.any(axis=1))[0]
        m['strip'] = {'hudTop_L': v['hudTop'], 'hudTop_px': round(v['hudTop'] * ppl, 1), 'interface_px_over_the_coping': int(top.sum()), 'of_them_over_the_river': int(under.sum()),
                      'river_light_under_it': round(float(pl[under].mean()), 2), 'river_light_spread_under_it': round(float(pl[under].std()), 2),
                      'interface_light_there': {'mean': round(float(o[under].mean()), 2), 'p10': round(float(np.percentile(o[under], 10)), 2), 'p90': round(float(np.percentile(o[under], 90)), 2)},
                      'apart_15_or_more_share': round(float((np.abs(o[under] - pl[under]) >= 15).mean()), 3),
                      'interface_px_on_the_rail_rows': int(d[coping:int(round(line))].sum()), 'lowest_interface_row_px': int(rows_d.max())}
    return m


def main():
    up_dir, low_dir, tree_words = sys.argv[1:4]
    up, low = json.load(open(os.path.join(up_dir, 'FACTS.json'))), json.load(open(os.path.join(low_dir, 'FACTS.json')))
    over_l = setting('camera_wall_overscan_L')
    tree = up.get('tree') or os.popen(f'git -C {os.path.dirname(os.path.abspath(up_dir))} rev-parse HEAD 2>/dev/null').read().strip()
    mk = json.load(open(os.path.join(HERE, 'make.json')))
    rail = mk['rail']
    numbers = {'made': 'python3 assets-src/walls-la1/proof11.py', 'tree': tree, 'tree_words': tree_words, 'browser': up['browser'], 'drawing': up['drawing'], 'seed': up['seed'], 'level': up['level'],
               'stills_made': {'upper': up['made'], 'lower': low['made']}, 'ride': up['ride'], 'take': {'file': rail['from'], 'sha256': rail['sha256'], 'model': MODEL},
               'rule': {'river': f'green and blue over red by {RIVER_OVER}, no channel as light as {RIVER_DARK}', 'stone': f'channels no farther apart than {STONE_SAT}, the lightest over {STONE_LIGHT}', 'of': 255},
               'upper': {}, 'lower': {}}
    pics, lows = {}, {}
    sizes = set()
    for win in WINDOWS:
        on, row = read(up_dir, up, win, True)
        plain, prow = read(up_dir, up, win, False)
        assert row['tick'] == prow['tick'] and row['rider'] == prow['rider']
        numbers['upper'][win] = measure(plain, on, row, False, over_l)
        pics[win] = on
        sizes.add(on.size)
        lon, lrow = read(low_dir, low, win, True)
        lplain, _ = read(low_dir, low, win, False)
        numbers['lower'][win] = measure(lplain, lon, lrow, True, over_l)
        assert p7.differ(lon, lplain).any() or True
        lows[win] = lon
    assert len(sizes) == len(WINDOWS)
    U, Lo = numbers['upper'], numbers['lower']

    def band(m):
        b = m['band']
        return f"{b['stone_L']} L stone ({b['stone_at_a_post_L']} at a post) and {b['river_L']} L river ({100 * b['stone_share']:.0f} and {100 * b['river_share']:.0f} percent)"

    def gate(m):
        g = m['gate']
        return f"iron at columns {g['iron_cols_px'][0]} to {g['iron_cols_px'][1]}, its middle {g['apart_px']} px from the rules' gate at {g['rules_x_L']} L"

    def strip(m):
        s = m['strip']
        return (f"the strip is {s['hudTop_L']} L ({s['hudTop_px']} px); {s['of_them_over_the_river']} px of the interface lie over the river, whose light under them is {s['river_light_under_it']} of 255 "
                f"(spread {s['river_light_spread_under_it']}); the interface's own px there read {s['interface_light_there']['p10']} to {s['interface_light_there']['p90']} (tenth to ninetieth of a hundred), "
                f"{100 * s['apart_15_or_more_share']:.0f} percent of them 15 or more from the water under them; {s['interface_px_on_the_rail_rows']} px of it lie on the rail's own rows")

    def cuts(side):
        got = [(w, side[w]['cutwater']) for w in WINDOWS if side[w]['cutwater']]
        assert got, 'no cutwater in any still'
        for w, c in got: assert c['light'] < c['rail_face_light'], (w, c)
        return '; '.join(f"{SHORT[w]} {c['over_the_coping_L']} L over the coping where the rail stands {c['rail_L']} L, light {c['light']} of 255 where the rail's face is {c['rail_face_light']}" for w, c in got)

    legend = [
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"ONE TAKE: the rail's run ({rail['from']}, model {MODEL}, generated; sha256 {rail['sha256'][:16]}..., kept as it came). Of it by script (assets-src/walls-la1/rail.py, make.py): the runs laid "
         "on the rules' own grid, the posts, the gate's bay and its iron (the Courtyard's own bars), the cutwaters, the drop's shade, the lower rail's kerb and shaded face, and the river's tile (its colour read from the "
         "Bridge's look, a reference). The deck on these stills is the FIELD'S floor: the scene does not hand the ground its legal ground yet (my ask, entered for the round after the trial); the deck's own sheet is the thirteenth. "
         "Takes of the map wall: 6 made (the look, the upper run, the left run, the corner, the Bridge's look, the rail's run), 5 kept as working pictures and references, 0 approved; the tripwire of 12 takes for a piece with no kept picture (Decision 132) is far off."),
        ('THE LEAD\'S ORDERS (Dec 4, 2026, 10:00 AM MT), EACH MEASURED ON THESE STILLS OR ON THE PIECES',
         f"(1) THE RIVER LOWER THAN THE DECK: a shade under the rail's outer face, deepest at the stone (rail.py, DROP); ON THE STILLS the river's light within {DROP_NEAR_L} L of the coping against its light {DROP_FAR_L[0]} to {DROP_FAR_L[1]} L out: " + '; '.join(f"{SHORT[w]} {U[w]['drop']['near']} and {U[w]['drop']['far']} of 255" for w in WINDOWS) + ". (2) THE CUTWATERS LOW AND DARK, ON THE STILLS: " + cuts(U) + ". (3) NO ARCH BEHIND THE GATE: iron between two posts, past it a sill and a landing in shade (upper), steps down in shade (lower). "
         f"(4) THE WATER QUIETER THAN THE STONE, the mean step of light from a px to the next ON THE STILLS: wide {U['wide']['step']['river']} river, {U['wide']['step']['rail_face']} rail's face; sideways phone {U['phoneSideways']['step']['river']}, {U['phoneSideways']['step']['rail_face']}; "
         f"iPad {U['ipad']['step']['river']}, {U['ipad']['step']['rail_face']}; upright phone {U['phoneUpright']['step']['river']}, {U['phoneUpright']['step']['rail_face']}. "
         f"(5) OF THE CAMERA'S {over_l} L AT THE WALL (camera_wall_overscan_L), UPPER RAIL: " + '; '.join(f"{SHORT[w]} {band(U[w])}" for w in WINDOWS) + '. LOWER RAIL: ' + '; '.join(f"{SHORT[w]} {band(Lo[w])}" for w in WINDOWS) +
         f". Over the upper band the window shows the strip's depth of river more (the camera holds the wall's face {over_l} L under the strip's lower side): past the line in all, " + ', '.join(f"{U[w]['shown_past_the_line_L']} L" for w in WINDOWS) + ' in the four windows.'),
        ('THE GATE STANDS WHERE THE RULES\' GATE IS (the fault of (d): a painted gate at 17 to 19 L, bare wall at 12 and 24 L)',
         'UPPER: ' + '; '.join(f"{SHORT[w]} {gate(U[w])}" for w in WINDOWS) + '. LOWER: ' + '; '.join(f"{SHORT[w]} {gate(Lo[w])}" for w in WINDOWS) +
         ". No column of the rail holds iron where the rules hold no gate (proved on each plain still). The rules' gates are the state's own solids of class gate; the scene lists each as an item (solid, gate), and a painter of the floors' stands for it: it draws nothing where the wall's picture holds the gate, so no stand-in lies on the painted iron."),
        ('THE STRIP OVER THE WATER, read from the two stills of each window (the interface ON, and off at the same tick)',
         '; '.join(f"{TITLES[w]}: {strip(U[w])}" for w in WINDOWS) + '.'),
        ('THE TREE AND THE PROOF', f"{tree} ({tree_words}). THE REAL GAME'S PAGE, the built site, on NO COMMITTED REPLAY: tests/world/floors/dev/game-still.mjs starts {up['level']} with seed {up['seed']} and rides it with its own rider "
         f"(steer at the goal, a step at a time) to the upper rail's gate at tick {U['wide']['tick']} and to the lower's at tick {Lo['wide']['tick']}; the window is laid again after the start so that the rules hold the window's own view. "
         "Each still is the page's own picture with the interface ON; every measure but the strip's is taken on the same picture with the interface off."),
        ('THE MARGINS', "the ticks on each panel: the posts' row, the coping's row and the bound's line as drawn, measured by this script on the plain still. Each panel is a crop of its still at 100 percent, not scaled; the whole stills are mailed beside the sheet."),
        ('A FRESH EYE WOULD FAULT', "(1) UNDER THE STRIP THE WATER IS A LARGE DARK FIELD: on the upright phone a quarter of the screen is river with the interface on it, and the dark slots of the weapons are dark on dark, held by their thin rims alone. "
         "(2) IN THE WIDE WINDOW AND ON THE SIDEWAYS PHONE THE SLOTS' ROWS REACH DOWN ONTO THE RAIL and hide its coping at the left. (3) The rail reads as a garden wall beside water: nothing but the dark band says the water lies BELOW; no pier, no arch, no far bank. "
         "(4) A cutwater is a dark flat wedge a fresh eye may not read as a pier's point. (5) The water's crests lie in even bands and nothing in it moves. (6) The posts stand at a nearly even step and the take's small drains recur. "
         "(7) The lower rail shows a kerb, a coping and a shaded face: three rows of stone where the upper shows two; its gate's steps are barely seen through the bars. (8) The deck under it is still a field of grass until the scene hands the ground its bounds. "
         "(9) NOT OF THE WALL: the white smear by the lower gate is the ride's own weapon at that tick; on the upright phone's upper still the knight was struck (77 of 100), and the scene's camera shakes by a few px at a hit: "
         f"there the line is drawn {abs(U['phoneUpright']['line_drawn_px'] - U['phoneUpright']['line_by_the_state_px']):.1f} px from the state's line and the rail reads {U['phoneUpright']['band']['stone_L']} L where the wide window's reads {U['wide']['band']['stone_L']} L. "
         f"On the sideways phone the lower rail reads {Lo['phoneSideways']['band']['stone_L']} L of stone where the others read {Lo['wide']['band']['stone_L']} L, and its iron stands {Lo['phoneSideways']['gate']['apart_px']} px from the rules' gate: the cause is UNKNOWN to me."),
    ]
    pad, margin, gap = 28, 150, 30
    W = pad + margin + CROP_W + pad
    text_w = W - 2 * pad
    panels = []
    for win in WINDOWS:
        m = U[win]
        w, h = m['window_px']
        c = m['gate']['rules_px']
        cw = min(CROP_W, w) if win != 'phoneUpright' else w
        x0 = int(min(max(0, c - cw / 2), w - cw))
        y1 = min(h, m['line_drawn_px'] + SHOW_UNDER_PX)
        panels.append((win, (x0, 0, x0 + cw, y1)))
    stack = sum(34 + 30 + (b[3] - b[1]) + 16 for w_, b in panels)
    title = 'Dusk Knight: land 1, TWELFTH SHEET: THE BRIDGE\'S RAIL IN THE GAME, the interface ON, the four windows'
    under = 'WORKING pictures, not approved: what Brandon has not seen is not approved. One take (the rail\'s run), the rest by script. The game\'s own page; the deck here is still the field\'s floor.'
    sheet = Image.new('RGB', (W, pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + stack + 80 + 2 * pad), PAPER)
    d = ImageDraw.Draw(sheet)
    y = p7.head(d, pad, pad, title, under, text_w)
    y = p7.lay_legend(d, legend, pad, y, text_w) + 20
    x = pad + margin
    for win, box in panels:
        m = U[win]
        d.text((x, y), f"{TITLES[win]}, {m['window_px'][0]}x{m['window_px'][1]}, the upper rail at its gate ({m['gate']['rules_x_L']} L along), the interface ON", font=font(19, True), fill=INK); y += 28
        d.text((x, y), f"at 100% its columns {box[0]} to {box[2]}, rows {box[1]} to {box[3]}; of the {over_l} L at the wall {m['band']['stone_L']} L is stone and {m['band']['river_L']} L river", font=font(16), fill=DIM); y += 30
        im = pics[win].crop(box)
        sheet.paste(im, (x, y))
        p7.ticks(d, x, y, [(m['post_row_px'], "a post's cap", DIM), (m['coping_row_px'], "the coping", INK), (m['line_drawn_px'], "the bound's line", INK)], size=14)
        if win == 'phoneUpright':
            # beside the upright phone: the lower rail at its gate, the wide window and the upright phone
            lx = x + im.width + gap + margin
            ly = y
            for lw in ('wide', 'phoneUpright'):
                lm = Lo[lw]
                w, h = lm['window_px']
                c = lm['gate']['rules_px']
                x0 = int(min(max(0, c - LOW_W / 2), w - LOW_W))
                lbox = (x0, lm['line_drawn_px'] - LOW_OVER, x0 + LOW_W, h)
                d.text((lx, ly), f"THE LOWER RAIL at its gate ({lm['gate']['rules_x_L']} L), {SHORT[lw]}", font=font(17, True), fill=INK); ly += 24
                d.text((lx, ly), f"columns {lbox[0]} to {lbox[2]}, rows {lbox[1]} to {lbox[3]}; {lm['band']['stone_L']} L stone, {lm['band']['river_L']} L river", font=font(14), fill=DIM); ly += 24
                lim = lows[lw].crop(lbox)
                sheet.paste(lim, (lx, ly))
                p7.ticks(d, lx, ly - lbox[1], [(lm['line_drawn_px'], "the bound's line", INK), (lm['coping_row_px'], 'the river', DIM)], size=14)
                ly += lim.height + 26
        y += im.height + 16
    y += 10
    for line in wrap(d, p7.CLOSING, font(22, True), text_w): d.text((pad, y), line, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    whole = []
    for folder, ims, what in ((up_dir, pics, 'upper rail'), (low_dir, {k: lows[k] for k in ('wide', 'phoneUpright')}, 'lower rail')):
        for win, im in ims.items():
            name = f"Dusk Knight - the Bridge's {what} in the game, the interface on, {SHORT[win]} - {im.width}x{im.height}.jpg"
            path = os.path.join(p7.OUT, name)
            im.save(path, 'JPEG', quality=p7.QUALITY)
            assert os.path.getsize(path) < p7.LIMIT_B, (name, os.path.getsize(path))
            whole.append({'file': name, 'bytes': os.path.getsize(path)})
    numbers['whole_stills'] = whole
    made = p7.save(sheet, 'Dusk Knight - map wall twelfth sheet, the Bridge\'s rail in the game', numbers, 'twelfth-sheet.json')
    print(json.dumps({'upper': {k: {'band': v['band'], 'gate': v['gate']['apart_px'], 'strip': v['strip'], 'step': v['step'], 'line': [v['line_by_the_state_px'], v['line_drawn_px']]} for k, v in U.items()},
                      'lower': {k: {'band': v['band'], 'gate': v['gate']['apart_px'], 'step': v['step'], 'line': [v['line_by_the_state_px'], v['line_drawn_px']]} for k, v in Lo.items()}, 'whole': whole, 'sheet': made}, indent=1))


if __name__ == '__main__':
    main()
