#!/usr/bin/env python3
"""assets-src/floor-la1/proof_tufts_cut.py: TWO PICTURES OF TUFTS MORE, AS THE GAME DRAWS THEM, HELD AGAINST THE SHEET
THE LEAD LOOKED AT (the lead's ruling of Dec 7, 2026, 5:44 AM MT on the sheet of more pictures of tufts, 707ce358:
"the two violet tufts (4) and the six cobbles (6) are cut in, the yellow crescent stays out").

  node tests/world/floors/dev/courtyard-still.mjs --windows ipad --view data --tufts --out out/work/floors/tufts-cut-data
  node tests/world/floors/dev/courtyard-still.mjs --windows wide --view one --tufts --packed --out out/work/floors/tufts-cut-one
  git rev-parse HEAD > out/work/floors/tufts-cut-data/TREE.txt; cp out/work/floors/tufts-cut-data/TREE.txt out/work/floors/tufts-cut-one/
  python3 assets-src/floor-la1/proof_tufts_cut.py out/work/floors/tufts-cut-data out/work/floors/tufts-more-data out/work/floors/tufts-cut-one out/work/floors/tufts-more-one "<main, in words>"
  (the iPad at the data's start of the view, then the computer at the whole view; the second and the fourth folder
  are the stills of the sheet of more pictures of tufts, kept under out/ from its own tree)
  (SHEET_DRY=1: a dry page of an uncommitted tree, under out/work/floors/tufts-cut-sheet/, never mailed)

THE GAME'S STILL is the floors' dev page's (tests/world/floors/dev/courtyard.ts): a run of the real rules at the first
land's first Walled Courtyard, ridden by the page's own rider (no committed replay), assets-src/ packed by the game's
own packer under out/ and entered through the app's door, the build's own scene and painters; no interface. The game's
lay alone: no offer, no row of the page's own (since the cut-in the page's two lays of --tufts are the game's, twice).
THE SHEET'S STILLS are those of the sheet of more pictures of tufts (proof_tufts_more.py), kept under out/: the same
ride, tick and view on that sheet's tree, as the game then laid the field (THEN) and with the offer's three pictures
(THE OFFER). The game's row today is the offer's but for the yellow crescent, which stays out: a cell the offer gave
the crescent holds the yellow clump it held.
This script changes no pixel of a still: the panel is the game's still's own px; the JPEG's own loss is the page's.

IT PROVES BEFORE IT WRITES, FOR EACH WINDOW, ON THE STILLS (PNG), reading the drawn picture and not the lay:
  - each still is the picture its FACTS name (sha256), and all are of one tick and one view;
  - THE GAME DRAWS THE OFFER THE LEAD LOOKED AT, BUT FOR THE CRESCENT: every px in which the game's still lies
    further than PACKS_APART of 255 from the sheet's OFFER lies within GROW px of the box of a tuft that the offer drew
    as the crescent (as the offer laid it or as the game lays that cell);
  - THE CRESCENT IS OUT AND THE KEPT YELLOW STANDS THERE: about every such cell the game's still lies within
    PACKS_APART of the sheet's THEN (where no other changed tuft reaches), and differs from the sheet's OFFER;
  - THE CUT IS DRAWN: about every cell that holds one of the two new pictures and lies whole in the window the game's
    still differs from the sheet's THEN;
  - A FLOWER IS DRAWN IN THE COLOUR ITS LAY NAMES (its box read for violet px, sheet A's bounds).
And of the lay (the page's word of the game's own lay, STATED): tuft for tuft it is the lay the sheet's page summed
for the offer, to 1e-9 L, but for the crescent's cells, which are as the game then laid them.
(A tuft the game's longer reach names past the window's edge, which the sheet's page did not, is asserted to lie
wholly outside the window.)
"""
import hashlib, json, math, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import proof_tufts as pt  # noqa: E402 (sheet A's readers: read, short, kind_of, its bounds; it finds the sheets' page makers)
p25, p35 = pt.p25, pt.p35
import importlib.util  # noqa: E402
_spec = importlib.util.spec_from_file_location('floor_make', os.path.join(HERE, 'make.py'))   # this part's make.py by its path (walls-la1 has one too)
m = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(m)  # TUFTS_MORE: the two the game cuts

