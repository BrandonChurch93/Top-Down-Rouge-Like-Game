"""The thirty-first sheet: THE FALLEN BLOCK OF LAND 1'S GARGOYLE AS ONE CHUNK THAT FELL, A WORKING LOOK (the lead's
ruling of Dec 5, 2026, 5:15 AM MT on the twenty-ninth sheet: "ONE take more before any build: ONE CHUNK THAT FELL ...
The cracked piece is the SAME chunk with the crack. The sheet as this one, with the block ONCE inside a fight's marks
(a ring and a lane over it, stand-ins said) so I see it among them"; "the corner-gone piece left out"; "The heaps read
as rubble and may stay"). NOTHING OF IT IS IN THE GAME.
  python3 assets-src/walls-la1/proof29.py <main's full sha> "<what is seen>" "<a fresh eye would fault>"
Reads the stills of tests/world/floors/dev/block-still.mjs (out/work/floors/block/, FACTS.json) and the working cut of
block.py (out/work/floors/block-src/). This script changes no pixel of a still but the 300 percent panels' tripling
(nearest pixel) and the JPEG's own loss (quality 92).
IT PROVES BEFORE IT WRITES, for each window (the first four as proof27.py, whose reading it calls):
  - every still of the window is one tick and one view, with no shake;
  - the still of each of the five pieces is not equal pixel for pixel to the still without a block, and no two of the
    five are equal;
  - THE BLOCK IS READ BACK FROM THE DRAWN PICTURE (the px that differ from the still without it, the block laid with
    no shadow): in the rows the cut reads its body in (block.py, BODY_ROWS), it is as wide as the solid the rules
    raise and its middle stands over the place the page laid the solid at;
  - the shadow is read back as what differs between the block with it and without;
  - THE MARKS ARE READ BACK FROM THE DRAWN PICTURE: the still with the two marks and no block is not equal to the still
    without either; the still with the marks and the block is not equal to the marks alone, and what differs lies
    about the place the block was laid at; on the row of that place the drawn marks cover the place; and what the
    block's own px (read with no mark) show under the marks is not what they show without them, which says whether
    the marks are drawn over the block or under it.
It writes proof/thirty-first-sheet.json beside the pages."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof27 as p27  # noqa: E402
from proof import OUT  # noqa: E402

STILLS = p27.STILLS
CUT = p27.CUT
TAKE = os.path.join(HERE, 'original/fallen_chunk_t1.png')
HEAP_TAKE = os.path.join(HERE, 'original/fallen_block_t1.png')
CLAWS = p27.CLAWS
MODEL = 'gpt_image_2_6_sunburst'
DIFFER = p25.DIFFER
ZOOM = 3
# The script's own: how far from the place (in the block's radius) a px the block changes under the marks may lie.
ABOUT_R = 3
PIECES = (('block_whole', 'THE CHUNK as it lands'), ('block_cracked', 'THE SAME CHUNK, cracked'),
          ('heap_chunks', 'SHATTERED: chunks'), ('heap_stones', 'SHATTERED: stones'), ('heap_grit', 'SHATTERED: grit'))
p27.PIECES = PIECES
for win, more in (('wide', {'marks': (7.7, 4.4, 1.4, 6.1), 'marksnear': (1.3, 1.3, 1.3, 1.0)}), ('phoneUpright', {'marks': (7.7, 4.3, 1.4, 7.7), 'marksnear': (1.3, 1.3, 1.3, 1.0)})):
    p27.PANELS[win].update(more)
PANELS = p27.PANELS
WINDOWS = p27.WINDOWS


def marks(r):
    """The block once inside a fight's marks, read back from the drawn picture."""
    row = r.rows['marks-block']
    assert row['laid']['marks'] == 2 and r.rows['marks-bare']['laid']['marks'] == 2 and row['counts']['items'] == 1 and r.rows['marks-bare']['counts']['items'] == 0
    at = row['lay'][0]
    assert at['show'] == 'block_cracked' and at['x'] == r.rows['block_cracked']['lay'][0]['x'] and at['y'] == r.rows['block_cracked']['lay'][0]['y'], 'the same place as the cracked chunk alone'
    cx, cy = r.px(at['x'], at['y'])
    rad = row['laid']['r'] * r.k
    drawn, d_marks = r.differ('marks-bare', 'bare')
    under, d_block = r.differ('marks-block', 'marks-bare')
    ys, xs = np.nonzero(under)
    assert len(xs) and np.hypot(xs - cx, ys - cy).max() <= ABOUT_R * rad, (r.win, 'the block under the marks lies about its place')
    # On the row of the place: the run of marked px that holds the place.
    line = drawn[int(round(cy))]
    assert line[int(round(cx))], (r.win, 'the marks cover the place')
    x0 = x1 = int(round(cx))
    while x0 > 0 and line[x0 - 1]: x0 -= 1
    while x1 < len(line) - 1 and line[x1 + 1]: x1 += 1
    # The block's own px, read with no mark; what they show under the marks.
    own, _ = r.differ('block_cracked', 'bare')
    a, b = r.pic('marks-block').astype(np.int16), r.pic('block_cracked').astype(np.int16)
    tinted = (np.abs(a - b).max(axis=2) > DIFFER) & own
    over = int(tinted.sum()) / int(own.sum())
    return {'place_px': [round(cx, 1), round(cy, 1)], 'the_pages_marks': row['marks'], 'px_the_marks_change_with_no_block': d_marks, 'px_the_block_changes_under_the_marks': d_block,
            'the_block_under_the_marks_box_px': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1],
            'marked_run_on_the_places_row_px': [x0, x1 + 1], 'marked_run_L_left_and_right_of_the_place': [round((cx - x0) / r.k, 3), round((x1 + 1 - cx) / r.k, 3)],
            'the_blocks_own_px': int(own.sum()), 'of_them_changed_by_the_marks': int(tinted.sum()), 'share_changed': round(over, 4),
            'mean_rgb_of_the_blocks_px_alone': [round(float(v), 1) for v in r.pic('block_cracked')[own].mean(axis=0)], 'mean_rgb_of_the_blocks_px_under_the_marks': [round(float(v), 1) for v in r.pic('marks-block')[own].mean(axis=0)]}


