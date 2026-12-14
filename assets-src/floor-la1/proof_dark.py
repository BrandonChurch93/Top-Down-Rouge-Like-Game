#!/usr/bin/env python3
"""assets-src/floor-la1/proof_dark.py: THE STEP OF SHARPENING WITH ITS DARK SIDE BOUNDED, BESIDE THE MILD STEP AS IT WAS
(row O2763 of work/OWED.md; the lead's fb33 of Dec 10, 2026, 12:15 PM MT and fb34 of 12:46 PM MT: "the cure of O2763 is
the floors, your pick stands (the dark side of the mild step bounded; failing test first) ... the grass sheets Brandon
sees are made from it").

  python3 assets-src/floor-la1/proof_dark.py offer out/work/floors/dark-mild
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view data --out out/work/floors/dark-bound
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view data --offer out/work/floors/dark-mild --packed game --out out/work/floors/dark-mild-stills
  (git rev-parse HEAD > TREE.txt in each of the two folders of stills)
  python3 assets-src/floor-la1/proof_dark.py out/work/floors/dark-mild-stills out/work/floors/dark-bound "<main, in words>" <the faults' file> <the file of what is seen>

`offer`: the tile and the five pieces of wear AS THEY WERE WITH THE MILD STEP (the files of the commit MILD_COMMIT, read
by git show, each held to the sha256 the sheet of the worn earth wrote down when they were looked at:
proof/wear-sheet.json) into a folder of out/, with offer.json. No file of the game is changed by it.

The stills are the floors' dev page's (tests/world/floors/dev/courtyard.ts), as proof_wear.py's: the same ride, the
same panes. THE MILD STEP AS IT WAS: assets-src/ as it is but for those six files, packed by the game's own packer into
a folder of out/. THE DARK SIDE BOUNDED: the game's own files, as make.py makes them since the bound (sharpen.py,
dark_bound). This script changes no pixel of a still.

IT PROVES BEFORE IT WRITES, for each window, ON THE STILLS (PNG):
  - each still is the picture its FACTS name (sha256); the two are of one tree, one tick, one view and one place of
    the knight; the bounded run's FACTS name no offer; the mild run's name the six files, each the one the sheet of the
    worn earth wrote down (sha256), and each file in the folder of the game is NOT that one;
  - THE SEE-THROUGH PART IS UNTOUCHED: each piece of wear in use has the see-through part of the mild piece to the byte;
  - ONE STATE: the scene's still with no picture laid is one picture in the two runs (sha256);
  - the two stills differ px for px;
  - THE BOUND IS READ BACK FROM THE DRAWN PICTURE: of the px that are grass by their colour, and of those that are worn
    earth, the darkest hundredth and the darkest tenth are LIGHTER with the bound than with the mild step (asserted),
    and the palest tenth is not darker (asserted): the dark side came back, the pale side stayed;
  - THE GROUND IS STILL DRAWN FINE: the mean step between neighbours in the grass and in the worn earth with the bound
    is at least KEEPS of the mild step's (asserted);
  - no two panels of a row are equal px for px.
It writes proof/dark-sheet.json."""
import hashlib, json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
sys.path.insert(0, HERE)

