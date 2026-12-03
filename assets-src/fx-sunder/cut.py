#!/usr/bin/env python3
"""Sets the Sunderlance's burst, as the picture tool returned it (original/t1_sunder.png, bytes untouched), on
a canvas of its own (pieces/burst.png) with its rim at a known radius about the canvas's middle.

Run from the repository's root or from this folder: python3 assets-src/fx-sunder/cut.py

What it does, and nothing else:
  1. the sheet is warm light painted on flat black: alpha from the light, the colour divided by it (as
     assets-src/fx-steel/cut.py does);
  2. the burst's rim is MEASURED: the ellipse with the most light on it, sought about the white-hot heart
     (its middle within SEEK pixels of the heart, its two half axes within the painted box's);
  3. the painted rim is a little out of round, and is laid round: the longer half axis is shrunk to RIM
     pixels and so is the shorter (never grown: the script stops if RIM is more than either);
  4. writes pieces/burst.png, the rim's middle on the canvas's middle, and pieces/index.json.
No colour is repainted and nothing is painted in or out.
"""
import hashlib, json, os
from PIL import Image, ImageFilter
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CANVAS = 1024
BLACK_FLOOR = 6      # the sheet's black is 0 to 2; 6 leaves the faintest haze out
SEEN = 24            # an alpha that counts as paint when a box is measured


def glow_to_alpha(rgb, close=0):
    """Light painted on flat black: alpha is the brightest channel less the floor, and the colour is divided
    by that alpha, so that colour times alpha is the painted pixel again. `close` > 1: a dark line shut in by
    paint on both sides within that many pixels (an outline, the dark between two flames) keeps the alpha of
    the paint round it and so stays dark paint, where alpha from light alone would make a hole of it."""
    m = rgb.max(axis=2).astype(np.float32)
    a = np.clip((m - BLACK_FLOOR) / (255.0 - BLACK_FLOOR), 0.0, 1.0)
    if close > 1:
        im = Image.fromarray(np.round(a * 255).astype(np.uint8), 'L')
        shut = im.filter(ImageFilter.MaxFilter(close)).filter(ImageFilter.MinFilter(close))
        a = np.maximum(a, np.asarray(shut).astype(np.float32) / 255.0)
    out = np.zeros(rgb.shape[:2] + (4,), np.float32)
    safe = np.maximum(a, 1e-6)[:, :, None]
    scaled = np.clip(rgb.astype(np.float32) - BLACK_FLOOR, 0, None) / (255.0 - BLACK_FLOOR) * 255.0
    out[:, :, :3] = np.clip(scaled / safe, 0, 255)
    out[:, :, 3] = a * 255.0
    out[a <= 0] = 0
    return np.round(out).astype(np.uint8)


