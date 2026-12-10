#!/usr/bin/env python3
"""THE PAVING AS LOTS OF ITS GROUPS' PIECES (WAY B), BUILT IN THE GAME: the working look and its proof (the lead's ruling of
Dec 6, 2026, 10:18 AM MT on the sheet of two ways: "WAY B, YOUR PICK YES: the pieces in place of the groups (about 0 MB), a
few more lots so the slabs cover today's share of the window, the worn earth cut to the pieces ... TWO BOUNDS on B ...: no lot
of fewer than 3 slabs ...; and at the whole field on the wide window no more than a quarter of the lots wholly in view have a
twin ...: say both figures for the four windows on the hand-in. (2) YES: a strip of stills along a ride with B's build in the
same hand-in, with a crowd over the paving in one of them.").
  node tests/world/floors/dev/courtyard-still.mjs --windows wide,ipad,phoneUpright,phoneSideways --view one --paving --out out/work/floors/lots-one
  node tests/world/floors/dev/ride-strip.mjs --level LA1.3 --windows wide --view full ... --out out/work/floors/lots-strip-wide
  node tests/world/floors/dev/ride-strip.mjs --level LA1.3 --windows ipad --view data ... --out out/work/floors/lots-strip-ipad
  git rev-parse HEAD > <each folder>/TREE.txt
  python3 assets-src/floor-la1/proof_lots.py out/work/floors/lots-one out/work/floors/lots-strip-wide out/work/floors/lots-strip-ipad "<the main the tree holds>" <the faults, a file> <what is seen, a file>
NO TAKE IS MADE HERE and no px of a still is changed but to scale a whole window down (said in each label).
WHAT IT PROVES ON THE STILLS (PNG) BEFORE A PAGE IS WRITTEN, for each of the four windows at the whole field:
  - every still is the file its FACTS name (sha256), all of one tick and one view; the bare field (the field and the knight:
    no pillar, wall or body) differs from the same field with the paving's slabs left out; in how many px the whole still
    differs from the bare field is written (none where no pillar, wall or body stands in the window);
  - THE SLABS' OWN PX are told on the drawn stills (proof_paving.py, measure: where the bare field differs from the same
    field without its slabs), and from them, on the still itself: the share of the window that is slabs, the places, the
    places wholly in the window, their outlines and how many have a twin: HELD to the ruling's second bound;
  - THE LOTS AS THE LAY NAMES THEM (tests/world/floors/lots.json, the Courtyard's lots, written and held by lots.test.ts)
    ARE THE LOTS DRAWN: each lot of that list whose box lies wholly in the still's view holds, in its box on the still,
    slabs' px within NEAR of its painted px, and no more than STRAY of the still's slab px lie outside every lot's box. So
    what the list says of a lot at a place (which lot of the row it is, how many slabs it has) is said of the drawn one:
    among the lots wholly in view none of fewer than the first bound's slabs, and no more than the second bound's share
    twice in view.
  - the strips: each still is the file its FACTS name and differs px for px from the one before; the lay's list lies on
    the ride's stills too (stone px are TIMES as frequent inside the list's boxes as in the rest of the field); the bodies
    and where each stands are the rules' (STATED), and from them the still and the frame with the most bodies standing in
    a lot's box are chosen.
It writes proof/lots-sheet.json."""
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
import proof_paving as PP  # noqa: E402

WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'ipad': 'THE IPAD 2048x1536', 'phoneSideways': 'THE SIDEWAYS PHONE 2556x1179', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
KINDS = {'through the door': 'whole', 'the bare field as the game lays it': 'bare', "the bare field with the paving's slabs left out": 'earth'}
# The script's own frames and bounds: none a number of the game.
SHARE = {'wide': 0.45, 'ipad': 0.42, 'phoneSideways': 0.34, 'phoneUpright': 0.34}   # a whole window scaled down on the page
ROWS = (('wide', 'ipad'), ('phoneSideways', 'phoneUpright'))
CUT = (860, 560)          # a panel at 100 percent
NEAR = (0.75, 1.15)        # a lot's slab px in its box on the still against its painted px (the still's slab px are closed over the joints and a painted edge is soft)
STRAY = 0.005            # of the still's slab px: those that may lie outside every lot's box
EDGE = 3                  # px: a lot's box on the still is taken this much wider
STRIP = {'wide': (0.45, 2), 'ipad': (0.28, 3)}   # the share a still is scaled to in the strip, and how many a row
TIMES = 15                # a ride's still: the share of stone px in the lots' boxes against the rest of the field
STONE = (0.5, 20, 120)    # a stone px: its blue at least this share of its red, its red over its green by this, its red over this of 255


def stone(a):
    a = a.astype(int)
    return (a[..., 2] >= STONE[0] * a[..., 0]) & (a[..., 0] > a[..., 1] + STONE[1]) & (a[..., 0] > STONE[2])


def to_px(s):
    pxl = s['width'] / s['view']['w']
    return pxl, s['view']['x'] - s['view']['w'] / 2, s['view']['y'] - s['view']['h'] / 2


def on_a_lot(b, lots): return any(abs(b[0] - l['x']) <= l['wide'] / 2 and abs(b[1] - l['y']) <= l['high'] / 2 for l in lots)


def stone_in_boxes(arr, s, lots):
    """A ride's still against the lay's list: the share of stone px inside the lots' boxes and in the rest of the field (the walls left out by the field's bounds)."""
    pxl, x0, y0 = to_px(s)
    H, W = arr.shape[:2]
    st = stone(arr)
    box, field = np.zeros((H, W), bool), np.zeros((H, W), bool)
    b = s['bounds']
    field[int(max(0, (b['y0'] - y0) * pxl)):int(min(H, (b['y1'] - y0) * pxl)), int(max(0, (b['x0'] - x0) * pxl)):int(min(W, (b['x1'] - x0) * pxl))] = True
    for l in lots:
        a0, a1 = (l['x'] - l['wide'] / 2 - x0) * pxl, (l['x'] + l['wide'] / 2 - x0) * pxl
        c0, c1 = (l['y'] - l['high'] / 2 - y0) * pxl, (l['y'] + l['high'] / 2 - y0) * pxl
        if a1 <= 0 or c1 <= 0 or a0 >= W or c0 >= H: continue
        box[max(0, int(c0)):min(H, int(c1) + 1), max(0, int(a0)):min(W, int(a1) + 1)] = True
    box &= field
    inside, rest = float(st[box].mean()), float(st[field & ~box].mean())
    assert inside >= TIMES * rest, ('the lots of the list do not lie where the ride\'s still shows stone', s['file'], inside, rest)
    return round(inside, 4), round(rest, 5)


def sha(path): return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def lots_on(slab, view, pxl, lots, bounds):
    """The lots of the lay's list against the slabs' px of a still: each lot wholly in view found in its box; what lies outside every box."""
    H, W = slab.shape
    x0, y0 = view['x'] - view['w'] / 2, view['y'] - view['h'] / 2
    boxed = np.zeros_like(slab)
    whole, shares = [], []
    for l in lots:
        bx0, bx1 = (l['x'] - l['wide'] / 2 - x0) * pxl, (l['x'] + l['wide'] / 2 - x0) * pxl
        by0, by1 = (l['y'] - l['high'] / 2 - y0) * pxl, (l['y'] + l['high'] / 2 - y0) * pxl
        if bx1 <= 0 or by1 <= 0 or bx0 >= W or by0 >= H: continue
        a, b = max(0, int(np.floor(bx0)) - EDGE), min(W, int(np.ceil(bx1)) + EDGE)
        c, d = max(0, int(np.floor(by0)) - EDGE), min(H, int(np.ceil(by1)) + EDGE)
        boxed[c:d, a:b] = True
        if bx0 >= 0 and by0 >= 0 and bx1 <= W and by1 <= H:
            share = float(slab[c:d, a:b].sum()) / (l['paintL2'] * pxl * pxl)
            assert NEAR[0] <= share <= NEAR[1], ('a lot of the list is not drawn in its box', l, round(share, 3))
            whole.append(l); shares.append(share)
    stray = float((slab & ~boxed).sum()) / max(1, int(slab.sum()))
    assert stray <= STRAY, ('slabs are drawn where the list has no lot', round(stray, 4))
    ids = [l['lot'] for l in whole]
    twins = sum(1 for i in ids if ids.count(i) > 1)
    least = min(l['slabs'] for l in whole)
    assert least >= bounds['least'], ('a lot of fewer slabs than the bound is drawn', least)
    assert twins <= bounds['twins'] * len(whole), ('more than the bound\'s share of the lots wholly in view have a twin', twins, len(whole))
    return {'lots_of_the_list_wholly_in_view': len(whole), 'different_lots_among_them': len(set(ids)), 'of_them_with_a_twin': twins, 'the_least_slabs_of_one': least,
            'each_found_in_its_box_slab_px_against_painted_px': [round(min(shares), 3), round(max(shares), 3)], 'slab_px_outside_every_lots_box_share': round(stray, 5)}