WINDOWS = (('ipad', 'THE IPAD 2048x1536', "THE CLOSER START (the data's start of the view, {zoom})"), ('wide', 'THE COMPUTER (THE WIDE WINDOW) 1920x1080', 'THE WHOLE VIEW ({zoom})'))
OUT_OF_THE_GAME = 'flowers_yellow_b'          # the offer's third picture, ruled out
PACKS_APART = 1                               # of 255, as on the sheet (a frame lies elsewhere on its sheet of another pack)
NEAR_L = 1e-9
INKS = {'flowers_violet_b': (120, 60, 210), 'stones_e': (70, 70, 70)}
INK_WORDS = {'flowers_violet_b': 'VIOLET the new violet clump', 'stones_e': 'DARK GREY the new scatter of stones'}
FAULTS = os.path.join(HERE, 'proof', 'tufts-cut-faults.txt')


def stills_of(folder, kinds, WINDOW):
    facts = json.load(open(os.path.join(folder, 'FACTS.json')))
    named = {s['kind']: s for s in facts['stills'] if s['window'] == WINDOW}
    out = {}
    for k, kind in kinds.items():
        s = named[kind]
        assert hashlib.sha256(open(os.path.join(ROOT, s['file']), 'rb').read()).hexdigest() == s['sha256'], (k, 'the still is not the picture the facts name')
        out[k] = s
    return facts, out


def apart(a, b):
    return np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=-1) > PACKS_APART


