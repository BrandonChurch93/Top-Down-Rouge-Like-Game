#!/usr/bin/env python3
"""assets-src/floor-la1/proof_dense.py: THE BASE LAID DENSER, A DRY LOOK (the lead's ruling of Dec 6, 2026, 6:58 AM MT, on
the sum for the closer view: "Make the dry sheet of pick 1 (no take, no pack, no file of the game): the take in hand laid
as an 8.33 L tile beside today's 11.10 L, at the closer start and at the full view, on the iPad and the upright phone,
at 100 percent ... Put on the sheet, for the eye that judges it: the pixels to one L of each lay ..., how many tiles
cross the window in each view, and one crop at 300 percent of the grass itself.").

  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view data --dense --out out/work/floors/dense-data
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view one  --dense --out out/work/floors/dense-one
  git rev-parse HEAD > out/work/floors/dense-data/TREE.txt; cp out/work/floors/dense-data/TREE.txt out/work/floors/dense-one/
  python3 assets-src/floor-la1/proof_dense.py out/work/floors/dense-data out/work/floors/dense-one "<main, in words>" "<a fresh eye would fault>" "<what is seen>"

The stills are the floors' dev page's (tests/world/floors/dev/courtyard.ts): a run of the real rules at the first land's
first Walled Courtyard, started at the data's own start of the view (--view data) and at the whole view (--view one),
ridden by the page's own rider (no committed replay), the packs through the app's door, the build's own scene and
painters; no interface. ONE RIDE for the stills of both lays of a row: at the ride's last tick the page draws the state
as the game lays it (TODAY), then the same state with the game's own ground painter handed a sink that lays the SAME
frame of the base at the side TILE_L times the data's start of the view (DENSER: courtyard.ts, groundDense), each as
the whole still and as the bare field (no body but the knight, no solid). The wear, the paving and all else are the
game's own calls in both. No picture is generated here, no pack is cut and no file of the game is changed. This script
changes no pixel of a still; a 300 percent panel is the still's px each laid three by three (nearest), a panel of a
whole window is the still scaled down (its percent in its label); the JPEG's own loss is the page's.

IT PROVES BEFORE IT WRITES, for each view and window, ON THE STILLS (PNG):
  - each of the four stills is the picture its FACTS name (sha256), and the four are of one tick and one view;
  - TODAY and DENSER differ px for px, as the whole still and as the bare field;
  - ONE STATE: every px in which the two whole stills differ is a px in which the two bare fields differ;
  - THE TILE'S SIDE IS MEASURED ON THE BARE FIELD ITSELF: the still is laid over itself shifted along its longer side,
    px by px; the shift of the least mean step is a whole number of tiles, and the tile's side as drawn is that shift
    over the greatest whole number at which the still still lies on itself (its mean step there at least DOWN of
    the way from the median of all shifts to the least). It is asserted within ONE_PX of the tile's side in L times
    the still's px a L, for each lay; the two lays' sides differ, and their ratio is the data's start of the view;
  - the two panels of every row are not equal px for px.
It writes proof/dense-sheet.json."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402

WINDOWS = {'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
SHORT = {'ipad': 'the iPad', 'phoneUpright': 'the upright phone'}
MODELS = {'the base tile of the grass': 'gpt_image_2_6_sunburst', 'the paving, the worn earth and the pillar': 'gpt_image_2_6_flare'}
TAKES = 'floor reference 2 made, 1 in use; base 10, 1; decals 6, 3; earth 7, 1; drifts 2, 0; pillar reference 1, 1; pillar sheet 2, 1; none approved'
BASE = 'floor-la1/base'
# The script's own frames and bounds, in px or as shares: none a number of the game.
PANEL = {'ipad': (860, 520), 'phoneUpright': (860, 700)}   # the 100 percent panel, about the knight
GRASS = (286, 190)                 # the box of plain grass shown at 300 percent
TIMES = 3
GRID = 26                          # the step of the places looked at for the plainest grass
OFF_KNIGHT = 260                   # that box keeps this far from the knight
WHOLE = {'ipad': 0.36, 'phoneUpright': 0.33}   # a whole window, scaled down for the repeat
ROWS = 3                           # every third row (or column) of a still is laid over itself
FROM, SHORT_OF = 150, 300          # the shifts tried: from this many px to the still's longer side less this many
DOWN = 1 / 3                       # "lies on itself": its mean step at that shift is at least a third of the way down from the median of all shifts to the least
ONE_PX = 1.0
TILE = (190, 30, 60)


def read(path):
    return np.asarray(Image.open(os.path.join(ROOT, path)).convert('RGB')).astype(np.int16)


def differs(a, b):
    return np.abs(a - b).max(axis=2) > 0


def side_as_drawn(im):
    """The tile's side on a bare field: the least shift along the still's longer side at which it lies on itself."""
    g = im.astype(np.float32).mean(axis=2)
    along_x = g.shape[1] > g.shape[0]
    g = g[::ROWS, :] if along_x else g[:, ::ROWS].T
    step = {}
    for s in range(FROM, g.shape[1] - SHORT_OF):
        step[s] = float(np.abs(g[:, s:] - g[:, :-s]).mean())
    best = min(step, key=step.get)
    least, median = step[best], float(np.median(list(step.values())))
    bound = median - (median - least) * DOWN
    # the best shift may be a whole number of tiles: the side is the best shift over the greatest whole number at
    # which the still still lies on itself (a side of half a px lies between two shifts: the better of the two is read)
    side, at_it = float(best), least
    for k in range(2, best // FROM + 1):
        lo = int(np.floor(best / k))
        v = min(step.get(lo, 1e9), step.get(lo + 1, 1e9))
        if v <= bound: side, at_it = best / k, v
    return round(side, 2), round(at_it, 2), round(least, 2), round(median, 2), 'x' if along_x else 'y', best


def one(facts, window, start, tile_px):
    stills = [s for s in facts['stills'] if s['window'] == window]
    named = {s['kind']: s for s in stills}
    four = {'today': named['through the door'], 'today_bare': named['the base, a dry look: today-bare'], 'dense': named['the base, a dry look: dense-whole'], 'dense_bare': named['the base, a dry look: dense-bare']}
    f = four['today_bare']
    for k, s in four.items():
        assert hashlib.sha256(open(os.path.join(ROOT, s['file']), 'rb').read()).hexdigest() == s['sha256'], (window, k, 'the still is not the picture the facts name')
        assert s['tick'] == f['tick'] and s['view'] == f['view'], (window, k, 'the still is of another tick or view')
    today, today_bare, dense, dense_bare = (read(four[k]['file']) for k in ('today', 'today_bare', 'dense', 'dense_bare'))
    H, W = today.shape[:2]
    view = f['view']
    px = W / view['w']
    assert abs(H / view['h'] - px) < 1e-6 * px, (window, 'the still has not one px a L both ways')
    whole_d, bare_d = differs(today, dense), differs(today_bare, dense_bare)
    assert int(whole_d.sum()) > 0 and int(bare_d.sum()) > 0, (window, 'today and denser are equal px for px')
    assert not bool((whole_d & ~bare_d).any()), (window, 'the whole stills differ where the bare fields do not: not one state')
    lays = {}
    for word, im, side_L in (('today', today_bare, f['tileL']['today']), ('dense', dense_bare, f['tileL']['dense'])):
        side, at_it, least, median, along, best = side_as_drawn(im)
        assert abs(side - side_L * px) <= ONE_PX, (window, word, 'the tile as drawn has not the side the lay names', side, side_L * px)
        lays[word] = {'the_tiles_side_L': side_L, 'the_tiles_side_measured_on_the_bare_field_px': side, 'measured_along': along, 'the_lays_side_times_the_stills_px_a_L': round(side_L * px, 2),
                      'the_shift_of_the_least_mean_step_px': best, 'mean_step_of_the_still_on_itself_at_the_side': at_it, 'the_least_mean_step_of_all_shifts': least, 'the_median_of_all_shifts': median,
                      'the_tiles_own_px_to_one_L': round(tile_px / side_L, 2), 'one_px_of_the_tile_is_drawn_over_px_of_the_window': round(side / tile_px, 3),
                      'tiles_across_the_windows_width': round(view['w'] / side_L, 2), 'tiles_down_the_windows_height': round(view['h'] / side_L, 2)}
    assert lays['today']['the_tiles_side_measured_on_the_bare_field_px'] > lays['dense']['the_tiles_side_measured_on_the_bare_field_px'], (window, 'the two lays have one side')
    ratio = lays['dense']['the_tiles_side_measured_on_the_bare_field_px'] / lays['today']['the_tiles_side_measured_on_the_bare_field_px']
    assert abs(ratio - start) <= 2 * ONE_PX / lays['today']['the_tiles_side_measured_on_the_bare_field_px'], (window, 'the two sides are not as the start of the view', ratio, start)
    # the knight on the still, from the state's place and the view
    kx = W / 2 + (f['rider']['x'] - view['x']) * px
    ky = H / 2 + (f['rider']['y'] - view['y']) * px
    pw, ph = PANEL[window]
    x0 = int(min(max(round(kx - pw / 2), 0), W - pw)); y0 = int(min(max(round(ky - ph / 2), 0), H - ph))
    cut = (x0, y0, x0 + pw, y0 + ph)
    pics = {k: Image.open(os.path.join(ROOT, s['file'])).convert('RGB') for k, s in four.items()}
    got = {'tick': f['tick'], 'clock_s': round(f['clockS'], 2), 'the_view': view, 'the_start_of_the_view': f['zoom'], 'px_a_L': round(px, 2), 'the_knight_on_the_still_px': [round(kx, 1), round(ky, 1)],
           'the_whole_stills_differ_px': int(whole_d.sum()), 'the_bare_fields_differ_px': int(bare_d.sum()), 'the_panel_cut': list(cut), 'lays': lays,
           'the_measured_sides_ratio': round(ratio, 4), 'stills': {k: {'file': s['file'], 'sha256': s['sha256']} for k, s in four.items()}}
    return got, pics, (kx, ky), (today_bare, dense_bare)


def plainest(today_bare, knight):
    """The box of the plainest grass on today's bare field: the greenest of the places looked at, off the knight."""
    g = (today_bare[..., 1] - today_bare[..., 0]).astype(np.float32)
    H, W = g.shape
    best, where = -1e9, None
    for y in range(0, H - GRASS[1], GRID):
        for x in range(0, W - GRASS[0], GRID):
            if abs(x + GRASS[0] / 2 - knight[0]) < OFF_KNIGHT + GRASS[0] / 2 and abs(y + GRASS[1] / 2 - knight[1]) < OFF_KNIGHT + GRASS[1] / 2: continue
            box = g[y:y + GRASS[1], x:x + GRASS[0]]
            v = float(box.mean()) - float(box.std())
            if v > best: best, where = v, (x, y, x + GRASS[0], y + GRASS[1])
    return where


