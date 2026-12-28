"""Cut flat, repeatable ground from the interior of the approved LA7 canvas."""
import hashlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

here = Path(__file__).resolve().parent
original = here / 'original/la7.png'
assert hashlib.sha256(original.read_bytes()).hexdigest() == '21c9f8cbcefe60fe27b375b3062cef7bfbbe80325de7ad98216ed56506d2827b'
field = Image.open(original).convert('RGB').crop((380, 210, 1410, 820))


def turf():
    # Keep the cobbles, seed heads and white petals OUT of the repeat.
    # Scatter instead from the clean central grass. Feather each cut onto
    # the torus, including the four corners, before dividing by coverage.
    grass = np.asarray(field)
    cuts = []
    for y in range(72, 271, 5):
        for x in range(83, 710, 7):
            cut = grass[y:y+128, x:x+128]
            if cut[:, :, 0].max() < 215 and cut[:, :, 2].max() < 206:
                cuts.append(cut)
    rng = np.random.default_rng(7007)
    side = 768
    paint = np.zeros((side, side, 3))
    weight = np.zeros((side, side, 1))
    ramp = np.clip((64 - np.abs(np.arange(128) - 63.5)) / 24, 0, 1)
    mask = np.outer(ramp, ramp)[:, :, None]
    order = iter(rng.permutation(len(cuts)))
    for y in range(0, side, 96):
        for x in range(0, side, 96):
            patch = cuts[next(order)]
            if rng.integers(2):
                patch = patch[:, ::-1]
            if rng.integers(2):
                patch = patch[::-1]
            ix = np.ix_((y + np.arange(128) + rng.integers(-7, 8)) % side,
                        (x + np.arange(128) + rng.integers(-7, 8)) % side)
            paint[ix] += patch * mask
            weight[ix] += mask
    assert weight.min() > 0
    Image.fromarray(np.rint(paint / weight).astype('uint8')).save(here / 'base.png')


def island(name, box, feather, line=None):
    piece = field.crop(box)
    mask = Image.new('L', piece.size)
    brush = ImageDraw.Draw(mask)
    if line:
        brush.line([(x-box[0], y-box[1]) for x, y in line], 255, 64, joint='curve')
    else:
        brush.ellipse((feather, feather, piece.width-feather-1, piece.height-feather-1), 255)
    mask = mask.filter(ImageFilter.GaussianBlur(feather * .47))
    piece.putalpha(mask.point(lambda a: max(0, min(255, (a-8)*255/239))))
    piece.save(here / (name + '.png'))


turf()
island('trail', (372, 285, 1028, 608), 18,
       [(414, 506), (535, 548), (601, 515), (689, 493), (740, 440),
        (840, 418), (914, 389), (938, 349), (981, 333)])
island('turn', (644, 0, 1028, 200), 16,
       [(685, 150), (749, 124), (787, 89), (878, 58), (922, 48)])
island('clover', (464, 307, 613, 394), 18)
island('sprig', (94, 43, 184, 118), 14)
island('stars', (128, 365, 265, 471), 20)
island('pair', (509, 220, 625, 301), 16)
