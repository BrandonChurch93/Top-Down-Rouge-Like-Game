#!/usr/bin/env python3
"""assets-src/floor-la1/proof_least.py: THE PAVING'S LOTS OF AT LEAST 6 SLABS BESIDE TODAY'S 4, AND TWO LOTS ALIKE AT 0.7
BESIDE 0.8, ON A SHEET, NOT BUILT (the lead, Dec 6, 2026, 11:59 AM MT: "least 4 stays for T53; a least of 6 with the firmer
earth on a sheet, not built before my word"; my own question of the twin by outline: the cut's `alike` at 0.7 beside 0.8,
shown there).

THE VARIANTS ARE NOT COMMITTED. For each, the cut's PICK was changed in the working tree alone (assets-src/floor-la1/pieces.py:
'least', 'alike'), the row of lots made again (python3 assets-src/floor-la1/make.py: only src/world/floors/frames.json
moves, and of it only the lots' row; the pieces' files and the pack are the same), the lots' test run on it
(npx vitest run tests/world/floors/lots.test.ts, its lines kept in out/work/floors/<variant>/test.txt, with
FLOORS_WRITE=1 its list in <variant>/lots.json where the test reaches its writing), the stills made, and the three files
checked out again:
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --view one --paving --packed --offer out/work/floors/earth8 --out out/work/floors/<variant>-one
  (git rev-parse HEAD > TREE.txt; sha256sum of frames.json, lots.json and pieces.py > VARIANT.txt in that folder)
  python3 assets-src/floor-la1/proof_least.py out/work/floors "<main, in words>" <the faults' file> <the file of what is seen>
The variants: l4a8 (today's cut: the tree's own frames.json), l6a8 (least 6), l6a7 (least 6, alike 0.7). A fourth, l4a7
(least 4, alike 0.7), has its test's lines only, no still.
Every still is of the offer out/work/floors/earth8: take 8 of the worn earth in take 11 of the grass, in no pack of the game.

IT PROVES BEFORE IT WRITES, for each window, ON THE STILLS (PNG):
  - each still is the file its FACTS name (sha256); a variant's three stills (the whole, the bare field, the bare field
    with the slabs left out) are of one tick and one view, and the three variants are of one tick, one view and one place
    of the knight, of one tree and one offer;
  - each variant's stills were made with the frames.json its folder keeps (sha256, VARIANT.txt); today's is the tree's
    own, unchanged; the three differ; each names its own 'least' and 'alike' in its lots' pick;
  - THE STILLS DIFFER: the bare fields of two variants are not equal px for px, nor are their slabs' own px (told on the
    drawn stills: where the bare field differs from the same field without its slabs; proof_paving.py, measure);
  - THE SIZE, MEASURED ON THE STILL ITSELF: the smallest paved place wholly in the window, in L2 of the still's slab px, is
    larger in each variant of least 6 than in today's (asserted); the places wholly in the window, their outlines and how
    many have a twin are counted on the still (proof_paving.py's measure) and written;
  - BY THE LAY'S LIST where the test wrote one (today's and least 6): each lot of the list whose box lies wholly in view
    is found in its box on the still (proof_lots.py, lots_on), and the least slabs among them is the list's.
It writes proof/least-sheet.json."""
import hashlib, json, os, re, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof_paving as PP  # noqa: E402
import proof_lots as PL  # noqa: E402
from proof_firm import MODEL_BASE, MODEL_THINGS  # noqa: E402

