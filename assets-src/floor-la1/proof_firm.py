#!/usr/bin/env python3
"""assets-src/floor-la1/proof_firm.py: THE BASE PAINTED FIRMER, ONE NEW TAKE BESIDE TODAY'S (the lead's ruling of Dec 6, 2026,
7:23 AM MT: "ONE new take of the base painted for 8.33 L with firmer blades, 3 to 5 made, by your recipe's own model; a
sheet first (today's take at 8.33 L beside the new one, the closer start and the full view, iPad and upright phone at 100
and 300 percent, the wide window whole once), nothing packed before my word. On that sheet show the WEAR AND THE PAVING
lying in the new grass").

  python3 assets-src/floor-la1/offer_base.py assets-src/floor-la1/original/<take> out/work/floors/firm
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,ipad,phoneUpright --view data --dense --out out/work/floors/firm-today-data
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view one --dense --out out/work/floors/firm-today-one
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,ipad,phoneUpright --view data --dense --offer out/work/floors/firm --out out/work/floors/firm-new-data
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view one --dense --offer out/work/floors/firm --out out/work/floors/firm-new-one
  (git rev-parse HEAD > TREE.txt in each of the four folders)
  python3 assets-src/floor-la1/proof_firm.py out/work/floors/firm-today-data out/work/floors/firm-today-one out/work/floors/firm-new-data out/work/floors/firm-new-one "<main, in words>" <the faults' file> <the file of what is seen>

The stills are the floors' dev page's (tests/world/floors/dev/courtyard.ts): a run of the real rules at the first land's
first Walled Courtyard, ridden by the page's own rider (no committed replay), the packs through the app's door, the
build's own scene and painters; no interface. TODAY: the game's own files. NEW: assets-src/ as it is but for ONE file,
the base's tile made of the new take by the recipe of the base in use (offer_base.py), packed by the game's own packer
into a folder of out/ (never public/assets/): the same frame under the same name and of the same px. No file of the game
is changed and no pack of the game is cut. This script changes no pixel of a still; a 300 percent panel is the still's
px each laid three by three (nearest), a panel of a whole window is the still scaled down (its percent in its label).

IT PROVES BEFORE IT WRITES, for each view and window, ON THE STILLS (PNG):
  - each still is the picture its FACTS name (sha256); TODAY's and NEW's are of one tick, one view and one place of the
    knight (FACTS), and the NEW folder's FACTS name the offer (the take and its sha256);
  - TODAY and NEW differ px for px, as the whole still and as the bare field, and every px in which the two whole stills
    differ is a px in which the two bare fields differ (one state: nothing but the floor's base differs);
  - THE TILE'S SIDE IS MEASURED ON EACH BARE FIELD ITSELF (proof_dense.py, side_as_drawn) and is the lay's within one px,
    for TODAY and for NEW: one lay, 8.33 L;
  - THE TILE IS READ BACK FROM THE DRAWN PICTURE: in the box of the plainest grass of the bare field (found by script, off
    the knight) each still is laid beside the two tiles as the lay lays them there (the tile's file sampled at the box's
    places by the view and the lay; the best of the small shifts tried); TODAY's still lies nearer today's tile than the
    offered one, NEW's nearer the offered one than today's, each by less than HALF the other's distance (asserted);
  - the two panels of every row are not equal px for px.
It writes proof/firm-sheet.json."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
from proof_dense import read, differs, side_as_drawn, plainest, mean_step, GRASS, TIMES, GRID, OFF_KNIGHT, ONE_PX  # noqa: E402

WINDOWS = {'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
SHORT = {'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'wide': 'the computer'}
WIDE = 'wide'
MODEL_BASE = 'gpt_image_2_6_sunburst'
MODEL_THINGS = 'gpt_image_2_6_flare'
# The script's own frames and bounds, in px or as shares: none a number of the game.
PANEL = {'ipad': (860, 480), 'phoneUpright': (860, 560)}   # the 100 percent panel
WIDE_W = 1734                      # the computer's whole window is scaled to this width (two panels' and their gap)
SHIFTS = 4                         # the tile is read back at shifts of up to this many px each way
BLOCK = 4                          # read back by the means of boxes of this many px
HALF = 0.5                         # "nearer": less than this share of the other tile's distance
THINGS_LEAST = 0.12                # the box of the wear and the paving holds at least this share of each and of grass
STONE = (16, 52)                   # red minus green from this up and green minus blue under that: paving
BARE, WHOLE = 'the base, a dry look: today-bare', 'through the door'


def sha_of(path): return hashlib.sha256(open(os.path.join(ROOT, path), 'rb').read()).hexdigest()


def laid(tile, view, W, H, t_l, box, dx, dy):
    """The tile's file as the lay lays it in a box of a still: sampled between its px, the tile repeating."""
    px = W / view['w']
    xs = view['x'] + (np.arange(box[0], box[2]) + dx + 0.5 - W / 2) / px
    ys = view['y'] + (np.arange(box[1], box[3]) + dy + 0.5 - H / 2) / px
    n = tile.shape[0]
    u = (np.mod(xs / t_l, 1.0) * n - 0.5).astype(np.float32)
    v = (np.mod(ys / t_l, 1.0) * n - 0.5).astype(np.float32)
    mx, my = np.meshgrid(u, v)
    return cv2.remap(tile, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)


