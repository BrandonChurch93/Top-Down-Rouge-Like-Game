#!/usr/bin/env python3
"""EN105-1 test: worm body width without the loose soil clods, against the whole cut-out's width.
Scale (the author's reading of the entry): the cut-out's foreground is set to 1.35 L across (130 px at 96.4 px/L), as the Change says
the worm body fills 1.35 L across; the worm body without the clods must then be 1.25 to 1.35 L (120 to 130 px).
Soil = foreground pixels of the dark earth (hue 0-45 deg, value < 0.42, saturation > 0.25) in the lowest 45% of the figure, opened to drop
specks, with the black ink (value < 0.22) of that lower part counted with it so the clods' outlines go too; the worm = foreground less soil, largest connected part plus parts of 2% of it or more. Width = the worm's column extent.
Also counts foreground pixels within 6 px of each border.
usage: python3 r6/code/EN105-1_test.py PICTURE [OVERLAY.png]"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
im = Image.open(sys.argv[1]).convert("RGBA"); A = np.asarray(im); fg = A[..., 3] > 127
hsv = np.asarray(im.convert("RGB").convert("HSV")).astype(float); h = hsv[..., 0] * 360 / 255; s = hsv[..., 1] / 255; v = hsv[..., 2] / 255
ys, xs = np.nonzero(fg); top, bot = ys.min(), ys.max(); low = np.zeros_like(fg); low[int(bot - 0.45 * (bot - top)):] = True
soil = fg & low & (((h < 45) & (v < 0.42) & (s > 0.25)) | (v < 0.22)); soil = ndimage.binary_opening(soil, iterations=2)
worm = fg & ~soil; worm = ndimage.binary_opening(worm, iterations=3)
lab, n = ndimage.label(worm); sz = ndimage.sum(worm, lab, range(1, n + 1)); keep = 1 + np.nonzero(sz >= 0.02 * sz.max())[0]; worm = np.isin(lab, keep)
wx = np.nonzero(worm.any(0))[0]; fx = np.nonzero(fg.any(0))[0]
whole = fx.max() - fx.min() + 1; body = wx.max() - wx.min() + 1; L = 1.35 * body / whole
print(f"foreground width {whole} px, worm width {body} px, worm = {L:.3f} L when the cut-out is 1.35 L across ({130 * body / whole:.1f} px of 130)")
print("PASS" if 1.25 <= L <= 1.35 else "FAIL", "limit 1.25 to 1.35 L")
print("border px within 6:", {k: int(x) for k, x in dict(L=fg[:, :6].sum(), R=fg[:, -6:].sum(), T=fg[:6].sum(), B=fg[-6:].sum()).items()})
if len(sys.argv) > 2:
    o = np.asarray(im.convert("RGB")).copy(); o[soil] = (o[soil] * 0.4 + np.array([255, 0, 255]) * 0.6).astype(np.uint8); o[~fg] = 128
    Image.fromarray(o).save(sys.argv[2])
