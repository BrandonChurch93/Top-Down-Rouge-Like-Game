#!/usr/bin/env python3
"""assets-src/floor-la1/proof_tufts.py: THE TUFTS NOT ALL ALIKE, AN OFFER ON ONE SHEET (blind reading 3, reader 8: the
same small flower tuft and one group of pebbles marked as repeats; the lead's ruling of Dec 7, 2026, 1:35 AM MT: "the
cure that costs no byte first (size by the number of the cell, a small lean, the violet named as often as the yellow),
on ONE sheet before it is cut in: the same field before and after, iPad at the closer start and the computer at the
whole view, true size; no new take yet").

  node tests/world/floors/dev/courtyard-still.mjs --windows ipad --view data --tufts --out out/work/floors/tufts-data
  node tests/world/floors/dev/courtyard-still.mjs --windows wide --view one  --tufts --packed --out out/work/floors/tufts-one
  git rev-parse HEAD > out/work/floors/tufts-data/TREE.txt; cp out/work/floors/tufts-data/TREE.txt out/work/floors/tufts-one/
  python3 assets-src/floor-la1/proof_tufts.py out/work/floors/tufts-data out/work/floors/tufts-one "<main, in words>"
  (SHEET_DRY=1: a dry page of an uncommitted tree, under out/work/floors/tufts-sheet/, never mailed)

The stills are the floors' dev page's (tests/world/floors/dev/courtyard.ts): a run of the real rules at the first land's
first Walled Courtyard, ridden by the page's own rider (no committed replay), the packs through the app's door, the
build's own scene and painters; no interface. ONE RIDE for both stills of a row: at the ride's last tick the page draws
the state as the game lays it (TODAY), then the same state with the game's own ground painter's calls read and the same
lay asked with the offer's row of small stones and flowers (THE OFFER: courtyard.ts, groundTufts; src/world/floors/
look.ts, TUFTS_OFFER), each as the whole still and as the bare field (no body but the knight, no solid). No picture is
generated here, no pack is cut and no file the game loads is changed: the game lays its own row. This script changes no
pixel of a still: a panel is a still's own px, one frame for both stills of a window; the JPEG's own loss is the page's.
ONE SHEET OF TWO PAGES, a window a page, the legend laid over the two so that each stays under the limit of its bytes.

IT PROVES BEFORE IT WRITES, for each window, ON THE STILLS (PNG), reading the drawn picture and not the lay:
  - each of the four stills is the picture its FACTS name (sha256), and the four are of one tick and one view;
  - TODAY and THE OFFER differ px for px, as the whole still and as the bare field;
  - ONE STATE: every px in which the two whole stills differ is a px in which the two bare fields differ;
  - THE CHANGE IS THE TUFTS AND NOTHING ELSE: every px in which the two bare fields differ lies within GROW px of the
    box of a tuft, as the game lays it or by the offer;
  - EVERY TUFT IS CHANGED AS DRAWN: for each cell whose tuft lies whole in the window in both lays, the two bare fields
    differ inside that tuft's boxes;
  - A FLOWER IS DRAWN IN THE COLOUR ITS LAY NAMES: in each still, the box of every tuft that lies whole in the window is
    read for violet px (blue over green by VIOLET_B, red over green by VIOLET_R): a violet flower holds at least
    VIOLET_PX of them, a yellow flower and a group of stones fewer;
  - the two panels of every row are not equal px for px.
It writes proof/tufts-sheet.json."""
import hashlib, json, math, os, sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402

VIEWS = (('start', 'ipad'), ('whole', 'wide'))     # the lead's two: the iPad at the closer start, the computer at the whole view
WINDOWS = {'ipad': 'THE IPAD 2048x1536', 'wide': 'THE COMPUTER (THE WIDE WINDOW) 1920x1080'}
MODELS = {'the flowers (decals, take 1)': 'made with no model named, before the ruling that each take names one; the tool wrote gpt-image-2.6-flare (RECIPE.md, the row of original/floor_decals_t1.png)',
          'the small stones (decals, take 2) and the paving (take 6), the worn earth and the pillar': 'gpt_image_2_6_flare', 'the base tile of the grass': 'gpt_image_2_6_sunburst'}
