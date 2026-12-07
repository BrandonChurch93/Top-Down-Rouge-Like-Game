#!/usr/bin/env python3
"""assets-src/floor-la1/proof_earth.py: THE WORN EARTH PAINTED FIRMER, THREE TAKES BESIDE TODAY'S, EACH LYING IN TAKE 11 OF THE
GRASS (the lead's ruling of Dec 6, 2026, 10:37 AM MT on the sheet of the firmer grass: "take 11 rides together with a firmer
worn earth. YES to 2 to 3 takes of the worn earth painted as firmly, a sheet first (the same five windows, the earth lying
in take 11), AFTER way B's build"; nothing packed).

  python3 assets-src/floor-la1/offer_earth.py - assets-src/floor-la1/original/floor_base_t11.png out/work/floors/earth7
  python3 assets-src/floor-la1/offer_earth.py assets-src/floor-la1/original/floor_earth_t<N>.png assets-src/floor-la1/original/floor_base_t11.png out/work/floors/earth<N>     (N: 8, 9, 10)
  for each of 7, 8, 9, 10:
    node tests/world/floors/dev/courtyard-still.mjs --windows wide,ipad,phoneUpright --view data --dense --packed --offer out/work/floors/earth<N> --out out/work/floors/earth<N>-data
    node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view one --dense --packed --offer out/work/floors/earth<N> --out out/work/floors/earth<N>-one
    (--packed: the offer's and the game's files packed by the game's own packer into the offer's folder of out/, before the ride)
    (git rev-parse HEAD > TREE.txt in each folder)
  node tests/world/floors/dev/wear-parts.mjs out/work/floors/earth7-data out/work/floors/earth7-one
  python3 assets-src/floor-la1/proof_earth.py out/work/floors/earth <my pick's number> "<main, in words>" <the faults' file> <the file of what is seen>

The stills are the floors' dev page's (tests/world/floors/dev/courtyard.ts): a run of the real rules at the first land's
first Walled Courtyard, ridden by the page's own rider (no committed replay), the packs through the app's door, the
build's own scene and painters; no interface. EVERY STILL is of an offer: assets-src/ as it is but for the base's tile,
made of take 11 of the grass (in no pack of the game), and, for takes 8 to 10, the wear's five frames, made of the take by
the recipe of the wear in use, unchanged (offer_earth.py), packed by the game's own packer into a folder of out/ (never
public/assets/): the same frames under the same names and of the same px. No file of the game is changed and no pack of
the game is cut. This script changes no pixel of a still; a 300 percent panel is the still's px each laid three by three
(nearest), a panel of a whole window is the still scaled down (its percent in its label).

IT PROVES BEFORE IT WRITES, for each view and window, ON THE STILLS (PNG):
  - each still is the picture its FACTS name (sha256); the four are of one tick, one view and one place of the knight, of
    one tree, and their FACTS name the offer (the takes and their sha256; one tile of the base in all four);
  - each take's still differs px for px from today's earth's and from each other take's, as the whole still and as the
    bare field, and every px in which two whole stills differ is a px in which the two bare fields differ (one state:
    nothing but the worn earth differs);
  - THE PLACE: the px in which a take's bare field differs from today's earth's lie where the floor's own lay lays the
    wear in that view (wear-parts.mjs: the lay asked for the view's box; each of its pictures of the wear laid here from
    its file by its place, its sides and its turn): the share of them under the wear so laid is at least IN_THE_WEAR;
  - THE EARTH IS READ BACK FROM THE DRAWN PICTURE: what a take's bare field differs by from today's earth's, px for px,
    is laid beside what each of the three takes' frames differ by from today's frames, laid by the lay one over the
    other as the game lays them; each take's still lies nearest its OWN frames, by less than NEARER of the next (asserted);
  - THE GRASS IS READ BACK: in the box of the plainest grass each still lies nearer take 11's tile, laid there from its
    file, than the tile in use, by less than half (proof_firm.py, far); the tile's side is measured on the bare field
    itself and is the lay's within one px (proof_dense.py, side_as_drawn).
TWO THINGS THE READING BACK FOUND, measured and written into proof/earth-sheet.json for each window:
  - THE FRAMES ARE THE PACK'S: the packer trims a frame's see-through margins and the lay draws the trimmed frame at the
    FILE's sides (src/world/floors/view.ts sets a picture's scale from the frame's sides in L and the texture's px), so a
    frame of the wear is drawn a little wider and higher than it was painted. The proof lays each frame as the game
    does: cut from the offer's own pack (packed), at the sides the lay names;
  - THE WEAR AS DRAWN lies a few px from where the still's FACTS put the view (as_drawn: looked for SEEK px each way,
    then by FINE steps a px): the same way and about the same length in L in every window. The proof measures it and
    lays the frames there.
It writes proof/earth-sheet.json."""
import hashlib, json, math, os, sys
sys.dont_write_bytecode = True
import numpy as np, cv2
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
from proof_dense import read, differs, side_as_drawn, plainest, mean_step, GRASS, TIMES, GRID, OFF_KNIGHT, ONE_PX  # noqa: E402
from proof_firm import far, about, sha_of, HALF, STONE, PANEL, WIDE_W, BARE, WHOLE, MODEL_BASE, MODEL_THINGS  # noqa: E402

