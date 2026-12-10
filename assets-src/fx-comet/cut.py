#!/usr/bin/env python3
"""
THE COMET FLAIL (game-plan/BALANCE-weapons.md l.1134 to l.1139, the fusion of the Spiked Flail and the Fireball:
"The ball is a burning comet, radius 0.5 L"; game-plan/SOUND.md l.353, W079: "A burning ball 0.5 L wide circles
the knight once a second on a 2.1 L chain"; game-plan/GAME-PLAN-catalogue.md l.204, the picture WE-FU4-3).
NO TAKE: the look is cut from the fusion's own icon, the planning's picture WE-FU4-3 (a byte copy of
assets-src/items/original/, the items' recipe.json `comet_flail`; a WORKING PICK, NOT APPROVED, as
assets-src/ASSETS.md says of it). This script cuts it and paints nothing.

  python3 assets-src/fx-comet/cut.py

1. THE PAINT is the icon's own alpha (the picture comes clean, on nothing). FLAME is a pixel that is warm
   (red at least green, green at least blue less WARM), and either strong in colour (saturation over SAT, its
   brightest channel over DIM) or white-hot (its brightest channel over HOT). IRON is paint that is not flame.
2. THE BALL. The iron's outline is black (paint under BLACK; the flame's own outline is dark red). About the
   fattest paint (the largest circle that stands wholly in paint) the black beyond the spikes' tips is the
   chain's alone: that is the chain's side. The ball's middle and radius are the smallest circle about the
   black within reach of the fattest paint, the chain's side left out, MEASURED: the part's radius, so that the
   spikes' tips stand on the circle that hits and the flame alone lies outside it. The piece `ball`: all the
   paint inside that circle (the molten ball, its spikes, the stub of the last link): a body. The piece
   `wreath`: outside the circle the flame alone, whole out to WREATH_FROM radii and falling to nothing at
   WREATH_TO: light. The chain and the handle are in neither (the game lays the Flail's own chain). Both are
   turned so that the last link's stub points at the knight (the picture's left), since the ball hangs on its
   chain and turns with it.
3. THE TAIL. The flame farther than TAIL_FROM radii from the ball's middle lies on an arc: a circle is fitted
   to it (least squares), and the arc's middle line is read a degree at a time (the middle of the flame across
   the arc, then a polynomial of POLY over the angle). The tail is UNROLLED along that line into a straight
   strip: along it the way back from the ball, across it the way out from the arc's middle. The icon bends the
   tail about the handle; the game's ball goes round the knight on a chain several of its radii long, so the
   tail is cut into SEGMENTS straight pieces of equal length, each longer than its step by OVERLAP of the step
   at each end and falling to nothing over that (two neighbours stand at a half each where they meet), and the
   painter lays them along the ball's true circle. The strip begins ROOT radii behind the ball's middle, under
   the piece `ball`, takes nothing from inside the ball's circle, and ends where the flame does (before END_DEG, where the handle stands).
4. THE COLOURS of the look's coded sparks are MEASURED on the tail's flame, not typed: pale, the middle colour
   (the median, a channel at a time) of its brightest fifth; ember, the middle colour of all of it.
5. pieces/index.json and part.json are written: ONE part, 2 + SEGMENTS frames. THE PART'S RADIUS stands for THE
   LARGEST BALL THE RULES CAN LAY, read by name from src/data/settings.json and typed nowhere:
   f_comet_comet_radius_L by the cap of Area (area_mult_cap), written as `size.times`, so that the ball is
   never drawn larger than its file.
"""
import hashlib
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
ICON = 'original/Rouge lite Game - Round 4 WE-FU4-3 - Clean - 1254x1254.png'
SETTING = 'f_comet_comet_radius_L'
AREA_CAP = 'area_mult_cap'

