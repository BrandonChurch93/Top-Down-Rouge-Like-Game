#!/usr/bin/env python3
"""assets-src/floor-la1/proof_wear.py: THE WORN EARTH WITH THE MILD STEP, A TRIAL BY SCRIPT (the lead's word of Dec 9,
2026, 4:37 PM MT: "THE WORN EARTH: the same mild step tried by script on the five pieces of wear, their colour alone,
the edge of their see-through part untouched; one sheet of the same panes; keep it if it reads as one ground with the
grass, leave it and name the soft earth at the top of your report if it does not.").

  python3 assets-src/floor-la1/offer_sharp.py mild out/work/floors/sharp-mild
  python3 assets-src/floor-la1/offer_sharp.py mild out/work/floors/sharp-mild-wear wear
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view data --dense --out out/work/floors/wear-today
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view data --offer out/work/floors/sharp-mild --packed game --out out/work/floors/wear-mild
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view data --offer out/work/floors/sharp-mild-wear --packed game --out out/work/floors/wear-both
  (git rev-parse HEAD > TREE.txt in each of the three folders of stills)
  python3 assets-src/floor-la1/proof_wear.py out/work/floors/wear-today out/work/floors/wear-mild out/work/floors/wear-both "<main, in words>" <the faults' file> <the file of what is seen>

The stills are the floors' dev page's (tests/world/floors/dev/courtyard.ts), as proof_sharp.py's: the same ride, the
same panes. TODAY: the game's own files. THE GRASS ALONE: assets-src/ as it is but for the base's tile with the mild
step. THE GRASS AND THE EARTH: that tile and the five pieces of wear with the same step on their colour alone
(offer_sharp.py, wear_sharpened), each set packed by the game's own packer into a folder of out/. No file of the game
is changed and no pack of the game is cut. This script changes no pixel of a still.

IT PROVES BEFORE IT WRITES, for each window, ON THE STILLS (PNG):
  - each still is the picture its FACTS name (sha256); the three are of one tree, one tick, one view and one place of
    the knight; TODAY's FACTS name no offer; THE GRASS ALONE names ONE file, the tile; THE GRASS AND THE EARTH names the
    tile and the five pieces, the SAME tile (sha256), and each piece in its folder is the one its facts name;
  - THE SEE-THROUGH PART IS UNTOUCHED: each offered piece of wear, read from its file, has the see-through part of the
    piece in use to the byte, and the px of it;
  - ONE STATE: the scene's still with no picture laid is one picture in the three runs (sha256);
  - the three stills differ px for px, each pair of them;
  - THE STEP IS READ BACK FROM THE DRAWN PICTURE: of the px that are worn earth by their colour on TODAY's still, most
    differ between the two offers (more than HALF, asserted), and of the px that are grass few do (under FEW); the mean
    step between neighbours in the worn earth rises from THE GRASS ALONE to THE GRASS AND THE EARTH (asserted), and in
    the grass it does not move by more than a hundredth of itself (asserted): the earth was changed and the grass not;
  - no two panels of a row are equal px for px.
It writes proof/wear-sheet.json."""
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
from proof_dense import read, differs  # noqa: E402
from proof_firm import things_box, about, STONE  # noqa: E402