def one(folder, facts, window, lots, bounds):
    st = {}
    for s in facts['stills']:
        if s['window'] != window or s['kind'] not in KINDS: continue
        assert sha(os.path.join(ROOT, s['file'])) == s['sha256'], (s['file'], 'is not the file its FACTS name')
        st[KINDS[s['kind']]] = s
    assert sorted(st) == ['bare', 'earth', 'whole'], (window, sorted(st), 'a still is missing')
    assert len({st[k]['tick'] for k in st}) == 1 and len({json.dumps(st[k]['view']) for k in st}) == 1, (window, 'the stills are not of one tick and one view')
    f = st['whole']
    pxl = f['width'] / f['view']['w']
    pics = {k: np.asarray(Image.open(os.path.join(ROOT, s['file'])).convert('RGB')) for k, s in st.items()}
    assert pics['whole'].shape[:2] == (f['height'], f['width']), (window, 'the still is not the window\'s size')
    d1, d2 = int((pics['whole'] != pics['bare']).any(2).sum()), int((pics['bare'] != pics['earth']).any(2).sum())
    assert d2 > 0, (window, 'the bare field and the same without its slabs are equal px for px')
    m, slab = PP.measure(pics['bare'], pics['earth'], pxl)
    assert m['of_them_with_a_twin'] <= bounds['twins'] * m['places_wholly_in_the_window'], (window, 'more than the bound\'s share of the places wholly in the window have a twin on the still', m)
    r = {'window': window, 'tick': f['tick'], 'the_start_of_the_view': st['bare']['zoom'], 'px_a_L': round(pxl, 2), 'the_view_L': [round(f['view']['w'], 2), round(f['view']['h'], 2)],
         'the_views_middle_L': [round(f['view']['x'], 2), round(f['view']['y'], 2)], 'px_that_differ': {'the whole still against the bare field': d1, 'the bare field against the same without its slabs': d2},
         'left_out_for_the_slabs_px': st['earth']['left_out'], 'on_the_still': m, 'by_the_lays_list_on_the_still': lots_on(slab, f['view'], pxl, lots, bounds)}
    return r, pics, slab


def strip(folder, window, lots):
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    rows = [s for s in facts['stills'] if s['window'] == window]
    assert rows, (folder, window, 'no still of that window')
    pics, before = [], None
    for s in rows:
        path = os.path.join(ROOT, folder, s['file'])
        assert sha(path) == s['sha256'], ('not the picture its FACTS name', s['file'])
        im = Image.open(path).convert('RGB')
        assert im.size == (s['width'], s['height']), (s['file'], im.size)
        arr = np.asarray(im)
        assert before is None or not np.array_equal(arr, before), ('two stills of the strip are equal', s['file'])
        before = arr
        pics.append(im)
        v = s['view']
        s['in_view'] = sum(1 for b in s['bodies'] if abs(b[0] - v['x']) <= v['w'] / 2 and abs(b[1] - v['y']) <= v['h'] / 2)
        s['on_a_lot'] = sum(1 for b in s['bodies'] if on_a_lot(b, lots))
        s['stone'] = stone_in_boxes(arr, s, lots)
    return facts, rows, pics


