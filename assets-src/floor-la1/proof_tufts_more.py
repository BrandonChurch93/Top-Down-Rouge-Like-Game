#!/usr/bin/env python3
"""assets-src/floor-la1/proof_tufts_more.py: MORE PICTURES OF TUFTS, AN OFFER ON ONE SHEET (blind reading 3, reader 8:
the same small flower tuft and one group of pebbles marked as repeats; the lead's ruling of Dec 7, 2026, 2:33 AM MT:
"Q2 YES, two or three more pictures of tufts on ONE sheet first, nothing of them cut in before my look.").

  python3 assets-src/floor-la1/offer_tufts.py out/work/floors/tufts-more
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad --view data --tufts --offer out/work/floors/tufts-more --out out/work/floors/tufts-more-data
  node tests/world/floors/dev/courtyard-still.mjs --windows wide --view one  --tufts --offer out/work/floors/tufts-more --packed --out out/work/floors/tufts-more-one
  git rev-parse HEAD > out/work/floors/tufts-more-data/TREE.txt; cp out/work/floors/tufts-more-data/TREE.txt out/work/floors/tufts-more-one/
  node tests/world/floors/dev/courtyard-still.mjs --windows ipad --view data --tufts --packed --out out/work/floors/tufts-more-game   (the game's pack alone)
  cp out/work/floors/tufts-more-data/TREE.txt out/work/floors/tufts-more-game/
  python3 assets-src/floor-la1/proof_tufts_more.py out/work/floors/tufts-more out/work/floors/tufts-more-data out/work/floors/tufts-more-one out/work/floors/tufts-more-game "<main, in words>"
  (SHEET_DRY=1: a dry page of an uncommitted tree, under out/work/floors/tufts-more-sheet/, never mailed)

THE PICTURES are cut by offer_tufts.py from one take (original/floor_tufts_t2.png) into a folder under out/ alone; the
still's script lays assets-src/ under out/ by links with them in place and packs it with the game's own packer. THE
STILLS are the floors' dev page's (tests/world/floors/dev/courtyard.ts): a run of the real rules at the first land's
first Walled Courtyard, ridden by the page's own rider (no committed replay), that pack through the app's door, the
build's own scene and painters; no interface. ONE RIDE for both stills of a row: at the ride's last tick the page draws
the state as the game lays it (TODAY), then the same state with the game's own ground painter's calls read and the same
lay asked of the game's row with the new pictures at its end (THE OFFER: courtyard.ts, MORE), each as the whole still
and as the bare field. NOTHING OF THE GAME CHANGES: no row of look.ts, no file the game loads, no pack of the game.
This script changes no pixel of a still: a panel is a still's own px; the strip of the pictures themselves is the cut
files' own px on the game's base tile, each px drawn as a square of ZOOM; the JPEG's own loss is the page's.
ONE SHEET OF TWO PAGES, a window a page, the legend laid over the two so that each stays under the limit of its bytes.

IT PROVES BEFORE IT WRITES, for each window, ON THE STILLS (PNG), reading the drawn picture and not the lay:
  - each of the four stills is the picture its FACTS name (sha256), and the four are of one tick and one view;
  - TODAY and THE OFFER differ px for px, as the whole still and as the bare field;
  - ONE STATE: every px in which the two whole stills differ is a px in which the two bare fields differ;
  - THE CHANGE IS THE TUFTS AND NOTHING ELSE: every px in which the bare fields differ lies within GROW px of the box
    of a tuft, as the game lays it or by the offer;
  - EVERY TUFT WHOSE PICTURE CHANGES IS DRAWN CHANGED: for each cell whose tuft lies whole in the window in both lays
    and is another picture by the offer, the two bare fields differ inside its boxes; at least one new picture lies
    whole in the window;
  - A FLOWER IS DRAWN IN THE COLOUR ITS LAY NAMES, today and by the offer: its box read for violet px;
  - the two panels of every row are not equal px for px;
  - TODAY drawn from the offer's pack lies within PACKS_APART of 255 of TODAY drawn from the pack of the game's files.
And of the lay (the page's word, STATED): the same cells hold a tuft in both lays, each with the same mirror, lean
and share of its painted sides, a tuft of the same picture at the same place (one of another picture lies elsewhere
in its cell: the lay keeps a tuft inside its cell by its own sides); a cell of flowers keeps its colour.
It writes proof/tufts-more-sheet.json."""
import hashlib, json, math, os, sys
sys.dont_write_bytecode = True

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof_tufts as pt  # noqa: E402 (sheet A's readers: read, differs, short, kind_of, its windows and its bounds)

