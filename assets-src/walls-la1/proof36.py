"""The thirty-sixth sheet: THE FALLEN BLOCK'S FIVE PICTURES BEFORE AND AFTER TWO CUTS BY SCRIPT (the lead's ruling of
Dec 5, 2026, 12:17 PM MT on the thirty-fifth sheet: "Q1 YES (the pictures own lip of earth cut from the two standing
frames by script, so the solids shared shadow shows; the sheet shows before and after at 100 and 300 percent). Q2 YES
(the heaps cast raised toward the blocks stone, same frames; the same sheet)").

  python3 assets-src/walls-la1/proof36.py parts
      writes two dev parts under out/ (git ignores it), each the five frames AS A TREE HOLDS THEM in
      assets-src/walls-la1/ (the files and the anchors of part.json, read from git's objects, no pixel changed):
      out/work/floors/block-was/ from WAS (the tree before the cuts) and out/work/floors/block-now/ from HEAD.
  node tests/world/floors/dev/block-still.mjs --windows wide,phoneUpright --src out/work/floors/block-was --block-out out/work/floors/assets-block-was --out out/work/floors/block-was-stills
  node tests/world/floors/dev/block-still.mjs --windows wide,phoneUpright --floor-packed --src out/work/floors/block-now --block-out out/work/floors/assets-block-now --out out/work/floors/block-now-stills
  python3 assets-src/walls-la1/proof36.py "<a fresh eye would fault>" "<what is seen>"

The stills are the dev page's (tests/world/floors/dev/block.ts: the real rules ridden by the page's own rider, no
committed replay; the pieces laid as stand-ins by the page's painter block-look.ts, which lays a block as the game's
painter does: the picture over the solids' shared contact shadow). This script changes no pixel of a still but the 300
percent panels' tripling (nearest pixel) and the JPEG's own loss (quality 92).

IT PROVES BEFORE IT WRITES, for each window:
  - the two rides are one: the still WITHOUT a block is equal pixel for pixel before and after, and the view, the tick
    and the places laid are the same, so what differs between two stills of a piece is the piece's picture alone;
  - for each of the five pieces the still before is NOT equal pixel for pixel to the still after;
  - THE PLACE AND THE SIZE ARE READ BACK FROM THE DRAWN PICTURE: the px that differ from the still without a block (the
    block laid with no shadow; a heap as it is) lie in the box the frame takes with its anchor on the place the page
    laid the solid at, and reach each side of that box, within EDGE px;
  - THE SHADOW IS READ BACK: the px that differ between the block with its shadow and without are the shadow that
    SHOWS (what the picture covers does not differ); how many there are, how much darker they are than the floor, and
    how many of them lie under the pivot's row (at the block's foot, where a body rides up to it). The sheet claims
    that more of it shows after: asserted;
  - THE HEAPS' COLOUR IS READ BACK: the middle colour of a heap's drawn px and of the whole block's, and how far the
    one lies from the other (of 255, the largest of the three channels). The sheet claims the heaps lie nearer the
    block's stone after: asserted.
It writes proof/thirty-sixth-sheet.json beside the pages."""
import io, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import block as blk  # noqa: E402

# The tree before the cuts: the floors' own, the falling painter's (its frames are those of the thirty-fifth sheet).
WAS = '8041524f70aa29bc4ace27d57273c4d66fe8bff5'
# The first cut's tree (the pivot read on the masonry alone; not kept): named on the sheet with what was measured on it.
FIRST = 'c36ba46ff779c7f75d11cb449ac57891e43350ba'
FOLDER = 'assets-src/walls-la1'
SIDES = (('was', 'BEFORE'), ('now', 'AFTER'))
WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
PIECES = (('block_whole', 'THE WHOLE BLOCK'), ('block_cracked', 'THE CRACKED BLOCK'), ('heap_chunks', 'THE HEAP OF CHUNKS'), ('heap_stones', 'THE HEAP OF STONES'), ('heap_grit', 'THE GRIT'))
STANDS = ('block_whole', 'block_cracked')
MODEL = 'gpt_image_2_6_sunburst'
ZOOM = 3
DIFFER = p25.DIFFER          # of 255: a px that differs by more than this is the piece's, not the JPEG-free floor's noise (the stills are PNG; the floor is equal)
EDGE = 2.0                   # px of the still: how far the drawn piece may lie from its frame's box
PANEL = {'wide': (1.3, 1.3, 1.1, 0.9), 'phoneUpright': (0.95, 0.95, 1.0, 0.75)}   # L about the place: left, right, up, down
ROW = (4.6, 4.6, 1.2, 2.6)        # L about the middle of the row of five (the wide window); the phone's row is two rows
ROW_PHONE = (2.9, 2.9, 1.2, 2.6)


