#!/usr/bin/env python3
"""Danger colour on a body: the one measure of GAME-PLAN-settings.md section 3. PIL and numpy only.

usage, from the repo root:
  python3 research/round6/tools/danger_check.py CUTOUT [CUTOUT ...] [--exclude x0,y0,x1,y1 ...] [--recolour OUT.png]

CUTOUT: any cut-out picture (PNG, WEBP, JPEG). Give a clean cut-out, not a labelled card: on a
card the label band and backdrop are counted as body. One body a picture: a sheet of several
bodies is cut to one with a box in the sheet's own pixels, written PATH@x0,y0,x1,y1 (left, top,
right, bottom), for example 'Round 3 EN3 - Clean - 1672x941.png@142,53,492,476'; without the box
the whole sheet is measured as one body, with a note. With an alpha channel, body = alpha > 127.
Without one (or with under 2% transparent pixels), body = pixels more than 22 RGB away from the
median of the four 20 px corners (the flat ground).

Measure: a body pixel is in the danger window if its CIELAB distance (dE76) is under 20 from the
default core stroke #CD2449 or fill #E63962. Pass: at most 0.10% of body pixels.

--exclude x0,y0,x1,y1  a box, in the cut-out's own pixels (after the PATH@ box, if one is given), holding a part the body's card names as a
                       danger source it holds or throws (clause a). Pixels in it are not counted and
                       not recoloured. Repeat for more boxes. A reviewer ticks that the part is there.
--recolour OUT.png     write the cut-out with every counted window pixel moved out of the window
                       (clause b): lightness kept, the a*b* colour pushed straight away from the
                       nearest danger colour until dE76 is 21. Alpha kept. Then re-measures OUT.png.
                       Only one CUTOUT with --recolour.
"""
import re
import sys
import numpy as np
from PIL import Image

DANGER = ['#CD2449', '#E63962']
DE_WINDOW = 20.0
DE_TARGET = 21.0
MAX_PCT = 0.10
_W = np.array([0.95047, 1.0, 1.08883])
_M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])

def to_lab(rgb):
    c = np.asarray(rgb, float) / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = c @ _M.T / _W
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)

def to_rgb(lab):
    fy = (lab[..., 0] + 16) / 116
    fx = fy + lab[..., 1] / 500
    fz = fy - lab[..., 2] / 200
    f = np.stack([fx, fy, fz], -1)
    xyz = np.where(f ** 3 > 0.008856, f ** 3, (f - 16 / 116) / 7.787) * _W
    c = xyz @ np.linalg.inv(_M).T
    c = np.clip(c, 0, 1)
    c = np.where(c > 0.0031308, 1.055 * c ** (1 / 2.4) - 0.055, 12.92 * c)
    return np.clip(np.round(c * 255), 0, 255)

DLAB = to_lab(np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in DANGER], float))

def split_box(spec):
    """PATH or PATH@x0,y0,x1,y1 -> (path, box or None). The box is in the picture's own pixels."""
    m = re.fullmatch(r'(.+)@(\d+),(\d+),(\d+),(\d+)', spec)
    return (m.group(1), tuple(int(v) for v in m.groups()[1:])) if m else (spec, None)