TAKES = 'floor reference 2 made, 1 in use; base 10, 1; decals 6, 3; earth 7, 1; drifts 2, 0; pillar reference 1, 1; pillar sheet 2, 1; none approved'
FAULTS = os.path.join(HERE, 'proof', 'tufts-sheet-faults.txt')
# The script's own frames and bounds, in px: none a number of the game.
BANDS = (1, 0.96, 0.92, 0.88, 0.84, 0.8, 0.75, 0.7)   # the share of a still's rows shown at true size: the first with which the page stays under the limit of its bytes
SHORT = {'ipad': 'the iPad', 'wide': 'the computer'}
GROW = 4                 # a tuft's picture reaches this far past its kept box as drawn (its file's clear rim and the drawing's own softening)
VIOLET_B, VIOLET_R = 30, 10
VIOLET_PX = 40
INKS = {'flowers_yellow': (200, 135, 0), 'flowers_violet': (120, 60, 210), 'stones': (70, 70, 70)}


def read(path):
    return np.asarray(Image.open(os.path.join(ROOT, path)).convert('RGB')).astype(np.int16)


def differs(a, b):
    return np.abs(a - b).max(axis=2) > 0


def short(frame):
    return frame.split('/')[-1]


def kind_of(frame):
    return short(frame).split('_')[0]