def heap_row():
    """The emptiest row of take 9 between its two rows of pieces (the middle of the widest clear band about its middle)."""
    from PIL import Image
    a = np.asarray(Image.open(HEAP_TAKE).convert('RGBA'))[..., 3]
    clear = np.flatnonzero((a > p27.DIFFER * 4).sum(axis=1) == 0)
    clear = clear[(clear > a.shape[0] * 0.3) & (clear < a.shape[0] * 0.8)]
    runs = np.split(clear, np.flatnonzero(np.diff(clear) > 1) + 1)
    best = max(runs, key=len)
    assert len(best) > 0
    return int(best[len(best) // 2])


def main():
    main_sha, seen, fault = sys.argv[1], sys.argv[2], sys.argv[3]
    facts = json.load(open(os.path.join(STILLS, 'FACTS.json')))
    assert facts['pieces'] == [p for p, _ in PIECES]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', main_sha, 'HEAD').returncode == 0, 'the tree does not hold the main named'
    assert p25.git('merge-base', '--is-ancestor', main_sha, facts['tree']).returncode == 0, "the stills' tree does not hold the main named"
    moved = p25.git('diff', '--name-only', facts['tree'], here, '--', 'src', 'assets-src', 'pipeline').stdout.split()
    moved = [m for m in moved if not m.startswith('assets-src/walls-la1/proof') and not m.startswith('assets-src/walls-la1/block') and m not in ('assets-src/walls-la1/RECIPE.md',)]
    assert not moved, moved
    short = main_sha[:8]
    cut = json.load(open(os.path.join(CUT, 'block.json')))
    part = json.load(open(os.path.join(CUT, 'part.json')))
    from PIL import Image
    sizes = [Image.open(os.path.join(CUT, f['file'])).size for f in part['frames']]
    game = {'pictures': len(sizes), 'bytes_of_the_png_files': sum(os.path.getsize(os.path.join(CUT, f['file'])) for f in part['frames']), 'bytes_of_picture_memory': sum(w * h * 4 for w, h in sizes)}
    life = p25.setting('skylord.block_life_s')
    numbers = {'made': 'python3 assets-src/walls-la1/proof29.py', 'tree': here, 'stills_tree': facts['tree'], 'main': main_sha, 'browser': facts['browser'], 'drawing': facts['drawing'], 'stills_made': facts['made'], 'alpha': facts['alpha'], 'seed': facts['seed'],
               'cut': {k: v for k, v in cut.items() if k != 'pieces'}, 'pieces': cut['pieces'], 'for_the_game': game, 'differ_over': DIFFER, 'way': facts['way'], 'marks': facts['marks'], 'windows': {}, 'pages': [], 'seen': seen, 'fault': fault}
    rides = {}
    for win in PANELS:
        rides[win] = p27.Ride(facts['facts'], win)
        n = p27.measure(rides[win], cut)
        n['the_five_differ_two_by_two'] = n.pop('the_six_differ_two_by_two')
        n['marks'] = marks(rides[win])
        mask, d = rides[win].differ('block_whole', 'block_cracked')
        n['block_cracked']['px_that_differ_from_the_chunk_whole'] = {'any': d, 'over_the_threshold': int(mask.sum())}
        numbers['windows'][win] = n

    def said(win):
        n = numbers['windows'][win]; b = n['block_whole']['read_back']; s = n['block_whole']['shadow_read_back']; m = n['marks']
        return (f"{n['px_per_L']} px a L; each of the five pieces differs from the still without a block (the chunk {n['block_whole']['px_that_differ_from_no_block']} px, cracked {n['block_cracked']['px_that_differ_from_no_block']}, "
                f"chunks {n['heap_chunks']['px_that_differ_from_no_block']}, stones {n['heap_stones']['px_that_differ_from_no_block']}, grit {n['heap_grit']['px_that_differ_from_no_block']}) and no two of the five are equal; the cracked chunk differs from the whole one in {n['block_cracked']['px_that_differ_from_the_chunk_whole']['over_the_threshold']} px by more than the threshold; "
                f"THE CHUNK'S BODY, read on the still in the rows the cut reads it in, is {b['body_wide_px']} px = {b['body_wide_L']} L wide; the rules' solid is {b['the_rules_solid_across_L']} L = {b['the_rules_solid_across_px']} px across (the page laid a radius of {n['the_pages_radius_L']} L); "
                f"its middle stands at {b['body_middle_px']} px, the place at {b['the_place_px'][0]} px; the picture whole is {b['picture_wide_L']} L wide and {b['picture_tall_L']} L tall, {b['picture_over_the_place_L']} L over the place and {b['picture_under_the_place_L']} L under it; "
                f"the shadow, read as what differs with it, is {s['wide_L']} L wide ({s['px_that_differ']} px differ). THE MARKS, read back: the two marks alone change {m['px_the_marks_change_with_no_block']} px of the still without them; the block under them changes {m['px_the_block_changes_under_the_marks']} px more, all within {ABOUT_R} radii of its place; "
                f"on the row of the place the marked run (the lane and the band together) reaches {m['marked_run_L_left_and_right_of_the_place'][0]} L to its left and {m['marked_run_L_left_and_right_of_the_place'][1]} L to its right; of the block's own {m['the_blocks_own_px']} px (read with no mark) {m['of_them_changed_by_the_marks']} show another colour under the marks "
                f"(mean {m['mean_rgb_of_the_blocks_px_alone']} alone, {m['mean_rgb_of_the_blocks_px_under_the_marks']} under them): THE MARKS ARE DRAWN OVER THE BLOCK on this tree")

    nw = numbers['windows']
    pcs = cut['pieces']
    mk = facts['marks']
    for win in PANELS: assert nw[win]['marks']['share_changed'] > 0.5, (win, nw[win]['marks']['share_changed'])
    legend = [
        ('WHAT THIS IS', "NOTHING OF THIS IS IN THE GAME. THE BATTLEMENT GARGOYLE'S FALLEN BLOCK of land 1 (level 4, LA1.4) AS ONE CHUNK THAT FELL, the second working look, for the lead's word before anything is built. The lead's ruling of Dec 5, 2026, 5:15 AM MT on the twenty-ninth sheet: \"ONE take more before any build: ONE CHUNK THAT FELL: the courses askew to the ground (tilted 20 to 35 degrees), "
         "one corner sunk in with a lip of thrown earth and a few clods at its foot (so no straight dark line ends it on the grass), EN5's cooler grey-violet and green moss, the line round each brick no heavier than the outline of the land's props; the body as wide as the rules' solid, as now. The cracked piece is the SAME chunk with the crack. "
         "The sheet as this one, with the block ONCE inside a fight's marks (a ring and a lane over it, stand-ins said) so I see it among them.\" \"whole on landing; cracked from the step a lane ends at it; the corner-gone piece left out.\" \"chunks, stones, grit at the crash; stones then grit when its life runs out.\" \"The heaps read as rubble and may stay.\""),
        ("THE PLAN'S WORDS (game-plan/boss-cards/LA1-borderland-keep.md; ENEMIES-bosses.md)", "l.104: the gargoyle carries \"a block of masonry carried in its hind claws with rubble falling from it\". l.116, Block Drop: \"release, the block landing in the ring as the damage starts\"; in the rest it \"flies to the ring wall; claws into the stakes; tears a new block free\"; "
         "the mark: \"Landing ring FX6-6 with the block's shadow growing inside it\". l.121: \"a fallen block from Block Drop stays on the floor as a solid stone for `skylord.block_life_s`. When a Swoop lane is drawn through a fallen block, the lane mark ends at the block and the block's face shows a bright crack.\" l.122: \"It crashes into it, the block shatters\". l.124: \"the block never moves ... and a shattered block's pieces do no harm.\" "
         f"l.125: \"1, impact, the block bursting into chunks\". ENEMIES-bosses.md l.444: \"The block stays where it fell as a solid obstacle 1 L across for 6.0 s (`skylord.block_life_s` = 6.0). It is solid to the knight and to helpers on the ground; Fliers pass over it.\" (the data hold {life} s). "
         "THE RULES: a barrier of the field, a circle (src/sim/boss/skylord.ts l.237 to l.245, `raiseBlock`), its radius half the kit card S2's `Strike.across_L` (l.184)."),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"TAKE 11 OF THE WALLS, generated, model {MODEL}: assets-src/walls-la1/original/fallen_chunk_t1.png (the tool's file, bytes untouched; on the last page as it came, beside EN5's block): one chunk twice, whole and cracked; 1 made, 1 kept as a WORKING picture, 0 approved. THE HEAPS are take 9's (original/fallen_block_t1.png, the same model, its lower row; 1 made, 1 kept WORKING, 0 approved), as on the twenty-ninth sheet. "
         f"The walls' takes stand at 11 made, 11 kept as working pictures, 0 approved. BY SCRIPT (assets-src/walls-la1/block.py; no pixel painted): the five pieces cut out, the tool's haze cleaned, scaled to the walls' px a L ({round(cut['pxPerL'], 3)}); THE CHUNK'S BODY IS AS WIDE AS THE RULES' SOLID ({cut['acrossL']} L, read from the data); its ground pivot lies {cut['footFlat']} of the radius over the body's lowest row, as the land's small solids' "
         f"(assets-src/floor-la1/solids.py, FOOT_FLAT); the heaps are scaled as take 9's own blocks were ({round(cut['heapScale'], 4)} of that take; the chunk {pcs['block_whole']['scale']} of take 11). The pieces at the walls' px a L: the chunk {pcs['block_whole']['px'][0]}x{pcs['block_whole']['px'][1]} px, cracked {pcs['block_cracked']['px'][0]}x{pcs['block_cracked']['px'][1]}, the heaps {pcs['heap_chunks']['px'][0]}x{pcs['heap_chunks']['px'][1]}, {pcs['heap_stones']['px'][0]}x{pcs['heap_stones']['px'][1]}, {pcs['heap_grit']['px'][0]}x{pcs['heap_grit']['px'][1]}. "
         f"FOR THE GAME: {game['pictures']} pictures, {game['bytes_of_the_png_files']} bytes as PNG files, {game['bytes_of_picture_memory']} bytes of picture memory. BY CODE (tests/world/floors/dev/block-look.ts, a dev file): one picture over the plan's contact shadow, as every solid of the floors' painter (src/world/floors/solids.ts; look.ts SOLID_SHADOW); a heap lies flat with no shadow. Everything else in the stills is the game's own as the tree packs it."),
        ('THE RIDE AND THE STAND-INS', f"The tree {here}, which holds main {main_sha} (T46 landed); the stills were made on the tree {facts['tree']} with the dev files of this sheet beside it (tests/world/floors/dev/block-still.mjs): the build's own scene on a dev page, each picture drawn at the whole tick (alpha {facts['alpha']}) after the scene was ticked with that state (not by window.game.draw()). "
         f"THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules, seed {facts['seed']}, the cap row `computer`, level {nw['wide']['level']}, the knight kept alive by the rules' own test switch; he rides {facts['way']['rideTicks']} ticks to the right and stands (tick {nw['wide']['tick']}, {nw['wide']['clock_s']} s). "
         "STAND-INS, read back from the drawn picture: NO BODY OF THE GARGOYLE IS IN THE GAME and the scene of this tree lists no barrier of the field, so the scene is shown a COPY of the state whose list of solids holds a round solid of the class `barrier`, of the rules' radius, at each place the sheet wants a block; the scene lists it as an item `solid` of the look `barrier` and the page's painter answers for it. The copy holds no enemy. "
         f"THE MARKS ARE STAND-INS TOO, laid by the page and made by no rule: on one still the copy holds two hazards in their tell, half told ({mk['tellTicks']} ticks before and after): A LANE of the Swoop's own mark word (`stampede`), a box {mk['laneL']} L long and as wide as the block, that ENDS AT THE BLOCK'S PLACE, and A RING BAND of the Call's (`ring`), as wide as the block, its middle {mk['ringFromL']} L under the place, that passes over it. "
         "Their sizes are the page's; THE GAME'S OWN PAINTER OF THE MARKS draws them, wider than the shapes laid, as it draws every mark. Which piece a block wears is the page's switch: under the marks it wears the crack, as a block a lane ends at would."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', f"A px is the block's where it differs from the same still without a block by more than {DIFFER} of 255 in a channel. THE WIDE WINDOW: {said('wide')}. THE UPRIGHT PHONE: {said('phoneUpright')}. NOT MEASURED: the iPad and the sideways phone; the block among the bodies of a fight; anything that moves (the fall, the burst, the fade); the tilt of the courses in degrees (seen, not read)."),
        ('WHAT STANDS OPEN, each with my PICK', "(1) THE MARKS LIE OVER THE BLOCK on this tree (measured above): the block wears the lane's colour and the knight beside it does not. The scene's builder STATES (5:45 AM MT) that its hand-in for T47 lists the block among the bodies by its ground anchor; that hand-in is not in this tree, so it is NOT SHOWN here. PICK: the block is drawn over the marks, as a body is. "
         "(2) THE SCENE'S QUESTION, whether the block thins over the knight behind it: PICK no; the last panels show that he does not reach into its picture from behind at the nearest the rules let him come. (3) A block the rules list as `taken` is drawn as one whose life ran out (stones, then grit). "
         "(4) THE HEAPS are of take 9's warmer stone and their stones are larger than the chunk's bricks: PICK one take more for the three heaps, from this chunk, only on the lead's word; until then they stay. (5) THE WAY IT LANDS (a drop from above, a squash, dust) is not on this sheet: the shadow and the ring are the marks' painter's."),
        ('THE MARGINS', "100 percent panels are the still, not scaled; 300 percent panels are tripled, nearest px. No tick is drawn in a margin of this sheet."),
        ('WHAT IS SEEN', seen),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    short_legend = lambda what: [('THIS PAGE', what + f" The legend, the plan's words, the proof and the faults stand on page 1. NOTHING OF THIS IS IN THE GAME. Take 11 of the walls (the chunk) and take 9's lower row (the heaps), model {MODEL}; each 1 made, 1 kept WORKING, 0 approved; cut by script. The blocks and the two marks are stand-ins laid by the dev page into a copy of the state and read back from the drawn picture. The tree {here} holds main {main_sha}. "
                                  "100 percent panels are the still, not scaled; 300 percent panels are tripled, nearest px.")]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. Nothing of this is built into the game."

    def blocks_of(win):
        r = rides[win]
        knight = (r.f['rider']['x'], r.f['rider']['y'])
        one = r.rows['block_whole']['lay'][0]; one = (one['x'], one['y'])
        per = facts['way']['perRow'][win]
        pieces = [(name, r.cut(p, one, 'piece', ZOOM), []) for p, name in PIECES]
        return [
            (f"{WINDOWS[win]}: THE FIVE PIECES, THE KNIGHT TO SCALE, 100 percent", [[(f"land 1's floor, {nw[win]['px_per_L']} px a L; {per} a row, in reading order: the chunk, cracked; shattered: chunks, stones, grit", r.cut('row', knight, 'row'), [])]]),
            ('EACH PIECE AT 300 PERCENT (one still each, the same place)', [pieces[:2], pieces[2:]]),
            ("ONCE INSIDE A FIGHT'S MARKS (stand-ins): 100 percent", [[("a lane that ends at the block and a ring band over it, both in their tell; the block wears its crack; on this tree the marks are drawn OVER it", r.cut('marks-block', one, 'marks'), [])]]),
            ("INSIDE THE MARKS AND ALONE, 300 percent", [[('under the lane and the ring band', r.cut('marks-block', one, 'marksnear', ZOOM), []), ('the same chunk, cracked, with no mark', r.cut('block_cracked', one, 'marksnear', ZOOM), [])]]),
            ('THE CHUNK BESIDE THE KNIGHT: 100 percent and 300 percent', [[('100 percent', r.cut('block_whole', knight, 'knight'), []), ('300 percent', r.cut('block_whole', knight, 'knight', ZOOM), [])]]),
            ("THE CHUNK AMONG THE LAND'S OWN SOLID PROPS, 100 percent", [[('laid by the page for the eye, drawn by the game\'s own painter: a stump, THE CHUNK, a standing stone, a stump' + (', a mound of rubble' if win == 'wide' else ''), r.cut('beside', knight, 'beside'), [])]]),
            ('THE KNIGHT AS NEAR IT AS THE RULES LET HIM COME, 300 percent', [[('the chunk lower on the screen than he: his picture ends over it', r.cut('knight-behind', knight, 'near', ZOOM), []), ('the chunk higher on the screen than he: he is drawn over it, as he should be', r.cut('knight-before', (knight[0], knight[1] - 1.0), 'near', ZOOM), [])]]),
        ]

    take = p27.on_paper(TAKE)
    claws = p27.on_paper(CLAWS)
    heaps = p27.on_paper(HEAP_TAKE)
    heaps = heaps.crop((0, heap_row(), heaps.width, heaps.height))
    base = f"Dusk Knight - Working - The fallen block of land 1's gargoyle as one chunk that fell, a working look, the tree holds main {short} - thirty-first sheet"
    title = "Dusk Knight: land 1, THIRTY-FIRST SHEET: THE GARGOYLE'S FALLEN BLOCK AS ONE CHUNK THAT FELL, a working look on land 1's floor, once inside a fight's marks, nothing built into the game; the tree holds main " + short
    pages = [
        ('THE WIDE WINDOW', legend, blocks_of('wide')[:4]),
        ('THE WIDE WINDOW, the knight and the land\'s props', short_legend('The wide window 1920x1080, the rest of page 1: the chunk beside the knight, among the land\'s solid props, and the knight as near it as the rules let him come.'), blocks_of('wide')[4:]),
        ('THE UPRIGHT PHONE', short_legend('The upright phone 1179x2556: the same pieces, the same ride.'), blocks_of('phoneUpright')),
        ('THE TAKE AS IT CAME', short_legend("Take 11 as the tool gave it, not scaled, on the sheet's paper (its ground is clear), BESIDE EN5'S BLOCK: the block in the gargoyle's claws, the cut of the approved sheet EN5 (references/approved/) as it was passed to the tool (enlarged for the tool; here as that file is). Under them the lower row of take 9, the heaps as they came."), [
            (f"TAKE 11, original/fallen_chunk_t1.png, {take.width}x{take.height}, 100 percent", [[('left: the chunk as it lands; right: the same chunk, cracked', take, [])]]),
            ("EN5'S BLOCK, in the gargoyle's claws (the approved sheet EN5, an enlarged cut)", [[('assets-src/walls-la1/prompts/take9_input_en5_block_near.png', claws, [])]]),
            (f"TAKE 9, its lower row: THE HEAPS, 100 percent", [[('assets-src/walls-la1/original/fallen_block_t1.png, the lower half: a block shattered, three times', heaps, [])]]),
        ]),
    ]
    for old in os.listdir(OUT):
        if 'thirty-first sheet' in old: os.remove(os.path.join(OUT, old))
    for i, (what, leg, blocks) in enumerate(pages):
        p25.page(f"{title}; page {i + 1} of {len(pages)}: {what}", under, leg, blocks, f"{base}, page {i + 1} of {len(pages)}", numbers, 0)
    with open(os.path.join(OUT, 'thirty-first-sheet.json'), 'w') as out:
        json.dump(numbers, out, indent=2); out.write('\n')
    for win in PANELS: print(win, said(win))


if __name__ == '__main__':
    main()
