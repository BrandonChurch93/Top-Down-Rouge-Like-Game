#!/usr/bin/env python3
"""Ground-ring count for a veteran whose added part is a ring inside its footprint (EN92-1).
PIL and numpy only.
usage, from the repo root: python3 research/round6/tools/ring_count.py CUTOUT.png [--px 130] [--prom 0.08]
One body a picture. A sheet of several bodies is cut to one with a box in the sheet's own pixels,
written PATH@x0,y0,x1,y1 (left, top, right, bottom); without the box the whole sheet is measured.
Scales the cut-out to --px long side (1.35 L at 96.4 px per L, upright phone), turns it to
grey (luma 0.299 R + 0.587 G + 0.114 B, 0 to 1, over black). For every column in the middle
40% of the width it takes the radial profile up from the bottom edge of the ring (the ring's
front, where no body covers it) through the first opaque run of up to 8 px, and counts the
light bands: local peaks that stand at least --prom above the darkest grey between them and
the next peak. Prints the median band count, the median peak-to-peak distance in px, the
median dip depth (contrast) and the share of columns that count 2 or more.
A double ring PASSES when the median count is >= 2 and at least 60% of columns count >= 2."""
import re, sys, numpy as np
from PIL import Image
args = sys.argv[1:]; px = 130; prom = 0.08
if '--px' in args: i = args.index('--px'); px = int(args[i+1]); del args[i:i+2]
if '--prom' in args: i = args.index('--prom'); prom = float(args[i+1]); del args[i:i+2]
if len(args) != 1: print(__doc__); sys.exit(2)
_m = re.fullmatch(r'(.+)@(\d+),(\d+),(\d+),(\d+)', args[0])
im = Image.open(_m.group(1) if _m else args[0]).convert('RGBA')
if _m: im = im.crop(tuple(int(v) for v in _m.groups()[1:]))
a = np.array(im)[:, :, 3]; ys, xs = np.where(a >= 128)
im = im.crop((xs.min(), ys.min(), xs.max()+1, ys.max()+1)); s = px/max(im.size)
im = im.resize((round(im.width*s), round(im.height*s)), Image.LANCZOS)
A = np.array(im).astype(float); al = A[:, :, 3]/255
Y = (0.299*A[:, :, 0]+0.587*A[:, :, 1]+0.114*A[:, :, 2])/255*al
H, W = Y.shape; counts = []; seps = []; dips = []
for x in range(int(W*0.30), int(W*0.70)+1):
    col = np.where(al[:, x] >= 0.5)[0]
    if not len(col): continue
    b = col.max(); prof = Y[max(0, b-7):b+1, x][::-1]          # from the ring's outer edge inward
    peaks = [i for i in range(len(prof)) if (i == 0 or prof[i] >= prof[i-1]) and (i == len(prof)-1 or prof[i] > prof[i+1])]
    kept = [peaks[0]] if peaks else []
    for p in peaks[1:]:
        dip = prof[kept[-1]:p+1].min()
        if min(prof[kept[-1]], prof[p])-dip >= prom: dips.append(min(prof[kept[-1]], prof[p])-dip); seps.append(p-kept[-1]); kept.append(p)
        elif prof[p] > prof[kept[-1]]: kept[-1] = p
    counts.append(len(kept))
c = np.array(counts); share = (c >= 2).mean()
med = float(np.median(c)); ok = med >= 2 and share >= 0.6
print(f"columns {len(c)}  median bands {med:.0f}  share>=2 {share:.2f}  median sep {np.median(seps) if seps else 0:.1f} px  median dip {np.median(dips) if dips else 0:.2f}  {'PASS' if ok else 'FAIL'}")
