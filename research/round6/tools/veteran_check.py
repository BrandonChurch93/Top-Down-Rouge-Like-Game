#!/usr/bin/env python3
"""Veteran outline test (PIL and numpy only).
usage, from the repo root:
  python3 research/round6/tools/veteran_check.py PLAIN.png VETERAN.png [--line 0.035] [--px 130]
Both are cut-outs with alpha, one body a picture. A sheet of several bodies is cut to one
with a box in the sheet's own pixels, written PATH@x0,y0,x1,y1 (left, top, right, bottom),
for example 'Round 3 EN23 - Clean - 1672x941.png@174,11,723,457'. The script stops when the
largest connected piece is under 0.6 of the mask, which means more than one body.
Each is cropped to its alpha box, scaled so its
long side is --px (1.35 L x 96.4 px per L = 130 px, upright phone), set on a
square canvas by box centre and by feet (bottom), and compared as masks
(alpha >= 128). Prints:
  outline_diff = 1 - IoU of the two masks (best of centre and feet alignment)
  added        = veteran pixels outside the plain mask, as a share of the plain area
  lost         = plain pixels outside the veteran mask, as a share of the plain area
  part         = the largest single connected piece of veteran outline that lies
                 more than 2 px outside the plain mask, as a share of the plain area
                 (thin slivers from small pose shifts do not count; one added part does)
PASS when part >= line (default 0.035) AND added >= lost (the change adds, never removes).
"""
import re, sys, numpy as np
from PIL import Image
def split_box(spec):
    """PATH or PATH@x0,y0,x1,y1 -> (path, box or None). The box is in the picture's own pixels."""
    m = re.fullmatch(r'(.+)@(\d+),(\d+),(\d+),(\d+)', spec)
    return (m.group(1), tuple(int(v) for v in m.groups()[1:])) if m else (spec, None)
def mask(path, px):
    path, box = split_box(path)
    im = Image.open(path).convert('RGBA')
    if box: im = im.crop(box)
    a = np.array(im)[:, :, 3]
    ys, xs = np.where(a >= 128); im = im.crop((xs.min(), ys.min(), xs.max()+1, ys.max()+1))
    s = px / max(im.size); im = im.resize((max(1, round(im.width*s)), max(1, round(im.height*s))), Image.LANCZOS)
    m = np.array(im)[:, :, 3] >= 128
    if largest(m) < 0.6 * m.sum():
        print(path + ': more than one body in the picture; give one body, as PATH@x0,y0,x1,y1', file=sys.stderr); sys.exit(2)
    return m
def place(m, N, how):
    c = np.zeros((N, N), bool); h, w = m.shape; x = (N-w)//2
    y = (N-h)//2 if how == 'centre' else N-h-10
    c[y:y+h, x:x+w] = m; return c
def dilate(m, r):
    o = m.copy()
    for dy in range(-r, r+1):
        for dx in range(-r, r+1):
            o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o
def largest(m):
    seen = np.zeros_like(m); best = 0; H, W = m.shape
    for y0, x0 in zip(*np.where(m)):
        if seen[y0, x0]: continue
        st = [(y0, x0)]; seen[y0, x0] = True; n = 0
        while st:
            y, x = st.pop(); n += 1
            for yy, xx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1), (y+1, x+1), (y-1, x-1), (y+1, x-1), (y-1, x+1)):
                if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not seen[yy, xx]:
                    seen[yy, xx] = True; st.append((yy, xx))
        best = max(best, n)
    return best
def compare(p, v, px=130):
    P, V = mask(p, px), mask(v, px); N = px+40; best = None
    for how in ('centre', 'feet'):
        a, b = place(P, N, how), place(V, N, how)
        inter = (a & b).sum(); uni = (a | b).sum()
        r = (1-inter/uni, (b & ~a).sum()/a.sum(), (a & ~b).sum()/a.sum(), how, largest(b & ~dilate(a, 2))/a.sum())
        if best is None or r[0] < best[0]: best = r
    return best
if __name__ == '__main__':
    args = sys.argv[1:]; line = 0.035; px = 130
    if '--line' in args: i = args.index('--line'); line = float(args[i+1]); del args[i:i+2]
    if '--px' in args: i = args.index('--px'); px = int(args[i+1]); del args[i:i+2]
    if len(args) != 2: print(__doc__); sys.exit(2)
    d, add, lost, how, part = compare(args[0], args[1], px)
    ok = part >= line and add >= lost
    print(f"part {part:.3f}  outline_diff {d:.3f}  added {add:.3f}  lost {lost:.3f}  align {how}  line {line}  {'PASS' if ok else 'FAIL'}")