def git_bytes(tree, path):
    import subprocess
    r = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', f'{tree}:{path}'], cwd=ROOT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    assert r.returncode == 0, (tree, path, r.stderr.decode()[:200])
    return r.stdout


def dev_name(name):
    return name if name in blk.BLOCKS else name[len(blk.GAME):]


def parts():
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    names = [*blk.BLOCKS, *(f'{blk.GAME}{h}' for h in blk.HEAPS)]
    for side, tree in (('was', WAS), ('now', here)):
        part = json.loads(git_bytes(tree, f'{FOLDER}/part.json'))
        folder = os.path.join(ROOT, 'out/work/floors', f'block-{side}', blk.PART)
        os.makedirs(os.path.join(folder, 'original'), exist_ok=True)
        # The packer asks for the take a frame names (its `from`): the two takes, bytes untouched, the same in both trees.
        for take in (blk.TAKE, blk.HEAP_TAKE):
            data = git_bytes(tree, f'{FOLDER}/{take}')
            assert data == open(os.path.join(HERE, take), 'rb').read(), take
            open(os.path.join(folder, take), 'wb').write(data)
        frames, held = [], {}
        for n in names:
            f = next(f for f in part['frames'] if f['name'] == n)
            data = git_bytes(tree, f"{FOLDER}/{f['file']}")
            if side == 'now': assert data == open(os.path.join(HERE, f['file']), 'rb').read(), f"{f['file']} of the working tree is not HEAD's"
            open(os.path.join(folder, f'{dev_name(n)}.png'), 'wb').write(data)
            im = Image.open(io.BytesIO(data))
            frames.append({'name': dev_name(n), 'file': f'{dev_name(n)}.png', 'anchor': f['anchor'], 'from': f.get('from', '')})
            held[dev_name(n)] = {'px': list(im.size), 'anchor': f['anchor'], 'sha256': __import__('hashlib').sha256(data).hexdigest()}
        json.dump({'part': blk.PART, 'pack': blk.PACK, 'working': f'The fallen block\'s five frames as the tree {tree} holds them in {FOLDER}/, for the thirty-sixth sheet: a dev part, in no pack the game loads.',
                   'size': part['size'], 'alpha': 'asis', 'anchor': 'centre', 'frames': frames}, open(os.path.join(folder, 'part.json'), 'w'), indent=1)
        json.dump({'tree': tree, 'size': part['size'], 'frames': held}, open(os.path.join(folder, 'held.json'), 'w'), indent=1)
        print(side, tree, {k: v['px'] for k, v in held.items()})


class Ride:
    """The stills of one window of one side, by their state, and where a place of the ground lies in them."""
    def __init__(self, side, win):
        self.side, self.win = side, win
        self.facts = json.load(open(os.path.join(ROOT, f'out/work/floors/block-{side}-stills/FACTS.json')))
        self.rows = {f['state']: f for f in self.facts['facts'] if f['window'] == win}
        f = self.f = self.rows['bare']
        self.k = f['width'] / f['view']['w']
        for g in self.rows.values():
            assert g['view'] == f['view'] and g['rider'] == f['rider'] and g['counts']['shake'] == {'x': 0, 'y': 0, 'roll': 0}, 'one view, one tick, no shake'
        self.held = json.load(open(os.path.join(ROOT, f'out/work/floors/block-{side}', blk.PART, 'held.json')))
        self.per = self.held['size']['px'] / blk.settings()[self.held['size']['setting']]['value']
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

    def box(self, at, reach):
        cx, cy = self.px(*at)
        l, r, u, d = (v * self.k for v in reach)
        return max(0, int(round(cx - l))), max(0, int(round(cy - u))), min(self.f['width'], int(round(cx + r))), min(self.f['height'], int(round(cy + d)))

    def cut(self, state, at, reach, zoom=1):
        b = self.box(at, reach)
        im = Image.fromarray(self.pic(state)[b[1]:b[3], b[0]:b[2]])
        return im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)

    def frame_box(self, piece, at):
        """The box the frame takes in the still with its anchor on the place."""
        h = self.held['frames'][piece]
        s = self.k / self.per
        cx, cy = self.px(*at)
        return cx - h['anchor'][0] * s, cy - h['anchor'][1] * s, cx + (h['px'][0] - h['anchor'][0]) * s, cy + (h['px'][1] - h['anchor'][1]) * s