def one(WINDOW, game_dir, sheet_dir):
    _, g = stills_of(os.path.join(ROOT, game_dir), {'game': 'through the door', 'game_bare': 'the tufts, an offer: today-bare', 'again': 'the tufts, an offer: tufts-whole'}, WINDOW)
    _, s = stills_of(os.path.join(ROOT, sheet_dir), {'then': 'through the door', 'offer': 'the tufts, an offer: tufts-whole'}, WINDOW)
    f = g['again']
    for k, st in {**g, **s}.items():
        assert st['tick'] == f['tick'] and st['view'] == f['view'], (k, 'the still is of another tick or view')
    game, then, offer = pt.read(g['game']['file']), pt.read(s['then']['file']), pt.read(s['offer']['file'])
    # since the cut-in the page's second lay is the game's own: its still is the game's, to the px
    assert not bool(apart(game, pt.read(g['again']['file'])).any()), 'the page\'s two lays of the game\'s row are not one'
    H, W = game.shape[:2]
    view = f['view']
    px = W / view['w']
    lay_game, lay_then, lay_offer = f['tufts']['today'], s['offer']['tufts']['today'], s['offer']['tufts']['offer']
    assert f['tufts']['today'] == f['tufts']['offer'], 'the page laid an offer beside the game\'s row'
    rows = {r['name']: r for r in f['tufts']['rows']['today']}
    sides = json.load(open(os.path.join(ROOT, 'src/world/floors/frames.json')))['frames']
    for name in m.TUFTS_MORE: assert name in sides and any(name in r['frames'] for r in rows.values()), (name, 'the game\'s row does not name the picture')
    assert not any(OUT_OF_THE_GAME in r['frames'] for r in rows.values()) and OUT_OF_THE_GAME not in sides, 'the crescent is in the game'

    def box(t, grow=0):
        c, sn = abs(math.cos(t['rot'])), abs(math.sin(t['rot']))
        w = (abs(t['sx']) * c + t['sy'] * sn) * px / 2
        h = (abs(t['sx']) * sn + t['sy'] * c) * px / 2
        x = W / 2 + (t['x'] - view['x']) * px
        y = H / 2 + (t['y'] - view['y']) * px
        return (math.floor(x - w - grow), math.floor(y - h - grow), math.ceil(x + w + grow), math.ceil(y + h + grow))

    def whole_in(b): return b[0] >= 0 and b[1] >= 0 and b[2] <= W and b[3] <= H

    def key(t):
        c = rows[pt.kind_of(t['frame'])]['cellL']
        return (pt.kind_of(t['frame']), math.floor(t['x'] / c), math.floor(t['y'] / c))

    def cut(mask, b): return mask[max(b[1], 0):max(b[3], 0), max(b[0], 0):max(b[2], 0)]

    G, T, O = ({key(t): t for t in lay} for lay in (lay_game, lay_then, lay_offer))
    assert len(G) == len(lay_game) and set(O) == set(T) and set(O) <= set(G), 'the game lays a tuft in another cell than the sheet\'s page did'
    # THE REACH: the game's rows now hold the larger new pictures, so its lay reaches further past the view's box than
    # the sheet's page did (courtyard.ts said so of its offer: "ONE THING IS NOT the cut-in's"). A tuft the game names
    # and the sheet's page did not must lie wholly outside the window: it is in no still.
    past = [k for k in G if k not in O]
    for k in past:
        b = box(G[k])
        assert b[2] <= 0 or b[3] <= 0 or b[0] >= W or b[1] >= H, ('a tuft the sheet\'s page did not lay reaches the window', G[k], b)
    G = {k: v for k, v in G.items() if k in O}
    # OF THE LAY (STATED): the game's lay is the offer's as the sheet's page summed it, but for the crescent's cells
    same = lambda a, b: a['frame'] == b['frame'] and all(abs(a[k] - b[k]) < NEAR_L for k in ('x', 'y', 'sx', 'sy', 'rot', 'alpha'))
    crescent = [k for k in O if pt.short(O[k]['frame']) == OUT_OF_THE_GAME]
    for k in G:
        if k in crescent: assert same(G[k], T[k]), ('a cell of the crescent is not as the game then laid it', G[k], T[k])
        else: assert same(G[k], O[k]), ('a tuft of the game is not the offer\'s as the sheet\'s page summed it', G[k], O[k])
    # ON THE STILLS
    d_offer, d_then = apart(game, offer), apart(game, then)
    near_crescent = np.zeros_like(d_offer)
    for k in crescent:
        for t in (O[k], G[k]):
            b = box(t, pt.GROW)
            near_crescent[max(b[1], 0):max(b[3], 0), max(b[0], 0):max(b[2], 0)] = True
    assert not bool((d_offer & ~near_crescent).any()), ('the game\'s still is not the sheet\'s offer away from the crescent\'s cells', int((d_offer & ~near_crescent).sum()))
    changed = np.zeros_like(d_offer)      # where a tuft that is another picture than THEN reaches
    for k in G:
        if G[k]['frame'] != T[k]['frame']:
            for t in (G[k], T[k]):
                b = box(t, pt.GROW)
                changed[max(b[1], 0):max(b[3], 0), max(b[0], 0):max(b[2], 0)] = True
    out_cells = []
    for k in crescent:
        b = [min(v) if i < 2 else max(v) for i, v in enumerate(zip(box(O[k], pt.GROW), box(G[k], pt.GROW)))]
        if not whole_in(b): continue
        assert not bool((cut(d_then, b) & ~cut(changed, b)).any()), ('a cell of the crescent is not drawn as the game then drew it', G[k])
        assert int(cut(d_offer, b).sum()) > 0, ('a cell of the crescent is drawn as the offer drew it', G[k])
        out_cells.append({'at_px': [round((b[0] + b[2]) / 2), round((b[1] + b[3]) / 2)], 'px_apart_from_the_sheets_offer': int(cut(d_offer, b).sum())})
    assert out_cells, 'no cell of the crescent lies whole in the window: the proof of its absence is empty'
    bare = pt.read(g['game_bare']['file'])
    seen, new = [], []
    for k in G:
        t, name = G[k], pt.short(G[k]['frame'])
        b = box(t)
        if not whole_in(box(t, pt.GROW)): continue
        c = bare[b[1]:b[3], b[0]:b[2]]
        violet = int(((c[..., 2] > c[..., 1] + pt.VIOLET_B) & (c[..., 0] > c[..., 1] + pt.VIOLET_R)).sum())
        if pt.kind_of(name) == 'flowers': assert (violet >= pt.VIOLET_PX) == ('violet' in name), ('a flower is not drawn in the colour its lay names', name, violet, b)
        row = {'frame': name, 'box_px': list(b), 'at_px': [round((b[0] + b[2]) / 2), round((b[1] + b[3]) / 2)], 'violet_px_as_drawn': violet, 'the_cells_frame_then': pt.short(T[k]['frame'])}
        seen.append(row)
        if name in m.TUFTS_MORE:
            bb = [min(v) if i < 2 else max(v) for i, v in enumerate(zip(box(t, pt.GROW), box(T[k], pt.GROW)))]
            row['px_apart_from_then_about_it'] = int(cut(d_then, bb).sum())
            assert row['px_apart_from_then_about_it'] > 0, ('a new picture is drawn as the field then was', t)
            new.append(row)
    assert {r['frame'] for r in new} >= {n for n in m.TUFTS_MORE if any(pt.short(G[k]['frame']) == n and whole_in(box(G[k], pt.GROW)) for k in G)}

    def counts(rows_, word='frame'):
        out = {}
        for t in rows_: out[t[word]] = out.get(t[word], 0) + 1
        return dict(sorted(out.items()))

    got = {'window': WINDOW, 'tick': f['tick'], 'the_view': view, 'the_start_of_the_view': f['zoom'], 'px_a_L': round(px, 2),
           'px_in_which_the_game_lies_further_than_PACKS_APART_from_the_sheets_offer': int(d_offer.sum()), 'of_them_away_from_a_cell_of_the_crescent': 0,
           'px_in_which_the_game_lies_further_than_PACKS_APART_from_the_field_as_it_then_was': int(d_then.sum()),
           'tufts_the_lay_names_in_the_views_box': len(lay_game), 'of_them_past_the_window_and_not_named_by_the_sheets_page': len(past), 'cells_the_offer_gave_the_crescent': len(crescent), 'of_them_whole_in_the_window_and_drawn_as_then': len(out_cells),
           'tufts_whole_in_the_window': len(seen), 'pictures_whole_in_the_window': counts(seen), 'new_pictures_whole_in_the_window_each_drawn_changed': counts(new),
           'rows': f['tufts']['rows']['today'], 'the_crescents_cells': out_cells, 'tufts': seen,
           'stills': {k: {'file': st['file'], 'sha256': st['sha256']} for k, st in {**g, **s}.items()}}

    return got, Image.open(os.path.join(ROOT, g['game']['file'])).convert('RGB'), new, len(crescent), len(out_cells), len(past), g['game']['seed']