def sheet_note(path, body):
    """Say so on stderr when the largest connected piece is under 0.6 of the body pixels (a sheet)."""
    h, w = body.shape
    k = max(1, max(h, w) // 200)
    m = body[::k, ::k]
    seen = np.zeros_like(m); best = 0; H, W = m.shape
    for y0, x0 in zip(*np.where(m)):
        if seen[y0, x0]: continue
        st = [(y0, x0)]; seen[y0, x0] = True; n = 0
        while st:
            y, x = st.pop(); n += 1
            for yy in (y - 1, y, y + 1):
                for xx in (x - 1, x, x + 1):
                    if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not seen[yy, xx]:
                        seen[yy, xx] = True; st.append((yy, xx))
        best = max(best, n)
    if m.any() and best < 0.6 * m.sum():
        print('note: %s looks like more than one body (largest piece under 0.6 of the body pixels); '
              'if it is a sheet, give one body as PATH@x0,y0,x1,y1' % path, file=sys.stderr)

def load(path):
    path, box = split_box(path)
    im = Image.open(path).convert('RGBA')
    if box: im = im.crop(box)
    a = np.asarray(im).astype(float)
    alpha = a[:, :, 3]
    if (alpha < 128).mean() < 0.02:
        rgb = a[:, :, :3]
        c = np.concatenate([rgb[:20, :20].reshape(-1, 3), rgb[:20, -20:].reshape(-1, 3),
                            rgb[-20:, :20].reshape(-1, 3), rgb[-20:, -20:].reshape(-1, 3)])
        body = np.sqrt(((rgb - np.median(c, 0)) ** 2).sum(2)) > 22
        a[:, :, 3] = np.where(body, 255, 0)
    sheet_note(path, a[:, :, 3] > 127)
    return a

def counted(a, boxes):
    body = a[:, :, 3] > 127
    keep = body.copy()
    for x0, y0, x1, y1 in boxes:
        keep[max(0, y0):y1, max(0, x0):x1] = False
    lab = to_lab(a[:, :, :3])
    d = np.min([np.sqrt(((lab - c) ** 2).sum(-1)) for c in DLAB], 0)
    return keep, lab, d

def measure(a, boxes):
    keep, lab, d = counted(a, boxes)
    n = int(keep.sum())
    hit = keep & (d < DE_WINDOW)
    pct = 100.0 * hit.sum() / max(n, 1)
    return n, int(hit.sum()), pct, keep, lab, d

def recolour(a, boxes):
    out = a.copy()
    for _ in range(3):  # pushing away from one danger colour can land near the other
        n, h, pct, keep, lab, d = measure(out, boxes)
        sel = keep & (d < DE_TARGET)
        if not sel.any():
            break
        px = lab[sel]
        dd = np.stack([np.sqrt(((px - c) ** 2).sum(-1)) for c in DLAB], 0)
        c = DLAB[np.argmin(dd, 0)]
        dl = px[:, 0] - c[:, 0]
        r = np.sqrt(np.maximum(DE_TARGET ** 2 - dl ** 2, 0)) + 0.5
        v = px[:, 1:] - c[:, 1:]
        norm = np.linalg.norm(v, axis=1, keepdims=True)
        toward_grey = -c[:, 1:] / np.linalg.norm(c[:, 1:], axis=1, keepdims=True)
        u = np.where(norm > 1e-6, v / np.maximum(norm, 1e-6), toward_grey)
        new = px.copy()
        new[:, 1:] = c[:, 1:] + u * r[:, None]
        rgb = out[:, :, :3]
        rgb[sel] = to_rgb(new)
        out[:, :, :3] = rgb
    return out

def main(argv):
    paths, boxes, outp = [], [], None
    i = 0
    while i < len(argv):
        if argv[i] == '--exclude':
            boxes.append(tuple(int(v) for v in argv[i + 1].split(','))); i += 2
        elif argv[i] == '--recolour':
            outp = argv[i + 1]; i += 2
        else:
            paths.append(argv[i]); i += 1
    if not paths or (outp and len(paths) != 1):
        print(__doc__); return 2
    worst = 0
    for p in paths:
        a = load(p)
        n, h, pct, *_ = measure(a, boxes)
        ok = pct <= MAX_PCT
        worst |= 0 if ok else 1
        print('%s  body px %d  in window %d  share %.3f%%  line %.2f%%  %s%s' % (
            p, n, h, pct, MAX_PCT, 'PASS' if ok else 'FAIL', '  excluded boxes %d' % len(boxes) if boxes else ''))
        if outp:
            r = recolour(a, boxes)
            Image.fromarray(r.astype(np.uint8), 'RGBA').save(outp)
            n2, h2, pct2, *_ = measure(load(outp), boxes)
            print('%s  recoloured: in window %d  share %.3f%%  %s' % (outp, h2, pct2, 'PASS' if pct2 <= MAX_PCT else 'FAIL'))
    return worst

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
