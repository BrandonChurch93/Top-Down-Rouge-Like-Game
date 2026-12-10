"""assets-src/floor-la1/ground.py: the two things of the floor that make.py does not only cut and scale.

quilt   the base tile that repeats by itself. The tool's base does not repeat: its left edge is not its
        right edge. Its last `overlap` columns are laid over its first `overlap` columns and the two are
        joined along the line where they differ least (a least-cost path from top to bottom, one column
        a row, at most one column aside a row); left of the line stand the pixels of the right strip,
        right of it the pixels of the left strip, and over FEATHER_PX pixels across the line the two are
        mixed. The same again for the rows, where the line ends in the column it began in, so that the
        first join is not cut open. Every pixel of the tile but those on the line is a pixel of the
        original, unmoved against its neighbours; the tile is `overlap` pixels smaller each way.
wear    the broad worn paths. The tool's picture of worn ground is one even field; each path is a box
        of it with an alpha written here: full along a bent middle line, falling to nothing at the
        path's sides, broken into bays and islands by noises (broad, middle, fine). The noise is
        numpy's RandomState seeded with the game's seed and the path's number: the same bytes every
        time. Floor pass 5: the wear is full only at the cores of its places (`power`), a fine noise
        takes it away in small places so that grass stands in it (`tufts`), and its colour is moved by
        one gain a channel, the same for every pixel (`gain`).
cast    the base's colour moved toward LA1's grass (floor pass 4). One curve a channel, the same for
        every pixel: the tile's own value at each of a few shares of its pixels (its 1st, 5th, 10th ...
        99th hundredth) goes to LA1's value at the same share, straight lines between and beyond. A
        curve that only rises: no pixel changes place with a neighbour, so the join stays where it is.
stone   a cut-out of paving moved toward LA1's slabs: its stone made lighter by one gain a channel, its
        grass moved to the base's grass. What is stone and what is grass is read from green minus blue
        (stone is the greyer), softly, so no line shows between the two. Floor pass 5: the stone's
        light and dark spread about its own middle colour, and each slab given a side face on its two
        lower edges: its own shape moved straight down, darker, where that is not the slab itself.
No clock; no random number that is not seeded.
"""
import math
import numpy as np, cv2

FEATHER_PX = 2.0
# The game's seed (config/showcase.json names it; the lead's word: seed 20261202).
SEED = 20261202

def _path(cost, cyclic):
    """The least-cost path through cost[h, m], one column a row, at most one column aside a row.
    cyclic: it ends within one column of where it began. Returns the column of every row and the mean cost."""
    h, m = cost.shape
    def run(start):
        if start is None: acc = cost[0].copy()
        else:
            acc = np.full(m, np.inf); acc[start] = cost[0, start]
        back = np.zeros((h, m), np.int16)
        cols = np.arange(m)
        for y in range(1, h):
            left = np.concatenate(([np.inf], acc[:-1])); right = np.concatenate((acc[1:], [np.inf]))
            stack = np.stack([left, acc, right]); k = np.argmin(stack, 0)
            back[y] = k - 1; acc = stack[k, cols] + cost[y]
        return acc, back
    best = None
    for s in (range(2, m - 2, 3) if cyclic else [None]):
        acc, back = run(s)
        if cyclic: e = min((e for e in (s - 1, s, s + 1) if 0 <= e < m), key=lambda i: acc[i])
        else: e = int(np.argmin(acc))
        if best is None or acc[e] < best[0]: best = (float(acc[e]), e, back)
    total, x, back = best
    out = np.zeros(h, np.int32)
    for y in range(h - 1, -1, -1):
        out[y] = x; x = x + int(back[y, x])
    return out, total / h

def _wrap_cols(img, m, cyclic):
    """img[h, n, 3] to [h, n - m, 3] that repeats along x, and the join's column in every row."""
    n = img.shape[1]
    L = img[:, :m].astype(np.float32); R = img[:, n - m:].astype(np.float32)
    d = ((L - R) ** 2).sum(2)
    cost = d + np.roll(d, 1, 1); cost[:, :4] = np.inf; cost[:, -4:] = np.inf
    s, _ = _path(cost, cyclic)
    xs = np.arange(m)[None, :]
    w = np.clip((xs - s[:, None]) / FEATHER_PX + 0.5, 0, 1)[..., None]   # 0: the right strip, 1: the left strip
    out = img[:, :n - m].astype(np.float32).copy()
    out[:, :m] = R * (1 - w) + L * w
    return out, s

def quilt(rgb, overlap):
    """The tile that repeats by itself (uint8, smaller by `overlap` each way) and its two joins:
    `cols[y]`, the join's column in row y of the tile, and `rows[x]`, the join's row in column x."""
    a, cols = _wrap_cols(np.asarray(rgb, dtype=np.float32), overlap, False)
    b, rows = _wrap_cols(np.transpose(a, (1, 0, 2)), overlap, True)
    out = np.clip(np.transpose(b, (1, 0, 2)) + 0.5, 0, 255).astype(np.uint8)
    return out, [int(v) for v in cols[: out.shape[0]]], [int(v) for v in rows]

