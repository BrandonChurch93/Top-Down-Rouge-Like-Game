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
  3. writes pieces/smoke.png, pieces/wisps.png (the smoke without its rim, parted, made to cover and made
     pale: THE WISPS below), pieces/curls-inked.png (another take, original/t3_curls.png: THE CURLS below),
     pieces/curls.png (that inked piece with its line paled to a third by soft_line_cut.py: THE CURLS' LINE in main) and
     pieces/index.json. Since the rev of BUILD-37 4 the part's one frame is `curls` (part.json): the Censer's
     smoke and the blight line's puff both lay it; smoke.png and wisps.png are still cut and kept in the
     source, and are in the pack no more.
In pieces/smoke.png no colour is repainted and nothing is painted in or out.
"""
import hashlib, json, os
from PIL import Image, ImageFilter
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
import sys
sys.path.insert(0, HERE)   # soft_line_cut.py stands beside this file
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


# THE WISPS (the lead's order of Dec 3, 2026, 2:35 PM MT: "paint the Censer as smoke, no closed ring line, no
# picture that adds light"): the same smoke with the golden rim cut away and the round parted into puffs.
# It is laid as PAINT at the cap of a ground effect (`weapon_ground_alpha_max`), never as light, so the cut
# makes it a thing that covers: MEASURED on the first cut (the alpha multiplied by the mask and nothing more),
# the trio's tree, the page's own ride at tick 9064, wide: the smoke could not be told from the grass (its
# alpha is its light on black, 0.32 on the mean where it is painted, times the cap; its colour, divided by
# that alpha, a full orange gold). So the alpha is also made `WISP_GAIN` times as strong (1 at most) and the
# colour is brought `WISP_PALE` of the way to white: pale smoke that covers, not a gold glow. Nothing is
# painted in: every pixel is the original's own, by these three rules. PICKS, in pixels of the canvas,
# degrees of the round and shares:
WISP_END = 386       # the cut ends here: inside the rim's own light (MEASURED: the rim's line is whitest from 392 to 404)
WISP_SOFT = 70       # the cut thins the smoke to nothing over this much before its end
WISP_PUFFS = 5       # the round is parted into this many puffs, at the places where the painted smoke is thinnest
WISP_APART = 40      # two partings lie at least this far apart, in degrees
WISP_GAP = 5         # each parting is clear for this much either way, in degrees
WISP_FEATHER = 12    # and the smoke thins into it over this much, in degrees
WISP_GAIN = 3.0      # the smoke's alpha times this, 1 at most: its body covers, its edge stays soft
WISP_PALE = 0.75     # the colour this share of the way to white


def smooth(v):
    """0 below 0, 1 above 1, an even slope with soft ends between."""
    v = np.clip(v, 0.0, 1.0)
    return v * v * (3.0 - 2.0 * v)


def wisps(canvas):
    """The smoke of the canvas (its middle the canvas's) inside the rim, parted where it is thinnest."""
    h, w = canvas.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    dx, dy = xx - w / 2.0, yy - h / 2.0
    r = np.hypot(dx, dy)
    deg = np.degrees(np.arctan2(dy, dx)) % 360.0
    radial = smooth((WISP_END - r) / WISP_SOFT)
    a = canvas[:, :, 3].astype(np.float32) / 255.0 * radial
    # how much smoke each degree of the round holds, on the mean of the nine degrees about it
    mass = np.bincount(np.floor(deg).astype(np.int64).ravel(), weights=a.ravel(), minlength=360)[:360]
    mass = np.convolve(np.concatenate([mass[-4:], mass, mass[:4]]), np.ones(9) / 9.0, 'valid')
    gaps = []
    for d in np.argsort(mass):
        if all(min(abs(int(d) - g), 360 - abs(int(d) - g)) >= WISP_APART for g in gaps):
            gaps.append(int(d))
        if len(gaps) == WISP_PUFFS:
            break
    off = np.full(deg.shape, 360.0, np.float32)
    for g in gaps:
        d = np.abs(deg - (g + 0.5))
        off = np.minimum(off, np.minimum(d, 360.0 - d))
    angular = smooth((off - WISP_GAP) / WISP_FEATHER)
    out = canvas.copy()
    out[:, :, 3] = np.round(np.minimum(255.0, canvas[:, :, 3].astype(np.float32) * WISP_GAIN) * radial * angular).astype(np.uint8)
    out[:, :, :3] = np.round(canvas[:, :, :3].astype(np.float32) * (1.0 - WISP_PALE) + 255.0 * WISP_PALE).astype(np.uint8)
    out[out[:, :, 3] == 0] = 0
    # MEASURED on the cut: no circle about the middle is painted the whole way round
    ring = np.zeros(int(r.max()) + 2, bool)
    seen = out[:, :, 3] > SEEN
    most = 0.0
    for rr in range(1, WISP_END + 1):
        on = np.round(r) == rr
        share = float(seen[on].mean()) if on.any() else 0.0
        most = max(most, share)
    return out, {'endPx': WISP_END, 'softPx': WISP_SOFT, 'puffs': WISP_PUFFS, 'gapsDeg': sorted(gaps), 'gapDeg': WISP_GAP,
                 'featherDeg': WISP_FEATHER, 'alphaGain': WISP_GAIN, 'paleShare': WISP_PALE, 'mostOfARoundPainted': round(most, 4)}
RIM = 400            # PICK: pixels of the canvas the rim's radius is laid at


# THE CURLS (the manager's word BUILD-37 4 by the lead, Dec 3, 2026, 10:48 PM MT: "the smoke itself draws the
# reach. Curls laid round the knight at the radius the hit shape has at that level ..., the ring broken into
# separated curls (LEAD-RULINGS l.377), the middle clear, inked shapes and no fog"). A TAKE of its own,
# original/t3_curls.png (transparent as the tool gave it): separate inked curls round one circle. The script
# finds each curl (a joined patch of paint), the ring's middle (the mean of the curls' middles) and how far
# each curl reaches from it, and shrinks the whole so that the FARTHEST curl ends RIM pixels from the middle:
# no curl passes the circle of the rules, the others end a little inside it (said in index.json). Nothing is
# repainted, nothing painted in or out.
CURLS = 'original/t3_curls.png'
CURL_LEAST = 2000    # a joined patch of fewer pixels than this is no curl (a stray speck): there is none in the take


def patches(mask):
    """The joined patches of a mask, each a list of (y, x) arrays: a flood by rows, no library beyond numpy."""
    h, w = mask.shape
    label = np.zeros((h, w), np.int32)
    out, n = [], 0
    for y0, x0 in zip(*np.nonzero(mask)):
        if label[y0, x0]:
            continue
        n += 1
        stack, ys, xs = [(y0, x0)], [], []
        label[y0, x0] = n
        while stack:
            y, x = stack.pop()
            ys.append(y); xs.append(x)
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < h and 0 <= xx < w and mask[yy, xx] and not label[yy, xx]:
                    label[yy, xx] = n
                    stack.append((yy, xx))
        out.append((np.array(ys), np.array(xs)))
    return out


CURL_FRINGE = 3      # the soft edge of a curl: paint fainter than SEEN within this many of the take's pixels of the curl goes with it
CURL_ROOM = 0.5      # the first room left inside the circle, in the canvas's pixels; more is left until no pixel's far corner passes it


def far_corner(xs, ys, cx, cy):
    """The distance of the far corner of each pixel from a point: no part of a pixel is left out."""
    return np.hypot(np.abs(xs + 0.5 - cx) + 0.5, np.abs(ys + 0.5 - cy) + 0.5)


def near_corner(xs, ys, cx, cy):
    return np.hypot(np.maximum(0, np.abs(xs + 0.5 - cx) - 0.5), np.maximum(0, np.abs(ys + 0.5 - cy) - 0.5))


def curls():
    """The curls of the take and nothing else, every one ending ON the circle the part is sized by.
      1. each curl is a joined patch of paint (alpha from SEEN) with its soft edge (CURL_FRINGE); the take's
         stray specks of faint paint beside the curls (alpha under SEEN, not seen by the eye) are left out;
      2. the ring's middle is the mean of the curls' middles; each curl is MOVED straight out from that middle,
         whole and unturned, until its far end lies as far out as the farthest curl's (the take's curls end 95
         to 100 percent of the way out; the hit shape is one circle, and each curl is to end on it);
      3. the whole is shrunk so that no pixel's far corner passes RIM pixels from the canvas's middle.
    No colour is repainted and nothing is painted in."""
    path = os.path.join(HERE, CURLS)
    sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    px = np.array(Image.open(path).convert('RGBA'))
    alpha = px[:, :, 3]
    found = [p for p in patches(alpha >= SEEN) if len(p[0]) >= CURL_LEAST]
    mids = [(float(xs.mean()), float(ys.mean())) for ys, xs in found]
    cx, cy = sum(m[0] for m in mids) / len(mids), sum(m[1] for m in mids) / len(mids)
    far = [float(np.hypot(xs - cx, ys - cy).max()) for ys, xs in found]
    room = int(np.ceil(max(far) - min(far))) + CURL_FRINGE + 2
    moved = np.zeros((px.shape[0] + 2 * room, px.shape[1] + 2 * room, 4), np.uint8)
    steps = []
    for (ys, xs), f in zip(found, far):
        mask = np.zeros(alpha.shape, np.uint8)
        mask[ys, xs] = 255
        mask = np.asarray(Image.fromarray(mask, 'L').filter(ImageFilter.MaxFilter(2 * CURL_FRINGE + 1))) > 0
        mask &= alpha > 0
        # of that edge only what is joined to the curl (the largest joined patch of the mask)
        ys, xs = max(patches(mask), key=lambda q: len(q[0]))
        mask = np.zeros(alpha.shape, bool)
        mask[ys, xs] = True
        i = int(np.argmax(np.hypot(xs - cx, ys - cy)))
        ux, uy = (xs[i] - cx) / f, (ys[i] - cy) / f
        d = max(far) - f
        sx, sy = int(round(ux * d)), int(round(uy * d))
        my, mx = np.nonzero(mask)
        moved[my + room + sy, mx + room + sx] = px[my, mx]
        steps.append(float(np.hypot(sx, sy)))
    mid = CANVAS / 2.0
    left = CURL_ROOM
    while True:
        k = (RIM - left) / max(far)
        canvas = place(scaled(moved, k), (cx + room) * k, (cy + room) * k)
        ys, xs = np.nonzero(canvas[:, :, 3])
        if float(far_corner(xs, ys, mid, mid).max()) <= RIM:
            break
        left += 0.25
    parts = patches(canvas[:, :, 3] > 0)
    # the shrinking leaves single faint pixels beside a curl's edge (the filter's ringing): they are left out
    for ys, xs in parts:
        if len(ys) < CURL_LEAST * k * k / 2:
            canvas[ys, xs] = 0
    parts = [q for q in parts if len(q[0]) >= CURL_LEAST * k * k / 2]
    if len(parts) != len(found):
        raise SystemExit(f'the cut holds {len(parts)} patches of paint, the take {len(found)} curls')
    reach = sorted(round(float(far_corner(xs, ys, mid, mid).max()), 1) for ys, xs in parts)
    inner = min(float(near_corner(xs, ys, mid, mid).min()) for ys, xs in parts)
    at = sorted(round(float(np.degrees(np.arctan2(ys.mean() - mid, xs.mean() - mid))) % 360) for ys, xs in parts)
    yy, xx = np.mgrid[0:CANVAS, 0:CANVAS]
    r = np.round(np.hypot(xx + 0.5 - mid, yy + 0.5 - mid)).astype(np.int64)
    painted = np.bincount(r.ravel(), weights=(canvas[:, :, 3] > 0).ravel().astype(np.float64))[8:RIM + 1]
    most = float((painted / (2 * np.pi * np.arange(8, RIM + 1))).max())
    facts = {'sheet': CURLS, 'sha256': sha, 'curls': len(found), 'middle': [round(cx, 1), round(cy, 1)], 'shrunkBy': round(k, 4),
             'movedOutPx': sorted(round(s * k, 1) for s in steps), 'reachPx': reach, 'innerPx': round(inner, 1), 'atDeg': at,
             'mostOfARoundPainted': round(most, 4)}
    return canvas, facts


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
    smoke = place(round_, cx, cy)
    cut, facts = wisps(smoke)
    index['wisps'] = facts
    ring, index['curls'] = curls()
    # THE CURLS' LINE (the lead's ruling of Dec 8, 2026, 11:17 AM MT, on the sheet of 10:52 AM): the cut's own inked piece is kept in the
    # source as pieces/curls-inked.png (the part's frame curls-inked, for the blight line's puff) and the part's frame, pieces/curls.png, is that piece with its line paled to a third
    # by soft_line_cut.py alone: no take, no pixel painted in, none moved.
    import soft_line_cut
    soft, index['curls']['line'] = soft_line_cut.piece(ring)
    write(index, {'smoke': smoke, 'wisps': cut, 'curls-inked': ring, 'curls': soft})


if __name__ == '__main__':
    main()
