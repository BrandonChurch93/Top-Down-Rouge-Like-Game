#!/usr/bin/env python3
"""Recolour a white-coated stag cut-out by code and measure the new coat (Round 6, the mount fit judge).

usage, from the repo root:
  python3 research/round6/tools/stag_coat.py measure <cutout.png|webp> <floor.png> <mount_cutout> [--target L,a,b] [--len_px N] [--out plate.png]

- cutout: RGBA cut-out of the stag (alpha marks the body), one body a picture. A sheet of several
  bodies is cut to one with a box in the sheet's own pixels, written PATH@x0,y0,x1,y1 (left, top,
  right, bottom); the same form works for mount_cutout.
- floor: the land picture the stag is met on (Blackwood Weald, Round 3 LA2 clean).
- mount_cutout: RGBA cut-out of the White Hart mount (MO15-1 clean), for the distance from the mount's coat.
- --target: CIE Lab of the new coat's median (omit to measure the picture as it is).
- --len_px: body length in px at game size (upright phone, 96.4 px per L). Default 101 (1.05 L, a 1.4x regular).

The coat is every opaque pixel with L* > 45 and chroma < 22 (the white fur; moss, gold, wood, hooves
and eyes fall outside). It is moved to the target median with its own shading kept (L* offsets x 0.9).
Prints: coat share of the body; coat median Lab; WCAG contrast ratio of coat median against floor median;
dE00 of coat median from the mount's coat median; dE00 from the reserved danger colour #CD2449; danger-range
coat pixels (coat pixels with HSV hue >= 300 or <= 5 deg, saturation > 0.35, value > 0.2); dE00 of coat
median from the chest gold (median Lab 64.5, -5.2, 55.4, from research/round6/reports/update/the mount fit judge.md);
the verdict on the four lines of LR115 (coat contrast >= 3.0, dE00 from the mount coat >= 14, dE00 from the
chest gold >= 12, no coat pixels in the danger range); and, at game size on the floor, the share of body
pixels whose L* is within 10 of the floor behind them ("lost").
Needs PIL, numpy and scikit-image.
"""
import re, sys, argparse
import numpy as np
from PIL import Image
from skimage import color

def lum(rgb):
    x = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    return 0.2126 * x[..., 0] + 0.7152 * x[..., 1] + 0.0722 * x[..., 2]

def wcag(y1, y2):
    a, b = max(y1, y2), min(y1, y2)
    return (a + 0.05) / (b + 0.05)

def coat_mask(lab, alpha):
    ch = np.hypot(lab[..., 1], lab[..., 2])
    return (alpha > 128) & (lab[..., 0] > 45) & (ch < 22)

def load(p):
    m = re.fullmatch(r'(.+)@(\d+),(\d+),(\d+),(\d+)', p)   # PATH@x0,y0,x1,y1: one body cut from a sheet
    im = Image.open(m.group(1) if m else p).convert('RGBA')
    if m: im = im.crop(tuple(int(v) for v in m.groups()[1:]))
    a = np.asarray(im).astype(float) / 255.
    return a[..., :3], (a[..., 3] * 255)

def recolour(rgb, alpha, target):
    lab = color.rgb2lab(rgb)
    m = coat_mask(lab, alpha)
    mL = np.median(lab[..., 0][m])
    tL, ta, tb = target
    nl = lab.copy()
    newL = np.clip(tL + (lab[..., 0] - mL) * 0.9, 0, 100)
    sc = np.clip(newL / max(tL, 1), 0.6, 1.3)
    nl[..., 0] = np.where(m, newL, lab[..., 0])
    nl[..., 1] = np.where(m, ta * sc, lab[..., 1])
    nl[..., 2] = np.where(m, tb * sc, lab[..., 2])
    return np.clip(color.lab2rgb(nl), 0, 1), m

