#!/usr/bin/env python3
"""Bends the Frost Horn's gust and its dying gust, as the picture tool returned them (original/t1_horn.png,
bytes untouched), onto the cone of the data (pieces/): one pair of pieces for each angle the data names.

Run from the repository's root or from this folder: python3 assets-src/fx-horn/cut.py

What it does, and nothing else:
  1. the sheet is frost painted on flat black: alpha from the light, the colour divided by it (as
     assets-src/fx-steel/cut.py does);
  2. the sheet is parted at its widest clear gap: the gust, the dying gust (`after`);
  3. each fan's point is its leftmost paint; its length is MEASURED: the farthest circle about the point that
     is still painted to LEVEL of the fan's own angle; its angle is MEASURED: the widest angle about the
     point's level line in which the paint between a third and nine tenths of the length is over EDGE;
  4. for every angle the data names (`w_horn_angle_deg` and `w_horn_angle_deg_evolved` of
     src/data/settings.json, read here, never typed) the fan is laid again turned about its point: every
     pixel keeps its distance from the point and its angle from the middle line is multiplied by the data's
     angle over the painted one, so the painted fan fills the data's cone and no more; the length is laid
     LENGTH pixels long;
  5. each piece is set with the fan's point on the canvas's middle, the fan pointing right;
  6. writes pieces/gust-<angle>.png, after-<angle>.png and pieces/index.json.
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

SHEET = 'original/t1_horn.png'
LEVEL = 0.3          # PICK: the cone's far end lies where three tenths of the fan's arc is still paint
EDGE = 0.12          # PICK: the fan's side lies where the mean alpha along a ray falls under this
LENGTH = 440         # PICK: pixels of the canvas the cone's length is laid at
SETTINGS = os.path.join(ROOT, 'src', 'data', 'settings.json')


def angles_of_the_data():
    s = json.load(open(SETTINGS))
    def numbers(name):
        v = s[name]
        v = v.get('value', v.get('values')) if isinstance(v, dict) else v
        return v if isinstance(v, list) else [v]
    return sorted({int(a) for a in numbers('w_horn_angle_deg') + numbers('w_horn_angle_deg_evolved')})


def measure(fan):
    """The point (its row), the length and the whole angle of a painted fan that points right."""
    a = fan[:, :, 3].astype(np.float32) / 255.0
    h, w = a.shape
    rows = np.nonzero(a[:, :6].max(axis=1) > 0.1)[0]
    py = float((rows.min() + rows.max()) / 2.0)
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.hypot(xx, yy - py)
    th = np.degrees(np.arctan2(yy - py, xx))
    # the angle: rays a degree apart; a ray is in the fan while its mean alpha over the outer part is over EDGE
    far = float(r[a > SEEN / 255.0].max())
    inside = []
    for deg in range(-89, 90):
        m = (np.abs(th - deg) < 0.5) & (r > far * 0.33) & (r < far * 0.9)
        if m.any() and a[m].mean() > EDGE:
            inside.append(deg)
    whole = max(inside) - min(inside) + 1
    mid = (max(inside) + min(inside)) / 2.0
    # the length: the farthest circle still painted to LEVEL of the fan's own arc
    length = 0
    for rr in range(int(far), 0, -1):
        m = (np.abs(r - rr) < 0.5) & (np.abs(th - mid) < whole / 2.0)
        if m.any() and (a[m] > SEEN / 255.0).mean() >= LEVEL:
            length = rr
            break
    return py, length, whole, mid


def bend(fan, py, length, whole, mid, to_deg):
    """The fan laid on a cone of to_deg degrees about the level line through its point, LENGTH long."""
    size = CANVAS
    out = np.zeros((size, size, 4), np.float32)
    yy, xx = np.mgrid[0:size, 0:size]
    dx, dy = xx - size / 2.0, yy - size / 2.0
    r = np.hypot(dx, dy) * (length / LENGTH)
    th = np.degrees(np.arctan2(dy, dx)) * (whole / to_deg) + mid
    ok = np.abs(th - mid) < 89
    sx, sy = r * np.cos(np.radians(th)), py + r * np.sin(np.radians(th))
    h, w = fan.shape[:2]
    ok &= (sx >= 0) & (sx < w - 1) & (sy >= 0) & (sy < h - 1)
    x0, y0 = np.floor(sx[ok]).astype(int), np.floor(sy[ok]).astype(int)
    fx, fy = (sx[ok] - x0)[:, None], (sy[ok] - y0)[:, None]
    pre = fan.astype(np.float32)
    pre[:, :, :3] *= pre[:, :, 3:4] / 255.0          # premultiplied, so that no dark fringe grows
    v = pre[y0, x0] * (1 - fx) * (1 - fy) + pre[y0, x0 + 1] * fx * (1 - fy) + pre[y0 + 1, x0] * (1 - fx) * fy + pre[y0 + 1, x0 + 1] * fx * fy
    out[ok] = v
    al = np.maximum(out[:, :, 3:4], 1e-6)
    out[:, :, :3] = np.clip(out[:, :, :3] / al * 255.0, 0, 255)
    out[out[:, :, 3] < 1] = 0
    return np.round(out).astype(np.uint8)


def main():
    px, sha = sheet(SHEET)
    (gust, gx, gy), (after, ax, ay) = parts(px, 2, 1)
    py, length, whole, mid = measure(gust)
    apy, alength, awhole, amid = measure(after)
    index = {'sheet': SHEET, 'sha256': sha, 'canvas': CANVAS, 'lengthPx': LENGTH, 'angles': angles_of_the_data(),
             'gust': {'box': [gx, gy, gx + gust.shape[1], gy + gust.shape[0]], 'pointRow': py, 'lengthPainted': length, 'angleDegPainted': whole, 'middleDeg': mid},
             'after': {'box': [ax, ay, ax + after.shape[1], ay + after.shape[0]], 'pointRow': apy, 'lengthPainted': alength, 'angleDegPainted': awhole, 'middleDeg': amid}}
    pieces = {}
    for deg in index['angles']:
        pieces[f'gust-{deg}'] = bend(gust, py, length, whole, mid, deg)
        # the dying gust is laid on the gust's own length, so that the two lie on one cone
        pieces[f'after-{deg}'] = bend(after, apy, alength, awhole, amid, deg)
    write(index, pieces)


if __name__ == '__main__':
    main()