def blocks_of(a):
    h, w = (a.shape[0] // BLOCK) * BLOCK, (a.shape[1] // BLOCK) * BLOCK
    return a[:h, :w].astype(np.float32).reshape(h // BLOCK, BLOCK, w // BLOCK, BLOCK, 3).mean(axis=(1, 3))


def far(still, tile, view, t_l, box):
    """How far a still's box lies from a tile laid there: the least mean step of the boxes' means over the shifts tried."""
    H, W = still.shape[:2]
    mine = blocks_of(still[box[1]:box[3], box[0]:box[2]])
    best = (1e9, 0, 0)
    for dy in range(-SHIFTS, SHIFTS + 1):
        for dx in range(-SHIFTS, SHIFTS + 1):
            d = float(np.abs(mine - blocks_of(laid(tile, view, W, H, t_l, box, dx, dy))).mean())
            if d < best[0]: best = (d, dx, dy)
    return round(best[0], 2), [best[1], best[2]]


def things_box(bare, knight):
    """The box in which the worn earth, the paving and the grass lie together most evenly, off the knight."""
    r, g, b = (bare[..., i].astype(np.float32) for i in range(3))
    off = (r - g) >= STONE[0]
    stone, earth, grass = off & ((g - b) < STONE[1]), off & ((g - b) >= STONE[1]), ~off
    H, W = r.shape
    ii = lambda m: np.pad(np.cumsum(np.cumsum(m.astype(np.float64), 0), 1), ((1, 0), (1, 0)))
    S, E, G = ii(stone), ii(earth), ii(grass)
    area = GRASS[0] * GRASS[1]
    share = lambda I, x, y: (I[y + GRASS[1], x + GRASS[0]] - I[y, x + GRASS[0]] - I[y + GRASS[1], x] + I[y, x]) / area
    best, where, got = -1.0, None, None
    for y in range(0, H - GRASS[1], GRID):
        for x in range(0, W - GRASS[0], GRID):
            if abs(x + GRASS[0] / 2 - knight[0]) < OFF_KNIGHT + GRASS[0] / 2 and abs(y + GRASS[1] / 2 - knight[1]) < OFF_KNIGHT + GRASS[1] / 2: continue
            s = (share(S, x, y), share(E, x, y), share(G, x, y))
            if min(s) > best: best, where, got = min(s), (x, y, x + GRASS[0], y + GRASS[1]), s
    assert best >= THINGS_LEAST, ('no box holds the worn earth, the paving and the grass together', best)
    return where, [round(float(v), 3) for v in got]


def about(box, size, W, H):
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    x0 = int(min(max(round(cx - size[0] / 2), 0), W - size[0])); y0 = int(min(max(round(cy - size[1] / 2), 0), H - size[1]))
    return (x0, y0, x0 + size[0], y0 + size[1])


def pair(ft, fn, window, tiles, want_things):
    out, pics, arr = {}, {}, {}
    for word, facts in (('today', ft), ('new', fn)):
        named = {s['kind']: s for s in facts['stills'] if s['window'] == window}
        for kind, k in ((WHOLE, word), (BARE, word + '_bare')):
            s = named[kind]
            assert sha_of(s['file']) == s['sha256'], (window, k, 'the still is not the picture the facts name')
            out[k] = s; pics[k] = Image.open(os.path.join(ROOT, s['file'])).convert('RGB'); arr[k] = read(s['file'])
    f = out['today_bare']
    for k, s in out.items():
        assert s['tick'] == f['tick'] and s['view'] == f['view'], (window, k, 'the still is of another tick or view')
        if 'rider' in s: assert s['rider'] == f['rider'], (window, k, 'the knight stands elsewhere')
    H, W = arr['today'].shape[:2]
    view = f['view']; px = W / view['w']; t_l = f['tileL']['today']
    assert out['new_bare']['tileL']['today'] == t_l, (window, 'the two rides lay the tile at two sides')
    whole_d, bare_d = differs(arr['today'], arr['new']), differs(arr['today_bare'], arr['new_bare'])
    assert int(whole_d.sum()) > 0 and int(bare_d.sum()) > 0, (window, 'today and new are equal px for px')
    assert not bool((whole_d & ~bare_d).any()), (window, 'the whole stills differ where the bare fields do not: not one state')
    kx = W / 2 + (f['rider']['x'] - view['x']) * px; ky = H / 2 + (f['rider']['y'] - view['y']) * px
    grass = plainest(arr['today_bare'], (kx, ky))
    got = {'tick': f['tick'], 'clock_s': round(f['clockS'], 2), 'the_view': view, 'the_start_of_the_view': f['zoom'], 'px_a_L': round(px, 2), 'the_tiles_side_L': t_l,
           'one_px_of_the_tile_is_drawn_over_px_of_the_window': round(t_l * px / tiles['today'].shape[0], 3),
           'the_whole_stills_differ_px': int(whole_d.sum()), 'the_bare_fields_differ_px': int(bare_d.sum()), 'the_box_of_the_plainest_grass': list(grass), 'lays': {},
           'stills': {k: {'file': s['file'], 'sha256': s['sha256']} for k, s in out.items()}}
    for word in ('today', 'new'):
        side, at_it, least, median, along, best = side_as_drawn(arr[word + '_bare'])
        assert abs(side - t_l * px) <= ONE_PX, (window, word, 'the tile as drawn has not the side the lay names', side, t_l * px)
        own, own_at = far(arr[word + '_bare'], tiles[word], view, t_l, grass)
        other, other_at = far(arr[word + '_bare'], tiles['new' if word == 'today' else 'today'], view, t_l, grass)
        assert own < HALF * other, (window, word, 'the still does not lie nearer its own tile', own, other)
        got['lays'][word] = {'the_tiles_side_measured_on_the_bare_field_px': side, 'measured_along': along, 'the_lays_side_times_the_stills_px_a_L': round(t_l * px, 2),
                             'far_from_its_own_tile_laid_there': own, 'at_the_shift_px': own_at, 'far_from_the_other_tile_laid_there': other, 'at_the_shift_px_of_the_other': other_at,
                             'mean_step_between_neighbours_in_the_grass_box': mean_step(arr[word + '_bare'], grass)}
    if want_things:
        box, shares = things_box(arr['today_bare'], (kx, ky))
        got['the_box_of_the_wear_and_the_paving'] = {'box': list(box), 'shares_paving_earth_grass_today': shares,
                                                    'mean_step_between_neighbours_today': mean_step(arr['today_bare'], box), 'mean_step_between_neighbours_new': mean_step(arr['new_bare'], box)}
    got['the_knight_on_the_still_px'] = [round(kx, 1), round(ky, 1)]
    return got, pics


def main():
    d_td, d_to, d_nd, d_no, main_said, fault_file, seen_file = sys.argv[1:8]
    fault, seen = (' '.join(open(p).read().split()) for p in (fault_file, seen_file))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    facts = {k: json.load(open(os.path.join(ROOT, d, 'FACTS.json'))) for k, d in (('td', d_td), ('to', d_to), ('nd', d_nd), ('no', d_no))}
    trees = {open(os.path.join(ROOT, d, 'TREE.txt')).read().strip() for d in (d_td, d_to, d_nd, d_no)}
    assert len(trees) == 1, 'the rides are not of one tree'
    tree = trees.pop()
    offer = facts['nd']['offer']
    assert offer is not None and facts['no']['offer'] is not None and facts['td'].get('offer') is None and facts['to'].get('offer') is None, 'which folder holds the offer'
    assert facts['no']['offer']['base_sha256'] == offer['base_sha256'], 'the two rides of the offer are of two tiles'
    tile_new_path = os.path.join(offer['folder'], 'base.png')
    assert sha_of(tile_new_path) == offer['base_sha256'], 'the offered tile is not the one its facts name'
    assert sha_of(os.path.join('assets-src/floor-la1/original', offer['take'])) == offer['take_sha256'], 'the take is not the one the offer names'
    assert sha_of('assets-src/floor-la1/base.png') == offer['base_in_use_sha256'], 'the base in use is not the one the offer was made beside'
    tiles = {'today': np.asarray(Image.open(os.path.join(HERE, 'base.png')).convert('RGB')), 'new': np.asarray(Image.open(os.path.join(ROOT, tile_new_path)).convert('RGB'))}
    assert tiles['today'].shape == tiles['new'].shape, 'the two tiles have not one size'
    said_view = {'start': f"THE CLOSER START (the data's start of the view, {start})", 'whole': 'THE FULL VIEW (the whole view, 1)'}
    f0 = facts['td']
    numbers = {'made': 'python3 assets-src/floor-la1/proof_firm.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': f0['seed'],
               'the_offer': offer, 'the_tile_px': list(tiles['today'].shape[:2]), 'nothing_packed_no_file_of_the_game': True, 'views': {'start': {}, 'whole': {}}, 'pages': [], 'fault': fault, 'seen': seen}
    rows = {}
    for word, ft, fn in (('start', facts['td'], facts['nd']), ('whole', facts['to'], facts['no'])):
        for w in WINDOWS:
            rows[word, w] = pair(ft, fn, w, tiles, word == 'start')
            r = rows[word, w][0]
            assert (word == 'start') == (abs(r['the_start_of_the_view'] - start) < 1e-9) or start == 1, (word, w, 'the ride was not started at the view its folder names')
            numbers['views'][word][w] = r
    rows['start', WIDE] = pair(facts['td'], facts['nd'], WIDE, tiles, False)
    numbers['views']['start'][WIDE] = rows['start', WIDE][0]

    def said(word, w):
        r = rows[word, w][0]; t, n = r['lays']['today'], r['lays']['new']
        return (f"{(WINDOWS.get(w) or 'THE COMPUTER 1920x1080')}, {said_view[word]}, tick {r['tick']}, {r['px_a_L']} px of the window a L, one px of the tile over {r['one_px_of_the_tile_is_drawn_over_px_of_the_window']} px of the window: "
                f"the tile's side MEASURED on the bare field TODAY {t['the_tiles_side_measured_on_the_bare_field_px']:g} px, NEW {n['the_tiles_side_measured_on_the_bare_field_px']:g} px ({t['the_lays_side_times_the_stills_px_a_L']} by the lay); "
                f"READ BACK in the grass box {r['the_box_of_the_plainest_grass']}: TODAY's still lies {t['far_from_its_own_tile_laid_there']} of 255 from today's tile and {t['far_from_the_other_tile_laid_there']} from the offered one, "
                f"NEW's still {n['far_from_its_own_tile_laid_there']} from the offered tile and {n['far_from_the_other_tile_laid_there']} from today's; the whole stills differ in {r['the_whole_stills_differ_px']:,} px, the bare fields in {r['the_bare_fields_differ_px']:,}, "
                f"and the first lie all among the second; mean step between neighbours in that box TODAY {t['mean_step_between_neighbours_in_the_grass_box']}, NEW {n['mean_step_between_neighbours_in_the_grass_box']} of 255.")

    def legend(shown):
        return [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE GRASS PAINTED FIRMER: ONE NEW TAKE OF THE BASE TILE beside today's, both laid as the game lays the base since the round's denser lay (the tile at 8.33 L), at the Walled Courtyard (LA1.3). "
             "The lead's ruling of Dec 6, 2026, 7:23 AM MT: \"ONE new take of the base painted for 8.33 L with firmer blades ... a sheet first ..., nothing packed before my word. On that sheet show the WEAR AND THE PAVING lying in the new grass\". "
             "What Brandon said, and the sheet's whole question: \"You really don't get to see the beautiful quality of the assets\". NOTHING OF IT IS IN THE GAME: the new tile lies in a folder of out/ and in no pack of the game; it has the px of the tile in use, so it would add no byte of picture memory."),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TODAY'S GRASS: the take floor_base_t9, joined to itself and its colours cast toward LA1's by script (assets-src/floor-la1/make.py). THE NEW GRASS: the take {offer['take']} (sha256 {offer['take_sha256']}), "
             f"generated, its bytes untouched, made into a tile by THE SAME SCRIPT'S OWN STEPS (offer_base.py: the join of {offer['overlap_px']} px, the same curve of colours); the model of both: {MODEL_BASE}. "
             f"THE PAVING, THE WORN EARTH AND THE PILLAR are cut by script from takes of {MODEL_THINGS}, the same files in both panels. Base takes made 14, in use 1 (take 9); for this sheet 4 made (takes 11 to 14), 1 shown here as a WORKING offer, 0 in the game. "
             "BY CODE: where each piece lies and at what side (src/world/floors/). The knight is of another part."),
            ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}. ONE RIDE A VIEW, made twice: the dev page's own ride of the real rules by inputs alone, seed {f0['seed']} "
             "(no committed replay), once with the game's own files (TODAY) and once with the one file of the offer (NEW); the two are of one tick, one view and one place of the knight. "
             f"A dev page on the build's own scene and painters, the packs through the app's door, no interface; each still is drawn at the whole tick by the page's own scene, not window.game.draw(). No enemy has come at that tick. Chrome {f0['browser']}, drawing {f0['drawing']}."),
            ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "For each view and window: the stills are the pictures their FACTS name; TODAY and NEW are not equal px for px, as the whole still and as the bare field; every px in which the whole stills differ is one in which the bare fields differ (one state); "
             f"THE TILE'S SIDE IS MEASURED ON EACH BARE FIELD ITSELF and is the lay's within {ONE_PX:g} px (one lay); THE TILE IS READ BACK FROM THE DRAWN PICTURE: in the box of the plainest grass each still lies nearer its own tile, laid there from its file by the view and the lay, than the other, by less than half (asserted). "
             + ' '.join(said(word, w) for word, w in shown)),
            ('THE MARGINS', "A panel at 100 percent is the still's own px, not scaled. A panel at 300 percent is the still's px each laid three by three. The computer's whole window is scaled down to the percent in its label. No tick is drawn on this sheet."),
            ('WHAT IS SEEN', seen),
        ]

    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. An offer: nothing of it is in the game."
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if 'The grass painted firmer' in old: os.remove(os.path.join(p35.OUT, old))
    pages = [(word, w) for w in WINDOWS for word in ('start', 'whole')]
    total = len(pages) + 1

    def two(a, b, la, lb, why):
        assert a.size == b.size and not np.array_equal(np.asarray(a), np.asarray(b)), (why, 'two panels of a row are equal')
        return [[(la, a, []), (lb, b, [])]]

    for n, (word, w) in enumerate(pages):
        r, pics = rows[word, w]
        W, H = pics['today'].size
        t, nw = r['lays']['today'], r['lays']['new']
        kx, ky = r['the_knight_on_the_still_px']
        cut = about((kx, ky, kx, ky), PANEL[w], W, H)
        big = lambda k, box: pics[k].crop(box).resize((GRASS[0] * TIMES, GRASS[1] * TIMES), Image.NEAREST)
        g = tuple(r['the_box_of_the_plainest_grass'])
        note = f"the still {r['px_a_L']} px a L, one px of the tile over {r['one_px_of_the_tile_is_drawn_over_px_of_the_window']} px of the window"
        blocks = [(f"{WINDOWS[w]}, {said_view[word]}: at 100 percent, about the knight",
                   two(pics['today'].crop(cut), pics['new'].crop(cut), f"TODAY'S TAKE (take 9) at 8.33 L, at 100 percent; {note}", f"THE NEW TAKE ({offer['take']}) at 8.33 L, at 100 percent; {note}", (word, w, 'knight'))),
                  (f"THE GRASS AT 300 PERCENT: the bare field, a box of {GRASS[0]} by {GRASS[1]} px, the plainest found by script",
                   two(big('today_bare', g), big('new_bare', g), f"TODAY'S TAKE at 300 percent (each px of the still three by three); mean step between neighbours {t['mean_step_between_neighbours_in_the_grass_box']} of 255",
                       f"THE NEW TAKE at 300 percent (each px of the still three by three); mean step between neighbours {nw['mean_step_between_neighbours_in_the_grass_box']} of 255", (word, w, 'grass')))]
        if 'the_box_of_the_wear_and_the_paving' in r:
            th = r['the_box_of_the_wear_and_the_paving']; b = tuple(th['box'])
            wide_cut = about(b, PANEL[w], W, H)
            blocks.append(("THE WEAR AND THE PAVING LYING IN THE GRASS, at 100 percent: the still as the game draws it",
                           two(pics['today'].crop(wide_cut), pics['new'].crop(wide_cut), "IN TODAY'S GRASS, at 100 percent, about the box found by script where the worn earth, the paving and the grass lie most evenly together: the same wear and paving files", "IN THE NEW GRASS, at 100 percent, about the same box: the same wear and paving files", (word, w, 'things'))))
            blocks.append((f"THE WEAR AND THE PAVING AT 300 PERCENT: the bare field, that box of {GRASS[0]} by {GRASS[1]} px",
                           two(big('today_bare', b), big('new_bare', b), f"IN TODAY'S GRASS at 300 percent; mean step between neighbours in the box {th['mean_step_between_neighbours_today']} of 255",
                               f"IN THE NEW GRASS at 300 percent; mean step between neighbours in the box {th['mean_step_between_neighbours_new']} of 255", (word, w, 'things 300'))))
        title = f"Dusk Knight - Working - The grass painted firmer, one new take of the base beside today's, both at 8.33 L, LA1.3, page {n + 1} of {total}, {SHORT[w]}, {'the closer start' if word == 'start' else 'the full view'}, {main_said}"
        p35.page(title, under, legend([(word, w)]), blocks, title, numbers)
    r, pics = rows['start', WIDE]
    share = WIDE_W / pics['today'].width
    small = lambda k: pics[k].resize((WIDE_W, round(pics[k].height * share)), Image.LANCZOS)
    a, b = small('today'), small('new')
    assert not np.array_equal(np.asarray(a), np.asarray(b)), 'the two whole windows are equal'
    blocks = [(f"THE COMPUTER 1920x1080, {said_view['start']}: the whole window at {share * 100:.0f} percent",
               [[(f"TODAY'S TAKE (take 9) at 8.33 L, the whole window scaled to {share * 100:.0f} percent (not the still's own px)", a, [])], [(f"THE NEW TAKE ({offer['take']}) at 8.33 L, the whole window scaled to {share * 100:.0f} percent (not the still's own px)", b, [])]])]
    title = f"Dusk Knight - Working - The grass painted firmer, one new take of the base beside today's, both at 8.33 L, LA1.3, page {total} of {total}, the computer, the closer start, the whole window, {main_said}"
    p35.page(title, under, legend([('start', WIDE)]), blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'firm-sheet.json'), 'w'), indent=1)
    for word, w in pages + [('start', WIDE)]: print(said(word, w))


if __name__ == '__main__':
    main()