def mean_step(im, box):
    """How fine the grass is drawn in a box: the mean step between a px and its right neighbour, of 255, the three channels' mean."""
    g = im[box[1]:box[3], box[0]:box[2]].astype(np.float32).mean(axis=2)
    return round(float(np.abs(g[:, 1:] - g[:, :-1]).mean()), 2)


def main():
    dir_data, dir_one, main_said, fault, seen = sys.argv[1:6]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    tile_px = json.load(open(os.path.join(ROOT, 'public/assets/la1/pack.json')))['frames'][BASE]['w']
    views = {}
    for word, d in (('start', dir_data), ('whole', dir_one)):
        facts = json.load(open(os.path.join(ROOT, d, 'FACTS.json')))
        views[word] = {'dir': d, 'facts': facts, 'tree': open(os.path.join(ROOT, d, 'TREE.txt')).read().strip()}
    assert views['start']['tree'] == views['whole']['tree'], 'the two rides are not of one tree'
    tree, f0 = views['start']['tree'], views['start']['facts']
    said_view = {'start': f"THE CLOSER START (the data's start of the view, {start})", 'whole': 'THE FULL VIEW (the whole view, 1)'}
    numbers = {'made': 'python3 assets-src/floor-la1/proof_dense.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': f0['seed'],
               'the_stills_made_by': {w: v['facts']['made'] + (' --view data' if w == 'start' else ' --view one') + ' --dense' for w, v in views.items()},
               'the_base_tile_as_the_pack_holds_it_px': tile_px, 'no_take_no_pack_no_file_of_the_game': True, 'views': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rows = {}
    for word, v in views.items():
        numbers['views'][word] = {}
        for w in WINDOWS:
            rows[word, w] = one(v['facts'], w, start, tile_px)
            r = rows[word, w][0]
            assert (word == 'start') == (abs(r['the_start_of_the_view'] - start) < 1e-9) or start == 1, (word, w, 'the ride was not started at the view its folder names')
            numbers['views'][word][w] = r
    # the grass itself, at 300 percent: the iPad at the closer start
    r, pics, knight, bare = rows['start', 'ipad']
    box = plainest(bare[0], knight)
    grass = {'window': 'ipad', 'view': 'start', 'box': list(box), 'times': TIMES,
             'mean_step_between_neighbours_today': mean_step(bare[0], box), 'mean_step_between_neighbours_denser': mean_step(bare[1], box)}
    numbers['the_grass_at_300_percent'] = grass

    def lay_said(r, word):
        l = r['lays'][word]
        return (f"the tile {l['the_tiles_side_L']:.2f} L, its side MEASURED {l['the_tiles_side_measured_on_the_bare_field_px']:g} px of the window along {l['measured_along']} "
                f"({l['the_lays_side_times_the_stills_px_a_L']} by the lay), {l['the_tiles_own_px_to_one_L']} px of the tile to one L, one px of the tile over {l['one_px_of_the_tile_is_drawn_over_px_of_the_window']} px of the window, "
                f"{l['tiles_across_the_windows_width']} tiles across the window and {l['tiles_down_the_windows_height']} down")

    def said(word, w):
        r = rows[word, w][0]
        return (f"{WINDOWS[w]}, {said_view[word]}, tick {r['tick']}, {r['px_a_L']} px of the window a L: TODAY {lay_said(r, 'today')}; DENSER {lay_said(r, 'dense')}; "
                f"the two whole stills differ in {r['the_whole_stills_differ_px']:,} px, the two bare fields in {r['the_bare_fields_differ_px']:,}, and the first lie all among the second.")

    t, d = rows['start', 'ipad'][0]['lays']['today'], rows['start', 'ipad'][0]['lays']['dense']
    figures = (f"THE PIXELS TO ONE L OF EACH LAY (the tile is {tile_px} px a side as the pack holds it, public/assets/la1/pack.json): TODAY {t['the_tiles_own_px_to_one_L']} px a L at {t['the_tiles_side_L']:.2f} L; DENSER {d['the_tiles_own_px_to_one_L']} px a L at {d['the_tiles_side_L']:.2f} L. "
               + ' '.join(f"{SHORT[w].upper()}, {said_view[word]}: the window {rows[word, w][0]['px_a_L']} px a L; tiles across the window's width TODAY {rows[word, w][0]['lays']['today']['tiles_across_the_windows_width']}, DENSER {rows[word, w][0]['lays']['dense']['tiles_across_the_windows_width']}; "
                          f"down its height TODAY {rows[word, w][0]['lays']['today']['tiles_down_the_windows_height']}, DENSER {rows[word, w][0]['lays']['dense']['tiles_down_the_windows_height']}; "
                          f"one px of the tile lies over {rows[word, w][0]['lays']['today']['one_px_of_the_tile_is_drawn_over_px_of_the_window']} px of the window TODAY and {rows[word, w][0]['lays']['dense']['one_px_of_the_tile_is_drawn_over_px_of_the_window']} DENSER."
                          for word in views for w in WINDOWS))

    def legend(w):
        return [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE GRASS LAID DENSER, A DRY LOOK: the base tile in hand laid at a smaller side beside today's, at the Walled Courtyard (LA1.3), at the closer start and at the full view, on the iPad and the upright phone. "
             "The lead's ruling of Dec 6, 2026, 6:58 AM MT: \"the take in hand laid as an 8.33 L tile beside today's 11.10 L ... at 100 percent\". What Brandon said, and the sheet's whole question: \"You really don't get to see the beautiful quality of the assets\". "
             "NO TAKE WAS MADE, NO PACK WAS CUT AND NO FILE OF THE GAME IS CHANGED: the denser lay is laid by the floors' dev page alone (tests/world/floors/dev/courtyard.ts, groundDense), for the one drawing. "
             "If the grass then reads too fine or the repeat shows, the second step stands on the lead's word: ONE new take painted nearer for that tile, asked of him with this sheet."),
            ('THE FIGURES FOR THE EYE THAT JUDGES (MEASURED)', figures),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "THE GRASS, THE PAVING, THE WORN EARTH AND THE PILLAR ARE CUT BY SCRIPT (assets-src/floor-la1/make.py) FROM TAKES, generated; the takes' bytes are untouched. The models: " + '; '.join(f"{k}: {v}" for k, v in MODELS.items())
             + f". Takes made and in use: {TAKES}. For this sheet: 0 takes made, 0 kept. BY CODE: where each piece lies and at what side (src/world/floors/; the denser side by the dev page). The knight is of another part."),
            ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}. ONE RIDE FOR BOTH STILLS OF A ROW: the dev page's own ride of the real rules by inputs alone, seed {f0['seed']} "
             "(no committed replay), started once at the data's start of the view and once at the whole view; at its last tick the page draws the state as the game lays it (TODAY) and the same state with the base's tiles laid at the denser side (DENSER), then the whole again, which is the first still to the byte. "
             f"A dev page on the build's own scene and painters, the packs through the app's door, no interface; each still is drawn at the whole tick by the page's own scene, not window.game.draw(). No enemy has come at that tick. Chrome {f0['browser']}, drawing {f0['drawing']}."),
            ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "For each view and window: the four stills are the pictures their FACTS name and are of one tick and one view; TODAY and DENSER are not equal px for px, as the whole still and as the bare field; every px in which the whole stills differ is one in which the bare fields differ (one state); "
             f"THE TILE'S SIDE IS MEASURED ON THE BARE FIELD ITSELF: the still laid over itself shifted along its longer side px by px, the shift of the least mean step over the greatest whole number of tiles at which the still still lies on itself; it is within {ONE_PX:g} px of the lay's side times the still's px a L, for each lay, and the two sides stand as the start of the view (asserted). "
             + ' '.join(said(word, w) for word in views) + (f" THE GRASS AT 300 PERCENT (the iPad, the closer start; the box of the plainest grass of today's bare field, found by script off the knight): the mean step between a px and its right neighbour, of 255, "
                                                          f"TODAY {grass['mean_step_between_neighbours_today']}, DENSER {grass['mean_step_between_neighbours_denser']}: a measure of how fine it is drawn, not of how good it looks." if w == 'ipad' else '')),
            ('THE MARGINS', "A panel at 100 percent is the still's own px, not scaled, cut about the knight by one frame. A panel at 300 percent is the still's px each laid three by three. A panel of a whole window is the bare field scaled down to the percent in its label. "
             "The two red ticks over a panel of a whole window stand ONE TILE'S SIDE apart, as measured on that still, from the panel's left edge: the length after which the grass comes again. Where the tile is wider than its panel no tick is drawn and the label says so."),
            ('WHAT IS SEEN', seen),
        ]

    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. A dry look: nothing of it is in the game."
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if 'The grass laid denser' in old: os.remove(os.path.join(p35.OUT, old))
    for n, w in enumerate(WINDOWS):
        blocks = []
        for word in views:
            r, pics, knight, bare = rows[word, w]
            cut = tuple(r['the_panel_cut'])
            a, b = pics['today'].crop(cut), pics['dense'].crop(cut)
            assert not np.array_equal(np.asarray(a), np.asarray(b)), (word, w, 'two panels of a row are equal')
            lt, ld = r['lays']['today'], r['lays']['dense']
            blocks.append((f"{WINDOWS[w]}, {said_view[word]}: the still at 100 percent, {r['px_a_L']} px of the window a L",
                           [[(f"TODAY, the tile {lt['the_tiles_side_L']:.2f} L: {lt['the_tiles_own_px_to_one_L']} px of the tile a L, one px of it over {lt['one_px_of_the_tile_is_drawn_over_px_of_the_window']} px of the window; {lt['tiles_across_the_windows_width']} tiles across the window, {lt['tiles_down_the_windows_height']} down; the still {r['px_a_L']} px a L", a, []),
                             (f"DENSER, the tile {ld['the_tiles_side_L']:.2f} L: {ld['the_tiles_own_px_to_one_L']} px of the tile a L, one px of it over {ld['one_px_of_the_tile_is_drawn_over_px_of_the_window']} px of the window; {ld['tiles_across_the_windows_width']} tiles across the window, {ld['tiles_down_the_windows_height']} down; the still {r['px_a_L']} px a L", b, [])]]))
        if w == 'ipad':
            r, pics, knight, bare = rows['start', 'ipad']
            big = lambda k: pics[k].crop(box).resize((GRASS[0] * TIMES, GRASS[1] * TIMES), Image.NEAREST)
            a, b = big('today_bare'), big('dense_bare')
            assert not np.array_equal(np.asarray(a), np.asarray(b)), ('the two panels at 300 percent are equal')
            blocks.append((f"THE GRASS ITSELF AT 300 PERCENT: the iPad at the closer start, the bare field, one box of {GRASS[0]} by {GRASS[1]} px of the still",
                           [[(f"TODAY at 300 percent (each px of the still three by three): one px of the tile over {r['lays']['today']['one_px_of_the_tile_is_drawn_over_px_of_the_window']} px of the window; mean step between neighbours {grass['mean_step_between_neighbours_today']} of 255; the still {r['px_a_L']} px a L", a, []),
                             (f"DENSER at 300 percent (each px of the still three by three): one px of the tile over {r['lays']['dense']['one_px_of_the_tile_is_drawn_over_px_of_the_window']} px of the window; mean step between neighbours {grass['mean_step_between_neighbours_denser']} of 255; the still {r['px_a_L']} px a L", b, [])]]))
        share = WHOLE[w]
        row = []
        for word in views:
            r, pics, knight, bare = rows[word, w]
            for k, lay, name in (('today_bare', 'today', 'TODAY'), ('dense_bare', 'dense', 'DENSER')):
                im = pics[k]
                small = im.resize((round(im.width * share), round(im.height * share)), Image.LANCZOS)
                l = r['lays'][lay]
                side = l['the_tiles_side_measured_on_the_bare_field_px'] * share
                ticks = [([0, round(side)], TILE, False)] if side < small.width else []
                row.append((f"{name}, {'the closer start' if word == 'start' else 'the full view'}, the whole window at {round(share * 100)} percent: the tile's side {l['the_tiles_side_measured_on_the_bare_field_px']:g} px of the still (measured along {l['measured_along']}), "
                            + (f"{round(side)} px here, between the two red ticks" if ticks else f"{round(side)} px here, wider than this panel: no tick") + f"; {l['tiles_across_the_windows_width']} tiles across, {l['tiles_down_the_windows_height']} down", small, ticks))
        heading = f"{WINDOWS[w]}: THE REPEAT, the bare field of the whole window scaled to {round(share * 100)} percent (not the still's own px)"
        blocks.append((heading, [row] if w == 'phoneUpright' else [row[:2], row[2:]]))
        title = f"Dusk Knight - Working - The grass laid denser, a dry look, the base tile at 8.33 L beside 11.10 L of today, LA1.3 at the closer start and at the full view, page {n + 1} of {len(WINDOWS)}, {SHORT[w]}, {main_said}"
        p35.page(title, under, legend(w), blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'dense-sheet.json'), 'w'), indent=1)
    for word in views:
        for w in WINDOWS: print(said(word, w))
    print(json.dumps(grass))


if __name__ == '__main__':
    main()