def box(px):
    ys, xs = np.nonzero(px[:, :, 3] > SEEN)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def parts(px, n, axis):
    """The sheet parted into n pieces along an axis (1: side by side, 0: one above the other) at its n - 1
    widest clear gaps; each piece trimmed to its paint. Returns [(pixels, x0, y0)]."""
    seen = (px[:, :, 3] > SEEN).any(axis=0 if axis == 1 else 1)
    at = np.nonzero(seen)[0]
    gaps = np.argsort(np.diff(at))[::-1][:n - 1]
    cuts = sorted((int(at[g]) + int(at[g + 1])) // 2 for g in gaps)
    edges = [0] + cuts + [px.shape[axis]]
    out = []
    for a, b in zip(edges[:-1], edges[1:]):
        piece = px[:, a:b] if axis == 1 else px[a:b]
        x0, y0, x1, y1 = box(piece)
        out.append((piece[y0:y1, x0:x1], x0 + (a if axis == 1 else 0), y0 + (a if axis == 0 else 0)))
    return out


def scaled(px, k, ky=None):
    """The piece k times its size (ky across, where it differs), premultiplied so that no dark fringe grows."""
    w, h = max(1, round(px.shape[1] * k)), max(1, round(px.shape[0] * (k if ky is None else ky)))
    return np.array(Image.fromarray(px, 'RGBA').convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'))


def place(px, ox, oy):
    """The piece on the canvas with its point (ox, oy) on the canvas's middle."""
    canvas = np.zeros((CANVAS, CANVAS, 4), np.uint8)
    dx, dy = round(CANVAS / 2 - ox), round(CANVAS / 2 - oy)
    h, w = px.shape[:2]
    if dx < 0 or dy < 0 or dx + w > CANVAS or dy + h > CANVAS:
        raise SystemExit('a piece falls off the canvas')
    canvas[dy:dy + h, dx:dx + w] = px
    return canvas


def ring_means(px, cx, cy):
    """The mean alpha (0 to 1) on each whole-pixel circle about (cx, cy)."""
    h, w = px.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.round(np.hypot(xx - cx, yy - cy)).astype(np.int64)
    total = np.bincount(r.ravel(), weights=px[:, :, 3].ravel() / 255.0)
    count = np.bincount(r.ravel())
    return total / np.maximum(count, 1)


def reach(px, cx, cy, level):
    """The largest radius whose circle about (cx, cy) is still painted to `level` of its round, on the mean."""
    m = ring_means(px, cx, cy)
    over = np.nonzero(m >= level)[0]
    return int(over.max())


def write(index, pieces):
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    index['pieces'] = {}
    for name, canvas in pieces.items():
        Image.fromarray(canvas, 'RGBA').save(os.path.join(HERE, 'pieces', name + '.png'))
        index['pieces'][name] = {'paintBox': list(box(canvas))}
    json.dump(index, open(os.path.join(HERE, 'pieces', 'index.json'), 'w'), indent=2)
    open(os.path.join(HERE, 'pieces', 'index.json'), 'a').write('\n')
    print(json.dumps(index))


def sheet(name, close=0):
    path = os.path.join(HERE, name)
    sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    return glow_to_alpha(np.array(Image.open(path).convert('RGB')), close), sha

SHEET = 'original/t1_sunder.png'
RIM = 330            # PICK: pixels of the canvas the rim's radius is laid at; under the painted rim both ways (index.json, rimPainted)
WHITE_HOT = 235      # a pixel whose three channels are all this bright is the white-hot heart
SEEK = 14            # the rim's middle is sought this many pixels round the heart
TURNS = 720          # points on the ellipse


def light_on(alpha, cx, cy, rx, ry, cos, sin):
    xs = np.clip(np.round(cx + rx * cos).astype(np.int64), 0, alpha.shape[1] - 1)
    ys = np.clip(np.round(cy + ry * sin).astype(np.int64), 0, alpha.shape[0] - 1)
    return float(alpha[ys, xs].sum())


def main():
    path = os.path.join(HERE, SHEET)
    rgb = np.array(Image.open(path).convert('RGB'))
    px, sha = sheet(SHEET)
    x0, y0, x1, y1 = box(px)
    hot = np.nonzero(rgb.min(axis=2) >= WHITE_HOT)
    hx, hy = float(hot[1].mean()), float(hot[0].mean())
    # a little blur, so that a rim one pixel off the ellipse still counts
    alpha = np.asarray(Image.fromarray(px[:, :, 3], 'L').filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)
    ang = np.arange(TURNS) * (2 * np.pi / TURNS)
    cos, sin = np.cos(ang), np.sin(ang)
    most = max((x1 - x0), (y1 - y0)) / 2.0
    best = (-1.0, 0, 0, 0, 0)
    # coarse, then fine about the coarse answer
    for cx in np.arange(hx - SEEK, hx + SEEK + 1, 2):
        for cy in np.arange(hy - SEEK, hy + SEEK + 1, 2):
            for rx in np.arange(most * 0.8, most, 2):
                for ry in np.arange(most * 0.8, most, 2):
                    s = light_on(alpha, cx, cy, rx, ry, cos, sin)
                    if s > best[0]:
                        best = (s, cx, cy, rx, ry)
    _, bx, by, brx, bry = best
    for cx in np.arange(bx - 2, bx + 2.5, 0.5):
        for cy in np.arange(by - 2, by + 2.5, 0.5):
            for rx in np.arange(brx - 2, brx + 2.5, 0.5):
                for ry in np.arange(bry - 2, bry + 2.5, 0.5):
                    s = light_on(alpha, cx, cy, rx, ry, cos, sin)
                    if s > best[0]:
                        best = (s, cx, cy, rx, ry)
    s, cx, cy, rx, ry = best
    if RIM > rx or RIM > ry:
        raise SystemExit('RIM would grow the painted burst: %.1f, %.1f' % (rx, ry))
    burst = px[y0:y1, x0:x1]
    round_ = scaled(burst, RIM / rx, RIM / ry)
    ox, oy = (cx - x0) * RIM / rx, (cy - y0) * RIM / ry
    canvas = place(round_, ox, oy)
    m = ring_means(canvas, CANVAS / 2, CANVAS / 2)
    index = {'sheet': SHEET, 'sha256': sha, 'canvas': CANVAS, 'burstBox': [x0, y0, x1, y1], 'heart': [round(hx, 1), round(hy, 1)],
             'rimMiddle': [float(cx), float(cy)], 'rimPainted': [float(rx), float(ry)], 'rimShareLit': round(s / TURNS / 255.0, 3), 'rimPx': RIM,
             'rimOnCanvas': int(np.argmax(m[RIM - 30:RIM + 30])) + RIM - 30, 'reachPx': reach(canvas, CANVAS / 2, CANVAS / 2, 0.02)}
    write(index, {'burst': canvas})


if __name__ == '__main__':
    main()
