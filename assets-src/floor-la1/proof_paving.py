"""THE PAVING GROUPS' REPEAT, TWO WAYS TO BREAK IT: the sheet (the lead's order of Dec 6, 2026, 8:30 AM MT: "the paving
groups' repeat (the thing that does read as a repeat): a sheet of two ways to break it at the whole field and at the
closer start, nothing built before my word").
  python3 assets-src/floor-la1/offer_pieces.py out/work/floors/offer-pieces
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright,wide --view data --paving --offer out/work/floors/offer-pieces --out out/work/floors/paving-data
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright,wide --view one --paving --packed --offer out/work/floors/offer-pieces --out out/work/floors/paving-one
  git rev-parse HEAD > out/work/floors/paving-data/TREE.txt; git rev-parse HEAD > out/work/floors/paving-one/TREE.txt
  python3 assets-src/floor-la1/proof_paving.py out/work/floors/paving-data out/work/floors/paving-one out/work/floors/offer-pieces "<the main the tree holds>" <the faults, a file> <what is seen, a file>
NO TAKE IS MADE, NOTHING IS PACKED INTO THE GAME AND NO FILE OF THE GAME IS CHANGED: the two ways are laid by the
Courtyard's dev page alone, for the one drawing (tests/world/floors/dev/courtyard.ts, pngPaving; paving-ways.ts).
WHAT IT PROVES ON THE STILLS (PNG) BEFORE A PAGE IS WRITTEN, for each view and window:
  - every still is the file its FACTS name (sha256), and all are of one tick and one view;
  - TODAY's still is the game's own still through the door to the byte (the page's copy of the game's sum lays what
    the game lays), so the two ways differ from the game by their own sums alone;
  - the three ways are not equal px for px, two by two, as the whole still and as the bare field, and every panel
    of a row differs from the others;
  - THE SLABS' OWN PX are told on the drawn stills: where a way's bare field differs from the same field with the
    way's worn earth and none of its slabs (closed a little). From them, measured on the still itself: the share of the window that is
    paved, the PLACES (slabs nearer each other than JOIN_L are one place), how many of them lie wholly in the window,
    how many OUTLINES those show (two places are of one outline where one laid on the other, or on its mirror
    picture, covers it by SAME of their joined px at the best of a few px of shift), how many have a twin, and the
    largest place;
  - what the sheet claims of the ways is held to those measures: way A's largest place is at least YARD_TIMES
    today's; way B shows more outlines than today among the places wholly in view and a lesser share of them has a
    twin; today shows no more outlines than its frames allow;
  - the pieces lie where the group lies: the bare field with every group laid as ALL of its pieces against today's.
It writes proof/paving-sheet.json."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402

WINDOWS = {'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556', 'wide': 'THE WIDE WINDOW 1920x1080'}
WAYS = {'today': 'TODAY', 'yards': 'WAY A, YARDS', 'pieces': 'WAY B, PIECES'}
MODELS = {'the base tile of the grass': 'gpt_image_2_6_sunburst', 'the paving, the worn earth and the pillar': 'gpt_image_2_6_flare'}
TAKES = 'floor reference 2 made, 1 in use; base 10, 1; decals 6, 3; earth 7, 1; drifts 2, 0; pillar reference 1, 1; pillar sheet 2, 1; none approved'
# The script's own frames and bounds: none a number of the game.
DIAGRAM = 1.4             # the cut's diagram against the files' px
SHARE = {'ipad': 0.277, 'phoneUpright': 0.24, 'wide': 0.296}   # a whole window scaled down, three side by side on a page
CUT = (568, 380)          # the iPad's panel at 100 percent
SLAB_STEP = 12            # a px is a slab's where the bare field and the field without slabs differ by more than this of 255
CLOSE_L = 0.03            # the slabs' px are closed by this much, so a slab as pale as the earth under it keeps its face
JOIN_L = 0.1              # slabs nearer each other than twice this are one place
LEAST_L2 = 0.03           # a place smaller than this (a crumb beside a group) is not counted
SLACK = 4                 # px of shift tried when one place is laid on another
SAME = 0.8                # of one outline: the px both hold over the px either holds
YARD_TIMES = 2            # way A's largest place against today's
GROUPS = 6                # the painted groups of today's paving (held to the offer's own list below)
JOINED_STEP, JOINED_MOST = 16, 0.001   # all of a group's pieces against the group: the share of px that may differ by more than that step
GROUND = (96, 120, 60)    # the plain ground under the cut's diagram
TINTS = [(230, 80, 80), (80, 200, 90), (90, 120, 240), (230, 200, 70)]


def sha(path): return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def stills_of(folder, facts, window):
    out = {}
    for s in facts['stills']:
        if s['window'] != window: continue
        path = os.path.join(ROOT, s['file'])
        assert sha(path) == s['sha256'], (s['file'], 'is not the file its FACTS name')
        word = 'door' if s['kind'] == 'through the door' else f"{s['way']}-{s['file'].rsplit('-', 1)[1][:-4]}" if 'way' in s else None
        if word: out[word] = s
    return out


def read(s): return np.asarray(Image.open(os.path.join(ROOT, s['file'])).convert('RGB'))


def same(a, b):
    for bb in (b, b[:, ::-1]):
        if abs(a.shape[0] - bb.shape[0]) > 2 * SLACK or abs(a.shape[1] - bb.shape[1]) > 2 * SLACK: continue
        h, w = max(a.shape[0], bb.shape[0]) + 2 * SLACK, max(a.shape[1], bb.shape[1]) + 2 * SLACK
        big = np.zeros((h, w), bool)
        big[SLACK:SLACK + a.shape[0], SLACK:SLACK + a.shape[1]] = a
        for dy in range(2 * SLACK + 1):
            for dx in range(2 * SLACK + 1):
                lay = np.zeros((h, w), bool)
                lay[dy:dy + bb.shape[0], dx:dx + bb.shape[1]] = bb
                if (big & lay).sum() >= SAME * (big | lay).sum(): return True
    return False


def measure(bare, earth, pxl):
    slab = ndi.binary_closing(np.abs(bare.astype(int) - earth.astype(int)).max(2) > SLAB_STEP, iterations=max(1, round(CLOSE_L * pxl)))
    lab, n = ndi.label(ndi.binary_dilation(slab, iterations=max(1, round(JOIN_L * pxl))))
    places = []
    for i, sl in enumerate(ndi.find_objects(lab)):
        m = slab[sl] & (lab[sl] == i + 1)
        area = int(m.sum())
        if area < LEAST_L2 * pxl * pxl: continue
        inside = sl[0].start > 0 and sl[1].start > 0 and sl[0].stop < slab.shape[0] and sl[1].stop < slab.shape[1]
        ys, xs = np.nonzero(m)
        places.append({'mask': m[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'area': area, 'inside': inside})
    whole = [p for p in places if p['inside']]
    kinds = []
    for p in whole:
        for k in kinds:
            if same(k[0]['mask'], p['mask']): k.append(p); break
        else: kinds.append([p])
    return {'the_share_of_the_window_that_is_slabs': round(float(slab.mean()), 4), 'places': len(places), 'places_wholly_in_the_window': len(whole),
            'outlines_among_them': len(kinds), 'of_them_with_a_twin': sum(len(k) for k in kinds if len(k) > 1),
            'the_largest_place_L2': round(max((p['area'] for p in places), default=0) / pxl / pxl, 2),
            'the_middle_place_L2': round(float(np.median([p['area'] for p in places])) / pxl / pxl, 2) if places else 0}, slab


def one(folder, facts, window):
    st = stills_of(folder, facts, window)
    need = ['door'] + [f'{w}-{p}' for w in WAYS for p in ('whole', 'bare', 'earth')] + ['joined-bare']
    assert all(k in st for k in need), (window, sorted(st), 'a still is missing')
    assert len({st[k]['tick'] for k in need}) == 1 and len({json.dumps(st[k]['view']) for k in need}) == 1, (window, 'the stills are not of one tick and one view')
    assert st['today-whole']['sha256'] == st['door']['sha256'], (window, "today's still is not the game's own to the byte")
    f = st['today-whole']
    pxl = f['width'] / f['view']['w']
    pics = {k: read(st[k]) for k in need if k != 'door'}
    r = {'window': window, 'tick': f['tick'], 'the_start_of_the_view': f['zoom'], 'px_a_L': round(pxl, 2), 'the_view_L': [round(f['view']['w'], 2), round(f['view']['h'], 2)],
         'todays_still_is_the_games_own_to_the_byte': True, 'ways': {}, 'the_stills_differ_px': {}}
    names = list(WAYS)
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            for part in ('whole', 'bare'):
                n = int((pics[f'{a}-{part}'] != pics[f'{b}-{part}']).any(2).sum())
                assert n > 0, (window, a, b, part, 'two ways are equal px for px')
                r['the_stills_differ_px'][f'{a} against {b}, {part}'] = n
    for w in WAYS:
        m, slab = measure(pics[f'{w}-bare'], pics[f'{w}-earth'], pxl)
        m['pictures_laid_in_the_pavings_place'] = st[f'{w}-whole']['laid']
        r['ways'][w] = m
        pics[f'{w}-slabs'] = slab
    t, a, b = (r['ways'][w] for w in names)
    assert a['the_largest_place_L2'] >= YARD_TIMES * t['the_largest_place_L2'], (window, 'way A gathers no larger place', a, t)
    assert t['outlines_among_them'] <= GROUPS, (window, 'today shows more outlines than it has groups', t)
    assert b['outlines_among_them'] > t['outlines_among_them'], (window, 'way B shows no more outlines', b, t)
    assert b['of_them_with_a_twin'] * t['places_wholly_in_the_window'] < t['of_them_with_a_twin'] * b['places_wholly_in_the_window'], (window, 'way B: no lesser share has a twin', b, t)
    d = np.abs(pics['joined-bare'].astype(int) - pics['today-bare'].astype(int)).max(2)
    r['all_of_a_groups_pieces_against_the_group'] = {'px_that_differ': round(float((d > 0).mean()), 5), f'px_that_differ_by_more_than_{JOINED_STEP}_of_255': round(float((d > JOINED_STEP).mean()), 6), 'the_greatest_step_of_255': int(d.max())}
    assert (d > JOINED_STEP).mean() < JOINED_MOST, (window, 'the pieces do not lie where the group lies', r['all_of_a_groups_pieces_against_the_group'])
    return r, pics


def cut_diagram(offer, o):
    """The six groups and their pieces, from the offer's files (not from a drawn still): each group whole, then the same with its pieces tinted."""
    tiles = []
    for g, rows in o['pieces'].items():
        whole = Image.open(os.path.join(HERE, f'{g}.png')).convert('RGBA')
        a = Image.new('RGBA', whole.size, GROUND + (255,)); a.alpha_composite(whole)
        b = Image.new('RGBA', whole.size, GROUND + (255,))
        for j, row in enumerate(rows):
            p = Image.open(os.path.join(offer, f"{row['frame']}.png")).convert('RGBA')
            b.alpha_composite(p)
            t = Image.new('RGBA', p.size, TINTS[j] + (0,)); t.putalpha(p.split()[3].point(lambda v: 100 if v > 12 else 0)); b.alpha_composite(t)
        both = Image.new('RGB', (whole.width, whole.height * 2 + 4), p25.PAPER)
        both.paste(a.convert('RGB'), (0, 0)); both.paste(b.convert('RGB'), (0, whole.height + 4))
        tiles.append(both)
    gap = 12
    w = sum(t.width for t in tiles) + gap * (len(tiles) - 1)
    sheet = Image.new('RGB', (w, max(t.height for t in tiles)), p25.PAPER)
    x = 0
    for t in tiles: sheet.paste(t, (x, 0)); x += t.width + gap
    return sheet.resize((round(sheet.width * DIAGRAM), round(sheet.height * DIAGRAM)), Image.LANCZOS)