WINDOWS = {'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
SHORT = {'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'wide': 'the computer'}
WIDE = 'wide'
TODAY = 7                          # the take of the worn earth in use
TAKES = (8, 9, 10)                 # the takes of this sheet
WEAR = ('wear_a', 'wear_b', 'wear_c', 'wear_d', 'wear_e')
PART, PACK = 'floor-la1', 'la1'
# The script's own bounds, in px or as shares: none a number of the game.
IN_THE_WEAR = 0.995                # of the px in which a take's bare field differs from today's: those under the wear as the lay lays it
REACH = 1                          # px: the wear so laid is taken this much wider (a frame's soft edge between two px)
NEARER = 0.5                       # "nearest its own frames": less than this share of the next take's distance
OWN = 0.95                         # and what it differs by goes with what its own frames differ by, px for px, at least this much (1: wholly)
SEEK = 12                          # px: the wear as drawn is looked for this far each way from where the FACTS' view puts it
FINE = 4                           # and then by this many steps a px
HALF_W = 860                       # a panel of half the page


def packed(pack, name):
    """A frame as the game loads it: cut from the pack's own sheet by the pack's own table (the packer trims a frame's
    see-through margins: the frame is the file's picture less those), RGBA as float."""
    table = json.load(open(os.path.join(ROOT, pack, PACK, 'pack.json')))
    f = table['frames'][f'{PART}/{name}']
    sheet = Image.open(os.path.join(ROOT, pack, PACK, table['sheets'][f['sheet']]['file'])).convert('RGBA')
    return np.asarray(sheet.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))).astype(np.float32), [f['wL'], f['hL']]


