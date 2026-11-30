#!/usr/bin/env python3
"""Shared by-code checks for horse_builder_a's Round 6 strip moments (PIL, numpy, scipy).
  mad  NEW REF x0,y0,x1,y1 [...]      floor drift: mean absolute difference over all RGB channels, in /255, outside the listed
                                      subject boxes (author-set, padded by hand), at full size and on 1100 px copies
  edge NEW REF x0,y0,x1,y1 [...]      subject px on the frame edge: changed px (|NEW-REF| > 45 on the channel mean, opened 3) inside
                                      the subject boxes that lie within 2 px of the frame's edge
  ink  NEW x0,y0,x1,y1 [...]          lowest row of black ink line (all channels < 50) inside each box (a boot box), full size and
                                      scaled to 1100 px width
  top  NEW REF x0,y0,x1,y1 [N]        topmost changed row: the smallest y in the box with at least N (default 3) px that differ from
                                      REF by more than 45 on the channel mean; that y is the clear margin under the top edge y = 0"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
def load(p, w=None):
    im = Image.open(p).convert('RGB')
    if w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    return np.asarray(im).astype(float)
def boxes(args): return [tuple(map(int, a.split(','))) for a in args]
def mask_out(shape, bx, s=1.0):
    m = np.ones(shape[:2], bool)
    for x0, y0, x1, y1 in bx: m[int(y0 * s):int(y1 * s), int(x0 * s):int(x1 * s)] = False
    return m
cmd = sys.argv[1]
if cmd == 'mad':
    new, ref, bx = sys.argv[2], sys.argv[3], boxes(sys.argv[4:])
    for w in (None, 1100):
        A, B = load(new, w), load(ref, w)
        if A.shape != B.shape: B = np.asarray(Image.fromarray(B.astype(np.uint8)).resize((A.shape[1], A.shape[0]), Image.LANCZOS)).astype(float)
        s = 1.0 if w is None else w / Image.open(new).width; m = mask_out(A.shape, bx, s)
        d = np.abs(A - B).mean(-1)
        print(f"{'full size' if w is None else '1100 px'}: MAD outside subject boxes {d[m].mean():.2f}/255 over {int(m.sum())} px ({100 * m.mean():.0f}% of frame); whole frame {d.mean():.2f}/255",
              'PASS' if d[m].mean() <= 9 else 'FAIL', '(limit 9/255)')
elif cmd == 'edge':
    new, ref, bx = sys.argv[2], sys.argv[3], boxes(sys.argv[4:]); A, B = load(new), load(ref)
    ch = ndimage.binary_opening(np.abs(A - B).mean(-1) > 45, iterations=3); sub = ~mask_out(A.shape, bx) & ch
    e = np.zeros_like(sub); e[:2] = e[-2:] = True; e[:, :2] = e[:, -2:] = True
    print('subject px on frame edge:', int((sub & e).sum()), '; nearest subject box gap to edge (px):', min(min(x0, y0, A.shape[1] - x1, A.shape[0] - y1) for x0, y0, x1, y1 in bx))
elif cmd == 'ink':
    new, bx = sys.argv[2], boxes(sys.argv[3:]); A = load(new); s = 1100 / A.shape[1]; out = []
    for x0, y0, x1, y1 in bx:
        ink = (A[y0:y1, x0:x1] < 50).all(-1); ink = ndimage.binary_opening(ink, iterations=1); rows = np.nonzero(ink.any(1))[0]
        out.append(y0 + rows.max()); print(f"box {x0},{y0},{x1},{y1}: lowest ink row y {y0 + rows.max()} (at 1100 px: {(y0 + rows.max()) * s:.1f})")
    if len(out) == 2: print(f"difference {abs(out[0] - out[1])} px full size, {abs(out[0] - out[1]) * s:.1f} px at 1100 px width;", 'PASS' if abs(out[0] - out[1]) * s <= 6 else 'FAIL', '(limit 6 px at 1100)')
elif cmd == 'top':
    new, ref = sys.argv[2], sys.argv[3]; x0, y0, x1, y1 = map(int, sys.argv[4].split(',')); n = int(sys.argv[5]) if len(sys.argv) > 5 else 3
    d = np.abs(load(new) - load(ref)).mean(-1)[y0:y1, x0:x1] > 45; rows = np.nonzero(d.sum(1) >= n)[0]
    print(f"topmost row with {n}+ changed px in box {x0},{y0},{x1},{y1}: y {y0 + rows.min()}")
