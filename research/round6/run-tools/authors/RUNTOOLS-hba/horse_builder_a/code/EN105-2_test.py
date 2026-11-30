#!/usr/bin/env python3
"""EN105-2 test. usage: python3 r6/code/EN105-2_test.py PICTURE [x0 y0 x1 y1] [OVERLAY.png]
Hoop pixels = foreground (alpha > 127) inside the hoop box (author's pick: 370,15 to 650,225 on the 1024x1536 take, offset by
--dx/--dy on a padded _c), less the black ink line (CIELAB L* < 30). Reports mean C*, mean L*/100 and mean relative
luminance Y, with and without the ink line. Limit: mean C* <= 12 and luminance >= 0.60.
Magenta-crimson pixels: foreground with CIELAB dE76 < 20 from #CD2449 or #E63962 or hue 320-350 deg at S > 0.5, V > 0.5 (author's rule).
Height: the foreground's height, the scale for 130 px game size; borders: foreground px within 6 px of each border."""
import sys, numpy as np
from PIL import Image
def rgb2lab(rgb):
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = lin @ M.T / np.array([0.95047, 1.0, 1.08883]); f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
a = [x for x in sys.argv[1:]]; ov = a.pop() if a and a[-1].endswith('.png') and len(a) in (2, 6) else None
im = Image.open(a[0]).convert('RGBA'); A = np.asarray(im); fg = A[..., 3] > 127
box = list(map(int, a[1:5])) if len(a) >= 5 else [370, 15, 650, 225]
rgb = A[..., :3] / 255.0; lab = rgb2lab(rgb); C = np.hypot(lab[..., 1], lab[..., 2])
lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4); Y = lin @ np.array([0.2126, 0.7152, 0.0722])
x0, y0, x1, y1 = box; B = np.zeros_like(fg); B[y0:y1, x0:x1] = True
allh = fg & B; hoop = allh & (lab[..., 0] >= 30)
for name, m in (('hoop less ink', hoop), ('hoop with ink', allh)):
    print(f"{name}: {int(m.sum())} px, mean C* {C[m].mean():.2f}, mean L*/100 {lab[..., 0][m].mean() / 100:.3f}, mean Y {Y[m].mean():.3f}")
ok = C[hoop].mean() <= 12 and lab[..., 0][hoop].mean() / 100 >= 0.60
print('hoop', 'PASS' if ok else 'FAIL', '(less ink, C* and L*/100)')
dE = np.minimum(*[np.sqrt(((lab - rgb2lab(np.array([[c]]) / 255.0)[0, 0]) ** 2).sum(-1)) for c in ((0xCD, 0x24, 0x49), (0xE6, 0x39, 0x62))])
hsv = np.asarray(im.convert('RGB').convert('HSV')).astype(float); h = hsv[..., 0] * 360 / 255; s = hsv[..., 1] / 255; v = hsv[..., 2] / 255
mc = fg & ((dE < 20) | ((h >= 320) & (h <= 350) & (s > 0.5) & (v > 0.5)))
print('magenta-crimson px:', int(mc.sum()), 'PASS' if mc.sum() == 0 else 'FAIL')
ys, xs = np.nonzero(fg); print(f"foreground {xs.max() - xs.min() + 1} x {ys.max() - ys.min() + 1} px; at 130 px tall: scale {130 / (ys.max() - ys.min() + 1):.4f}")
print('border px within 6:', {k: int(x) for k, x in dict(L=fg[:, :6].sum(), R=fg[:, -6:].sum(), T=fg[:6].sum(), B=fg[-6:].sum()).items()})
if ov:
    o = (A[..., :3] * 0.35).astype(np.uint8); o[hoop] = A[..., :3][hoop]; o[mc] = (255, 0, 255); Image.fromarray(o[y0:y1, x0:x1]).resize(((x1 - x0) * 2, (y1 - y0) * 2)).save(ov)