def about(s, lots, size):
    """The frame of `size` px of a still that holds the most bodies standing in a lot's box (then the most bodies), on a grid of a quarter of a frame's step; how many of each it holds."""
    pxl, x0, y0 = to_px(s)
    at = [((b[0] - x0) * pxl, (b[1] - y0) * pxl, on_a_lot(b, lots)) for b in s['bodies']]
    best = None
    for y in range(0, s['height'] - size[1] + 1, size[1] // 4):
        for x in range(0, s['width'] - size[0] + 1, size[0] // 4):
            inside = [o for bx, by, o in at if x <= bx < x + size[0] and y <= by < y + size[1]]
            key = (sum(inside), len(inside))
            if best is None or key > best[0]: best = (key, x, y)
    (on, bodies), x, y = best
    return (x, y, x + size[0], y + size[1]), on, bodies


def main():
    dir_one, dir_wide, dir_ipad, main_said, fault_file, seen_file = sys.argv[1:7]
    fault, seen = open(fault_file).read().strip(), open(seen_file).read().strip()
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    trees = {d: open(os.path.join(ROOT, d, 'TREE.txt')).read().strip() for d in (dir_one, dir_wide, dir_ipad)}
    assert len(set(trees.values())) == 1, ('the stills are not of one tree', trees)
    tree = trees[dir_one]
    lay = json.load(open(os.path.join(ROOT, 'tests', 'world', 'floors', 'lots.json')))
    cut = json.load(open(os.path.join(ROOT, 'src', 'world', 'floors', 'frames.json')))['lots']
    then = json.load(open(os.path.join(HERE, 'proof', 'paving-sheet.json')))
    bounds, lots = lay['the_bounds'], lay['the_courtyards_lots']
    facts = json.load(open(os.path.join(ROOT, dir_one, 'FACTS.json')))
    pieces = {g: len(v['pieces']) for g, v in cut['groups'].items()}
    numbers = {'made': 'python3 assets-src/floor-la1/proof_lots.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': facts['seed'],
               'the_stills_made_by': facts['made'], 'the_bounds': bounds, 'the_cut': {'made_by': 'assets-src/floor-la1/pieces.py', 'pick': cut['pick'], 'groups': {g: {'slabs': v['slabs'], 'pieces': len(v['pieces'])} for g, v in cut['groups'].items()}, 'lots_in_the_row': len(cut['row']), 'the_cells_step': cut['step']},
               'the_lay_over_every_place_of_the_test': lay['windows'], 'windows': {}, 'strips': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rows = {}
    for w in WINDOWS:
        rows[w] = one(dir_one, facts, w, lots, bounds)
        r = rows[w][0]
        t = then['views']['whole'].get(w, {}).get('ways')
        if t and then['views']['whole'][w]['tick'] == r['tick'] and then['views']['whole'][w]['the_view_L'] == r['the_view_L']:
            r['the_sheet_of_two_ways_on_the_same_ride_and_view'] = {k: {x: t[k][x] for x in ('places_wholly_in_the_window', 'outlines_among_them', 'of_them_with_a_twin', 'the_share_of_the_window_that_is_slabs')} for k in ('today', 'pieces')}
        numbers['windows'][w] = r

    def said(w):
        r = rows[w][0]; m, l = r['on_the_still'], r['by_the_lays_list_on_the_still']; a = lay['windows'][w]
        was = r.get('the_sheet_of_two_ways_on_the_same_ride_and_view')
        return (f"{WINDOWS[w]}, the whole field, tick {r['tick']}, {r['px_a_L']} px a L, the window {r['the_view_L'][0]:g} by {r['the_view_L'][1]:g} L. ON THE STILL: {m['places_wholly_in_the_window']} paved places wholly in the window, {m['outlines_among_them']} outlines, "
                f"{m['of_them_with_a_twin']} with a twin; slabs on {m['the_share_of_the_window_that_is_slabs'] * 100:.1f} percent of the window. BY THE LAY'S LIST, each lot found in its box on the still: {l['lots_of_the_list_wholly_in_view']} lots wholly in view, {l['different_lots_among_them']} different lots of the row, "
                f"{l['of_them_with_a_twin']} with a twin, the least of them {l['the_least_slabs_of_one']} slabs (a lot's slab px in its box {l['each_found_in_its_box_slab_px_against_painted_px'][0]:g} to {l['each_found_in_its_box_slab_px_against_painted_px'][1]:g} of its painted px; {l['slab_px_outside_every_lots_box_share'] * 100:.2f} percent of the slab px outside every box). "
                + (f"THE SHEET OF TWO WAYS, the same ride and view: today's six groups {was['today']['places_wholly_in_the_window']} places, {was['today']['outlines_among_them']} outlines, {was['today']['of_them_with_a_twin']} with a twin, slabs on {was['today']['the_share_of_the_window_that_is_slabs'] * 100:.1f} percent; "
                   f"that sheet's way B {was['pieces']['places_wholly_in_the_window']}, {was['pieces']['outlines_among_them']}, {was['pieces']['of_them_with_a_twin']}, {was['pieces']['the_share_of_the_window_that_is_slabs'] * 100:.1f} percent. " if was else "This window was not on the sheet of two ways. ")
                + f"THE TEST, over {a['places_looked_at']:,} places of the open field in this window: {a['lots_wholly_in_view_mean']:g} lots wholly in view on the mean, the worst place's share with a twin {a['the_worst_place_share_with_a_twin']:g}, the least slabs of a lot laid {a['the_least_slabs_of_a_lot_laid']}.")

    # THE STRIPS
    strips = {}
    for word, d, w in (('wide', dir_wide, 'wide'), ('ipad', dir_ipad, 'ipad')):
        f, srows, pics = strip(d, w, lots)
        most = max(range(len(srows)), key=lambda i: (srows[i]['on_a_lot'], srows[i]['in_view']))
        box, n_on, n_bodies = about(srows[most], lots, CUT)
        strips[word] = (f, srows, pics, most, box, n_on, n_bodies)
        numbers['strips'][word] = {'made': f['made'], 'level': f['level'], 'view': f['view'], 'stills': [{'file': s['file'], 'clock_s': s['clockS'], 'bodies_stated': s['enemies'], 'the_knight_L_stated': [round(s['rider']['x'], 2), round(s['rider']['y'], 2)],
                                   'the_view_L': [round(s['view']['w'], 2), round(s['view']['h'], 2)], 'zoom': s['view']['zoom'], 'bodies_in_view_stated': s['in_view'], 'bodies_standing_in_a_lots_box_stated': s['on_a_lot'],
                                   'stone_px_share_in_the_lots_boxes_and_in_the_rest_of_the_field': list(s['stone'])} for s in srows],
                                   'the_still_with_the_most_bodies_in_a_lots_box': srows[most]['file'], 'its_frame_px': list(box), 'bodies_in_that_frame_stated': n_bodies, 'of_them_standing_in_a_lots_box_stated': n_on}
        assert n_on >= 2, (word, 'no crowd over the paving in the strip', n_on, n_bodies)

    cuts = '; '.join(f"{g[-1].upper()}: {v['slabs']} slabs in {len(v['pieces'])} pieces" for g, v in cut['groups'].items())
    n_pieces = sum(pieces.values())

    def legend(n):
        out = [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS', "THE PAVING OF LAND 1 AS LOTS OF ITS GROUPS' PIECES (WAY B), BUILT IN THE GAME, at the Walled Courtyard (LA1.3). The lead's ruling of Dec 6, 2026, 10:18 AM MT on the sheet of two ways: \"WAY B, YOUR PICK YES: the pieces in place of the groups (about 0 MB), "
             "a few more lots so the slabs cover today's share of the window, the worn earth cut to the pieces\"; two bounds: \"no lot of fewer than 3 slabs\" and \"at the whole field on the wide window no more than a quarter of the lots wholly in view have a twin\"; "
             "and \"a strip of stills along a ride with B's build in the same hand-in, with a crowd over the paving in one of them. It is a working look, not approved\". "
             f"Page 1: the four windows at the whole field. Page 2: a ride on the wide window, the whole field. Page 3: a ride on the iPad at the data's start of the view ({start})."),
            ('WHAT WAS BUILT', f"Each of the six painted groups is cut BY SCRIPT along its own joints into pieces (assets-src/floor-la1/pieces.py: {cuts}; {n_pieces} files, the line between two pieces runs between two slabs). "
             f"The pieces of one group that hang together are gathered into LOTS of at least {min(l['slabs'] for l in lots)} slabs (the bound is {bounds['least']}), the whole group one of them: {len(cut['row'])} lots in a row. A cell of the field lays the lot its own place in the row names "
             "(the row and its two steps were searched so that no window with the whole field in view can hold one lot twice), each piece about the lot's middle, mirrored as one, the worn earth under it smaller as the lot is smaller than its group. "
             "The cell is smaller than before, so more lots lie in a window and the slabs keep about the share of the field they had (held by the test). The six groups' own files and the Bridge's deck are as they were."),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "THE GRASS, THE PAVING, THE WORN EARTH AND THE PILLAR ARE CUT BY SCRIPT (assets-src/floor-la1/make.py) FROM TAKES, generated; the takes' bytes are untouched. The models: " + '; '.join(f"{k}: {v}" for k, v in PP.MODELS.items())
             + f". Takes made and in use: {PP.TAKES}. For this look: 0 takes made, 0 kept. BY SCRIPT: the cut of the six groups into pieces and the row of lots. BY CODE: where each lot lies (src/world/floors/layout.ts). The knight, the bodies and the walls are of other parts."),
        ]
        if n == 0:
            out += [
                ('THE TREE AND THE STILLS', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}. {facts['made']}: the floors' dev page on the build's own scene and painters, the packs through the app's door "
                 f"(packed from assets-src/ by the game's own packer for these stills, not committed), no interface; the page's own ride of the real rules by inputs alone, seed {facts['seed']} (no committed replay), started at the whole view by name; at its last tick the page draws the state as the game lays it, "
                 "then the bare field (no pillar, wall or body), then the bare field with the paving's slabs left out and its worn earth kept, then the whole again, which is the first still to the byte. Each still is drawn at the whole tick by the page's own scene, not window.game.draw(). "
                 f"Chrome {facts['browser']}, drawing {facts['drawing']}."),
                ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "For each window: every still is the file its FACTS name, all of one tick and one view; the bare field (the field and the knight: no pillar, wall or body) differs px for px from the same field without its slabs. "
                 f"THE SLABS' OWN PX ARE TOLD ON THE DRAWN STILL: where the bare field differs by more than {PP.SLAB_STEP} of 255 from the same field with the slabs left out (closed by {PP.CLOSE_L:g} L). A PLACE is the slabs nearer each other than {2 * PP.JOIN_L:g} L; two places are of ONE OUTLINE where one laid on the other, or on its mirror picture, "
                 f"covers {PP.SAME:g} of their joined px at the best of {PP.SLACK} px of shift each way (the measure of the sheet of two ways). HELD ON THE STILL: no more than {bounds['twins']:g} of the places wholly in the window have a twin. "
                 f"THE LOTS AS THE LAY NAMES THEM ARE THE LOTS DRAWN: each lot of the Courtyard's list (tests/world/floors/lots.json, written and held by lots.test.ts) whose box lies wholly in the still's view holds in its box on the still slab px within {NEAR[0]:g} to {NEAR[1]:g} of its painted px "
                 f"(the still's slab px are closed over the joints and a painted edge is soft), and no more than {STRAY * 100:g} percent of the still's slab px lie outside every lot's box; so the list's word of which lot lies where is the drawn picture's, and HELD by it: no lot wholly in view of fewer than {bounds['least']} slabs, no more than {bounds['twins']:g} of them twice in view. "
                 "A lot's count of slabs is the cut's (counted by pieces.py on the groups' files), not counted on the still. " + ' '.join(said(w) for w in WINDOWS)),
                ('THE MARGINS', "No ticks are drawn on this sheet. A panel of a whole window is the still scaled down to the percent in its label (not the still's own px). A panel at 100 percent is the still's own px, not scaled; "
                 "its frame is chosen by this script: of the frames on a grid of half a frame's step, the one that holds the most slab px."),
            ]
        else:
            word = 'wide' if n == 1 else 'ipad'
            f, srows, pics, most, box, n_on, n_bodies = strips[word]
            lo, hi = min(s['stone'][0] / s['stone'][1] for s in srows), max(s['stone'][0] / s['stone'][1] for s in srows)
            out += [
                ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}). This script ran on the tree {here}. ONE RIDE: {f['made']}; the built site read through window.showcase alone (the game's own picture, no dev page), seed {f['seed']}, "
                 f"the script's own rider steering one way from the level's start (no committed replay), the view started at {'the whole field' if f['view'] == 'full' else f'the data-s start ({start})'.replace('-', chr(39))}, a still every {srows[1]['clockS'] - srows[0]['clockS']:g} s of the rules' clock "
                 f"from {srows[0]['clockS']:g} s to {srows[-1]['clockS']:g} s; the field alone, no interface. Chrome {f['browser']}, drawing {f['drawing']}."),
                ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "Each still is the picture its FACTS name and of the window's size; each differs px for px from the one before. "
                 f"THE LAY'S LIST LIES ON THE RIDE'S STILLS TOO: a stone px (its blue at least {STONE[0]:g} of its red, its red over its green by more than {STONE[1]}, its red over {STONE[2]} of 255) is {lo:.0f} to {hi:.0f} times as frequent inside the boxes of the list's lots as in the rest of the field on the six stills (held: at least {TIMES} times). "
                 "The bodies in a label, where each stands and the knight's place are the rules' at that tick: STATED, not read from the still. A body STANDS IN A LOT'S BOX where the rules' place of it lies in the box of a lot of the list. "
                 f"The panel at 100 percent is cut from the still with the most bodies in a lot's box ({srows[most]['clockS']:g} s: {srows[most]['in_view']} bodies in view, {srows[most]['on_a_lot']} of them in a lot's box); its frame is the one, on a grid of a quarter of a frame's step, that holds the most of them: {n_bodies} bodies, {n_on} in a lot's box."),
                ('THE MARGINS', "No ticks are drawn on this sheet. A panel of the strip is the still scaled down to the percent in its label (not the still's own px). The panel at 100 percent is the still's own px, not scaled."),
            ]
        return out + [('WHAT IS SEEN', seen)]

    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. The paving as lots of pieces is built on the branch agent/world-floors; it is in no round until the lead lands it."
    p35.OUT = os.path.join(HERE, 'proof')
    head = 'Dusk Knight - Working - The paving as lots of its pieces (way B) built in the game, LA1.3'
    for old in os.listdir(p35.OUT):
        if old.startswith(head): os.remove(os.path.join(p35.OUT, old))
    # PAGE 1
    blocks = []
    for pair in ROWS:
        row = []
        for w in pair:
            r, pics, slab = rows[w]
            m, l = r['on_the_still'], r['by_the_lays_list_on_the_still']
            im = Image.fromarray(pics['whole'])
            row.append((f"{WINDOWS[w]}, the whole window at {round(SHARE[w] * 100)} percent, {r['px_a_L'] * SHARE[w]:.1f} px a L: {l['lots_of_the_list_wholly_in_view']} lots wholly in view, {l['of_them_with_a_twin']} with a twin, the least {l['the_least_slabs_of_one']} slabs; "
                        f"on the still {m['places_wholly_in_the_window']} places, {m['outlines_among_them']} outlines, {m['of_them_with_a_twin']} with a twin; slabs on {m['the_share_of_the_window_that_is_slabs'] * 100:.1f} percent",
                        im.resize((round(im.width * SHARE[w]), round(im.height * SHARE[w])), Image.LANCZOS), []))
        assert not np.array_equal(np.asarray(row[0][1]), np.asarray(row[1][1]))
        blocks.append((f"THE WHOLE FIELD: {' AND '.join(WINDOWS[w] for w in pair)}", [row]))
    at = []
    for w in ('wide', 'ipad'):
        r, pics, slab = rows[w]
        H, W = slab.shape
        c = slab.astype(np.int64).cumsum(0).cumsum(1)
        count = lambda x, y: int(c[y + CUT[1] - 1, x + CUT[0] - 1] - (c[y - 1, x + CUT[0] - 1] if y else 0) - (c[y + CUT[1] - 1, x - 1] if x else 0) + (c[y - 1, x - 1] if x and y else 0))
        n, x0, y0 = max((count(x, y), x, y) for y in range(0, H - CUT[1] + 1, CUT[1] // 2) for x in range(0, W - CUT[0] + 1, CUT[0] // 2))
        r['the_panel_cut'] = [x0, y0, x0 + CUT[0], y0 + CUT[1]]
        at.append((f"{WINDOWS[w]} at 100 percent, the still's own px, the frame from {x0}, {y0} of the window, {r['px_a_L']} px a L", Image.fromarray(pics['whole']).crop((x0, y0, x0 + CUT[0], y0 + CUT[1])), []))
    blocks.append(("AT 100 PERCENT: the frame of each still that holds the most slab px", [at]))
    title = f"{head}, page 1 of 3, the four windows at the whole field, the bodies as on {main_said}"
    p35.page(title, under, legend(0), blocks, title, numbers)
    # PAGES 2 AND 3
    for n, word in ((1, 'wide'), (2, 'ipad')):
        f, srows, pics, most, box, n_on, n_bodies = strips[word]
        share, per = STRIP[word]
        w = srows[0]['window']
        cur, rws = [], []
        for s, im in zip(srows, pics):
            pxl = s['width'] / s['view']['w']
            cur.append((f"{s['clockS']:g} s: {s['in_view']} bodies in view, {s['on_a_lot']} in a lot's box, the knight at {s['rider']['x']:.1f}, {s['rider']['y']:.1f} L (STATED); the still at {round(share * 100)} percent, {pxl * share:.1f} px a L", im.resize((round(im.width * share), round(im.height * share)), Image.LANCZOS), []))
            if len(cur) == per: rws.append(cur); cur = []
        if cur: rws.append(cur)
        s = srows[most]
        blocks = [(f"A RIDE, {WINDOWS[w]}, {'the whole field' if f['view'] == 'full' else 'the closer start'}: {len(srows)} stills", rws),
                  ("A CROWD OVER THE PAVING AT 100 PERCENT", [[(f"{s['clockS']:g} s: the still's own px, {s['width'] / s['view']['w']:.1f} px a L, the frame from {box[0]}, {box[1]} of the window; {n_bodies} bodies in it, {n_on} of them in a lot's box (STATED)", pics[most].crop(box), [])]])]
        title = f"{head}, page {n + 1} of 3, a ride on {'the wide window, the whole field' if word == 'wide' else 'the iPad, the closer start'}, the bodies as on {main_said}"
        p35.page(title, under, legend(n), blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'lots-sheet.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))
    for word, v in numbers['strips'].items(): print(word, [(s['clock_s'], s['bodies_in_view_stated'], s['bodies_standing_in_a_lots_box_stated']) for s in v['stills']], v['the_still_with_the_most_bodies_in_a_lots_box'], v['bodies_in_that_frame_stated'], v['of_them_standing_in_a_lots_box_stated'])


if __name__ == '__main__':
    main()
