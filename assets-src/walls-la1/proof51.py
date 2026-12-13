#!/usr/bin/env python3
"""The fifty-first sheet of land 1's walls: THE TWO GATES OF A WALLED COURTYARD ON THE GAME'S OWN PAGE, UNDER ITS
INTERFACE, IN THE FOUR WINDOWS (row O1311 of work/OWED.md, its last part: "the game's own page with the cut in it";
the lead's word of Dec 10, 2026, 1:08 AM MT: the rows that wait on nothing). The fiftieth sheet showed the gates on
the walls' dev page (no interface). NOTHING OF THE GAME MOVES BY THIS SHEET.

  node pipeline/art/pack.mjs --out out/work/floors/assets
  node tests/world/floors/dev/game-still.mjs --level LA1.3 --along 0 --in 2.4 --wait <s> [--lower] --interface off \
       --source --pack out/work/floors/assets --windows <names> --out out/work/floors/gate/<folder>
  python3 assets-src/walls-la1/proof51.py "<the main, in words>" <the faults' file> <the file of what is seen> <folder> [<folder> ...]

THE PAGE IS THE GAME'S OWN (index.html, the app, its interface; read through window.showcase alone), SERVED FROM THE
SOURCE and not from a built site (tests/world/floors/dev/source-site.mjs: no room on this machine for a build): the
land's pack and the shared pack are the tree's own sources packed by the game's packer into a folder of out/; the
interface's pictures are the kit's pack as it lay under public/assets/ on this machine. This script changes no pixel
of a still but the close cuts' enlarging (nearest pixel), the whole window's reducing (said on its label) and the
JPEG's own loss (quality 92).

IT PROVES BEFORE IT WRITES, for each window and each gate, ON THE STILLS (PNG):
  - each still is the picture its FACTS name (sha256); every ride is of one seed and one level, from the source, the
    land's pack from the folder of out/ and no file of it missing;
  - THE INTERFACE IS DRAWN: the still with the interface is not the still without it px for px (the two are of one
    tick and one view; asserted), and the px in which they differ are counted inside the gate's own item (what the
    interface lays over the gate);
  - NO STILL IS DRAWN UNDER THE SCENE'S SHAKE, READ FROM THE PICTURE (the game's page gives no reading of it): a hit
    moves and rolls the whole picture about its centre. THE WALL'S LINE (the strongest step of brightness along the
    wall, outside the gate, found on the first window and looked for in the others at the same distance from the rules'
    wall line) is read in bands across the window on the still without the interface: its rows left and right agree
    within LEVEL px (not rolled; asserted) and its distance from the rules' line agrees with the first window's
    within MOVED px (not moved; asserted);
  - THE GATE IS READ BACK FROM THE DRAWN PICTURE, not from the state, as on the fiftieth sheet (proof50.py: the iron's
    px, its rows grown from a rail, inside the gate's own item as the rules hold it, whole inside the window, at
    least TIMES as much of it between the piers as beside them);
  - no two panels of a row are equal px for px.
It writes proof/fifty-first-sheet.json."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof50 as p50  # noqa: E402
from proof import MODEL  # noqa: E402

WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556', 'phoneSideways': 'THE SIDEWAYS PHONE 2556x1179'}
SHORT = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
GATES, WORD = p50.GATES, p50.WORD
MARK = "The two gates of land 1 on the game's own page under its interface"
# The script's own frames and bounds, in px, in L of the still or as shares: none a number of the game.
PANEL = {'wide': (1100, 620), 'ipad': (1100, 620), 'phoneUpright': (1100, 620), 'phoneSideways': (1100, 620)}
NEAR, ZOOM = p50.NEAR, p50.ZOOM
WHOLE_W = 880                      # the whole window is shown reduced to this breadth (the upright phone: to this height)
BAR, ROWS_L, GAP, WIDER, TIMES, COLUMN = p50.BAR, p50.ROWS_L, p50.GAP, p50.WIDER, p50.TIMES, p50.COLUMN
LINE_L = (1.3, 0.5)                # the wall's line is looked for this far over and under the rules' wall line, in L of the still
SAME_L = 0.06                      # and in the other windows within this of the first window's distance, in L
BANDS, CLEAR, SHARE = 10, 1.3, 0.6  # bands across the window; the gate's item times this is left out; a band is read where this share of it is left
LEVEL, MOVED = 0.75, 0.75          # px: the line's rows across the window agree within LEVEL; its distance from the rules' line with the first window's within MOVED
AROUND = 4                         # rows about the line over which a band's step is weighed
SQUARE = 1e-4                      # a share: a px is as high as it is broad within this (the view's sides are written to a thousandth of a L)


def sha_of(path): return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def gate_of(s, low):
    """The gate of the wall asked, as the rules hold it: the one that lies across (no height of its own line) on that side."""
    mine = [g for g in s['gates'] if g['shape']['kind'] == 'capsule' and g['shape']['hy'] == 0 and (g['y'] > 0) == low]
    assert len(mine) == 1, ('the rules hold not one gate in that wall', s['gates'])
    return mine[0]


def wall_line(a, s, low, want_L):
    """THE WALL'S LINE on a still: the row of the strongest step of brightness along the wall outside the gate; then
    that step's row band by band (weighed over a few rows, so that a part of a px is read)."""
    H, W = a.shape[:2]; v = s['view']; ppl = W / v['w']
    by = s['bounds']['y1'] if low else s['bounds']['y0']
    rules_row = H / 2 + (by - v['y']) * ppl
    g = gate_of(s, low)
    gx = W / 2 + (g['x'] - v['x']) * ppl; half = (g['shape']['hx'] + g['shape']['r']) * ppl
    keep = np.ones(W, bool); keep[int(max(0, gx - half * CLEAR)):int(min(W, gx + half * CLEAR))] = False
    lum = a.mean(axis=2)
    if want_L is None: y0, y1 = int(max(AROUND + 2, rules_row - LINE_L[0] * ppl)), int(min(H - AROUND - 2, rules_row + LINE_L[1] * ppl))
    else: y0, y1 = int(max(AROUND + 2, rules_row + (want_L - SAME_L) * ppl)), int(min(H - AROUND - 2, rules_row + (want_L + SAME_L) * ppl)) + 1
    prof = lum[:, keep].mean(axis=1)
    row = y0 + int(np.argmax(np.abs(prof[y0 + 1:y1 + 1] - prof[y0 - 1:y1 - 1])))
    rows = []
    for i in range(BANDS):
        x0, x1 = int(i * W / BANDS), int((i + 1) * W / BANDS)
        k = keep[x0:x1]
        if k.sum() < (x1 - x0) * SHARE: continue
        band = lum[:, x0:x1][:, k].mean(axis=1)
        ys = np.arange(row - AROUND, row + AROUND + 1)
        step = np.abs(band[ys + 1] - band[ys - 1])
        rows.append(round(float((step * ys).sum() / step.sum()), 2))
    assert len(rows) >= 2, 'the wall\'s line is read in fewer than two bands'
    return {'row': row, 'rows_band_by_band': rows, 'the_rules_wall_line_row': round(rules_row, 2), 'from_the_rules_line_L': round((row - rules_row) / ppl, 4),
            'from_the_rules_line_px': round(float(np.median(rows)) - rules_row, 2), 'left_to_right_px': round(max(rows) - min(rows), 2)}


