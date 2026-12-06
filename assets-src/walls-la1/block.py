#!/usr/bin/env python3
"""THE BATTLEMENT GARGOYLE'S FALLEN BLOCK OF LAND 1 (the lead's mail of Dec 5, 2026, 3:59 AM MT: "ITS PAINTED LOOK IS
YOURS: a block of the keep's own stone, fallen from the battlement, in the family of your wall pieces";
game-plan/boss-cards/LA1-borderland-keep.md l.104, l.116, l.121 to l.125).

FOR THE GAME (the lead's ruling of Dec 5, 2026, 9:02 AM MT on the thirty-first sheet: "THE LOOK IS TAKEN as the
working picture ... THEN BUILD IT ...: the five pictures in land 1's pack"): make.py calls build() and the five
pieces are frames of the walls' own part, each name behind GAME.

    python3 assets-src/walls-la1/block.py out/work/floors/block-src

THE WORKING CUT FOR A LOOK SHEET, as before: a part of its own under out/ (git ignores it), `block-la1`, with a
part.json for the game's own packer, which the dev page tests/world/floors/dev/block.ts enters as a pack of its
own (`blockdev`). That call writes no file of assets-src/ and none of public/assets/.

FROM TWO TAKES (the tool's files, bytes untouched). THE BLOCK, by the lead's word of Dec 5, 2026, 5:15 AM MT on the
twenty-ninth sheet ("ONE CHUNK THAT FELL ... The cracked piece is the SAME chunk with the crack"; "the corner-gone
piece left out"): original/fallen_chunk_t1.png (take 11), its left chunk whole and its right chunk cracked, each
one joined part of the take's paint with the loose stones at its foot (the smaller parts that lie in its box,
widened). ITS LIP OF THROWN EARTH IS CUT BY SCRIPT (the lead's ruling of Dec 5, 2026, 12:17 PM MT on the
thirty-fifth sheet: "Q1 YES (the pictures own lip of earth cut from the two standing frames by script, so the
solids shared shadow shows"): masonry() below, and the clods of earth beside it go with it; what stands is the
masonry and its loose stones. The body, the scale and the pivot are read on the take's own part, its lip with it,
as before the cut (the lip is where the take set the ground): the cut moves neither the block's size nor its place. THE HEAPS, by the lead's ruling of 9:02 AM MT ("ONE TAKE for the
three heaps ...: this chunk's own stone (its grey, its green moss), no piece larger than two of its bricks"):
original/fallen_heaps_t1.png (take 12): one row of four pictures told apart by the clear columns between them, the
first the chunk again (painted there to set the take's scale; it is not cut), then the heap of broken pieces, the
scatter of single stones and the grit. The heaps are scaled AS THAT TAKE'S OWN CHUNK IS: its body brought to the
rules' width by the same measure as take 11's chunks, so a brick of a heap is as large as the take painted it
beside a brick of its chunk. THE HEAPS' EARTH IS CAST TO THE CHUNK'S STONE (the same
ruling: "Q2 YES (the heaps cast raised toward the blocks stone, same frames"): rubble() below. The alpha is cleaned and the piece scaled down by its alpha's weight, as ring.py does
it, to the px a L of the walls' own part (part.json, `size`).

HOW LARGE: the rules' own. The block's body (its masonry in the rows BODY_ROWS of its height, without the loose
clods at its foot and the stones on its top) is as wide as the solid the rules raise for it: the kit card
S2's `Strike.across_L` (src/data/views.json, kitNumbers; src/sim/boss/skylord.ts l.184, `blockR`, half of it),
read here and typed nowhere. THE GROUND PIVOT, the place the rules hold: FOOT_UNDER of that radius above the
body's lowest row as the take painted it (a PICK below: the block stands on its solid's lower edge). The
heaps lie with their middle on the place. THE CRACK of the cracked chunk is made to read at the game's size by
script (a PICK below: crack()).
"""
import json, os, shutil, sys
sys.dont_write_bytecode = True

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from ring import clean, scaled, settings, JOINED  # noqa: E402