def differs(a, b):
    return np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=2)


def read(r, piece):
    """One piece read back from the drawn picture: its place and size, its colour; a block's shadow."""
    stands = piece in STANDS
    at = (r.rows[piece]['lay'][0]['x'], r.rows[piece]['lay'][0]['y'])
    bare = r.pic('bare')
    alone = r.pic('block_whole-noshadow') if piece == 'block_whole' else r.pic(piece)
    d = differs(alone, bare)
    assert (d > 0).any(), (r.side, r.win, piece, 'equals the still without it')
    fb = r.frame_box(piece, at)
    own = d > DIFFER
    if stands and piece != 'block_whole':
        # The cracked block is drawn with its shadow alone: its own px are those inside its frame's box.
        inside = np.zeros_like(own)
        inside[max(0, int(np.floor(fb[1]))):int(np.ceil(fb[3])), max(0, int(np.floor(fb[0]))):int(np.ceil(fb[2]))] = True
        own &= inside
    ys, xs = np.nonzero(own)
    drawn = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    off = [round(float(drawn[i] - fb[i]), 2) for i in range(4)]
    if piece == 'block_whole' or not stands: assert all(abs(v) <= EDGE for v in off), (r.side, r.win, piece, 'the drawn piece is not in its frame\'s box on the place', drawn, fb)
    out = {'place_px': [round(float(v), 2) for v in r.px(*at)], 'frame_box_px': [round(float(v), 2) for v in fb], 'drawn_box_px': list(drawn), 'drawn_minus_frame_px': off,
           'drawn_L': [round((drawn[2] - drawn[0]) / r.k, 3), round((drawn[3] - drawn[1]) / r.k, 3)], 'own_px': int(own.sum()),
           'middle_rgb': [int(v) for v in np.median(alone[own].astype(float), axis=0)]}
    if piece == 'block_whole':
        sh = differs(r.pic('block_whole'), alone)
        shown = sh > 0
        assert shown.any(), (r.side, r.win, 'no shadow differs')
        lum = lambda im: im[shown].astype(float) @ np.array([0.2126, 0.7152, 0.0722])   # of 255
        darker = lum(alone) - lum(r.pic('block_whole'))
        cy = r.px(*at)[1]
        rows = np.nonzero(shown)[0]
        out['shadow'] = {'shown_px': int(shown.sum()), 'shown_L2': round(float(shown.sum()) / r.k ** 2, 4), 'darker_mean_of_255': round(float(darker.mean()), 2), 'darker_most_of_255': round(float(darker.max()), 2),
                         'shown_px_darker_by_8_or_more': int((darker >= 8).sum()), 'shown_px_under_the_pivot': int((rows > cy).sum()),
                         'darker_mean_under_the_pivot': round(float(darker[rows > cy].mean()), 2) if (rows > cy).any() else 0.0}
    return out


