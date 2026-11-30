#!/usr/bin/env python3
"""AT100-4 m8 hound mask and body box (horse_builder_a), for the entry's Test on take 2 (and read again on take 1).
Floor F = m9 (hound far from the lane) with m7's lane pasted in (m7 red lane mask: R > 120, R - G > 55, R - B > 30, x >= 1440, y >= 200,
closed 5, largest part, filled, grown 6 px). Hound in m8 = pixels inside the window x 1380-1672, y 120-720 (right of the m7 and m9 hounds; fits take 2 only, whose hound is at the lane) where m8 differs from F by more than 40 on the channel
mean (2 px blur) and that are not red (R - G > 45 and R - B > 20), opened 2, closed 4, largest part, holes filled. The m7 and m9 hounds
use the same rule against m8 take 2 as floor (its hound is at the lane, away from theirs), with the red rule, windows below.
usage: python3 r6/code/AT100-4_m8_hound.py M7 M8 M9 OUTPREFIX"""
import sys, json, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
def rgb(p, blur=True):
    im = Image.open(p).convert('RGB'); return np.asarray(im.filter(ImageFilter.BoxBlur(2)) if blur else im).astype(int)
M7, M8, M9, OUT = sys.argv[1:5]
a7, a9 = rgb(M7, False), rgb(M9, False); r, g, b = a7[..., 0], a7[..., 1], a7[..., 2]
red = (r > 120) & (r - g > 55) & (r - b > 30); red[:, :1440] = False; red[:200] = False
lab, n = ndimage.label(ndimage.binary_closing(red, iterations=5)); k = 1 + np.argmax(ndimage.sum(red, lab, range(1, n + 1)))
L = ndimage.binary_dilation(ndimage.binary_fill_holes(lab == k), iterations=6)
F = a9.copy(); F[L] = a7[L]; Image.fromarray(F.astype(np.uint8)).save(OUT + '_floor.png')
def hound(P, Fl, win):
    A = rgb(P); B = np.asarray(Image.fromarray(Fl.astype(np.uint8)).filter(ImageFilter.BoxBlur(2))).astype(int) if not isinstance(Fl, str) else rgb(Fl)
    R0 = rgb(P, False); rr, gg, bb = R0[..., 0], R0[..., 1], R0[..., 2]; redp = (rr - gg > 45) & (rr - bb > 20)
    m = (np.abs(A - B).mean(-1) > 40) & ~redp; x0, y0, x1, y1 = win; z = np.zeros_like(m); z[y0:y1, x0:x1] = True; m &= z
    m = ndimage.binary_closing(ndimage.binary_opening(m, iterations=2), iterations=4)
    lab, n = ndimage.label(m); k = 1 + np.argmax(ndimage.sum(m, lab, range(1, n + 1))); m = ndimage.binary_fill_holes(lab == k)
    ys, xs = np.nonzero(m); box = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
    return m, box, [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2]
res = {}
for name, P, Fl, win in (('m8', M8, F, (1380, 120, 1672, 720)), ('m7', M7, 'gen/AT100-4_m8_t2.png', (850, 250, 1480, 760)), ('m9', M9, 'gen/AT100-4_m8_t2.png', (850, 30, 1480, 480))):
    m, box, c = hound(P, Fl, win); Image.fromarray((m * 255).astype(np.uint8)).save(f'{OUT}_{name}_mask.png'); res[name] = dict(box=box, centre=c, px=int(m.sum()))
res['m7_lane_box'] = [int(v) for v in (np.nonzero(L)[1].min(), np.nonzero(L)[0].min(), np.nonzero(L)[1].max(), np.nonzero(L)[0].max())]
json.dump(res, open(OUT + '.json', 'w'), indent=1); print(json.dumps(res))
