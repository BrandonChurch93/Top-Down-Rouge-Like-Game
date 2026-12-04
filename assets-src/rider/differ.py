#!/usr/bin/env python3
"""Proves that two stills a sheet sets side by side are not one still (the lead's rule of Dec 3, 2026, 11:33 PM MT:
every sheet that sets two states side by side is made by a script that proves the stills differ, and where the
sheet claims a place, that place is measured on the drawn still, never read from the state it was laid into).

  differ.py <a.png> <b.png> [more pairs ...] [--near x,y,r]
Prints, a pair: the count of pixels that differ and the box they lie in. Exit 1 if a pair is the same pixel for
pixel. With --near: the count is taken inside the square of half side r px round x,y alone (a place the sheet
claims: his picture laid there must have changed the still there).
"""
import sys
from PIL import Image, ImageChops

args = sys.argv[1:]
near = None
if '--near' in args:
    i = args.index('--near')
    near = [round(float(v)) for v in args[i + 1].split(',')]
    del args[i:i + 2]
if len(args) < 2 or len(args) % 2: sys.exit(__doc__)
bad = 0
for a, b in zip(args[0::2], args[1::2]):
    A, B = Image.open(a).convert('RGB'), Image.open(b).convert('RGB')
    if A.size != B.size: sys.exit(f'not one size: {a} {A.size}, {b} {B.size}')
    if near:
        x, y, r = near
        box = (max(0, x - r), max(0, y - r), min(A.width, x + r), min(A.height, y + r))
        A, B = A.crop(box), B.crop(box)
    d = ImageChops.difference(A, B).convert('L').point(lambda v: 255 if v else 0)
    n, box = d.histogram()[255], d.getbbox()
    where = f' inside {near[2]} px round {near[0]},{near[1]}' if near else ''
    if n == 0:
        bad += 1
        print(f'THE SAME, pixel for pixel{where}: {a} | {b}')
    else:
        print(f'DIFFER by {n} of {A.width * A.height} pixels{where}, in the box {box}: {a} | {b}')
sys.exit(1 if bad else 0)
