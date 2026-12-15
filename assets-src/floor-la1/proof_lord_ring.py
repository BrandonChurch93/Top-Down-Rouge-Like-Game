#!/usr/bin/env python3
"""assets-src/floor-la1/proof_lord_ring.py: ONE LORD'S LOCKED RING DRAWN TWICE AT ONE TICK, WITHOUT THE RING AND WITH IT
(row O244 of work/OWED.md; the lead's fb78 and fb79 of Dec 12, 2026: "one lords ring drawn twice from the tree ..., once
without the ring and once with it, on the pack of today, said on the leaf to be a WORKING LOOK and naming its pack").

  python3 -B assets-src/floor-la1/proof_lord_ring.py <the folder of the stills> <the full sha the maker was told> <the full sha of the head laid at the ride> [<the window>]

THE WINDOW is the iPad's where none is named (the first sheet, the lead's fb79). Another window (the lead's fb87 of
Dec 12, 2026: "one pair of the same kind on an upright phone") is named by its name in config/showcase.json: its
pictures, its record and its two texts carry the window in their names, and the iPad's are not touched.

THE STILLS ARE THE DEV PAGE'S PICTURE OF THE BUILD'S OWN SCENE (tests/world/floors/dev/lord-ring-still.mjs: the real
rules ridden to a lord's standing wall, the page from the source, the pack as it lies under public/assets/ on the seat),
made by the call its FACTS file holds in `made`. BOTH are of ONE tick of ONE tree: WITHOUT is the game's own painter of
the ground handed a copy of the ground's item with its lord's ring taken off; WITH is the game's own painter as the game
names it. This script draws nothing of the floor: it cuts the stills. It finds where the two differ px by px, ASSERTS
that no place where they differ begins farther outside the ring's line than OVER_L (the ring the rules held, by the view
FACTS gives; a tuft is taken when its BOX reaches inside the ring: src/world/floors/layout.ts, inRing), and lays each place
where they differ at the stills' own px and enlarged, each px laid whole, not smoothed. The two whole stills go beside
the sheet as pictures of their own (JPG at the stills' own px). It writes proof/lord-ring-sheet.json. The stills are not
in the tree: the record holds the call that makes them, the tree, the pack's record and each still's sha256, and the
script stops where a still is not the one FACTS names. IT REMOVES NOTHING: where pictures of this sheet lie in proof/
already it stops and names them.
LORD_RING_OUT, LORD_RING_HERE: another folder to write to and to stand in, for a trial outside the tree."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
from PIL import Image, ImageChops, ImageDraw

HERE = os.environ.get('LORD_RING_HERE') or os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
import proof35 as p35      # noqa: E402

MARK = "a lord's locked ring without and with the ring"
FILE_MARK = "one lords locked ring without and with the ring"   # the files' names: no apostrophe, no comma
RECORD = 'lord-ring-sheet.json'
FACTS = 'FACTS-lord-ring-top.json'
WINDOW = 'ipad'                   # the window where none is named
SAID = {'ipad': '', 'phoneUpright': ' on the upright phone', 'phoneSideways': ' on the phone held sideways', 'wide': ' in the wide window'}   # a window's words in a title and a file's name
CELL = 24                         # px: two px that differ and lie in touching cells of this side are one place
EDGE = 14                         # px of the field round a place
TIMES = 4                         # the enlarged panels: each px laid so many times each way
PLAN_W = 700                      # the width in px of each of the two small plans (the ring's box made smaller, to say where the places lie)
RING = (255, 40, 200)             # the boxes of the places on the small plans
WHOLE_Q = 90                      # the JPEG quality of the whole stills beside the sheet
ROW_W = 1500                      # the most px a row of panels takes before the next row begins
OVER_L = 1.0                      # the script's own bound, no number of the game: how far outside the ring's line a place may begin
LEAST_W = 96                      # px: a true-size panel is laid on paper at least so wide, that its label is not laid over its neighbour's


def sha256(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def places(a, b):
    """The boxes where two pictures of one size differ: the px that differ, gathered by touching cells of CELL px."""
    diff = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v else 0)
    W, H = diff.size
    px = diff.load()
    cells = {}
    for y in range(H):
        for x in range(W):
            if px[x, y]:
                c = cells.setdefault((x // CELL, y // CELL), [x, y, x, y, 0])
                c[0], c[1], c[2], c[3], c[4] = min(c[0], x), min(c[1], y), max(c[2], x), max(c[3], y), c[4] + 1
    out, left = [], set(cells)
    while left:
        stack, box = [left.pop()], None
        while stack:
            k = stack.pop()
            c = cells[k]
            box = list(c) if box is None else [min(box[0], c[0]), min(box[1], c[1]), max(box[2], c[2]), max(box[3], c[3]), box[4] + c[4]]
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    n = (k[0] + dx, k[1] + dy)
                    if n in left: left.remove(n); stack.append(n)
        out.append({'px': [box[0], box[1], box[2] + 1, box[3] + 1], 'px_that_differ': box[4]})
    return sorted(out, key=lambda p: (p['px'][1], p['px'][0]))


def main():
    stills_dir, tree, head = sys.argv[1], sys.argv[2], sys.argv[3]
    window = sys.argv[4] if len(sys.argv) > 4 else WINDOW
    assert window in SAID, ('a window this script has no words for', window)
    tail, own = SAID[window], ('' if window == WINDOW else '-' + window)
    file_mark = FILE_MARK + tail
    assert len(tree) == 40 and len(head) == 40, 'two full shas: the tree the maker was told, the head laid at the ride'
    facts = json.load(open(os.path.join(stills_dir, FACTS)))
    assert facts['tree'] == tree, ('FACTS names another tree', facts['tree'])
    s = next(x for x in facts['stills'] if x['window'] == window)
    assert s['theSameBytesWhenDrawnWithTheRingAgain'] and s['theTwoDiffer'], 'the stills are not a pair'
    pics = {}
    for word in ('without', 'with'):
        path = os.path.join(ROOT, s['stills'][word]['file'])
        assert os.path.dirname(os.path.abspath(path)) == os.path.abspath(stills_dir), ('the still does not lie in the folder named', path)
        assert sha256(path) == s['stills'][word]['sha256'], ('the still is not the one FACTS names', path)
        pics[word] = Image.open(path).convert('RGB')
        assert pics[word].size == (s['width'], s['height'])
    W, H = s['width'], s['height']
    v, ring = s['view'], s['ring']
    per = v['pxPerL']
    assert abs(per - W / v['w']) < 0.02 and abs(per - H / v['h']) < 0.02, ('the view is not square in px', per, W / v['w'], H / v['h'])
    cx, cy, rpx = (ring['x'] - (v['x'] - v['w'] / 2)) * per, (ring['y'] - (v['y'] - v['h'] / 2)) * per, ring['r'] * per
    found = places(pics['without'], pics['with'])
    assert found, 'the two stills do not differ'
    for p in found:
        x0, y0, x1, y1 = p['px']
        p['its_farthest_corner_from_the_rings_middle_L'] = round(max(((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 for x in (x0, x1) for y in (y0, y1)) / per, 3)
        p['its_nearest_point_to_the_rings_middle_L'] = round((max(abs((x0 + x1) / 2 - cx) - (x1 - x0) / 2, 0) ** 2 + max(abs((y0 + y1) / 2 - cy) - (y1 - y0) / 2, 0) ** 2) ** 0.5 / per, 3)
        p['begins_outside_the_rings_line_by_L'] = round(max(p['its_nearest_point_to_the_rings_middle_L'] - ring['r'], 0), 3)
        assert p['begins_outside_the_rings_line_by_L'] < OVER_L, ('the two stills differ at a place far outside the ring', p)
    outside = [(n + 1, p) for n, p in enumerate(found) if p['begins_outside_the_rings_line_by_L'] > 0]
    below = round(max(cy + rpx - H, 0) / per, 2)
    past = {'left': round(max(rpx - cx, 0) / per, 2), 'right': round(max(cx + rpx - W, 0) / per, 2), 'upper': round(max(rpx - cy, 0) / per, 2)}
    box = (max(0, int(cx - rpx) - 40), max(0, int(cy - rpx) - 40), min(W, int(cx + rpx) + 40), min(H, int(cy + rpx) + 40))

    def plan(word):
        c = pics[word].crop(box)
        f = PLAN_W / c.width
        small = c.resize((PLAN_W, round(c.height * f)), Image.LANCZOS)
        dr = ImageDraw.Draw(small)
        for n, p in enumerate(found):
            x0, y0, x1, y1 = p['px']
            dr.rectangle([round((x0 - EDGE - box[0]) * f), round((y0 - EDGE - box[1]) * f), round((x1 + EDGE - box[0]) * f), round((y1 + EDGE - box[1]) * f)], outline=RING, width=2)
            dr.text((round((x0 - EDGE - box[0]) * f) + 3, round((y0 - EDGE - box[1]) * f) - 14), str(n + 1), fill=RING)
        return small

    def cut(word, p, times):
        x0, y0, x1, y1 = p['px']
        c = pics[word].crop((max(0, x0 - EDGE), max(0, y0 - EDGE), min(W, x1 + EDGE), min(H, y1 + EDGE)))
        if times != 1: return c.resize((c.width * times, c.height * times), Image.NEAREST)
        if c.width >= LEAST_W: return c
        paper = Image.new('RGB', (LEAST_W, c.height), p35.p25.PAPER); paper.paste(c, (0, 0))
        return paper

    rows, row, wide = [], [], 0
    for n, p in enumerate(found):
        pair = [(f"place {n + 1}, px {p['px'][0]},{p['px'][1]} to {p['px'][2]},{p['px'][3]}: WITHOUT, {TIMES * 100} PERCENT", cut('without', p, TIMES), []), (f"place {n + 1}: WITH, {TIMES * 100} PERCENT", cut('with', p, TIMES), [])]
        w = sum(c.width for _, c, _ in pair) + 28
        if row and wide + w > ROW_W: rows.append(row); row, wide = [], 0
        row += pair; wide += w
    if row: rows.append(row)
    true_rows, row, wide = [], [], 0
    for n, p in enumerate(found):
        pair = [(f"{n + 1}: WITHOUT", cut('without', p, 1), []), (f"{n + 1}: WITH", cut('with', p, 1), [])]
        w = sum(c.width for _, c, _ in pair) + 28
        if row and wide + w > ROW_W: true_rows.append(row); row, wide = [], 0
        row += pair; wide += w
    if row: true_rows.append(row)
    blocks = [
        (f"THE RING IN BOTH STILLS, made smaller (pink: the {len(found)} places where the two differ)", [[
            (f"WITHOUT THE RING (the ring taken off a copy of the ground's item): {s['stills']['without']['file']}, made smaller: for the place alone, not for the paint", plan('without'), []),
            (f"WITH THE RING (the game's own painter as the game names it): {s['stills']['with']['file']}, made smaller: for the place alone, not for the paint", plan('with'), []),
        ]]),
        (f"EACH PLACE AT TRUE SIZE, {EDGE} px of the field around: WITHOUT, then WITH", true_rows),
        (f"EACH PLACE AT {TIMES * 100} PERCENT, not smoothed: WITHOUT, then WITH", rows),
    ]
    # A block's heading is laid in one line by the house's page: it stops here where one would run off the sheet.
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    text_w = max(sum(c.width for _, c, _ in r) + 14 * (len(r) - 1) for _, rs in blocks for r in rs)
    for heading, _ in blocks: assert probe.textlength(heading, font=p35.p25.font(23, True)) <= text_w, ('a heading runs off the sheet', heading, text_w)
    proof = os.environ.get('LORD_RING_OUT') or os.path.join(HERE, 'proof')
    lying = sorted(f for f in os.listdir(proof) if f.startswith(f"Dusk Knight - Working - {file_mark} - "))
    if lying: sys.exit('pictures of this sheet lie in the folder already and this script removes nothing: take them out by their whole paths first: ' + '; '.join(lying))
    fault = open(os.path.join(proof, f'lord-ring-faults{own}.txt')).read().strip()
    saw = open(os.path.join(proof, f'lord-ring-seen{own}.txt')).read().strip()
    numbers = {'made_by': 'assets-src/floor-la1/proof_lord_ring.py', 'the_tree_the_maker_was_told': tree, 'the_head_laid_at_the_ride': head, 'the_grounds_item_at_the_painter': s['theGroundsItemAtThePainter'], 'the_lords_row': s['theLordsRow'],
               'the_fight': {k: s['fight'][k] for k in ('stage', 'phase', 'card', 'step', 'ended')}, 'kept_alive': s['keptAlive'], 'way': facts['way'], 'the_tree_was_said_by': facts['treeSaidBy'], 'the_floors_files_as_served': facts['served'], 'the_stills_were_made_by': facts['made'],
               'the_pack': facts['pack'], 'seed': facts['seed'], 'level': s['level'], 'browser': facts['browser'], 'drawing': facts['drawing'], 'window': window, 'size': [W, H], 'tick': s['tick'],
               'the_wall_has_stood_ticks': s['wallStoodTicks'], 'ring': ring, 'view': v, 'px_per_L': round(per, 4), 'the_rings_middle_px': [round(cx, 1), round(cy, 1)], 'the_rings_radius_px': round(rpx, 1),
               'stills': s['stills'], 'pictures_fewer_with_the_ring': s['picturesFewerWithTheRing'], 'cell_px': CELL, 'edge_px': EDGE, 'times': TIMES, 'places_where_the_two_differ': found,
               'px_that_differ': sum(p['px_that_differ'] for p in found), 'over_L': OVER_L, 'places_that_begin_outside_the_rings_line': [n for n, _ in outside], 'the_ring_runs_below_the_still_by_L': below, 'pages': []}
    if any(past.values()): numbers['the_ring_runs_past_the_stills_other_edges_by_L'] = past
    if window != WINDOW:
        first = json.load(open(os.path.join(HERE, 'proof', RECORD)))
        assert first['the_floors_files_as_served'] == facts['served'], ("the floor's files are not the files of the iPad's ride", first['the_floors_files_as_served'], facts['served'])
        assert first['the_pack']['sha256'] == facts['pack']['sha256'], ("the pack is not the pack of the iPad's ride", first['the_pack'], facts['pack'])
        numbers['the_first_sheets_window_and_tick'] = [first['window'], first['tick']]
    out_said = ('Begin outside the line: ' + '; '.join(f"place {n}, {q['px_that_differ']} px, {q['begins_outside_the_rings_line_by_L']} L outside" for n, q in outside) + '. ') if outside else 'None begins outside the line. '
    at = s['theGroundsItemAtThePainter']
    legend = [
        ('A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS, AND ITS WHOLE QUESTION', "A WORKING LOOK, NOT APPROVED, of the lead's working pick of Dec 12, 2026 (fb78) for row O244: inside a lord's locked ring the small stones and the flowers are not drawn; the paving and the wear stay; the bed stays as it is. "
         "Its undo is the narrower reading: the small stones alone. ONE LORD'S RING DRAWN TWICE AT ONE TICK FROM ONE TREE: WITHOUT is the floor as it lies while no ring is locked (the before); WITH is what the game draws while the ring is locked (the after). "
         "THE QUESTION OF THIS SHEET: with the small stones and the flowers gone from inside the wall, does the ring's ground read as a cleared place, or as a floor with holes in it?"),
        ('WHICH TREE AND WHICH PACK', f"THE TREE: the maker was told {tree} by its call, which types no git. THE HEAD LAID AT THE RIDE was {head}"
         + (("" if head == tree else f", which is {tree} and ONE new test file over it that the ride does not read (tests/world/floors/reading-key-tufts.test.ts)")
            + ", WITH TWO DEV FILES UNCOMMITTED OVER IT at the ride (tests/world/floors/dev/block.ts, three functions more: groundRing, groundWatch, groundSaw; tests/world/floors/dev/lord-ring-still.mjs, new). " if window == WINDOW else
            f", with nothing uncommitted (STATED by the builder: git status read before the ride and after it, no line). It is the head that holds the iPad's sheet: over {tree} it moves no file of src/ (STATED by the builder from git's list of the paths between the two). "
            f"MEASURED here: the floor's three files were served with the same sha256 as at the iPad's ride, and the pack's record is the same ({RECORD} of the iPad's sheet, read beside this one). ")
         + f"The floor's three files as the ride served them, sha256: {'; '.join(f'{k} {val}' for k, val in facts['served'].items())}. "
         f"THE PACK IS THE PACK OF TODAY ON THIS SEAT, NOT THE SHEETS' NEXT PACK: {facts['pack']['folder']} as it lay, asked at {facts['pack']['asked']}; its record {facts['pack']['record']}, sha256 {facts['pack']['sha256']}. "
         "It holds no joint of row O2869: the paving in these stills is the paving before that row's cut. "
         "THE BEFORE IS NOT A RIDE OF THE COMMIT BEFORE THE CURE: it is the no-ring drawing of the same tree, which tests/world/floors/lord-ring-tufts.test.ts holds in its first clause to be the floor as the commit 4c02921ce5b378504ca09a0538bee3ea18a66bf6 laid it."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. The grass, the paving, the stones, the flowers, the wall, the knight and the lord are generated pictures as the game holds them. "
         "THIS SHEET DRAWS NOTHING: every panel is a cut of a still, and the pink boxes and their numbers on the small plans are the script's."),
        ('MEASURED BY THIS SCRIPT, AND WHAT IT DID NOT MEASURE', f"The stills were made by `{facts['made']}`: the page from the source, no built site; drawing: {facts['drawing']}, browser {facts['browser']}; seed {facts['seed']}, level {s['level']} (the lord's level of the first land by the data), the window {window}, {W} by {H} px. "
         f"AT THE PICTURE (the rules' own state): tick {s['tick']}; the ring locked, its middle at {ring['x']}, {ring['y']} L, its radius {ring['r']} L; the wall has stood {s['wallStoodTicks']} ticks; {round(per, 3)} px a length. "
         f"The maker drew WITH, WITHOUT and WITH again at that one tick: the first and the third are the same bytes (asserted by the maker), so the two stills differ by the ring alone. "
         f"WITH holds {s['picturesFewerWithTheRing']} pictures fewer than WITHOUT. The two stills differ in {sum(p['px_that_differ'] for p in found)} px, gathered into {len(found)} places; none begins farther outside the ring's line than {OVER_L} L, the script's own bound (asserted; a tuft is taken when its BOX reaches inside the ring: src/world/floors/layout.ts, inRing). "
         + out_said
         + f"WHAT THE SCENE HANDED THE PAINTER at that tick (the maker's watch of the game's own painter): the ring {json.dumps(at['item']['ring'])}; the rules' role \"{at['role']}\", stage \"{at['stage']}\", locked {str(at['locked']).lower()}. "
         + f"THE FIGHT: {s['fight']['stage']}, phase {s['fight']['phase']}, card {s['fight']['card']}, step {s['fight']['step']}; the level's two fights before it ended {json.dumps(s['fight']['ended'])}; the lord's row of the level's data: {json.dumps(s['theLordsRow'])}. "
         + (f"THE STILL DOES NOT HOLD THE WHOLE RING: the view follows the knight, and the ring's lowest {below} L lie below the still's lower edge. " if below else ("" if any(past.values()) else "The whole ring lies in the still. "))
         + (("THE STILL DOES NOT HOLD THE WHOLE RING: " if not below else "ALSO: ") + "the ring runs past the still's " + '; '.join(f"{k} edge by {val} L" for k, val in past.items() if val) + ". " if any(past.values()) else "")
         +          "NOT MEASURED: how the ring reads in motion; any other lord, level or seed; " + ("the phone's windows" if window == WINDOW else "the other windows but the iPad's, which has a sheet of its own") + "; the closer view a level starts in on another window."),
        ('THE MARGINS', f"TRUE SIZE is the stills' own px, nothing resized. An enlarged panel lays each px {TIMES} by {TIMES}, not smoothed. The small plans are made smaller and say the place alone. "
         "The two whole stills lie beside this sheet as JPGs at the stills' own px. ONE tick of ONE ride of ONE lord on ONE level; the knight is kept alive by the rules' own test switch and steered by the page's rider, so where he and the lord stand is the ride's, not a player's. "
         "The drawing is the browser's software drawing, as every still of this build; a phone's own chip may smooth a little differently: UNKNOWN."),
        ('WHAT IS SEEN', saw),
    ]
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. A WORKING LOOK of a working pick. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")
    p35.OUT = proof
    title = f"Dusk Knight - Working - {MARK}{tail}, one tick drawn twice on the pack of today"
    p35.page(title, under, legend, blocks, f"Dusk Knight - Working - {file_mark}", numbers)
    numbers['the_whole_stills'] = {}
    for word in ('without', 'with'):
        whole = f"Dusk Knight - Working - {file_mark} - the whole still {word.upper()} the ring - {W}x{H}.jpg"
        pics[word].save(os.path.join(p35.OUT, whole), quality=WHOLE_Q, subsampling=0)
        assert os.path.getsize(os.path.join(p35.OUT, whole)) < 3_000_000, 'a whole still is too heavy for a proof picture'
        numbers['the_whole_stills'][word] = {'file': whole, 'of': s['stills'][word]['file'], 'jpeg_quality': WHOLE_Q, 'bytes': os.path.getsize(os.path.join(p35.OUT, whole))}
    json.dump(numbers, open(os.path.join(p35.OUT, RECORD if window == WINDOW else f'lord-ring-sheet{own}.json'), 'w'), indent=1)
    print(json.dumps({k: val for k, val in numbers.items() if k not in ('stills', 'view')}, indent=1))


if __name__ == '__main__':
    main()
