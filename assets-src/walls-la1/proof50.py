#!/usr/bin/env python3
"""The fiftieth sheet of land 1's walls: THE TWO GATES OF A WALLED COURTYARD AS THEY ARE CUT, ON THE IPAD AND THE
SIDEWAYS PHONE (row O1311 of work/OWED.md: "what it names not shown, the iPad, the sideways phone and the game's own
page with the cut in it"; the lead's word of Dec 9, 2026, 10:00 PM MT: the rows that wait on nothing, in my own order).
The upper and the lower gate were cut as a way through the wall on Dec 4 (WALLS 6) and their threshold worn on Dec 6
(row O1362); they were shown in the wide window and on the upright phone alone. NOTHING OF THE GAME MOVES BY THIS SHEET.

  node tests/world/floors/dev/walls-still.mjs --windows ipad,phoneSideways --gate --own-view --out out/work/floors/gate/cut-upper
  node tests/world/floors/dev/walls-still.mjs --windows ipad,phoneSideways --gate --own-view --lower --packed --out out/work/floors/gate/cut-lower
  python3 assets-src/walls-la1/proof50.py out/work/floors/gate/cut-upper out/work/floors/gate/cut-lower "<the main, in words>" <the faults' file> <the file of what is seen>

The stills are the build's own scene on the walls' dev page (tests/world/floors/dev/walls.ts): a run of the real rules
ridden by the page's own rider, the run's own view, the game's painters, the tree's own sources packed by the game's
packer into a folder of out/ (never public/assets). NOT THE GAME'S OWN PAGE: no interface, no site built. This script
changes no pixel of a still but the close cuts' enlarging (nearest pixel), the whole window's reducing (said on its
label) and the JPEG's own loss (quality 92).

IT PROVES BEFORE IT WRITES, for each window and each gate, ON THE STILLS (PNG):
  - each still is the picture its FACTS name (sha256); the two rides are of one tree, one seed, one level and name no
    offer; each still is drawn at the whole tick (the page's alpha, 1), and the scene lists ONE gate at it;
  - NO STILL IS DRAWN UNDER THE SCENE'S SHAKE (the page reads the scene's own shake of the picture as it was drawn:
    its move and its roll are 0; asserted): a hit rolls the whole picture about its centre, and a wall at true size
    is not read from a rolled picture (the first still of the sideways phone's lower gate was: thrown away);
  - THE GATE IS READ BACK FROM THE DRAWN PICTURE, not from the state: the px of the gate's iron (dark and bluer than
    red, BAR) are counted in the rows of the gate; those between the item's piers are at least TIMES those beside it in
    a band WIDER times as broad (asserted); the iron's rows are grown from the row that holds the most of it (a rail)
    while a row of COLUMN px of iron lies within GAP rows; the first and the last column of iron lie inside the gate's own item as
    the scene lists it (its half breadth; asserted) and the iron stands whole inside the window (asserted: no column
    and no row of it on the window's edge);
  - the still with the pictures is not the still of the stand-ins px for px (asserted): pictures were laid;
  - no two panels of a row are equal px for px (they are of different sizes or cuts; asserted where the sizes agree).
It writes proof/fiftieth-sheet.json."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
from proof import MODEL  # noqa: E402

WINDOWS = {'ipad': 'THE IPAD 2048x1536', 'phoneSideways': 'THE SIDEWAYS PHONE 2556x1179'}
SHORT = {'ipad': 'the iPad', 'phoneSideways': 'the sideways phone'}
GATES = ('upper', 'lower')
WORD = {'upper': 'THE UPPER GATE (the wall of the least y)', 'lower': 'THE LOWER GATE (the wall of the greater y)'}
MARK = 'The two gates of land 1 as they are cut'
WHOLE, STAND_INS = 'in the game', 'stand-ins'
# The script's own frames and bounds, in px, in L of the still or as shares: none a number of the game.
PANEL = (1100, 620)                # the 100 percent panel about the gate
NEAR = (400, 280)                  # the box about the gate's iron shown at 200 percent
ZOOM = 2
THIRD = 3                          # the whole window is shown reduced by this
BAR = {'dark': 110, 'bluer': 10}   # of 255: a px darker than this by its mean, its blue this much over its red and not under its green, is iron
ROWS_L = (1.7, 0.45)               # the rows read for iron: this far over and under the gate's middle, in L of the still
GAP = 3                            # rows: the iron's rows are grown over a gap of no more rows than this
WIDER, TIMES = 2.0, 3.0            # the band beside the piers is this many times as broad as the way between them; the iron between is this many times the iron beside
COLUMN = 8                         # px of iron in a column or a row for it to count as iron


def sha_of(path): return hashlib.sha256(open(os.path.join(ROOT, path), 'rb').read()).hexdigest()


def about(cx, cy, size, W, H):
    """The box of `size` about (cx, cy), moved inside the window."""
    x0 = int(round(min(max(cx - size[0] / 2, 0), W - size[0]))); y0 = int(round(min(max(cy - size[1] / 2, 0), H - size[1])))
    return (x0, y0, x0 + size[0], y0 + size[1])


def one(facts, window, gate):
    named = {s['kind']: s for s in facts['stills'] if s['window'] == window}
    s, plain = named[WHOLE], named[STAND_INS]
    for row in (s, plain): assert sha_of(row['file']) == row['sha256'], (window, gate, 'the still is not the picture the facts name')
    assert s['alpha'] == 1 and s['tick'] == plain['tick'] and s['view'] == plain['view'], (window, gate, 'not the whole tick, or the two stills are of two ticks')
    assert len(s['gates']) == 1, (window, gate, 'the scene lists not one gate', s['gates'])
    pic = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
    a = np.asarray(pic).astype(np.int32)
    b = np.asarray(Image.open(os.path.join(ROOT, plain['file'])).convert('RGB')).astype(np.int32)
    assert a.shape == b.shape and (a != b).any(), (window, gate, 'the still with the pictures is the still of the stand-ins')
    H, W = a.shape[:2]
    v, g = s['view'], s['gates'][0]
    ppl = W / v['w']
    assert abs(ppl - H / v['h']) < 1e-6 * ppl
    gx, gy, half = W / 2 + (g['x'] - v['x']) * ppl, H / 2 + (g['y'] - v['y']) * ppl, g['x2'] * ppl
    iron = (a.mean(axis=2) < BAR['dark']) & (a[..., 2] - a[..., 0] >= BAR['bluer']) & (a[..., 2] >= a[..., 1])
    assert s.get('shake') == {'x': 0, 'y': 0, 'roll': 0, 'amplitudeL': 0} and plain.get('shake') == s['shake'], (window, gate, 'the still is drawn under the scene\'s shake', s.get('shake'))
    y0, y1 = int(max(0, gy - ROWS_L[0] * ppl)), int(min(H, gy + ROWS_L[1] * ppl))
    # THE IRON'S ROWS, found on the picture: grown from the row that holds the most iron within the item (a rail),
    # so that a dark thing over the wall (a pillar's shade) is not read as the gate.
    per_row = iron[:, int(gx - half):int(gx + half) + 1].sum(axis=1)
    rail = y0 + int(np.argmax(per_row[y0:y1]))
    assert per_row[rail] >= COLUMN, (window, gate, 'no iron is drawn within the gate\'s item')

    def grow(step):
        at, gap = rail, 0
        y = rail + step
        while 0 <= y < H and gap <= GAP:
            if per_row[y] >= COLUMN: at, gap = y, 0
            else: gap += 1
            y += step
        return at
    top, foot = grow(-1), grow(1)
    assert top > 0 and foot < H - 1, (window, gate, 'the iron runs to the window\'s upper or lower edge', top, foot)
    # THE WAY BETWEEN THE PIERS: the columns of iron in those rows, within the item.
    cols = iron[top:foot + 1].sum(axis=0)
    mid = int(round(gx))
    seen = np.nonzero(cols[int(gx - half):int(gx + half) + 1] >= COLUMN)[0]
    assert len(seen) > 0, (window, gate, 'no iron is drawn within the gate\'s item')
    left, right = int(gx - half) + int(seen.min()), int(gx - half) + int(seen.max())
    assert left > 0 and right < W - 1, (window, gate, 'the iron runs to the window\'s side')
    assert gx - half <= left < mid < right <= gx + half, (window, gate, 'the iron lies outside the gate\'s own item', left, right, gx, half)
    way = right - left + 1
    between = int(cols[left:right + 1].sum())
    band = int(WIDER * way / 2)
    beside = int(cols[max(0, left - band):left].sum() + cols[right + 1:right + 1 + band].sum())
    assert between >= TIMES * max(beside, 1), (window, gate, 'the iron is not told from the wall beside it', between, beside)
    got = {'tick': s['tick'], 'clock_s': round(s['clockS'], 2), 'level': s['level'], 'seed': s['seed'], 'the_view': v, 'px_a_L': round(ppl, 2),
           'the_gate_as_the_scene_lists_it': g, 'the_gates_middle_on_the_still_px': [round(gx, 1), round(gy, 1)], 'the_items_half_breadth_px': round(half, 1),
           'the_iron_read_from_the_picture': {'first_column': left, 'last_column': right, 'breadth_px': way, 'breadth_L': round(way / ppl, 3), 'first_row': top, 'last_row': foot, 'height_px': foot - top + 1, 'height_L': round((foot - top + 1) / ppl, 3),
                                              'px_of_iron_between_the_piers': between, 'px_of_iron_beside_them_in_a_band_as_broad_as_the_way': beside,
                                              'rows_of_the_window_under_the_irons_foot': H - 1 - foot, 'rows_of_the_window_over_the_irons_top': top},
           'the_scenes_shake_of_the_picture': s['shake'], 'the_knight_L': s['rider'], 'bodies': s['bodies'], 'pictures_laid': s['pictures'], 'stand_ins_laid': s['standIns'],
           'still': {'file': s['file'], 'sha256': s['sha256']}, 'the_still_of_the_stand_ins': {'file': plain['file'], 'sha256': plain['sha256']}}
    return got, pic


def main():
    d_upper, d_lower, main_said, fault_file, seen_file = sys.argv[1:6]
    fault, seen = (' '.join(open(p).read().split()) for p in (fault_file, seen_file))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    facts = {'upper': json.load(open(os.path.join(ROOT, d_upper, 'FACTS.json'))), 'lower': json.load(open(os.path.join(ROOT, d_lower, 'FACTS.json')))}
    trees = {f['tree'] for f in facts.values()}
    assert len(trees) == 1, 'the two rides are not of one tree'
    tree = trees.pop()
    for k, f in facts.items(): assert f.get('offer') is None and not f['field'] and not f['feet'], (k, 'the ride holds an offer or another page\'s word')
    f0 = facts['upper']
    numbers = {'made': 'python3 assets-src/walls-la1/proof50.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start,
               'browser': f0['browser'], 'drawing': f0['drawing'], 'rides': {k: f['made'] for k, f in facts.items()}, 'nothing_of_the_game_moves': True, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rows = {w: {k: one(facts[k], w, k) for k in GATES} for w in WINDOWS}
    for w in WINDOWS: numbers['windows'][w] = {k: rows[w][k][0] for k in GATES}
    seeds = {rows[w][k][0]['seed'] for w in WINDOWS for k in GATES}; levels = {rows[w][k][0]['level'] for w in WINDOWS for k in GATES}
    assert len(seeds) == 1 and len(levels) == 1, 'the stills are of more than one seed or level'
    seed, level = seeds.pop(), levels.pop()

    def said(w):
        out = []
        for k in GATES:
            r = rows[w][k][0]; i = r['the_iron_read_from_the_picture']
            out.append(f"{WORD[k]}, tick {r['tick']}, {r['px_a_L']} px of the window a L: the iron stands in columns {i['first_column']} to {i['last_column']} ({i['breadth_px']} px, {i['breadth_L']} L broad) and rows {i['first_row']} to {i['last_row']} ({i['height_px']} px, {i['height_L']} L high), "
                       f"inside the gate's item (its middle at column {r['the_gates_middle_on_the_still_px'][0]}, half breadth {r['the_items_half_breadth_px']} px); {i['px_of_iron_between_the_piers']:,} px of iron between the piers, {i['px_of_iron_beside_them_in_a_band_as_broad_as_the_way']:,} beside them; "
                       f"{i['rows_of_the_window_over_the_irons_top']} rows of the window over its top, {i['rows_of_the_window_under_the_irons_foot']} under its foot")
        return f"{WINDOWS[w]}: " + '. '.join(out) + '.'

    def legend(w):
        return [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE TWO GATES OF A WALLED COURTYARD OF LAND 1 AS THEY ARE IN THE GAME'S FILES TODAY: each cut as a way through the wall (WALLS 6, Dec 4, 2026) with its threshold worn (row O1362, Dec 6, 2026), "
             "ON THE IPAD AND THE SIDEWAYS PHONE, the two windows in which they were never shown (row O1311 of work/OWED.md; the sheets before this one hold the wide window and the upright phone). "
             "The question: do the gates stand whole and read in these two windows as in the other two. NOTHING OF THE GAME MOVES BY THIS SHEET, and nothing is offered on it. "
             "NOT SHOWN, and still owed by the row: THE GAME'S OWN PAGE with its interface (a site is not built on this machine now: the disk); a device; motion."),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. THE WALL AND ITS GATE are pieces cut by script (assets-src/walls-la1/make.py) from the kept WORKING take original/wall_run_top_t1.png (generated, model {MODEL}, its bytes untouched): "
             "the gate set into the wall as a way through and its threshold toned and bitten by script (make.py, WORN). The walls' takes: 14 made, 14 kept as working pictures, 0 approved; the two of the side gate are in no piece. "
             "THE GROUND is the floors': the grass's tile from the take floor_base_t9 (generated, model gpt_image_2_6_sunburst) and the five pieces of worn earth from the take floor_earth_t7 (generated, model gpt_image_2_6_flare), both with the mild step of sharpening of Dec 9, 2026, by script; "
             "the paving, the stones, the flowers and the pillars cut by script from takes of gpt_image_2_6_flare. "
             "The knight and the enemies are the bodies' builders' pictures, the marks the scene's: none of them is this sheet's matter."),
            ('THE TREE AND THE RIDES', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}" + (", which differs from the stills' by this script, its two lists and its records alone. " if tree != here else ". ")
             + f"TWO RIDES, one a gate: the walls' dev page's own rider of the real rules by inputs alone, {level}, seed {seed} (no committed replay; no stored ride recorded or played), to under the wall's middle; the picture is the run's own view at the tick the ride ended, "
             "at the lower gate after the knight stood a second and a half more (the first still there was drawn under the shake of a hit, the whole picture rolled: thrown away). "
             f"A dev page on the build's own scene and painters, the tree's sources packed by the game's packer into a folder of out/, no interface; each still drawn at the whole tick (the page's alpha, 1). Browser {f0['browser']}, {f0['drawing']}: drawn by software, not by a device's chip."),
            ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE', "For each window and gate: the still is the picture its FACTS name; the scene lists one gate; the still with the pictures is not the still of the stand-ins; NO STILL IS DRAWN UNDER THE SCENE'S SHAKE (its move and its roll 0, read by the page from the scene as the picture was drawn; asserted); "
             f"THE GATE IS READ BACK FROM THE PICTURE: its iron (px darker than {BAR['dark']} of 255, their blue {BAR['bluer']} or more over their red) stands inside the gate's own item, at least {TIMES:g} times as much of it between the piers as beside them, and whole inside the window (all asserted). "
             + said(w)),
            ('THE MARGINS', f"A panel at 100 percent is the still's own px, not scaled: the true size of that window. A panel at {ZOOM * 100} percent is the still's px each laid {ZOOM} by {ZOOM}, not smoothed. THE WHOLE WINDOW is reduced to a third (smoothed): it is NOT true size and shows where the gate stands in the window, no more. "
             "No tick is drawn on this sheet. The page is a JPEG of quality 92: its own loss lies over every panel alike."),
            ('WHAT IS SEEN', seen),
        ]
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if MARK in old: os.remove(os.path.join(p35.OUT, old))
    cuts = {}
    for n, w in enumerate(WINDOWS):
        blocks = []
        cuts[w] = {}
        for k in GATES:
            r, pic = rows[w][k]
            W, H = pic.size
            gx, gy = r['the_gates_middle_on_the_still_px']; i = r['the_iron_read_from_the_picture']
            cut = about(gx, gy, PANEL, W, H)
            near = about((i['first_column'] + i['last_column']) / 2, (i['first_row'] + i['last_row']) / 2 + 0.12 * NEAR[1], NEAR, W, H)
            cuts[w][k] = {'at_100_percent': list(cut), f'at_{ZOOM * 100}_percent': list(near)}
            small = pic.resize((W // THIRD, H // THIRD), Image.LANCZOS)
            row1 = [(f"{WORD[k]}, AT TRUE SIZE (100 percent): columns {cut[0]} to {cut[2]}, rows {cut[1]} to {cut[3]} of the still", pic.crop(cut), []),
                    (f"THE SAME GATE AT {ZOOM * 100} PERCENT (each px of the still {ZOOM} by {ZOOM}): a box of {NEAR[0]} by {NEAR[1]} px about its iron", pic.crop(near).resize((NEAR[0] * ZOOM, NEAR[1] * ZOOM), Image.NEAREST), [])]
            row2 = [(f"THE WHOLE WINDOW, REDUCED TO A THIRD (not true size): the gate's middle stands at column {round(gx)} and row {round(gy)} of {W} by {H}; {i['rows_of_the_window_over_the_irons_top']} rows of the window lie over the iron's top and {i['rows_of_the_window_under_the_irons_foot']} under its foot", small, [])]
            assert row1[0][1].tobytes() != row1[1][1].tobytes()
            blocks.append((f"{WINDOWS[w]}, {WORD[k]}, {level}, tick {r['tick']}, the run's own view ({r['px_a_L']} px a L)", [row1, row2]))
        width = max(2 * 28 + sum(p.width for _, p, _ in row) + 14 * (len(row) - 1) for _, rs in blocks for row in rs)
        for h_, _ in blocks: assert p25.font(23, True).getlength(h_) <= width - 2 * 28, ('a heading is wider than its page', h_)
        title = f"Dusk Knight - Working - {MARK}, LA1.3, at true size, fiftieth sheet, page {n + 1} of {len(WINDOWS)}, {SHORT[w]}, {' '.join(main_said.split()[:2])} under the tree"
        p35.page(title, under, legend(w), blocks, title, numbers)
    numbers['the_panels_cuts'] = cuts
    json.dump(numbers, open(os.path.join(p35.OUT, 'fiftieth-sheet.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))
    for pg in numbers['pages']: print(pg)


if __name__ == '__main__':
    main()