MODEL = 'gpt_image_2_6_flare'
TAKES_HERE = ("2 made for this sheet, 1 kept, each with the model gpt_image_2_6_flare and with the kept takes of the flowers and of the stones as its references: TAKE 1 NOT KEPT (its blooms and leaves were painted larger and fewer than the game's, "
              "its leaves a fresher green and its stones paler: it did not match the kept pictures); TAKE 2 KEPT (original/floor_tufts_t2.png), not approved")
FAULTS = os.path.join(HERE, 'proof', 'tufts-more-sheet-faults.txt')
# The script's own frames and bounds, in px: none a number of the game.
ZOOM = 4
STRIP_GAP = 8
INKS = {'flowers_yellow_b': (200, 135, 0), 'flowers_violet_b': (120, 60, 210), 'stones_e': (70, 70, 70)}
INK_WORDS = {'flowers_yellow_b': 'AMBER the new yellow clump', 'flowers_violet_b': 'VIOLET the new violet clump', 'stones_e': 'DARK GREY the new scatter of stones'}
PACKS_APART = 1  # of 255: how far TODAY drawn from the offer's pack may lie from TODAY drawn from the game's (a frame lies elsewhere on its sheet)
BYTES_A_PX = 4  # red, green, blue, alpha: a unit, as the ledger of picture memory counts (src/app/doorways/picture-memory.mjs, CHANNELS)