def one(facts, window):
    stills = [s for s in facts['stills'] if s['window'] == window]
    named = {s['kind']: s for s in stills}
    four = {'today': named['through the door'], 'today_bare': named['the tufts, an offer: today-bare'], 'offer': named['the tufts, an offer: tufts-whole'], 'offer_bare': named['the tufts, an offer: tufts-bare']}
    f = four['offer_bare']
    for k, s in four.items():
        assert hashlib.sha256(open(os.path.join(ROOT, s['file']), 'rb').read()).hexdigest() == s['sha256'], (window, k, 'the still is not the picture the facts name')
        assert s['tick'] == f['tick'] and s['view'] == f['view'], (window, k, 'the still is of another tick or view')
    assert four['offer']['tufts'] == f['tufts'], (window, 'the two drawings of the offer laid other tufts')
    today, today_bare, offer, offer_bare = (read(four[k]['file']) for k in ('today', 'today_bare', 'offer', 'offer_bare'))
    H, W = today.shape[:2]
    view = f['view']
    px = W / view['w']
    assert abs(H / view['h'] - px) < 1e-6 * px, (window, 'the still has not one px a L both ways')
    whole_d, bare_d = differs(today, offer), differs(today_bare, offer_bare)
    assert int(whole_d.sum()) > 0 and int(bare_d.sum()) > 0, (window, 'today and the offer are equal px for px')
    assert not bool((whole_d & ~bare_d).any()), (window, 'the whole stills differ where the bare fields do not: not one state')
    lays, rows = f['tufts'], f['tufts']['rows']
    cell = {r['name']: r['cellL'] for r in rows['offer']}

    def box(t, grow=0):
        c, s = abs(math.cos(t['rot'])), abs(math.sin(t['rot']))
        w = (abs(t['sx']) * c + t['sy'] * s) * px / 2
        h = (abs(t['sx']) * s + t['sy'] * c) * px / 2
        x = W / 2 + (t['x'] - view['x']) * px
        y = H / 2 + (t['y'] - view['y']) * px
        return (math.floor(x - w - grow), math.floor(y - h - grow), math.ceil(x + w + grow), math.ceil(y + h + grow))

    def whole_in(b):
        return b[0] >= 0 and b[1] >= 0 and b[2] <= W and b[3] <= H

    def key(t):
        c = cell[kind_of(t['frame'])]
        return (kind_of(t['frame']), math.floor(t['x'] / c), math.floor(t['y'] / c))

    # the change is the tufts and nothing else
    near = np.zeros_like(bare_d)
    for t in lays['today'] + lays['offer']:
        x0, y0, x1, y1 = box(t, GROW)
        near[max(y0, 0):max(y1, 0), max(x0, 0):max(x1, 0)] = True
    assert not bool((bare_d & ~near).any()), (window, 'the bare fields differ away from every tuft', int((bare_d & ~near).sum()))
    # every tuft is changed as drawn; a flower is drawn in the colour its lay names
    was, now = {key(t): t for t in lays['today']}, {key(t): t for t in lays['offer']}
    assert len(was) == len(lays['today']) and len(now) == len(lays['offer']), (window, 'two tufts of one cell')
    pairs = [(was[k], now[k]) for k in was if k in now and whole_in(box(was[k], GROW)) and whole_in(box(now[k], GROW))]
    assert pairs, (window, 'no tuft lies whole in the window')
    seen = {'today': [], 'offer': []}
    for a, b in pairs:
        ba, bb = box(a, GROW), box(b, GROW)
        x0, y0, x1, y1 = min(ba[0], bb[0]), min(ba[1], bb[1]), max(ba[2], bb[2]), max(ba[3], bb[3])
        changed = int(bare_d[y0:y1, x0:x1].sum())
        assert changed > 0, (window, 'a tuft is drawn the same in both stills', a, b)
        for word, t, im in (('today', a, today_bare), ('offer', b, offer_bare)):
            bx = box(t)
            c = im[bx[1]:bx[3], bx[0]:bx[2]]
            violet = int(((c[..., 2] > c[..., 1] + VIOLET_B) & (c[..., 0] > c[..., 1] + VIOLET_R)).sum())
            name = short(t['frame'])
            assert (violet >= VIOLET_PX) == (name == 'flowers_violet'), (window, word, 'a tuft is not drawn in the colour its lay names', name, violet, bx)
            share = abs(t['sx']) / SIZES[name]['wL']
            assert abs(t['sy'] / SIZES[name]['hL'] - share) < 1e-6, (window, word, 'a tuft has not its picture\'s shape', t)
            seen[word].append({'frame': name, 'box_px': list(bx), 'at_px': [round((bx[0] + bx[2]) / 2), round((bx[1] + bx[3]) / 2)], 'violet_px_as_drawn': violet, 'read_as': 'violet flower' if violet >= VIOLET_PX else ('yellow flower' if kind_of(name) == 'flowers' else 'stones'),
                               'share_of_its_painted_sides_by_the_lay': round(share, 3), 'lean_radians_by_the_lay': round(t['rot'], 3), 'mirrored': t['sx'] < 0, 'px_that_differ_about_it': changed})
    for t in seen['today']: assert t['share_of_its_painted_sides_by_the_lay'] == 1 and t['lean_radians_by_the_lay'] == 0, (window, 'a tuft of the game is not as painted', t)

    def counts(rows_):
        return {k: sum(1 for t in rows_ if t['read_as'] == k) for k in ('yellow flower', 'violet flower', 'stones')}

    def violet_px(rows_):
        v = [t['violet_px_as_drawn'] for t in rows_ if t['read_as'] == 'violet flower']
        return [min(v), max(v)] if v else None

    shares = [t['share_of_its_painted_sides_by_the_lay'] for t in seen['offer']]
    leans = [t['lean_radians_by_the_lay'] for t in seen['offer']]
    got = {'tick': f['tick'], 'clock_s': round(f['clockS'], 2), 'the_view': view, 'the_start_of_the_view': f['zoom'], 'px_a_L': round(px, 2),
           'the_whole_stills_differ_px': int(whole_d.sum()), 'the_bare_fields_differ_px': int(bare_d.sum()), 'px_that_differ_further_than_GROW_from_a_tuft': 0,
           'tufts_the_lay_names_in_the_views_box': {'today': len(lays['today']), 'offer': len(lays['offer']), 'other_pictures_of_the_ground': lays['others']},
           'tufts_whole_in_the_window_in_both_lays': len(pairs), 'of_them_changed_as_drawn': len(pairs),
           'read_on_the_bare_field_today': counts(seen['today']), 'read_on_the_bare_field_by_the_offer': counts(seen['offer']),
           'violet_px_of_a_violet_flower_today': violet_px(seen['today']), 'violet_px_of_a_violet_flower_by_the_offer': violet_px(seen['offer']),
           'the_offers_shares_of_the_painted_sides_by_the_lay': [min(shares), max(shares)], 'the_offers_leans_radians_by_the_lay': [min(leans), max(leans)],
           'rows': rows, 'tufts': seen, 'stills': {k: {'file': s['file'], 'sha256': s['sha256']} for k, s in four.items()}}
    pics = {k: Image.open(os.path.join(ROOT, s['file'])).convert('RGB') for k, s in four.items()}
    return got, pics, bare_d


SIZES = json.load(open(os.path.join(ROOT, 'src/world/floors/frames.json')))['frames']


def line_of(path, text):
    for n, line in enumerate(open(os.path.join(ROOT, path)), 1):
        if text in line: return n
    raise AssertionError((path, text))


