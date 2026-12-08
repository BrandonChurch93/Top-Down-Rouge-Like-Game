"""THE PILLARS' REPEAT, A SHEET (row O427 of work/OWED.md: "the same yellow flower and violet spray stand at all three
frames, so eight pillars will show the repeat"). The Courtyard's pillars as the game draws them TODAY beside AN OFFER
BY SCRIPT, no take (offer_pillars.py: a keeps both blooms, b the violet alone, c the yellow alone). NOTHING IS CUT IN.
  python3 assets-src/floor-la1/proof_pillars.py <today> <offer> ... (four pairs of folders) "<which main>"
The four pairs, in this order: the iPad at the closer start by the pillar of picture b; the iPad at the closer start by
the pillar of picture c; the computer at the whole view with the pillars of a and b; the computer by the pillar of c.
Each folder is one run of tests/world/floors/dev/courtyard-still.mjs (its "through the door" still and FACTS.json, and
TREE.txt, the tree it was made on); a pair is the same ride, tick and view, the offer's with --offer.
IT PROVES, on the stills (PNG), READ FROM THE DRAWN PICTURE, before a page is written:
  1 the two stills of a pair differ;
  2 every px in which they differ lies within GROW px of the box of the bloom the offer toned, laid where the game
    lays that picture on a pillar the window holds (the pack's size and anchor, the pillar's place of the rules, the
    view of the facts); so the rest of the picture, the other pillars and the other bloom are the same in both;
  3 at each such bloom that lies whole in the window the stills differ, and the px of the bloom's colour (the offer's
    own rule of a colour) are fewer in the offer's still than in today's; at a pillar of picture a nothing differs.
SHEET_DRY=1: a page under out/ of a tree not as committed, named DRY. It writes proof/pillars-sheet.json."""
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
import proof_tufts as pt  # noqa: E402
import offer_pillars as op  # noqa: E402

KIND = 'through the door'
PART = 'floor-la1'
# PICKS of this script's own (a sheet's measure, no number of the game).
PACKS_APART = 1      # of 255: two stills lie apart where a channel differs by more (as on the sheets before)
GROW = 8             # px: how far from the bloom's box, as the facts' view lays it, a differing px may lie. The still is
                     # drawn half-way between two ticks (the page's own show(0.5)), so the drawn view stands up to a tick's ride behind the facts'.
ZOOM = 2             # the close cuts: each px of the still this many times, not smoothed
RIM = 14             # px of the still kept about a pillar's picture in a close cut
CUT = {'ipad': (640, 500), 'wide': (640, 400)}   # px of the still in a cut at 100 percent about one pillar
BAND = 380           # rows of the still in the band that holds two pillars side by side
INK = {'yellow': (200, 135, 0), 'violet': (120, 60, 210)}
WINDOW = {'ipad': 'THE iPAD 2048x1536', 'wide': 'THE COMPUTER 1920x1080'}
PAIRS = (('ipad', ('b',)), ('ipad', ('c',)), ('wide', ('a', 'b')), ('wide', ('c',)))
FAULTS = os.path.join(HERE, 'proof', 'pillars-faults.txt')
SOLIDS = json.load(open(os.path.join(ROOT, 'src/world/floors/solids.json')))
FRAMES = json.load(open(os.path.join(ROOT, 'src/world/floors/frames.json')))['frames']
ANCHOR = {f['name']: f['anchor'] for f in json.load(open(os.path.join(HERE, 'part.json')))['frames'] if 'anchor' in f}
ROWS = [r['frame'].split('/')[1] for r in SOLIDS['solids'] if r['class'] == 'pillar']   # the painter's rows: rows[item.id % rows.length] (src/world/floors/solids.ts)


def sha(path):
    return hashlib.sha256(open(os.path.join(ROOT, path), 'rb').read()).hexdigest()


def still_of(folder):
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    s = [x for x in facts['stills'] if x['kind'] == KIND]
    assert len(s) == 1, (folder, 'one still through the door')
    assert sha(s[0]['file']) == s[0]['sha256'], (folder, 'the still is not the picture the facts name')
    return facts, s[0]