def one(facts, window, sides):
    stills = [s for s in facts['stills'] if s['window'] == window]
    named = {s['kind']: s for s in stills}
    four = {'today': named['through the door'], 'today_bare': named['the tufts, an offer: today-bare'], 'offer': named['the tufts, an offer: tufts-whole'], 'offer_bare': named['the tufts, an offer: tufts-bare']}
    f = four['offer_bare']
    for k, s in four.items():
        assert hashlib.sha256(open(os.path.join(ROOT, s['file']), 'rb').read()).hexdigest() == s['sha256'], (window, k, 'the still is not the picture the facts name')
        assert s['tick'] == f['tick'] and s['view'] == f['view'], (window, k, 'the still is of another tick or view')
    assert four['offer']['tufts'] == f['tufts'], (window, 'the two drawings of the offer laid other tufts')
    today, today_bare, offer, offer_bare = (pt.read(four[k]['file']) for k in ('today', 'today_bare', 'offer', 'offer_bare'))
    H, W = today.shape[:2]
    view = f['view']
    px = W / view['w']
    assert abs(H / view['h'] - px) < 1e-6 * px, (window, 'the still has not one px a L both ways')
    whole_d, bare_d = pt.differs(today, offer), pt.differs(today_bare, offer_bare)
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
        c = cell[pt.kind_of(t['frame'])]
        return (pt.kind_of(t['frame']), math.floor(t['x'] / c), math.floor(t['y'] / c))

    def colour(name):
        return 'stones' if pt.kind_of(name) == 'stones' else 'violet' if 'violet' in name else 'yellow'

    near = np.zeros_like(bare_d)
    for t in lays['today'] + lays['offer']:
        x0, y0, x1, y1 = box(t, pt.GROW)
        near[max(y0, 0):max(y1, 0), max(x0, 0):max(x1, 0)] = True
    assert not bool((bare_d & ~near).any()), (window, 'the bare fields differ away from every tuft', int((bare_d & ~near).sum()))
    was, now = {key(t): t for t in lays['today']}, {key(t): t for t in lays['offer']}
    assert len(was) == len(lays['today']) and len(now) == len(lays['offer']), (window, 'two tufts of one cell')
    assert set(was) == set(now), (window, 'the offer lays a tuft in another cell than the game')
    seen = {'today': [], 'offer': []}
    other = 0
    for k in was:
        a, b = was[k], now[k]
        na, nb = pt.short(a['frame']), pt.short(b['frame'])
        assert a['rot'] == b['rot'] and (a['sx'] < 0) == (b['sx'] < 0), (window, 'a tuft of the offer is not turned as the game turns its cell\'s', a, b)
        assert na != nb or (a['x'] == b['x'] and a['y'] == b['y']), (window, 'a tuft of the same picture is not where the game lays it', a, b)
        share = abs(a['sx']) / sides[na]['wL']
        for t, n in ((a, na), (b, nb)):
            assert abs(abs(t['sx']) / sides[n]['wL'] - share) < 1e-6 and abs(t['sy'] / sides[n]['hL'] - share) < 1e-6, (window, 'a tuft has not its cell\'s share of its picture\'s sides', t)
        assert colour(na) == colour(nb), (window, 'a cell changes its colour by the offer', na, nb)
        ba, bb = box(a, pt.GROW), box(b, pt.GROW)
        if not (whole_in(ba) and whole_in(bb)): continue
        x0, y0, x1, y1 = min(ba[0], bb[0]), min(ba[1], bb[1]), max(ba[2], bb[2]), max(ba[3], bb[3])
        changed = int(bare_d[y0:y1, x0:x1].sum())
        if na != nb:
            other += 1
            assert changed > 0, (window, 'a tuft of another picture is drawn the same in both stills', a, b)
        for word, t, im, name in (('today', a, today_bare, na), ('offer', b, offer_bare, nb)):
            bx = box(t)
            c = im[bx[1]:bx[3], bx[0]:bx[2]]
            violet = int(((c[..., 2] > c[..., 1] + pt.VIOLET_B) & (c[..., 0] > c[..., 1] + pt.VIOLET_R)).sum())
            assert (violet >= pt.VIOLET_PX) == (colour(name) == 'violet'), (window, word, 'a tuft is not drawn in the colour its lay names', name, violet, bx)
            seen[word].append({'frame': name, 'the_same_cells_frame_in_the_other_lay': nb if word == 'today' else na, 'box_px': list(bx), 'at_px': [round((bx[0] + bx[2]) / 2), round((bx[1] + bx[3]) / 2)], 'violet_px_as_drawn': violet,
                               'share_of_its_painted_sides_by_the_lay': round(share, 3), 'lean_radians_by_the_lay': round(t['rot'], 3), 'mirrored': t['sx'] < 0, 'px_that_differ_about_it': changed})
    new = [t for t in seen['offer'] if t['frame'] in INKS]
    assert new, (window, 'no new picture lies whole in the window')

    def counts(rows_):
        out = {}
        for t in rows_: out[t['frame']] = out.get(t['frame'], 0) + 1
        return dict(sorted(out.items()))

    got = {'tick': f['tick'], 'clock_s': round(f['clockS'], 2), 'the_view': view, 'the_start_of_the_view': f['zoom'], 'px_a_L': round(px, 2),
           'the_whole_stills_differ_px': int(whole_d.sum()), 'the_bare_fields_differ_px': int(bare_d.sum()), 'px_that_differ_further_than_GROW_from_a_tuft': 0,
           'tufts_the_lay_names_in_the_views_box': {'today': len(lays['today']), 'offer': len(lays['offer']), 'other_pictures_of_the_ground': lays['others']},
           'tufts_whole_in_the_window_in_both_lays': len(seen['today']), 'of_them_another_picture_by_the_offer_and_drawn_changed': other,
           'pictures_whole_in_the_window_today': counts(seen['today']), 'pictures_whole_in_the_window_by_the_offer': counts(seen['offer']),
           'rows': rows, 'tufts': seen, 'stills': {k: {'file': s['file'], 'sha256': s['sha256']} for k, s in four.items()}}
    pics = {k: Image.open(os.path.join(ROOT, s['file'])).convert('RGB') for k, s in four.items()}
    return got, pics, bare_d