def main():
    dir_data, dir_one, offer, main_said, fault_file, seen_file = sys.argv[1:7]
    fault, seen = open(fault_file).read().strip(), open(seen_file).read().strip()
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    o = json.load(open(os.path.join(ROOT, offer, 'offer.json')))
    views = {}
    for word, d in (('whole', dir_one), ('start', dir_data)):
        facts = json.load(open(os.path.join(ROOT, d, 'FACTS.json')))
        views[word] = {'dir': d, 'facts': facts, 'tree': open(os.path.join(ROOT, d, 'TREE.txt')).read().strip()}
        assert facts['offer']['folder'] == offer and facts['offer']['pieces'] == o['pieces'], (d, 'the stills were not made with this offer')
    assert len(o['groups']) == GROUPS, 'the offer does not hold the six groups'
    assert views['start']['tree'] == views['whole']['tree'], 'the two rides are not of one tree'
    tree, f0 = views['start']['tree'], views['start']['facts']
    mem = lambda p: json.load(open(os.path.join(ROOT, p, 'la1', 'pack.json')))['memoryBytes']
    mem_game, mem_offer = mem('out/work/floors/assets'), mem(f0['offer']['pack'])
    said_view = {'start': f"THE CLOSER START (the data's start of the view, {start})", 'whole': 'THE WHOLE FIELD (the whole view, 1)'}
    numbers = {'made': 'python3 assets-src/floor-la1/proof_paving.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': f0['seed'],
               'the_stills_made_by': {w: v['facts']['made'] for w, v in views.items()}, 'the_cut': {'made_by': o['made_by'], 'pick': o['pick'], 'groups': o['groups'], 'groups_px': o['groups_px'], 'pieces_px': o['pieces_px']},
               'la1_pack_memory_bytes': {'the_games_files': mem_game, 'with_the_pieces_beside_the_groups': mem_offer, 'more': mem_offer - mem_game},
               'no_take_no_pack_no_file_of_the_game': True, 'views': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rows = {}
    for word, v in views.items():
        numbers['views'][word] = {}
        for w in WINDOWS:
            rows[word, w] = one(v['dir'], v['facts'], w)
            r = rows[word, w][0]
            assert (word == 'start') == (abs(r['the_start_of_the_view'] - start) < 1e-9) or start == 1, (word, w, 'the ride was not started at the view its folder names')
            numbers['views'][word][w] = r

    def way_said(m):
        l = m['pictures_laid_in_the_pavings_place']
        return (f"{m['places']} paved places in the window, {m['places_wholly_in_the_window']} of them wholly in it showing {m['outlines_among_them']} outlines, {m['of_them_with_a_twin']} with a twin; "
                f"the largest place {m['the_largest_place_L2']:g} L2, the middle one {m['the_middle_place_L2']:g} L2; slabs on {m['the_share_of_the_window_that_is_slabs'] * 100:.1f} percent of the window; "
                f"{l['pictures']} pictures laid in the paving's place ({l['groups']} whole groups, {l['pieces']} pieces, the rest worn earth)")

    def said(word, w):
        r = rows[word, w][0]
        j = r['all_of_a_groups_pieces_against_the_group']
        return (f"{WINDOWS[w]}, {said_view[word]}, tick {r['tick']}, {r['px_a_L']} px of the window a L: " + ' '.join(f"{WAYS[k]}: {way_said(r['ways'][k])}." for k in WAYS)
                + f" The whole stills differ: today against A in {r['the_stills_differ_px']['today against yards, whole']:,} px, today against B in {r['the_stills_differ_px']['today against pieces, whole']:,}, A against B in {r['the_stills_differ_px']['yards against pieces, whole']:,}."
                + f" Every group laid as ALL of its pieces against today's bare field: {j['px_that_differ'] * 100:.2f} percent of the px differ at all, {j[f'px_that_differ_by_more_than_{JOINED_STEP}_of_255'] * 100:.4f} percent by more than {JOINED_STEP} of 255.")

    cuts = '; '.join(f"{g[-1].upper()}: {v['slabs']} slabs in {v['pieces']} pieces" for g, v in o['groups'].items())
    megabytes = (f"MEGABYTES OF PICTURE MEMORY: WAY A adds no frame: 0. WAY B's {sum(v['pieces'] for v in o['groups'].values())} pieces hold {o['pieces_px']:,} px in their boxes against the six groups' {o['groups_px']:,}; "
                 f"packed BESIDE the groups by the game's own packer for this sheet, land 1's pack is {mem_offer:,} bytes of picture memory against {mem_game:,} of the game's files: {mem_offer - mem_game:,} more (MEASURED on the two pack.json; "
                 "the sheets are whole sheets, so pieces that find room on a sheet add nothing). Laid in the game, the pieces could take the place of the six loud groups (a whole group is then all of its pieces): STATED, not built.")

    def legend(word):
        return [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE PAVING GROUPS' REPEAT, TWO WAYS TO BREAK IT, at the Walled Courtyard (LA1.3), at the whole field and at the closer start, on the iPad, the upright phone and the wide window. "
             "The lead's order of Dec 6, 2026, 8:30 AM MT: \"the paving groups' repeat (the thing that does read as a repeat): a sheet of two ways to break it at the whole field and at the closer start, nothing built before my word\". "
             "Today six painted groups lie loosely over the field, each many times in a window, only mirrored: the eye counts the six outlines. "
             "NO TAKE WAS MADE, NOTHING IS PACKED INTO THE GAME AND NO FILE OF THE GAME IS CHANGED: both ways are laid by the floors' dev page alone (tests/world/floors/dev/courtyard.ts, pngPaving; paving-ways.ts), for the one drawing. THE QUESTION: A, B, both together, or neither."),
            ('THE TWO WAYS', "WAY A, YARDS, BY THE LAY ALONE: the same six groups, none cut, gathered into paved yards of an uneven outline (a yard at most in a square of the field, its reach and its outline from the square's own number), "
             "laid close in bonded rows from the far side to the near one as the Bridge's deck lays them, open meadow between the yards and a few of today's lone groups in it; the paving still keeps off the pillars' feet. "
             f"WAY B, PIECES: today's lay, group for group at today's places, but each group cut BY SCRIPT along its own joints into three or four pieces (assets-src/floor-la1/offer_pieces.py: {cuts}; the line between two pieces runs between two slabs, never through a slab's face) "
             "and laid as SOME of its pieces, which ones by its cell's number; one group in four lies whole as today. The two can be laid together (yards of pieces): not shown. " + megabytes),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "THE GRASS, THE PAVING, THE WORN EARTH AND THE PILLAR ARE CUT BY SCRIPT (assets-src/floor-la1/make.py) FROM TAKES, generated; the takes' bytes are untouched. The models: " + '; '.join(f"{k}: {v}" for k, v in MODELS.items())
             + f". Takes made and in use: {TAKES}. For this sheet: 0 takes made, 0 kept. BY SCRIPT: the cut of the six groups into pieces. BY CODE: where each group and piece lies (the dev page). The knight is of another part."),
            ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}. ONE RIDE FOR ALL THE STILLS OF A WINDOW AND VIEW: the dev page's own ride of the real rules by inputs alone, seed {f0['seed']} "
             "(no committed replay), started once at the whole view and once at the data's start of the view; at its last tick the page draws the state as the game lays it, then the same state with the paving of each way in the paving's place, then the whole again, which is the first still to the byte. "
             f"A dev page on the build's own scene and painters, the packs through the app's door (the offer's pack: the game's files with the pieces beside them), no interface; each still is drawn at the whole tick by the page's own scene, not window.game.draw(). No enemy has come at that tick. Chrome {f0['browser']}, drawing {f0['drawing']}."),
            ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "For each view and window: every still is the file its FACTS name and all are of one tick and one view; TODAY's still is the game's own still through the door TO THE BYTE; the three ways are not equal px for px, two by two, as the whole still and as the bare field. "
             f"THE SLABS' OWN PX ARE TOLD ON THE DRAWN STILLS: where a way's bare field differs by more than {SLAB_STEP} of 255 from the same field with the way's worn earth and none of its slabs (closed by {CLOSE_L:g} L, so a slab as pale as the earth under it keeps its face). A PLACE is the slabs that lie nearer each other than {2 * JOIN_L:g} L (places under {LEAST_L2:g} L2 not counted). "
             f"Two places are of ONE OUTLINE where one laid on the other, or on its mirror picture, covers {SAME:g} of their joined px at the best of {SLACK} px of shift each way. HELD: today shows no more outlines than its {GROUPS} groups; way A's largest place is at least {YARD_TIMES} times today's; way B shows more outlines than today among the places wholly in the window, and a lesser share of them has a twin; "
             f"every group laid as all of its pieces is today's bare field but for under {JOINED_MOST * 100:g} percent of the px by more than {JOINED_STEP} of 255 (the pieces lie where the group lies). "
             + ' '.join(said(word, w) for w in WINDOWS)),
            ('THE MARGINS', "No ticks are drawn on this sheet. A panel of a whole window is the still scaled down to the percent in its label (not the still's own px). A panel at 100 percent is the still's own px, not scaled, cut by one frame for all three ways; the frame is chosen by this script: of the frames on a grid of half a frame's step in which no two ways are equal, the one where the way with the fewest px of slabs in it has the most, so each panel shows its paving. "
             "The diagram of the cut is made from the offer's files, not from a drawn still: each group whole over the same group with its pieces tinted."),
            ('WHAT IS SEEN', seen),
        ]

    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. A sheet of two ways: nothing of it is in the game."
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if "The paving groups' repeat" in old: os.remove(os.path.join(p35.OUT, old))
    for n, word in enumerate(views):
        blocks = []
        for w in WINDOWS:
            r, pics = rows[word, w]
            share = SHARE[w]
            row = []
            for k in WAYS:
                im = Image.fromarray(pics[f'{k}-whole'])
                m = r['ways'][k]
                row.append((f"{WAYS[k]}, the whole window at {round(share * 100, 1):g} percent: {m['places_wholly_in_the_window']} places wholly in view, {m['outlines_among_them']} outlines, {m['of_them_with_a_twin']} with a twin; the largest {m['the_largest_place_L2']:g} L2; slabs on {m['the_share_of_the_window_that_is_slabs'] * 100:.1f} percent",
                            im.resize((round(im.width * share), round(im.height * share)), Image.LANCZOS), []))
            for i in range(3):
                for j in range(i + 1, 3): assert not np.array_equal(np.asarray(row[i][1]), np.asarray(row[j][1])), (word, w, 'two panels of a row are equal')
            rws = [row]
            if w == 'ipad':
                W, H = pics['today-whole'].shape[1], pics['today-whole'].shape[0]
                # The frame is chosen by script: of the frames on a grid of half a frame's step in which no two ways are equal,
                # the one where the way with the fewest px of slabs in the frame has the most (so each panel shows its paving).
                sums = lambda m: m.astype(np.int64).cumsum(0).cumsum(1)
                count = lambda c, x, y: int(c[y + CUT[1] - 1, x + CUT[0] - 1] - (c[y - 1, x + CUT[0] - 1] if y else 0) - (c[y + CUT[1] - 1, x - 1] if x else 0) + (c[y - 1, x - 1] if x and y else 0))
                diff = [sums((pics[f'{x}-whole'] != pics[f'{y}-whole']).any(2)) for x, y in (('today', 'yards'), ('today', 'pieces'), ('yards', 'pieces'))]
                slabs = [sums(pics[f'{k}-slabs']) for k in WAYS]
                least, x0, y0 = max((min(count(c, x, y) for c in slabs), x, y) for y in range(0, H - CUT[1] + 1, CUT[1] // 2) for x in range(0, W - CUT[0] + 1, CUT[0] // 2) if min(count(c, x, y) for c in diff) > 0)
                box = (x0, y0, x0 + CUT[0], y0 + CUT[1])
                r['the_least_px_of_slabs_of_a_way_in_the_panel_cut'] = least
                r['the_panel_cut'] = list(box)
                at = [(f"{WAYS[k]} at 100 percent, the still's own px, the frame from {box[0]}, {box[1]} of the window, {r['px_a_L']} px a L", Image.fromarray(pics[f'{k}-whole']).crop(box), []) for k in WAYS]
                for i in range(3):
                    for j in range(i + 1, 3): assert not np.array_equal(np.asarray(at[i][1]), np.asarray(at[j][1])), (word, 'two panels at 100 percent are equal')
                rws.append(at)
            blocks.append((f"{WINDOWS[w]}, {said_view[word]}, {r['px_a_L']} px a L, the window {r['the_view_L'][0]:g} by {r['the_view_L'][1]:g} L", rws))
        if word == 'start':
            blocks.append((f"WAY B'S CUT, BY SCRIPT: each of the six groups whole, and under it the same group with its pieces tinted (from the offer's files at {DIAGRAM:g} times their px)",
                           [[(f"{cuts}. {o['pieces_px']:,} px in the pieces' boxes against {o['groups_px']:,} in the groups'", cut_diagram(os.path.join(ROOT, offer), o), [])]]))
        title = f"Dusk Knight - Working - The paving groups' repeat, two ways to break it, yards by the lay alone and pieces cut by script, LA1.3, page {n + 1} of {len(views)}, {'the whole field' if word == 'whole' else 'the closer start'}, the bodies as on {main_said}"
        p35.page(title, under, legend(word), blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'paving-sheet.json'), 'w'), indent=1)
    for word in views:
        for w in WINDOWS: print(said(word, w))
    print(megabytes)


if __name__ == '__main__':
    main()