PAINT = 128          # the icon's alpha over which a pixel is paint (for the measures; the pieces keep the alpha whole)
WARM = 10
SAT = 0.5
DIM = 0.3
HOT = 0.85
BLACK = 0.3          # the iron's outline: paint whose brightest channel is under this
CHAIN_FROM, CHAIN_TO = 1.38, 1.6   # of the fattest paint's radius: where the chain alone is black
CHAIN_NEAR = 0.9     # of the same: the chain's side is left out of the spikes from here outward
CHAIN_HALF_DEG = 28.0   # and this far to each side of the chain
STUB_FROM, STUB_TO = 1.03, 1.3   # radii: where the last link leaves the ball's circle
FLAME_VAL = 0.7      # a patch of flame: the middle brightness of its pixels is over this
FLAME_SAT = 0.6      # and their middle saturation over this
SPECK = 12           # px: and it is no smaller than this
GLINT_PX = 3         # px: the ring about a patch that is read for black
REACH = 60           # px: a patch farther than this from the comet's body of flame is not its tongue
LINK_PX = 6          # px: outside the ball's circle, flame this near to black is the chain's glint
GLINT = 0.2          # a patch with more of its ring black than this is the iron's glint
WREATH_FROM = 1.12   # radii: the ball's flame is whole out to here
WREATH_TO = 1.55     # radii: and nothing from here
TAIL_FROM = 1.3      # radii: the flame farther than this from the ball is the tail the arc is fitted to
POLY = 4
ROOT_AT = 0.9        # radii behind the ball's middle, along the arc, where the strip begins
END_DEG = 222.0      # degrees round the arc from the ball: the strip's last (the handle stands beyond)
SEGMENTS = 8
OVERLAP = 0.35       # of a step, at each end of a segment
HALF = 1.3           # radii: the strip's half width across the arc
BRIGHTEST = 0.2
DEBUG = __import__('os').environ.get('COMET_CUT_DEBUG')   # a path: the masks and the lines, for the eye; not a piece


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def smallest_circle(pts):
    """The smallest circle about the points (their hull's): Ritter's start, then shrunk by steps toward the farthest."""
    c = pts.mean(0)
    for i in range(4000):
        d = np.hypot(*(pts - c).T)
        far = pts[d.argmax()]
        c = c + (far - c) / (i + 2)
    return c, float(np.hypot(*(pts - c).T).max())


def sample(pm, x, y):
    """Bilinear, of a premultiplied float picture; outside it nothing."""
    h, w = pm.shape[:2]
    out = np.zeros(x.shape + (4,))
    for c in range(4):
        out[..., c] = ndimage.map_coordinates(pm[..., c], [y, x], order=1, mode='constant', cval=0.0)
    return out


def save(pm, path):
    a = np.clip(pm[..., 3], 0, 255)
    rgb = np.where(a[..., None] > 0, pm[..., :3] * 255.0 / np.maximum(a[..., None], 1e-6), 0)
    Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a]).round().astype(np.uint8), 'RGBA').save(path, optimize=True)


