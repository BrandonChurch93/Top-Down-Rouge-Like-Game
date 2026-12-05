#!/usr/bin/env python3
"""THE BATTLEMENT GARGOYLE'S FALLEN BLOCK OF LAND 1, A WORKING CUT FOR ITS LOOK SHEET (the lead's mail of Dec 5,
2026, 3:59 AM MT: "ITS PAINTED LOOK IS YOURS: a block of the keep's own stone, fallen from the battlement, in the
family of your wall pieces; a sheet to me first on land 1's floor"; game-plan/boss-cards/LA1-borderland-keep.md
l.104, l.116, l.121 to l.125).

    python3 assets-src/walls-la1/block.py out/work/floors/block-src

NOTHING OF THIS IS IN THE GAME: it writes a part of its own under out/ (git ignores it), `block-la1`, with a
part.json for the game's own packer, which the dev page tests/world/floors/dev/block.ts enters as a pack of its
own (`blockdev`). No file of assets-src/ and none of public/assets/ is written.

FROM TWO TAKES (the tool's files, bytes untouched). THE BLOCK, by the lead's word of Dec 5, 2026, 5:15 AM MT on the
twenty-ninth sheet ("ONE CHUNK THAT FELL ... The cracked piece is the SAME chunk with the crack"; "the corner-gone
piece left out"): original/fallen_chunk_t1.png (take 11), its left chunk whole and its right chunk cracked, each
one joined part of the take's paint (the masonry with its lip of thrown earth) with the loose clods at its foot
(the smaller parts that lie in its box, widened). THE HEAPS ("The heaps read as rubble and may stay"):
original/fallen_block_t1.png (take 9), the lower row's three heaps of the block shattered, each the joined parts
of one third of that row, scaled as that take's own three blocks were (the median of the three), as on the
twenty-ninth sheet. The alpha is cleaned and the piece scaled down by its alpha's weight, as ring.py does it, to
the px a L of the walls' own part (part.json, `size`).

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
HEAP_TAKE = 'original/fallen_block_t1.png' # take 9: its lower row, the three heaps (its upper row is left out)
BIG = 20000                 # px of the take: a joined part this large is a block or a heap's largest stone group
LEAST = 60                  # px of the take: a joined part smaller than this is haze, not a stone
REACH = 30                  # px of the take: how far past a block's box a loose stone at its foot may lie
BODY_ROWS = (0.35, 0.8)     # the rows of a block's height its body's width is read in (under the top stone, over the loose stones)
FOOT_FLAT = 0.5             # solids.py, FOOT_FLAT: the pivot lies this share of the radius above the body's lowest row
# What each chunk of take 11 is, from the left (the names the page and the sheet call them by).
BLOCKS = ('block_whole', 'block_cracked')
HEAPS = ('heap_chunks', 'heap_stones', 'heap_grit')


def across_l():
    cards = json.load(open(os.path.join(ROOT, 'src', 'data', 'views.json')))['kitNumbers']['cards']
    return cards['S2']['numbers']['Strike.across_L']


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else 'out/work/floors/block-src'
    assert out.startswith('out/'), 'the working cut is written under out/ alone'
    walls = json.load(open(os.path.join(HERE, 'part.json')))
    px_per_l = walls['size']['px'] / settings()[walls['size']['setting']]['value']
    across = across_l()
    folder = os.path.join(ROOT, out, PART)
    shutil.rmtree(folder, ignore_errors=True)
    os.makedirs(os.path.join(folder, 'original'))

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

    a, lab, upper = parts(TAKE)
    blocks = sorted((b for b in upper if b[4] >= BIG), key=lambda b: b[0])
    assert len(blocks) == len(BLOCKS), f'the take holds {len(blocks)} chunks, not {len(BLOCKS)}'
    frames, said = [], {'pxPerL': px_per_l, 'acrossL': across, 'footFlat': FOOT_FLAT, 'pieces': {}}

    def write(name, piece, k, anchor, more, take):
        im = scaled(piece, k)
        Image.fromarray(im, 'RGBA').save(os.path.join(folder, f'{name}.png'))
        frames.append({'name': name, 'file': f'{name}.png', 'anchor': [round(anchor[0] * k, 3), round(anchor[1] * k, 3)], 'from': take})
        said['pieces'][name] = {'px': [im.shape[1], im.shape[0]], 'L': [round(im.shape[1] / px_per_l, 4), round(im.shape[0] / px_per_l, 4)], 'anchorPx': [round(anchor[0] * k, 3), round(anchor[1] * k, 3)], 'scale': round(k, 5), **more}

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
        write(name, piece, k, (ax, ay), {'bodyPx': int(wide), 'bodyL': across, 'bodyRows': [int(h * BODY_ROWS[0]) + b[1] - y0, int(h * BODY_ROWS[1]) + b[1] - y0], 'lowRow': b[1] + low - y0}, TAKE)
    # The heaps: take 9's lower row, by the block of its upper row each lies under (the nearest block's middle),
    # at the scale that take's own blocks had on the twenty-ninth sheet.
    a, lab, found = parts(HEAP_TAKE)
    half = a.shape[0] * 0.55
    lower = [b for b in found if b[3] >= half]
    olds = sorted((b for b in found if b[3] < half and b[4] >= BIG), key=lambda b: b[0])
    assert len(olds) == len(HEAPS), f'the heaps\' take holds {len(olds)} blocks, not three'
    kh = float(np.median([across * px_per_l / body_of(lab, b)[3] for b in olds]))
    mids = [(b[0] + b[2]) / 2 for b in olds]
    for i, name in enumerate(HEAPS):
        mine = [q for q in lower if int(np.argmin([abs((q[0] + q[2]) / 2 - m) for m in mids])) == i]
        assert mine, f'the take holds no heap under the block {i}'
        x0, y0, x1, y1 = min(q[0] for q in mine), min(q[1] for q in mine), max(q[2] for q in mine), max(q[3] for q in mine)
        own = np.isin(lab[y0:y1, x0:x1], [q[5] for q in mine])
        piece = a[y0:y1, x0:x1].copy()
        piece[~own] = 0
        write(name, piece, kh, ((x1 - x0) / 2, (y1 - y0) / 2), {'stones': len(mine)}, HEAP_TAKE)
    said['heapScale'] = round(kh, 5)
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
