"""assets-src/floor-la2/ground2.py: land 2's ground for a WORKING SHEET (the lead's mail of Dec 6, 2026, 1:25 AM MT).
Nothing here is packed and nothing of it is read by src/: it is the sum a later make.py of this part would keep.

bed      the tile that repeats by itself, from TWO takes: each take's colour sent to the two takes' common
         colour (land 1's `cast`: one rising curve a channel, the same for every pixel), the first laid over the
         second with land 1's join between them (a least-cost line through the overlap, `join_rows`), the pair
         made to repeat by land 1's `quilt`, and the whole made lighter by ONE gain, the same for every pixel
         and every channel, so that its median luminance is that of the approved picture's open ground.
pieces   the cut-outs of a transparent take: its joined things, by the alpha cleaned as the packer cleans it,
         read row by row from the left; scaled DOWN only.
beds     the moss beds: boxes of the moss take with an alpha written by land 1's `wear_alpha` (seeded noise).
lay      everything of the ground but the bed, placed BY A HASH of the cell it lies in (the game's seed and the
         cell's two whole numbers; no clock, no random number that is not seeded): slanting roads of sunk slabs,
         moss beds, single leaves and small growth.
"""
import math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'floor-la1'))
import ground as g1  # noqa: E402

SEED = g1.SEED
# The packer's cleaning of an alpha (pipeline/art: at and under the first nothing, at and over the second solid).
ALPHA_NONE, ALPHA_SOLID = 12, 236
# PICKS OF THIS SHEET (a look, no rule of the game; they would stand in src/world/floors/look.ts once land 2 is built).
SHARES = [1, 5, 10, 25, 50, 75, 90, 95, 99]
# The part of the approved picture LA2 that is its open ground, as shares of its width and height (left, top, right, bottom).
OPEN_GROUND = (0.20, 0.25, 0.75, 0.80)
# How far the bed's median colour is moved from the takes' own blue slate to the approved open ground's median colour (0: not, 1: wholly).
TINT_SHARE = 0.5
# The paving's take is laid at this share of its px (a slab then about as large as land 1's); the small growth's take at this.
PAVING_SCALE = 0.6
BITS_SCALE = {'violet_big': 0.42, 'violet_small': 0.42, 'white_small': 0.42, 'white_wide': 0.42, 'fern': 0.42, 'root_long': 0.9, 'root_short': 0.9, 'leaves_six': 0.42, 'leaves_three': 0.42, 'mushrooms': 0.42}
BITS_ORDER = [['violet_big', 'violet_small', 'white_small', 'white_wide', 'fern'], ['root_long', 'root_short', 'leaves_six', 'leaves_three', 'mushrooms']]
# The moss beds: length and width in L, the bend of the middle line, its half waves, where in the moss take the box is cut.
BEDS = [(6.4, 3.2, 0.30, 1.0, (0.0, 0.0)), (5.0, 2.6, 0.25, 0.6, (1.0, 0.3)), (4.2, 3.0, 0.35, 0.5, (0.0, 1.0)),
        (3.4, 2.2, 0.15, 0.5, (1.0, 1.0)), (2.6, 1.8, 0.10, 0.5, (0.5, 0.6)), (7.4, 2.4, 0.40, 1.4, (0.3, 0.45))]
BED_LOOK = {'noises': [(0.55, 1.1), (0.35, 0.42), (0.2, 0.14)], 'soft': 0.75, 'rim_l': 0.35, 'lift': 0.05, 'power': 1.25, 'most': 0.92}
# The lay: the roads of slabs run down to the left by SLANT (a road's line: y = n * ROAD_GAP - SLANT * x, in L).
SLANT = 0.5
ROAD_GAP = 4.6
ROAD_SHARE = 0.8         # of the lines, those that hold a road
ROAD_STEP = 6.4           # a station of a road every so many L along x
ROAD_KINDS = (('gap', 0.26), ('long', 0.42), ('short', 0.16), ('group', 0.08), ('apart', 0.08))
BED_CELL, BED_SHARE = 4.6, 0.6
LEAF_CELL, LEAF_SHARE = 3.1, 0.2
GROWTH_CELL, GROWTH_SHARE = 5.4, 0.42
GROWTH_KINDS = ('white_small', 'white_wide', 'white_small', 'violet_small', 'fern', 'mushrooms', 'violet_big', 'root_short', 'root_long')


