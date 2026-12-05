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
one joined part of the take's paint (the masonry with its lip of thrown earth) with the loose clods at its foot
(the smaller parts that lie in its box, widened). THE HEAPS, by the lead's ruling of 9:02 AM MT ("ONE TAKE for the
three heaps ...: this chunk's own stone (its grey, its green moss), no piece larger than two of its bricks"):
original/fallen_heaps_t1.png (take 12): one row of four pictures told apart by the clear columns between them, the
first the chunk again (painted there to set the take's scale; it is not cut), then the heap of broken pieces, the
scatter of single stones and the grit. The heaps are scaled AS THAT TAKE'S OWN CHUNK IS: its body brought to the
rules' width by the same measure as take 11's chunks, so a brick of a heap is as large as the take painted it
beside a brick of its chunk. The alpha is cleaned and the piece scaled down by its alpha's weight, as ring.py does
it, to the px a L of the walls' own part (part.json, `size`).

HOW LARGE: the rules' own. The block's body (its masonry in the rows BODY_ROWS of its height, without the loose
clods at its foot and the stones on its top) is as wide as the solid the rules raise for it: the kit card
S2's `Strike.across_L` (src/data/views.json, kitNumbers; src/sim/boss/skylord.ts l.184, `blockR`, half of it),
read here and typed nowhere. THE GROUND PIVOT, the place the rules hold: FOOT_FLAT of that radius above the
body's lowest row, as the small solids' (assets-src/floor-la1/solids.py, FOOT_FLAT: a PICK of that script). The
heaps lie with their middle on the place.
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
FOOT_FLAT = 0.5             # solids.py, FOOT_FLAT: the pivot lies this share of the radius above the body's lowest row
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


def body_of(lab, b):
    """The body: the block's own part, in the rows BODY_ROWS of its height; its first and last column there."""
    body = lab[b[1]:b[3], b[0]:b[2]] == b[5]
    h = b[3] - b[1]
    cols = np.flatnonzero(body[int(h * BODY_ROWS[0]):int(h * BODY_ROWS[1])].any(axis=0))
    return body, h, cols, cols[-1] - cols[0] + 1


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


def cut(px_per_l, across, write, said):
    """The five pieces, each handed to `write(name, piece, k, anchor, more, take)`: name as the dev page calls it."""
    a, lab, upper = parts(TAKE)
    blocks = sorted((b for b in upper if b[4] >= BIG), key=lambda b: b[0])
    assert len(blocks) == len(BLOCKS), f'the take holds {len(blocks)} chunks, not {len(BLOCKS)}'
    for name, b in zip(BLOCKS, blocks):
        own = lab == b[5]
        x0, y0, x1, y1 = b[:4]
        # The loose stones at its foot: the smaller parts whose middle lies in its box, widened.
        for q in upper:
            cx, cy = (q[0] + q[2]) / 2, (q[1] + q[3]) / 2
            if q[4] < BIG and b[0] - REACH <= cx < b[2] + REACH and b[1] <= cy < b[3] + REACH:
                own |= lab == q[5]; x0, y0, x1, y1 = min(x0, q[0]), min(y0, q[1]), max(x1, q[2]), max(y1, q[3])
        piece = a[y0:y1, x0:x1].copy()
        piece[~own[y0:y1, x0:x1]] = 0
        body, h, cols, wide = body_of(lab, b)
        k = across * px_per_l / wide
        # Its lowest row: the lowest row in which the body is at least half its width wide (under it, loose stones).
        widths = body.sum(axis=1)
        low = int(np.flatnonzero(widths >= wide / 2)[-1]) + 1
        ax = b[0] + (cols[0] + cols[-1] + 1) / 2 - x0
        ay = b[1] + low - FOOT_FLAT * (wide / 2) - y0
        write(name, piece, k, (ax, ay), {'bodyPx': int(wide), 'bodyL': across, 'bodyRows': [int(h * BODY_ROWS[0]) + b[1] - y0, int(h * BODY_ROWS[1]) + b[1] - y0], 'lowRow': b[1] + low - y0, **stone(piece)}, TAKE)
        if name == BLOCKS[0]: chunk_lit = lit([piece])
    # The heaps: take 12's row of four pictures, told apart by the clear columns between them; the first is the
    # chunk again and sets the scale (its body to the rules' width, as above), the three after it are the heaps.
    a, lab, found = parts(HEAP_TAKE)
    cols = np.flatnonzero((a[..., 3] >= JOINED).any(axis=0))
    cuts = np.flatnonzero(np.diff(cols) > CLEAR)
    runs = [(int(cols[s]), int(cols[e]) + 1) for s, e in zip([0, *(cuts + 1)], [*cuts, len(cols) - 1])]
    assert len(runs) == 1 + len(HEAPS), f'the heaps\' take holds {len(runs)} pictures, not {1 + len(HEAPS)}'
    chunk = max((q for q in found if runs[0][0] <= q[0] and q[2] <= runs[0][1]), key=lambda q: q[4])
    assert chunk[4] >= BIG, 'the heaps\' take holds no chunk at its left'
    wide = body_of(lab, chunk)[3]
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
    for name, (piece, n) in zip(HEAPS, heaps):
        was = stone(piece)['stoneRgb']
        piece = cast(piece, gain)
        write(name, piece, kh, (piece.shape[1] / 2, piece.shape[0] / 2), {'stones': n, 'stoneRgbAsPainted': was, **stone(piece)}, HEAP_TAKE)


def build(mk, ppl):
    """FOR THE GAME (make.py calls it; the lead's ruling of Dec 5, 2026, 9:02 AM MT: "the five pictures in land 1's
    pack"): the block's pieces as files (name -> RGBA), their frames for the walls' part.json and their facts for
    make.json. The same cut as the working one, at the walls' own px a L. A block STANDS and a heap LIES FLAT:
    make.py writes those words on the frames."""
    files, frames = {}, []
    across = across_l()
    said = {'acrossL': across, 'footFlat': FOOT_FLAT, 'pieces': {}, 'sha256': {t: mk.sha(os.path.join(HERE, t)) for t in (TAKE, HEAP_TAKE)}}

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
    frames, said = [], {'pxPerL': px_per_l, 'acrossL': across, 'footFlat': FOOT_FLAT, 'pieces': {}}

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