PART = 'block-la1'
PACK = 'blockdev'
TAKE = 'original/fallen_chunk_t1.png'      # take 11: the chunk that fell, whole and cracked
HEAP_TAKE = 'original/fallen_heaps_t1.png' # take 12: the chunk again (the take's scale) and its three heaps
BIG = 20000                 # px of the take: a joined part this large is a block or a heap's largest stone group
LEAST = 60                  # px of the take: a joined part smaller than this is haze, not a stone
REACH = 30                  # px of the take: how far past a block's box a loose stone at its foot may lie
BODY_ROWS = (0.35, 0.8)     # the rows of a block's height its body's width is read in (under the top stone, over the loose stones)
# PICK (a look value of a WORKING picture; the thirty-seventh sheet, fault 7 and "THE PIVOT", my pick; the lead's mail
# of Dec 5, 2026, 3:31 PM MT: "build on your picks meanwhile, none is refused"): THE BLOCK STANDS ON ITS SOLID'S LOWER
# EDGE. The pivot lies FOOT_UNDER of the solid's radius above the body's lowest row as the take painted it (its lip
# with it: where the take set the ground), so the picture's foot, its loose stones with it, lies just inside the
# lower edge of the round the rules hold and a body that comes from below is stopped at what is seen. Until then the
# pivot lay half the radius above that row (the small solids' FOOT_FLAT, assets-src/floor-la1/solids.py) and, the lip
# cut, the lower third of the solid was bare ground (measured on the thirty-seventh sheet).
FOOT_UNDER = 0.9
# PICK (look values of a WORKING picture; the thirty-seventh sheet, fault 6, my pick, the same mail): THE CRACK READS
# AT THE GAME'S SIZE. The take painted the crack a few px wide, which is less than a px of the pack. The crack is
# found by setting the cracked chunk on the whole one (the take painted the same chunk twice): a px of the cracked
# chunk is of the crack where it is darker by CRACK_DARKER of 255 or more than the darkest px of the whole chunk
# within CRACK_SLACK px of it (so a joint both chunks have is none), in a joined part of CRACK_LEAST px or more. The
# crack is closed over gaps of CRACK_CLOSE px, widened CRACK_WIDE px each way and its px multiplied by CRACK_SHADE.
CRACK_SLACK, CRACK_DARKER, CRACK_LEAST = 2, 25, 100
CRACK_CLOSE, CRACK_WIDE, CRACK_SHADE = 3, 5, 0.35
STONE_SAT, STONE_LIGHT = 0.26, 110   # stone(): a px this little saturated and this light (of 255) is stone, not moss or earth
# PICK (a look value of a WORKING picture; the lead's ruling of Dec 5, 2026, 9:02 AM MT: "so that a chunk of small grey
# bricks does not burst into large cream stones", and "no second take for the colour alone"): THE HEAPS' STONE IS CAST
# TO THE CHUNK'S BY SCRIPT. Take 12 painted its stones paler than take 11's chunk (read by this script and written in
# the facts): each heap px is multiplied, channel by channel, by ONE gain for all three heaps, the one that brings
# the middle colour of the heaps' LIT stone (the lightest LIT_SHARE of their stone px) to the middle colour of the
# chunk's lit stone; a px takes the whole gain where it is stone and none where it is moss or earth (by its
# saturation, from STONE_SAT to CAST_NONE_SAT). HEAP_CAST: how far, 0 not at all, 1 wholly.
HEAP_CAST = 1.0
LIT_SHARE = 0.2
CAST_NONE_SAT = 0.40
# PICK (look values of a WORKING picture; the lead's ruling of Dec 5, 2026, 12:17 PM MT, Q1): THE LIP OF EARTH, told by
# its colour and its place. A px is earth where its hue is at most EARTH[0] degrees and its saturation at least
# EARTH[1]; a patch of earth (opened LIP_OPEN px, so a warm fleck of a stone is none) is of the lip where it holds
# LIP_LEAST px or more, begins under LIP_ROWS of the block's height (a warm stone of the top is no lip) and lies
# within LIP_EDGE px of the block's outline; it grows LIP_GROW px over the looser brown beside it (LOOSE: hue, saturation)
# and LIP_RIM px over its own dark outline (lighter than LIP_DARK of 255 it is not). The cut edge is rounded: within
# LIP_NEAR px of the cut, what a square of LIP_SMOOTH px a side and a half cannot enter goes too (tags and slivers).
# A loose part at the foot is a clod, not a stone, where less than STONE_PART of its px are neither earth nor dark.
EARTH = (36, 0.33)
LOOSE = (45, 0.22)
LIP_OPEN, LIP_LEAST, LIP_ROWS, LIP_EDGE = 2, 300, 0.5, 3
LIP_GROW, LIP_RIM, LIP_DARK = 8, 2, 75
LIP_SMOOTH, LIP_NEAR = 4, 14
STONE_PART = 0.5
# PICK (look values of a WORKING picture; the same ruling, Q2): THE HEAPS' EARTH IS CAST TO THE CHUNK'S STONE. The
# stones' cast above was whole already (HEAP_CAST 1.0) and the heaps still read as a patch of dirt, for most of
# their px are the brown earth the take laid under the stones (measured by this script, the facts' `earthShare`).
# Each earth px of a heap (HEAP_EARTH: hue at most, saturation at least) goes HEAP_RUBBLE of the way to the middle
# colour of the chunk's stone, keeping its own light and dark (its light over the middle light of the heaps' earth):
# the brown bed becomes the block's own crushed stone. 0 not at all, 1 wholly.
HEAP_EARTH = (40, 0.28)
HEAP_RUBBLE = 0.8
CLEAR = 8                   # px of take 12: clear columns this many or more part two of its pictures
# What each chunk of take 11 is, from the left (the names the page and the sheet call them by).
BLOCKS = ('block_whole', 'block_cracked')
HEAPS = ('heap_chunks', 'heap_stones', 'heap_grit')
GAME = 'block_'             # a heap's name in the walls' own part, for the game (make.py): `block_<name>`; a block keeps its own