def _noise(rs, h, w, sigma):
    n = cv2.GaussianBlur(rs.standard_normal((h, w)).astype(np.float32), (0, 0), sigma)
    return (n - n.mean()) / n.std()

def wear_alpha(k, w, h, bend, waves, px_per_l, look):
    """The alpha of worn path number k, w by h pixels: 0 to `most` (under 1 the grass shows through the wear).
    `power` (floor pass 5), over 1: the wear is thin over most of its shape and full only at its cores."""
    rs = np.random.RandomState(SEED + k)
    x = np.arange(w, dtype=np.float32)[None, :]; y = np.arange(h, dtype=np.float32)[:, None]
    u = (x - w / 2) / (w / 2)
    taper = np.sqrt(np.clip(1 - u * u * 1.02, 0, 1))
    middle = h / 2 + bend * h * 0.5 * np.sin(u * math.pi * waves + k)
    half = h * 0.5 * (1 - bend) * (0.8 + 0.2 * np.sin(u * math.pi * 1.7 + 2 * k)) * taper
    g = 1 - np.abs(y - middle) / np.maximum(half, 1e-3)
    for amount, size_l in look['noises']: g = g + amount * _noise(rs, h, w, size_l * px_per_l)
    t = np.clip((g + look.get('lift', 0.0)) / look['soft'], 0, 1)
    a = (t * t * (3 - 2 * t)) ** look.get('power', 1.0)
    if 'tufts' in look:
        # grass standing in the wear: a fine noise takes the wear away in small places, most at its thin sides
        tf = look['tufts']
        fine = np.zeros((h, w), np.float32)
        for amount, size_l in tf['noises']: fine = fine + amount * _noise(rs, h, w, size_l * px_per_l)
        fine = fine / math.sqrt(sum(m * m for m, _ in tf['noises']))
        thin = t * t * (3 - 2 * t) * tf.get('skirt', 0.0)   # the path's whole shape, laid thin under its tufts
        a = a * np.clip(tf['level'] + tf['depth'] * fine + tf['core'] * a, 0, 1)
        a = a + (1 - a) * thin
    rim = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) / (look['rim_l'] * px_per_l)
    return a * np.clip(rim, 0, 1) * look.get('most', 1.0)

def wear(tex, k, long_l, wide_l, bend, waves, at, px_per_l, look):
    """Worn path number k as RGBA uint8: the box of the worn ground `tex` at the shares `at` of the free
    room, with its alpha; its colour by `gain` (one gain a channel, the same for every pixel) where one is given."""
    w, h = round(long_l * px_per_l), round(wide_l * px_per_l)
    assert w <= tex.shape[1] and h <= tex.shape[0], 'a picture is never scaled up'
    x0 = round((tex.shape[1] - w) * at[0]); y0 = round((tex.shape[0] - h) * at[1])
    a = wear_alpha(k, w, h, bend, waves, px_per_l, look)
    rgb = tex[y0:y0 + h, x0:x0 + w, :3]
    if 'gain' in look: rgb = np.clip(rgb.astype(np.float32) * np.asarray(look['gain'], dtype=np.float32) + 0.5, 0, 255).astype(np.uint8)
    return np.dstack([rgb, np.round(a * 255).astype(np.uint8)])

def cast(rgb, shares, to):
    """`rgb` (uint8) with each channel sent through its curve: the channel's own value at each of `shares`
    (hundredths of its pixels) goes to `to[channel][i]`."""
    a = np.asarray(rgb, dtype=np.float32)
    out = np.empty_like(a)
    for c in range(3):
        x = np.percentile(a[..., c], shares).astype(np.float64)
        x = np.maximum.accumulate(x + np.arange(len(x)) * 1e-6)  # strictly rising
        y = np.asarray(to[c], dtype=np.float64)
        v = a[..., c].astype(np.float64)
        o = np.interp(v, x, y)
        lo, hi = v < x[0], v > x[-1]
        o[lo] = y[0] + (v[lo] - x[0]) * (y[1] - y[0]) / (x[1] - x[0])
        o[hi] = y[-1] + (v[hi] - x[-1]) * (y[-1] - y[-2]) / (x[-1] - x[-2])
        out[..., c] = o
    return np.clip(out + 0.5, 0, 255).astype(np.uint8)

