#!/usr/bin/env python3
"""The proof sheets of the rider in the level, made from the stills of src/world/rider/dev/proof.mjs
(proof/level.json names them and says where the rider stands on each). No words on a sheet.

  1  a sheet a window: the still at its own pixels, and beside it the approved sheets KN1 and SC1 at their own
     pixels (nothing scaled: a pixel of each is a pixel of the sheet)
  2  the rider cut from the wide still at 100 % and at 400 % (each pixel four times, no smoothing), beside the
     approved KN1-1 figure brought to the same pixels a L

  KN1=/tmp/ref/KN1-1.png SC1=/tmp/ref/SC1.png python3 assets-src/rider/level-proof.py
The approved sheets are read from the repo's history, never checked out whole:
  git show "origin/main:<path of rig-marks.json, approved.file>" > /tmp/ref/KN1-1.png   (SC1 the same way)
"""
import json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof as keys  # the approved figure's cut, the ground colour

PROOF = os.path.join(HERE, 'proof')
GROUND = keys.GROUND
GAP = 24
# the box cut round the rider, in L from his place on the ground: he and his lance, cape and shadow, with air
BOX_L = (-1.5, -1.6, 1.5, 0.5)


def main():
    facts = json.load(open(os.path.join(PROOF, 'level.json')))
    kn = Image.open(os.environ.get('KN1', '/tmp/ref/KN1-1.png')).convert('RGBA')
    sc = Image.open(os.environ.get('SC1', '/tmp/ref/SC1.png')).convert('RGBA')
    white = Image.new('RGBA', kn.size, (255, 255, 255, 255))
    white.alpha_composite(kn)
    made = []
    for key, w in facts['windows'].items():
        still = Image.open(os.path.join(keys.ROOT, w['file'])).convert('RGBA')
        col = max(kn.width, sc.width)
        W, H = still.width + GAP + col, max(still.height, kn.height + GAP + sc.height)
        out = Image.new('RGBA', (W, H), GROUND)
        out.alpha_composite(still, (0, 0))
        out.alpha_composite(white, (still.width + GAP, 0))
        out.alpha_composite(sc, (still.width + GAP, kn.height + GAP))
        name = f"Dusk Knight - Rider in the level beside KN1 and SC1, {w['name']} - {W}x{H}.png"
        out.convert('RGB').save(os.path.join(PROOF, name), optimize=True)
        made.append(name)
    # 2: the rider at 100 % and 400 %
    w = facts['windows']['wide']
    still = Image.open(os.path.join(keys.ROOT, w['file'])).convert('RGBA')
    px = w['rider']['pxPerL']
    x, y = w['rider']['x'], w['rider']['y']
    box = tuple(int(round(v)) for v in (x + BOX_L[0] * px, y + BOX_L[1] * px, x + BOX_L[2] * px, y + BOX_L[3] * px))
    cut = still.crop(box)
    fig, kn_px = keys.approved()
    small = fig.resize((round(fig.width * px / kn_px), round(fig.height * px / kn_px)), Image.LANCZOS)
    big = fig.resize((round(fig.width * 4 * px / kn_px), round(fig.height * 4 * px / kn_px)), Image.LANCZOS)
    cw, ch = cut.width, cut.height
    W, H = cw + GAP + cw + GAP + 4 * cw + GAP + 4 * cw, 4 * ch
    out = Image.new('RGBA', (W, H), GROUND)
    out.alpha_composite(cut, (0, (H - ch) // 2))
    out.alpha_composite(small, (cw + GAP + (cw - small.width) // 2, (H - small.height) // 2))
    out.alpha_composite(cut.resize((4 * cw, 4 * ch), Image.NEAREST), (2 * cw + 2 * GAP, 0))
    out.alpha_composite(big, (6 * cw + 3 * GAP + (4 * cw - big.width) // 2, (H - big.height) // 2))
    name = f'Dusk Knight - Rider at 100 and 400 percent beside KN1-1 - {W}x{H}.png'
    out.convert('RGB').save(os.path.join(PROOF, name), optimize=True)
    made.append(name)
    for n in made:
        print(n)


if __name__ == '__main__':
    main()