def colour(rgb, which):
    """The px of a still that are of a bloom's colour, by the offer's own rule of it (offer_pillars.py)."""
    a = rgb.astype(np.float64) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    if which == 'violet': return ((r + b) / 2 - g > op.VIOLET_OVER) & (b > r * op.VIOLET_BLUE)
    return (np.minimum(r, g) - b > op.YELLOW_OVER) & (r > op.YELLOW_RED) & (g > op.YELLOW_GREEN)


def one(today_dir, offer_dir, window, letters):
    ft, t = still_of(today_dir)
    fo, o = still_of(offer_dir)
    for k in ('window', 'width', 'height', 'seed', 'level', 'tick', 'view', 'rider', 'bodies', 'pillars'):
        assert t[k] == o[k], (today_dir, k, 'the two stills are not of one ride, tick and view')
    assert t['window'] == window, (today_dir, t['window'])
    assert ft['offer'] is None and fo['offer'] is not None, 'which is today and which the offer'
    told = fo['offer']['files']
    for name, f in told.items():
        assert sha(os.path.join('assets-src', PART, name)) == f['sha256_of_the_games'], (name, 'the offer was not made from the game\'s file of this tree')
        assert f['sha256'] != f['sha256_of_the_games'], name
    A, B = pt.read(t['file']), pt.read(o['file'])
    assert A.shape == B.shape == (t['height'], t['width'], 3)
    apart = np.abs(A - B).max(axis=2) > PACKS_APART
    assert apart.any(), (today_dir, 'the two stills do not differ')
    W, H, v = t['width'], t['height'], t['view']
    ppl = W / v['w']
    near = np.zeros(apart.shape, bool)
    seen, blooms = [], []
    for p in t['pillars']:
        name = ROWS[p['id'] % len(ROWS)]
        fr, (ax, ay) = FRAMES[name], ANCHOR[name]
        s = fr['wL'] * ppl / (fr['box'][2] - fr['box'][0])
        X, Y = (p['x'] - v['x']) * ppl + W / 2, (p['y'] - v['y']) * ppl + H / 2
        px = lambda x, y: (X + (x - ax) * s, Y + (y - ay) * s)
        x0, y0 = px(fr['box'][0], fr['box'][1]); x1, y1 = px(fr['box'][2], fr['box'][3])
        if x1 <= 0 or y1 <= 0 or x0 >= W or y0 >= H: continue
        whole = x0 >= 0 and y0 >= 0 and x1 <= W and y1 <= H
        letter = name[-1]
        row = {'pillar': p['id'], 'picture': name, 'at_px': [round(X, 1), round(Y, 1)], 'picture_box_px': [round(x0), round(y0), round(x1), round(y1)], 'whole_in_the_window': whole}
        f = told.get(name + '.png')
        if f:
            bx0, by0 = px(f['box'][0], f['box'][1]); bx1, by1 = px(f['box'][2], f['box'][3])
            g = [max(0, int(np.floor(bx0)) - GROW), max(0, int(np.floor(by0)) - GROW), min(W, int(np.ceil(bx1)) + GROW), min(H, int(np.ceil(by1)) + GROW)]
            row.update({'bloom_toned': f['bloom_toned'], 'bloom_box_px_by_the_facts_view': [round(bx0, 1), round(by0, 1), round(bx1, 1), round(by1, 1)]})
            if g[2] > g[0] and g[3] > g[1]:
                near[g[1]:g[3], g[0]:g[2]] = True
                cut = (slice(g[1], g[3]), slice(g[0], g[2]))
                n = int(apart[cut].sum())
                ca, cb = int(colour(A[cut], f['bloom_toned']).sum()), int(colour(B[cut], f['bloom_toned']).sum())
                in_window = bx0 >= 0 and by0 >= 0 and bx1 <= W and by1 <= H
                if n:
                    ys, xs = np.nonzero(apart[cut])
                    row['px_that_differ_box'] = [int(g[0] + xs.min()), int(g[1] + ys.min()), int(g[0] + xs.max()) + 1, int(g[1] + ys.max()) + 1]
                row.update({'px_that_differ': n, 'px_of_the_blooms_colour_today': ca, 'px_of_the_blooms_colour_in_the_offer': cb, 'bloom_whole_in_the_window': in_window})
                if in_window:
                    assert n > 0, (today_dir, p['id'], 'the offer is not drawn at this pillar')
                    assert cb < ca, (today_dir, p['id'], 'the bloom is still its colour in the offer\'s still', ca, cb)
                    blooms.append(row)
        seen.append(row)
    assert not (apart & ~near).any(), (today_dir, 'the stills differ away from a toned bloom', int((apart & ~near).sum()))
    assert blooms, (today_dir, 'no toned bloom lies whole in the window')
    shown = [r for r in seen if r['whole_in_the_window']]
    assert sorted(r['picture'][-1] for r in shown) == sorted(letters), (today_dir, 'the pillars whole in the window', [r['picture'] for r in shown])
    got = {'window': window, 'today': t['file'], 'the_offer': o['file'], 'sha256_today': t['sha256'], 'sha256_of_the_offer': o['sha256'], 'made_today': ft['made'], 'made_the_offer': fo['made'],
           'seed': t['seed'], 'level': t['level'], 'tick': t['tick'], 'bodies': t['bodies'], 'rider': t['rider'], 'view': v, 'px_a_L': round(ppl, 3),
           'px_in_which_the_stills_differ': int(apart.sum()), 'px_in_which_they_differ_away_from_a_toned_bloom': 0, 'pillars_in_the_window': seen}
    return got, Image.open(os.path.join(ROOT, t['file'])).convert('RGB'), Image.open(os.path.join(ROOT, o['file'])).convert('RGB'), shown