def laid_wear(parts, view, W, H, today, takes):
    """The wear as the lay lays it in a view: how much of the ground it covers at each px of the window (0 to 1), and, for
    each take, what its frames differ by from today's so laid: each picture over the ones before it, as the game draws them."""
    px = W / view['w']
    cover = np.zeros((H, W), np.float32)
    delta = {n: np.zeros((H, W, 3), np.float32) for n in takes}
    for p in parts:
        name = p['frame'].split('/')[-1]
        f = today[name][0]; hf, wf = f.shape[:2]
        c, s = math.cos(p['rot']), math.sin(p['rot'])
        ox, oy = p['sx'] * (0.5 / wf - 0.5), p['sy'] * (0.5 / hf - 0.5)
        m = np.float32([[px * c * p['sx'] / wf, -px * s * p['sy'] / hf, W / 2 - 0.5 + px * (p['x'] - view['x'] + c * ox - s * oy)],
                        [px * s * p['sx'] / wf, px * c * p['sy'] / hf, H / 2 - 0.5 + px * (p['y'] - view['y'] + s * ox + c * oy)]])
        a = f[..., 3] / 255.0 * p['alpha']
        wa = cv2.warpAffine(a, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        if not wa.any(): continue
        cover = cover * (1 - wa) + wa
        for n in takes:
            g = takes[n][name][0]
            assert np.array_equal(g[..., 3], f[..., 3]), (n, name, 'the offered frame has not the alpha of the frame in use')
            wd = cv2.warpAffine((g[..., :3] - f[..., :3]) * a[..., None], m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
            delta[n] = delta[n] * (1 - wa[..., None]) + wd
    return cover, delta


def as_drawn(seen, laid, where):
    """Where the wear is drawn against where the FACTS' view puts it, in px of the window (the scene's view moves with
    the knight; the still's FACTS name the view of the state): the shift at which what the still differs by goes best
    with what the frames so laid differ by. Whole px first, then FINE steps a px."""
    H, W = seen.shape
    mine = seen[where]
    def goes(dx, dy):
        moved = cv2.warpAffine(laid, np.float32([[1, 0, dx], [0, 1, dy]]), (W, H), flags=cv2.INTER_LINEAR)
        return float(np.corrcoef(mine, moved[where])[0, 1])
    _, bx, by = max((goes(dx, dy), dx, dy) for dy in range(-SEEK, SEEK + 1) for dx in range(-SEEK, SEEK + 1))
    assert abs(bx) < SEEK and abs(by) < SEEK, ('the wear as drawn lies at the edge of where it was looked for', bx, by)
    _, fx, fy = max((goes(bx + i / FINE, by + j / FINE), bx + i / FINE, by + j / FINE) for j in range(-FINE, FINE + 1) for i in range(-FINE, FINE + 1))
    return fx, fy


def boxes(bare, knight):
    """Two boxes on a bare field, off the knight: where the worn earth and the grass lie together most evenly (with the
    paving, where a box holds all three), and where the worn earth lies fullest with the least paving."""
    r, g, b = (bare[..., i].astype(np.float32) for i in range(3))
    off = (r - g) >= STONE[0]
    stone, earth, grass = off & ((g - b) < STONE[1]), off & ((g - b) >= STONE[1]), ~off
    H, W = r.shape
    ii = lambda m: np.pad(np.cumsum(np.cumsum(m.astype(np.float64), 0), 1), ((1, 0), (1, 0)))
    S, E, G = ii(stone), ii(earth), ii(grass)
    area = GRASS[0] * GRASS[1]
    share = lambda I, x, y: (I[y + GRASS[1], x + GRASS[0]] - I[y, x + GRASS[0]] - I[y + GRASS[1], x] + I[y, x]) / area
    best = {'three': (-1.0, None, None), 'full': (-9.0, None, None)}
    for y in range(0, H - GRASS[1], GRID):
        for x in range(0, W - GRASS[0], GRID):
            if abs(x + GRASS[0] / 2 - knight[0]) < OFF_KNIGHT + GRASS[0] / 2 and abs(y + GRASS[1] / 2 - knight[1]) < OFF_KNIGHT + GRASS[1] / 2: continue
            s = (share(S, x, y), share(E, x, y), share(G, x, y))
            where = (x, y, x + GRASS[0], y + GRASS[1])
            if min(s) > best['three'][0]: best['three'] = (min(s), where, s)
            if s[1] - s[0] > best['full'][0]: best['full'] = (s[1] - s[0], where, s)
    return {k: {'box': list(v[1]), 'shares_paving_earth_grass': [round(float(q), 3) for q in v[2]]} for k, v in best.items()}


def four(root, word, window, parts, tiles, frames):
    """The four stills of one view and window: proved, measured; what a page shows of them."""
    facts = {n: json.load(open(os.path.join(ROOT, f'{root}{n}-{word}', 'FACTS.json'))) for n in (TODAY,) + TAKES}
    out, pics, arr = {}, {}, {}
    for n, f in facts.items():
        named = {s['kind']: s for s in f['stills'] if s['window'] == window}
        for kind, k in ((WHOLE, 'whole'), (BARE, 'bare')):
            s = named[kind]
            assert sha_of(s['file']) == s['sha256'], (window, n, k, 'the still is not the picture the facts name')
            out[n, k] = s; pics[n, k] = Image.open(os.path.join(ROOT, s['file'])).convert('RGB'); arr[n, k] = read(s['file'])
    f = out[TODAY, 'bare']
    for k, s in out.items():
        assert s['tick'] == f['tick'] and s['view'] == f['view'], (window, k, 'the still is of another tick or view')
        if 'rider' in s: assert s['rider'] == f['rider'], (window, k, 'the knight stands elsewhere')
        assert s['tileL']['today'] == f['tileL']['today'] if 'tileL' in s else True, (window, k, 'the tile is laid at another side')
    assert parts['view'] == f['view'], (window, 'the lay was asked for another view than the still\'s')
    H, W = arr[TODAY, 'bare'].shape[:2]
    view = f['view']; px = W / view['w']; t_l = f['tileL']['today']
    kx = W / 2 + (f['rider']['x'] - view['x']) * px; ky = H / 2 + (f['rider']['y'] - view['y']) * px
    takes = {n: frames[n] for n in TAKES}
    first = TAKES[0]
    seen = {n: arr[n, 'bare'].astype(np.float32) - arr[TODAY, 'bare'].astype(np.float32) for n in TAKES}
    _, delta = laid_wear(parts['parts'], view, W, H, frames[TODAY], {first: takes[first]})
    dx, dy = as_drawn(seen[first].mean(axis=2), delta[first].mean(axis=2), differs(arr[TODAY, 'bare'], arr[first, 'bare']))
    drawn = dict(view, x=view['x'] - dx / px, y=view['y'] - dy / px)
    cover, delta = laid_wear(parts['parts'], drawn, W, H, frames[TODAY], takes)
    under = cv2.dilate((cover > 0).astype(np.uint8), np.ones((2 * REACH + 1, 2 * REACH + 1), np.uint8)) > 0
    wider = {}
    for p in parts['parts']:
        name = p['frame'].split('/')[-1]; wl, hl = frames[TODAY][name][1]
        wider[name] = [round(abs(p['sx']) / wl, 4), round(abs(p['sy']) / hl, 4)] if name not in wider or abs(p['sx']) / wl > wider[name][0] else wider[name]
    grass = plainest(arr[TODAY, 'bare'], (kx, ky))
    side, _, _, _, along, _ = side_as_drawn(arr[TODAY, 'bare'])
    assert abs(side - t_l * px) <= ONE_PX, (window, 'the tile as drawn has not the side the lay names', side, t_l * px)
    got = {'tick': f['tick'], 'clock_s': round(f['clockS'], 2), 'the_view': view, 'the_start_of_the_view': f['zoom'], 'px_a_L': round(px, 2), 'the_tiles_side_L': t_l,
           'the_tiles_side_measured_on_the_bare_field_px': side, 'measured_along': along, 'the_lays_side_times_the_stills_px_a_L': round(t_l * px, 2),
           'the_wear_as_drawn_lies_px_from_where_the_facts_view_puts_it': [dx, dy], 'that_is_L': [round(dx / px, 4), round(dy / px, 4)],
           'a_frame_of_the_wear_is_laid_this_much_wider_and_higher_than_the_packs_frame_at_most': wider,
           'pictures_of_the_wear_the_lay_lays_in_the_views_box': len(parts['parts']), 'share_of_the_window_under_the_wear_so_laid': round(float((cover > 0).mean()), 3),
           'the_box_of_the_plainest_grass': list(grass), 'the_knight_on_the_still_px': [round(kx, 1), round(ky, 1)], 'takes': {},
           'stills': {f'take {n} {k}': {'file': s['file'], 'sha256': s['sha256']} for (n, k), s in out.items()}}
    got.update(boxes(arr[TODAY, 'bare'], (kx, ky)))
    for n in (TODAY,) + TAKES:
        own, own_at = far(arr[n, 'bare'], tiles['new'], view, t_l, grass)
        other, _ = far(arr[n, 'bare'], tiles['today'], view, t_l, grass)
        assert own < HALF * other, (window, n, 'the grass of the still does not lie nearer take 11\'s tile', own, other)
        got['takes'][n] = {'the_grass_far_from_take_11s_tile_laid_there': own, 'far_from_the_tile_in_use': other,
                           'mean_step_between_neighbours_in_the_box_of_the_fullest_earth': mean_step(arr[n, 'bare'], got['full']['box'])}
    for n in TAKES:
        whole_d, bare_d = differs(arr[TODAY, 'whole'], arr[n, 'whole']), differs(arr[TODAY, 'bare'], arr[n, 'bare'])
        assert int(whole_d.sum()) > 0 and int(bare_d.sum()) > 0, (window, n, 'the take\'s still and today\'s are equal px for px')
        assert not bool((whole_d & ~bare_d).any()), (window, n, 'the whole stills differ where the bare fields do not: not one state')
        inside = float((bare_d & under).sum()) / float(bare_d.sum())
        assert inside >= IN_THE_WEAR, (window, n, 'the stills differ off the wear as the lay lays it', inside)
        fars = {m: round(float(np.abs(seen[n] - delta[m])[bare_d].mean()), 2) for m in TAKES}
        goes = {m: round(float(np.corrcoef(seen[n][bare_d].ravel(), delta[m][bare_d].ravel())[0, 1]), 3) for m in TAKES}
        nearest = min(fars[m] for m in TAKES if m != n)
        assert fars[n] < NEARER * nearest and goes[n] >= OWN and goes[n] == max(goes.values()), (window, n, 'the still does not lie nearest its own take\'s frames', fars, goes)
        got['takes'][n].update({'the_whole_stills_differ_from_todays_px': int(whole_d.sum()), 'the_bare_fields_differ_from_todays_px': int(bare_d.sum()),
                                'share_of_those_under_the_wear_as_the_lay_lays_it': round(inside, 4), 'what_it_differs_by_lies_this_far_from_each_takes_frames_so_laid': fars,
                                'and_goes_with_each_takes_frames_so_laid_this_much': goes, 'with_nothing_laid_it_would_lie': round(float(np.abs(seen[n])[bare_d].mean()), 2)})
        for m in TAKES:
            if m > n: assert int(differs(arr[n, 'whole'], arr[m, 'whole']).sum()) > 0 and int(differs(arr[n, 'bare'], arr[m, 'bare']).sum()) > 0, (window, n, m, 'two takes\' stills are equal px for px')
    return got, {(n, k): v for (n, k), v in pics.items()}


def main():
    root, pick, main_said, fault_file, seen_file = sys.argv[1:6]
    pick = int(pick); assert pick in TAKES
    fault, seen = (' '.join(open(p).read().split()) for p in (fault_file, seen_file))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    folders = [f'{root}{n}-{w}' for n in (TODAY,) + TAKES for w in ('data', 'one')]
    trees = {open(os.path.join(ROOT, d, 'TREE.txt')).read().strip() for d in folders}
    assert len(trees) == 1, 'the rides are not of one tree'
    tree = trees.pop()
    offers = {n: json.load(open(os.path.join(ROOT, f'{root}{n}-data', 'FACTS.json')))['offer'] for n in (TODAY,) + TAKES}
    for n, o in offers.items():
        one = json.load(open(os.path.join(ROOT, f'{root}{n}-one', 'FACTS.json')))['offer']
        assert o is not None and o['offer'] == 'earth' and o['folder'] == f'{root}{n}', (n, 'which folder holds the offer')
        assert one['base_sha256'] == o['base_sha256'] == offers[TODAY]['base_sha256'] and one.get('earth_take_sha256') == o.get('earth_take_sha256'), (n, 'the rides of the offer are not of one tile or one take')
        assert sha_of(os.path.join(o['folder'], 'base.png')) == o['base_sha256'], (n, 'the offered tile is not the one its facts name')
        assert sha_of(os.path.join('assets-src/floor-la1/original', o['take'])) == o['take_sha256'], (n, 'the take of the grass is not the one the offer names')
        assert sha_of('assets-src/floor-la1/original/floor_earth_t7.png') == o['earth_in_use_sha256'], 'the earth in use is not the one the offer was made beside'
        if n == TODAY: assert o['earth_take'] is None and o['wear'] == {}, 'today\'s earth is not the game\'s own files'
        else:
            assert o['earth_take'] == f'floor_earth_t{n}.png' and sha_of(os.path.join('assets-src/floor-la1/original', o['earth_take'])) == o['earth_take_sha256'], (n, 'the take is not the one the offer names')
            for name in WEAR: assert sha_of(os.path.join(o['folder'], name + '.png')) == o['wear'][name]['sha256'], (n, name, 'the offered frame is not the one its facts name')
    base = offers[TODAY]
    tiles = {'today': np.asarray(Image.open(os.path.join(HERE, 'base.png')).convert('RGB')), 'new': np.asarray(Image.open(os.path.join(ROOT, base['folder'], 'base.png')).convert('RGB'))}
    # The frames as the game loaded them: cut from each offer's own pack.
    frames = {n: {name: packed(offers[n]['pack'], name) for name in WEAR} for n in (TODAY,) + TAKES}
    lay = {w: json.load(open(os.path.join(ROOT, f'{root}{TODAY}-{w}', 'WEAR.json'))) for w in ('data', 'one')}
    said_view = {'data': f"THE CLOSER START (the data's start of the view, {start})", 'one': 'THE FULL VIEW (the whole view, 1)'}
    f0 = json.load(open(os.path.join(ROOT, f'{root}{TODAY}-data', 'FACTS.json')))
    numbers = {'made': 'python3 assets-src/floor-la1/proof_earth.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': f0['seed'],
               'the_offers': offers, 'my_pick': pick, 'the_lays_word_of_quality': lay['data']['quality'], 'nothing_packed_no_file_of_the_game': True, 'views': {'data': {}, 'one': {}}, 'pages': [], 'fault': fault, 'seen': seen}
    rows = {}
    for word in ('data', 'one'):
        for w in WINDOWS:
            rows[word, w] = four(root, word, w, lay[word]['windows'][w], tiles, frames)
            r = rows[word, w][0]
            assert (word == 'data') == (abs(r['the_start_of_the_view'] - start) < 1e-9) or start == 1, (word, w, 'the ride was not started at the view its folder names')
            numbers['views'][word][w] = r
    rows['data', WIDE] = four(root, 'data', WIDE, lay['data']['windows'][WIDE], tiles, frames)
    numbers['views']['data'][WIDE] = rows['data', WIDE][0]

    def said(word, w):
        r = rows[word, w][0]; t = r['takes']
        each = '; '.join(f"TAKE {n}: its bare field differs from today's earth's in {t[n]['the_bare_fields_differ_from_todays_px']:,} px, {t[n]['share_of_those_under_the_wear_as_the_lay_lays_it'] * 100:.2f} percent of them under the wear as the lay lays it, "
                         f"and what it differs by lies " + ', '.join(f"{t[n]['what_it_differs_by_lies_this_far_from_each_takes_frames_so_laid'][m]} of 255 from take {m}'s frames" for m in TAKES) for n in TAKES)
        return (f"{(WINDOWS.get(w) or 'THE COMPUTER 1920x1080')}, {said_view[word]}, tick {r['tick']}, {r['px_a_L']} px of the window a L; the lay lays {r['pictures_of_the_wear_the_lay_lays_in_the_views_box']} pictures of the wear in the view's box, over "
                f"{r['share_of_the_window_under_the_wear_so_laid'] * 100:.0f} percent of the window. {each}. THE GRASS: the tile's side MEASURED on the bare field {r['the_tiles_side_measured_on_the_bare_field_px']:g} px ({r['the_lays_side_times_the_stills_px_a_L']} by the lay); "
                f"in the grass box the four stills lie {', '.join(str(t[n]['the_grass_far_from_take_11s_tile_laid_there']) for n in (TODAY,) + TAKES)} of 255 from take 11's tile laid there and {', '.join(str(t[n]['far_from_the_tile_in_use']) for n in (TODAY,) + TAKES)} from the tile in use.")

    def found(shown):
        r = rows[shown[0]][0]
        wider = r['a_frame_of_the_wear_is_laid_this_much_wider_and_higher_than_the_packs_frame_at_most']
        dx, dy = r['the_wear_as_drawn_lies_px_from_where_the_facts_view_puts_it']; lx, ly = r['that_is_L']
        return ("(1) THE PACK TRIMS, THE LAY STRETCHES (MEASURED, in today's game as in every panel here): the packer trims a frame's see-through margins and the lay draws the trimmed frame at the FILE's sides, so the wear's frames are drawn "
                + ', '.join(f"{n} {(wider[n][0] - 1) * 100:.1f} percent wider and {(wider[n][1] - 1) * 100:.1f} percent higher" for n in WEAR) + " than painted. Kind: stretched surface, small; the same for today's earth and the takes. The proof lays each frame as the game does, cut from the offer's own pack. "
                f"(2) THE WEAR AS DRAWN lies {dx:g}, {dy:g} px ({lx:g}, {ly:g} L) from where the still's FACTS put the view, about the same length in L in each of the five windows (MEASURED); it is about the knight's way of one tick on this ride (STATED: no test holds it). The proof measures it and lays the frames there.")

    def legend(shown):
        return [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE WORN EARTH PAINTED FIRMER: THREE NEW TAKES beside today's, each lying in take 11 of the grass (the firmer grass of the sheet before this one), all laid as the game lays them, the base at 8.33 L, at the Walled Courtyard (LA1.3). "
             "The lead's ruling of Dec 6, 2026, 10:37 AM MT: \"take 11 rides together with a firmer worn earth. YES to 2 to 3 takes of the worn earth painted as firmly, a sheet first (the same five windows, the earth lying in take 11)\". "
             "What Brandon said, and the sheet's whole question: \"You really don't get to see the beautiful quality of the assets\". Which earth, if any, rides with take 11? "
             f"MY PICK: TAKE {pick}. NOTHING OF IT IS IN THE GAME: the takes' frames and take 11's tile lie in folders of out/ and in no pack of the game; they have the px of the frames in use, so they would add no byte of picture memory."),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TODAY'S EARTH: the take floor_earth_t7, cut by script into the wear's five broad paths, each with an alpha and one gain a channel written by script (assets-src/floor-la1/make.py, ground.py). "
             f"THE THREE NEW TAKES: floor_earth_t8, t9 and t10 (sha256 {', '.join(offers[n]['earth_take_sha256'][:12] for n in TAKES)}...), generated, their bytes untouched, each from take 7 and take 11 as pictures and ONE prompt (prompts/prompt earth takes 8 to 10.txt), "
             f"cut into the same five paths by THE SAME SCRIPT'S OWN STEPS, unchanged (offer_earth.py); the model of all four: {MODEL_THINGS}. THE GRASS in every panel: the take {base['take']} made into a tile by the recipe of the base in use (model {MODEL_BASE}); it is in no pack. "
             f"THE PAVING AND THE PILLAR are cut by script from takes of {MODEL_THINGS}, the same files in every panel. Earth takes made 10, in use 1 (take 7); for this sheet 3 made (8, 9, 10), 3 kept as WORKING offers, 0 in the game. "
             "BY CODE: where each piece lies and at what side (src/world/floors/). The knight is of another part."),
            ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}. ONE RIDE A VIEW, made four times: the dev page's own ride of the real rules by inputs alone, seed {f0['seed']} "
             "(no committed replay), once with each offer; the four are of one tick, one view and one place of the knight. "
             f"A dev page on the build's own scene and painters, the packs through the app's door, no interface; each still is drawn at the whole tick by the page's own scene, not window.game.draw(). No enemy has come at that tick. Chrome {f0['browser']}, drawing {f0['drawing']}."),
            ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "For each view and window: the stills are the pictures their FACTS name; each take's still is not equal px for px to today's earth's nor to another take's, as the whole still and as the bare field; every px in which two whole stills differ is one in which the bare fields differ (one state: nothing but the worn earth differs); "
             f"THE PLACE: at least {IN_THE_WEAR * 100:g} percent of the px in which a take differs from today's earth lie under the wear as the floor's own lay lays it in that view (each picture of the wear laid from its file by its place, sides and turn, {REACH} px wider); "
             f"THE EARTH IS READ BACK FROM THE DRAWN PICTURE: what each take's bare field differs by from today's lies nearest what its OWN frames differ by from today's frames, so laid, by less than {NEARER:g} of the next take's (asserted); THE GRASS IS READ BACK: each still lies nearer take 11's tile than the tile in use, by less than half (asserted). "
             + ' '.join(said(word, w) for word, w in shown)),
            ('TWO THINGS THE READING BACK FOUND', found(shown)),
            ('THE MARGINS', "A panel at 100 percent is the still's own px, not scaled. A panel at 300 percent is the still's px each laid three by three. The computer's whole window is scaled down to the percent in its label. No tick is drawn on this sheet."),
            ('WHAT IS SEEN', seen),
        ]

    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. An offer: nothing of it is in the game."
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if 'The worn earth painted firmer' in old: os.remove(os.path.join(p35.OUT, old))
    pages = [(word, w) for w in WINDOWS for word in ('data', 'one')]
    total = len(pages) + 1
    name_of = lambda n: f"TODAY'S EARTH (take {TODAY})" if n == TODAY else (f"TAKE {n}, MY PICK" if n == pick else f"TAKE {n}")
    head = "Dusk Knight - Working - The worn earth painted firmer, three takes beside today's, each lying in take 11 of the grass at 8.33 L, LA1.3"

    def grid(panels, why):
        """Four panels, two a row: none equal to another."""
        for i in range(len(panels)):
            for j in range(i + 1, len(panels)): assert panels[i][1].size == panels[j][1].size and not np.array_equal(np.asarray(panels[i][1]), np.asarray(panels[j][1])), (why, 'two panels are equal')
        return [[(la, a, []) for la, a in panels[:2]], [(la, a, []) for la, a in panels[2:]]]

    for i, (word, w) in enumerate(pages):
        r, pics = rows[word, w]
        W, H = pics[TODAY, 'whole'].size
        note = f"the still {r['px_a_L']} px a L"
        three, full = tuple(r['three']['box']), tuple(r['full']['box'])
        cut = about(three, PANEL[w], W, H)
        big = lambda n: pics[n, 'bare'].crop(full).resize((GRASS[0] * TIMES, GRASS[1] * TIMES), Image.NEAREST)
        t = r['takes']
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        blocks = [(f"{WINDOWS[w]}, {'THE CLOSER START' if word == 'data' else 'THE FULL VIEW'}: THE EARTH LYING IN TAKE 11 OF THE GRASS, at 100 percent",
                   grid([(f"{name_of(n)} in take 11, at 100 percent, about the box found by script where the worn earth, the paving and the grass lie most evenly together; {note}", pics[n, 'whole'].crop(cut)) for n in (TODAY,) + TAKES], (word, w, 'lying'))),
                  (f"THE EARTH AT 300 PERCENT: the bare field, {GRASS[0]} by {GRASS[1]} px of the fullest worn earth found by script",
                   grid([(f"{name_of(n)} at 300 percent (each px of the still three by three); mean step between neighbours in the box {t[n]['mean_step_between_neighbours_in_the_box_of_the_fullest_earth']} of 255", big(n)) for n in (TODAY,) + TAKES], (word, w, 'earth 300')))]
        for h, _ in blocks: assert probe.textlength(h, font=p25.font(23, True)) <= 2 * HALF_W + 14, ('a heading is wider than its page', h)
        title = f"{head}, page {i + 1} of {total}, {SHORT[w]}, {'the closer start' if word == 'data' else 'the full view'}, {main_said}"
        p35.page(title, under, legend([(word, w)]), blocks, title, numbers)
    r, pics = rows['data', WIDE]
    share = WIDE_W / pics[TODAY, 'whole'].width
    small = lambda n, wd: pics[n, 'whole'].resize((wd, round(pics[n, 'whole'].height * wd / pics[n, 'whole'].width)), Image.LANCZOS)
    a, b = small(TODAY, WIDE_W), small(pick, WIDE_W)
    assert not np.array_equal(np.asarray(a), np.asarray(b)), 'the two whole windows are equal'
    rest = [n for n in TAKES if n != pick]
    c, d = (small(n, HALF_W) for n in rest)
    assert not np.array_equal(np.asarray(c), np.asarray(d)), 'the two whole windows of the other takes are equal'
    half = HALF_W / pics[TODAY, 'whole'].width
    blocks = [(f"THE COMPUTER 1920x1080, {said_view['data']}: the whole window",
               [[(f"{name_of(TODAY)} in take 11 of the grass, the whole window scaled to {share * 100:.0f} percent (not the still's own px)", a, [])],
                [(f"{name_of(pick)} in take 11 of the grass, the whole window scaled to {share * 100:.0f} percent (not the still's own px)", b, [])],
                [(f"{name_of(n)} in take 11 of the grass, the whole window scaled to {half * 100:.0f} percent (not the still's own px)", p, []) for n, p in zip(rest, (c, d))]])]
    title = f"{head}, page {total} of {total}, the computer, the closer start, the whole window, {main_said}"
    p35.page(title, under, legend([('data', WIDE)]), blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'earth-sheet.json'), 'w'), indent=1)
    for word, w in pages + [('data', WIDE)]: print(said(word, w))


if __name__ == '__main__':
    main()
