#!/usr/bin/env python3
"""The WORKING pictures of this part that were passed in to the takes of his stronger form beside the approved ones.

Run: python3 assets-src/body-la1-brigand-quarrelmaster/pass-working.py   (after cut-layers.py)

Writes, under passed-in/, each laid on white (a take reads a clear ground badly):
  working-bow-layer.png       layers/bow.png, the plain form's level layer, cut to its paint with a margin
  working-dreadbow-layer.png  layers/dreadbow.png, the doubled bow's level layer, cut to its paint with a margin
  working-t1_death.png        original/t1_death.png whole, the plain form's death
  working-t1_open.png         original/t1_open.png whole, the plain form's Reload
None of them is an approved picture: each is a made picture of this folder, shown to a take for how a layer or a
sheet of keys is BUILT, never for what the doubled crossbow looks like (that is the approved EN9-2 alone).
Nothing is typed but the margin, a picture's own layout.
"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
MARGIN = 24


def on_white(im):
    white = Image.new('RGB', im.size, (255, 255, 255))
    white.paste(im, (0, 0), im)
    return white


def layer(name):
    im = Image.open(os.path.join(HERE, 'layers', name)).convert('RGBA')
    ys, xs = np.where(np.asarray(im)[..., 3] > 0)
    cut = im.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    out = Image.new('RGBA', (cut.width + 2 * MARGIN, cut.height + 2 * MARGIN), (0, 0, 0, 0))
    out.paste(cut, (MARGIN, MARGIN))
    return on_white(out)


os.makedirs(os.path.join(HERE, 'passed-in'), exist_ok=True)
for out, im in (('working-bow-layer.png', layer('bow.png')), ('working-dreadbow-layer.png', layer('dreadbow.png')),
                ('working-t1_death.png', on_white(Image.open(os.path.join(HERE, 'original', 't1_death.png')).convert('RGBA'))),
                ('working-t1_open.png', on_white(Image.open(os.path.join(HERE, 'original', 't1_open.png')).convert('RGBA')))):
    im.save(os.path.join(HERE, 'passed-in', out))
    print(out, f'{im.width}x{im.height}')