def cut_about(W, H, cx, cy, w, h):
    x0 = int(min(max(0, round(cx - w / 2)), W - w)); y0 = int(min(max(0, round(cy - h / 2)), H - h))
    return (x0, y0, x0 + w, y0 + h)


def marks(rows, box, zoom=1):
    """The ticks over a panel: the middle of each bloom the offer toned, in the ink of its colour."""
    out = {}
    for r in rows:
        if 'bloom_toned' not in r: continue
        b = r.get('px_that_differ_box') or r['bloom_box_px_by_the_facts_view']
        mid = (b[0] + b[2]) / 2
        if box[0] <= mid < box[2]: out.setdefault(INK[r['bloom_toned']], []).append(round((mid - box[0]) * zoom))
    return [(cols, ink, False) for ink, cols in out.items()]


def main():
    if len(sys.argv) != 10: sys.exit(__doc__)
    dirs = [os.path.relpath(os.path.abspath(a), ROOT) for a in sys.argv[1:9]]
    main_words = sys.argv[9]
    dry = bool(os.environ.get('SHEET_DRY'))
    trees = {open(os.path.join(ROOT, d, 'TREE.txt')).read().strip() for d in dirs}
    assert len(trees) == 1, ('the stills are not of one tree', trees)
    tree = trees.pop()
    head = p25.git('rev-parse', 'HEAD').stdout.strip()
    if not dry:
        assert p25.git('status', '--porcelain').stdout.strip() == '', 'the tree is not as committed'
        apart_files = p25.git('diff', '--name-only', tree, head).stdout.split('\n')
        own = {'assets-src/floor-la1/proof_pillars.py', 'assets-src/floor-la1/proof/pillars-faults.txt', 'assets-src/floor-la1/RECIPE.md', 'work/reports/floors_builder.md', ''}
        assert set(apart_files) <= own, ('the stills are of a tree that differs from this one by more than this script, its faults, the recipe and the report', apart_files)
    rows = [one(dirs[2 * i], dirs[2 * i + 1], w, letters) for i, (w, letters) in enumerate(PAIRS)]
    offer = json.load(open(os.path.join(ROOT, json.load(open(os.path.join(ROOT, dirs[1], 'FACTS.json')))['offer']['folder'], 'offer.json')))
    start = p25.setting('field_zoom_start')
    plan = still_of(dirs[0])[1]['pillars']      # the pillars the plan pins, as the dev page lists them
    count = {n[-1]: sum(1 for p in plan if ROWS[p['id'] % len(ROWS)] == n) for n in ROWS}
    numbers = {'made': 'python3 assets-src/floor-la1/proof_pillars.py ' + ' '.join(dirs + [json.dumps(main_words)]), 'dry': dry, 'the_tree_of_the_stills': tree, 'the_tree_of_this_script': head, 'main': main_words,
               'PACKS_APART_of_255': PACKS_APART, 'GROW_px': GROW, 'the_offer': offer, 'pillars_of_the_plan_by_picture': count, 'pairs': [r[0] for r in rows], 'pages': []}

    faults = open(FAULTS).read().strip().split('\n')
    title = f"Dusk Knight - Working - The pillars' repeat, today beside an offer by script, LA1.3, the iPad at the closer start and the computer at the whole view, {main_words}" + (' DRY' if dry else '')
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. NOTHING IS CUT IN: the offer is in no manifest, no pack of the game and no rule; the game draws the left panels."
    f = offer['files']
    words = {'ipad': f'at the closer start (field_zoom_start {start} of src/data/settings.json, read)', 'wide': 'at the whole view (a view of 1, by name)'}

    def proved(i):
        got, _, _, shown = rows[i]
        said = []
        for r in got['pillars_in_the_window']:
            if r.get('bloom_whole_in_the_window'):
                said.append(f"at pillar {r['pillar']} (picture {r['picture'][-1]}) {r['px_that_differ']:,} px differ, all within {GROW} px of the {r['bloom_toned']} bloom's box as the game lays it, and the px of that bloom's colour there are {r['px_of_the_blooms_colour_today']} today, {r['px_of_the_blooms_colour_in_the_offer']} in the offer")
        a = [r['pillar'] for r in got['pillars_in_the_window'] if r['picture'].endswith('_a')]
        return (f"{WINDOW[got['window']]}, {words[got['window']]}, tick {got['tick']}, {got['px_a_L']} px a L, {got['bodies']} bodies: the two stills lie further than {PACKS_APART} of 255 apart in {got['px_in_which_the_stills_differ']:,} px; "
                + '; '.join(said) + '; no px differs anywhere else' + (f"; pillar {', '.join(map(str, a))} of picture a, in the window, is the same in both" if a else '') + '.')

    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', ' '.join(faults)),
        ('WHAT THIS IS',
         "ROW O427 of work/OWED.md, my own fault of the pillars' sheet: \"the same yellow flower and violet spray stand at all three frames, so eight pillars will show the repeat\". "
         f"The Courtyard pins {sum(count.values())} pillars and draws them from three pictures by the pillar's number ({', '.join(f'{v} of picture {k}' for k, v in count.items())}); each picture carries the same yellow flower at the left foot and the same violet spray at the right. "
         "LEFT PANELS, TODAY: the game's own files. RIGHT PANELS, THE OFFER: picture a keeps both blooms, picture b the violet alone, picture c the yellow alone; the bloom taken out is toned to the leaves of its own picture. "
         "Each pair is the same ride, tick and view. Cuts at 100 percent are the still's own px, not scaled; the close cuts are each px of the still twice, not smoothed."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT',
         "NO TAKE WAS MADE FOR THIS SHEET. THE OFFER IS BY SCRIPT (assets-src/floor-la1/offer_pillars.py): it finds a bloom by its colour alone, no place typed, and gives each of its px the colour of a leaf of the same picture by the order of light; "
         f"no px of alpha moves and every px outside the bloom stays byte for byte (asserted by it): {f['solid_pillar_b.png']['px_toned']} px of picture b (the yellow), {f['solid_pillar_c.png']['px_toned']} px of picture c (the violet). "
         "THE THREE PICTURES OF THE PILLAR are cut by script (make.py through solids.py) from ONE TAKE, generated: original/solid_pillar_sheet_t2.png, model gpt_image_2_6_flare, the tool's bytes untouched; pillar sheet takes 2 made, 1 in use; pillar reference 1 made, 1 in use. "
         "THE GROUND, THE FLOWERS AND STONES OF THE FIELD are cut by script from takes, generated: " + '; '.join(f'{k}: {v}' for k, v in pt.MODELS.items()) + '. Takes made and in use before: ' + pt.TAKES
         + '. BY CODE: which picture a pillar wears, where it stands. The knight, the enemies\' stand-ins and the swing are of other parts.'),
        ('THE TREE AND THE RIDE',
         f"THE STILLS WERE MADE ON THE TREE {tree} ({main_words}, merged under it); this script ran on {head}" + (', NOT AS COMMITTED (a dry page)' if dry else ', as committed') + '; the two differ by this script, its list of faults, the recipe and my report at most (asserted). '
         f"The dev page's own ride of the real rules by inputs alone, seed {rows[0][0]['seed']}, toward the pillar shown (no committed replay; no stored ride was recorded or played); assets-src/ packed by the game's own packer under out/ and entered through the app's door, "
         "the offer's two files laid in place of the game's by links under out/ and packed the same way; the build's own scene and painters, no interface; each still drawn by the page's own scene half-way between two ticks, not window.game.draw()."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE',
         'THE STILLS OF EACH PAIR DIFFER, AND ONLY AT THE BLOOM THE OFFER TONED. ' + ' '.join(proved(i) for i in range(len(rows)))
         + f" The bloom's box is laid by the pack's size and anchor at the pillar's place of the rules in the view the facts name; the {GROW} px are this script's own allowance for the half tick the drawn view stands behind it."),
        ('THE MARGIN', "THE TICKS OVER A PANEL stand at the middle of each bloom the offer toned, over today's panel and the offer's alike: ORANGE the yellow flower (taken from picture b), VIOLET the violet spray (taken from picture c). A pillar with no tick is the same in both."),
    ]
    p35.OUT = os.path.join(ROOT, 'out', 'work', 'floors', 'pillars-sheet') if dry else os.path.join(HERE, 'proof')
    os.makedirs(p35.OUT, exist_ok=True)
    for old in os.listdir(p35.OUT):
        if "The pillars' repeat" in old: os.remove(os.path.join(p35.OUT, old))
    blocks, cuts = [], []
    for i, (got, today, off, shown) in enumerate(rows):
        W, H = today.size
        win = got['window']
        row, close = [], []
        if len(shown) > 1:    # two pillars side by side: the band of the still that holds both, today over the offer
            top = min(r['picture_box_px'][1] for r in shown); bot = max(r['picture_box_px'][3] for r in shown)
            box = cut_about(W, H, W / 2, (top + bot) / 2, W, BAND)
            panel_rows = [[(f"TODAY: pillars {', '.join(str(r['pillar']) + ' (picture ' + r['picture'][-1] + ')' for r in shown)}; rows {box[1]} to {box[3]} of the still's {H}, at 100 percent", today.crop(box), marks(shown, box))],
                          [(f"THE OFFER: the same rows", off.crop(box), marks(shown, box))]]
        else:
            r = shown[0]
            b = r['picture_box_px']
            box = cut_about(W, H, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, *CUT[win])
            row = [(f"TODAY: pillar {r['pillar']} (picture {r['picture'][-1]}), at 100 percent", today.crop(box), marks(shown, box)),
                   (f"THE OFFER: the {r.get('bloom_toned')} bloom toned to its leaves, at 100 percent", off.crop(box), marks(shown, box))]
            panel_rows = []
        for r in shown:
            b = r['picture_box_px']
            cb = (max(0, b[0] - RIM), max(0, b[1] - RIM), min(W, b[2] + RIM), min(H, b[3] + RIM))
            big = lambda im: im.crop(cb).resize(((cb[2] - cb[0]) * ZOOM, (cb[3] - cb[1]) * ZOOM), Image.NEAREST)
            same = '' if 'bloom_toned' in r else ' (the same: it keeps both)'
            close += [(f"TODAY, picture {r['picture'][-1]}, {ZOOM}00 percent", big(today), marks([r], cb, ZOOM)), (f"THE OFFER, picture {r['picture'][-1]}, {ZOOM}00 percent{same}", big(off), marks([r], cb, ZOOM))]
        panel_rows.append(row + close)
        cuts.append({'window': win, 'cut_px': list(box)})
        blocks.append((f"{WINDOW[win]}, {words[win]}, by the pillar{'s' if len(shown) > 1 else ''} of picture {' and '.join(r['picture'][-1] for r in shown)}: {got['px_a_L']} px a L, tick {got['tick']}", panel_rows))
    p35.page(title, under, legend, blocks, title, numbers)
    numbers['the_panels_cuts'] = cuts
    json.dump(numbers, open(os.path.join(p35.OUT, 'pillars-sheet.json'), 'w'), indent=1)
    for i in range(len(rows)): print(proved(i))


if __name__ == '__main__':
    main()