def iron_of(a, s, low, window, gate):
    """The gate's iron read back from the picture, as proof50.py reads it; the gate's item is the rules' own."""
    H, W = a.shape[:2]; v = s['view']; ppl = W / v['w']
    assert abs(ppl - H / v['h']) < SQUARE * ppl, (window, gate, 'a px of the window is not as high as it is broad', ppl, H / v['h'])
    g = gate_of(s, low)
    gx, gy, half = W / 2 + (g['x'] - v['x']) * ppl, H / 2 + (g['y'] - v['y']) * ppl, g['shape']['hx'] * ppl
    iron = (a.mean(axis=2) < BAR['dark']) & (a[..., 2] - a[..., 0] >= BAR['bluer']) & (a[..., 2] >= a[..., 1])
    y0, y1 = int(max(0, gy - ROWS_L[0] * ppl)), int(min(H, gy + ROWS_L[1] * ppl))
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
    return g, (gx, gy, half), {'first_column': left, 'last_column': right, 'breadth_px': way, 'breadth_L': round(way / ppl, 3), 'first_row': top, 'last_row': foot, 'height_px': foot - top + 1,
                               'height_L': round((foot - top + 1) / ppl, 3), 'px_of_iron_between_the_piers': between, 'px_of_iron_beside_them_in_a_band_as_broad_as_the_way': beside,
                               'rows_of_the_window_under_the_irons_foot': H - 1 - foot, 'rows_of_the_window_over_the_irons_top': top}


