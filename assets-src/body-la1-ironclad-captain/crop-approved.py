#!/usr/bin/env python3
"""Cuts the Ironclad Captain (EN3-1) off the approved sheet EN3 for the picture tool and for the proofs.

Run: python3 assets-src/body-la1-ironclad-captain/crop-approved.py <the approved sheet EN3>

  passed-in/EN3-1-ironclad-captain-crop.png  the Captain by the sheet's own alpha on white with a margin, WITHOUT
                                             the ring on the ground: Round 3 drew the elite rim as a ring on the
                                             ground, LR70 and LR202 set it as a line round the body drawn by code
                                             (game-plan/ENEMIES-elites.md l.34), so no key is to hold a ring.
  passed-in/EN3-1-ironclad-captain-cut.png   the same cut with its alpha, for the proof pictures.

The ring is taken away by its own place and colour: the pixels of the box's lowest part that are the ring's
ochre or its pale fringe and stand clear of the body, and the ochre against the body inside the thin band of the ring's own ellipse. The box and the colour test are this script's own (they are of the
picture, not of the game). Short dark arcs of the ring
stay behind the legs and under the rear boot: the prompts say they are no part of him. No picture tool is used.
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
BOX = (141, 53, 493, 476)   # the Captain's box on EN3, the ring with him
MARGIN = 24
BAND = (0.8, 1.06)          # the ring's band, in shares of its ellipse


def main():
    sheet = Image.open(sys.argv[1]).convert('RGBA')
    c = np.array(sheet.crop(BOX))
    r, g, b, a = (c[..., i].astype(int) for i in range(4))
    # the ring's ochre and its soft pale fringe: warm and not dark, far from the plate's black and the cloak's crimson
    lum = (r * 3 + g * 6 + b) // 10
    ochre = (a > 0) & (r >= g) & (g >= b) & (r - b > 35) & (lum > 95) & (r - g < 95)
    low = np.zeros_like(ochre)
    low[int(c.shape[0] * 0.72):, :] = True
    # the ring's own ellipse, read from the ochre that stands clear of the body: its middle, its half width and
    # its half height (the outermost ochre of the low part)
    body = ndimage.binary_opening((a > 0) & ~ochre, iterations=2)
    clear = ochre & low & ~ndimage.binary_dilation(body, iterations=3)
    ys, xs = np.nonzero(clear)
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    rx, ry = (xs.max() - xs.min()) / 2, (ys.max() - ys.min()) / 2
    yy, xx = np.mgrid[0:c.shape[0], 0:c.shape[1]]
    d = np.hypot((xx - cx) / rx, (yy - cy) / ry)
    # away from the body the ochre and its fringe go wherever they lie in the low part; against the body the ochre
    # goes only inside the ring's own thin band (BAND of its ellipse), so the gilt of the greaves stays
    near = ndimage.binary_dilation(body, iterations=2)
    band = (d >= BAND[0]) & (d <= BAND[1])
    c[..., 3] = np.where((low & ~near) | (band & ochre & low), 0, c[..., 3])
    # a pixel taken out of the middle of the body's own paint (the gilt of the tabard) comes back
    c[..., 3] = np.where(ndimage.binary_fill_holes(c[..., 3] > 0) & (c[..., 3] == 0), a, c[..., 3])
    # what is left hanging loose goes too: one body
    rest = c[..., 3] > 0
    lab, n = ndimage.label(rest)
    sizes = ndimage.sum(rest, lab, range(1, n + 1))
    c[..., 3] = np.where(lab == 1 + int(np.argmax(sizes)), c[..., 3], 0)
    print(f'the ring: middle {cx:.0f}, {cy:.0f}, half width {rx:.0f}, half height {ry:.0f}')
    cut = Image.fromarray(c)
    cut = cut.crop(cut.getbbox())
    os.makedirs(os.path.join(HERE, 'passed-in'), exist_ok=True)
    cut.save(os.path.join(HERE, 'passed-in', 'EN3-1-ironclad-captain-cut.png'))
    white = Image.new('RGBA', (cut.width + 2 * MARGIN, cut.height + 2 * MARGIN), (255, 255, 255, 255))
    white.alpha_composite(cut, (MARGIN, MARGIN))
    white.convert('RGB').save(os.path.join(HERE, 'passed-in', 'EN3-1-ironclad-captain-crop.png'))
    print(f'the Captain without the ring: {cut.width}x{cut.height}; on white {white.width}x{white.height}')


main()