def stone(rgba, look, grass_mean, px_per_l=None):
    """`rgba` (uint8, a cut-out of paving) with its stone lighter and its grass at the base's colour.
    `look`: `grey` (green minus blue at and under which a pixel is stone), `green` (at and over which it is
    grass), `gain` (the stone's gain a channel), `grass` (how far, 0 to 1, the grass moves to `grass_mean`).
    Floor pass 5, where the look names them: `contrast`, the stone's light and dark spread about its own
    middle colour by so much (LA1's slabs run from lit tops to dark sides; the take's are one flat tan);
    `face_l`, `face_gain`, `face_alpha`: each slab gets a side face on its two lower edges, as LA1's have: its
    own shape moved straight down by `face_l` (of `px_per_l`, the sheet's pixels a L), where that is not the
    slab itself, in the stone's middle colour times `face_gain`, laid `face_alpha` solid over what is there."""
    a = np.asarray(rgba, dtype=np.float32)
    rgb = a[..., :3]
    solid = a[..., 3] > 0
    gb = rgb[..., 1] - rgb[..., 2]
    g = np.clip((gb - look['grey']) / (look['green'] - look['grey']), 0.0, 1.0)[..., None]  # 0 stone, 1 grass
    lit = rgb * np.asarray(look['gain'], dtype=np.float32)
    is_stone = solid & (g[..., 0] < 0.5)
    middle = np.median(lit[is_stone], axis=0) if is_stone.any() else np.zeros(3, np.float32)
    if 'contrast' in look: lit = middle + (lit - middle) * look['contrast']
    own = rgb[solid & (g[..., 0] >= 1.0)]
    shift = (np.asarray(grass_mean, dtype=np.float32) - own.mean(0)) * look['grass'] if len(own) else 0.0
    out = lit * (1.0 - g) + (rgb + shift) * g
    alpha = a[..., 3].copy()
    if 'face_l' in look:
        d = max(1, int(round(look['face_l'] * px_per_l)))
        top = (1.0 - g[..., 0]) * alpha / 255.0                     # how much of a pixel is a slab's top
        down = cv2.dilate(top, np.ones((d + 1, 1), np.uint8), anchor=(0, d))   # the largest of the d pixels above
        face = np.clip(down - top, 0.0, 1.0) * look['face_alpha']
        out = out * (1.0 - face[..., None]) + middle * look['face_gain'] * face[..., None]
        alpha = np.maximum(alpha, down * 255.0)
        solid = alpha > 0
    res = np.dstack([np.clip(out + 0.5, 0, 255), alpha])
    res[~solid] = 0
    return res.astype(np.uint8)

LUM = np.array([0.2126, 0.7152, 0.0722])

def quiet(rgba, share, body_alpha, fine_px=0.0):
    """`rgba` (uint8, a kept piece) drawn toward the piece's own MIDDLE COLOUR by `share` (0 to 1): the hue and
    the outline stay. The middle colour is the median, channel by channel, of the px whose alpha is
    `body_alpha` or more. Alpha is not touched, so the piece keeps its size, its place and its edge to the px.
    `fine_px` 0: EACH PX goes `share` of the way (the lead's ruling of Dec 4, 2026, 4:00 PM MT: the dark joints
    rise, the bright faces fall). `fine_px` over 0 (the lead's pick of Dec 5, 2026, 12:51 AM MT on the
    twenty-fourth sheet, (c)): the piece is parted in two by a soft blur of `fine_px` px, laid over the px
    that hold any paint so that the piece's edge takes no colour from outside; THE LARGE (the blur: a stone's
    face against its neighbour's, the patch's shade) goes `share` of the way, THE FINE (the piece less its
    blur: a joint's dark line, a face's lit edge, the grain) is laid back WHOLE.
    Gives the picture and what was read: the middle colour and the spread of the body's luminance (its 5th to
    its 95th of a hundred) before and after."""
    a = np.asarray(rgba).astype(np.float64)
    body = a[..., 3] >= body_alpha
    mid = np.median(a[..., :3][body], axis=0)
    b = a.copy()
    if fine_px > 0:
        from scipy import ndimage
        w = (a[..., 3] > 0).astype(np.float64)
        den = np.maximum(ndimage.gaussian_filter(w, fine_px), 1e-6)
        low = np.stack([ndimage.gaussian_filter(a[..., c] * w, fine_px) / den for c in range(3)], axis=-1)
        b[..., :3] = mid + (low - mid) * (1.0 - share) + (a[..., :3] - low)
    else:
        b[..., :3] = a[..., :3] + (mid - a[..., :3]) * share
    q = np.clip(np.rint(b), 0, 255).astype(np.uint8)
    assert (q[..., 3] == np.asarray(rgba)[..., 3]).all(), 'the alpha moved'
    def spread(rgb):
        lo, hi = np.percentile(rgb @ LUM, [5, 95])
        return round(float(hi - lo), 1)
    return q, {'middle': [float(v) for v in mid], 'spreadBefore': spread(a[..., :3][body]), 'spreadAfter': spread(q[..., :3][body].astype(np.float64))}
