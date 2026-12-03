#!/usr/bin/env python3
"""Sets the Censer's circle of smoke, as the picture tool returned it (original/t1_censer.png, bytes
untouched), on a canvas of its own (pieces/smoke.png) with its golden rim at a known radius.

Run from the repository's root or from this folder: python3 assets-src/fx-censer/cut.py

What it does, and nothing else:
  1. the sheet is golden smoke painted on flat black: alpha from the light, the colour divided by it (as
     assets-src/fx-steel/cut.py does);
  2. the circle's rim is the thin bright golden line: MEASURED along the level and the upright through the
     middle of the painted box (the brightest column of each outer quarter, the brightest row of each); the
     painted circle is a little wider than tall, and is laid round: shrunk so that the rim is RIM pixels from
     the middle both ways;
  3. writes pieces/smoke.png and pieces/index.json.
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

SHEET = 'original/t1_censer.png'
RIM = 400            # PICK: pixels of the canvas the rim's radius is laid at


def main():
    px, sha = sheet(SHEET)
    x0, y0, x1, y1 = box(px)
    ring = px[y0:y1, x0:x1]
    h, w = ring.shape[:2]
    # the rim is the whitest line: the least saturated bright pixels; measured on the green channel times alpha
    light = ring[:, :, 1].astype(np.float32) * ring[:, :, 3].astype(np.float32)
    band = light[h // 2 - 12:h // 2 + 12].sum(axis=0)
    left, right = int(np.argmax(band[:w // 4])), int(np.argmax(band[3 * w // 4:])) + 3 * w // 4
    band = light[:, w // 2 - 12:w // 2 + 12].sum(axis=1)
    top, bottom = int(np.argmax(band[:h // 4])), int(np.argmax(band[3 * h // 4:])) + 3 * h // 4
    rx, ry = (right - left) / 2.0, (bottom - top) / 2.0
    round_ = scaled(ring, RIM / rx, RIM / ry)
    cx, cy = (left + right) / 2.0 * RIM / rx, (top + bottom) / 2.0 * RIM / ry
    index = {'sheet': SHEET, 'sha256': sha, 'canvas': CANVAS, 'ringBox': [x0, y0, x1, y1], 'rimPainted': [rx, ry], 'rimPx': RIM}
    write(index, {'smoke': place(round_, cx, cy)})


if __name__ == '__main__':
    main()