def main():
    if len(sys.argv) < 5:
        print(__doc__); sys.exit(2)
    ap = argparse.ArgumentParser()
    ap.add_argument('mode', choices=['measure']); ap.add_argument('cut'); ap.add_argument('floor'); ap.add_argument('mount')
    ap.add_argument('--target'); ap.add_argument('--len_px', type=int, default=101); ap.add_argument('--out')
    o = ap.parse_args()
    rgb, al = load(o.cut)
    if o.target:
        t = [float(v) for v in o.target.split(',')]
        rgb, m = recolour(rgb, al, t)
    lab = color.rgb2lab(rgb)
    m = coat_mask(lab, al) if not o.target else m
    body = al > 128
    cm = np.median(lab[m], 0)
    mr, ma = load(o.mount); mlab = color.rgb2lab(mr); mm = np.median(mlab[coat_mask(mlab, ma)], 0)
    fl = np.asarray(Image.open(o.floor).convert('RGB')).astype(float) / 255.
    h, w = fl.shape[:2]; fc = fl[int(h * .2):int(h * .8), int(w * .2):int(w * .8)]
    fy = np.median(lum(fc)); flab = np.median(color.rgb2lab(fc).reshape(-1, 3), 0)
    cy = lum(color.lab2rgb(cm[None, None, :])[0, 0])
    dE_m = color.deltaE_ciede2000(cm, mm); dE_d = color.deltaE_ciede2000(cm, color.rgb2lab(np.array([[[0xCD, 0x24, 0x49]]]) / 255.)[0, 0])
    dE_g = color.deltaE_ciede2000(cm, np.array([64.5, -5.2, 55.4]))
    hsv = color.rgb2hsv(rgb); hue = hsv[..., 0] * 360
    dang = int((m & ((hue >= 300) | (hue <= 5)) & (hsv[..., 1] > .35) & (hsv[..., 2] > .2)).sum())
    # game size on floor: paste at the floor's centre, measure lost share
    ys, xs = np.where(body); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    rgba = np.dstack([rgb, al / 255.])[y0:y1, x0:x1]
    sc = o.len_px / (x1 - x0); nw, nh = o.len_px, max(1, round((y1 - y0) * sc))
    small = np.asarray(Image.fromarray((rgba * 255).astype(np.uint8)).resize((nw, nh), Image.LANCZOS)).astype(float) / 255.
    cx, cy0 = w // 2 - nw // 2, h // 2 - nh // 2
    patch = fl[cy0:cy0 + nh, cx:cx + nw]
    sa = small[..., 3:4]; comp = small[..., :3] * sa + patch * (1 - sa)
    sb = small[..., 3] > .5
    lost = float((np.abs(color.rgb2lab(comp)[..., 0] - color.rgb2lab(patch)[..., 0])[sb] < 10).mean())
    print(f'coat share of body {m.sum() / body.sum():.3f} | coat median Lab {cm.round(1).tolist()} | floor median Lab {flab.round(1).tolist()}')
    print(f'contrast coat:floor {wcag(cy, fy):.2f} | dE00 from mount coat {dE_m:.1f} | dE00 from danger #CD2449 {dE_d:.1f} | danger-range coat px {dang}')
    ok = wcag(cy, fy) >= 3.0 and dE_m >= 14 and dE_g >= 12 and dang == 0
    print(f'dE00 from chest gold (Lab 64.5, -5.2, 55.4) {dE_g:.1f} | LR115 lines {"PASS" if ok else "FAIL"}')
    print(f'game size {nw}x{nh} px on floor: body pixels lost (|dL*|<10) {lost:.3f}')
    if o.out:
        Image.fromarray((np.dstack([rgb, al / 255.]) * 255).astype(np.uint8)).save(o.out)
        big = fl.copy(); big[cy0:cy0 + nh, cx:cx + nw] = comp
        crop = big[cy0 - nh:cy0 + 2 * nh, cx - nw // 2:cx + nw + nw // 2]
        Image.fromarray((crop * 255).astype(np.uint8)).resize((crop.shape[1] * 2, crop.shape[0] * 2), Image.NEAREST).save(o.out.replace('.png', '_game.png'))

if __name__ == '__main__':
    main()
