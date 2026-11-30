#!/usr/bin/env python3
"""knight_builder_b: box of a cut-out's body (alpha > 127): width, height, width:height, and the
foreground pixels within M px of each border. usage: python3 r6/code/kbb_box.py CUTOUT [--margin 6]"""
import sys
import numpy as np
from PIL import Image
p = sys.argv[1]; m = int(sys.argv[sys.argv.index('--margin') + 1]) if '--margin' in sys.argv else 6
a = np.array(Image.open(p).convert('RGBA'))[..., 3] > 127
ys, xs = np.nonzero(a); h, w = a.shape
bw, bh = xs.max() - xs.min() + 1, ys.max() - ys.min() + 1
edge = {'left': int(a[:, :m].sum()), 'right': int(a[:, -m:].sum()), 'top': int(a[:m].sum()), 'bottom': int(a[-m:].sum())}
print(f"{p.rsplit('/',1)[-1]} canvas {w}x{h} box x{xs.min()}-{xs.max()} y{ys.min()}-{ys.max()} = {bw}x{bh} w:h {bw/bh:.3f} px within {m} of borders {edge} total {sum(edge.values())}")
