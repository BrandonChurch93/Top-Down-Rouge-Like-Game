#!/usr/bin/env python3
"""assets-src/floor-la1/proof_sharp.py: THE GRASS SHARPENED BY SCRIPT, TODAY BESIDE A MILD STEP AND ONE STEP STRONGER
(row O1842 of work/OWED.md; the lead's word of Dec 9, 2026, 3:57 PM MT: "YES to the sheet, and NOW ...: the ground at
the closer start is the first thing a player sees, and the sharpening costs no byte ... One sheet: the iPad and one
phone at least, at the closer start at true size, today beside the mild step and one step stronger. Nothing goes into
the pack before my word.").

  python3 assets-src/floor-la1/offer_sharp.py mild out/work/floors/sharp-mild
  python3 assets-src/floor-la1/offer_sharp.py stronger out/work/floors/sharp-stronger
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view data --dense --out out/work/floors/sharp-today
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view data --offer out/work/floors/sharp-mild --packed game --out out/work/floors/sharp-mild-stills
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view data --offer out/work/floors/sharp-stronger --packed game --out out/work/floors/sharp-stronger-stills
  (git rev-parse HEAD > TREE.txt in each of the three folders of stills)
  python3 assets-src/floor-la1/proof_sharp.py out/work/floors/sharp-today out/work/floors/sharp-mild-stills out/work/floors/sharp-stronger-stills "<main, in words>" <the faults' file> <the file of what is seen>

The stills are the floors' dev page's (tests/world/floors/dev/courtyard.ts): a run of the real rules at the first
land's first Walled Courtyard, ridden by the page's own rider (no committed replay), the packs through the app's door,
the build's own scene and painters; no interface. TODAY: the game's own files. A STEP: assets-src/ as it is but for ONE
file, the base's tile sharpened by offer_sharp.py, packed by the game's own packer into a folder of out/ (never
public/assets/): the same frame under the same name and of the same px. No file of the game is changed and no pack of
the game is cut. This script changes no pixel of a still; a 300 percent panel is the still's px each laid three by
three (nearest).

IT PROVES BEFORE IT WRITES, for each window, ON THE STILLS (PNG):
  - each still is the picture its FACTS name (sha256); the three are of one tree, one tick, one view and one place of
    the knight (FACTS); TODAY's FACTS name no offer, each step's FACTS name its step and ONE file (base.png), the tile
    in the offer's folder is the one they name and the tile it was made from is the base in use (sha256);
  - ONE STATE: the scene's still with no picture laid (its stand-ins alone, drawn by the same run before the packs) is,
    by the sha256 its FACTS hold, the same picture in the three runs (those three files were not kept: short disk);
  - the three stills differ px for px, each pair of them;
  - THE TILE IS READ BACK FROM THE DRAWN PICTURE: in the box of the plainest grass (found by script on TODAY's still,
    off the knight) each still is laid beside the three tiles as the lay lays them there (each tile's file sampled at
    the box's places by the view and the lay; the place found once, on TODAY's still with today's tile, to an eighth of
    a px); each still lies nearer its OWN tile than either of the others, by less than HALF their distance (asserted);
  - THE GRASS IS DRAWN FINER STEP BY STEP: the mean step between neighbours in that box rises TODAY, MILD, STRONGER
    (asserted), on the drawn stills;
  - no two panels of a row are equal px for px.
It writes proof/sharp-sheet.json."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
from proof_dense import read, differs, plainest, mean_step, GRASS  # noqa: E402
from proof_firm import laid, things_box, about  # noqa: E402

WINDOWS = {'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
STEPS = ('today', 'mild', 'stronger')
WORD = {'today': 'TODAY', 'mild': 'THE MILD STEP', 'stronger': 'ONE STEP STRONGER'}
MODEL_BASE = 'gpt_image_2_6_sunburst'
MODEL_THINGS = 'gpt_image_2_6_flare'
MARK = 'The grass sharpened by script'
WHOLE, STAND_INS = 'through the door', 'stand-ins'
# The script's own frames and bounds, in px or as shares: none a number of the game.
PANEL = (720, 600)                 # the 100 percent panel about the knight
THINGS = (720, 380)                # the 100 percent panel about the wear and the paving
NEAR = (240, 150)                  # the box of plain grass shown at 300 percent, in the middle of the plainest box
TIMES = 3
COARSE, FINE = 8, 0.125            # the tile's place is looked for this many px each way, then to this share of a px
HALF = 0.5                         # "nearer": less than this share of each other tile's distance


def sha_of(path): return hashlib.sha256(open(os.path.join(ROOT, path), 'rb').read()).hexdigest()


def far(still, tile, view, t_l, box, dx, dy):
    """How far a still's box lies from a tile laid there, px for px: the mean step of 255."""
    H, W = still.shape[:2]
    return float(np.abs(still[box[1]:box[3], box[0]:box[2]] - laid(tile, view, W, H, t_l, box, dx, dy).astype(np.float32)).mean())


