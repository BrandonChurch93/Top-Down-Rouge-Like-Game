"""The twentieth and the twenty-first sheet: THE GATE CUT AS A WAY THROUGH THE WALL (the lead's ruling of Dec 4, 2026,
9:45 PM MT on the nineteenth sheet: "OFFER 2 ALONE is cut, for the upper and the lower wall's gate in one hand-in ...
ONE PASS on the threshold first, by script, no take ... WITH THE HAND-IN: the stills as it is, offer 2 as shown and
offer 2 after the pass, wide and upright phone at 100 and 200 percent; the count of what moves of the 52 files of
make.py").
  python3 assets-src/walls-la1/proof19.py upper <the stills' folder> <the kept files before the cut> "<a fresh eye would fault>"
  python3 assets-src/walls-la1/proof19.py lower <the stills' folder> <the kept files before the cut> "<a fresh eye would fault>"
The stills' folder holds, each made on ONE tree at ONE tick (FACTS.json names them) by
  node tests/world/floors/dev/walls-still.mjs --windows wide,phoneUpright --gate [--lower] --own-view --feet [--packed --offer <folder>]
    before-up/, before-low/   the kept files as they were before the cut, in the kept ones' places (--offer)
    shown-up/                 offer 2 as the nineteenth sheet showed it (offer_gate.py way), the same way
    cut-up/, cut-low/         the tree's own kept files: the way as it is cut (no --offer)
the walls' dev page, the game's own painter through the door, a pack made under out/ (never public/assets/).
NO TAKE. This script changes no pixel of a still but the JPEG's own loss (quality 92). It PROVES before it writes, on
the DRAWN stills alone:
  - the stills of a window hold one tick, one rider, one view, as many bodies and as many pictures, and no two of
    them are equal pixel for pixel;
  - WHERE: every px in which a still differs from the gate as it was lies in one box about the gate (written);
  - THE IRON, read on each still by its lowest rail (blue over red, dark): upper: offer 2 as shown holds it narrower
    and its lowest row higher than the gate as it was, and the cut narrower and higher again; lower: the cut holds
    the iron's columns and its lowest row LOWER (its foot on the wall's foot, the sill's course gone);
  - THE THRESHOLD of the upper gate, read under the iron's lowest row between the iron's columns: lighter after the
    pass than as shown.
It writes proof/twentieth-sheet.json or proof/twenty-first-sheet.json beside the sheet."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
from proof import font, wrap  # noqa: E402
from proof18 import iron_of, SEARCH  # noqa: E402

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
WINDOWS = ('wide', 'phoneUpright')
SETS = {
    'upper': {'names': ('before', 'shown', 'cut'), 'dirs': {'before': 'before-up', 'shown': 'shown-up', 'cut': 'cut-up'}, 'file': 'walls-{w}-gate-in-the-game.png',
              'title': {'before': 'AS IT WAS (the grille on the sill\'s course)', 'shown': 'OFFER 2 AS THE NINETEENTH SHEET SHOWED IT', 'cut': 'AFTER THE ONE PASS: AS IT IS CUT'}},
    'lower': {'names': ('before', 'cut'), 'dirs': {'before': 'before-low', 'cut': 'cut-low'}, 'file': 'walls-{w}-lower-gate-in-the-game.png',
              'title': {'before': 'AS IT WAS (the iron on the sill\'s course, the ground behind it)', 'cut': 'AS IT IS CUT (the way seen through the iron)'}},
}
BOX = {'w': 720, 'over': 150, 'under': 110}     # the box at 100 percent: about the iron's middle column, over and under the iron's lowest row as it was
CUT = {'w': 360, 'over': 112, 'under': 64}      # the cut that is doubled: about the same column and row
WEED = {'px': 8, 'share': 0.5}                  # the lower gate: how far a weed may hide the rail's end, and how much of that is green
THRESH = {'from': 4, 'rows': 12}                # the upper threshold is read this many rows under the iron's lowest row as shown, over so many rows


def read(folder, name, window):
    facts = json.load(open(os.path.join(folder, 'FACTS.json')))
    row = next(r for r in facts['stills'] if r['kind'] == 'in the game' and r['window'] == window and os.path.basename(r['file']) == name)
    im = Image.open(os.path.join(folder, name)).convert('RGB')
    assert im.size == (row['width'], row['height']), im.size
    return facts, row, im


def files_moved(before):
    """Of the files make.py writes (make.json names their count), those of the tree that are not byte for byte the
    kept ones before the cut (`before`: the folder that holds them)."""
    made = json.load(open(os.path.join(HERE, 'make.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    old = json.load(open(os.path.join(before, 'part.json')))
    moved = sorted(n for n in os.listdir(before) if (n.endswith('.png') or n.endswith('.json')) and n != 'offer.json' and open(os.path.join(before, n), 'rb').read() != open(os.path.join(HERE, n), 'rb').read())
    fa, fb = {f['name']: f for f in old['frames']}, {f['name']: f for f in part['frames']}
    assert fa.keys() == fb.keys()
    keys = {n: sorted(k for k in set(fa[n]) | set(fb[n]) if fa[n].get(k) != fb[n].get(k)) for n in fa if fa[n] != fb[n]}
    return made, {'moved': moved, 'frames': len(fb), 'frames_added': 0,
                  'part_json_keys_moved': keys, 'part_json_else_moved': sorted(k for k in old if k != 'frames' and old[k] != part.get(k))}


def main():
    which, stills, before, fault = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    S = SETS[which]
    NAMES = S['names']
    made, moved = files_moved(before)
    import make                                               # make.py makes every file anew: each is the tree's, byte for byte
    sys.argv = sys.argv[:1]
    built = make.build()
    for n_, data in built.items(): assert open(os.path.join(HERE, n_), 'rb').read() == data, n_
    moved['files_make_py_writes'] = len(built)
    assert set(moved['moved']) <= set(built), sorted(set(moved['moved']) - set(built))
    numbers = {'made': f'python3 assets-src/walls-la1/proof19.py {which}', 'windows': {}, 'files': moved, 'make_py': 'every file it makes is the tree\'s, byte for byte'}
    held, panels = {}, {}
    for w in WINDOWS:
        got = {n: read(os.path.join(stills, S['dirs'][n]), S['file'].format(w=w), w) for n in NAMES}
        f0, r0, im0 = got['before']
        a = {n: np.asarray(got[n][2]) for n in NAMES}
        for n in NAMES:
            for k in ('tick', 'seed', 'level', 'rider', 'view', 'bodies', 'pictures', 'parts', 'alpha'): assert got[n][1][k] == r0[k], (w, n, k)
            assert got[n][0]['tree'] == f0['tree'], (n, got[n][0]['tree'])
            assert (got[n][0].get('offer') is None) == (n == 'cut'), n
            assert got[n][0]['feet'] == f0['feet'] and got[n][0]['field'] == f0['field'] and got[n][0]['quiet'] == f0['quiet'], n
        pairs = {}
        for i, x in enumerate(NAMES):
            for y in NAMES[i + 1:]:
                d = p7.differ(got[x][2], got[y][2])
                assert d.any(), (w, x, y, 'equal pixel for pixel')
                pairs[f'{x} and {y}'] = int(d.sum())
        ds = {n: p7.differ(got[n][2], im0) for n in NAMES[1:]}
        allv = np.any([ds[n] for n in ds], axis=0)
        ys, xs = np.nonzero(allv)
        box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        where = {}
        for n, d in ds.items():
            yy, xx = np.nonzero(d)
            where[n] = {'px': int(d.sum()), 'columns': [int(xx.min()), int(xx.max())], 'rows': [int(yy.min()), int(yy.max())]}
        look = [box[0] - SEARCH['side'], box[1] - SEARCH['over'], box[2] + SEARCH['side'], box[3] + SEARCH['under']]
        iron = {n: iron_of(a[n], look) for n in NAMES}
        wide_of = lambda n: iron[n]['columns'][1] - iron[n]['columns'][0]
        read_back = {}
        if which == 'upper':
            for x, y in (('before', 'shown'), ('shown', 'cut')):
                assert iron[y]['columns'][0] > iron[x]['columns'][0] and iron[y]['columns'][1] < iron[x]['columns'][1], (x, y, iron[x], iron[y])
                assert iron[y]['lowest_row'] < iron[x]['lowest_row'], (x, y, iron[x], iron[y])
            # the threshold, on the rows both hold under the iron: after the pass lighter than as shown
            r_a = iron['shown']['lowest_row'] + THRESH['from']
            c_a, c_b = iron['cut']['columns']
            light = {n: round(float(a[n][r_a:r_a + THRESH['rows'], c_a:c_b + 1].astype(np.float32).max(axis=2).mean()), 1) for n in ('shown', 'cut')}
            assert light['cut'] > light['shown'], light
            read_back = {'threshold_rows': [r_a, r_a + THRESH['rows']], 'threshold_columns': [c_a, c_b], 'threshold_mean_light_of_255': light,
                         'iron_narrower_px': {'shown': wide_of('before') - wide_of('shown'), 'cut': wide_of('before') - wide_of('cut')},
                         'iron_lowest_row_higher_px': {'shown': iron['before']['lowest_row'] - iron['shown']['lowest_row'], 'cut': iron['before']['lowest_row'] - iron['cut']['lowest_row']}}
        else:
            # The iron's first and last column, by its lowest rail: the same as it was, but where a weed of the wall
            # stands before the rail's end in the cut still (the rail came down to the wall's foot, where the weeds
            # stand): there the px between the two readings are read, and most of them are green (a weed), or it stops.
            short = {}
            for i, sign in ((0, 1), (1, -1)):
                gap_px = (iron['cut']['columns'][i] - iron['before']['columns'][i]) * sign
                assert 0 <= gap_px <= WEED['px'], iron
                if gap_px:
                    c0, c1 = sorted((iron['cut']['columns'][i], iron['before']['columns'][i]))
                    px = a['cut'][iron['cut']['rail_rows'][0]:iron['cut']['rail_rows'][1] + 1, c0 + (1 if i == 1 else 0):c1 + (1 if i == 1 else 0)].astype(int).reshape(-1, 3)
                    green = float(((px[:, 1] > px[:, 0]) & (px[:, 1] > px[:, 2])).mean())
                    assert green >= WEED['share'], (i, green)
                    short['first' if i == 0 else 'last'] = {'px': int(gap_px), 'green_share': round(green, 2)}
            assert iron['cut']['lowest_row'] > iron['before']['lowest_row'], iron
            read_back = {'iron_lowest_row_lower_px': iron['cut']['lowest_row'] - iron['before']['lowest_row'], 'rail_read_short_behind_a_weed': short}
        mid = (iron['before']['columns'][0] + iron['before']['columns'][1]) // 2
        low = iron['before']['lowest_row']
        x0 = min(max(0, mid - BOX['w'] // 2), im0.width - BOX['w'])
        y1 = min(im0.height, low + BOX['under'])              # the lower wall stands at the still's foot: the box ends on the still's last row
        b = (x0, y1 - BOX['over'] - BOX['under'], x0 + BOX['w'], y1)
        assert b[0] <= box[0] and box[2] <= b[2] and b[1] <= box[1] and box[3] <= b[3], (b, box)
        y2 = min(im0.height, low + CUT['under'])
        cut = (mid - CUT['w'] // 2, y2 - CUT['over'] - CUT['under'], mid + CUT['w'] // 2, y2)
        numbers['windows'][w] = {'size': list(im0.size), 'level': r0['level'], 'seed': r0['seed'], 'tick': r0['tick'], 'rider': r0['rider'], 'view': r0['view'], 'bodies': r0['bodies'], 'pictures_drawn': r0['pictures'],
                                 'sha256': {n: got[n][1]['sha256'] for n in NAMES}, 'stills_made': {n: got[n][0]['made'] for n in NAMES},
                                 'px_that_differ_by_pair': pairs, 'against_as_it_was': where, 'box_of_all_that_differs': box, 'iron': iron, **read_back, 'shown': {'box': list(b), 'cut': list(cut)},
                                 'all_that_differs_in_the_cut_at_200': bool(cut[0] <= box[0] and box[2] <= cut[2] and cut[1] <= box[1] and box[3] <= cut[3])}
        held[w] = (f0, r0)
        panels[w] = (got, b, cut, box, iron)
    f0 = held['wide'][0]
    numbers.update({'tree': f0['tree'], 'browser': f0['browser'], 'drawing': f0['drawing']})
    nw, nu = numbers['windows']['wide'], numbers['windows']['phoneUpright']
    run = made['run_top' if which == 'upper' else 'run_low']
    way = run['gate']['way']
    numbers['way'] = way
    numbers['joint'] = run['gate']['joint']
    pick = made['run_top']['gate']['way']['pick']
    n_moved = len(moved['moved'])
    pngs = [n for n in moved['moved'] if n.endswith('.png')]
    common = [
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', "NO NEW TAKE, no new picture from a tool. Every stone is a px of the kept WORKING take original/wall_run_top_t1.png (generated, model gpt_image_2_6_sunburst; the walls' and the rail's takes: 6 made, 6 kept as working pictures, "
         "0 approved; the tripwire of 12 takes for a piece with no kept picture is far off), moved, toned or shaded by script (make.py: way_through, flags_of, as_top); the iron is drawn by script, as it was (gate_bars)."),
        ('WHAT MOVES OF THE FILES make.py WRITES (MEASURED by this script)',
         f"This script makes every file anew (each is the tree's, byte for byte) and reads the tree's against the kept ones before the cut. "
         f"{n_moved} of the {moved['files_make_py_writes']} files move, for the two gates together: {len(pngs)} pictures ({', '.join(pngs)}), part.json and make.json. {moved['frames']} frames as before, NONE added; no frame changes its size or its anchor: in part.json only "
         + ', '.join(f"{k} ({', '.join(v)})" for k, v in moved['part_json_keys_moved'].items()) + f" move, and nothing outside the frames ({len(moved['part_json_else_moved'])} keys). The side walls' runs, the corners, the towers and the Bridge's rail do not move. "
         "LAND 1'S ROOM: the sheets builder's count is asked before the hand-in and stands in the hand-in's mail and in the report, not on this sheet."),
    ]
    tree = (f"The tree {f0['tree']} (agent/world-floors; it holds main aad6367d, t43 landed, by a merge). The floors' dev page (tests/world/floors/dev/walls.html), the run's own view, {nw['level']}, seed {nw['seed']}, tick {nw['tick']} wide and {nu['tick']} upright, "
            "the page's own rider, NO COMMITTED REPLAY; the game's own painter draws the wall through the door. The interface is not on this page. " + ("THE WALLS' FEET ARE DRAWN (--feet: the page lists each wall's foot piece right after the ground, as R116 does in the scene). " if f0['feet'] else '')
            + "The stills as it was and as shown are drawn from a pack in which the old files lie in the kept ones' places; the cut one from the tree's own files. NOT THE GAME'S OWN PAGE: main does not yet list the feet (R116 rides T44).")
    if which == 'upper':
        legend = [
            ('THE ORDER, AND WHAT THIS SHEET IS', "The lead, Dec 4, 9:45 PM MT, on the nineteenth sheet: \"OFFER 2 ALONE is cut, for the upper and the lower wall's gate in one hand-in ... ONE PASS on the threshold first, by script, no take, bounded to this one pass: "
             "(a) the threshold reads as a top that is walked on, with no courses showing through it; lay it as the lower wall's walk is laid since the sixth sheet's mend; (b) the bars' shades become one soft shade falling from the iron toward the viewer, not stripes; "
             "(c) its two ends are the piers' sides, not straight uprights. If by your own eye at 100 percent in the two windows the pass does not read better than offer 2 as shown, hand in offer 2 as shown and say so.\" "
             "BY MY OWN EYE at 100 percent in the two windows the pass reads better than offer 2 as shown: IT IS THE PASS THAT IS CUT. This sheet is the UPPER wall's gate; the lower wall's is the twenty-first sheet."),
            *common[:1],
            ('THE ONE PASS (make.py: the pick WAY, upper_way)', f"(a) THE THRESHOLD is the passing wall's own flags course (rows {way['flags_rows_src_px'][0]} to {way['flags_rows_src_px'][1] - 1} of the take, the course the lower wall's walk is made of), laid in {len(pick['moves'])} bands, each moved along the ring, "
             f"and made the flags of a top by the lower walk's own pick (LOWER['top']); it is {way['deep_src_px']} px of the take deep, as the lower wall's walk is (make.json, run_low.rows_src_px.walk; a test holds the two equal). No course of the wall lies under it. "
             f"(b) ONE SOFT SHADE, deepest at the iron's foot and gone at the near edge, leaning as the walls' shades do; the left pier's shade beside it. MEASURED on the made run by make.py: stripes {way['shade']['stripes']}; the row that lost most light {way['shade']['deepest_row_src_px']}, "
             f"least {way['shade']['least_row_src_px']} (the threshold's rows {way['threshold_rows_src_px'][0]} to {way['threshold_rows_src_px'][1] - 1}). "
             f"(c) THE TWO ENDS ARE THE PIERS' SIDES: each pier's own nearest {pick['jamb_from_px']} columns turned about and drawn {pick['jamb_px']} px of the take wide (as shown: 12), so its courses turn the corner; the foot runs back from the pier's near corner to the iron's foot, the top falls a little toward the far end; "
             "the left side in shade, the right a little under its face (the light of LA1 from the upper left). The iron hangs between the two sides at the wall's far side."),
            ('MEASURED ON THE STILLS, by this script', "No two of the three stills of a window are equal pixel for pixel (px that differ, wide: " + '; '.join(f"{k} {v:,}" for k, v in nw['px_that_differ_by_pair'].items()) + "; upright: " + '; '.join(f"{k} {v:,}" for k, v in nu['px_that_differ_by_pair'].items()) + "). "
             f"WHERE: every px in which a still differs from the gate as it was lies in one box about the gate (wide: columns {nw['box_of_all_that_differs'][0]} to {nw['box_of_all_that_differs'][2] - 1}, rows {nw['box_of_all_that_differs'][1]} to {nw['box_of_all_that_differs'][3] - 1} of {nw['size'][0]}x{nw['size'][1]}; "
             f"upright: columns {nu['box_of_all_that_differs'][0]} to {nu['box_of_all_that_differs'][2] - 1}, rows {nu['box_of_all_that_differs'][1]} to {nu['box_of_all_that_differs'][3] - 1}). "
             f"THE IRON, read on each still by its lowest rail (blue over red, dark): against the gate as it was (wide: columns {nw['iron']['before']['columns'][0]} to {nw['iron']['before']['columns'][1]}, lowest row {nw['iron']['before']['lowest_row']}) "
             f"it is as shown {nw['iron_narrower_px']['shown']} px narrower and {nw['iron_lowest_row_higher_px']['shown']} px higher, after the pass {nw['iron_narrower_px']['cut']} px narrower and {nw['iron_lowest_row_higher_px']['cut']} px higher in the wide window; "
             f"on the upright phone as shown {nu['iron_narrower_px']['shown']} and {nu['iron_lowest_row_higher_px']['shown']}, after the pass {nu['iron_narrower_px']['cut']} and {nu['iron_lowest_row_higher_px']['cut']}. "
             f"THE THRESHOLD, read over {THRESH['rows']} rows under the iron as shown, between the iron's columns after the pass (the greatest channel's mean of 255): wide as shown {nw['threshold_mean_light_of_255']['shown']}, after the pass {nw['threshold_mean_light_of_255']['cut']}; "
             f"upright {nu['threshold_mean_light_of_255']['shown']} and {nu['threshold_mean_light_of_255']['cut']}. The stills of a window hold one tick, one rider, one view, as many bodies and as many pictures drawn (STATED by the page's state). "
             f"THE COUNT OF THE SEVENTEENTH SHEET (dark upright columns on the wall's face at the piers' outer sides, read by make.py on the made run): {numbers['joint']['columns_px']}."),
            common[1],
            ('THE TREE AND THE PROOF', tree),
        ]
        title = "Dusk Knight: land 1, TWENTIETH SHEET: THE UPPER WALL'S GATE CUT AS A WAY THROUGH THE WALL: as it was, offer 2 as shown, and after the one pass (as it is cut): the wide window and the upright phone"
        name, jname = "Dusk Knight - Working - The upper gate cut as a way through the wall, as it was, as shown and after the pass - twentieth sheet", 'twentieth-sheet.json'
    else:
        legend = [
            ('THE ORDER, AND WHAT THIS SHEET IS', "The lead, Dec 4, 9:45 PM MT: \"OFFER 2 ALONE is cut, for the upper and the lower wall's gate in one hand-in, your pick.\" The nineteenth sheet showed the upper gate alone and said the lower gate was owed if the offer was taken: "
             "THIS IS THE LOWER WALL'S GATE, NOT SHOWN BEFORE, cut by the same function as the upper's (make.py, way_through). The lower wall is seen from without, over its walk: its iron stands in the NEAR face, so here the way is seen THROUGH the iron, not before it."),
            *common[:1],
            ('WHAT IS CUT (make.py: the pick WAY, way_through; LOWER[\'gate\'] as it was for the rest)', f"The sill's course of wall under the iron goes. In its place THE THRESHOLD on the ground: the walk's own flags (the same rows as the walk over it, moved {pick['low_move']} of the ring along so the two do not repeat), "
             f"{way['deep_src_px']} px of the take deep, as the walk is; it runs back from the wall's foot under the iron (rows {way['threshold_rows_src_px'][0]} to {way['threshold_rows_src_px'][1] - 1} of the made run). ONE SOFT SHADE lies on it, deepest at its far edge under the walk "
             f"(MEASURED by make.py: stripes {way['shade']['stripes']}; most light lost at row {way['shade']['deepest_row_src_px']}, least at {way['shade']['least_row_src_px']}). EACH PIER SHOWS ITS SIDE behind the iron's stile, {pick['jamb_px']} px of the take wide, its foot running back. "
             f"THE IRON keeps its columns ({way['iron_columns_src_px'][0]} to {way['iron_columns_src_px'][1]}) and now stands on the wall's foot (its foot row {way['iron_foot_row_src_px']}; it stood on the sill's course), so its bars are longer; its head is where it was: no iron over the parapet's tops (the test of BUILD-53 holds). "
             "The walk passes over the gate as before (the sill through the walk's depth, the tests of the sixth sheet's mend hold); past the threshold's far edge the ground behind the wall shows between the bars, as before."),
            ('MEASURED ON THE STILLS, by this script', "The two stills of a window are not equal pixel for pixel (px that differ: wide " + '; '.join(f"{v:,}" for v in nw['px_that_differ_by_pair'].values()) + "; upright " + '; '.join(f"{v:,}" for v in nu['px_that_differ_by_pair'].values()) + "). "
             f"WHERE: every px that differs lies in one box about the gate (wide: columns {nw['box_of_all_that_differs'][0]} to {nw['box_of_all_that_differs'][2] - 1}, rows {nw['box_of_all_that_differs'][1]} to {nw['box_of_all_that_differs'][3] - 1} of {nw['size'][0]}x{nw['size'][1]}; "
             f"upright: columns {nu['box_of_all_that_differs'][0]} to {nu['box_of_all_that_differs'][2] - 1}, rows {nu['box_of_all_that_differs'][1]} to {nu['box_of_all_that_differs'][3] - 1}). "
             f"THE IRON, read on each still by its lowest rail: as it was columns {nw['iron']['before']['columns'][0]} to {nw['iron']['before']['columns'][1]} wide and {nu['iron']['before']['columns'][0]} to {nu['iron']['before']['columns'][1]} upright; "
             f"cut {nw['iron']['cut']['columns'][0]} to {nw['iron']['cut']['columns'][1]} and {nu['iron']['cut']['columns'][0]} to {nu['iron']['cut']['columns'][1]}" + (": where the cut reads shorter, a weed of the wall stands before the rail's end (the px between the two readings are green: " + '; '.join(f"{w_} {k} {v['px']} px, green share {v['green_share']}" for w_, d_ in (('wide', nw), ('upright', nu)) for k, v in d_['rail_read_short_behind_a_weed'].items()) + "), the rail itself is as long" if nw['rail_read_short_behind_a_weed'] or nu['rail_read_short_behind_a_weed'] else ": the same columns") + "; "
             f"its lowest rail's lowest row is {nw['iron_lowest_row_lower_px']} px LOWER in the wide window and {nu['iron_lowest_row_lower_px']} px lower on the upright phone. The stills of a window hold one tick, one rider, one view, as many bodies and as many pictures drawn (STATED by the page's state). "
             f"THE COUNT under the piers' outer sides (make.py, joint_facts, on the made run): {numbers['joint']['columns_px']} dark upright columns."),
            common[1],
            ('THE TREE AND THE PROOF', tree),
        ]
        title = "Dusk Knight: land 1, TWENTY-FIRST SHEET: THE LOWER WALL'S GATE CUT AS A WAY THROUGH THE WALL: as it was beside as it is cut: the wide window and the upright phone"
        name, jname = "Dusk Knight - Working - The lower gate cut as a way through the wall, as it was beside as it is cut - twenty-first sheet", 'twenty-first-sheet.json'
    legend += [
        ('THE MARGINS', f"Each panel is a box of its still at 100 percent, not scaled: {BOX['w']} px about the iron's middle column as it was, {BOX['over']} px over and {BOX['under']} px under the iron's lowest row as it was (where the still ends sooner, the box ends on the still's last row and is as high). The ticks at the first panel of a window: the first and the last row in which a still differs from it, "
         f"and the iron's lowest row as it was. Under each panel one cut at 200 percent, nearest px: {CUT['w']} px about the same column, {CUT['over']} px over and {CUT['under']} px under that row"
         + (" (it holds every px that differs in both windows)" if nw['all_that_differs_in_the_cut_at_200'] and nu['all_that_differs_in_the_cut_at_200'] else " (the 100 percent box holds every px that differs; the 200 percent cut is the gate's middle)") + ". The columns and rows of each are written over the row."),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    n = len(NAMES)
    pad, margin, gap = 28, 200, 14
    W = pad + margin + n * BOX['w'] + (n - 1) * gap + pad
    text_w = W - 2 * pad
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. No new take: the cut is by script from the kept working take."
    bh = BOX['over'] + BOX['under']
    ch = (CUT['over'] + CUT['under']) * 2
    height = pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + 2 * (62 + 46 + bh + 24 + ch + 26) + 90 + 2 * pad
    sheet = Image.new('RGB', (W, height), PAPER)
    dr = ImageDraw.Draw(sheet)
    y = p7.head(dr, pad, pad, title, under, text_w)
    y = p7.lay_legend(dr, legend, pad, y, text_w) + 20
    for w in WINDOWS:
        got, b, cut, box, iron = panels[w]
        nwn = numbers['windows'][w]
        dr.text((pad, y), f"{p7.TITLES[w]} {nwn['size'][0]}x{nwn['size'][1]}: tick {nwn['tick']}", font=font(22, True), fill=INK)
        dr.text((pad, y + 30), f"at 100% columns {b[0]} to {b[2]}, rows {b[1]} to {b[3]}; at 200% columns {cut[0]} to {cut[2]}, rows {cut[1]} to {cut[3]}", font=font(17), fill=INK)
        y += 62
        x = pad + margin
        for nm in NAMES:
            for i, line in enumerate(wrap(dr, S['title'][nm], font(17, True), BOX['w'])[:2]): dr.text((x, y + i * 21), line, font=font(17, True), fill=INK)
            x += BOX['w'] + gap
        y += 46
        x = pad + margin
        for nm in NAMES:
            sheet.paste(got[nm][2].crop(b), (x, y))
            if nm == 'before':
                p7.ticks(dr, x, y, [(box[1] - b[1], 'first row a still differs in', INK), (box[3] - 1 - b[1], 'last row a still differs in', INK), (iron['before']['lowest_row'] - b[1], "the iron's lowest row", RED)], size=13)
            x += BOX['w'] + gap
        y += bh + 24
        x = pad + margin
        for nm in NAMES:
            c = got[nm][2].crop(cut)
            sheet.paste(c.resize((c.width * 2, c.height * 2), Image.NEAREST), (x, y))
            x += BOX['w'] + gap
        dr.text((pad, y + 4), "at 200 percent,", font=font(15), fill=DIM); dr.text((pad, y + 24), "nearest px", font=font(15), fill=DIM)
        y += ch + 26
    for i, line in enumerate(wrap(dr, p7.CLOSING, font(21, True), text_w)): dr.text((pad, y + 8 + i * 28), line, font=font(21, True), fill=INK)
    out = p7.save(sheet, name, numbers, jname)
    print(json.dumps(out))


if __name__ == '__main__':
    main()
