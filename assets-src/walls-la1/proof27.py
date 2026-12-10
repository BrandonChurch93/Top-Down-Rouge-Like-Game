"""The twenty-ninth sheet: THE BATTLEMENT GARGOYLE'S FALLEN BLOCK OF LAND 1, A WORKING LOOK (the lead's mail of Dec 5,
2026, 3:59 AM MT: "ITS PAINTED LOOK IS YOURS: a block of the keep's own stone, fallen from the battlement, in the
family of your wall pieces; a sheet to me first on land 1's floor, wide and upright phone at 100 and 300 percent,
beside the plan's words for it"). NOTHING OF IT IS IN THE GAME.
  python3 assets-src/walls-la1/proof27.py <main's full sha> "<what is seen>" "<a fresh eye would fault>"
Reads the stills of tests/world/floors/dev/block-still.mjs (out/work/floors/block/, FACTS.json) and the working cut of
block.py (out/work/floors/block-src/). This script changes no pixel of a still but the 300 percent panels' tripling
(nearest pixel) and the JPEG's own loss (quality 92).
IT PROVES BEFORE IT WRITES, for each window:
  - every still of the window is one tick and one view, with no shake;
  - the still of each of the six pieces is not equal pixel for pixel to the still without a block, and no two of the
    six are equal;
  - THE BLOCK IS READ BACK FROM THE DRAWN PICTURE (the px that differ from the still without it, the block laid with
    no shadow): in the rows the cut reads its body in (block.py, BODY_ROWS), it is as wide as the solid the rules
    raise (the kit card S2's `Strike.across_L`, in that view's px) and its middle stands over the place the page
    laid the solid at; the page's radius is half that width;
  - the shadow is read back as what differs between the block with it and without.
It writes proof/twenty-ninth-sheet.json beside the pages."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
import proof25 as p25  # noqa: E402
from proof import OUT  # noqa: E402

STILLS = os.path.join(ROOT, 'out/work/floors/block')
CUT = os.path.join(ROOT, 'out/work/floors/block-src/block-la1')
TAKE = os.path.join(HERE, 'original/fallen_block_t1.png')
CLAWS = os.path.join(HERE, 'prompts/take9_input_en5_block_near.png')
MODEL = 'gpt_image_2_6_sunburst'
DIFFER = p25.DIFFER
ZOOM = 3
# The script's own: how far the body's read width may stand from the rules' and its middle from the place, px.
WIDTH_PX, PLACE_PX = 3, 2
PIECES = (('block_whole', 'THE BLOCK'), ('block_cracked', 'THE BLOCK, its face cracked'), ('block_broken', 'THE BLOCK, a corner gone'),
          ('heap_chunks', 'SHATTERED: chunks'), ('heap_stones', 'SHATTERED: stones'), ('heap_grit', 'SHATTERED: grit'))
# The panels, in L about their subject: (to the left, to the right, up, down).
PANELS = {
    'wide': {'row': (5.4, 5.4, 1.7, 3.0), 'piece': (0.85, 0.85, 1.0, 0.6), 'knight': (1.0, 3.0, 1.7, 0.8), 'beside': (3.0, 7.9, 1.7, 3.2), 'near': (1.0, 1.7, 1.6, 1.3)},
    'phoneUpright': {'row': (3.1, 3.1, 1.7, 4.6), 'piece': (0.85, 0.85, 1.0, 0.6), 'knight': (1.0, 3.0, 1.7, 0.8), 'beside': (4.0, 4.0, 1.7, 3.2), 'near': (1.0, 1.7, 1.6, 1.3)},
}
WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}


class Ride:
    """The stills of one window, by their state, and where a place of the ground lies in them."""
    def __init__(self, facts, win):
        self.rows = {f['state']: f for f in facts if f['window'] == win}
        assert self.rows, win
        f = self.rows['bare']
        self.f, self.win = f, win
        self.k = f['width'] / f['view']['w']
        for g in self.rows.values():
            assert g['view'] == f['view'] and g['rider'] == f['rider'] and g['counts']['shake'] == {'x': 0, 'y': 0, 'roll': 0}, 'one view, one tick, no shake'
        self.pics = {}

    def pic(self, state):
        if state not in self.pics:
            im = Image.open(os.path.join(ROOT, self.rows[state]['file'])).convert('RGB')
            assert im.size == (self.f['width'], self.f['height'])
            self.pics[state] = np.asarray(im)
        return self.pics[state]

    def px(self, x, y):
        v = self.f['view']
        return (x - (v['x'] - v['w'] / 2)) * self.k, (y - (v['y'] - v['h'] / 2)) * self.k

    def differ(self, a, b):
        d = np.abs(self.pic(a).astype(np.int16) - self.pic(b).astype(np.int16)).max(axis=2)
        assert (d > 0).any(), f'{self.win}: {a} equals {b} pixel for pixel'
        return d > DIFFER, int((d > 0).sum())

    def box(self, at, reach):
        cx, cy = self.px(*at)
        l, r, u, d = (v * self.k for v in reach)
        x0, y0 = max(0, int(round(cx - l))), max(0, int(round(cy - u)))
        x1, y1 = min(self.f['width'], int(round(cx + r))), min(self.f['height'], int(round(cy + d)))
        return x0, y0, x1, y1

    def cut(self, state, at, reach, zoom=1):
        b = self.box(at, PANELS[self.win][reach])
        im = Image.fromarray(self.pic(state)[b[1]:b[3], b[0]:b[2]])
        return im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)


def measure(r, cut):
    f = r.f
    n = {'px_per_L': round(r.k, 3), 'level': f['level'], 'tick': f['rider']['tick'], 'clock_s': f['rider']['clockS'], 'knight': [f['rider']['x'], f['rider']['y']], 'the_pages_radius_L': f['door']['blockR'],
         'a_painter_for_solid_barrier_before_the_pages': f['door']['before'], 'stand_ins_of_the_scene': f['counts']['standIns']}
    names = [p for p, _ in PIECES]
    for p in names:
        _, d = r.differ(p, 'bare')
        n[p] = {'px_that_differ_from_no_block': d, 'pictures_laid': r.rows[p]['counts']['blockPictures'], 'items_of_the_scene': r.rows[p]['counts']['items']}
        assert r.rows[p]['counts']['items'] == 1
    for i, a in enumerate(names):
        for b in names[i + 1:]: r.differ(a, b)
    n['the_six_differ_two_by_two'] = True
    # The block, read back: laid with no shadow, what differs from the still without it.
    mask, _ = r.differ('block_whole-noshadow', 'bare')
    at = r.rows['block_whole']['lay'][0]
    cx, cy = r.px(at['x'], at['y'])
    piece = cut['pieces']['block_whole']
    per = r.k / cut['pxPerL']                       # the still's px to one px of the cut piece
    rows = [cy + (piece['bodyRows'][i] * piece['scale'] - piece['anchorPx'][1]) * per for i in (0, 1)]
    band = mask[int(np.ceil(rows[0])):int(np.floor(rows[1]))]
    cols = np.flatnonzero(band.any(axis=0))
    wide = int(cols[-1] - cols[0] + 1)
    want = cut['acrossL'] * r.k
    ys, xs = np.nonzero(mask)
    n['block_whole']['read_back'] = {'body_rows_read_px': [round(v, 1) for v in rows], 'body_wide_px': wide, 'body_wide_L': round(wide / r.k, 4), 'the_rules_solid_across_L': cut['acrossL'], 'the_rules_solid_across_px': round(want, 1),
                                     'body_middle_px': round((cols[0] + cols[-1] + 1) / 2, 1), 'the_place_px': [round(cx, 1), round(cy, 1)],
                                     'picture_box_px': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 'picture_wide_L': round((xs.max() - xs.min() + 1) / r.k, 3), 'picture_tall_L': round((ys.max() - ys.min() + 1) / r.k, 3),
                                     'picture_over_the_place_L': round((cy - ys.min()) / r.k, 3), 'picture_under_the_place_L': round((ys.max() + 1 - cy) / r.k, 3)}
    assert abs(wide - want) <= WIDTH_PX, (r.win, wide, want)
    assert abs((cols[0] + cols[-1] + 1) / 2 - cx) <= PLACE_PX, (r.win, cols[0], cols[-1], cx)
    assert abs(f['door']['blockR'] * 2 - cut['acrossL']) < 1e-9
    shadow, d = r.differ('block_whole', 'block_whole-noshadow')
    sy, sx = np.nonzero(shadow)
    n['block_whole']['shadow_read_back'] = {'px_that_differ': d, 'wide_px': int(sx.max() - sx.min() + 1), 'wide_L': round((sx.max() - sx.min() + 1) / r.k, 3)}
    for st in ('row', 'beside', 'knight-behind', 'knight-before'):
        _, d = r.differ(st, 'bare')
        n[st] = {'px_that_differ_from_no_block': d, 'lay': r.rows[st]['lay'], 'pictures_laid': r.rows[st]['counts']['blockPictures']}
    return n


def on_paper(path, box=None):
    im = Image.open(path).convert('RGBA')
    if box: im = im.crop(box)
    bg = Image.new('RGBA', im.size, p7.PAPER + (255,) if len(p7.PAPER) == 3 else p7.PAPER)
    bg.alpha_composite(im)
    return bg.convert('RGB')


def main():
    main_sha, seen, fault = sys.argv[1], sys.argv[2], sys.argv[3]
    facts = json.load(open(os.path.join(STILLS, 'FACTS.json')))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', main_sha, 'HEAD').returncode == 0, 'the tree does not hold the main named'
    # No file the stills are drawn from moved between the tree they were made on and this one (the dev files of this look are named beside it).
    moved = p25.git('diff', '--name-only', facts['tree'], here, '--', 'src', 'assets-src', 'pipeline').stdout.split()
    moved = [m for m in moved if not m.startswith('assets-src/walls-la1/proof') and not m.startswith('assets-src/walls-la1/block') and m not in ('assets-src/walls-la1/RECIPE.md',)]
    assert not moved, moved
    short = main_sha[:8]
    cut = json.load(open(os.path.join(CUT, 'block.json')))
    part = json.load(open(os.path.join(CUT, 'part.json')))
    sizes = [Image.open(os.path.join(CUT, f['file'])).size for f in part['frames']]
    game = {'pictures': len(sizes), 'bytes_of_the_png_files': sum(os.path.getsize(os.path.join(CUT, f['file'])) for f in part['frames']), 'bytes_of_picture_memory': sum(w * h * 4 for w, h in sizes)}
    life = p25.setting('skylord.block_life_s')
    numbers = {'made': 'python3 assets-src/walls-la1/proof27.py', 'tree': here, 'stills_tree': facts['tree'], 'main': main_sha, 'browser': facts['browser'], 'drawing': facts['drawing'], 'stills_made': facts['made'], 'alpha': facts['alpha'], 'seed': facts['seed'],
               'cut': {k: v for k, v in cut.items() if k != 'pieces'}, 'pieces': cut['pieces'], 'for_the_game': game, 'differ_over': DIFFER, 'way': facts['way'], 'windows': {}, 'pages': [], 'seen': seen, 'fault': fault}
    rides = {}
    for win in PANELS:
        rides[win] = Ride(facts['facts'], win)
        numbers['windows'][win] = measure(rides[win], cut)

    def said(win):
        n = numbers['windows'][win]; b = n['block_whole']['read_back']; s = n['block_whole']['shadow_read_back']
        return (f"{n['px_per_L']} px a L; each of the six pieces differs from the still without a block (the block: {n['block_whole']['px_that_differ_from_no_block']} px, cracked {n['block_cracked']['px_that_differ_from_no_block']}, a corner gone {n['block_broken']['px_that_differ_from_no_block']}, "
                f"chunks {n['heap_chunks']['px_that_differ_from_no_block']}, stones {n['heap_stones']['px_that_differ_from_no_block']}, grit {n['heap_grit']['px_that_differ_from_no_block']}) and no two of the six are equal; "
                f"THE BLOCK'S BODY, read on the still in the rows the cut reads it in, is {b['body_wide_px']} px = {b['body_wide_L']} L wide; the rules' solid is {b['the_rules_solid_across_L']} L = {b['the_rules_solid_across_px']} px across (the page laid a radius of {n['the_pages_radius_L']} L); "
                f"its middle stands at {b['body_middle_px']} px, the place at {b['the_place_px'][0]} px; the picture whole is {b['picture_wide_L']} L wide and {b['picture_tall_L']} L tall, {b['picture_over_the_place_L']} L over the place and {b['picture_under_the_place_L']} L under it; "
                f"the shadow, read as what differs with it, is {s['wide_L']} L wide ({s['px_that_differ']} px differ)")

    nw = numbers['windows']
    pcs = cut['pieces']
    legend = [
        ('WHAT THIS IS', "NOTHING OF THIS IS IN THE GAME. THE BATTLEMENT GARGOYLE'S FALLEN BLOCK of land 1 (level 4, LA1.4), a working look for the lead's word before anything is built (the lead's mail of Dec 5, 2026, 3:59 AM MT: the block \"is drawn by nothing today\"; \"ITS PAINTED LOOK IS YOURS: a block of the keep's own stone, fallen from the battlement, in the family of your wall pieces; "
         "a sheet to me first on land 1's floor, wide and upright phone at 100 and 300 percent, beside the plan's words for it. The growing shadow before it lands and its crack glint are the marks' and the effects' painters'.\"). One take: three blocks and three heaps of a block shattered, each at the game's size on land 1's floor with the knight to scale."),
        ("THE PLAN'S WORDS (game-plan/boss-cards/LA1-borderland-keep.md; ENEMIES-bosses.md)", "l.104: the gargoyle carries \"a block of masonry carried in its hind claws with rubble falling from it\". l.106: \"Painted apart: ... the carried block. At rest ... grit falls from the block.\" l.116, Block Drop: \"release, the block landing in the ring as the damage starts\"; in the rest it \"flies to the ring wall; claws into the stakes; tears a new block free\"; "
         "the mark: \"Landing ring FX6-6 with the block's shadow growing inside it\". l.121: \"a fallen block from Block Drop stays on the floor as a solid stone for `skylord.block_life_s`. When a Swoop lane is drawn through a fallen block, the lane mark ends at the block and the block's face shows a bright crack.\" l.122: \"It crashes into it, the block shatters\". l.124: \"the block never moves ... and a shattered block's pieces do no harm.\" "
         f"l.125: \"1, impact, the block bursting into chunks\". l.233: \"block crack glint ... falling block\": \"To be drawn\". ENEMIES-bosses.md l.444: \"The block stays where it fell as a solid obstacle 1 L across for 6.0 s (`skylord.block_life_s` = 6.0). It is solid to the knight and to helpers on the ground; Fliers pass over it.\" (the data hold {life} s). "
         "THE RULES: a barrier of the field, a circle (src/sim/boss/skylord.ts l.237 to l.245, `raiseBlock`), its radius half the kit card S2's `Strike.across_L` (l.184)."),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"TAKE 9 OF THE WALLS, generated, model {MODEL}: assets-src/walls-la1/original/fallen_block_t1.png (the tool's file, bytes untouched; on the last page as it came); 1 made, 1 kept as a WORKING picture, 0 approved. Passed in: the block in the gargoyle's claws from the approved sheet EN5, the approved painting of land 1, and the kept wall's top run. "
         f"The walls' takes stand at 10 made, 10 kept as working pictures, 0 approved. BY SCRIPT (assets-src/walls-la1/block.py; no pixel painted): the six pieces cut out, the tool's haze cleaned, scaled to the walls' px a L ({round(cut['pxPerL'], 3)}); A BLOCK'S BODY IS AS WIDE AS THE RULES' SOLID ({cut['acrossL']} L, read from the data); its ground pivot lies {cut['footFlat']} of the radius over the body's lowest row, as the land's small solids' "
         f"(assets-src/floor-la1/solids.py, FOOT_FLAT). The pieces at the walls' px a L: the block {pcs['block_whole']['px'][0]}x{pcs['block_whole']['px'][1]} px, cracked {pcs['block_cracked']['px'][0]}x{pcs['block_cracked']['px'][1]}, a corner gone {pcs['block_broken']['px'][0]}x{pcs['block_broken']['px'][1]}, the heaps {pcs['heap_chunks']['px'][0]}x{pcs['heap_chunks']['px'][1]}, {pcs['heap_stones']['px'][0]}x{pcs['heap_stones']['px'][1]}, {pcs['heap_grit']['px'][0]}x{pcs['heap_grit']['px'][1]}. "
         f"FOR THE GAME: {game['pictures']} pictures, {game['bytes_of_the_png_files']} bytes as PNG files, {game['bytes_of_picture_memory']} bytes of picture memory. BY CODE (tests/world/floors/dev/block-look.ts, a dev file): one picture over the plan's contact shadow, as every solid of the floors' painter (src/world/floors/solids.ts; look.ts SOLID_SHADOW); a heap lies flat with no shadow. Everything else in the stills is the game's own as the tree packs it."),
        ('THE RIDE AND THE STAND-INS', f"The tree {here}, which holds main {main_sha} (T45 landed); the stills were made on the tree {facts['tree']} with the dev files of this sheet beside it (tests/world/floors/dev/block-still.mjs): the build's own scene on a dev page, each picture drawn at the whole tick (alpha {facts['alpha']}) after the scene was ticked with that state (not by window.game.draw()). "
         f"THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules, seed {facts['seed']}, the cap row `computer`, level {nw['wide']['level']}, the knight kept alive by the rules' own test switch; he rides {facts['way']['rideTicks']} ticks to the right and stands (tick {nw['wide']['tick']}, {nw['wide']['clock_s']} s). "
         "STAND-INS, read back from the drawn picture: NO BODY OF THE GARGOYLE IS IN THE GAME and the scene of this tree lists no barrier of the field, so the scene is shown a COPY of the state whose list of solids holds a round solid of the class `barrier`, of the rules' radius, at each place the sheet wants a block; the scene lists it as an item `solid` of the look `barrier` (the line the scene's builder names for its round T47) and the page's painter answers for it. "
         "The copy holds no enemy and no danger mark. On the comparison panel the same copy holds three Small solids and (wide) a Medium one of the land, of the rules' radii, drawn by the game's own painter. Which piece a block wears is the page's switch: the rules of this tree tell the scene neither that a lane ends at a block nor that it was shattered."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', f"A px is the block's where it differs from the same still without a block by more than {DIFFER} of 255 in a channel. THE WIDE WINDOW: {said('wide')}. THE UPRIGHT PHONE: {said('phoneUpright')}. NOT MEASURED: the iPad and the sideways phone; the block among the bodies of a fight; anything that moves (the fall, the burst, the fade)."),
        ('WHAT THE BUILD WOULD NEED, each a PICK of mine for the lead\'s yes or no', "(1) WHICH PIECE: the block as it lands; the cracked one from the tick a Swoop's lane ends at it (the bright glint over the crack is the effects' painter's); the corner-gone one is a second look of the whole block, by the solid's id, or is left out. (2) THE END: at the crash the three heaps in turn (chunks, stones, grit) over the plan's fade; when its life runs out with no crash, stones then grit, with no burst. "
         "(3) FROM THE SCENE: the block listed among the bodies by its ground anchor as the land's solids are, and two facts on its item: that a lane ends at it, and the tick it was shattered or its life ran out. On this tree an item of the look `barrier` lies flat under every body; the last panels show that the knight, at the nearest the rules let him come, does not reach into the block's picture from behind, "
         "so the flat order shows wrong only under a body the block landed on and that still passes it (the rules' passUntilClear) and under a taller body behind it: NOT SHOWN here. (4) THE WAY IT LANDS (a drop from above, a squash, dust) is not on this sheet: the shadow and the ring are the marks' painter's."),
        ('THE MARGINS', "100 percent panels are the still, not scaled; 300 percent panels are tripled, nearest px. No tick is drawn in a margin of this sheet."),
        ('WHAT IS SEEN', seen),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    short_legend = lambda what: [('THIS PAGE', what + f" The legend, the plan's words, the proof and the faults stand on page 1. NOTHING OF THIS IS IN THE GAME. Take 9 of the walls (model {MODEL}; 1 made, 1 kept WORKING, 0 approved), cut by script; the blocks are stand-ins laid by the dev page into a copy of the state and read back from the drawn picture. The tree {here} holds main {main_sha}; no committed replay; each picture at the whole tick. "
                                  "100 percent panels are the still, not scaled; 300 percent panels are tripled, nearest px.")]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. Nothing of this is built into the game."

    def blocks_of(win):
        r = rides[win]
        knight = (r.f['rider']['x'], r.f['rider']['y'])
        one = r.rows['block_whole']['lay'][0]; one = (one['x'], one['y'])
        per = facts['way']['perRow'][win]
        row_mid = (knight[0], knight[1])
        pieces = [(name, r.cut(p, one, 'piece', ZOOM), []) for p, name in PIECES]
        return [
            (f"{WINDOWS[win]}: THE SIX PIECES, THE KNIGHT TO SCALE, 100 percent", [[(f"land 1's floor, {nw[win]['px_per_L']} px a L; {per} a row, in reading order: the block, cracked, a corner gone; shattered: chunks, stones, grit", r.cut('row', row_mid, 'row'), [])]]),
            ('EACH PIECE AT 300 PERCENT (one still each, the same place)', [pieces[:3], pieces[3:]]),
            ('THE BLOCK BESIDE THE KNIGHT: 100 percent and 300 percent', [[('100 percent', r.cut('block_whole', knight, 'knight'), []), ('300 percent', r.cut('block_whole', knight, 'knight', ZOOM), [])]]),
            ("THE BLOCK AMONG THE LAND'S OWN SOLID PROPS, 100 percent", [[('laid by the page for the eye, drawn by the game\'s own painter: a stump, THE BLOCK, a standing stone, a stump' + (', a mound of rubble' if win == 'wide' else ''), r.cut('beside', knight, 'beside'), [])]]),
            ('THE KNIGHT AS NEAR A BLOCK AS THE RULES LET HIM COME, 300 percent', [[('the block lower on the screen than he: his picture ends over it', r.cut('knight-behind', knight, 'near', ZOOM), []), ('the block higher on the screen than he: he is drawn over it, as he should be', r.cut('knight-before', (knight[0], knight[1] - 0.7), 'near', ZOOM), [])]]),
        ]

    take = on_paper(TAKE)
    claws = on_paper(CLAWS)
    base = f"Dusk Knight - Working - The fallen block of land 1's gargoyle, a working look, the tree holds main {short} - twenty-ninth sheet"
    title = "Dusk Knight: land 1, TWENTY-NINTH SHEET: THE BATTLEMENT GARGOYLE'S FALLEN BLOCK, a working look on land 1's floor with the knight to scale, nothing built into the game; the tree holds main " + short
    pages = [
        ('THE WIDE WINDOW', legend, blocks_of('wide')),
        ('THE UPRIGHT PHONE', short_legend('The upright phone 1179x2556: the same pieces, the same ride.'), blocks_of('phoneUpright')),
        ('THE TAKE AS IT CAME', short_legend("The take as the tool gave it, not scaled, on the sheet's paper (its ground is clear), and the picture it was asked from: the block in the gargoyle's claws, the cut of the approved sheet EN5 (references/approved/) as it was passed to the tool (enlarged for the tool; here as that file is)."), [
            (f"TAKE 9, assets-src/walls-la1/original/fallen_block_t1.png, {take.width}x{take.height}, 100 percent", [[('the upper row: three blocks; the lower row: a block shattered, three times', take, [])]]),
            ("WHAT IT WAS ASKED FROM: the block in the gargoyle's claws (the approved sheet EN5, an enlarged cut)", [[('assets-src/walls-la1/prompts/take9_input_en5_block_near.png', claws, [])]]),
        ]),
    ]
    for old in os.listdir(OUT):
        if 'twenty-ninth sheet' in old: os.remove(os.path.join(OUT, old))
    for i, (what, leg, blocks) in enumerate(pages):
        p25.page(f"{title}; page {i + 1} of {len(pages)}: {what}", under, leg, blocks, f"{base}, page {i + 1} of {len(pages)}", numbers, 0)
    with open(os.path.join(OUT, 'twenty-ninth-sheet.json'), 'w') as out:
        json.dump(numbers, out, indent=2); out.write('\n')
    for win in PANELS: print(win, said(win))


if __name__ == '__main__':
    main()