def across_l():
    cards = json.load(open(os.path.join(ROOT, 'src', 'data', 'views.json')))['kitNumbers']['cards']
    return cards['S2']['numbers']['Strike.across_L']


def parts(take):
    a = clean(np.asarray(Image.open(os.path.join(HERE, take)).convert('RGBA')))
    lab, _ = ndimage.label(a[..., 3] >= JOINED)
    found = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        n = int((lab[sl] == i + 1).sum())
        if n >= LEAST: found.append((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop, n, i + 1))
    return a, lab, found


def tones(a):
    """Hue (degrees), saturation (0 to 1) and light (0 to 255) of each px."""
    r, g, b = (a[..., i].astype(float) for i in range(3))
    hi, lo = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    d = np.maximum(hi - lo, 1e-6)
    hue = np.where(hi == r, ((g - b) / d) % 6, np.where(hi == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return hue, (hi - lo) / np.maximum(hi, 1), hi


def masonry(a, lab, b):
    """The block's own part WITHOUT ITS LIP OF EARTH (the PICK above): a mask of the take, and how many px were cut."""
    hue, sat, light = tones(a)
    own = lab == b[5]
    core, _ = ndimage.label(ndimage.binary_opening(own & (hue <= EARTH[0]) & (sat >= EARTH[1]), iterations=LIP_OPEN))
    edge = ndimage.binary_dilation(~(a[..., 3] >= JOINED), iterations=LIP_EDGE)
    under = b[1] + LIP_ROWS * (b[3] - b[1])
    lip = np.isin(core, [i + 1 for i, sl in enumerate(ndimage.find_objects(core))
                         if sl[0].start >= under and (core[sl] == i + 1).sum() >= LIP_LEAST and (edge[sl] & (core[sl] == i + 1)).any()])
    for reach, where in ((LIP_GROW, own & (hue <= LOOSE[0]) & (sat >= LOOSE[1])), (LIP_RIM, own & (light < LIP_DARK))):
        for _ in range(reach): lip |= ndimage.binary_dilation(lip) & where
    left = own & ~lip
    entered = ndimage.binary_opening(left, structure=np.ones((3, 3), bool), iterations=LIP_SMOOTH)
    lip |= left & ndimage.binary_dilation(lip, iterations=LIP_NEAR) & ~entered
    # What is left: its largest joined part is the masonry; a smaller one is a stone the lip held (kept as a loose
    # stone, where it is LEAST px or more and stone) or a crumb of the lip (cut).
    parts_left, n = ndimage.label(own & ~lip)
    sizes = ndimage.sum(own & ~lip, parts_left, range(1, n + 1))
    body = parts_left == int(np.argmax(sizes)) + 1
    freed = np.zeros_like(body)
    for i in range(n):
        if sizes[i] >= LEAST and not body[parts_left == i + 1].any() and is_stone(a, parts_left == i + 1): freed |= parts_left == i + 1
    return body, freed, int(own.sum() - body.sum() - freed.sum())


def crack(a, lab, whole, cracked):
    """The crack of the chunk `cracked` (the PICK above), found against the chunk `whole`: a mask of the take, widened,
    and how many px the take's own crack holds."""
    def light(b):
        c = a[b[1]:b[3], b[0]:b[2], :3].max(axis=2).astype(float)
        c[lab[b[1]:b[3], b[0]:b[2]] != b[5]] = 255
        return c
    was, now = light(whole), light(cracked)
    if was.shape != now.shape: was = np.asarray(Image.fromarray(was.astype(np.float32), 'F').resize((now.shape[1], now.shape[0]), Image.BILINEAR)).astype(float)
    own = lab[cracked[1]:cracked[3], cracked[0]:cracked[2]] == cracked[5]
    darker = own & (now < ndimage.minimum_filter(was, size=2 * CRACK_SLACK + 1) - CRACK_DARKER)
    parts_of, n = ndimage.label(darker, structure=np.ones((3, 3), bool))
    sizes = ndimage.sum(darker, parts_of, range(1, n + 1))
    core = np.isin(parts_of, [i + 1 for i in range(n) if sizes[i] >= CRACK_LEAST])
    wide = ndimage.binary_dilation(ndimage.binary_closing(core, iterations=CRACK_CLOSE), iterations=CRACK_WIDE) & own
    mask = np.zeros(lab.shape, bool)
    mask[cracked[1]:cracked[3], cracked[0]:cracked[2]] = wide
    return mask, int(core.sum())


def is_stone(a, part):
    """Whether a loose part is a stone and not a clod of earth: STONE_PART of its px or more neither earth nor dark."""
    hue, sat, light = tones(a[part])
    return float((~((hue <= EARTH[0]) & (sat >= EARTH[1])) & (light >= LIP_DARK)).mean()) >= STONE_PART


def body_of(body):
    """The body: the block's masonry (a mask of the take), in the rows BODY_ROWS of its height; its box, its first
    and last column there (of the box)."""
    rows, columns = np.flatnonzero(body.any(axis=1)), np.flatnonzero(body.any(axis=0))
    box = (int(columns[0]), int(rows[0]), int(columns[-1]) + 1, int(rows[-1]) + 1)
    body = body[box[1]:box[3], box[0]:box[2]]
    h = box[3] - box[1]
    cols = np.flatnonzero(body[int(h * BODY_ROWS[0]):int(h * BODY_ROWS[1])].any(axis=0))
    return body, h, cols, cols[-1] - cols[0] + 1, box


def stone(piece):
    """The middle colour of a piece's stone and the share of its whole px that are stone: the px that are neither
    moss nor thrown earth, told by their colour alone (a stone is pale and of low saturation). For the facts, to set
    a heap's stone beside its chunk's."""
    px = piece[piece[..., 3] == 255][:, :3].astype(float)
    hi, lo = px.max(axis=1), px.min(axis=1)
    grey = ((hi - lo) / np.maximum(hi, 1) <= STONE_SAT) & (hi >= STONE_LIGHT)
    return {'stoneRgb': [int(v) for v in np.median(px[grey], axis=0)], 'stoneShare': round(float(grey.mean()), 4)}


def lit(pieces):
    """The middle colour of the lit stone of `pieces`: of the lightest LIT_SHARE of their stone px (stone as stone() tells it)."""
    px = np.concatenate([q[q[..., 3] == 255][:, :3].astype(float) for q in pieces])
    hi, lo = px.max(axis=1), px.min(axis=1)
    px, hi = px[((hi - lo) / np.maximum(hi, 1) <= STONE_SAT) & (hi >= STONE_LIGHT)], hi[((hi - lo) / np.maximum(hi, 1) <= STONE_SAT) & (hi >= STONE_LIGHT)]
    return np.median(px[hi >= np.percentile(hi, 100 * (1 - LIT_SHARE))], axis=0)


def cast(piece, gain):
    """`piece` with its stone multiplied by `gain` (a number a channel): whole on stone, none on moss and earth."""
    out = piece.astype(float)
    hi, lo = out[..., :3].max(axis=2), out[..., :3].min(axis=2)
    w = np.clip((CAST_NONE_SAT - (hi - lo) / np.maximum(hi, 1)) / (CAST_NONE_SAT - STONE_SAT), 0, 1)[..., None]
    out[..., :3] *= 1 + w * (gain - 1)
    return np.clip(np.round(out), 0, 255).astype(np.uint8)


def rubble(piece, was, to, mid):
    """`piece` with the earth of `was` (the same piece as painted) brought HEAP_RUBBLE of the way to the stone `to`,
    each px by its own light over `mid`, the middle light of the heaps' earth."""
    hue, sat, light = tones(was)
    earth = (was[..., 3] > 0) & (hue <= HEAP_EARTH[0]) & (sat >= HEAP_EARTH[1])
    out = piece.astype(float)
    out[earth, :3] = (1 - HEAP_RUBBLE) * out[earth, :3] + HEAP_RUBBLE * to[None, :] * (light[earth] / mid)[:, None]
    return np.clip(np.round(out), 0, 255).astype(np.uint8)


def earth_share(piece):
    hue, sat, _ = tones(piece)
    whole = piece[..., 3] == 255
    return round(float(((hue <= HEAP_EARTH[0]) & (sat >= HEAP_EARTH[1]))[whole].mean()), 4)


def cut(px_per_l, across, write, said):
    """The five pieces, each handed to `write(name, piece, k, anchor, more, take)`: name as the dev page calls it."""
    a, lab, upper = parts(TAKE)
    blocks = sorted((b for b in upper if b[4] >= BIG), key=lambda b: b[0])
    assert len(blocks) == len(BLOCKS), f'the take holds {len(blocks)} chunks, not {len(BLOCKS)}'
    said['lip'] = {}
    # THE CRACK, found on the take as painted; it is shaded on the cut piece alone, after the lip is told (the lip is
    # told by the take's own colours), in memory: the take's file is never written.
    cracked, crack_px = crack(a, lab, blocks[0], blocks[1])
    said['crack'] = {'takePx': crack_px, 'widenedPx': int(cracked.sum()), 'shade': CRACK_SHADE}
    for name, b in zip(BLOCKS, blocks):
        own, freed, lip_px = masonry(a, lab, b)
        # THE BODY, THE SCALE AND THE PIVOT ARE READ ON THE TAKE'S OWN PART, ITS LIP WITH IT, as before the cut: the
        # lip is where the take set the ground, so the cut moves neither the block's size nor its place, and the
        # solids' shared shadow lies where the lip lay.
        body, h, cols, wide, m = body_of(lab == b[5])
        own |= freed
        rows, columns = np.flatnonzero(own.any(axis=1)), np.flatnonzero(own.any(axis=0))
        x0, y0, x1, y1 = int(columns[0]), int(rows[0]), int(columns[-1]) + 1, int(rows[-1]) + 1
        # The loose stones at its foot: the smaller parts whose middle lies in its box (the take's, with the lip),
        # widened, and that are stone; a clod of earth goes with the lip.
        stones, clods = 0, 0
        for q in upper:
            cx, cy = (q[0] + q[2]) / 2, (q[1] + q[3]) / 2
            if q[4] < BIG and b[0] - REACH <= cx < b[2] + REACH and b[1] <= cy < b[3] + REACH:
                if not is_stone(a, lab == q[5]): clods += 1; lip_px += q[4]; continue
                stones += 1; own |= lab == q[5]; x0, y0, x1, y1 = min(x0, q[0]), min(y0, q[1]), max(x1, q[2]), max(y1, q[3])
        piece = a[y0:y1, x0:x1].copy()
        piece[~own[y0:y1, x0:x1]] = 0
        if name == BLOCKS[1]:
            shaded = piece[..., :3].astype(float)
            shaded[cracked[y0:y1, x0:x1]] *= CRACK_SHADE
            piece[..., :3] = np.clip(np.round(shaded), 0, 255).astype(np.uint8)
        k = across * px_per_l / wide
        # Its lowest row: the lowest row in which the body is at least half its width wide (under it, loose stones).
        widths = body.sum(axis=1)
        low = int(np.flatnonzero(widths >= wide / 2)[-1]) + 1
        ax = m[0] + (cols[0] + cols[-1] + 1) / 2 - x0
        ay = m[1] + low - FOOT_UNDER * (wide / 2) - y0
        assert 0 <= ay < y1 - y0, 'the pivot lies in the picture'
        said['lip'][name] = {'cutPx': int(lip_px), 'looseStones': stones + ndimage.label(freed)[1], 'clodsCut': clods, 'earthShareLeft': earth_share(piece)}
        write(name, piece, k, (ax, ay), {'bodyPx': int(wide), 'bodyL': across, 'bodyRows': [int(h * BODY_ROWS[0]) + m[1] - y0, int(h * BODY_ROWS[1]) + m[1] - y0], 'lowRow': m[1] + low - y0, **stone(piece)}, TAKE)
        if name == BLOCKS[0]:
            chunk_lit = lit([piece])
            sat = tones(piece)[1]
            chunk_stone = np.median(piece[(piece[..., 3] == 255) & (sat <= STONE_SAT)][:, :3].astype(float), axis=0)
    # The heaps: take 12's row of four pictures, told apart by the clear columns between them; the first is the
    # chunk again and sets the scale (its body to the rules' width, as above), the three after it are the heaps.
    a, lab, found = parts(HEAP_TAKE)
    cols = np.flatnonzero((a[..., 3] >= JOINED).any(axis=0))
    cuts = np.flatnonzero(np.diff(cols) > CLEAR)
    runs = [(int(cols[s]), int(cols[e]) + 1) for s, e in zip([0, *(cuts + 1)], [*cuts, len(cols) - 1])]
    assert len(runs) == 1 + len(HEAPS), f'the heaps\' take holds {len(runs)} pictures, not {1 + len(HEAPS)}'
    chunk = max((q for q in found if runs[0][0] <= q[0] and q[2] <= runs[0][1]), key=lambda q: q[4])
    assert chunk[4] >= BIG, 'the heaps\' take holds no chunk at its left'
    wide = body_of(lab == chunk[5])[3]
    kh = across * px_per_l / wide
    said['heapScale'] = round(float(kh), 5)
    said['heapChunkBodyPx'] = int(wide)
    heaps = []
    for c0, c1 in runs[1:]:
        mine = [q for q in found if c0 <= q[0] and q[2] <= c1]
        assert mine, f'the take holds no heap in the columns {c0} to {c1}'
        x0, y0, x1, y1 = min(q[0] for q in mine), min(q[1] for q in mine), max(q[2] for q in mine), max(q[3] for q in mine)
        own = np.isin(lab[y0:y1, x0:x1], [q[5] for q in mine])
        piece = a[y0:y1, x0:x1].copy()
        piece[~own] = 0
        heaps.append((piece, len(mine)))
    heap_lit = lit([h[0] for h in heaps])
    gain = 1 + HEAP_CAST * (chunk_lit / heap_lit - 1)
    said['heapCast'] = {'share': HEAP_CAST, 'chunkLitRgb': [int(round(v)) for v in chunk_lit], 'heapsLitRgb': [int(round(v)) for v in heap_lit], 'gain': [round(float(v), 4) for v in gain],
                        'heapsLitRgbAfter': [int(round(v)) for v in lit([cast(h[0], gain) for h in heaps])]}
    earth = np.concatenate([tones(h[0])[2][(h[0][..., 3] > 0) & (tones(h[0])[0] <= HEAP_EARTH[0]) & (tones(h[0])[1] >= HEAP_EARTH[1])] for h in heaps])
    mid = float(np.median(earth))
    said['heapRubble'] = {'share': HEAP_RUBBLE, 'chunkStoneRgb': [int(round(v)) for v in chunk_stone], 'earthLightMid': round(mid, 1), 'earthShare': {}, 'earthShareAfter': {}}
    for name, (painted, n) in zip(HEAPS, heaps):
        was = stone(painted)['stoneRgb']
        piece = rubble(cast(painted, gain), painted, chunk_stone, mid)
        said['heapRubble']['earthShare'][name], said['heapRubble']['earthShareAfter'][name] = earth_share(painted), earth_share(piece)
        write(name, piece, kh, (piece.shape[1] / 2, piece.shape[0] / 2), {'stones': n, 'stoneRgbAsPainted': was, **stone(piece)}, HEAP_TAKE)


def build(mk, ppl):
    """FOR THE GAME (make.py calls it; the lead's ruling of Dec 5, 2026, 9:02 AM MT: "the five pictures in land 1's
    pack"): the block's pieces as files (name -> RGBA), their frames for the walls' part.json and their facts for
    make.json. The same cut as the working one, at the walls' own px a L. A block STANDS and a heap LIES FLAT:
    make.py writes those words on the frames."""
    files, frames = {}, []
    across = across_l()
    said = {'acrossL': across, 'footUnder': FOOT_UNDER, 'pieces': {}, 'sha256': {t: mk.sha(os.path.join(HERE, t)) for t in (TAKE, HEAP_TAKE)}}

    def write(name, piece, k, anchor, more, take):
        name = name if name in BLOCKS else f'{GAME}{name}'
        im = scaled(piece, k)
        files[f'{name}.png'] = im
        frames.append({'name': name, 'file': f'{name}.png', 'anchor': [round(float(anchor[0] * k), 3), round(float(anchor[1] * k), 3)], 'from': take})
        said['pieces'][name] = {'px': [im.shape[1], im.shape[0]], 'L': [round(im.shape[1] / ppl, 4), round(im.shape[0] / ppl, 4)], 'scale': round(float(k), 5), 'stoneRgb': more['stoneRgb'], 'stoneShare': more['stoneShare']}
    cut(ppl, across, write, said)
    said['memory_B'] = int(sum(im.shape[0] * im.shape[1] * 4 for im in files.values()))
    return files, frames, said


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else 'out/work/floors/block-src'
    assert out.startswith('out/'), 'the working cut is written under out/ alone'
    walls = json.load(open(os.path.join(HERE, 'part.json')))
    px_per_l = walls['size']['px'] / settings()[walls['size']['setting']]['value']
    across = across_l()
    folder = os.path.join(ROOT, out, PART)
    shutil.rmtree(folder, ignore_errors=True)
    os.makedirs(os.path.join(folder, 'original'))
    frames, said = [], {'pxPerL': px_per_l, 'acrossL': across, 'footUnder': FOOT_UNDER, 'pieces': {}}

    def write(name, piece, k, anchor, more, take):
        im = scaled(piece, k)
        Image.fromarray(im, 'RGBA').save(os.path.join(folder, f'{name}.png'))
        frames.append({'name': name, 'file': f'{name}.png', 'anchor': [round(anchor[0] * k, 3), round(anchor[1] * k, 3)], 'from': take})
        said['pieces'][name] = {'px': [im.shape[1], im.shape[0]], 'L': [round(im.shape[1] / px_per_l, 4), round(im.shape[0] / px_per_l, 4)], 'anchorPx': [round(anchor[0] * k, 3), round(anchor[1] * k, 3)], 'scale': round(k, 5), **more}
    cut(px_per_l, across, write, said)
    for take in (TAKE, HEAP_TAKE): shutil.copyfile(os.path.join(HERE, take), os.path.join(folder, take))
    part = {
        'part': PART, 'pack': PACK,
        'working': 'WORKING pictures cut by script for a look sheet (the lead\'s mail of Dec 5, 2026, 3:59 AM MT): not approved, not in the game, in no pack the game loads.',
        'size': {'px': walls['size']['px'], 'setting': walls['size']['setting']}, 'alpha': 'asis', 'anchor': 'centre', 'frames': frames,
    }
    json.dump(part, open(os.path.join(folder, 'part.json'), 'w'), indent=1)
    json.dump(said, open(os.path.join(folder, 'block.json'), 'w'), indent=1)
    print(json.dumps({k: v for k, v in said.items() if k != 'pieces'}))
    for n, v in said['pieces'].items(): print(n, v)


if __name__ == '__main__':
    main()