WINDOWS = {'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
SHORT = {'ipad': 'the iPad', 'phoneUpright': 'the upright phone'}
STEPS = ('today', 'grass', 'both')
WORD = {'today': 'TODAY', 'grass': 'THE MILD STEP ON THE GRASS ALONE', 'both': 'THE MILD STEP ON THE GRASS AND THE WORN EARTH'}
MODEL_BASE = 'gpt_image_2_6_sunburst'
MODEL_THINGS = 'gpt_image_2_6_flare'
MARK = 'The worn earth with the mild step'
WEAR = ('wear_a', 'wear_b', 'wear_c', 'wear_d', 'wear_e')   # the five pieces, as offer_sharp.py names them (asserted against the offer's facts)
WHOLE, STAND_INS = 'through the door', 'stand-ins'
# The script's own frames and bounds, in px or as shares: none a number of the game.
PANEL = (720, 600)                 # the 100 percent panel about the knight
THINGS = (720, 380)                # the 100 percent panel about the wear and the paving
NEAR = (240, 150)                  # the box of worn earth shown at 300 percent
TIMES = 3
GRID = 20                          # the step of the places looked at for that box
OFF_KNIGHT = 260                   # it keeps this far from the knight
HALF, FEW, HUNDREDTH = 0.5, 0.25, 0.01


def sha_of(path): return hashlib.sha256(open(os.path.join(ROOT, path), 'rb').read()).hexdigest()


def masks(today):
    """The px of a still by their colour, as proof_firm.py tells them: worn earth, paving, grass."""
    r, g, b = (today[..., i].astype(np.float32) for i in range(3))
    off = (r - g) >= STONE[0]
    return off & ((g - b) >= STONE[1]), off & ((g - b) < STONE[1]), ~off


def step_in(a, mask):
    """The mean step between a px and its right neighbour, of 255, where both are of the mask."""
    g = a.astype(np.float32).mean(axis=2)
    both = mask[:, 1:] & mask[:, :-1]
    return round(float(np.abs(g[:, 1:] - g[:, :-1])[both].mean()), 2)


def earth_box(earth, knight):
    """The box, of the 300 percent panel's size, that holds the most worn earth, off the knight."""
    H, W = earth.shape
    I = np.pad(np.cumsum(np.cumsum(earth.astype(np.float64), 0), 1), ((1, 0), (1, 0)))
    best, where = -1.0, None
    for y in range(0, H - NEAR[1], GRID):
        for x in range(0, W - NEAR[0], GRID):
            if abs(x + NEAR[0] / 2 - knight[0]) < OFF_KNIGHT + NEAR[0] / 2 and abs(y + NEAR[1] / 2 - knight[1]) < OFF_KNIGHT + NEAR[1] / 2: continue
            v = I[y + NEAR[1], x + NEAR[0]] - I[y, x + NEAR[0]] - I[y + NEAR[1], x] + I[y, x]
            if v > best: best, where = v, (x, y, x + NEAR[0], y + NEAR[1])
    return where, round(best / (NEAR[0] * NEAR[1]), 3)


def one(facts, window):
    out, pics, arr, plain = {}, {}, {}, {}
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
    pairs = {}
    for a, b in (('today', 'grass'), ('today', 'both'), ('grass', 'both')):
        n = int(differs(arr[a], arr[b]).sum())
        assert n > 0, (window, a, b, 'two stills are equal px for px')
        pairs[f'{a} and {b}'] = n
    earth, stone, grass = masks(arr['today'])
    d = differs(arr['grass'], arr['both'])
    shares = {'of_the_worn_earth': round(float(d[earth].mean()), 3), 'of_the_grass': round(float(d[grass].mean()), 3), 'of_the_paving': round(float(d[stone].mean()), 3)}
    assert shares['of_the_worn_earth'] > HALF and shares['of_the_grass'] < FEW, (window, 'the two offers do not differ where the worn earth lies', shares)
    steps = {'in_the_worn_earth': {k: step_in(arr[k], earth) for k in STEPS}, 'in_the_grass': {k: step_in(arr[k], grass) for k in STEPS}}
    e, g = steps['in_the_worn_earth'], steps['in_the_grass']
    assert e['both'] > e['grass'], (window, 'the worn earth is not drawn finer with the step', e)
    assert abs(g['both'] - g['grass']) <= HUNDREDTH * g['grass'], (window, 'the grass moved with the earth\'s step', g)
    kx = W / 2 + (f['rider']['x'] - view['x']) * px; ky = H / 2 + (f['rider']['y'] - view['y']) * px
    box, tshares = things_box(arr['today'], (kx, ky))
    ebox, eshare = earth_box(earth, (kx, ky))
    got = {'tick': f['tick'], 'clock_s': round(f['clockS'], 2), 'the_view': view, 'px_a_L': round(px, 2), 'the_knight_on_the_still_px': [round(kx, 1), round(ky, 1)], 'px_of_the_window': W * H,
           'px_by_their_colour_on_todays_still': {'worn_earth': int(earth.sum()), 'paving': int(stone.sum()), 'grass': int(grass.sum())},
           'px_that_differ': pairs, 'share_that_differs_between_the_two_offers': shares, 'mean_step_between_neighbours': steps,
           'the_earth_as_a_share_of_the_grass': {k: round(e[k] / g[k], 3) for k in STEPS},
           'the_still_with_no_picture_laid_sha256_in_all_three_runs': plain['today'],
           'the_box_of_the_wear_and_the_paving': {'box': list(box), 'shares_paving_earth_grass_today': tshares},
           'the_box_of_the_worn_earth_at_300_percent': {'box': list(ebox), 'share_of_worn_earth_today': eshare},
           'stills': {k: {'file': s['file'], 'sha256': s['sha256']} for k, s in out.items()}}
    return got, pics


def main():
    d_today, d_grass, d_both, main_said, fault_file, seen_file = sys.argv[1:7]
    fault, seen = (' '.join(open(p).read().split()) for p in (fault_file, seen_file))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    dirs = {'today': d_today, 'grass': d_grass, 'both': d_both}
    facts = {k: json.load(open(os.path.join(ROOT, d, 'FACTS.json'))) for k, d in dirs.items()}
    trees = {open(os.path.join(ROOT, d, 'TREE.txt')).read().strip() for d in dirs.values()}
    assert len(trees) == 1, 'the rides are not of one tree'
    tree = trees.pop()
    assert facts['today'].get('offer') is None, 'the folder of today holds an offer'
    in_use = sha_of('assets-src/floor-la1/base.png')
    og, ob = facts['grass']['offer'], facts['both']['offer']
    assert og['step'] == 'mild' and og['files'] == ['base.png'] and og['part'] == 'floor-la1', 'the grass alone is not the mild step\'s one file'
    assert ob['step'] == 'mild' and ob['files'] == sorted(['base.png'] + [n + '.png' for n in WEAR]) and ob['part'] == 'floor-la1', 'the grass and the earth is not the tile and the five pieces'
    assert og['base_sha256'] == ob['base_sha256'] and og['base_in_use_sha256'] == in_use == ob['base_in_use_sha256'], 'the two offers are not of one tile'
    for o in (og, ob): assert sha_of(os.path.join(o['folder'], 'base.png')) == o['base_sha256'], 'an offered tile is not the one its facts name'
    assert sorted(ob['wear']) == sorted(WEAR), 'the offer holds other pieces of wear'
    wear = {}
    for n in WEAR:
        w_ = ob['wear'][n]
        path = os.path.join(ob['folder'], n + '.png')
        assert sha_of(path) == w_['sha256'] and sha_of(f'assets-src/floor-la1/{n}.png') == w_['in_use_sha256'], (n, 'the piece is not the one its facts name')
        new, was = np.asarray(Image.open(os.path.join(ROOT, path))), np.asarray(Image.open(os.path.join(HERE, n + '.png')))
        assert new.shape == was.shape and new.shape[2] == 4 and (new[..., 3] == was[..., 3]).all(), (n, 'the see-through part of the piece was touched')
        assert (new[..., :3] != was[..., :3]).any(), (n, 'the colour of the piece is as it was')
        wear[n] = {'px': w_['px'], 'bytes_in_use': w_['in_use_bytes'], 'bytes_offered': w_['bytes'], 'sha256_offered': w_['sha256'], 'see_through_part_equal_to_the_byte': True, 'px_seen': w_['px_seen'], 'px_seen_whose_colour_differs': w_['px_seen_whose_colour_differs']}
    b_use, b_off = sum(v['bytes_in_use'] for v in wear.values()), sum(v['bytes_offered'] for v in wear.values())
    f0 = facts['today']
    numbers = {'made': 'python3 assets-src/floor-la1/proof_wear.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': f0['seed'],
               'the_mild_step': {'blur_px': ob['blur_px'], 'times': ob['times']}, 'the_tile_offered_sha256': ob['base_sha256'], 'the_five_pieces_of_wear': wear, 'the_five_files_bytes': {'in_use': b_use, 'offered': b_off},
               'nothing_packed_no_file_of_the_game': True, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rows = {w: one(facts, w) for w in WINDOWS}
    for w in WINDOWS: numbers['windows'][w] = rows[w][0]

    def said(w):
        r = rows[w][0]; sh, st, rel = r['share_that_differs_between_the_two_offers'], r['mean_step_between_neighbours'], r['the_earth_as_a_share_of_the_grass']
        c = r['px_by_their_colour_on_todays_still']
        return (f"{WINDOWS[w]}, tick {r['tick']}, {r['px_a_L']} px of the window a L: px that differ of {r['px_of_the_window']:,}: today and the grass alone {r['px_that_differ']['today and grass']:,}, today and both {r['px_that_differ']['today and both']:,}, the grass alone and both {r['px_that_differ']['grass and both']:,}; "
                f"BY THEIR COLOUR ON TODAY'S STILL {c['worn_earth']:,} px are worn earth, {c['grass']:,} grass, {c['paving']:,} paving; READ BACK: between the two offers {sh['of_the_worn_earth']} of the worn earth's px differ, {sh['of_the_grass']} of the grass's (where thin earth lies over it), {sh['of_the_paving']} of the paving's; "
                f"MEAN STEP between neighbours IN THE WORN EARTH: today {st['in_the_worn_earth']['today']}, the grass alone {st['in_the_worn_earth']['grass']}, both {st['in_the_worn_earth']['both']} of 255; IN THE GRASS: {st['in_the_grass']['today']}, {st['in_the_grass']['grass']}, {st['in_the_grass']['both']}; "
                f"the earth's step as a share of the grass's: today {rel['today']}, the grass alone {rel['grass']}, both {rel['both']}.")

    def legend(w):
        return [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE WORN EARTH OF LAND 1 WITH THE MILD STEP, A TRIAL: the ground as it is (TODAY), with the mild step of sharpening on the grass's tile alone (the lead's pick of Dec 9, 2026, 4:37 PM MT), and with the same step on the five pieces of worn earth too, their colour alone, at the Walled Courtyard (LA1.3), "
             "at the closer start, at TRUE SIZE, in the panes of the sheet of the sharpened grass. The lead's word: \"the same mild step tried by script on the five pieces of wear, their colour alone, the edge of their see-through part untouched; one sheet of the same panes; keep it if it reads as one ground with the grass, leave it and name the soft earth at the top of your report if it does not.\" "
             "The question: with the grass sharpened, does the earth read as one ground with it, with the step or without. NOTHING OF IT IS IN THE GAME: the files lie in folders of out/ and in no pack of the game; each has the px of the file in use, so no byte of picture memory and no frame is added."),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. THE GRASS: the take floor_base_t9 (generated, model {MODEL_BASE}, its bytes untouched; base takes made 14, in use 1, none approved), joined and cast by script (assets-src/floor-la1/make.py). "
             f"THE WORN EARTH: five pieces cut by script from the take floor_earth_t7 (generated, model {MODEL_THINGS}, its bytes untouched; earth takes made 10, in use 1, the seventh, none approved), each with a see-through part the script drew (make.py). "
             f"THE STEP is BY SCRIPT (assets-src/floor-la1/offer_sharp.py): each px takes, on its three colours alike, a share of the difference between its lightness and the lightness blurred: blur {ob['blur_px']} px, {ob['times']} times (the script's own step, picked by eye; no number of the game), on the tile and, in the third panel, on the colour of each piece of wear; "
             f"THE SEE-THROUGH PART OF EVERY PIECE IS THE SAME TO THE BYTE (asserted on the files). The five files: {b_use:,} B in use, {b_off:,} B with the step. THE PAVING, THE STONES, THE FLOWERS AND THE PILLARS are cut by script from takes of {MODEL_THINGS}, the same files in all three panels, NOT sharpened. The knight is of another part."),
            ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}) and this sheet's own files over it; the data's start of the view there: {start}. This script ran on the tree {here}. ONE RIDE, made three times: the dev page's own ride of the real rules by inputs alone, seed {f0['seed']} "
             "(no committed replay; no stored ride recorded or played), once with the game's own files and once with each set of offered files; the three are of one tick, one view and one place of the knight. "
             f"A dev page on the build's own scene and painters, the packs through the app's door, no interface; each still is drawn by the page's own scene halfway between the tick before and its own tick (the scene's alpha one half; the knight holds still, so he stands at his place), not by window.game.draw(). No enemy has come at that tick. Chrome {f0['browser']}, drawing {f0['drawing']}."),
            ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE', "For each window: the stills are the pictures their FACTS name; the three are not equal px for px, each pair; ONE STATE: the scene's still with no picture laid is one picture in the three runs; the two offers hold the SAME tile; "
             "THE STEP IS READ BACK FROM THE DRAWN PICTURE: the two offers differ in most px that are worn earth by their colour and in few that are grass (asserted); the earth is drawn finer with the step and the grass is not moved by it (asserted). "
             + said(w)),
            ('THE MARGINS', "A panel at 100 percent is the still's own px, not scaled: the true size of that window. A panel at 300 percent is the still's px each laid three by three, not smoothed. No tick is drawn on this sheet. The page is a JPEG of quality 92: its own loss lies over every panel alike."),
            ('WHAT IS SEEN', seen),
        ]
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. A trial: nothing of it is in the game. "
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
        tcut = about(tuple(r['the_box_of_the_wear_and_the_paving']['box']), THINGS, W, H)
        near = tuple(r['the_box_of_the_worn_earth_at_300_percent']['box'])
        cuts[w] = {'about_the_knight': list(cut), 'the_wear_and_the_paving': list(tcut), 'the_worn_earth_at_300_percent': list(near)}
        st = r['mean_step_between_neighbours']['in_the_worn_earth']
        blocks.append((f"{WINDOWS[w]}, the closer start ({start}), tick {r['tick']}: AT TRUE SIZE (100 percent), about the knight", three(lambda k: pics[k].crop(cut), lambda k: f"{WORD[k]}, 100 percent", (w, 'knight'))))
        blocks.append((f"{WINDOWS[w]}: THE WEAR AND THE PAVING LYING IN THE GRASS, at true size (100 percent)", three(lambda k: pics[k].crop(tcut), lambda k: f"{WORD[k]}, 100 percent", (w, 'things'))))
        blocks.append((f"{WINDOWS[w]}: THE WORN EARTH AT 300 PERCENT, a box of {NEAR[0]} by {NEAR[1]} px of the still",
                       three(lambda k: pics[k].crop(near).resize((NEAR[0] * TIMES, NEAR[1] * TIMES), Image.NEAREST), lambda k: f"{WORD[k]}, 300 percent (each px of the still three by three); mean step between neighbours in the worn earth of the window {st[k]} of 255", (w, 'earth'))))
        width = max(2 * 28 + sum(p.width for _, p, _ in row) + 14 * (len(row) - 1) for _, rs in blocks for row in rs)
        for h_, _ in blocks: assert p25.font(23, True).getlength(h_) <= width - 2 * 28, ('a heading is wider than its page', h_)
        title = f"Dusk Knight - Working - {MARK}, a trial, today beside the grass alone and both, LA1.3, the closer start at true size, page {n + 1} of {len(WINDOWS)}, {SHORT[w]}, {main_said}"
        p35.page(title, under, legend(w), blocks, title, numbers)
    numbers['the_panels_cuts'] = cuts
    json.dump(numbers, open(os.path.join(p35.OUT, 'wear-sheet.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))
    for pg in numbers['pages']: print(pg)


if __name__ == '__main__':
    main()
