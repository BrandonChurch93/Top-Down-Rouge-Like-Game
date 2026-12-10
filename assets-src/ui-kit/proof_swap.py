#!/usr/bin/env python3
"""KIT 121, THE SWAP OF panel.frame (the lead's ruling R56 of Dec 9, 2026, 4:53 PM MT): sheets that set a still of a
screen with the record's picture of the frame (BEFORE) beside the same still with the picture drawn anew (AFTER).

    python3 assets-src/ui-kit/proof_swap.py <before folder> <after folder> <out folder> [--must-differ] [--says "<before>|<after>"]

The two folders hold the stills of tests/world/kit/stills.mjs, `<screen>/<moment>_<window>.png`, of the same moments.
For every still that both hold, the script FIRST PROVES THE TWO DIFFER: it counts the px whose colour is not the same
in both and says the count and the box that holds them; a pair with no differing px is said as SAME (the frame is not
drawn on that still, or the two folders are of one tree) and is given no sheet. With --must-differ a SAME pair, a
pair of two sizes or a still that only one folder holds makes the exit 1.

A sheet is, on top, the two whole stills side by side; under them, of each of the PANELS largest ones that differ
(a panel is a patch of differing px that hang together when each is spread by JOIN px: the rim of one frame), its
top left and its bottom right corner, each from BEFORE and from AFTER at CLOSE times its px with no smoothing, so
that a join, a gap between the rim and the floor, or a word on the rim is seen. It is a JPEG. It also writes
`swap.tsv` in the out folder: still, differing px, the box of all of them, the boxes of the panels, the sheet.

The sizes here are this proof's own (px of a sheet), no number of the game. Reads no clock and no random number.
Needs Pillow, numpy and scipy.

--says gives the sheets' head other words for the two sides than the swap's (the looks of the hands' three new rows,
proof_hands_lay.py: "by code today|the piece, not approved").
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HALF = 1200          # the width a whole still is shown at, each of the two
CORNER = 150         # the px of the still a corner's crop holds, each way
CLOSE = 3            # a corner is shown at this many times its px
PANELS = 2           # the corners of this many patches of differing px are shown, the largest first
JOIN = 4             # differing px this near hang together as one patch
OUTSIDE = 12         # a corner's crop begins this many px outside the patch's corner
GAP = 12
LABEL = 22
SAYS = ['the record\'s picture', 'drawn anew, not approved']   # the words of the two sides (--says)
GROUND = (24, 22, 20)
INK = (236, 226, 200)
QUALITY = 88


def stills(folder):
    out = {}
    for screen in sorted(os.listdir(folder)):
        at = os.path.join(folder, screen)
        if not os.path.isdir(at):
            continue
        for name in sorted(os.listdir(at)):
            if name.endswith('.png'):
                out[f'{screen}/{name}'] = os.path.join(at, name)
    return out


def corner(im, left, top):
    """The crop of CORNER px from (left, top), kept inside the still, at CLOSE times, no smoothing."""
    w, h = im.size
    left = min(max(left, 0), max(w - CORNER, 0))
    top = min(max(top, 0), max(h - CORNER, 0))
    crop = im.crop((left, top, min(left + CORNER, w), min(top + CORNER, h)))
    return crop.resize((crop.width * CLOSE, crop.height * CLOSE), Image.NEAREST)


def panels(differ):
    """The boxes (left, top, right, bottom) of the patches of differing px, the largest box first."""
    labelled, _ = ndimage.label(ndimage.binary_dilation(differ, iterations=JOIN))
    boxes = []
    for sl in ndimage.find_objects(labelled):
        ys, xs = np.nonzero(differ[sl])
        boxes.append((sl[1].start + int(xs.min()), sl[0].start + int(ys.min()), sl[1].start + int(xs.max()), sl[0].start + int(ys.max())))
    return sorted(boxes, key=lambda b: -(b[2] - b[0]) * (b[3] - b[1]))


def sheet(key, before, after, box, count, patches):
    w, h = before.size
    scale = min(1.0, HALF / w)
    small = (round(w * scale), round(h * scale))
    side = CORNER * CLOSE
    shown = patches[:PANELS]
    width = max(2 * small[0] + 3 * GAP, 2 * len(shown) * (side + GAP) + GAP)
    height = LABEL + small[1] + GAP + 2 * (LABEL + side + GAP) + GAP
    out = Image.new('RGB', (width, height), GROUND)
    draw = ImageDraw.Draw(out)
    draw.text((GAP, 4), f'{key}   BEFORE ({SAYS[0]})   |   AFTER ({SAYS[1]})   '
              f'{count} px differ in {len(patches)} patches, all in the box {box[0]}, {box[1]} to {box[2]}, {box[3]} of {w} x {h}', fill=INK)
    out.paste(before.resize(small, Image.LANCZOS), (GAP, LABEL))
    out.paste(after.resize(small, Image.LANCZOS), (2 * GAP + small[0], LABEL))
    y = LABEL + small[1] + GAP
    for word, im in (('BEFORE', before), ('AFTER', after)):
        draw.text((GAP, y + 4), f'{word}: of the {len(shown)} largest patches, the top left and the bottom right corner at {CLOSE} times: '
                  + '; '.join(f'{b[0]}, {b[1]} to {b[2]}, {b[3]}' for b in shown), fill=INK)
        for i, b in enumerate(shown):
            out.paste(corner(im, b[0] - OUTSIDE, b[1] - OUTSIDE), (GAP + 2 * i * (side + GAP), y + LABEL))
            out.paste(corner(im, b[2] + OUTSIDE - CORNER, b[3] + OUTSIDE - CORNER), (GAP + (2 * i + 1) * (side + GAP), y + LABEL))
        y += LABEL + side + GAP
    return out


def main(argv):
    must = '--must-differ' in argv
    args = [a for a in argv if a != '--must-differ']
    if '--says' in args:
        at = args.index('--says')
        SAYS[:] = args[at + 1].split('|')
        del args[at:at + 2]
        if len(SAYS) != 2:
            raise SystemExit(__doc__)
    if len(args) != 3:
        raise SystemExit(__doc__)
    before_at, after_at, out_at = args
    a, b = stills(before_at), stills(after_at)
    os.makedirs(out_at, exist_ok=True)
    rows, bad = [], 0
    for key in sorted(set(a) | set(b)):
        if key not in a or key not in b:
            print(f'ONLY ONE FOLDER HOLDS {key}')
            bad += 1
            continue
        before, after = Image.open(a[key]).convert('RGB'), Image.open(b[key]).convert('RGB')
        if before.size != after.size:
            print(f'TWO SIZES: {key}: {before.size} and {after.size}')
            bad += 1
            continue
        differ = (np.asarray(before) != np.asarray(after)).any(axis=2)
        count = int(differ.sum())
        if count == 0:
            print(f'SAME: {key}: no px differs')
            rows.append((key, 0, '', '', ''))
            bad += 1
            continue
        ys, xs = np.nonzero(differ)
        box = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))
        name = key.replace('/', ' ')[:-len('.png')] + ' before and after.jpg'
        patches = panels(differ)
        sheet(key, before, after, box, count, patches).save(os.path.join(out_at, name), quality=QUALITY)
        print(f'DIFFER: {key}: {count} px in {len(patches)} patches, box {box}: {name}')
        rows.append((key, count, ' '.join(map(str, box)), '; '.join(' '.join(map(str, b)) for b in patches), name))
    with open(os.path.join(out_at, 'swap.tsv'), 'w', encoding='utf8') as f:
        f.write('still\tdiffering px\tbox\tpatches\tsheet\n')
        for r in rows:
            f.write('\t'.join(map(str, r)) + '\n')
    print(f'{len(rows)} pairs read, {sum(1 for r in rows if r[1] > 0)} differ, {sum(1 for r in rows if r[1] == 0)} the same')
    if must and bad:
        sys.exit(1)


if __name__ == '__main__':
    main(sys.argv[1:])