def one(facts, window, tiles, t_l):
    out, pics, arr = {}, {}, {}
    plain = {}
    for k in STEPS:
        named = {s['kind']: s for s in facts[k]['stills'] if s['window'] == window}
        s = named[WHOLE]
        assert sha_of(s['file']) == s['sha256'], (window, k, 'the still is not the picture the facts name')
        out[k] = s; pics[k] = Image.open(os.path.join(ROOT, s['file'])).convert('RGB'); arr[k] = read(s['file'])
        plain[k] = named[STAND_INS]['sha256']
        assert named[STAND_INS]['tick'] == s['tick'] and named[STAND_INS]['view'] == s['view'], (window, k, 'the still of the stand-ins is of another tick or view')
    f = out['today']
    for k, s in out.items():
        assert s['tick'] == f['tick'] and s['view'] == f['view'] and s['rider'] == f['rider'], (window, k, 'the still is of another tick, view or place of the knight')
        assert s['parts'] == f['parts'] and s['pictures'] == f['pictures'], (window, k, 'the scene lists other parts')
    assert len(set(plain.values())) == 1, (window, 'the stills with no picture laid are not one picture: not one state', plain)
    H, W = arr['today'].shape[:2]
    view = f['view']; px = W / view['w']
    assert abs(H / view['h'] - px) < 1e-6 * px, (window, 'the still has not one px a L both ways')
    pairs = {}
    for a, b in (('today', 'mild'), ('today', 'stronger'), ('mild', 'stronger')):
        n = int(differs(arr[a], arr[b]).sum())
        assert n > 0, (window, a, b, 'two stills are equal px for px')
        pairs[f'{a} and {b}'] = n
    same = ~(differs(arr['today'], arr['mild']) | differs(arr['today'], arr['stronger']))
    kx = W / 2 + (f['rider']['x'] - view['x']) * px; ky = H / 2 + (f['rider']['y'] - view['y']) * px
    grass = plainest(arr['today'], (kx, ky))
    # the tile's place on the still, found once: TODAY's still against today's tile
    best = min((far(arr['today'], tiles['today'], view, t_l, grass, dx, dy), dx, dy) for dy in range(-COARSE, COARSE + 1) for dx in range(-COARSE, COARSE + 1))
    assert abs(best[1]) < COARSE and abs(best[2]) < COARSE, (window, 'the tile\'s place lies at the edge of the places looked at', best)
    shifts = np.arange(-1, 1 + FINE / 2, FINE)
    best = min((far(arr['today'], tiles['today'], view, t_l, grass, best[1] + dx, best[2] + dy), float(best[1] + dx), float(best[2] + dy)) for dy in shifts for dx in shifts)
    got = {'tick': f['tick'], 'clock_s': round(f['clockS'], 2), 'the_view': view, 'px_a_L': round(px, 2), 'the_tiles_side_L': t_l, 'the_tiles_side_on_the_window_px': round(t_l * px, 1),
           'one_px_of_the_tile_is_drawn_over_px_of_the_window': round(t_l * px / tiles['today'].shape[0], 3), 'the_knight_on_the_still_px': [round(kx, 1), round(ky, 1)],
           'px_of_the_window': W * H, 'px_that_differ': pairs, 'px_equal_in_all_three': int(same.sum()), 'the_still_with_no_picture_laid_sha256_in_all_three_runs': plain['today'],
           'the_box_of_the_plainest_grass': list(grass), 'the_tiles_place_on_the_still_px': [best[1], best[2]], 'read_back': {},
           'stills': {k: {'file': s['file'], 'sha256': s['sha256']} for k, s in out.items()}}
    for k in STEPS:
        d = {j: round(far(arr[k], tiles[j], view, t_l, grass, best[1], best[2]), 2) for j in STEPS}
        for j in STEPS:
            if j != k: assert d[k] < HALF * d[j], (window, k, 'the still does not lie nearer its own tile', d)
        got['read_back'][k] = {'far_from_each_tile_laid_there_of_255': d, 'mean_step_between_neighbours_in_the_grass_box': mean_step(arr[k], grass)}
    fine = [got['read_back'][k]['mean_step_between_neighbours_in_the_grass_box'] for k in STEPS]
    assert fine[0] < fine[1] < fine[2], (window, 'the grass is not drawn finer step by step', fine)
    box, shares = things_box(arr['today'], (kx, ky))
    got['the_box_of_the_wear_and_the_paving'] = {'box': list(box), 'shares_paving_earth_grass_today': shares, 'mean_step_between_neighbours': {k: mean_step(arr[k], box) for k in STEPS}}
    return got, pics