def one(folder, facts, s, plain, window, gate, want_L):
    low = gate == 'lower'
    for row in (s, plain): assert sha_of(os.path.join(ROOT, folder, row['file'])) == row['sha256'], (window, gate, 'the still is not the picture the facts name')
    assert s['interface'] is True and plain['interface'] is False and s['tick'] == plain['tick'] and s['view'] == plain['view'], (window, gate, 'the two stills are not of one tick and one view')
    assert s['overlay'] is None and s['runEnd'] is None, (window, gate, 'a plate stands open, or the ride is over')
    pic = Image.open(os.path.join(ROOT, folder, s['file'])).convert('RGB')
    a = np.asarray(pic).astype(np.int32)
    b = np.asarray(Image.open(os.path.join(ROOT, folder, plain['file'])).convert('RGB')).astype(np.int32)
    assert a.shape == b.shape and (a.shape[1], a.shape[0]) == (s['width'], s['height'])
    differ = (a != b).any(axis=2)
    assert differ.any(), (window, gate, 'the still with the interface is the still without it: no interface is drawn')
    H, W = a.shape[:2]; ppl = W / s['view']['w']
    line = wall_line(b.astype(float), plain, low, want_L)
    assert line['left_to_right_px'] <= LEVEL, (window, gate, 'the wall\'s line does not lie level: the picture is rolled (a hit\'s shake)', line)
    g, (gx, gy, half), iron = iron_of(b, plain, low, window, gate)
    box = (int(gx - half), iron['first_row'], int(gx + half) + 1, iron['last_row'] + 1)
    over = int(differ[box[1]:box[3], box[0]:box[2]].sum())
    got = {'folder': folder, 'ride': facts['made'], 'tick': s['tick'], 'clock_s': round(s['clockS'], 2), 'level': facts['level'], 'seed': facts['seed'], 'the_view': s['view'], 'px_a_L': round(ppl, 2),
           'the_gate_as_the_rules_hold_it': g, 'the_gates_middle_on_the_still_px': [round(gx, 1), round(gy, 1)], 'the_items_half_breadth_px': round(half, 1),
           'the_iron_read_from_the_picture_without_the_interface': iron, 'the_walls_line_read_from_the_picture_without_the_interface': line,
           'px_in_which_the_interface_changes_the_picture': int(differ.sum()), 'of_them_over_the_gates_iron': over, 'the_interfaces_family': s['layout'].get('family'),
           'the_knight_L': s['rider'], 'the_knights_health': s['hp'], 'the_tick_his_safety_of_a_hit_ended': s['safetyUntil'], 'bodies': s['enemies'],
           'still': {'file': s['file'], 'sha256': s['sha256']}, 'the_still_without_the_interface': {'file': plain['file'], 'sha256': plain['sha256']}}
    return got, pic


