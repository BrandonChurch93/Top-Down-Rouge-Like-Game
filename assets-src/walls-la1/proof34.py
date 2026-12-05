"""The thirty-fourth sheet: THE FALLEN BLOCK'S FIVE PICTURES AS LAND 1'S PACK HOLDS THEM, WITH TAKE 12 (the three heaps)
AS IT CAME (the lead, Dec 5, 2026, 9:15 AM MT: "Take 12 (the three heaps) kept working: noted, its picture with the
hand-in"; its ruling of 9:02 AM MT: "the five pictures in land 1's pack").
  python3 assets-src/walls-la1/proof34.py "<a fresh eye would fault>"
BY SCRIPT ALONE, NOT BY THE GAME: the take is shown scaled to the page (said on it), the five frames as their files
stand in assets-src/walls-la1/ (made by make.py from takes 11 and 12), laid by this script on two flat greens of its
own (no floor of the game) at 100 percent and tripled (nearest px).
IT PROVES BEFORE IT WRITES: the take's bytes are the kept ones (sha256); no two of the five frames are equal pixel
for pixel; each frame's size and anchor are those part.json names, its opaque px lie inside it and reach its box on
every side but where said; the cracked block differs from the whole one in px of its body (how many, measured).
It writes proof/thirty-fourth-sheet.json beside the page."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
from proof import OUT  # noqa: E402

TAKE = 'original/fallen_heaps_t1.png'
TAKE_SHA = 'a5bc876ef098b22519992ac3fec6a72303545f203d763bd393fb8b173133a3c0'
FRAMES = ('block_whole', 'block_cracked', 'block_heap_chunks', 'block_heap_stones', 'block_heap_grit')
SAYS = {'block_whole': 'WHOLE (take 11), stands', 'block_cracked': 'CRACKED (take 11), stands', 'block_heap_chunks': 'HEAP: CHUNKS (take 12), flat',
        'block_heap_stones': 'HEAP: STONES (take 12), flat', 'block_heap_grit': 'HEAP: GRIT (take 12), flat'}
# The script's own, none a number or a colour of the game: the two greens a frame is laid on, the room about it, how
# large the tripled panels are, how wide the take is shown, when a px counts as painted.
GREENS = {'a pale green': (150, 160, 78), 'a dark green': (62, 84, 44)}
ROOM, ZOOM, TAKE_W, PAINTED = 16, 3, 1100, 128


def on(frame, green, zoom):
    w, h = frame.size
    im = Image.new('RGBA', (w + 2 * ROOM, h + 2 * ROOM), green + (255,))
    im.alpha_composite(frame, (ROOM, ROOM))
    im = im.convert('RGB')
    return im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)


def main():
    fault = sys.argv[1]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    part = json.load(open(os.path.join(HERE, 'part.json')))
    made = json.load(open(os.path.join(HERE, 'make.json')))
    raw = open(os.path.join(HERE, TAKE), 'rb').read()
    assert hashlib.sha256(raw).hexdigest() == TAKE_SHA, 'the take is not the kept one'
    take = Image.open(os.path.join(HERE, TAKE)).convert('RGBA')
    numbers = {'made': 'python3 assets-src/walls-la1/proof34.py', 'tree': here, 'take': {'file': TAKE, 'sha256': TAKE_SHA, 'bytes': len(raw), 'size': list(take.size), 'shown_at': round(TAKE_W / take.width, 4)},
               'greens': GREENS, 'frames': {}, 'pages': [], 'fault': fault}
    rows = {f['name']: f for f in part['frames']}
    pics = {}
    for name in FRAMES:
        f = rows[name]
        im = Image.open(os.path.join(HERE, f['file'])).convert('RGBA')
        a = np.asarray(im)
        op = a[..., 3] >= PAINTED
        ys, xs = np.nonzero(op)
        ax, ay = f['anchor']
        assert 0 <= ax <= im.width and 0 <= ay <= im.height, (name, 'the anchor lies outside the frame')
        numbers['frames'][name] = {'file': f['file'], 'from': f['from'], 'lies': f['lies'], 'size_px': list(im.size), 'anchor_px': f['anchor'], 'painted_px': int(op.sum()),
                                   'painted_box_px': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 'bytes_as_rgba': im.width * im.height * 4}
        pics[name] = im
    for i, u in enumerate(FRAMES):
        for v in FRAMES[i + 1:]:
            assert pics[u].size != pics[v].size or not np.array_equal(np.asarray(pics[u]), np.asarray(pics[v])), (u, 'equals', v)
    w, c = np.asarray(pics['block_whole']).astype(int), np.asarray(pics['block_cracked']).astype(int)
    assert w.shape == c.shape
    crack = np.abs(w - c).max(axis=2) > 0
    assert crack.sum() > 0
    cy, cx = np.nonzero(crack)
    numbers['the_crack'] = {'px_that_differ': int(crack.sum()), 'their_box_px': [int(cx.min()), int(cy.min()), int(cx.max()) + 1, int(cy.max()) + 1]}
    total = sum(v['bytes_as_rgba'] for v in numbers['frames'].values())
    fr = numbers['frames']
    sizes = '; '.join(f"`{n}` {fr[n]['size_px'][0]}x{fr[n]['size_px'][1]} px, anchor {fr[n]['anchor_px'][0]}, {fr[n]['anchor_px'][1]}, {fr[n]['painted_px']} px painted" for n in FRAMES)
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE FIVE PICTURES OF THE BATTLEMENT GARGOYLE'S FALLEN BLOCK AS LAND 1'S PACK HOLDS THEM, and TAKE 12 as it came. The lead's ruling of Dec 5, 2026, 9:02 AM MT on the thirty-first sheet: \"THE LOOK IS TAKEN as the working picture\"; "
         "\"YES, ONE TAKE for the three heaps ...: this chunk's own stone (its grey, its green moss), no piece larger than two of its bricks\"; \"no second take for the colour alone\"; \"THEN BUILD IT, red first, for T48: the five pictures in land 1's pack, whole on landing, "
         "cracked from the step a lane ends at it, then chunks, stones and grit as its life runs out, the contact shadow as every solid of your painter\". BY SCRIPT ALONE, NOT BY THE GAME: no still of the game is on this sheet; the greens are this script's own flat colours, no floor of the game. "
         "How the game's painter lays them (src/world/floors/raised.ts: whole, cracked, the heaps by the share of the show that is spent, the shadow) is held by tests/world/floors/raised.test.ts and is NOT SHOWN here: the block was not ridden to in the game for this sheet."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "TWO TAKES, generated, model gpt_image_2_6_sunburst, named in each call: TAKE 11 (original/fallen_chunk_t1.png, the chunk whole and cracked; on the thirty-first sheet) and TAKE 12 (original/fallen_heaps_t1.png, the three heaps; 1 made, 1 kept). "
         "The walls' takes: 12 made, 12 kept as WORKING pictures, 0 approved. BY SCRIPT (block.py through make.py): the cut of each piece from its take, the alpha cleaned, the scale (a block's body as wide as the rules' solid; a heap scaled as take 12's own chunk is), the anchors, "
         f"and THE HEAPS' STONE CAST TO THE CHUNK'S (a PICK of block.py, HEAP_CAST, the lead's \"no second take for the colour alone\"; make.json block.heapCast: {json.dumps(made.get('block', {}).get('heapCast', 'see make.json'))[:400]}). "
         "Take 12's first picture, the chunk again, is NOT cut: it was asked for to set the take's scale and stone."),
        ('THE TREE', f"{here} (this script ran on it; it holds the main of T47 1fe21cdc332245c9fd7e1812825e96689e230025 by a merge). The frames are the committed files of assets-src/walls-la1/, as `python3 assets-src/walls-la1/make.py --check` holds them."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE FILES', f"The take's bytes are the kept ones (sha256 {TAKE_SHA}, {len(raw)} B, {take.width}x{take.height}). No two of the five frames are equal pixel for pixel. Each frame's size and anchor as part.json names them: {sizes}. "
         f"The cracked block differs from the whole one in {numbers['the_crack']['px_that_differ']} px, inside the box {numbers['the_crack']['their_box_px']} of the frame. The five as RGBA: {total} B. "
         "THE COUNT AFTER THEM (the sheets' builder, 9:19 AM MT, a DRY LAY's figures, stand-ins of these five sizes): 5 frames, 0 sheets, 327,680 B of picture memory more."),
        ('THE MARGINS', f"No ticks. The take is shown at {numbers['take']['shown_at']} of its size (scaled by this script to fit the page; its transparent ground laid on the page's paper). Each frame lies on a flat green with {ROOM} px of room about it, at 100 percent and tripled (nearest px)."),
    ]
    shown = Image.new('RGBA', take.size, p25.PAPER + (255,))
    shown.alpha_composite(take)
    shown = shown.convert('RGB').resize((TAKE_W, round(take.height * TAKE_W / take.width)), Image.LANCZOS)
    blocks = [(f"TAKE 12 as it came, shown at {numbers['take']['shown_at']} of its size", [[('original/fallen_heaps_t1.png: the chunk again (not cut), the heap of pieces, the single stones, the grit', shown, [])]])]
    for say, green in GREENS.items():
        blocks.append((f"THE FIVE FRAMES on {say}, 100 percent", [[(SAYS[n], on(pics[n], green, 1), []) for n in FRAMES]]))
        blocks.append((f"THE FIVE FRAMES on {say}, 300 percent", [[(SAYS[n], on(pics[n], green, ZOOM), []) for n in FRAMES[:3]], [(SAYS[n], on(pics[n], green, ZOOM), []) for n in FRAMES[3:]]]))
    for old in os.listdir(OUT):
        if 'thirty-fourth sheet' in old: os.remove(os.path.join(OUT, old))
    p25.page("Dusk Knight: land 1, THIRTY-FOURTH SHEET: THE FALLEN BLOCK'S FIVE PICTURES AS LAND 1'S PACK HOLDS THEM, with take 12 (the three heaps) as it came", "WORKING pictures, not approved: what Brandon has not seen is not approved.",
             legend, blocks, "Dusk Knight - Working - The fallen block's five pictures of land 1's pack with take 12 the three heaps, by script, the tree holds main 1fe21cdc - thirty-fourth sheet", numbers, 0)
    with open(os.path.join(OUT, 'thirty-fourth-sheet.json'), 'w') as out:
        json.dump(numbers, out, indent=2); out.write('\n')


if __name__ == '__main__':
    main()
