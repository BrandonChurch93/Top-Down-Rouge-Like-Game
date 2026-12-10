#!/usr/bin/env python3
"""
THE PLAGUE MIRE AND THE DROWNED FEN (game-plan/BALANCE-weapons.md l.937, Weapon 18; game-plan/GAME-PLAN-catalogue.md
l.24: "Green-purple pools that stain the ground.", the picture WE5-3; l.195, the Drowned Fen, the planning's
picture WE-EV10-3). TWO TAKES, one a form (the lead's yes of Dec 9, 2026, 9:11 AM MT: "Two takes and no third"),
RECIPE.md; this script cuts them and paints nothing.

  python3 assets-src/fx-mire/cut.py

1. THE BASE POOL (original/t1_mire_pool.png, a round pool with its own purple rim, seen from straight above, on
   flat black): the paint is every pixel whose brightest channel is over KEY; the pool is the largest patch of
   it with its holes filled (the dark murk inside the rim is the pool's, not the floor's), whole; outside it,
   for EDGE px, a pixel is as strong as its brightest channel is of KEY, so the rim's outer line is not cut
   hard; past that nothing (the take's faint haze on the black is dropped). THE RIM is MEASURED from the
   outline inward, in rings of RIM_STEP px: it ends at the first ring in which under RIM_PURPLE of the paint is
   purple; the rim is whole, and inside it the pool is INSIDE strong, the step blended over RIM_BLEND px: one
   pool stains the floor and shows it; two on one spot (l.953) lie denser than one, each with its own rim, and
   stand under the plan's cap all the same (the lead, 9:11 AM, (b)). Trimmed to its paint. MEASURED:
   the middle of the pool, its farthest paint from it: the part's radius, so that all of the pool stands inside
   the circle that hits. THE RIM STAYS (the lead, 9:11 AM, (b): "the base pool keeps its own rim, so that two
   base pools on one spot (l.953) read as two pools").
2. THE FEN'S SURFACE (original/t1_fen_surface.png, the swirl and its bubbles, no rim and no roots, fading into
   flat black): the take's own fade into the black is NOT used (a paint that darkens toward its edge would lie
   as a darker band inside a stain of two pools). MEASURED: the middle of the paint, and the radius out to
   which the surface is as bright as it is further in (the ring of RING px whose mean brightness is the last
   at or over FLAT of the mean of the rings between INNER_FROM and INNER_TO of the paint's radius): the part's
   radius. THE SOFT EDGE IS MADE BY CODE (the lead, 9:11 AM, (2): "no drawn line; the Fen's soft-edged pools
   in the one capped ground layer run together as one stain"): whole in the middle, nothing at the part's
   radius and beyond, falling over the outer SOFT of the radius; inside that fall the dark murk goes first
   and the bright streaks last (a pixel's own brightness, blurred over BLUR px, moves it by WOBBLE), so the
   edge is a stain soaking away and no ring.
3. THE COLOURS of the look's coded parts (the bubbles; the pool of code where the pack holds no picture) are
   MEASURED, not typed, on each take and, for the record, on the two approved icons (the bytes of
   assets-src/items/recipe.json; the base icon inside the recipe's box of its sheet):
     - the paint: the pixels whose brightest channel is over LIT;
     - by hue (HSV, a share of the circle) and with a saturation over SAT: the yellow-green of the rot
       [GREEN_FROM, GREEN_TO), the purple of the murk [PURPLE_FROM, PURPLE_TO);
     - pale: the middle colour (the median, a channel at a time) of the brightest fifth of the yellow-green;
       murk: the middle colour of the purple; deep: the middle colour of the darkest three tenths of the purple.
4. pieces/index.json and part.json are written: ONE part, two frames (pool, fen). THE PART'S RADIUS stands for
   THE LARGEST POOL THE RULES CAN LAY, read by name from src/data/settings.json and typed nowhere: the Fen's
   radius and its growth (w_mire_radius_L_evolved + w_mire_spread_L_evolved, BALANCE-weapons.md l.966) by the
   cap of Area (area_mult_cap), written as `size.times` of the part's setting, so that no pool is ever drawn
   larger than its file. The base pool is brought down to the Fen's pixels, so one radius holds for both.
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
ITEMS = ROOT / 'assets-src/items'
POOL_TAKE = 'original/t1_mire_pool.png'
FEN_TAKE = 'original/t1_fen_surface.png'
SETTING = 'w_mire_radius_L_evolved'   # the length the part's size is said in: the Fen's radius as it opens
SPREAD = 'w_mire_spread_L_evolved'    # what the Fen grows by over its life
AREA_CAP = 'area_mult_cap'            # the most Area multiplies a radius by
KEY = 40              # PICK: on the takes' flat black a pixel is paint where its brightest channel is over this
EDGE = 2              # PICK: px outside the base pool over which its outer line falls to nothing
RING = 10             # PICK: px a ring of the Fen's brightness is wide
INNER_FROM, INNER_TO = 0.55, 0.8   # PICK: the rings that say how bright the Fen's surface is, shares of its paint's radius
FLAT = 0.9            # PICK: the surface is "as bright as further in" while a ring's mean is this share of that
SOFT = 0.16           # PICK: the Fen's soft edge is the outer share of the part's radius
WOBBLE = 0.5          # PICK: how far a pixel's own brightness moves it in that fall (0: an even ring)
BLUR = 3              # PICK: px over which that brightness is blurred
INSIDE = 0.9          # PICK: inside its rim the base pool is this strong, so two pools on one spot lie denser than one (under the plan's cap still)
# REV 1, after the first stills of the game (Dec 9, 2026, 9:50 AM MT): at 0.75 and in the take's own olive the inside
# was not seen on the grass nor on the paving (the pool read as a purple hoop), so the inside's DARK cells are sunk
# toward the take's own deep purple and the veins left as they are.
SINK = 0.6            # PICK: the darkest cells inside the rim go this far toward the take's deep purple
SINK_FROM, SINK_TO = 0.9, 0.5   # PICK: quantiles of the inside's brightness: at or over the first a pixel keeps its colour (the veins), at or under the second it sinks whole
RIM_STEP = 2          # px a ring of the base pool's rim is read in
RIM_PURPLE = 0.5      # PICK: the rim ends at the first ring from the outline in which under this share of the paint is purple
RIM_BLEND = 6         # PICK: px over which the rim's strength falls to the inside's
PAD = 2               # px of nothing kept about a piece
LIT = 40              # PICK: a pixel is paint where its brightest channel is over this (the icons stand on flat black)
SAT = 0.35            # PICK: and it has a colour where its saturation is over this
GREEN_FROM, GREEN_TO = 0.14, 0.30     # PICK: the hues of the rot's yellow-green, shares of the circle
PURPLE_FROM, PURPLE_TO = 0.70, 0.86   # PICK: the hues of the murk's purple
BRIGHTEST = 0.8       # PICK: pale is read on the paint at or over this quantile of the yellow-green's brightness
DARKEST = 0.3         # PICK: deep is read on the paint at or under this quantile of the purple's brightness


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def hsv(rgb):
    """Hue, saturation and value (each 0 to 1) of an array of RGB rows (0 to 255)."""
    c = rgb.astype(np.float64) / 255
    mx, mn = c.max(1), c.min(1)
    d = mx - mn
    h = np.zeros(len(c))
    r, g, b = c[:, 0], c[:, 1], c[:, 2]
    ok = d > 0
    rm = ok & (mx == r)
    gm = ok & (mx == g) & ~rm
    bm = ok & ~rm & ~gm
    h[rm] = ((g[rm] - b[rm]) / d[rm]) % 6
    h[gm] = (b[gm] - r[gm]) / d[gm] + 2
    h[bm] = (r[bm] - g[bm]) / d[bm] + 4
    s = np.where(mx > 0, d / np.where(mx > 0, mx, 1), 0)
    return h / 6, s, mx


def hexof(c):
    return '0x%02x%02x%02x' % tuple(int(v) for v in c)


def read(px):
    """pale, murk, deep of RGB rows (the head, 3)."""
    px = px[px.max(1) > LIT]
    h, s, v = hsv(px)
    green = (h >= GREEN_FROM) & (h < GREEN_TO) & (s > SAT)
    purple = (h >= PURPLE_FROM) & (h < PURPLE_TO) & (s > SAT)
    if not green.any() or not purple.any():
        raise SystemExit('cut.py: no yellow-green or no purple')
    gv, pv = v[green], v[purple]
    pale = np.median(px[green][gv >= np.quantile(gv, BRIGHTEST)], axis=0)
    murk = np.median(px[purple], axis=0)
    deep = np.median(px[purple][pv <= np.quantile(pv, DARKEST)], axis=0)
    return {'paintPx': int(len(px)), 'yellowGreenPx': int(green.sum()), 'purplePx': int(purple.sum()), 'pale': hexof(pale), 'murk': hexof(murk), 'deep': hexof(deep)}


def icon(item):
    src = ITEMS / item['original']
    if sha(src) != item['sha256']:
        raise SystemExit(f'cut.py: {src} is not the bytes of the recipe')
    im = Image.open(src).convert('RGB')
    if item['box']:
        x, y, w, h = item['box']
        im = im.crop((x, y, x + w, y + h))
    return {'item': item['id'], 'tile': item['tile'], 'of': f'assets-src/items/{item["original"]}', 'sha256': item['sha256'], 'box': item['box'], **read(np.asarray(im).reshape(-1, 3))}


def paint_of(rgb):
    """The largest patch of paint on the flat black with its holes filled, and the brightest channel of every pixel."""
    mx = rgb.max(2)
    lab, n = ndimage.label(mx > KEY)
    if n == 0:
        raise SystemExit('cut.py: no paint')
    sizes = ndimage.sum(mx > KEY, lab, range(1, n + 1))
    return ndimage.binary_fill_holes(lab == 1 + int(np.argmax(sizes))), mx


def cut_pool():
    src = HERE / POOL_TAKE
    rgb = np.asarray(Image.open(src).convert('RGB'))
    solid, mx = paint_of(rgb)
    near = ndimage.distance_transform_edt(~solid)
    deep_in = ndimage.distance_transform_edt(solid)
    h, sat, _ = hsv(rgb.reshape(-1, 3))
    purple = ((h >= PURPLE_FROM) & (h < PURPLE_TO) & (sat > SAT)).reshape(mx.shape)
    lit = mx > LIT
    rim = 0
    while True:
        ring = (deep_in > rim) & (deep_in <= rim + RIM_STEP) & lit
        if not ring.any() or purple[ring].mean() < RIM_PURPLE:
            break
        rim += RIM_STEP
    if rim == 0:
        raise SystemExit('cut.py: the base pool has no purple rim')
    inside = INSIDE + (1 - INSIDE) * np.clip((rim + RIM_BLEND - deep_in) / RIM_BLEND, 0, 1)
    a = np.where(solid, inside * 255, np.where(near <= EDGE, np.clip(mx.astype(np.float64) / KEY, 0, 1) * 255, 0)).round().astype(np.uint8)
    # the inside's dark cells sunk toward the take's deep purple (read on the take, as index.json names it), the veins kept
    within = solid & (deep_in > rim)
    hi, lo = np.quantile(mx[within], SINK_FROM), np.quantile(mx[within], SINK_TO)
    take = rgb
    px = rgb.reshape(-1, 3)
    hh, ss, vv = hsv(px)
    pur = (hh >= PURPLE_FROM) & (hh < PURPLE_TO) & (ss > SAT)
    deep = np.median(px[pur][vv[pur] <= np.quantile(vv[pur], DARKEST)], axis=0)
    k = SINK * np.clip((hi - mx.astype(np.float64)) / max(hi - lo, 1), 0, 1) * np.clip((deep_in - rim) / RIM_BLEND, 0, 1) * within
    rgb = (rgb * (1 - k[:, :, None]) + deep[None, None, :] * k[:, :, None]).round().astype(np.uint8)
    ys, xs = np.nonzero(a)
    x0, x1, y0, y1 = max(0, xs.min() - PAD), min(a.shape[1], xs.max() + 1 + PAD), max(0, ys.min() - PAD), min(a.shape[0], ys.max() + 1 + PAD)
    out = np.dstack([rgb, a])[y0:y1, x0:x1].copy()
    out[out[:, :, 3] == 0] = 0
    Image.fromarray(out, 'RGBA').save(HERE / 'pieces/pool.png', optimize=True)
    sy, sx = np.nonzero(solid[y0:y1, x0:x1])
    cx, cy = float(sx.mean()), float(sy.mean())
    far = float(np.hypot(sx - cx, sy - cy).max())
    edge = lambda side: int((mx[side] > KEY).sum())
    return {
        'take': POOL_TAKE, 'sha256': sha(src), 'takePx': [rgb.shape[1], rgb.shape[0]], 'file': 'pieces/pool.png', 'fileSha256': sha(HERE / 'pieces/pool.png'),
        'frame': [out.shape[1], out.shape[0]], 'paintBox': [int(x0), int(y0), int(x1), int(y1)], 'solidAreaPx': int(solid.sum()),
        'paintOnTheTakesEdgePx': edge(np.s_[0, :]) + edge(np.s_[-1, :]) + edge(np.s_[:, 0]) + edge(np.s_[:, -1]),
        'middlePx': [round(cx, 1), round(cy, 1)], 'farthestPaintPx': round(far, 1), 'rimPx': rim, 'rimOfRadius': round(rim / far, 4), 'inside': INSIDE, 'sink': SINK, 'sinkBetween': [int(lo), int(hi)], 'roundness': round(float((solid.sum() / math.pi) ** 0.5) / far, 4),
        **read(take.reshape(-1, 3)),
    }, far


def cut_fen():
    src = HERE / FEN_TAKE
    rgb = np.asarray(Image.open(src).convert('RGB'))
    solid, mx = paint_of(rgb)
    ys, xs = np.nonzero(solid)
    cx, cy = float(xs.mean()), float(ys.mean())
    whole = float((solid.sum() / math.pi) ** 0.5)
    yy, xx = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]]
    rr = np.hypot(xx - cx, yy - cy)
    ring = lambda k: float(mx[(rr >= k * RING) & (rr < (k + 1) * RING)].mean())
    inner = [ring(k) for k in range(int(INNER_FROM * whole / RING), int(INNER_TO * whole / RING))]
    ref = sum(inner) / len(inner)
    k = int(INNER_TO * whole / RING)
    while ring(k) >= FLAT * ref:
        k += 1
    radius = float(k * RING)
    v = np.clip(ndimage.gaussian_filter(mx.astype(np.float64), BLUR) / (2 * ref), 0, 1)
    t = np.clip((1 - rr / radius) / SOFT, 0, None) * (1 + WOBBLE * (2 * v - 1))
    t = np.clip(t, 0, 1)
    a = np.round(t * t * (3 - 2 * t) * 255).astype(np.uint8)
    half = int(math.ceil(radius)) + PAD
    x0, y0 = int(round(cx)) - half, int(round(cy)) - half
    if x0 < 0 or y0 < 0 or x0 + 2 * half > rgb.shape[1] or y0 + 2 * half > rgb.shape[0]:
        raise SystemExit('cut.py: the Fen does not stand whole in its take')
    out = np.dstack([rgb, a])[y0:y0 + 2 * half, x0:x0 + 2 * half].copy()
    out[out[:, :, 3] == 0] = 0
    Image.fromarray(out, 'RGBA').save(HERE / 'pieces/fen.png', optimize=True)
    al, r = out[:, :, 3], rr[y0:y0 + 2 * half, x0:x0 + 2 * half]
    return {
        'take': FEN_TAKE, 'sha256': sha(src), 'takePx': [rgb.shape[1], rgb.shape[0]], 'file': 'pieces/fen.png', 'fileSha256': sha(HERE / 'pieces/fen.png'),
        'frame': [out.shape[1], out.shape[0]], 'middlePx': [round(cx - x0, 1), round(cy - y0, 1)], 'paintRadiusPx': round(whole, 1),
        'innerBrightness': round(ref, 1), 'flatOutToPx': radius, 'soft': SOFT, 'wobble': WOBBLE,
        'farthestPaintPx': round(float(r[al > 0].max()), 1), 'wholeOutToPx': round(float(r[al < 255].min()), 1), 'nearestNothingPx': round(float(r[al == 0].min()), 1),
        **read(rgb[y0:y0 + 2 * half, x0:x0 + 2 * half][al > 0]),
    }, radius


def main():
    recipe = json.loads((ITEMS / 'recipe.json').read_text())
    items = recipe if isinstance(recipe, list) else recipe['items']
    by = {i.get('id'): i for i in items}
    (HERE / 'pieces').mkdir(exist_ok=True)
    pool, pool_r = cut_pool()
    fen, fen_r = cut_fen()
    # ONE scale for the two frames: the part's radius is the Fen's; the base pool is brought to it (never up).
    scale = fen_r / pool_r
    if scale > 1:
        raise SystemExit('cut.py: the base pool would be scaled up to the Fen')
    im = Image.open(HERE / 'pieces/pool.png')
    size = (round(im.width * scale), round(im.height * scale))
    im.resize(size, Image.LANCZOS).save(HERE / 'pieces/pool.png', optimize=True)
    pool.update({'broughtTo': round(scale, 6), 'file': 'pieces/pool.png', 'fileSha256': sha(HERE / 'pieces/pool.png'), 'frame': list(size),
                 'middlePx': [round(pool['middlePx'][0] * scale, 1), round(pool['middlePx'][1] * scale, 1)], 'farthestPaintPx': round(pool['farthestPaintPx'] * scale, 1), 'rimPx': round(pool['rimPx'] * scale, 1)})
    data = json.loads((ROOT / 'src/data/settings.json').read_text())
    times = (data[SETTING]['value'] + data[SPREAD]['value']) * data[AREA_CAP]['value'] / data[SETTING]['value']
    out = {
        'made': 'fx-mire/cut.py; two takes (RECIPE.md)',
        'read': {'key': KEY, 'edge': EDGE, 'lit': LIT, 'saturation': SAT, 'yellowGreen': [GREEN_FROM, GREEN_TO], 'purple': [PURPLE_FROM, PURPLE_TO], 'brightest': BRIGHTEST, 'darkest': DARKEST},
        'setting': SETTING, 'times': times, 'largestPoolL': data[SETTING]['value'] * times, 'partRadiusPx': fen_r,
        'pool': pool, 'fen': fen,
        'icons': {'pool': icon(by['plague_mire']), 'fen': icon(by['evolved_drowned_fen'])},
    }
    (HERE / 'pieces/index.json').write_text(json.dumps(out, indent=1) + '\n')
    part = {
        'part': 'fx-mire', 'pack': 'common', 'size': {'px': fen_r, 'setting': SETTING, 'times': times, 'closer': 'field_zoom_start'}, 'anchor': 'centre', 'alpha': 'asis',
        'frames': [
            {'name': 'pool', 'anchor': pool['middlePx'], 'file': 'pieces/pool.png', 'from': POOL_TAKE},
            {'name': 'fen', 'anchor': fen['middlePx'], 'file': 'pieces/fen.png', 'from': FEN_TAKE},
        ],
    }
    (HERE / 'part.json').write_text(json.dumps(part, indent=2) + '\n')
    print(json.dumps(out))


if __name__ == '__main__':
    main()