def main():
    if len(sys.argv) == 2 and sys.argv[1] == 'parts': return parts()
    fault, seen = sys.argv[1], sys.argv[2]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    rides = {(s, w): Ride(s, w) for s, _ in SIDES for w in WINDOWS}
    f_was, f_now = rides[('was', 'wide')].facts, rides[('now', 'wide')].facts
    assert f_was['tree'] == f_now['tree'], 'both rides on one tree'
    assert rides[('now', 'wide')].held['tree'] == f_now['tree'], 'the frames AFTER are those of the stills\' tree'
    assert rides[('was', 'wide')].held['tree'] == WAS
    moved = [m for m in p25.git('diff', '--name-only', f_now['tree'], here, '--', 'src', 'assets-src', 'pipeline', 'tests/world/floors/dev').stdout.split() if not m.startswith(f'{FOLDER}/proof') and m != f'{FOLDER}/RECIPE.md']
    assert not moved, moved
    made = json.load(open(os.path.join(HERE, 'make.json')))
    cuts = made['block'] if 'block' in made else next(v for v in made.values() if isinstance(v, dict) and 'lip' in v)
    numbers = {'made': 'python3 assets-src/walls-la1/proof36.py', 'tree': here, 'stills_tree': f_now['tree'], 'was': WAS, 'browser': f_now['browser'], 'drawing': f_now['drawing'], 'stills_made': [f_was['made'], f_now['made']],
               'alpha': f_now['alpha'], 'seed': f_now['seed'], 'level': f_now['level'], 'differs_over': DIFFER, 'edge_px': EDGE, 'panel_L': PANEL, 'the_cut': {'lip': cuts['lip'], 'heapCast': cuts['heapCast'], 'heapRubble': cuts['heapRubble']},
               'frames': {s: rides[(s, 'wide')].held['frames'] for s, _ in SIDES}, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    for win in WINDOWS:
        a, b = rides[('was', win)], rides[('now', win)]
        assert a.f['view'] == b.f['view'] and a.f['rider'] == b.f['rider'], 'one view and one tick in both rides'
        assert np.array_equal(a.pic('bare'), b.pic('bare')), f'{win}: the stills without a block are not equal pixel for pixel'
        n = numbers['windows'][win] = {'px_per_L': round(a.k, 3), 'level': a.f['level'], 'tick': a.f['rider']['tick'], 'the_floor_alone_is_equal': True, 'pieces': {}}
        for piece, _ in PIECES:
            assert a.rows[piece]['lay'] == b.rows[piece]['lay'], 'the same place'
            d = differs(a.pic(piece), b.pic(piece))
            assert (d > 0).any(), f'{win}: {piece} before equals after pixel for pixel'
            n['pieces'][piece] = {'px_that_differ_before_to_after': int((d > 0).sum()), 'px_that_differ_by_more_than_%d' % DIFFER: int((d > DIFFER).sum()), 'was': read(a, piece), 'now': read(b, piece)}
        assert a.rows['row']['lay'] == b.rows['row']['lay']
        d = differs(a.pic('row'), b.pic('row'))
        assert (d > 0).any(), f'{win}: the row before equals after'
        n['row_px_that_differ'] = int((d > 0).sum())
        sw, sn = n['pieces']['block_whole']['was']['shadow'], n['pieces']['block_whole']['now']['shadow']
        assert sn['shown_px'] > sw['shown_px'] and sn['shown_px_under_the_pivot'] > sw['shown_px_under_the_pivot'], (win, 'the shadow does not show more after', sw, sn)
        stone = {s: np.array(n['pieces']['block_whole'][s]['middle_rgb'], float) for s, _ in SIDES}
        for piece in ('heap_chunks', 'heap_stones', 'heap_grit'):
            for s, _ in SIDES:
                v = n['pieces'][piece][s]
                v['from_the_blocks_stone_of_255'] = int(np.abs(np.array(v['middle_rgb'], float) - stone[s]).max())
                c = np.array(v['middle_rgb'], float)
                v['warmth_red_over_blue'] = round(float(c[0] / max(c[2], 1)), 3)
            v = n['pieces'][piece]
            assert v['now']['from_the_blocks_stone_of_255'] < v['was']['from_the_blocks_stone_of_255'], (win, piece, 'the heap is no nearer the block\'s stone', v)
        n['the_blocks_stone_warmth_red_over_blue'] = {s: round(float(stone[s][0] / stone[s][2]), 3) for s, _ in SIDES}

    def said(win):
        n = numbers['windows'][win]
        sw, sn = n['pieces']['block_whole']['was']['shadow'], n['pieces']['block_whole']['now']['shadow']
        heaps = '; '.join(f"{word.lower()} {n['pieces'][p]['was']['middle_rgb']} to {n['pieces'][p]['now']['middle_rgb']}, from the block's stone {n['pieces'][p]['was']['from_the_blocks_stone_of_255']} to {n['pieces'][p]['now']['from_the_blocks_stone_of_255']} of 255"
                          for p, word in PIECES if p not in STANDS)
        bw = n['pieces']['block_whole']
        return (f"{WINDOWS[win]} ({n['px_per_L']} px a L, {n['level']}, tick {n['tick']}): the still without a block is EQUAL pixel for pixel before and after; each of the five pieces' stills is NOT ("
                + ', '.join(f"{p} {n['pieces'][p]['px_that_differ_before_to_after']:,} px" for p, _ in PIECES) + f"; the row of five {n['row_px_that_differ']:,} px). "
                f"THE WHOLE BLOCK, read back with no shadow: before {bw['was']['drawn_L'][0]} L wide and {bw['was']['drawn_L'][1]} L tall, after {bw['now']['drawn_L'][0]} L wide and {bw['now']['drawn_L'][1]} L tall, each in its frame's box on the place within {EDGE} px "
                f"(before {bw['was']['drawn_minus_frame_px']}, after {bw['now']['drawn_minus_frame_px']} px: left, top, right, bottom). "
                f"THE SHADOW THAT SHOWS (the px that differ with it and without): before {sw['shown_px']:,} px, darker than the floor by {sw['darker_mean_of_255']} of 255 in the mean and {sw['darker_most_of_255']} at most, {sw['shown_px_darker_by_8_or_more']:,} px darker by 8 or more, "
                f"{sw['shown_px_under_the_pivot']:,} px under the pivot's row (darker by {sw['darker_mean_under_the_pivot']}); after {sn['shown_px']:,} px, darker by {sn['darker_mean_of_255']} in the mean and {sn['darker_most_of_255']} at most, {sn['shown_px_darker_by_8_or_more']:,} px darker by 8 or more, "
                f"{sn['shown_px_under_the_pivot']:,} px under the pivot's row (darker by {sn['darker_mean_under_the_pivot']}). "
                f"THE HEAPS' MIDDLE COLOUR (the block's own {bw['was']['middle_rgb']} before, {bw['now']['middle_rgb']} after): {heaps}.")

    lip, rub = cuts['lip'], cuts['heapRubble']
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE BATTLEMENT GARGOYLE'S FALLEN BLOCK OF LAND 1, ITS FIVE PICTURES BEFORE AND AFTER TWO CUTS BY SCRIPT, each at 100 and at 300 percent on land 1's floor. The lead's ruling of Dec 5, 2026, 12:17 PM MT on the thirty-fifth sheet: "
         "\"Q1 YES (the pictures own lip of earth cut from the two standing frames by script, so the solids shared shadow shows; the sheet shows before and after at 100 and 300 percent). Q2 YES (the heaps cast raised toward the blocks stone, same frames; the same sheet).\" "
         "No take was made for it: the same two takes, cut again."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE FIVE PICTURES ARE CUT BY SCRIPT (assets-src/walls-la1/block.py through make.py) FROM TWO TAKES, generated, model {MODEL}: take 11 (original/fallen_chunk_t1.png: the whole block and the cracked one) and take 12 "
         "(original/fallen_heaps_t1.png: the chunks, the stones, the grit); the takes' bytes are untouched; of the walls' takes 12 made, 12 kept as working pictures, 0 approved. "
         f"Q1, THE LIP OF EARTH (block.py, masonry()): told by its colour (brown: hue and saturation) and its place (a patch at the block's outline in the lower half of its height), grown over its looser brown and its dark outline, the cut edge rounded; "
         f"the clods of earth beside it go too, the loose stones stay (whole block: {lip['block_whole']['cutPx']:,} px of the take cut, {lip['block_whole']['looseStones']} loose stones kept, {lip['block_whole']['clodsCut']} clods cut; cracked: {lip['block_cracked']['cutPx']:,} px, "
         f"{lip['block_cracked']['looseStones']} stones, {lip['block_cracked']['clodsCut']} clods). THE BODY, THE SCALE AND THE GROUND PIVOT ARE READ ON THE TAKE'S OWN PART, ITS LIP WITH IT, as before the cut (the lip is where the take set the ground): the cut moves neither the block's size nor its place. "
         f"A first cut, NOT KEPT, read the pivot on the masonry alone: it rose with the masonry's foot and the picture covered MORE of its own shadow than before the cut (measured by this script on stills of the tree {FIRST}, the wide window: 552 px of shadow shown before, 422 after). "
         f"Q2, THE HEAPS: the cast of their STONES to the chunk's was whole already (HEAP_CAST {cuts['heapCast']['share']}); what read as a patch of dirt is the brown earth the take laid under the stones (of the heaps' px: chunks {rub['earthShare']['heap_chunks']}, stones {rub['earthShare']['heap_stones']}, "
         f"grit {rub['earthShare']['heap_grit']}). MY PICK, said: each earth px goes {rub['share']} of the way to the middle colour of the chunk's stone {rub['chunkStoneRgb']}, keeping its own light and dark (block.py, rubble()), so the bed reads as the block's crushed stone "
         f"(earth left: {rub['earthShareAfter']['heap_chunks']}, {rub['earthShareAfter']['heap_stones']}, {rub['earthShareAfter']['heap_grit']}). All of it look values in block.py, each marked PICK. "
         "BY CODE: the contact shadow under a block that stands (the solids' shared one, look.ts SOLID_SHADOW); a heap lies flat with none. The knight and the floor are the game's."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {f_now['tree']} (agent/world-floors: the cuts, on main 1fe21cdc332245c9fd7e1812825e96689e230025). This script ran on the tree {here}. BEFORE: the five frames as the tree {WAS} holds them "
         "(the frames of the thirty-fifth sheet), read from git's objects; AFTER: as the stills' tree holds them. Each set packed by the game's own packer into a dev pack under out/ and laid by the dev page "
         "(tests/world/floors/dev/block.ts, block-still.mjs; the page's painter block-look.ts lays a block as the game's painter raised.ts does: the picture over shadowOf(2 radii, SOLID_SHADOW.wide), the pivot on the rules' place). "
         f"THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules, seed {f_now['seed']}, the cap row `computer`, level {numbers['windows']['wide']['level']}; the blocks are STAND-INS laid by the page (a round solid of the rules' radius at a place), "
         f"not dropped by the gargoyle: the thirty-fifth sheet shows the game laying them. Each still is drawn at the whole tick by the page's own scene (alpha 1, not window.game.draw()). {f_now['browser']}, {f_now['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "The stand-ins are read back from the DRAWN picture, not from the state they were laid into. " + ' '.join(said(w) for w in WINDOWS)),
        ('THE MARGINS', "Each row is one piece: BEFORE and AFTER at 100 percent (the still, not scaled), then BEFORE and AFTER at 300 percent (tripled, nearest px). THE RED TICK over a panel stands at the place the page laid the solid at (the ground pivot). "
         "Under the pieces: the five in a row, before over after, at 100 percent."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    short = lambda what: [('THIS PAGE', what + f" The faults, the legend and the proof stand on page 1. The five pictures are cut by script from takes 11 and 12 (model {MODEL}; of the walls' takes 12 made, 12 kept working, 0 approved). "
                           f"The stills' tree {f_now['tree']}; BEFORE is the frames of the tree {WAS}. Stand-ins laid by the dev page, read back from the drawn picture. The red tick stands at the place the page laid the solid at.")]
    RED = (200, 30, 30)
    wins = list(WINDOWS)
    for old in os.listdir(p35.OUT):
        if 'thirty-sixth sheet' in old: os.remove(os.path.join(p35.OUT, old))
    for i, win in enumerate(wins):
        a, b = rides[('was', win)], rides[('now', win)]
        rows = []
        for piece, word in PIECES:
            at = (a.rows[piece]['lay'][0]['x'], a.rows[piece]['lay'][0]['y'])
            row = []
            for zoom in (1, ZOOM):
                for r, (_, when) in zip((a, b), SIDES):
                    bx = r.box(at, PANEL[win])
                    row.append((f"{word}, {when}, {zoom * 100} percent", r.cut(piece, at, PANEL[win], zoom), [([(r.px(*at)[0] - bx[0]) * zoom], RED, False)]))
            rows.append(row)
        at = a.rows['row']['lay']
        mid = (sum(p['x'] for p in at) / len(at), min(p['y'] for p in at))
        reach = ROW if win == 'wide' else ROW_PHONE
        together = [[(f"THE FIVE IN A ROW, {when}, 100 percent", r.cut('row', mid, reach), [])] for r, (_, when) in zip((a, b), SIDES)]
        title = f"Dusk Knight - Working - The five pictures of the fallen block before and after the lip of earth cut and the heaps cast to its stone, main 1fe21cdc - thirty-sixth sheet, page {i + 1} of {len(wins)}"
        p35.page(title, under, legend if i == 0 else short(f"{WINDOWS[win]}."),
                 [(f"{WINDOWS[win]}: EACH PIECE BEFORE AND AFTER, at 100 and at 300 percent", rows), (f"{WINDOWS[win]}: THE FIVE IN A ROW, before over after", together)], title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'thirty-sixth-sheet.json'), 'w'), indent=1)
    print(json.dumps({w: {'shadow': {s: numbers['windows'][w]['pieces']['block_whole'][s]['shadow'] for s, _ in SIDES}} for w in WINDOWS}, indent=1))


if __name__ == '__main__':
    main()