def main():
    dir_data, dir_one, main_said = sys.argv[1:4]
    dry = os.environ.get('SHEET_DRY') == '1'
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    fault = ' '.join(open(FAULTS).read().split()) if os.path.exists(FAULTS) else 'DRY: no list yet.'
    dirs = {'start': dir_data, 'whole': dir_one}
    facts = {w: json.load(open(os.path.join(ROOT, d, 'FACTS.json'))) for w, d in dirs.items()}
    trees = {w: open(os.path.join(ROOT, d, 'TREE.txt')).read().strip() for w, d in dirs.items()}
    assert trees['start'] == trees['whole'], 'the two rides are not of one tree'
    tree, f0 = trees['start'], facts['start']
    if not dry:
        assert tree == here, ('the stills are of another tree than this script runs on', tree, here)
        assert p25.git('status', '--porcelain', '--', 'src', 'tests', 'assets-src').stdout.strip() == '', 'the tree is not as committed'
    said_view = {'start': f"THE CLOSER START (the data's start of the view, {start})", 'whole': 'THE WHOLE VIEW (1)'}
    numbers = {'made': 'python3 assets-src/floor-la1/proof_tufts.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': f0['seed'], 'dry': dry,
               'the_stills_made_by': {w: facts[w]['made'] + (' --view data' if w == 'start' else ' --view one') + ' --tufts' for w in dirs},
               'no_take_no_pack_no_file_the_game_loads': True, 'views': {}, 'pages': [], 'fault': fault}
    rows = {}
    for word, w in VIEWS:
        rows[word, w] = one(facts[word], w)
        r = rows[word, w][0]
        assert (word == 'start') == (abs(r['the_start_of_the_view'] - start) < 1e-9) or start == 1, (word, w, 'the ride was not started at the view its folder names')
        numbers['views'][f'{w} at the {word}'] = r
    offer_rows = rows['start', 'ipad'][0]['rows']
    L = {k: line_of('src/world/floors/look.ts', t) for k, t in (('sizes', "stones: { sizes:"), ('flowers', "flowers: { frames: ['flowers_yellow', 'flowers_violet'], sizes:"), ('offer', 'export const TUFTS_OFFER'), ('game', "name: 'flowers', frames:"))}
    numbers['the_offers_row'] = {'rows': offer_rows, 'look_ts_lines': L}

    def said(word, w):
        r = rows[word, w][0]
        t, o = r['read_on_the_bare_field_today'], r['read_on_the_bare_field_by_the_offer']
        return (f"{WINDOWS[w]}, {said_view[word]}, tick {r['tick']}, {r['px_a_L']} px of the window a L: the two whole stills differ in {r['the_whole_stills_differ_px']:,} px, the two bare fields in {r['the_bare_fields_differ_px']:,}, "
                f"the first all among the second, and none of them further than {GROW} px from a tuft's box. {r['tufts_whole_in_the_window_in_both_lays']} tufts lie whole in the window in both lays and every one is drawn changed. "
                f"READ ON THE BARE FIELD BY COLOUR: TODAY {t['yellow flower']} yellow flowers, {t['violet flower']} violet, {t['stones']} groups of stones; BY THE OFFER {o['yellow flower']} yellow, {o['violet flower']} violet, {o['stones']} groups of stones. "
                f"A violet flower holds {r['violet_px_of_a_violet_flower_today'][0]} to {r['violet_px_of_a_violet_flower_today'][1]} violet px today and {r['violet_px_of_a_violet_flower_by_the_offer'][0]} to {r['violet_px_of_a_violet_flower_by_the_offer'][1]} by the offer "
                f"(a smaller tuft holds fewer). By the lay (the page's word, STATED): the offer's tufts here are {r['the_offers_shares_of_the_painted_sides_by_the_lay'][0]} to {r['the_offers_shares_of_the_painted_sides_by_the_lay'][1]} of their painted sides "
                f"and lean {r['the_offers_leans_radians_by_the_lay'][0]} to {r['the_offers_leans_radians_by_the_lay'][1]} radians.")

    o = {r['name']: r for r in offer_rows['offer']}
    g = {r['name']: r for r in offer_rows['today']}
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE TUFTS NOT ALL ALIKE, AN OFFER: the small flowers and stones of the field as the game lays them today beside the same field with the offer's row, at the Walled Courtyard (LA1.3). "
         "Blind reading 3, reader 8, marked the same small flower tuft as a repeat (the yellow one 6 to 10 times in a picture, the violet 2 to 8 times) and one group of four pebbles four times. The lead's ruling of Dec 7, 2026, 1:35 AM MT: "
         "\"the cure that costs no byte first (size by the number of the cell, a small lean, the violet named as often as the yellow), on ONE sheet before it is cut in: the same field before and after, iPad at the closer start and the computer at the whole view, true size; no new take yet\". "
         "THE QUESTION: do the tufts still read as one picture set down again and again? NOTHING OF THE OFFER IS IN THE GAME: the game lays its own row; the offer's row is laid by the floors' dev page alone, for the one drawing. It costs no byte: the same six pictures, the pack untouched."),
        ('THE OFFER\'S ROW, EACH A PICK OF MINE AND NONE A NUMBER OF THE GAME (src/world/floors/look.ts)', f"SIZE BY THE NUMBER OF THE CELL: each tuft at {o['stones']['sizes'][0]} to {o['stones']['sizes'][1]} of its painted sides, never larger than painted (look.ts l.{L['sizes']}, l.{L['flowers']}). "
         f"A SMALL LEAN: at most {o['stones']['lean']} radians either way, about {round(math.degrees(o['stones']['lean']))} degrees (the same lines). THE VIOLET NAMED AS OFTEN AS THE YELLOW: the flowers' row names {', '.join(o['flowers']['frames'])} (l.{L['flowers']}); "
         f"the game's names {', '.join(g['flowers']['frames'])} (l.{L['game']}). The row as a whole: TUFTS_OFFER, l.{L['offer']}. THE SAME CELLS HOLD A TUFT AS TODAY, each still as painted or mirrored by its cell's number; the size and the lean come from a third number of the cell "
         "(src/world/floors/layout.ts, spotOf), so neither follows the picture, the place or the mirror. tests/world/floors/tufts.test.ts holds the game's lay as it was and the offer to these words."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "THE FLOWERS, THE STONES, THE GRASS, THE PAVING, THE WORN EARTH AND THE PILLAR ARE CUT BY SCRIPT (assets-src/floor-la1/make.py) FROM TAKES, generated; the takes' bytes are untouched. The models: " + '; '.join(f"{k}: {v}" for k, v in MODELS.items())
         + f". Takes made and in use: {TAKES}. For this sheet: 0 takes made, 0 kept. The tufts are 2 pictures of flowers and 4 of stones. BY CODE: where each tuft lies, its size and its lean (src/world/floors/). The knight and the walls are of other parts."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}{', DRY: not as committed' if dry else ', as committed'}. ONE RIDE FOR BOTH STILLS OF A ROW: the dev page's own ride of the real rules by inputs alone, seed {f0['seed']} "
         "(no committed replay; no stored ride was recorded), the iPad started at the data's start of the view and the computer at the whole view; at its last tick the page draws the state as the game lays it (TODAY) and the same state with the offer's row (THE OFFER), then the whole again, which is the first still to the byte. "
         "The page first holds its own lay of the game's row to what the game's painter drew, picture for picture, so its box, its word of quality and its pillars' feet are the game's. "
         f"A dev page on the build's own scene and painters, the packs through the app's door, no interface; each still is drawn at the whole tick by the page's own scene, not window.game.draw(). No enemy has come at that tick. Chrome {f0['browser']}, drawing {f0['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE', "For each window: the four stills are the pictures their FACTS name and are of one tick and one view; TODAY and THE OFFER are not equal px for px, as the whole still and as the bare field (no body but the knight, no solid); "
         "every px in which the whole stills differ is one in which the bare fields differ (one state); every px in which the bare fields differ lies by a tuft (nothing else moved); every tuft is drawn changed; and each flower is drawn in the colour its lay names "
         f"(its box read for violet px: blue over green by {VIOLET_B}, red over green by {VIOLET_R}; a violet flower at least {VIOLET_PX} of them, a yellow one and the stones fewer). The two panels of a row are not equal px for px. "
         + ' '.join(said(word, w) for word, w in VIEWS)),
        ('THE MARGINS', "Each panel is the WHOLE still's own px at 100 percent, not scaled, the still's full width, one frame for both panels of a page; where the page would pass the limit of its bytes with the whole still, the rows in which the two lays differ most (the panel's label says which). "
         "THE TICKS OVER A PANEL stand at the middle of each tuft that lies whole in the window and in the panel's rows, as read on the bare field by colour: AMBER a yellow flower, VIOLET a violet flower, DARK GREY a group of stones. A tuft near the still's rim, cut by it, has no tick."),
    ]
    # THE LEGEND IS LAID OVER THE TWO PAGES, so that each stays under the limit of its bytes with its stills whole where it can:
    # page 1 what a fresh eye would fault, what this is and the margins; page 2 the rest.
    first = [legend[0], legend[1], legend[-1],
             ('THE REST OF THE LEGEND STANDS ON PAGE 2', f"The offer's row and its picks, which piece is a take and which is by script with each take's model, the tree and the ride, and what this script proved and measured on the stills. 0 takes made for this sheet. The stills' tree: {tree} ({main_said}).")]
    second = [('THE FIRST PART OF THE LEGEND STANDS ON PAGE 1', "What a fresh eye would fault (my own list), what this is and its whole question, and the margins: the ticks over a panel are AMBER a yellow flower, VIOLET a violet flower, DARK GREY a group of stones, each tuft that lies whole in the window.")] + legend[2:-1]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. An offer: nothing of it is in the game."
    p35.OUT = os.path.join(ROOT, 'out', 'work', 'floors', 'tufts-sheet') if dry else os.path.join(HERE, 'proof')
    os.makedirs(p35.OUT, exist_ok=True)
    name = f"Dusk Knight - Working - The tufts not all alike, an offer beside today, LA1.3, the iPad at the closer start and the computer at the whole view, {main_said}" + (' DRY' if dry else '')
    for old in os.listdir(p35.OUT):
        if 'The tufts not all alike' in old: os.remove(os.path.join(p35.OUT, old))
    numbers['the_panels_rows'] = {}
    for n, (word, w) in enumerate(VIEWS):
        r, pics, bare_d = rows[word, w]
        W, H = pics['today'].size
        title = f"{name}, page {n + 1} of {len(VIEWS)}, {SHORT[w]}"
        done = False
        for share in BANDS:
            tall = round(H * share)
            per_row = bare_d.sum(axis=1).astype(np.int64)
            sums = np.concatenate(([0], np.cumsum(per_row)))
            y0 = int(np.argmax(sums[tall:] - sums[:-tall])) if tall < H else 0
            cut = (0, y0, W, y0 + tall)
            a, b = pics['today'].crop(cut), pics['offer'].crop(cut)
            assert not np.array_equal(np.asarray(a), np.asarray(b)), (word, w, 'two panels of a row are equal')

            def ticks(lay):
                marks = {}
                for t in r['tufts'][lay]:
                    if y0 <= t['at_px'][1] < y0 + tall: marks.setdefault(INKS[t['frame']] if t['frame'] in INKS else INKS['stones'], []).append(t['at_px'][0])
                return [(cols, ink, False) for ink, cols in marks.items()], sum(len(c) for c in marks.values())

            ta, na = ticks('today')
            tb, nb = ticks('offer')
            t, o_ = r['read_on_the_bare_field_today'], r['read_on_the_bare_field_by_the_offer']
            rows_said = 'the whole still' if tall == H else f'rows {y0} to {y0 + tall} of {H}, those in which the two lays differ most'
            blocks = [(f"{WINDOWS[w]}, {said_view[word]}: at 100 percent, {r['px_a_L']} px a L",
                       [[(f"TODAY, as the game lays it: every tuft as painted and upright; in the whole window {t['yellow flower']} yellow flowers, {t['violet flower']} violet, {t['stones']} groups of stones read whole; {na} ticked in this panel ({rows_said})", a, ta)],
                        [(f"THE OFFER, not in the game: each tuft at a size of its own, never larger than painted, and leaning a little; in the whole window {o_['yellow flower']} yellow flowers, {o_['violet flower']} violet, {o_['stones']} groups of stones read whole; {nb} ticked in this panel ({rows_said})", b, tb)]])]
            try:
                p35.page(title, under, first if n == 0 else second, blocks, title, numbers)
                numbers['the_panels_rows'][w] = list(cut)
                done = True
                break
            except AssertionError as e:
                if not (e.args and isinstance(e.args[0], tuple) and len(e.args[0]) == 3 and e.args[0][2] == p25.LIMIT_B): raise
                os.remove(os.path.join(p35.OUT, e.args[0][0]))
                print('too heavy with', share, 'of the rows:', e.args[0][1])
        assert done, (w, 'no page stays under the limit')
    json.dump(numbers, open(os.path.join(p35.OUT, 'tufts-sheet.json'), 'w'), indent=1)
    for word, w in VIEWS: print(said(word, w))


if __name__ == '__main__':
    main()