def join_rows(a, b, m):
    """`a` over `b` (float32 [h, w, 3], equal widths): the last `m` rows of `a` laid over the first `m` rows of `b`
    and the two joined along the line where they differ least (land 1's path, one row a column, at most one row
    aside a column), mixed over land 1's FEATHER_PX across it. Every px off the line is a px of a take, unmoved."""
    A = np.transpose(a, (1, 0, 2)); B = np.transpose(b, (1, 0, 2))       # rows become columns: [w, h, 3]
    n = A.shape[1]
    L = A[:, n - m:]; R = B[:, :m]
    d = ((L - R) ** 2).sum(2)
    cost = d + np.roll(d, 1, 1); cost[:, :4] = np.inf; cost[:, -4:] = np.inf
    s, _ = g1._path(cost, False)
    xs = np.arange(m)[None, :]
    w = np.clip((xs - s[:, None]) / g1.FEATHER_PX + 0.5, 0, 1)[..., None]   # 0: a's strip, 1: b's strip
    out = np.concatenate([A[:, :n - m], L * (1 - w) + R * w, B[:, m:]], 1)
    return np.transpose(out, (1, 0, 2)), [int(v) + n - m for v in s]


def median_luminance(rgb):
    c = np.asarray(rgb, dtype=np.float64).reshape(-1, 3) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return float(np.median(lin @ np.array([0.2126, 0.7152, 0.0722])))


def gain_to(rgb, target):
    """The one gain (every px, every channel) at which `rgb`'s median luminance is `target`, by halving; and the picture so."""
    lo, hi = 0.5, 3.0
    for _ in range(40):
        mid = (lo + hi) / 2
        if median_luminance(np.clip(rgb.astype(np.float32) * mid, 0, 255)) < target: lo = mid
        else: hi = mid
    k = (lo + hi) / 2
    return np.clip(rgb.astype(np.float32) * k + 0.5, 0, 255).astype(np.uint8), k


def tint(rgb, to_rgb, share):
    """One gain a channel, the same for every px: the picture's median colour moved `share` of the way to `to_rgb`'s balance."""
    med = np.median(np.asarray(rgb).reshape(-1, 3), 0).astype(np.float64)
    want = np.asarray(to_rgb, dtype=np.float64)
    want = want * (med.mean() / want.mean())            # the balance alone; the lightness is the gain's
    k = (1 - share) + share * want / med
    return np.clip(rgb.astype(np.float32) * k.astype(np.float32) + 0.5, 0, 255).astype(np.uint8), [round(float(v), 4) for v in k]


def bed(takes, overlap, target, to_rgb):
    """The tile (uint8, square) of two takes of equal size, wider than high; what was done, in numbers.
    `target`: the median luminance asked; `to_rgb`: the median colour whose balance the bed is moved toward."""
    h, w = takes[0].shape[:2]
    side = w - overlap                      # the tile's side: the width less the join of its two ends
    rows = (side + 2 * overlap) // 2        # of each take, so many rows: two of them less two joins are the side
    assert rows <= h, 'the takes are too low for a square tile'
    top = (h - rows) // 2
    cut = [t[top:top + rows] for t in takes]
    to = [[float(np.mean([np.percentile(t[..., c], q) for t in cut])) for q in SHARES] for c in range(3)]
    same = [g1.cast(t, SHARES, to) for t in cut]
    pair, line = join_rows(same[0].astype(np.float32), same[1].astype(np.float32), overlap)
    tile, cols, rws = g1.quilt(pair, overlap)
    assert tile.shape[0] == tile.shape[1] == side, tile.shape
    tinted, kt = tint(tile, to_rgb, TINT_SHARE)
    lit, k = gain_to(tinted, target)
    return lit, {'tint_share': TINT_SHARE, 'tint_gains_rgb': kt, 'median_colour_of_the_joined_takes': [float(v) for v in np.median(tile.reshape(-1, 3), 0)], 'median_colour_of_the_bed': [float(v) for v in np.median(lit.reshape(-1, 3), 0)],
                 'take_rows_used': [top, top + rows], 'cast_shares': SHARES, 'cast_to': [[round(v, 1) for v in ch] for ch in to], 'overlap_px': overlap,
                 'the_join_of_the_two_takes_row_first_last': [line[0], line[-1]], 'tile_px': int(side), 'gain': round(k, 4),
                 'median_luminance_before_the_gain': round(median_luminance(tile), 4), 'median_luminance_after': round(median_luminance(lit), 4)}, tile


def clean(rgba):
    a = np.asarray(rgba).copy()
    al = a[..., 3].astype(np.float32)
    al = np.clip((al - ALPHA_NONE) / (ALPHA_SOLID - ALPHA_NONE), 0, 1)
    a[..., 3] = np.round(al * 255).astype(np.uint8)
    return a