def main():
    main_said, fault_file, seen_file = sys.argv[1:4]
    folders = sys.argv[4:]
    fault, seen = (' '.join(open(p).read().split()) for p in (fault_file, seen_file))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    found = {}
    sites, browsers = set(), set()
    for folder in folders:
        facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
        gate = 'lower' if '--lower' in facts['made'].split() else 'upper'
        site = facts['site']
        assert site['from'].startswith('the source') and site['missing'] == [] and site['packsFromTheFolder'].get('la1', 0) > 0, (folder, 'not the page from the source with the land\'s pack of the folder', site)
        sites.add((site['packsFolder'], tuple(sorted(site['packsFromTheFolder'])), tuple(sorted(site['packsOfThePagesOwnFolder']))))
        browsers.add((facts['browser'], facts['drawing']))
        for w in WINDOWS:
            named = {st['interface']: st for st in facts['stills'] if st['window'] == w and os.path.exists(os.path.join(ROOT, folder, st['file']))}
            if len(named) < 2: continue
            assert (w, gate) not in found, (w, gate, 'two folders hold this still: throw one away')
            found[(w, gate)] = (folder, facts, named[True], named[False])
    assert len(sites) == 1 and len(browsers) == 1, 'the rides are not of one site and one browser'
    assert set(found) == {(w, k) for w in WINDOWS for k in GATES}, ('a still is missing', sorted(set((w, k) for w in WINDOWS for k in GATES) - set(found)))
    site, (browser, drawing) = sites.pop(), browsers.pop()
    rows, want = {w: {} for w in WINDOWS}, {}
    for k in GATES:
        for w in WINDOWS:
            rows[w][k] = one(*found[(w, k)], w, k, want.get(k))
            if k not in want: want[k] = rows[w][k][0]['the_walls_line_read_from_the_picture_without_the_interface']['from_the_rules_line_L']
        first = next(iter(WINDOWS))
        for w in WINDOWS:
            r, f = rows[w][k][0], rows[first][k][0]
            ln, lf = r['the_walls_line_read_from_the_picture_without_the_interface'], f['the_walls_line_read_from_the_picture_without_the_interface']
            # the same distance from the rules' line, in L, as the first window's: in px of this window
            off = abs(ln['from_the_rules_line_px'] - lf['from_the_rules_line_px'] / f['px_a_L'] * r['px_a_L'])
            ln['off_the_first_windows_distance_px'] = round(off, 2)
            assert off <= MOVED, (w, k, 'the wall\'s line is not where the first window has it: the picture is moved (a hit\'s shake)', ln, lf)
    seeds = {r[0]['seed'] for w in WINDOWS for r in rows[w].values()}; levels = {r[0]['level'] for w in WINDOWS for r in rows[w].values()}
    assert len(seeds) == 1 and len(levels) == 1, 'the stills are of more than one seed or level'
    seed, level = seeds.pop(), levels.pop()
    numbers = {'made': 'python3 assets-src/walls-la1/proof51.py', 'tree': here, 'main': main_said, 'the_datas_start_of_the_view': start, 'browser': browser, 'drawing': drawing,
               'the_page': 'the game\'s own page served from the source (tests/world/floors/dev/source-site.mjs): no built site', 'the_folder_of_packs': site[0],
               'packs_answered_from_the_folder': list(site[1]), 'packs_left_to_public_assets_as_it_lay_on_this_machine': list(site[2]),
               'nothing_of_the_game_moves': True, 'windows': {w: {k: rows[w][k][0] for k in GATES} for w in WINDOWS}, 'pages': [], 'fault': fault, 'seen': seen}

    def said(w):
        out = []
        for k in GATES:
            r = rows[w][k][0]; i = r['the_iron_read_from_the_picture_without_the_interface']; ln = r['the_walls_line_read_from_the_picture_without_the_interface']
            out.append(f"{WORD[k]}, tick {r['tick']}, {r['px_a_L']} px of the window a L: the wall's line lies at row {ln['row']}, its rows across the window within {ln['left_to_right_px']} px of each other (not rolled) "
                       f"and {ln['off_the_first_windows_distance_px']} px off the distance the first window has it at from the rules' line (not moved); "
                       f"the iron stands in columns {i['first_column']} to {i['last_column']} ({i['breadth_px']} px, {i['breadth_L']} L broad) and rows {i['first_row']} to {i['last_row']} ({i['height_px']} px, {i['height_L']} L high), "
                       f"inside the gate's item (its middle at column {r['the_gates_middle_on_the_still_px'][0]}, half breadth {r['the_items_half_breadth_px']} px); {i['px_of_iron_between_the_piers']:,} px of iron between the piers, {i['px_of_iron_beside_them_in_a_band_as_broad_as_the_way']:,} beside them; "
                       f"{i['rows_of_the_window_over_the_irons_top']} rows of the window over its top, {i['rows_of_the_window_under_the_irons_foot']} under its foot; "
                       f"the interface changes {r['px_in_which_the_interface_changes_the_picture']:,} px of the picture, {r['of_them_over_the_gates_iron']:,} of them over the gate's iron")
        return f"{WINDOWS[w]}: " + '. '.join(out) + '.'

    def legend(w):
        return [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE TWO GATES OF A WALLED COURTYARD OF LAND 1 ON THE GAME'S OWN PAGE, UNDER ITS INTERFACE, in the four judged windows: each cut as a way through the wall (WALLS 6, Dec 4, 2026) with its threshold worn (row O1362, Dec 6, 2026). "
             "The last part of row O1311 of work/OWED.md (\"the game's own page with the cut in it\"); the fiftieth sheet showed the same gates on the walls' dev page, with no interface. "
             "The question: do the gates stand whole and read under the interface, and does the interface lie over them. NOTHING OF THE GAME MOVES BY THIS SHEET, and nothing is offered on it. "
             "NOT SHOWN: a BUILT site (this is the page from the source: its scripts are not bundled, and nothing here says how the built page loads); a device; motion."),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. THE WALL AND ITS GATE are pieces cut by script (assets-src/walls-la1/make.py) from the kept WORKING take original/wall_run_top_t1.png (generated, model {MODEL}); "
             "the gate set into the wall as a way through and its threshold toned and bitten by script (make.py, WORN). The walls' takes: 14 made, 14 kept as working pictures, 0 approved; the two of the side gate are in no piece. "
             "THE GROUND is the floors': the grass's tile from the take floor_base_t9 (generated, model gpt_image_2_6_sunburst) and the five pieces of worn earth from the take floor_earth_t7 (generated, model gpt_image_2_6_flare), both with the mild step of sharpening cut in by script; "
             "the paving, the stones, the flowers and the pillars cut by script from takes of gpt_image_2_6_flare. "
             "THE INTERFACE is the kit's (its pictures the kit's pack), the knight and the enemies are the bodies' builders' pictures, the marks the scene's: none of them is this sheet's matter."),
            ('THE TREE, THE PAGE AND THE RIDES', f"THE STILLS WERE MADE ON THE TREE {here} and its working changes of this sheet ({main_said}); the data's start of the view there: {start}. THAT MAIN IS NOT THE MAIN THAT HOLDS THE ROUND B2 (not merged on this machine: the disk). "
             f"THE PAGE IS THE GAME'S OWN (index.html, the app and its interface, read through window.showcase alone), SERVED FROM THE SOURCE by tests/world/floors/dev/source-site.mjs and not from a built site. "
             f"ITS PACKS: {' and '.join(site[1])} answered from {site[0]} (the tree's own sources, packed there by the game's packer: `node pipeline/art/pack.mjs --out {site[0]}`; never public/assets, no file missing); "
             f"{' and '.join(site[2])} left to public/assets/ as it lay on this machine (made Dec 7, 2026: STATED older than the tree's kit; the interface's look is not judged here). "
             f"THE RIDES: tests/world/floors/dev/game-still.mjs, this script's own rider of the real rules by inputs alone, {level}, seed {seed} (no committed replay; no stored ride recorded or played), from the level's start straight to under the wall's middle, then the knight stands: "
             + '; '.join(f"{SHORT[x]} {k} gate: `{rows[x][k][0]['ride'].split('game-still.mjs ')[1]}`" for x in (w,) for k in GATES) + ". "
             f"Each still is the game's own picture (window.showcase.gamePng), once with the interface and once without. Browser {browser}, {drawing}: drawn by software, not by a graphics card."),
            ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE', "For each window and gate: the still is the picture its FACTS name; THE INTERFACE IS DRAWN (the still with it differs from the still without it, of the same tick and view); "
             f"NO STILL IS DRAWN UNDER THE SCENE'S SHAKE, read from the picture because the game's page gives no reading of it: the wall's line (the strongest step of brightness along the wall, outside the gate) lies level within {LEVEL} px across the window and within {MOVED} px of the distance from the rules' wall line that {SHORT[next(iter(WINDOWS))]} has it at (a shake smaller than that is not told). "
             f"THE GATE IS READ BACK FROM THE PICTURE WITHOUT THE INTERFACE: its iron (px darker than {BAR['dark']} of 255, their blue {BAR['bluer']} or more over their red) stands inside the gate's own item as the rules hold it, at least {TIMES:g} times as much of it between the piers as beside them, whole inside the window. "
             + said(w)),
            ('THE MARGINS', f"A panel at 100 percent is the still's own px, not scaled: the true size of that window. A panel at {ZOOM * 100} percent is the still's px each laid {ZOOM} by {ZOOM}, not smoothed. THE WHOLE WINDOW is reduced (smoothed) and is not true size: read no sharpness from it. "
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
            gx, gy = r['the_gates_middle_on_the_still_px']; i = r['the_iron_read_from_the_picture_without_the_interface']
            size = (min(PANEL[w][0], W), PANEL[w][1])
            cut = p50.about(gx, gy, size, W, H)
            near = p50.about((i['first_column'] + i['last_column']) / 2, (i['first_row'] + i['last_row']) / 2 + 0.12 * NEAR[1], NEAR, W, H)
            cuts[w][k] = {'at_100_percent': list(cut), f'at_{ZOOM * 100}_percent': list(near)}
            scale = min(WHOLE_W / W, WHOLE_W / H)
            small = pic.resize((round(W * scale), round(H * scale)), Image.LANCZOS)
            row1 = [(f"{WORD[k]} UNDER THE INTERFACE, AT TRUE SIZE (100 percent): columns {cut[0]} to {cut[2]}, rows {cut[1]} to {cut[3]} of the still", pic.crop(cut), []),
                    (f"THE SAME GATE AT {ZOOM * 100} PERCENT (each px of the still {ZOOM} by {ZOOM}): a box of {NEAR[0]} by {NEAR[1]} px about its iron", pic.crop(near).resize((NEAR[0] * ZOOM, NEAR[1] * ZOOM), Image.NEAREST), [])]
            row2 = [(f"THE WHOLE WINDOW WITH ITS INTERFACE, REDUCED to {round(scale * 100)} percent (not true size): the gate's middle stands at column {round(gx)} and row {round(gy)} of {W} by {H}; {i['rows_of_the_window_over_the_irons_top']} rows of the window lie over the iron's top and {i['rows_of_the_window_under_the_irons_foot']} under its foot", small, [])]
            assert row1[0][1].tobytes() != row1[1][1].tobytes()
            blocks.append((f"{WINDOWS[w]}, {WORD[k]}, {level}, tick {r['tick']} ({r['px_a_L']} px a L)", [row1, row2]))
        width = max(2 * 28 + sum(p.width for _, p, _ in row) + 14 * (len(row) - 1) for _, rs in blocks for row in rs)
        for h_, _ in blocks: assert p25.font(23, True).getlength(h_) <= width - 2 * 28, ('a heading is wider than its page', h_)
        title = f"Dusk Knight - Working - {MARK}, LA1.3, at true size, fifty-first sheet, page {n + 1} of {len(WINDOWS)}, {SHORT[w]}, {' '.join(main_said.split()[:2])} under the tree"
        p35.page(title, under, legend(w), blocks, title, numbers)
    numbers['the_panels_cuts'] = cuts
    json.dump(numbers, open(os.path.join(p35.OUT, 'fifty-first-sheet.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))
    for pg in numbers['pages']: print(pg)


if __name__ == '__main__':
    main()