def main():
    if len(sys.argv) != 6: sys.exit(__doc__)
    dirs = [os.path.relpath(os.path.abspath(a), ROOT) for a in sys.argv[1:5]]
    main_words = sys.argv[5]
    game_dir, sheet_dir = dirs[0], dirs[1]
    dry = bool(os.environ.get('SHEET_DRY'))
    tree = open(os.path.join(ROOT, game_dir, 'TREE.txt')).read().strip()
    sheet_tree = open(os.path.join(ROOT, sheet_dir, 'TREE.txt')).read().strip()
    assert open(os.path.join(ROOT, dirs[2], 'TREE.txt')).read().strip() == tree and open(os.path.join(ROOT, dirs[3], 'TREE.txt')).read().strip() == sheet_tree, 'the two windows\' stills are not of one tree'
    head = os.popen(f'git -C "{ROOT}" rev-parse HEAD').read().strip()
    if not dry:
        assert os.popen(f'git -C "{ROOT}" status --porcelain').read().strip() == '', 'the tree is not as committed'
        apart_files = os.popen(f'GIT_NO_LAZY_FETCH=1 git -C "{ROOT}" diff --name-only {tree} {head}').read().split('\n')
        own = {'assets-src/floor-la1/proof_tufts_cut.py', 'assets-src/floor-la1/proof/tufts-cut-faults.txt', 'assets-src/floor-la1/RECIPE.md', 'work/reports/floors_builder.md', ''}
        assert set(apart_files) <= own, ('the stills are of a tree that differs from this one by more than this script, its faults, the recipe and the report', apart_files)
    rows = [one(w, dirs[2 * i], dirs[2 * i + 1]) for i, (w, _, _) in enumerate(WINDOWS)]
    shown = {r['frame'] for _, _, new, *_ in rows for r in new}
    assert shown == set(m.TUFTS_MORE), ('a new picture lies whole in neither window', shown)
    numbers = {'made': 'python3 assets-src/floor-la1/proof_tufts_cut.py ' + ' '.join(dirs + [json.dumps(main_words)]), 'dry': dry,
               'the_tree_of_the_games_stills': tree, 'the_tree_of_this_script': head, 'the_tree_of_the_sheets_stills': sheet_tree, 'main': main_words,
               'PACKS_APART_of_255': PACKS_APART, 'GROW_px': pt.GROW, 'windows': {r[0]['window']: r[0] for r in rows}, 'pages': []}

    # THE PAGE (the sheets' own page maker: proof35.page; its closing line is the status line)
    faults = open(FAULTS).read().strip().split('\n')
    said = lambda d: ', '.join(f'{v} of {k}' for k, v in d.items())
    title = f"Dusk Knight - Working - Two pictures of tufts more as the game draws them, LA1.3, the iPad at the closer start and the computer at the whole view, {main_words}" + (' DRY' if dry else '')
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. The game's own lay on the tree named below."
    g0 = rows[0][0]

    def proved(i):
        got, _, new, crescent, out_cells, past, _ = rows[i]
        return (f"{WINDOWS[i][1]}, {WINDOWS[i][2].format(zoom=got['the_start_of_the_view'])}, tick {got['tick']}, {got['px_a_L']} px a L: the game's still lies further than {PACKS_APART} of 255 from the sheet's OFFER in "
                f"{got['px_in_which_the_game_lies_further_than_PACKS_APART_from_the_sheets_offer']:,} px, every one within {pt.GROW} px of the box of a tuft the offer drew as the crescent; {crescent} cells of the view's box held the crescent by the offer, "
                f"{out_cells} of them whole in the window, and about each of those the game's still is the field as it then was (the kept yellow clump) and not the offer's. It lies further than {PACKS_APART} of 255 from the field as it then was in "
                f"{got['px_in_which_the_game_lies_further_than_PACKS_APART_from_the_field_as_it_then_was']:,} px, and about each of the {len(new)} new pictures whole in the window it differs ({said(got['new_pictures_whole_in_the_window_each_drawn_changed'])}). "
                f"WHOLE IN THE WINDOW: {said(got['pictures_whole_in_the_window'])}." + (f" {past} more that the game's longer reach names past the window's edge, in no still." if past else ''))

    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', ' '.join(faults)),
        ('WHAT THIS IS',
         'THE CUT-IN of two pictures of tufts more, by the lead\'s ruling of Dec 7, 2026, 5:44 AM MT on the sheet of more pictures of tufts (707ce358): "the two violet tufts (4) and the six cobbles (6) are cut in, the yellow crescent stays out". '
         "TWO STILLS of the game's own lay, each the still's own px at 100 percent, not scaled; no still of another state stands beside them: what they are held against is the sheet the lead looked at, by this script, below. "
         'THE ROWS (src/world/floors/look.ts): ' + '; '.join(f"{r['name']}: {', '.join(r['frames'])}" for r in g0['rows'])
         + ". A PICK OF MINE: the flowers' row is the row of two said twice with the new violet in the second violet place, so a cell of flowers keeps its colour and a yellow cell the picture it held; the small stones' row names the new scatter last."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT',
         "THE TWO NEW PICTURES are cut by script (assets-src/floor-la1/make.py, TUFTS_MORE) from ONE TAKE, generated: original/floor_tufts_t2.png, model gpt_image_2_6_flare, the tool's bytes untouched; takes 2 made, 1 kept (take 1 not kept: its blooms and leaves larger and fewer, a fresher green, paler stones). "
         "The two files are byte for byte those of the sheet's offer. THE OTHER FLOWERS, STONES, GRASS, PAVING, WORN EARTH AND THE PILLAR are cut by script from takes, generated: " + '; '.join(f'{k}: {v}' for k, v in pt.MODELS.items()) + '. Takes made and in use before: ' + pt.TAKES
         + '. BY CODE: where each tuft lies, its size, its lean and its mirror. The knight and the walls are of other parts.'),
        ('THE TREE AND THE RIDE',
         f"THE STILLS WERE MADE ON THE TREE {tree} ({main_words}); this script ran on {head}" + (', NOT AS COMMITTED (a dry page)' if dry else ', as committed') + '; the two differ by this script, its list of faults, the recipe and my report at most (asserted). '
         f"The dev page's own ride of the real rules by inputs alone, seed {rows[0][6]} (no committed replay; no stored ride was recorded or played); assets-src/ packed by the game's own packer under out/ and entered through the app's door; the build's own scene and painters, no interface; each still drawn at the whole tick by the page's own scene, not window.game.draw(). "
         f"THE SHEET'S STILLS they are held against are of the tree {sheet_tree}, the same ride, tick and view. No enemy has come at that tick."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE',
         "THE GAME DRAWS THE OFFER THE LEAD LOOKED AT, BUT FOR THE CRESCENT, AND THE CUT IS DRAWN. " + ' '.join(proved(i) for i in range(len(rows)))
         + " Each flower is drawn in the colour its lay names. OF THE LAY (the page's word, STATED): tuft for tuft the game's lay is the lay the sheet's page summed for the offer, to 1e-9 L, but for the crescent's cells, which are as the game then laid them."),
        ('THE MARGIN', "THE TICKS OVER A PANEL stand at the middle of each cell that holds one of the two new pictures and lies whole in the window and in the panel's rows: " + ', '.join(INK_WORDS.values()) + '.'),
    ]
    p35.OUT = os.path.join(ROOT, 'out', 'work', 'floors', 'tufts-cut-sheet') if dry else os.path.join(HERE, 'proof')
    os.makedirs(p35.OUT, exist_ok=True)
    for old in os.listdir(p35.OUT):
        if 'Two pictures of tufts more' in old: os.remove(os.path.join(p35.OUT, old))
    done = False
    for band in pt.BANDS:
        blocks, cuts = [], {}
        for i, (got, still, new, *_ ) in enumerate(rows):
            W, H = still.size
            tall = round(H * band)
            best, y0 = -1, 0
            for y in range(0, H - tall + 1, 4):      # the rows that hold the most of the new pictures
                n = sum(1 for r in new if r['box_px'][1] >= y and r['box_px'][3] <= y + tall)
                if n > best: best, y0 = n, y
            marks = {}
            for r in new:
                if r['box_px'][1] >= y0 and r['box_px'][3] <= y0 + tall: marks.setdefault(INKS[r['frame']], []).append(r['at_px'][0])
            rows_said = 'the whole still' if tall == H else f"rows {y0} to {y0 + tall} of the still's {H}, those that hold the most of the new pictures"
            cuts[got['window']] = [0, y0, W, y0 + tall]
            blocks.append((f"{WINDOWS[i][1]}, {WINDOWS[i][2].format(zoom=got['the_start_of_the_view'])}: at 100 percent, {got['px_a_L']} px a L",
                           [[(f"THE GAME, the tree {tree[:8]}: whole in the window: {said(got['pictures_whole_in_the_window'])}; {p35.ticks(best)} at the new pictures ({rows_said})", still.crop((0, y0, W, y0 + tall)), [(cols, ink, False) for ink, cols in marks.items()])]]))
        try:
            p35.page(title, under, legend, blocks, title, numbers)
            done = True
            break
        except AssertionError as e:
            if not (e.args and isinstance(e.args[0], tuple) and len(e.args[0]) == 3 and e.args[0][2] == p25.LIMIT_B): raise
            os.remove(os.path.join(p35.OUT, e.args[0][0]))
            print('too heavy with', band, 'of the rows:', e.args[0][1])
    assert done, 'no page stays under the limit'
    numbers['the_panels_rows'] = cuts
    json.dump(numbers, open(os.path.join(p35.OUT, 'tufts-cut-sheet.json'), 'w'), indent=1)
    for i in range(len(rows)): print(proved(i))


if __name__ == '__main__':
    main()