def main():
    src = HERE / ICON
    im = np.asarray(Image.open(src).convert('RGBA')).astype(float)
    h, w = im.shape[:2]
    rgb, al = im[..., :3], im[..., 3]
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(2), rgb.min(2)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    val = mx / 255
    paint = al > PAINT
    warm = (r >= g) & (g >= b - WARM)
    flame = paint & warm & (((sat > SAT) & (val > DIM)) | (val > HOT))
    iron = paint & ~flame
    yy, xx = np.mgrid[:h, :w].astype(float)

    # 2. the ball: the spikes are the iron that stands the opening, nearest the fattest paint
    dt = ndimage.distance_transform_edt(paint)
    fy, fx = np.unravel_index(dt.argmax(), dt.shape)
    fat = float(dt.max())
    # the black outline of the iron (the flame's own outline is dark red, not black)
    black = paint & (val < BLACK)
    df = np.hypot(xx - fx, yy - fy)
    # the chain: beyond the spikes' tips the only black about the ball is its last links
    out = black & (df > fat * CHAIN_FROM) & (df < fat * CHAIN_TO)
    chain_deg = math.degrees(math.atan2(yy[out].mean() - fy, xx[out].mean() - fx))
    off = np.abs(np.mod(np.degrees(np.arctan2(yy - fy, xx - fx)) - chain_deg + 180, 360) - 180)
    spikes = black & (df < fat * CHAIN_TO) & ~((off < CHAIN_HALF_DEG) & (df > fat * CHAIN_NEAR))
    pts = np.stack([xx[spikes], yy[spikes]], 1)
    (bx, by), rad = smallest_circle(pts)
    d = np.hypot(xx - bx, yy - by)
    # the last link where it leaves the circle: the black just outside it
    link = black & (d > rad * STUB_FROM) & (d < rad * STUB_TO)
    stub_deg = math.degrees(math.atan2(yy[link].mean() - by, xx[link].mean() - bx))
    flame = flame & ~black

    # the flame that is the comet's: the patches of flame whose middle pixel is bright and strong (the handle's wood and the chain's glints are neither)
    lab, n = ndimage.label(flame)
    idx = np.arange(1, n + 1)
    big = ndimage.sum(flame, lab, idx)
    mval = ndimage.median(val, lab, idx)
    msat = ndimage.median(sat, lab, idx)
    # a glint of the iron stands in the iron's black outline; a tongue of flame does not (the largest patch is the comet's body and is kept)
    ring = ndimage.binary_dilation(flame, iterations=GLINT_PX) & ~flame
    lab_ring = ndimage.grey_dilation(lab, size=(2 * GLINT_PX + 1, 2 * GLINT_PX + 1)) * ring
    edge = ndimage.sum(ring, lab_ring, idx)
    dark = ndimage.sum(ring & black, lab_ring, idx)
    good = np.zeros(n + 1, bool)
    good[1:] = (mval > FLAME_VAL) & (msat > FLAME_SAT) & (big >= SPECK) & (dark <= GLINT * np.maximum(edge, 1))
    body = 1 + int(np.argmax(big))
    good[body] = True   # the comet's own body of flame, whatever iron stands in it
    # and a tongue that has left the body is still near it
    away = ndimage.minimum(ndimage.distance_transform_edt(lab != body), lab, idx)
    good[1:] &= away <= REACH
    flame = good[lab]
    # the white-hot heart's crackle is the flame's too (the holes of the mask, the iron's black left out)
    flame = ndimage.binary_fill_holes(flame) & ~black & paint
    # outside the ball's circle the chain's own glints stand against its black: not flame
    flame &= ~ndimage.binary_dilation(black & (d > rad), iterations=LINK_PX)

    # 3. the tail's arc
    tail = flame & (d > rad * TAIL_FROM)
    tx, ty = xx[tail], yy[tail]
    A = np.stack([tx, ty, np.ones_like(tx)], 1)
    sol = np.linalg.lstsq(A, tx * tx + ty * ty, rcond=None)[0]
    cx, cy = sol[0] / 2, sol[1] / 2
    ball_deg = math.degrees(math.atan2(by - cy, bx - cx))
    # the angle round the arc, from the ball, the way the tail runs (anticlockwise as the picture is seen)
    def round_from_ball(x, y):
        a = ball_deg - np.degrees(np.arctan2(y - cy, x - cx))
        return np.mod(a + 60, 360) - 60
    ta, tr = round_from_ball(tx, ty), np.hypot(tx - cx, ty - cy)
    keep = (ta > 0) & (ta < END_DEG)
    ta, tr = ta[keep], tr[keep]
    degs, mids = [], []
    for a0 in range(0, int(END_DEG)):
        m = (ta >= a0) & (ta < a0 + 1)
        if m.sum() > 20:
            degs.append(a0 + 0.5)
            mids.append((np.percentile(tr[m], 2) + np.percentile(tr[m], 98)) / 2)
    # the line begins at the ball's middle itself
    degs, mids = np.array([0.0] * 30 + degs), np.array([math.hypot(bx - cx, by - cy)] * 30 + mids)
    line = np.polynomial.Polynomial.fit(degs, mids, POLY)
    fine = np.linspace(0, END_DEG, 4000)
    rc = line(fine)
    step_rad = math.radians(fine[1] - fine[0])
    arc = np.concatenate([[0], np.cumsum((rc[1:] + rc[:-1]) / 2 * step_rad)])   # px along the line, from the ball
    total = float(arc[-1])
    s0 = ROOT_AT * rad
    length = total - s0
    step = length / SEGMENTS
    half = HALF * rad

    pm = im.copy()
    pm[..., :3] *= (al / 255.0)[..., None]
    # the flame alone, soft: the paint's own alpha where the pixel is flame (a 1 px blur of the mask keeps the icon's edge)
    fl = np.clip(ndimage.gaussian_filter(flame.astype(float), 0.7) * 1.6, 0, 1)
    flame_pm = pm * fl[..., None]
    # the tail's strip takes nothing from inside the ball's circle (the ball's piece lies over its root)
    tail_pm = flame_pm * np.clip(d - rad + 0.5, 0, 1)[..., None]

    def strip(s_from, s_to):
        """The unrolled tail between two lengths along the line (px from the ball), as a picture: left its far end, right its near end; up the way out."""
        n = int(round(s_to - s_from))
        ss = s_to - (np.arange(n) + 0.5)                       # column 0 is the far end
        ang = np.interp(ss, arc, fine)
        rl = line(ang)
        rows = half - (np.arange(int(round(2 * half))) + 0.5)  # row 0 is the farthest out
        R = rl[None, :] + rows[:, None]
        th = np.radians(ball_deg - ang)[None, :]
        return sample(tail_pm, cx + R * np.cos(th), cy + R * np.sin(th)), ss

    (HERE / 'pieces').mkdir(exist_ok=True)
    frames, segs = [], []
    ov = OVERLAP * step
    for i in range(SEGMENTS):
        a, bb = s0 + i * step - ov, min(s0 + (i + 1) * step + ov, total)   # the last ends where the line does
        pic, ss = strip(a, bb)
        # falls to nothing over the overlap at each end: a half where two meet
        t_near = np.clip((ss - a) / (2 * ov), 0, 1)
        t_far = np.clip((bb - ss) / (2 * ov), 0, 1)
        wgt = (0.5 - 0.5 * np.cos(np.pi * t_near)) * (0.5 - 0.5 * np.cos(np.pi * t_far))
        pic *= wgt[None, :, None]
        name = f'tail-{i}'
        save(pic, HERE / f'pieces/{name}.png')
        anchor = [round(bb - (s0 + (i + 0.5) * step), 1), round(half, 1)]   # the step's middle on the line
        frames.append({'name': name, 'anchor': anchor, 'file': f'pieces/{name}.png', 'from': ICON})
        segs.append({'name': name, 'file': f'pieces/{name}.png', 'fileSha256': sha(HERE / f'pieces/{name}.png'), 'frame': [pic.shape[1], pic.shape[0]],
                     'middlePx': anchor, 'behindPx': round(s0 + (i + 0.5) * step, 2), 'paint': int((pic[..., 3] > 8).sum())})

    # the ball's piece, turned so that the stub points at the knight (the picture's left)
    side = int(math.ceil(WREATH_TO * rad)) + 2
    turn = math.radians(stub_deg - 180.0)
    oy, ox = np.mgrid[:2 * side, :2 * side].astype(float)
    ux, uy = ox + 0.5 - side, oy + 0.5 - side
    sx = bx + ux * math.cos(turn) - uy * math.sin(turn)
    sy = by + ux * math.sin(turn) + uy * math.cos(turn)
    dd = np.hypot(ux, uy)
    inside = np.clip((rad - dd) + 0.5, 0, 1)                   # all the paint inside the circle (a 1 px step)
    fall = np.clip((WREATH_TO * rad - dd) / ((WREATH_TO - WREATH_FROM) * rad), 0, 1)
    fall = fall * fall * (3 - 2 * fall)
    whole, fire = sample(pm, sx, sy), sample(flame_pm, sx, sy)
    # two pieces of the one cut: the BALL (all the paint inside the circle: iron and molten rock, a body) and the
    # WREATH (the flame outside it: light, which the player's slider dims and a danger mark holds down)
    ball = whole * inside[..., None]
    wreath = fire * ((1 - inside) * fall)[..., None]
    save(ball, HERE / 'pieces/ball.png')
    save(wreath, HERE / 'pieces/wreath.png')
    wa = wreath[..., 3]
    mid = [float(side), float(side)]
    frames.insert(0, {'name': 'wreath', 'anchor': mid, 'file': 'pieces/wreath.png', 'from': ICON})
    frames.insert(0, {'name': 'ball', 'anchor': mid, 'file': 'pieces/ball.png', 'from': ICON})

    tf = rgb[tail]
    bright = tf.max(1)
    order = np.argsort(bright)
    pale = np.median(tf[order[int(len(order) * (1 - BRIGHTEST)):]], 0)
    ember = np.median(tf, 0)

    if DEBUG:
        dbg = np.zeros((h, w, 3), np.uint8) + 30
        dbg[paint] = (90, 90, 90); dbg[flame] = (255, 140, 0); dbg[spikes] = (200, 200, 255); dbg[link] = (0, 255, 0)
        th = np.radians(ball_deg - fine)
        for k in (-half, 0, half):
            px = np.clip((cx + (rc + k) * np.cos(th)).astype(int), 0, w - 1); py = np.clip((cy + (rc + k) * np.sin(th)).astype(int), 0, h - 1)
            dbg[py, px] = (255, 255, 255)
        t = np.linspace(0, 2 * np.pi, 2000)
        dbg[np.clip((by + rad * np.sin(t)).astype(int), 0, h - 1), np.clip((bx + rad * np.cos(t)).astype(int), 0, w - 1)] = (0, 255, 255)
        Image.fromarray(dbg).save(DEBUG)
    data = json.loads((ROOT / 'src/data/settings.json').read_text())
    times = data[AREA_CAP]['value']
    out = {
        'made': 'fx-comet/cut.py; no take: cut from the fusion\'s own icon (RECIPE.md)',
        'icon': ICON, 'sha256': sha(src), 'iconPx': [w, h],
        'read': {'paint': PAINT, 'warm': WARM, 'saturation': SAT, 'dim': DIM, 'hot': HOT, 'black': BLACK, 'chain': [CHAIN_FROM, CHAIN_TO, CHAIN_NEAR, CHAIN_HALF_DEG], 'stub': [STUB_FROM, STUB_TO], 'flameVal': FLAME_VAL, 'flameSat': FLAME_SAT, 'speck': SPECK, 'glint': [GLINT_PX, GLINT], 'reach': REACH, 'linkPx': LINK_PX, 'wreath': [WREATH_FROM, WREATH_TO], 'tailFrom': TAIL_FROM,
                 'poly': POLY, 'rootAt': ROOT_AT, 'endDeg': END_DEG, 'segments': SEGMENTS, 'overlap': OVERLAP, 'half': HALF, 'brightest': BRIGHTEST},
        'setting': SETTING, 'times': times, 'largestBallL': data[SETTING]['value'] * times, 'partRadiusPx': round(rad, 2),
        'ball': {'file': 'pieces/ball.png', 'fileSha256': sha(HERE / 'pieces/ball.png'), 'frame': [2 * side, 2 * side], 'middlePx': mid,
                 'iconMiddlePx': [round(bx, 1), round(by, 1)], 'fattestPaintPx': [int(fx), int(fy), round(fat, 1)], 'stubDeg': round(stub_deg, 2), 'turnedDeg': round(math.degrees(turn), 2),
                 'farthestPaintPx': round(float(dd[ball[..., 3] > 8].max()), 1)},
        'wreath': {'file': 'pieces/wreath.png', 'fileSha256': sha(HERE / 'pieces/wreath.png'), 'frame': [2 * side, 2 * side], 'middlePx': mid,
                   'nearestPaintPx': round(float(dd[wa > 8].min()), 1), 'farthestPaintPx': round(float(dd[wa > 8].max()), 1)},
        'tail': {'arcMiddlePx': [round(cx, 1), round(cy, 1)], 'ballDeg': round(ball_deg, 2), 'lineAtBallPx': round(float(line(0.0)), 1), 'lineAtEndPx': round(float(line(END_DEG)), 1),
                 'lengthPx': round(total, 1), 'rootPx': round(s0, 1), 'stepPx': round(step, 2), 'overlapPx': round(ov, 2), 'halfPx': round(half, 1),
                 'lengthInRadii': round(total / rad, 3), 'stepInRadii': round(step / rad, 4), 'segments': segs},
        'colours': {'pale': [int(round(v)) for v in pale], 'ember': [int(round(v)) for v in ember], 'flamePx': int(tail.sum())},
    }
    (HERE / 'pieces/index.json').write_text(json.dumps(out, indent=1) + '\n')
    part = {'part': 'fx-comet', 'pack': 'common', 'size': {'px': round(rad, 2), 'setting': SETTING, 'times': times, 'closer': 'field_zoom_start'}, 'anchor': 'centre', 'alpha': 'asis', 'frames': frames}
    (HERE / 'part.json').write_text(json.dumps(part, indent=2) + '\n')
    print(json.dumps(out))


if __name__ == '__main__':
    main()