def strip(folder, offer):
    """The pictures themselves: the game's six tufts (top row) and the take's six as cut (bottom row), each file's own
    px laid on the game's base tile and every px drawn as a square of ZOOM. It gives the picture and the two rows' names."""
    top = ['flowers_yellow', 'flowers_violet', 'stones_a', 'stones_b', 'stones_c', 'stones_d']
    a = [Image.open(os.path.join(HERE, n + '.png')).convert('RGBA') for n in top]
    b = [Image.open(os.path.join(folder, s['file'])).convert('RGBA') for s in offer['six']]
    for im, s in zip(b, offer['six']): assert hashlib.sha256(open(os.path.join(folder, s['file']), 'rb').read()).hexdigest() == s['sha256'], (s['file'], 'the cut file is not the one offer.json names')
    wide = max(sum(i.width for i in r) + STRIP_GAP * (len(r) + 1) for r in (a, b))
    tall = [max(i.height for i in r) for r in (a, b)]
    base = Image.open(os.path.join(HERE, 'base.png')).convert('RGB')
    assert base.width >= wide and base.height >= sum(tall) + 3 * STRIP_GAP
    bed = base.crop((0, 0, wide, sum(tall) + 3 * STRIP_GAP))
    y = STRIP_GAP
    for r, t in zip((a, b), tall):
        x = STRIP_GAP
        for im in r:
            bed.paste(im, (x, y + (t - im.height) // 2), im)
            x += im.width + STRIP_GAP
        y += t + STRIP_GAP
    return bed.resize((bed.width * ZOOM, bed.height * ZOOM), Image.NEAREST), top


def pack_sum(pack):
    """Land 1's pack as the game's packer wrote it under out/: its frames, its sheets and the packer's own word of the
    bytes of picture memory once loaded, held against this script's sum (each sheet's px by BYTES_A_PX)."""
    folder = os.path.join(ROOT, pack, 'la1')
    word = json.load(open(os.path.join(folder, 'pack.json')))
    sheets = sorted(n for n in os.listdir(folder) if n.endswith('.png') or n.endswith('.webp'))
    px = 0
    for n in sheets:
        im = Image.open(os.path.join(folder, n))
        px += im.width * im.height
    assert len(sheets) == len(word['sheets']) and px * BYTES_A_PX == word['memoryBytes'], (pack, 'the packer\'s word of its sheets is not what lies in the folder')
    return {'folder': os.path.relpath(folder, ROOT), 'frames': len(word['frames']), 'sheets': len(sheets), 'bytes_of_picture_memory_once_loaded_by_the_packer': word['memoryBytes']}


def main():
    folder_said, dir_data, dir_one, dir_game, main_said = sys.argv[1:6]
    folder = os.path.join(ROOT, folder_said)
    dry = os.environ.get('SHEET_DRY') == '1'
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    fault = ' '.join(open(FAULTS).read().split()) if os.path.exists(FAULTS) else 'DRY: no list yet.'
    offer = json.load(open(os.path.join(folder, 'offer.json')))
    assert hashlib.sha256(open(os.path.join(ROOT, offer['take']), 'rb').read()).hexdigest() == offer['take_sha256'], 'the take is not the one the offer was cut from'
    more = offer['more']
    assert [m['name'] for m in more] == list(INKS), more
    sides = {**pt.SIZES, **{m['name']: m for m in more}}
    dirs = {'start': dir_data, 'whole': dir_one}
    facts = {w: json.load(open(os.path.join(ROOT, d, 'FACTS.json'))) for w, d in dirs.items()}
    trees = {w: open(os.path.join(ROOT, d, 'TREE.txt')).read().strip() for w, d in dirs.items()}
    assert trees['start'] == trees['whole'] == open(os.path.join(ROOT, dir_game, 'TREE.txt')).read().strip(), 'the rides are not of one tree'
    # TODAY FROM THE OFFER'S PACK AGAINST TODAY FROM THE GAME'S: the iPad's whole still of the same ride, drawn from the pack of the game's files alone.
    def door(f): return [s for s in f['stills'] if s['window'] == 'ipad' and s['kind'] == 'through the door'][0]
    g_facts = json.load(open(os.path.join(ROOT, dir_game, 'FACTS.json')))
    g_still, o_still = door(g_facts), door(facts['start'])
    assert g_still['tick'] == o_still['tick'] and g_still['view'] == o_still['view'], 'the still from the game\'s pack is of another tick or view'
    apart = np.abs(pt.read(g_still['file']) - pt.read(o_still['file'])).max(axis=2)
    assert int(apart.max()) <= PACKS_APART, ('TODAY drawn from the offer\'s pack is not TODAY drawn from the game\'s', int(apart.max()))
    packs_apart = {'px_that_differ': int((apart > 0).sum()), 'by_at_most_of_255': int(apart.max()), 'the_still_from_the_games_pack': {'file': g_still['file'], 'sha256': g_still['sha256']}}
    tree, f0 = trees['start'], facts['start']
    if not dry:
        changed = [n for n in p25.git('diff', '--name-only', tree, here).stdout.split() if n]
        mine = {'assets-src/floor-la1/proof_tufts_more.py', 'assets-src/floor-la1/proof/tufts-more-sheet-faults.txt'}
        assert set(changed) <= mine, ('the stills are of a tree that differs from this one by more than this script and its list of faults', changed)
        assert p25.git('status', '--porcelain', '--', 'src', 'tests', 'assets-src').stdout.strip() == '', 'the tree is not as committed'
    said_view = {'start': f"THE CLOSER START (the data's start of the view, {start})", 'whole': 'THE WHOLE VIEW (1)'}
    packs = {'the_game_s_files': pack_sum('out/work/floors/assets'), 'the_offer_s': pack_sum(folder_said + '-pack')}
    own = sum(s['px'][0] * s['px'][1] for s in offer['six'] if s['name']) * BYTES_A_PX
    numbers = {'made': 'python3 assets-src/floor-la1/proof_tufts_more.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': f0['seed'], 'dry': dry,
               'the_stills_made_by': {w: facts[w]['made'] + (' --view data' if w == 'start' else ' --view one') + ' --tufts --offer ' + folder_said for w in dirs},
               'nothing_of_the_game_changes': True, 'the_offer': offer, 'the_packs_of_land_1_under_out': packs, 'the_three_pictures_own_px_by_4_bytes': own, 'today_from_the_offers_pack_against_today_from_the_games_pack_the_ipad': packs_apart, 'views': {}, 'pages': [], 'fault': fault}
    rows = {}
    for word, w in pt.VIEWS:
        rows[word, w] = one(facts[word], w, sides)
        r = rows[word, w][0]
        assert (word == 'start') == (abs(r['the_start_of_the_view'] - start) < 1e-9) or start == 1, (word, w, 'the ride was not started at the view its folder names')
        numbers['views'][f'{w} at the {word}'] = r
    offer_rows = rows['start', 'ipad'][0]['rows']
    o = {r['name']: r for r in offer_rows['offer']}
    g = {r['name']: r for r in offer_rows['today']}
    for k in ('stones', 'flowers'): assert o[k]['frames'][:len(g[k]['frames'])] == g[k]['frames'] and len(o[k]['frames']) > len(g[k]['frames']), (k, 'the offer\'s row is not the game\'s with pictures more at its end')
    L = {k: pt.line_of('src/world/floors/look.ts', t) for k, t in (('tuft', 'const TUFT = {'), ('stones', "name: 'stones', frames:"), ('flowers', "name: 'flowers', frames:"))}
    numbers['the_offers_row'] = {'rows': offer_rows, 'look_ts_lines': L}

    def said_counts(c):
        return ', '.join(f"{n} of {k}" for k, n in c.items())

    def said(word, w):
        r = rows[word, w][0]
        return (f"{pt.WINDOWS[w]}, {said_view[word]}, tick {r['tick']}, {r['px_a_L']} px of the window a L: the two whole stills differ in {r['the_whole_stills_differ_px']:,} px, the two bare fields in {r['the_bare_fields_differ_px']:,}, "
                f"the first all among the second, and none of them further than {pt.GROW} px from a tuft's box. {r['tufts_whole_in_the_window_in_both_lays']} tufts lie whole in the window in both lays; "
                f"{r['of_them_another_picture_by_the_offer_and_drawn_changed']} of them are another picture by the offer and every one of those is drawn changed. "
                f"WHOLE IN THE WINDOW TODAY: {said_counts(r['pictures_whole_in_the_window_today'])}. BY THE OFFER: {said_counts(r['pictures_whole_in_the_window_by_the_offer'])}.")

    six = offer['six']
    chosen = [s for s in six if s['name']]
    left = [s for s in six if not s['name']]
    pic, top = strip(folder, offer)
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS, AND ITS WHOLE QUESTION', "MORE PICTURES OF TUFTS, AN OFFER: the small flowers and stones of the field as the game lays them today beside the same field with three pictures more, at the Walled Courtyard (LA1.3). "
         "Blind reading 3, reader 8, marked the same small flower tuft and one group of pebbles as repeats. The cure that costs no byte (a size and a lean of its own for each tuft, the violet as often as the yellow) is in the game's lay since the tree 2166322b. "
         "The lead's ruling of Dec 7, 2026, 2:33 AM MT: \"Q2 YES, two or three more pictures of tufts on ONE sheet first, nothing of them cut in before my look.\" "
         "THE QUESTION: are the new pictures of the same hand as the kept ones, and do the tufts read less as one picture set down again and again? NOTHING OF THE OFFER IS IN THE GAME: no row of the game names the new pictures, no file the game loads holds them; "
         "they are cut into a folder under out/ and laid by the floors' dev page alone, for the one drawing."),
        ('THE TAKE AND THE THREE CHOSEN, EACH A PICK OF MINE', f"ONE TAKE, generated: assets-src/floor-la1/original/floor_tufts_t2.png, model {MODEL}, six cut-outs, the tool's bytes untouched. Takes: {TAKES_HERE}. "
         f"CUT BY SCRIPT (assets-src/floor-la1/offer_tufts.py, with the game's own cut of make.py) at the game's px a L ({offer['px_a_L_of_the_game']}), each kind at the scale of the kept take it follows; "
         "by the script's own measure a middle bloom's side here is " + ', '.join(f"{s['a_body_s_side_over_the_kept_take_s']}" for s in six[:4]) + " of the kept clump's of its colour (the four clumps in order) and a middle stone's "
         + ' and '.join(f"{s['a_body_s_side_over_the_kept_take_s']}" for s in six[4:]) + " of the kept stones'. "
         "THE THREE LAID IN THE FIELD: " + '; '.join(f"{s['n']}, {s['what']}, as {s['name']} ({s['px'][0]}x{s['px'][1]} px, {s['wL']} by {s['hL']} L)" for s in chosen)
         + ". NOT LAID, in the strip only: " + '; '.join(f"{s['n']}, {s['what']} ({s['px'][0]}x{s['px'][1]} px)" for s in left)
         + f". WHY THESE: one more of each colour, so that the flowers' row still names the violet as often as the yellow and a cell of flowers keeps its colour; the long line of yellow is the shape an eye knows again soonest. "
         f"THE OFFER'S ROWS are the game's with the pictures at their end: stones {', '.join(o['stones']['frames'])} (the game's: src/world/floors/look.ts l.{L['stones']}); flowers {', '.join(o['flowers']['frames'])} (the game's: l.{L['flowers']}); "
         f"each tuft's size and lean as the game's (TUFT, l.{L['tuft']}). The lay picks a cell's picture by the cell's number over the row's length (src/world/floors/layout.ts, spotOf): with five stones in the row nearly every scatter takes another of the five, in its own cell."),
        ('WHAT IT WOULD COST, NOTHING OF IT SPENT', f"THREE FRAMES MORE FOR LAND 1'S PACK (the part floor-la1: {offer['frames_of_the_part_today']} frames today, {offer['frames_of_the_part_by_the_offer']} by the offer). "
         "THE COUNT OF THE PACK AFTER IT IS NOT YET ASKED of the sheets builder: it is asked before any cut-in, and a hand-in that would pass the room of land 1 is not taken. "
         f"IN PICTURE MEMORY: the three pictures' own px by {BYTES_A_PX} bytes are {own:,} B (this script's sum). LAND 1'S PACK AS THE GAME'S OWN PACKER WROTE IT UNDER out/ FOR THIS SHEET, the packer's own word, held against the sheets in the folder: "
         f"of the game's files {packs['the_game_s_files']['frames']:,} frames on {packs['the_game_s_files']['sheets']} sheets, {packs['the_game_s_files']['bytes_of_picture_memory_once_loaded_by_the_packer']:,} B once loaded; with the three pictures {packs['the_offer_s']['frames']:,} frames on {packs['the_offer_s']['sheets']} sheets, "
         f"{packs['the_offer_s']['bytes_of_picture_memory_once_loaded_by_the_packer']:,} B: {packs['the_offer_s']['bytes_of_picture_memory_once_loaded_by_the_packer'] - packs['the_game_s_files']['bytes_of_picture_memory_once_loaded_by_the_packer']:,} B more (MEASURED on this machine's pack under out/, not on the pack the game ships). "
         "The cost at the heaviest moment by the kit builder's check: NOT MEASURED. No stored ride is touched by the offer and none was played."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "THE FLOWERS, THE STONES, THE GRASS, THE PAVING, THE WORN EARTH AND THE PILLAR ARE CUT BY SCRIPT (assets-src/floor-la1/make.py; the three new pictures by offer_tufts.py) FROM TAKES, generated; the takes' bytes are untouched. The models: "
         + '; '.join(f"{k}: {v}" for k, v in pt.MODELS.items()) + f"; the new tufts (tufts, take 2): {MODEL}. Takes made and in use before this sheet: {pt.TAKES}. BY CODE: where each tuft lies, its size, its lean and its mirror (src/world/floors/). The knight and the walls are of other parts."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}{', DRY: not as committed' if dry else ', as committed; the two differ by this script and its list of faults at most (asserted)'}. "
         f"ONE RIDE FOR BOTH STILLS OF A ROW: the dev page's own ride of the real rules by inputs alone, seed {f0['seed']} (no committed replay; no stored ride was recorded or played), the iPad started at the data's start of the view and the computer at the whole view; "
         "at its last tick the page draws the state as the game lays it (TODAY) and the same state with the offer's rows (THE OFFER), then the whole again, which is the first still to the byte. BOTH stills of a row are drawn from the offer's pack (the game's files and the three pictures, packed by the game's own packer under out/; the two packs were written by the still script's first run, 5:17 to 5:26 AM MT, and kept for these: --packed). "
         f"TODAY from that pack against TODAY from the pack of the game's files alone, the iPad's whole still of the same ride: {packs_apart['px_that_differ']:,} px differ, none by more than {packs_apart['by_at_most_of_255']} of 255 (asserted: at most {PACKS_APART}; a frame lies elsewhere on its sheet). "
         "The page first holds its own lay of the game's row to what the game's painter drew, picture for picture, so its box, its word of quality and its pillars' feet are the game's. THE LAY OF THE OFFER is read from the game's layout in two passes with frames of the game standing in for the new ones (tests/world/floors/dev/courtyard.ts, MORE); "
         "one thing in it is not a cut-in's: a tuft whose middle lies outside the ground's box is taken by the reach of the game's frames, not of the larger new picture. "
         f"A dev page on the build's own scene and painters, no interface; each still is drawn at the whole tick by the page's own scene, not window.game.draw(). No enemy has come at that tick. Chrome {f0['browser']}, drawing {f0['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE', "For each window: the four stills are the pictures their FACTS name and are of one tick and one view; TODAY and THE OFFER are not equal px for px, as the whole still and as the bare field (no body but the knight, no solid); "
         "every px in which the whole stills differ is one in which the bare fields differ (one state); every px in which the bare fields differ lies by a tuft (nothing else moved); every tuft that is another picture by the offer is drawn changed; "
         f"and each flower is drawn in the colour its lay names, today and by the offer (its box read for violet px: blue over green by {pt.VIOLET_B}, red over green by {pt.VIOLET_R}; a violet flower at least {pt.VIOLET_PX} of them, a yellow one and the stones fewer). "
         "The two panels of a row are not equal px for px. OF THE LAY (the page's word, STATED): the same cells hold a tuft in both lays, each with the same mirror, lean and share of its painted sides; a tuft of the same picture lies at the same place, one of another picture elsewhere in its cell (the lay keeps a tuft inside its cell by its own sides); and a cell of flowers keeps its colour. "
         + ' '.join(said(word, w) for word, w in pt.VIEWS)),
        ('THE MARGINS', "Each panel of the field is the WHOLE still's own px at 100 percent, not scaled, the still's full width, one frame for both panels of a page; where the page would pass the limit of its bytes with the whole still, the rows in which the two lays differ most (the panel's label says which). "
         "THE TICKS OVER A PANEL stand at the middle of each cell that holds a NEW picture by the offer and lies whole in the window and in the panel's rows: " + ', '.join(INK_WORDS.values()) + ". Over TODAY's panel the same ticks stand at the same cells, which hold a kept picture there. "
         f"THE STRIP (page 2, over the computer's panels) is no still: the cut files' own px on the game's base tile, each px a square of {ZOOM}."),
    ]
    first = [legend[0], legend[1], legend[2], legend[-1],
             ('THE REST OF THE LEGEND STANDS ON PAGE 2', f"What it would cost, which piece is a take and which is by script with each take's model, the tree and the ride, and what this script proved and measured on the stills. The stills' tree: {tree} ({main_said}).")]
    second = [('THE FIRST PART OF THE LEGEND STANDS ON PAGE 1', f"What a fresh eye would fault (my own list), what this is and its whole question, the take ({MODEL}; 2 made, 1 kept) and the three chosen, and the margins: the strip here is the cut files' own px on the game's base tile; the ticks over a panel are " + ', '.join(INK_WORDS.values()) + ", each cell that holds a new picture by the offer and lies whole in the window.")] + legend[3:-1]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. An offer: nothing of it is in the game."
    p35.OUT = os.path.join(ROOT, 'out', 'work', 'floors', 'tufts-more-sheet') if dry else os.path.join(HERE, 'proof')
    os.makedirs(p35.OUT, exist_ok=True)
    name = f"Dusk Knight - Working - More pictures of tufts, an offer beside today, LA1.3, the iPad at the closer start and the computer at the whole view, {main_said}" + (' DRY' if dry else '')
    for old in os.listdir(p35.OUT):
        if 'More pictures of tufts' in old: os.remove(os.path.join(p35.OUT, old))
    numbers['the_panels_rows'] = {}
    strip_block = (f"THE PICTURES THEMSELVES, as cut, each px a square of {ZOOM}, on the game's base tile",
                   [[(f"TOP ROW, the game's six today, left to right: {', '.join(top)}. BOTTOM ROW, the six of the take in its own order: " + '; '.join(f"{s['n']} {s['what']}" + (f" (LAID IN THE FIELD as {s['name']})" if s['name'] else ' (not laid)') for s in six), pic, [])]])
    for n, (word, w) in enumerate(pt.VIEWS):
        r, pics, bare_d = rows[word, w]
        W, H = pics['today'].size
        title = f"{name}, page {n + 1} of {len(pt.VIEWS)}, {pt.SHORT[w]}"
        done = False
        for share in pt.BANDS:
            tall = round(H * share)
            per_row = bare_d.sum(axis=1).astype(np.int64)
            sums = np.concatenate(([0], np.cumsum(per_row)))
            y0 = int(np.argmax(sums[tall:] - sums[:-tall])) if tall < H else 0
            cut = (0, y0, W, y0 + tall)
            a, b = pics['today'].crop(cut), pics['offer'].crop(cut)
            assert not np.array_equal(np.asarray(a), np.asarray(b)), (word, w, 'two panels of a row are equal')
            marks = {}
            for t in r['tufts']['offer']:
                if t['frame'] in INKS and y0 <= t['at_px'][1] < y0 + tall: marks.setdefault(INKS[t['frame']], []).append(t['at_px'][0])
            tk = [(cols, ink, False) for ink, cols in marks.items()]
            nt = sum(len(c) for c in marks.values())
            rows_said = 'the whole still' if tall == H else f'rows {y0} to {y0 + tall} of {H}, those in which the two lays differ most'
            blocks = ([strip_block] if n == 1 else []) + [(f"{pt.WINDOWS[w]}, {said_view[word]}: at 100 percent, {r['px_a_L']} px a L",
                       [[(f"TODAY, as the game lays it: two pictures of flowers and four of stones; whole in the window: {said_counts(r['pictures_whole_in_the_window_today'])}; {nt} ticks at the cells that hold a new picture by the offer ({rows_said})", a, tk)],
                        [(f"THE OFFER, not in the game: the same cells, three pictures more; whole in the window: {said_counts(r['pictures_whole_in_the_window_by_the_offer'])}; {nt} ticks at the new pictures ({rows_said})", b, tk)]])]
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
    json.dump(numbers, open(os.path.join(p35.OUT, 'tufts-more-sheet.json'), 'w'), indent=1)
    for word, w in pt.VIEWS: print(said(word, w))


if __name__ == '__main__':
    main()