def pieces(rgba, reach):
    """The joined things of a cut-out sheet (px nearer than twice `reach` are one thing), each as (box, RGBA uint8),
    in rows from the top, each row from the left."""
    a = clean(rgba)
    solid = a[..., 3] > 0
    near = ndimage.binary_dilation(solid, structure=ndimage.generate_binary_structure(2, 2), iterations=reach)
    lab, n = ndimage.label(near)
    out = []
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        mine = (lab[sl] == i) & solid[sl]
        if mine.sum() < 60: continue
        ys, xs = np.nonzero(mine)
        y0, x0 = sl[0].start + ys.min(), sl[1].start + xs.min(); y1, x1 = sl[0].start + ys.max() + 1, sl[1].start + xs.max() + 1
        p = a[y0:y1, x0:x1].copy()
        p[..., 3] = np.where(lab[y0:y1, x0:x1] == i, p[..., 3], 0)
        out.append(((int(x0), int(y0), int(x1), int(y1)), p))
    return out


def scaled(p, k):
    """A cut-out at `k` of its px (never up), through premultiplied alpha so that no dark rim comes of it."""
    assert k <= 1, 'a picture is never scaled up'
    if k == 1: return Image.fromarray(p)
    im = Image.fromarray(p).convert('RGBa')
    im = im.resize((max(1, round(p.shape[1] * k)), max(1, round(p.shape[0] * k))), Image.LANCZOS)
    return im.convert('RGBA')


def moss_beds(tex, px_per_l):
    return [Image.fromarray(g1.wear(tex, 40 + k, long_l, wide_l, bend, waves, at, px_per_l, BED_LOOK)) for k, (long_l, wide_l, bend, waves, at) in enumerate(BEDS)]


def hash01(ix, iy, salt):
    """A share of 0 to 1 of two whole numbers and a salt: whole-number sums alone, the game's seed in it."""
    v = (ix * 374761393 + iy * 668265263 + salt * 2246822519 + SEED * 3266489917) & 0xFFFFFFFF
    v = ((v ^ (v >> 13)) * 1274126177) & 0xFFFFFFFF
    v = (v ^ (v >> 16)) & 0xFFFFFFFF
    return v / 4294967296.0


def lay(box, px_per_l, kit, layers=('beds', 'roads', 'leaves', 'growth')):
    """What lies in `box` (x0, y0, x1, y1 in L) as a list of (picture, left, top in px of the box at `px_per_l`),
    in the order laid: the moss beds, the roads of slabs over them, the leaves, the small growth. `kit`: the
    pictures by kind. Whatever the box, a thing lies at the same place of the world: its cell alone places it."""
    x0, y0, x1, y1 = box
    out = []
    reach = 9.0   # a margin in L about the box: no thing is longer
    def put(pic, cx, cy):
        out.append((pic, round((cx - x0) * px_per_l - pic.width / 2), round((cy - y0) * px_per_l - pic.height / 2)))
    if 'beds' in layers:
        for iy in range(math.floor((y0 - reach) / BED_CELL), math.ceil((y1 + reach) / BED_CELL)):
            for ix in range(math.floor((x0 - reach) / BED_CELL), math.ceil((x1 + reach) / BED_CELL)):
                if hash01(ix, iy, 1) >= BED_SHARE: continue
                k = int(hash01(ix, iy, 2) * len(kit['beds']))
                put(kit['beds'][k], (ix + hash01(ix, iy, 3)) * BED_CELL, (iy + hash01(ix, iy, 4)) * BED_CELL)
    if 'roads' in layers:
        n0 = math.floor((y0 - reach + SLANT * (x0 - reach)) / ROAD_GAP); n1 = math.ceil((y1 + reach + SLANT * (x1 + reach)) / ROAD_GAP)
        for n in range(n0, n1 + 1):
            if hash01(n, 0, 10) >= ROAD_SHARE: continue
            shift = hash01(n, 0, 11) * ROAD_STEP
            for s in range(math.floor((x0 - reach - shift) / ROAD_STEP), math.ceil((x1 + reach - shift) / ROAD_STEP) + 1):
                u = hash01(n, s, 12); kind = None
                for name, share in ROAD_KINDS:
                    if u < share: kind = name; break
                    u -= share
                if kind in (None, 'gap'): continue
                pick = kit['paving'][kind]
                pic = pick[int(hash01(n, s, 13) * len(pick))]
                cx = shift + s * ROAD_STEP + (hash01(n, s, 14) - 0.5) * 1.2
                cy = n * ROAD_GAP - SLANT * cx + (hash01(n, s, 15) - 0.5) * 0.9
                put(pic, cx, cy)
    if 'leaves' in layers:
        for iy in range(math.floor((y0 - reach) / LEAF_CELL), math.ceil((y1 + reach) / LEAF_CELL)):
            for ix in range(math.floor((x0 - reach) / LEAF_CELL), math.ceil((x1 + reach) / LEAF_CELL)):
                if hash01(ix, iy, 20) >= LEAF_SHARE: continue
                k = int(hash01(ix, iy, 21) * len(kit['leaves']))
                put(kit['leaves'][k], (ix + hash01(ix, iy, 22)) * LEAF_CELL, (iy + hash01(ix, iy, 23)) * LEAF_CELL)
    if 'growth' in layers:
        for iy in range(math.floor((y0 - reach) / GROWTH_CELL), math.ceil((y1 + reach) / GROWTH_CELL)):
            for ix in range(math.floor((x0 - reach) / GROWTH_CELL), math.ceil((x1 + reach) / GROWTH_CELL)):
                if hash01(ix, iy, 30) >= GROWTH_SHARE: continue
                name = GROWTH_KINDS[int(hash01(ix, iy, 31) * len(GROWTH_KINDS))]
                put(kit['growth'][name], (ix + hash01(ix, iy, 32)) * GROWTH_CELL, (iy + hash01(ix, iy, 33)) * GROWTH_CELL)
    return out