WINDOWS = {'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
# The variants: the folder's word, what it is called on the page, and whether the lots' test wrote its list.
VARIANTS = (('l4a8', "TODAY'S CUT, MY PICK: no lot of fewer than 4 slabs, two lots alike from 0.8", True),
            ('l6a8', 'LEAST 6: no lot of fewer than 6 slabs but a whole group, two lots alike from 0.8', True),
            ('l6a7', 'LEAST 6 AND ALIKE 0.7: no lot of fewer than 6 slabs but a whole group, two lots alike from 0.7', False))
ONLY_TEST = ('l4a7', 'LEAST 4 AND ALIKE 0.7')
# The script's own frames: none a number of the game.
SHARE = {'ipad': 0.42, 'phoneUpright': 0.34}    # a whole window scaled down on the page
CUT_W = 445                                      # a panel at 100 percent: this wide, as high as the upright phone's panel


def sha(path): return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def smallest(slab, pxl):
    """The smallest paved place wholly in the window, in L2, by the measure's own places (proof_paving.py, measure)."""
    lab, n = ndi.label(ndi.binary_dilation(slab, iterations=max(1, round(PP.JOIN_L * pxl))))
    least = None
    for i, sl in enumerate(ndi.find_objects(lab)):
        area = int((slab[sl] & (lab[sl] == i + 1)).sum())
        if area < PP.LEAST_L2 * pxl * pxl: continue
        if not (sl[0].start > 0 and sl[1].start > 0 and sl[0].stop < slab.shape[0] and sl[1].stop < slab.shape[1]): continue
        least = area if least is None else min(least, area)
    return round(least / pxl / pxl, 3)


def one(root, v, listed, window, bounds):
    folder = f'{root}/{v}-one'
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    st = {}
    for s in facts['stills']:
        if s['window'] != window or s['kind'] not in PL.KINDS: continue
        assert sha(os.path.join(ROOT, s['file'])) == s['sha256'], (s['file'], 'is not the file its FACTS name')
        st[PL.KINDS[s['kind']]] = s
    assert sorted(st) == ['bare', 'earth', 'whole'], (v, window, sorted(st), 'a still is missing')
    assert len({st[k]['tick'] for k in st}) == 1 and len({json.dumps(st[k]['view']) for k in st}) == 1, (v, window, 'the stills are not of one tick and one view')
    f = st['whole']
    pxl = f['width'] / f['view']['w']
    pics = {k: Image.open(os.path.join(ROOT, s['file'])).convert('RGB') for k, s in st.items()}
    arr = {k: np.asarray(p) for k, p in pics.items()}
    assert arr['whole'].shape[:2] == (f['height'], f['width']), (v, window, 'the still is not the window\'s size')
    m, slab = PP.measure(arr['bare'], arr['earth'], pxl)
    r = {'window': window, 'tick': f['tick'], 'px_a_L': round(pxl, 2), 'the_view': f['view'], 'the_knight_L': f['rider'], 'the_start_of_the_view': st['bare']['zoom'], 'on_the_still': m,
         'the_smallest_paved_place_wholly_in_the_window_L2': smallest(slab, pxl), 'stills': {k: s['file'] for k, s in st.items()}}
    if listed:
        lots = json.load(open(os.path.join(ROOT, root, v, 'lots.json')))['the_courtyards_lots']
        r['by_the_lays_list_on_the_still'] = PL.lots_on(slab, f['view'], pxl, lots, bounds)
    return r, pics, arr, slab, facts


def main():
    root, main_said, fault_file, seen_file = sys.argv[1:5]
    fault, seen = (' '.join(open(p).read().split()) for p in (fault_file, seen_file))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    assert p25.git('status', '--porcelain', 'src/world/floors/frames.json', 'tests/world/floors/lots.json', 'assets-src/floor-la1/pieces.py').stdout.strip() == '', 'a variant still lies in the working tree'
    trees = {open(os.path.join(ROOT, root, f'{v}-one', 'TREE.txt')).read().strip() for v, _, _ in VARIANTS}
    assert len(trees) == 1, 'the stills are not of one tree'
    tree = trees.pop()
    bounds = json.load(open(os.path.join(ROOT, 'tests', 'world', 'floors', 'lots.json')))['the_bounds']
    cuts, tests = {}, {}
    for v, _, listed in VARIANTS + ((ONLY_TEST[0], ONLY_TEST[1], False),):
        fj = os.path.join(ROOT, root, v, 'frames.json')
        lots = json.load(open(fj))['lots']
        cuts[v] = {'frames_json_sha256': sha(fj), 'least': lots['pick']['least'], 'alike': lots['pick']['alike'], 'lots_in_the_row': len(lots['row']), 'pairs_of_one_outline_in_the_row': len(lots['outline']['pairs']),
                   'the_least_slabs_of_a_lot_of_the_row': min(l['slabs'] for l in lots['row']), 'lots_of_the_row_of_fewer_slabs_than_its_least': sum(1 for l in lots['row'] if l['slabs'] < lots['pick']['least'])}
        lines = [' '.join(l.split()) for l in open(os.path.join(ROOT, root, v, 'test.txt')).read().splitlines()]
        total = [l for l in lines if l.startswith('Tests ')]
        assert len(total) == 1, (v, 'the test\'s closing line is not kept')
        count = lambda word: int(m.group(1)) if (m := re.search(r'(\d+) ' + word, total[0])) else 0
        tests[v] = {'held': count('passed'), 'not_held': [l for l in lines if l.startswith('×')], 'its_words': [l for l in lines if l.startswith('AssertionError')]}
        assert count('failed') == len(tests[v]['not_held']), (v, 'the test\'s lines and its closing line are not of one run')
        if v != ONLY_TEST[0]:
            said = dict(reversed(l.split()) for l in open(os.path.join(ROOT, root, f'{v}-one', 'VARIANT.txt')).read().splitlines())
            assert said['src/world/floors/frames.json'] == cuts[v]['frames_json_sha256'], (v, 'the stills were not made with the frames.json its folder keeps')
        if listed: cuts[v]['over_every_place_of_the_test'] = json.load(open(os.path.join(ROOT, root, v, 'lots.json')))['windows']
    assert cuts['l4a8']['frames_json_sha256'] == sha(os.path.join(ROOT, 'src', 'world', 'floors', 'frames.json')), "today's stills were not made with the tree's own frames.json"
    assert len({c['frames_json_sha256'] for c in cuts.values()}) == len(cuts), 'two variants are one cut'
    assert (cuts['l4a8']['least'], cuts['l4a8']['alike'], cuts['l6a8']['least'], cuts['l6a8']['alike'], cuts['l6a7']['least'], cuts['l6a7']['alike'], cuts['l4a7']['least'], cuts['l4a7']['alike']) == (4, 0.8, 6, 0.8, 6, 0.7, 4, 0.7), 'a variant is not the cut its name says'
    assert not tests['l4a8']['not_held'], "today's cut does not hold its own test"

    rows, offer = {}, None
    for v, _, listed in VARIANTS:
        for w in WINDOWS:
            rows[v, w] = one(root, v, listed, w, bounds)
            o = rows[v, w][4]['offer']
            assert o is not None and o['offer'] == 'earth' and o['folder'] == f'{root}/earth8' and o['earth_take'] == 'floor_earth_t8.png', (v, 'the stills are not of the offer of take 8')
            offer = offer or o
            assert o['earth_take_sha256'] == offer['earth_take_sha256'] and o['base_sha256'] == offer['base_sha256'], (v, 'the variants are not of one offer')
    facts = rows['l4a8', 'ipad'][4]
    names = [v for v, _, _ in VARIANTS]
    for w in WINDOWS:
        first = rows[names[0], w][0]
        for v in names[1:]:
            r = rows[v, w][0]
            assert (r['tick'], r['the_view'], r['the_knight_L']) == (first['tick'], first['the_view'], first['the_knight_L']), (v, w, 'the variants are not of one tick, one view and one place of the knight')
            assert r['the_smallest_paved_place_wholly_in_the_window_L2'] > first['the_smallest_paved_place_wholly_in_the_window_L2'], (v, w, 'the smallest paved place on the still is no larger than today\'s')
        for i, a in enumerate(names):
            for b in names[i + 1:]:
                d = int((rows[a, w][2]['bare'] != rows[b, w][2]['bare']).any(2).sum()); s = int((rows[a, w][3] != rows[b, w][3]).sum())
                assert d > 0 and s > 0, (a, b, w, 'two variants are equal px for px')
                rows[a, w][0].setdefault('px_in_which_the_bare_field_differs_from', {})[b] = d
                rows[a, w][0].setdefault('slab_px_that_differ_from', {})[b] = s
    numbers = {'made': 'python3 assets-src/floor-la1/proof_least.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': facts['seed'], 'the_stills_made_by': facts['made'],
               'the_offer': offer, 'the_bounds': bounds, 'the_cuts': cuts, 'the_lots_test_on_each_cut_run_in_the_working_tree_not_committed': tests, 'nothing_built_no_file_of_the_game_moved': True,
               'windows': {w: {v: rows[v, w][0] for v in names} for w in WINDOWS}, 'pages': [], 'fault': fault, 'seen': seen}

    def said(v, w):
        r = rows[v, w][0]; m = r['on_the_still']; l = r.get('by_the_lays_list_on_the_still')
        return (f"{w}: {m['places_wholly_in_the_window']} paved places wholly in the window, {m['outlines_among_them']} outlines, {m['of_them_with_a_twin']} with a twin, slabs on {m['the_share_of_the_window_that_is_slabs'] * 100:.1f} percent of the window, "
                f"the smallest place {r['the_smallest_paved_place_wholly_in_the_window_L2']:g} L2"
                + (f"; by the lay's list, each lot found in its box on the still: {l['lots_of_the_list_wholly_in_view']} lots wholly in view, {l['of_them_with_a_twin']} with a twin, the least of them {l['the_least_slabs_of_one']} slabs" if l else '; the test wrote no list for this cut (its second bound fails before the writing)'))

    def cut_said(v, word):
        c, t = cuts[v], tests[v]
        over = c.get('over_every_place_of_the_test')
        return (f"{word}: {c['lots_in_the_row']} lots in the row, {c['pairs_of_one_outline_in_the_row']} pairs of one outline among them"
                + (f", {c['lots_of_the_row_of_fewer_slabs_than_its_least']} whole group of fewer slabs than its least kept whole" if c['lots_of_the_row_of_fewer_slabs_than_its_least'] else '')
                + (". Over every place of the test, the worst place's share with a twin by the lot and by the outline: " + ', '.join(f"{w} {a['the_worst_place_share_with_a_twin']:g} and {a['by_the_outline']['the_worst_place_share_with_a_twin']:g}" for w, a in over.items()) if over else '')
                + f". The lots' test on it: {t['held']} held, {len(t['not_held'])} not"
                + (': ' + ' | '.join(t['its_words']) if t['its_words'] else '') + '.')

    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE PAVING'S LOTS OF AT LEAST 6 SLABS BESIDE TODAY'S 4, at the Walled Courtyard (LA1.3), the whole view, with take 8 of the worn earth in take 11 of the grass. The lead, Dec 6, 2026, 11:59 AM MT: "
         "\"least 4 stays for T53; a least of 6 with the firmer earth on a sheet, not built before my word\". With it my own question of the twin by outline: the cut's measure of two lots alike at 0.7 beside 0.8. "
         f"THE QUESTION: does the paving read better with no small lot, and at what cost to the repeat? MY PICK: TODAY'S CUT STAYS (least 4, alike 0.8): each of the three other cuts breaks the second bound (no more than {bounds['twins']:g} of the lots wholly in view with a twin) "
         "at some place of the field, because fewer different lots lie in the row; a least of 6 would need a new search of the row's order first. NOTHING OF THIS IS BUILT: no file of the game moved."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE WAS MADE FOR THIS SHEET. The paving's pieces are cut by script from six takes of {MODEL_THINGS} (assets-src/floor-la1/pieces.py), the same files and the same pack in every panel; ONLY THE ROW OF LOTS differs (which pieces lie together), made by that script from its two picks. "
         f"THE WORN EARTH in every panel: take 8 of the sheet beside this one (floor_earth_t8, {MODEL_THINGS}, sha256 {offer['earth_take_sha256'][:12]}...), cut by script; THE GRASS: take 11 ({offer['take']}, {MODEL_BASE}), made into a tile by script; both in a folder of out/, in no pack of the game. "
         "Takes made 0, kept 0. BY CODE: where each lot lies (src/world/floors/layout.ts). The knight is of another part."),
        ('THE TREE AND THE STILLS', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}), each variant with its own row of lots laid into the working tree for the ride and checked out again (not committed; sha256 of each frames.json in proof/least-sheet.json); today's cut is the tree's own. "
         f"This script ran on the tree {here}; the data's start of the view there: {start}. {facts['made']}: the floors' dev page on the build's own scene and painters, the packs through the app's door, no interface; the page's own ride of the real rules by inputs alone, seed {facts['seed']} (no committed replay), "
         "started at the whole view by name; each still is drawn at the whole tick by the page's own scene, not window.game.draw(). No enemy has come at that tick. "
         f"Chrome {facts['browser']}, drawing {facts['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "Each still is the file its FACTS name; the three variants are of one tick, one view and one place of the knight, of one tree and one offer; each was made with the frames.json its folder keeps, and the three are different cuts. "
         "THE STILLS DIFFER: the bare fields of two variants are not equal px for px, nor are their slabs' own px (where the bare field differs from the same field with the slabs left out). "
         "THE SIZE, MEASURED ON THE STILL ITSELF: the smallest paved place wholly in the window is larger in each cut of least 6 than in today's (asserted). ON THE STILL, " + ' '.join(f"{word.split(':')[0]}: " + '; '.join(said(v, w) for w in WINDOWS) + '.' for v, word, _ in VARIANTS)
         + " THE CUTS AND THE LOTS' TEST ON EACH (the test's own words, run by me on the variant in the working tree: STATED, no commit holds them): " + ' '.join(cut_said(v, word.split(':')[0]) for v, word, _ in VARIANTS) + ' ' + cut_said(ONLY_TEST[0], ONLY_TEST[1] + ' (no still)')),
        ('THE MARGINS', "A panel of a whole window is the still scaled down to the percent in its label (not the still's own px). A panel at 100 percent is the iPad's still, its own px, not scaled; its frame is chosen by this script: where the slabs' px of today's cut and of least 6 differ most, the same frame in all three. No tick is drawn on this sheet."),
        ('WHAT IS SEEN', seen),
    ]
    # The frame at 100 percent: where today's slabs and least 6's differ most, on the iPad.
    diff = (rows['l4a8', 'ipad'][3] != rows['l6a8', 'ipad'][3]).astype(np.int64)
    H, W = diff.shape
    tall = round(rows['l4a8', 'phoneUpright'][1]['whole'].height * SHARE['phoneUpright'])
    best = max(((int(diff[y:y + tall, x:x + CUT_W].sum()), x, y) for y in range(0, H - tall + 1, tall // 4) for x in range(0, W - CUT_W + 1, CUT_W // 4)))
    box = (best[1], best[2], best[1] + CUT_W, best[2] + tall)
    numbers['the_frame_at_100_percent_px'] = list(box)
    blocks, seen_panels = [], []
    for v, word, _ in VARIANTS:
        row = []
        for w in WINDOWS:
            p = rows[v, w][1]['whole']
            small = p.resize((round(p.width * SHARE[w]), round(p.height * SHARE[w])), Image.LANCZOS)
            row.append((f"{WINDOWS[w]}, the whole view, the whole window scaled to {SHARE[w] * 100:.0f} percent (not the still's own px)", small, []))
        row.append((f"THE IPAD at 100 percent, the still's own px, a frame of {CUT_W} by {tall} px", rows[v, 'ipad'][1]['whole'].crop(box), []))
        seen_panels.append([np.asarray(p) for _, p, _ in row])
        blocks.append((word, [row]))
    for i in range(len(seen_panels)):
        for j in range(i + 1, len(seen_panels)):
            for a, b in zip(seen_panels[i], seen_panels[j]): assert not np.array_equal(a, b), 'two panels of two variants are equal'
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    width = sum(p.width for _, p, _ in blocks[0][1][0]) + 2 * 14
    for h, _ in blocks: assert probe.textlength(h, font=p25.font(23, True)) <= width, ('a heading is wider than its page', h)
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. A sheet of a cut that is NOT BUILT: nothing of it is in the game."
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if 'lots of at least 6 slabs' in old: os.remove(os.path.join(p35.OUT, old))
    title = f"Dusk Knight - Working - The paving's lots of at least 6 slabs beside today's 4, and two lots alike at 0.7 beside 0.8, with take 8 of the worn earth in take 11 of the grass, LA1.3, the whole view, {main_said}"
    p35.page(title, under, legend, blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'least-sheet.json'), 'w'), indent=1)
    for v, word, _ in VARIANTS: print(word.split(':')[0], '|', ' | '.join(said(v, w) for w in WINDOWS)); print('   ', cut_said(v, ''))
    print(cut_said(ONLY_TEST[0], ONLY_TEST[1]))


if __name__ == '__main__':
    main()
