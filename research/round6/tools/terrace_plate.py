#!/usr/bin/env python3
"""Game-size plate and read check for land 8 bodies (PIL and numpy only).

usage, from the repo root (each line begins python3 research/round6/tools/):
  terrace_plate.py plate FLOOR OUT.jpg PX_PER_L CUTOUT:LENGTH_L[:LABEL] [CUTOUT:LENGTH_L ...]
      Lays each RGBA cut-out on the floor picture with its longest side = LENGTH_L x PX_PER_L,
      side by side, feet on one line; writes a colour plate and a grey copy (OUT_grey.jpg) and prints,
      per body: box in px, median body-to-floor luminance ratio (WCAG relative luminance) and
      share of body pixels within 0.05 luminance of the floor median under it.
  terrace_plate.py pair FLOOR PX_PER_L A_CUTOUT:LENGTH_L B_CUTOUT:LENGTH_L
      Prints the outline overlap (intersection over union) of the two bodies at game size,
      feet on one line and centred, from the alpha masks (alpha > 127). FLOOR is not read in
      pair; it is kept so the three forms share their first arguments. No PASS or FAIL is
      printed: the line is on the card of the pair (Choir Cantor: 0.60 or less).
  terrace_plate.py kin REGULAR_CUTOUT GIANT_CUTOUT
      Prints the giant's box width:height and its outline IoU against the regular, both scaled to
      the same height (120 px), centred, no flip (both are painted facing right).
The floor is sampled from the middle of FLOOR (no rescale of the floor: it is only a backdrop).
"""
import sys
import numpy as np
from PIL import Image


def rel_lum(rgb):
    c = rgb / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722


def load_cut(spec, pxl):
    parts = spec.split(':')
    path, length = parts[0], float(parts[1])
    label = parts[2] if len(parts) > 2 else path.rsplit('/', 1)[-1]
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 127)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    s = length * pxl / max(im.size)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    return label, im


def plate(floor, out, pxl, specs):
    cuts = [load_cut(s, pxl) for s in specs]
    gap = round(0.6 * pxl)
    W = sum(c.width for _, c in cuts) + gap * (len(cuts) + 1)
    H = max(c.height for _, c in cuts) + 2 * gap
    fl = Image.open(floor).convert('RGB')
    if fl.width < W or fl.height < H:
        k = max(W / fl.width, H / fl.height)
        fl = fl.resize((int(fl.width * k) + 1, int(fl.height * k) + 1))
    x0 = (fl.width - W) // 2; y0 = (fl.height - H) // 2
    base = fl.crop((x0, y0, x0 + W, y0 + H))
    canvas = base.copy()
    x = gap; base_l = rel_lum(np.asarray(base).astype(float))
    print('body | box px | body:floor luminance ratio | share of body within 0.05 of floor')
    for label, c in cuts:
        y = H - gap - c.height
        canvas.paste(c, (x, y), c)
        m = np.asarray(c)[..., 3] > 127
        body = rel_lum(np.asarray(c)[..., :3].astype(float))[m]
        under = base_l[y:y + c.height, x:x + c.width][m]
        lb, lf = np.median(body), np.median(under)
        ratio = (max(lb, lf) + 0.05) / (min(lb, lf) + 0.05)
        near = float(np.mean(np.abs(body - lf) < 0.05))
        print(f'{label} | {c.width}x{c.height} | {ratio:.2f}:1 | {near*100:.1f}%')
        x += c.width + gap
    canvas.save(out, quality=88)
    canvas.convert('L').save(out.replace('.jpg', '_grey.jpg'), quality=88)


def mask_on(c, S):
    m = np.asarray(c)[..., 3] > 127
    out = np.zeros((S, S), bool)
    h, w = m.shape
    out[S - h:S, (S - w) // 2:(S - w) // 2 + w] = m
    return out


def pair(floor, pxl, a, b):
    _, ca = load_cut(a, pxl); _, cb = load_cut(b, pxl)
    S = max(ca.width, ca.height, cb.width, cb.height) + 2
    ma, mb = mask_on(ca, S), mask_on(cb, S)
    iou = (ma & mb).sum() / (ma | mb).sum()
    print(f'IoU {iou:.3f}  A {ca.width}x{ca.height}  B {cb.width}x{cb.height}')


def kin(reg, giant):
    def norm(path, H=120):
        im = Image.open(path).convert('RGBA'); a = np.asarray(im)[..., 3] > 127
        ys, xs = np.where(a); im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        box = im.size; k = H / im.height
        im = im.resize((max(1, round(im.width * k)), H)); return np.asarray(im)[..., 3] > 127, box
    (a, ba), (b, bb) = norm(reg), norm(giant)
    W = max(a.shape[1], b.shape[1]) + 2
    def pad(x):
        o = np.zeros((x.shape[0], W), bool); o[:, (W - x.shape[1]) // 2:(W - x.shape[1]) // 2 + x.shape[1]] = x; return o
    a, b = pad(a), pad(b)
    print(f'giant box {bb[0]}x{bb[1]} width:height {bb[0]/bb[1]:.2f}; regular {ba[0]/ba[1]:.2f}; IoU {(a & b).sum() / (a | b).sum():.3f}')


if __name__ == '__main__':
    need = {'plate': 6, 'pair': 6, 'kin': 4}
    if len(sys.argv) < 2 or sys.argv[1] not in need or len(sys.argv) < need[sys.argv[1]]:
        print(__doc__); sys.exit(2)
    if sys.argv[1] == 'plate':
        plate(sys.argv[2], sys.argv[3], float(sys.argv[4]), sys.argv[5:])
    elif sys.argv[1] == 'kin':
        kin(sys.argv[2], sys.argv[3])
    else:
        pair(sys.argv[2], float(sys.argv[3]), sys.argv[4], sys.argv[5])
