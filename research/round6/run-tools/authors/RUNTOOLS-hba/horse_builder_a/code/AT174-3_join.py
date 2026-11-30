#!/usr/bin/env python3
"""AT174-3 m15 take 2, floor join by code (horse_builder_a), on the desk's pointer to /root's floor-join working pick (flags join-by-code,
lossless-join). The drawn take gen/AT174-3_m15_t2.png (one generator call, kept raw) is joined over the Round 5 base AT84-3 m5
(refs/r5c/AT84-3/m5.jpg, 1672 x 941), so the floor outside the remains is m5's own pixels.
Mask: inside the remains box 420,280,1000,725 (spray, staves, hoops, smoke column, read on the grid), pixels where the 3 px box-blurred take
differs from the blurred base by more than 22 on the channel mean; closed 15, holes filled, parts under 300 px dropped, grown 14 px.
Region: that mask joined with the box 375,60,1065,805 (rounded corners, radius 60), because m5 is not body-free (the badger with his rack, kegs and torch stands in about x 546-1007, y 171-750; the box clears it by 40 px, the width of the blend ramp) and none of it may come back.
Blend: alpha = 1 deep inside the region, falling to 0 at its edge over 40 px (distance transform), so the seam lies INSIDE the mask and every
pixel outside the mask is the base pixel exactly. Out: gen/AT174-3_m15_c_t2.png and the lossless WebP clean/AT174-3_m15_c_t2.webp
(written here, lossless, so the outside stays exact); mask tmp/pc/AT174-3_m15_c_t2_mask.png; record tmp/pc/AT174-3_m15_c_t2.json.
No body pixel: the badger is gone in this moment; the remains are the drawn take's own pixels.
usage: python3 r6/code/AT174-3_join.py   (run in r6/)"""
import json, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
T, B = 'gen/AT174-3_m15_t2.png', 'refs/r5c/AT84-3/m5.jpg'
t = Image.open(T).convert('RGB'); b = Image.open(B).convert('RGB')
if t.size != b.size: t = t.resize(b.size, Image.LANCZOS)   # take is 1671 x 941; the base is 1672 x 941
ta, ba = np.asarray(t).astype(float), np.asarray(b).astype(float)
d = np.abs(np.asarray(t.filter(ImageFilter.BoxBlur(3))).astype(float) - np.asarray(b.filter(ImageFilter.BoxBlur(3))).astype(float)).mean(-1)
box = (420, 280, 1000, 725); m = np.zeros(d.shape, bool); x0, y0, x1, y1 = box; m[y0:y1, x0:x1] = d[y0:y1, x0:x1] > 22
m = ndimage.binary_fill_holes(ndimage.binary_closing(m, iterations=15)); lab, n = ndimage.label(m); sz = ndimage.sum(m, lab, range(1, n + 1))
m = np.isin(lab, [i + 1 for i in range(n) if sz[i] >= 300]); m = ndimage.binary_dilation(m, iterations=14)
# m5 is not body-free: the badger, his rack, kegs, torch and shadow stand at about x 546-1007, y 171-750. The whole of that is taken from
# the drawn take too: union with the region box R (rounded corners, radius 60) so no m5 body pixel comes back.
R = (375, 60, 1065, 805); yy, xx = np.mgrid[:d.shape[0], :d.shape[1]]; rr = 60
cx = np.clip(xx, R[0] + rr, R[2] - rr); cy = np.clip(yy, R[1] + rr, R[3] - rr); m |= (np.hypot(xx - cx, yy - cy) <= rr)
RAMP = 40.0
a = np.clip(ndimage.distance_transform_edt(m) / RAMP, 0, 1)[..., None]
out = (ta * a + ba * (1 - a)).round().clip(0, 255).astype(np.uint8); out[~m] = ba[~m].astype(np.uint8)
Image.fromarray(out).save('gen/AT174-3_m15_c_t2.png'); Image.fromarray(out).save('clean/AT174-3_m15_c_t2.webp', 'WEBP', lossless=True, exact=True)
Image.fromarray((m * 255).astype(np.uint8)).save('tmp/pc/AT174-3_m15_c_t2_mask.png')
w = np.asarray(Image.open('clean/AT174-3_m15_c_t2.webp').convert('RGB')).astype(float)
ring = ndimage.binary_dilation(m, iterations=8) & ~m
ys, xs = np.nonzero(m)
rec = dict(take=T, base=B, take_size=list(Image.open(T).size), resized_to=list(b.size), mask_box=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())],
  mask_share=round(float(m.mean()), 4),
  outside_mad_png=float(np.abs(out[~m].astype(float) - ba[~m]).mean() / 255), outside_mad_webp=float(np.abs(w[~m] - ba[~m]).mean() / 255),
  ring8_mad_png=float(np.abs(out[ring].astype(float) - ba[ring]).mean() / 255), ring8_mad_webp=float(np.abs(w[ring] - ba[ring]).mean() / 255),
  webp_equals_png=bool((w == out).all()))
json.dump(rec, open('tmp/pc/AT174-3_m15_c_t2.json', 'w'), indent=1); print(json.dumps(rec))