def main():
    d_today, d_mild, d_strong, main_said, fault_file, seen_file = sys.argv[1:7]
    fault, seen = (' '.join(open(p).read().split()) for p in (fault_file, seen_file))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    dirs = {'today': d_today, 'mild': d_mild, 'stronger': d_strong}
    facts = {k: json.load(open(os.path.join(ROOT, d, 'FACTS.json'))) for k, d in dirs.items()}
    trees = {open(os.path.join(ROOT, d, 'TREE.txt')).read().strip() for d in dirs.values()}
    assert len(trees) == 1, 'the rides are not of one tree'
    tree = trees.pop()
    assert facts['today'].get('offer') is None, 'the folder of today holds an offer'
    in_use = sha_of('assets-src/floor-la1/base.png')
    tiles = {'today': np.asarray(Image.open(os.path.join(HERE, 'base.png')).convert('RGB'))}
    offers = {}
    for k in ('mild', 'stronger'):
        o = facts[k]['offer']
        assert o is not None and o['step'] == k and o['files'] == ['base.png'] and o['part'] == 'floor-la1', (k, 'the folder does not hold that step, or more than the one file')
        path = os.path.join(o['folder'], 'base.png')
        assert sha_of(path) == o['base_sha256'], (k, 'the offered tile is not the one its facts name')
        assert o['base_in_use_sha256'] == in_use, (k, 'the base in use is not the one the step was made from')
        assert o['frames_added'] == 0 and o['base_px'] == list(tiles['today'].shape[1::-1]), (k, 'the offer adds a frame or has other px')
        tiles[k] = np.asarray(Image.open(os.path.join(ROOT, path)).convert('RGB')); offers[k] = o
    assert offers['mild']['base_sha256'] != offers['stronger']['base_sha256'], 'the two steps are one tile'
    f0 = facts['today']
    t_l = next(s for s in f0['stills'] if 'tileL' in s)['tileL']['today']
    numbers = {'made': 'python3 assets-src/floor-la1/proof_sharp.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': f0['seed'],
               'the_base_in_use_sha256': in_use, 'the_steps': offers, 'the_tile_px': list(tiles['today'].shape[:2]), 'nothing_packed_no_file_of_the_game': True, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rows = {w: one(facts, w, tiles, t_l) for w in WINDOWS}
    for w in WINDOWS: numbers['windows'][w] = rows[w][0]

    def said(w):
        r = rows[w][0]; rb = r['read_back']
        back = '; '.join(f"{WORD[k]}'s still lies {rb[k]['far_from_each_tile_laid_there_of_255'][k]} of 255 from its own tile and " + ' and '.join(f"{rb[k]['far_from_each_tile_laid_there_of_255'][j]} from {WORD[j].lower() if j != 'today' else 'today'}'s" for j in STEPS if j != k) for k in STEPS)
        return (f"{WINDOWS[w]}, tick {r['tick']}, {r['px_a_L']} px of the window a L, the tile's side {r['the_tiles_side_on_the_window_px']} px there, one px of the tile over {r['one_px_of_the_tile_is_drawn_over_px_of_the_window']} px of the window: "
                f"px that differ of {r['px_of_the_window']:,}: today and mild {r['px_that_differ']['today and mild']:,}, today and stronger {r['px_that_differ']['today and stronger']:,}, mild and stronger {r['px_that_differ']['mild and stronger']:,}; "
                f"{r['px_equal_in_all_three']:,} px are equal in all three (what covers the grass); READ BACK in the grass box {r['the_box_of_the_plainest_grass']}, the tile's place found at {r['the_tiles_place_on_the_still_px']} px: {back}; "
                f"mean step between neighbours in that box: today {rb['today']['mean_step_between_neighbours_in_the_grass_box']}, mild {rb['mild']['mean_step_between_neighbours_in_the_grass_box']}, stronger {rb['stronger']['mean_step_between_neighbours_in_the_grass_box']} of 255.")

    m, s = offers['mild'], offers['stronger']
    SHORT = {'ipad': 'the iPad', 'phoneUpright': 'the upright phone'}

    def legend(w):
      return [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE GRASS OF LAND 1 SHARPENED BY SCRIPT: the base tile in use as it is (TODAY) beside the same tile with the fine detail of its lightness raised by a MILD step and by ONE STEP STRONGER, each laid as the game lays the base, at the Walled Courtyard (LA1.3), "
         "at the closer start, at TRUE SIZE (a panel at 100 percent is the still's own px). The lead's word of Dec 9, 2026, 3:57 PM MT: \"the ground at the closer start is the first thing a player sees, and the sharpening costs no byte ... today beside the mild step and one step stronger. Nothing goes into the pack before my word.\" "
         "The question: does the ground read less soft beside the knight, and which step, if any. NOTHING OF IT IS IN THE GAME: each sharpened tile lies in a folder of out/ and in no pack of the game; it has the px of the tile in use, so it adds no byte of picture memory and no frame."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. THE GRASS: the take floor_base_t9 (generated, model {MODEL_BASE}, its bytes untouched; base takes made 14, in use 1, none approved), joined to itself and its colours cast toward LA1's by script (assets-src/floor-la1/make.py): that is TODAY. "
         f"THE TWO STEPS are that tile sharpened BY SCRIPT (assets-src/floor-la1/offer_sharp.py): each px takes, on its three colours alike, a share of the difference between its lightness and the lightness blurred; MILD: blur {m['blur_px']} px, {m['times']} times; STRONGER: blur {s['blur_px']} px, {s['times']} times (the script's own two steps, picked by eye; none a number of the game). "
         f"The blur reads across the tile's edges, so the tile still repeats by itself (asserted by the script). THE PAVING, THE WORN EARTH, THE STONES, THE FLOWERS AND THE PILLARS are cut by script from takes of {MODEL_THINGS}, the same files in all three panels, NOT sharpened. "
         "BY CODE: where each piece lies and at what side (src/world/floors/). The knight is of another part."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}. ONE RIDE, made three times: the dev page's own ride of the real rules by inputs alone, seed {f0['seed']} "
         "(no committed replay; no stored ride recorded or played), once with the game's own files (TODAY) and once with each step's one file; the three are of one tick, one view and one place of the knight. "
         f"A dev page on the build's own scene and painters, the packs through the app's door, no interface; each still is drawn at the whole tick by the page's own scene, not window.game.draw(). No enemy has come at that tick. Chrome {f0['browser']}, drawing {f0['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE', "For each window: the stills are the pictures their FACTS name; the three are not equal px for px, each pair; ONE STATE: the scene's still with no picture laid is one picture in the three runs (by the sha256 the FACTS hold; those files were not kept); "
         "each step's FACTS name ONE file, the tile; THE TILE IS READ BACK FROM THE DRAWN PICTURE: in the box of the plainest grass each still lies nearer its own tile, laid there from its file by the view and the lay, than either other tile, by less than half (asserted); the grass is drawn finer step by step (asserted). "
         + said(w)),
        ('THE MARGINS', "A panel at 100 percent is the still's own px, not scaled: the true size of that window. A panel at 300 percent is the still's px each laid three by three, not smoothed. No tick is drawn on this sheet. The page is a JPEG of quality 92: its own loss lies over every panel alike."),
        ('WHAT IS SEEN', seen),
    ]
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. An offer: nothing of it is in the game. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if MARK in old: os.remove(os.path.join(p35.OUT, old))

    def three(cut_of, label, why):
        row = [(label(k), cut_of(k), []) for k in STEPS]
        for i in range(3):
            for j in range(i + 1, 3):
                assert row[i][1].size == row[j][1].size and row[i][1].tobytes() != row[j][1].tobytes(), (why, STEPS[i], STEPS[j], 'two panels of a row are equal')
        return [row]

    cuts = {}
    for n, w in enumerate(WINDOWS):
        blocks = []
        r, pics = rows[w]
        W, H = pics['today'].size
        kx, ky = r['the_knight_on_the_still_px']
        cut = about((kx, ky - 0.12 * PANEL[1], kx, ky - 0.12 * PANEL[1]), PANEL, W, H)
        assert cut[0] <= kx < cut[2] and cut[1] <= ky < cut[3], (w, 'the knight is not in the cut')
        th = r['the_box_of_the_wear_and_the_paving']
        tcut = about(tuple(th['box']), THINGS, W, H)
        g = r['the_box_of_the_plainest_grass']
        near = about(tuple(g), NEAR, W, H)
        assert g[0] <= near[0] and g[1] <= near[1] and near[2] <= g[2] and near[3] <= g[3], (w, 'the 300 percent box is not in the grass box')
        cuts[w] = {'about_the_knight': list(cut), 'the_wear_and_the_paving': list(tcut), 'the_grass_at_300_percent': list(near)}
        rb = r['read_back']
        note = {k: f"mean step between neighbours in the grass box {rb[k]['mean_step_between_neighbours_in_the_grass_box']} of 255" for k in STEPS}
        blocks.append((f"{WINDOWS[w]}, the closer start ({start}), tick {r['tick']}: AT TRUE SIZE (100 percent), about the knight",
                       three(lambda k: pics[k].crop(cut), lambda k: f"{WORD[k]}, 100 percent" + ('' if k == 'today' else f": the tile sharpened, blur {offers[k]['blur_px']} px, {offers[k]['times']} times"), (w, 'knight'))))
        blocks.append((f"{WINDOWS[w]}: THE WEAR AND THE PAVING LYING IN THE GRASS, at true size (100 percent)",
                       three(lambda k: pics[k].crop(tcut), lambda k: f"{WORD[k]}, 100 percent: the same wear, paving, stones and flowers files, not sharpened", (w, 'things'))))
        blocks.append((f"{WINDOWS[w]}: THE PLAIN GRASS AT 300 PERCENT, a box of {NEAR[0]} by {NEAR[1]} px of the still",
                       three(lambda k: pics[k].crop(near).resize((NEAR[0] * TIMES, NEAR[1] * TIMES), Image.NEAREST), lambda k: f"{WORD[k]}, 300 percent (each px of the still three by three); {note[k]}", (w, 'grass'))))
        width = max(2 * 28 + sum(p.width for _, p, _ in row) + 14 * (len(row) - 1) for _, rs in blocks for row in rs)
        for h_, _ in blocks: assert p25.font(23, True).getlength(h_) <= width - 2 * 28, ('a heading is wider than its page', h_)
        title = f"Dusk Knight - Working - {MARK}, today beside a mild step and one step stronger, LA1.3, at the closer start at true size, page {n + 1} of {len(WINDOWS)}, {SHORT[w]}, {main_said}"
        p35.page(title, under, legend(w), blocks, title, numbers)
    numbers['the_panels_cuts'] = cuts
    json.dump(numbers, open(os.path.join(p35.OUT, 'sharp-sheet.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))
    for pg in numbers['pages']: print(pg)


if __name__ == '__main__':
    main()