WINDOWS = {'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
SHORT = {'ipad': 'the iPad', 'phoneUpright': 'the upright phone'}
STEPS = ('mild', 'bound')
WORD = {'mild': 'THE MILD STEP AS IT WAS (main today)', 'bound': 'THE SAME STEP, ITS DARK SIDE BOUNDED'}
MODEL_BASE = 'gpt_image_2_6_sunburst'
MODEL_THINGS = 'gpt_image_2_6_flare'
MARK = 'The step of sharpening with its dark side bounded'
WEAR = ('wear_a', 'wear_b', 'wear_c', 'wear_d', 'wear_e')
SIX = ['base.png'] + [n + '.png' for n in WEAR]
# The commit that cut the mild step into make.py (Dec 9, 2026): its six files are the ones that were looked at.
MILD_COMMIT = '6dbb22879e8d427502c59fef72f8b01129facd13'
WHOLE, STAND_INS = 'through the door', 'stand-ins'
LIGHT = np.array([0.2126, 0.7152, 0.0722], np.float32)
# The script's own frames and bounds, in px or as shares: none a number of the game.
PANEL = (720, 600)                 # the 100 percent panel about the knight
THINGS = (720, 380)                # the 100 percent panel about the wear and the paving
NEAR = (240, 150)                  # a box shown at 300 percent
TIMES = 3
GRID = 20                          # the step of the places looked at for a box
OFF_KNIGHT = 260                   # a box keeps this far from the knight
KEEPS = 0.8                        # the ground's mean step with the bound is at least this share of the mild step's


def sha_of(path): return hashlib.sha256(open(os.path.join(ROOT, path), 'rb').read()).hexdigest()


def offer(folder):
    """The six files as they were with the mild step, into a folder of out/, each held to the sheet of the worn earth."""
    assert folder.startswith('out/'), 'the offer goes into a folder under out/'
    looked = json.load(open(os.path.join(HERE, 'proof', 'wear-sheet.json')))
    want = {'base.png': looked['the_tile_offered_sha256'], **{n + '.png': looked['the_five_pieces_of_wear'][n]['sha256_offered'] for n in WEAR}}
    os.makedirs(os.path.join(ROOT, folder), exist_ok=True)
    files = {}
    for n in SIX:
        got = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', f'{MILD_COMMIT}:assets-src/floor-la1/{n}'], cwd=ROOT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
        assert got.returncode == 0, (n, got.stderr.decode()[:200])
        assert hashlib.sha256(got.stdout).hexdigest() == want[n], (n, 'the file of the commit is not the one that was looked at')
        open(os.path.join(ROOT, folder, n), 'wb').write(got.stdout)
        files[n] = {'sha256': want[n], 'bytes': len(got.stdout), 'in_use_sha256': sha_of(f'assets-src/floor-la1/{n}')}
    json.dump({'made': f'python3 assets-src/floor-la1/proof_dark.py offer {folder}', 'part': 'floor-la1', 'step': 'the mild step as it was', 'commit': MILD_COMMIT, 'the_six': files},
              open(os.path.join(ROOT, folder, 'offer.json'), 'w'), indent=1)
    print(f'proof_dark offer: {folder}: the six files of {MILD_COMMIT[:8]}, each the one the sheet of the worn earth wrote down')


def masks(still):
    """The px of a still by their colour, as proof_firm.py tells them: worn earth, paving, grass."""
    from proof_firm import STONE
    r, g, b = (still[..., i].astype(np.float32) for i in range(3))
    off = (r - g) >= STONE[0]
    return off & ((g - b) >= STONE[1]), off & ((g - b) < STONE[1]), ~off


def light_of(a): return a.astype(np.float32) @ LIGHT


def step_in(a, mask):
    """The mean step between a px and its right neighbour, of 255, where both are of the mask."""
    g = a.astype(np.float32).mean(axis=2)
    both = mask[:, 1:] & mask[:, :-1]
    return round(float(np.abs(g[:, 1:] - g[:, :-1])[both].mean()), 2)


def best_box(worth, knight):
    """The box, of the 300 percent panel's size, in which `worth` sums highest, off the knight."""
    H, W = worth.shape
    I = np.pad(np.cumsum(np.cumsum(worth.astype(np.float64), 0), 1), ((1, 0), (1, 0)))
    best, where = -1.0, None
    for y in range(0, H - NEAR[1], GRID):
        for x in range(0, W - NEAR[0], GRID):
            if abs(x + NEAR[0] / 2 - knight[0]) < OFF_KNIGHT + NEAR[0] / 2 and abs(y + NEAR[1] / 2 - knight[1]) < OFF_KNIGHT + NEAR[1] / 2: continue
            v = I[y + NEAR[1], x + NEAR[0]] - I[y, x + NEAR[0]] - I[y + NEAR[1], x] + I[y, x]
            if v > best: best, where = v, (x, y, x + NEAR[0], y + NEAR[1])
    return where, round(best / (NEAR[0] * NEAR[1]), 3)


def one(facts, window):
    from proof_dense import read, differs
    from proof_firm import things_box
    out, pics, arr, plain = {}, {}, {}, {}
    for k in STEPS:
        named = {s['kind']: s for s in facts[k]['stills'] if s['window'] == window}
        s = named[WHOLE]
        assert sha_of(s['file']) == s['sha256'], (window, k, 'the still is not the picture the facts name')
        out[k] = s; pics[k] = Image.open(os.path.join(ROOT, s['file'])).convert('RGB'); arr[k] = read(s['file'])
        plain[k] = named[STAND_INS]['sha256']
        assert named[STAND_INS]['tick'] == s['tick'] and named[STAND_INS]['view'] == s['view'], (window, k, 'the still of the stand-ins is of another tick or view')
    f = out['bound']
    for k, s in out.items():
        assert s['tick'] == f['tick'] and s['view'] == f['view'] and s['rider'] == f['rider'], (window, k, 'the still is of another tick, view or place of the knight')
        assert s['parts'] == f['parts'] and s['pictures'] == f['pictures'], (window, k, 'the scene lists other parts')
    assert len(set(plain.values())) == 1, (window, 'the stills with no picture laid are not one picture: not one state', plain)
    H, W = arr['bound'].shape[:2]
    view = f['view']; px = W / view['w']
    n = int(differs(arr['mild'], arr['bound']).sum())
    assert n > 0, (window, 'the two stills are equal px for px')
    earth, stone, grass = masks(arr['mild'])
    lights = {k: light_of(arr[k]) for k in STEPS}
    dark = {}
    for word, mask in (('in_the_grass', grass), ('in_the_worn_earth', earth)):
        row = {k: [round(float(v), 2) for v in np.percentile(lights[k][mask], [1, 10, 50, 90])] for k in STEPS}
        assert row['bound'][0] > row['mild'][0] and row['bound'][1] > row['mild'][1], (window, word, 'the dark side did not come back', row)
        assert row['bound'][3] >= row['mild'][3], (window, word, 'the pale side went darker', row)
        dark[word] = {'the darkest hundredth, the darkest tenth, the middle, the palest tenth, of 255': row}
    steps = {'in_the_grass': {k: step_in(arr[k], grass) for k in STEPS}, 'in_the_worn_earth': {k: step_in(arr[k], earth) for k in STEPS}}
    for word, st in steps.items():
        assert st['bound'] >= KEEPS * st['mild'], (window, word, 'the ground is not drawn fine with the bound', st)
    kx = W / 2 + (f['rider']['x'] - view['x']) * px; ky = H / 2 + (f['rider']['y'] - view['y']) * px
    box, tshares = things_box(arr['mild'], (kx, ky))
    lifted = np.maximum(lights['bound'] - lights['mild'], 0)
    gbox, glift = best_box(np.where(grass, lifted, 0), (kx, ky))
    ebox, eshare = best_box(earth, (kx, ky))
    got = {'tick': f['tick'], 'clock_s': round(f['clockS'], 2), 'the_view': view, 'px_a_L': round(px, 2), 'the_knight_on_the_still_px': [round(kx, 1), round(ky, 1)], 'px_of_the_window': W * H,
           'px_by_their_colour_on_the_mild_still': {'worn_earth': int(earth.sum()), 'paving': int(stone.sum()), 'grass': int(grass.sum())},
           'px_that_differ': n, 'lightness': dark, 'mean_step_between_neighbours': steps,
           'the_still_with_no_picture_laid_sha256_in_both_runs': plain['bound'],
           'the_box_of_the_wear_and_the_paving': {'box': list(box), 'shares_paving_earth_grass': tshares},
           'the_box_of_the_grass_at_300_percent': {'box': list(gbox), 'mean_lift_of_a_px_of_255': glift},
           'the_box_of_the_worn_earth_at_300_percent': {'box': list(ebox), 'share_of_worn_earth': eshare},
           'stills': {k: {'file': s['file'], 'sha256': s['sha256']} for k, s in out.items()}}
    return got, pics


def main():
    import proof25 as p25
    import proof35 as p35
    from proof_firm import about
    d_mild, d_bound, main_said, fault_file, seen_file = sys.argv[1:6]
    fault, seen = (' '.join(open(p).read().split()) for p in (fault_file, seen_file))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    dirs = {'mild': d_mild, 'bound': d_bound}
    facts = {k: json.load(open(os.path.join(ROOT, d, 'FACTS.json'))) for k, d in dirs.items()}
    trees = {open(os.path.join(ROOT, d, 'TREE.txt')).read().strip() for d in dirs.values()}
    assert len(trees) == 1, 'the rides are not of one tree'
    tree = trees.pop()
    assert facts['bound'].get('offer') is None, 'the folder of the bounded step holds an offer'
    om = facts['mild']['offer']
    assert om['part'] == 'floor-la1' and om['files'] == sorted(SIX) and om['commit'] == MILD_COMMIT, 'the mild run is not the six files of the mild step'
    looked = json.load(open(os.path.join(HERE, 'proof', 'wear-sheet.json')))
    was = {'base.png': looked['the_tile_offered_sha256'], **{n + '.png': looked['the_five_pieces_of_wear'][n]['sha256_offered'] for n in WEAR}}
    frames = json.load(open(os.path.join(ROOT, 'src', 'world', 'floors', 'frames.json')))
    sharp = frames['sharp']
    assert sharp.get('dark_side') == 'bounded', 'frames.json does not say the dark side is bounded'
    six = {}
    for n in SIX:
        off, use = sha_of(os.path.join(om['folder'], n)), sha_of(f'assets-src/floor-la1/{n}')
        assert off == was[n] == om['the_six'][n]['sha256'], (n, 'the mild file is not the one that was looked at')
        assert use != off and use == frames['files'][n], (n, 'the file in use is the mild one, or not the one frames.json names')
        a, b = np.asarray(Image.open(os.path.join(ROOT, om['folder'], n))), np.asarray(Image.open(os.path.join(HERE, n)))
        assert a.shape == b.shape, (n, 'the px of the file moved')
        if n != 'base.png': assert a.shape[2] == 4 and (a[..., 3] == b[..., 3]).all(), (n, 'the see-through part of the piece was touched')
        seen_px = (a[..., 3] > 0) if a.shape[2] == 4 else np.ones(a.shape[:2], bool)
        la, lb = light_of(a[..., :3]), light_of(b[..., :3])
        six[n] = {'px': [int(a.shape[1]), int(a.shape[0])], 'sha256_mild': off, 'sha256_in_use': use, 'bytes_mild': os.path.getsize(os.path.join(ROOT, om['folder'], n)), 'bytes_in_use': os.path.getsize(os.path.join(HERE, n)),
                  'px_seen': int(seen_px.sum()), 'px_seen_lighter_with_the_bound': int(((lb > la) & seen_px).sum()), 'px_seen_darker_with_the_bound': int(((lb < la) & seen_px).sum()),
                  'darkest_lightness_of_a_seen_px': {'mild': round(float(la[seen_px].min()), 2), 'bound': round(float(lb[seen_px].min()), 2)}}
        assert six[n]['px_seen_darker_with_the_bound'] == 0, (n, 'a px is darker with the bound than with the mild step')
    f0 = facts['bound']
    read_of = {n: {k: v for k, v in sharp['read'][n].items() if k in ('fine_step', 'mean_rgb', 'px_darker_than_the_plain_round_them')} for n in sharp['read']}
    numbers = {'made': 'python3 assets-src/floor-la1/proof_dark.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': f0['seed'],
               'the_step': {'blur_px': sharp['blur_px'], 'times': sharp['times'], 'dark_side': sharp['dark_side'], 'dark_reach_px': sharp['dark_reach_px']}, 'the_mild_commit': MILD_COMMIT,
               'the_tile_in_use_sha256': six['base.png']['sha256_in_use'], 'the_five_pieces_of_wear_in_use_sha256': {n: six[n + '.png']['sha256_in_use'] for n in WEAR},
               'the_six_files': six, 'what_make_py_read_of_them': read_of, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rows = {w: one(facts, w) for w in WINDOWS}
    for w in WINDOWS: numbers['windows'][w] = rows[w][0]
    base_read = sharp['read']['base']

    def said(w):
        r = rows[w][0]; st = r['mean_step_between_neighbours']; c = r['px_by_their_colour_on_the_mild_still']
        key = 'the darkest hundredth, the darkest tenth, the middle, the palest tenth, of 255'
        g, e = r['lightness']['in_the_grass'][key], r['lightness']['in_the_worn_earth'][key]
        return (f"{WINDOWS[w]}, tick {r['tick']}, {r['px_a_L']} px of the window a L: {r['px_that_differ']:,} px of {r['px_of_the_window']:,} differ; BY THEIR COLOUR {c['grass']:,} px are grass, {c['worn_earth']:,} worn earth, {c['paving']:,} paving; "
                f"LIGHTNESS OF THE GRASS (the darkest hundredth, the darkest tenth, the middle, the palest tenth, of 255): the mild step {g['mild']}, the bound {g['bound']}; OF THE WORN EARTH: {e['mild']}, {e['bound']}; "
                f"MEAN STEP between neighbours IN THE GRASS: the mild step {st['in_the_grass']['mild']}, the bound {st['in_the_grass']['bound']} of 255; IN THE WORN EARTH: {st['in_the_worn_earth']['mild']}, {st['in_the_worn_earth']['bound']}.")

    def legend(w):
        return [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE GROUND OF LAND 1 WITH THE DARK SIDE OF ITS STEP OF SHARPENING BOUNDED, beside the mild step as main lays it today, at the Walled Courtyard (LA1.3), at the closer start, at TRUE SIZE, in the panes of the sheet of the sharpened grass. "
             "WHY: the mild step added the fine detail both ways, a pale blade paler and a dark blade darker. The bodies' outline judge then read the Carrion Crow-Swarm under its gate at one place of the computer's whole floor, on plain grass: its dark ink is read against the ground beside it. "
             "MEASURED: the judge's still with the step taken out is, to the byte, the still of the judge's kept record; the step was the whole cause. The lead's ruling of Dec 4, 2026: \"mended at that floor or that body\"; his word of Dec 10, 12:46 PM MT: \"the cure of O2763 is the floors ... the dark side of the mild step bounded\". "
             "THE BOUND: no px of a sharpened picture is darker than the darkest px the plain picture has one px round it; the pale side is the step's as it was. The question: does the ground still read as crisp as with the mild step, and does anything of it read worse. "
             "THE RIGHT PANELS ARE THE GAME'S OWN FILES on this tree; the left panels are the six files of the mild step, in a folder of out/ and in no pack of the game."),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. THE GRASS: the take floor_base_t9 (generated, model {MODEL_BASE}, its bytes untouched; base takes made 14, in use 1, none approved), joined and cast by script (assets-src/floor-la1/make.py). "
             f"THE WORN EARTH: five pieces cut by script from the take floor_earth_t7 (generated, model {MODEL_THINGS}, its bytes untouched; earth takes made 10, in use 1, the seventh, none approved), each with a see-through part the script drew (make.py). "
             f"THE STEP is BY SCRIPT (assets-src/floor-la1/sharpen.py): each px takes, on its three colours alike, a share of the difference between its lightness and the lightness blurred: blur {sharp['blur_px']} px, {sharp['times']} times (the script's own step, picked by eye; no number of the game), "
             f"and since the bound a px that would fall under the darkest px of the plain picture {sharp['dark_reach_px']} px round it is lifted to it. On the tile and on the colour of each piece of wear; THE SEE-THROUGH PART OF EVERY PIECE IS THE SAME TO THE BYTE (asserted on the files). "
             f"READ BY make.py ON THE TILE: its fine step {base_read['fine_step']['before']} plain, {base_read['fine_step']['after']} with the bounded step (the mild step read 9.557); its mean colour {base_read['mean_rgb']['before']} plain, {base_read['mean_rgb']['after']} with the bounded step: what is lifted makes the ground a little lighter. "
             f"THE PAVING, THE STONES, THE FLOWERS AND THE PILLARS are cut by script from takes of {MODEL_THINGS}, the same files in both panels, NOT sharpened. The knight is of another part."),
            ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}) and this sheet's own files over it; the data's start of the view there: {start}. This script ran on the tree {here}. ONE RIDE, made twice: the dev page's own ride of the real rules by inputs alone, seed {f0['seed']} "
             "(no committed replay; no stored ride recorded or played), once with the game's own files and once with the six files of the mild step; the two are of one tick, one view and one place of the knight. "
             f"A dev page on the build's own scene and painters, the packs through the app's door, no interface; each still is drawn by the page's own scene halfway between the tick before and its own tick (the scene's alpha one half; the knight holds still, so he stands at his place), not by window.game.draw(). No enemy has come at that tick. Chrome {f0['browser']}, drawing {f0['drawing']}."),
            ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE', "For each window: the stills are the pictures their FACTS name; the two are not equal px for px; ONE STATE: the scene's still with no picture laid is one picture in the two runs; the mild files are the ones the sheet of the worn earth wrote down, the files in use are not; "
             "no px of a file in use is darker than the mild file's (asserted on the six files); THE BOUND IS READ BACK FROM THE DRAWN PICTURE: the darkest hundredth and the darkest tenth of the grass and of the worn earth are lighter with the bound, the palest tenth is not darker (asserted); "
             f"the ground's mean step between neighbours with the bound is at least {KEEPS} of the mild step's (asserted). " + said(w)
             + " NOT ON THIS SHEET: the bodies' judge. On the judge's own still of the computer's floor with these files the Crow-Swarm read 2.14 at the place where it read 1.97 (the bodies' builder, one place, Dec 10, 12:57 PM MT); the whole judge is run by him on this tree's head."),
            ('THE MARGINS', "A panel at 100 percent is the still's own px, not scaled: the true size of that window. A panel at 300 percent is the still's px each laid three by three, not smoothed. No tick is drawn on this sheet. The page is a JPEG of quality 92: its own loss lies over every panel alike."),
            ('WHAT IS SEEN', seen),
        ]
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. The step of sharpening is a working look under the guard. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if MARK in old: os.remove(os.path.join(p35.OUT, old))

    def two(cut_of, label, why):
        row = [(label(k), cut_of(k), []) for k in STEPS]
        assert row[0][1].size == row[1][1].size and row[0][1].tobytes() != row[1][1].tobytes(), (why, 'the two panels of a row are equal')
        return [row]

    cuts = {}
    for n, w in enumerate(WINDOWS):
        blocks = []
        r, pics = rows[w]
        W, H = pics['bound'].size
        kx, ky = r['the_knight_on_the_still_px']
        cut = about((kx, ky - 0.12 * PANEL[1], kx, ky - 0.12 * PANEL[1]), PANEL, W, H)
        tcut = about(tuple(r['the_box_of_the_wear_and_the_paving']['box']), THINGS, W, H)
        gnear = tuple(r['the_box_of_the_grass_at_300_percent']['box'])
        enear = tuple(r['the_box_of_the_worn_earth_at_300_percent']['box'])
        cuts[w] = {'about_the_knight': list(cut), 'the_wear_and_the_paving': list(tcut), 'the_grass_at_300_percent': list(gnear), 'the_worn_earth_at_300_percent': list(enear)}
        st = r['mean_step_between_neighbours']
        blocks.append((f"{WINDOWS[w]}, the closer start ({start}), tick {r['tick']}: AT TRUE SIZE (100 percent), about the knight", two(lambda k: pics[k].crop(cut), lambda k: f"{WORD[k]}, 100 percent", (w, 'knight'))))
        blocks.append((f"{WINDOWS[w]}: THE WEAR AND THE PAVING LYING IN THE GRASS, at true size (100 percent)", two(lambda k: pics[k].crop(tcut), lambda k: f"{WORD[k]}, 100 percent", (w, 'things'))))
        blocks.append((f"{WINDOWS[w]}: THE GRASS AT 300 PERCENT, where the bound lifts most",
                       two(lambda k: pics[k].crop(gnear).resize((NEAR[0] * TIMES, NEAR[1] * TIMES), Image.NEAREST), lambda k: f"{WORD[k]}, 300 percent, a box of {NEAR[0]} by {NEAR[1]} px; mean step in the grass of the window {st['in_the_grass'][k]} of 255", (w, 'grass'))))
        blocks.append((f"{WINDOWS[w]}: THE WORN EARTH AT 300 PERCENT, a box of {NEAR[0]} by {NEAR[1]} px of the still",
                       two(lambda k: pics[k].crop(enear).resize((NEAR[0] * TIMES, NEAR[1] * TIMES), Image.NEAREST), lambda k: f"{WORD[k]}, 300 percent; mean step in the worn earth of the window {st['in_the_worn_earth'][k]} of 255", (w, 'earth'))))
        width = max(2 * 28 + sum(p.width for _, p, _ in row) + 14 * (len(row) - 1) for _, rs in blocks for row in rs)
        for h_, _ in blocks: assert p25.font(23, True).getlength(h_) <= width - 2 * 28, ('a heading is wider than its page', h_)
        title = f"Dusk Knight - Working - {MARK}, beside the mild step as it was, LA1.3, the closer start at true size, page {n + 1} of {len(WINDOWS)}, {SHORT[w]}, {main_said}"
        p35.page(title, under, legend(w), blocks, title, numbers)
    numbers['the_panels_cuts'] = cuts
    json.dump(numbers, open(os.path.join(p35.OUT, 'dark-sheet.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))
    for pg in numbers['pages']: print(pg)


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'offer': offer(sys.argv[2])
    else: main()