def kit_of(paving_rgba, bits_rgba, moss_rgb, px_per_l):
    """The pictures the lay places, by kind, and what each is in numbers."""
    pv = sorted(pieces(paving_rgba, 9), key=lambda bp: -bp[1].shape[0] * bp[1].shape[1])
    assert len(pv) == 9, ('the paving take is read as other than nine things', len(pv))
    paving = {'long': [scaled(p, PAVING_SCALE) for _, p in pv[:2]], 'short': [scaled(pv[2][1], PAVING_SCALE)], 'group': [scaled(pv[3][1], PAVING_SCALE)],
              'apart': [scaled(p, PAVING_SCALE) for _, p in pv[4:]]}
    bt = pieces(bits_rgba, 16)
    assert len(bt) == 10, ('the small growth take is read as other than ten things', len(bt))
    middle = np.median([(b[1] + b[3]) / 2 for b, _ in bt])
    rows = [sorted([bp for bp in bt if (bp[0][1] + bp[0][3]) / 2 < middle], key=lambda bp: bp[0][0]), sorted([bp for bp in bt if (bp[0][1] + bp[0][3]) / 2 >= middle], key=lambda bp: bp[0][0])]
    assert [len(r) for r in rows] == [5, 5], [len(r) for r in rows]
    growth = {name: scaled(p, BITS_SCALE[name]) for names, row in zip(BITS_ORDER, rows) for name, (_, p) in zip(names, row)}
    # each leaf of the two scatters is a thing of its own too: a single leaf is the accent
    leaves = []
    for name in ('leaves_six', 'leaves_three'):
        whole = np.asarray(growth[name])
        for _, p in pieces(whole, 1): leaves.append(Image.fromarray(p))
    leaves.append(growth['leaves_three'])
    kit = {'beds': moss_beds(moss_rgb, px_per_l), 'paving': paving, 'growth': {k: v for k, v in growth.items() if not k.startswith('leaves')}, 'leaves': leaves}
    sizes = {'paving_px': {k: [list(p.size) for p in v] for k, v in paving.items()}, 'growth_px': {k: list(v.size) for k, v in growth.items()}, 'leaves_px': [list(p.size) for p in leaves], 'beds_px': [list(p.size) for p in kit['beds']]}
    return kit, sizes


def compose(tile, box, px_per_l, kit, layers=('beds', 'roads', 'leaves', 'growth')):
    """The ground in `box` (L) at the tile's own px: the bed tiled from the world's origin and the lay over it. RGB picture."""
    x0, y0, x1, y1 = box
    t = tile.shape[0]
    w, h = round((x1 - x0) * px_per_l), round((y1 - y0) * px_per_l)
    ox, oy = round(x0 * px_per_l), round(y0 * px_per_l)
    ys = (np.arange(h) + oy) % t; xs = (np.arange(w) + ox) % t
    pad = round(9.0 * px_per_l)
    canvas = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    canvas.paste(Image.fromarray(tile[ys][:, xs]), (pad, pad))
    for pic, left, top in lay((ox / px_per_l, oy / px_per_l, ox / px_per_l + w / px_per_l, oy / px_per_l + h / px_per_l), px_per_l, kit, layers):
        if left + pic.width <= -pad or top + pic.height <= -pad or left >= w + pad or top >= h + pad: continue
        canvas.alpha_composite(pic, (max(0, left + pad), max(0, top + pad)), (max(0, -(left + pad)), max(0, -(top + pad))))
    return canvas.crop((pad, pad, pad + w, pad + h)).convert('RGB')
