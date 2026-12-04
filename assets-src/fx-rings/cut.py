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
  5. writes pieces/gem.png, pickup.png, burst.png and pieces/index.json; since the redraw inside LR290 the two
     rings are measured and cut no more (a closed loop is danger's alone), and two more pieces are cut from the
     same sheet: pieces/spark.png (a gold mote) and pieces/dash.png (a short stretch of the gold ring's line).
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


# R-LR290 (Dec 3 2026): two more pieces cut from the same sheet, for a heal, a level and a revive drawn inside
# LR290 and LR328 (game-plan/LEAD-RULINGS.md l.377, l.415): no closed ring. Each is a part of the painting as it
# is, with a soft window about it so that the cut has no hard edge; no colour is repainted.
MOTE_ROOM = 1.3      # the box cut about a mote, in the mote's own bright width, each way from its middle
MOTE_CORE = 0.55     # the alpha that counts as a mote's bright heart
DASH_HALF_DEG = 14   # PICK: a dash is this much of the gold ring's round each way from its middle (28 degrees of 360)
DASH_SOFT_DEG = 5    # the last degrees of each end fall off to nothing
DASH_AT_DEG = 90     # the dash is cut at the ring's foot (down the sheet), where a dash lies before the knight
DASH_LINE = 0.5      # the line's width: the radii about its palest circle whose pale paint is over this share of that circle's
DASH_SEEK = 12       # the palest circle is sought this many sheet pixels each way from the measured radius
DASH_RIM = 3.0       # the fall to nothing at each rim of the line, in sheet pixels


def smooth(v):
    v = np.clip(v, 0.0, 1.0)
    return v * v * (3 - 2 * v)


def mote(px, cx, cy, beyond):
    """The largest bright mote of a piece that lies further than `beyond` from (cx, cy): a square about it,
    MOTE_ROOM of its width each way, faded to nothing at the square's rim. Returns the cut and what was measured."""
    from scipy import ndimage as ndi
    lab, n = ndi.label(px[:, :, 3] >= MOTE_CORE * 255)
    best = None
    for i, sl in enumerate(ndi.find_objects(lab)):
        m = lab[sl] == i + 1
        my, mx = (sl[0].start + sl[0].stop) / 2.0, (sl[1].start + sl[1].stop) / 2.0
        if np.hypot(mx - cx, my - cy) <= beyond:
            continue
        if best is None or m.sum() > best[0]:
            best = (int(m.sum()), mx, my, max(m.shape))
    if best is None:
        raise SystemExit('no free mote was found')
    area, mx, my, wide = best
    half = int(round(wide * MOTE_ROOM))
    x0, y0 = int(round(mx)) - half, int(round(my)) - half
    if x0 < 0 or y0 < 0 or x0 + 2 * half > px.shape[1] or y0 + 2 * half > px.shape[0]:
        raise SystemExit('the mote lies too near the piece\'s rim')
    cutout = px[y0:y0 + 2 * half, x0:x0 + 2 * half].copy()
    yy, xx = np.mgrid[0:2 * half, 0:2 * half]
    r = np.hypot(xx + 0.5 - half, yy + 0.5 - half) / half
    cutout[:, :, 3] = np.round(cutout[:, :, 3] * smooth((1.0 - r) / 0.5)).astype(np.uint8)
    cutout[cutout[:, :, 3] == 0] = 0
    return cutout, {'at': [x0 + half, y0 + half], 'brightPx': area, 'brightWide': int(wide), 'half': half}


def dash(px, radius):
    """A part of a ring's line: DASH_HALF_DEG each way from DASH_AT_DEG, the line's own width and no more (the
    rays and the haze beyond it are left out), soft at both ends and at both rims. The ring's middle stays where
    it is, so that the painter turns the dash about it."""
    h, w = px.shape[:2]
    cx, cy = w / 2.0, h / 2.0
    yy, xx = np.mgrid[0:h, 0:w]
    dx, dy = xx + 0.5 - cx, yy + 0.5 - cy
    r = np.hypot(dx, dy)
    # the line is the ring's white heart: the paint's palest channel times its alpha, on the mean of each circle
    pale = px[:, :, :3].min(axis=2).astype(np.float64) * px[:, :, 3] / 255.0
    ri = np.round(np.hypot(xx - cx, yy - cy)).astype(np.int64)
    m = np.bincount(ri.ravel(), weights=pale.ravel()) / np.maximum(np.bincount(ri.ravel()), 1)
    peak = int(np.argmax(m[radius - DASH_SEEK:radius + DASH_SEEK + 1])) + radius - DASH_SEEK
    inner = outer = peak
    while m[inner - 1] >= DASH_LINE * m[peak]:
        inner -= 1
    while m[outer + 1] >= DASH_LINE * m[peak]:
        outer += 1
    off = np.abs((np.degrees(np.arctan2(dy, dx)) - DASH_AT_DEG + 180.0) % 360.0 - 180.0)
    along = smooth((DASH_HALF_DEG - off) / DASH_SOFT_DEG)
    soft = DASH_RIM
    across = smooth((r - (inner - soft)) / soft) * smooth(((outer + 1 + soft) - r) / soft)
    out = px.copy()
    out[:, :, 3] = np.round(out[:, :, 3] * along * across).astype(np.uint8)
    out[out[:, :, 3] == 0] = 0
    return out, {'inner': inner, 'outer': outer, 'halfDeg': DASH_HALF_DEG, 'softDeg': DASH_SOFT_DEG, 'atDeg': DASH_AT_DEG}


def main():
    px, sha = sheet(SHEET)
    (gem, *_), (pickup, *_), (burst, *_), (heal, *_), (level, *_) = parts(px, 5, 1)
    radius = REACH * UNIT_PX
    r_heal, r_level = line_radius(heal), line_radius(level)
    k_heal, k_level = radius / r_heal, radius / r_level
    out, index = {}, {'sheet': SHEET, 'sha256': sha, 'canvas': CANVAS, 'unitPx': UNIT_PX, 'reach': REACH, 'radiusPx': radius,
                      'lineRadiusPainted': {'heal': r_heal, 'level': r_level}, 'share': {'heal': k_heal, 'level': k_level, 'burst': k_level, 'gem': k_level * GLINT_SHARE, 'pickup': k_level * GLINT_SHARE}, 'sizePx': {}}
    # R-LR290 (the lead's ruling of Dec 3 2026, 1:52 PM MT): the two closed rings are cut no more; they are still
    # measured, for the starburst's share and for the dash, which is cut from the gold ring's line.
    for name, piece, k, ring in (('gem', gem, k_level * GLINT_SHARE, False), ('pickup', pickup, k_level * GLINT_SHARE, False), ('burst', burst, k_level, False)):
        small = scaled(piece, k)
        ox, oy = (small.shape[1] / 2.0, small.shape[0] / 2.0) if ring else heart(small)
        out[name] = place(small, ox, oy)
        index['sizePx'][name] = [int(small.shape[1]), int(small.shape[0])]
    # the two pieces of the redraw inside LR290: a gold mote of the pickup's glint (a heal's is the same mote, tinted
    # green by the painter) and a dash of the gold ring's line; each at the share of its ring (the gold mote is not
    # halved as its glint is: it is laid alone)
    cut_spark, m_spark = mote(pickup, *heart(pickup), 0.25 * pickup.shape[1])
    cut_dash, m_dash = dash(level, r_level)
    index['redraw'] = {'spark': m_spark, 'dash': m_dash}
    for name, piece, k in (('spark', cut_spark, k_level),):
        small = scaled(piece, k)
        out[name] = place(small, small.shape[1] / 2.0, small.shape[0] / 2.0)
        x0, y0, x1, y1 = box(out[name])
        index['sizePx'][name] = [x1 - x0, y1 - y0]
        index['share'][name] = k
    small = scaled(cut_dash, k_level)
    out['dash'] = place(small, small.shape[1] / 2.0, small.shape[0] / 2.0)
    x0, y0, x1, y1 = box(out['dash'])
    index['sizePx']['dash'] = [x1 - x0, y1 - y0]
    index['share']['dash'] = k_level
    write(index, out)


if __name__ == '__main__':
    main()
