#!/usr/bin/env python3
"""Cuts the five small lights of a thing taken, a chest dropped, a heal and a level out of the sheet the picture
tool returned (original/t1_rings.png, bytes untouched) into five pieces (pieces/).

Run from the repository's root or from this folder: python3 assets-src/fx-rings/cut.py

What it does, and nothing else:
  1. the sheet is light painted on flat black: alpha from the light, the colour divided by it (as
     assets-src/fx-steel/cut.py does);
  2. the sheet is parted at its four widest clear gaps, left to right: the blue glint (`gem`), the gold glint
     (`pickup`), the gold starburst (`burst`), the green ring (`heal`), the gold ring (`level`);
  3. the radius of each ring's line is MEASURED: the circle about the middle of its box with the most paint
     on it; each ring is shrunk so that this radius is REACH times UNIT_PX pixels (UNIT_PX: the pixels that
     stand for the part's size in part.json; REACH: the same share `RINGS.reach` of src/world/effects/rings.ts
     reads, so that the painter knows the line's radius);
  4. the starburst is shrunk by the gold ring's share, the two glints by that share times GLINT_SHARE; each is
     set with the middle of its brightest paint on the canvas's middle;
  5. writes pieces/gem.png, pickup.png, burst.png, heal.png, level.png and pieces/index.json.
No colour is repainted and nothing is painted in or out.
"""
import hashlib, json, os
from PIL import Image, ImageFilter
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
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

SHEET = 'original/t1_rings.png'
CANVAS = 512
UNIT_PX = 36         # PICK: the pixels of the canvas that stand for the part's size (part.json, size.px): 100 pixels a L, a hair over the pack's
REACH = 3.5          # PICK: a ring's line lies this many of the part's size from its middle (rings.ts, RINGS.reach)
GLINT_SHARE = 0.5    # PICK: the two glints beside the rings, smaller than painted: they are laid a body wide and less
HEART = 0.9          # the paint that counts as a piece's heart: alpha over this share


def heart(px):
    """The middle of the brightest paint: the mean place of the pixels whose alpha is over HEART."""
    ys, xs = np.nonzero(px[:, :, 3] >= HEART * 255)
    return float(xs.mean()), float(ys.mean())


def line_radius(px):
    """The radius of a ring's line: the whole-pixel circle about the box's middle with the most paint on it."""
    m = ring_means(px, px.shape[1] / 2.0, px.shape[0] / 2.0)
    return int(np.argmax(m))


def main():
    px, sha = sheet(SHEET)
    (gem, *_), (pickup, *_), (burst, *_), (heal, *_), (level, *_) = parts(px, 5, 1)
    radius = REACH * UNIT_PX
    r_heal, r_level = line_radius(heal), line_radius(level)
    k_heal, k_level = radius / r_heal, radius / r_level
    out, index = {}, {'sheet': SHEET, 'sha256': sha, 'canvas': CANVAS, 'unitPx': UNIT_PX, 'reach': REACH, 'radiusPx': radius,
                      'lineRadiusPainted': {'heal': r_heal, 'level': r_level}, 'share': {'heal': k_heal, 'level': k_level, 'burst': k_level, 'gem': k_level * GLINT_SHARE, 'pickup': k_level * GLINT_SHARE}, 'sizePx': {}}
    for name, piece, k, ring in (('gem', gem, k_level * GLINT_SHARE, False), ('pickup', pickup, k_level * GLINT_SHARE, False), ('burst', burst, k_level, False), ('heal', heal, k_heal, True), ('level', level, k_level, True)):
        small = scaled(piece, k)
        ox, oy = (small.shape[1] / 2.0, small.shape[0] / 2.0) if ring else heart(small)
        out[name] = place(small, ox, oy)
        index['sizePx'][name] = [int(small.shape[1]), int(small.shape[0])]
    write(index, out)


if __name__ == '__main__':
    main()
