#!/usr/bin/env python3
"""Makes the Greatsword's cut pieces from the sheet the picture tool returned (original/, bytes untouched).

Run from the repository's root or from this folder: python3 assets-src/fx-greatsword/cut.py

The painted crescent is a free curve (wider than a third of a circle, and no true circle). The shape that
hurts is a sector of src/data (its radius and its arc), and the picture is sized to it, never the other way
(kit/03-METHOD.md l.109). So this script bends the painting onto the sector, and paints nothing:
  1. the sheet came with the black already taken to clear by the tool (RGBA): a pixel's light is its colour
     times its alpha; the piece's alpha is that light's brightest channel and its colour the light divided by
     it, so that colour times alpha is the painted light again (the pieces are laid added);
  2. in each half of the sheet the crescent's outer rim is traced as a curve (the outermost paint on every
     ray from a point in its hollow, smoothed), and measured along its length;
  3. for every arc the data names (the values of w_greatsword_arc_deg and w_greatsword_arc_deg_evolved,
     read here, never typed) a piece is resampled: a place along the piece's arc is the same share along
     the painted rim, a depth inside the piece's rim is the same depth inside the painted rim, at the
     painting's own scale (the band is as wide beside its radius as painted); so the piece is a true arc of that many degrees whose
     rim lies RIM_PX from the canvas's middle, with the painted strokes along it. The leading end (the
     flare) is at the clockwise end, as painted;
  4. writes pieces/<name>.png, pieces/index.json and part.json's frames are checked against them.
"""
import hashlib, json, math, os
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SHEET = 't1_swing.png'
SIDE = 1024          # the canvas of a piece; its middle is the sector's centre
RIM_PX = 300         # the rim's distance from the middle on the canvas: about the painting's own (no scaling up)
OUT_PX = 16          # how far past the rim the canvas keeps the glow's fall-off, in pixels of the painting
RIM_LIGHT = 60       # a pixel this bright is the crescent's paint when the rim is looked for
EDGE_LIGHT = 24      # ... and when its two ends are looked for
BAND_PX = 190        # how deep inside the rim the canvas reads the painting: the band and its haze, never the far side
END_SOFT_DEG = 6     # the two ends of a piece fade to nothing over this many degrees, so no end is cut square
ACROSS = 1.0         # pixels of the painting a pixel of the piece, across the band: the painting's own width, never scaled up (FX4-1's slash is a broad body; at 1.45 the band was a fifth of the reach and read as a line)
TAIL_FADE = 0.45     # the share of an early key's arc over which its cut tail fades in
SWEEP = (0.4, 0.7, 1.0)   # the keys of one cut: the share of the arc the blade has swept; the last is the whole arc


def light_of(px):
    a = px[:, :, 3:4].astype(np.float32) / 255.0
    return px[:, :, :3].astype(np.float32) * a


def sample(img, x, y):
    """Bilinear, clear outside."""
    h, w = img.shape[:2]
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int)
    fx = (x - x0)[..., None]; fy = (y - y0)[..., None]
    def at(ix, iy):
        ok = (ix >= 0) & (ix < w) & (iy >= 0) & (iy < h)
        out = np.zeros(ix.shape + (img.shape[2],), np.float32)
        out[ok] = img[iy[ok], ix[ok]]
        return out
    return (at(x0, y0) * (1 - fx) * (1 - fy) + at(x0 + 1, y0) * fx * (1 - fy)
            + at(x0, y0 + 1) * (1 - fx) * fy + at(x0 + 1, y0 + 1) * fx * fy)


def read_half(light, x0, x1):
    """The crescent of one half as a curve: its outer rim, point by point at even steps of its length, and at
    each point the direction across the band (toward the hollow of the crescent)."""
    sub = light[:, x0:x1].max(axis=2)
    ys, xs = np.nonzero(sub > EDGE_LIGHT)
    # a point in the crescent's hollow, left of its two ends: every ray from it crosses the band once
    top = xs[ys <= ys.min() + 6].mean(), ys.min()
    bottom = xs[ys >= ys.max() - 6].mean(), ys.max()
    px_, py_ = min(top[0], bottom[0]) - 40.0, (top[1] + bottom[1]) / 2.0
    degs = np.arange(-100, 100.01, 0.25)
    rad = np.arange(0, sub.shape[1] * 1.2, 0.5)
    far = np.full(len(degs), np.nan)
    for i, d in enumerate(degs):
        t = math.radians(d)
        rx = px_ + rad * math.cos(t); ry = py_ + rad * math.sin(t)
        ok = (rx >= 0) & (rx < sub.shape[1] - 1) & (ry >= 0) & (ry < sub.shape[0] - 1)
        v = np.zeros(len(rad)); v[ok] = sub[ry[ok].astype(int), rx[ok].astype(int)]
        lit = np.nonzero(v > EDGE_LIGHT)[0]
        if len(lit) >= 3:
            far[i] = rad[lit.max()]
    has = np.nonzero(~np.isnan(far))[0]
    lo, hi = int(has.min()), int(has.max())
    run = np.interp(np.arange(lo, hi + 1), has, far[has])
    # the rim, not its brush strokes or the gaps between them: the outermost paint within four degrees to
    # either side, then the mean over six degrees to either side
    m = 16
    padded = np.r_[np.full(m, run[0]), run, np.full(m, run[-1])]
    outer = np.array([padded[i:i + 2 * m + 1].max() for i in range(len(run))])
    k = 24
    pad = np.r_[np.full(k, outer[0]), outer, np.full(k, outer[-1])]
    smooth = np.convolve(pad, np.ones(2 * k + 1) / (2 * k + 1), mode='same')[k:-k]
    t = np.radians(degs[lo:hi + 1])
    rim = np.c_[px_ + smooth * np.cos(t), py_ + smooth * np.sin(t)]
    seg = np.hypot(*np.diff(rim, axis=0).T)
    length = np.r_[0, np.cumsum(seg)]
    n = 720
    at = np.linspace(0, length[-1], n)
    pts = np.c_[np.interp(at, length, rim[:, 0]), np.interp(at, length, rim[:, 1])]
    tan = np.gradient(pts, axis=0)
    tan /= np.maximum(np.hypot(tan[:, 0], tan[:, 1]), 1e-6)[:, None]
    inward = np.c_[tan[:, 1], -tan[:, 0]]        # the rim runs clockwise on the screen, so its right hand is the hollow
    if ((np.array([px_, py_]) - pts[n // 2]) * inward[n // 2]).sum() < 0:
        inward = -inward
    return {'x0': x0, 'pts': pts, 'inward': inward, 'length': float(length[-1]), 'fromDeg': float(degs[lo]), 'toDeg': float(degs[hi]), 'hollow': [float(px_ + x0), float(py_)]}


def bend(light, half, arc_deg, whole_deg, lead=1.0):
    """A piece: the painted crescent as a true arc of arc_deg degrees about the canvas's middle. Its tail's end
    lies where the whole arc's tail lies (at minus half of whole_deg), so every key of one cut is laid with one turn.
    `lead`: the share of the painted crescent the piece holds, counted from its leading end: an early key is the
    flare and the stretch behind it at the painting's own proportions, its cut end faded out, never the whole
    crescent squeezed short."""
    c = SIDE / 2
    yy, xx = np.mgrid[0:SIDE, 0:SIDE].astype(np.float32)
    dx, dy = xx - c, yy - c
    rho = np.hypot(dx, dy)
    phi = np.degrees(np.arctan2(dy, dx))            # 0 = to the right, growing clockwise on the screen
    u = (phi + whole_deg / 2) / arc_deg             # 0 at the tail's end, 1 at the leading end
    inside = (u >= 0) & (u <= 1) & (rho <= RIM_PX + OUT_PX)
    n = len(half['pts'])
    idx = ((1 - lead) + np.clip(u, 0, 1) * lead) * (n - 1)
    i0 = np.floor(idx).astype(int); i1 = np.minimum(i0 + 1, n - 1)
    f = (idx - i0)[..., None]
    rim = half['pts'][i0] * (1 - f) + half['pts'][i1] * f
    inward = half['inward'][i0] * (1 - f) + half['inward'][i1] * f
    # along the arc the painting is shrunk or stretched to the arc's length (k); across the band it keeps its
    # own scale, so the band is as wide beside its radius as it was painted
    k = half['length'] * lead / (math.radians(arc_deg) * RIM_PX)
    depth = RIM_PX - rho
    inside &= depth * ACROSS <= BAND_PX
    sx = half['x0'] + rim[..., 0] + inward[..., 0] * depth * ACROSS
    sy = rim[..., 1] + inward[..., 1] * depth * ACROSS
    got = sample(light, sx.astype(np.float32), sy.astype(np.float32))
    # the tail of a key that holds a part of the crescent is cut through the band: it fades over a third of the key
    tail = END_SOFT_DEG if lead >= 1 else max(END_SOFT_DEG, arc_deg * TAIL_FADE)
    soft = np.clip(np.minimum(u * arc_deg / tail, (1 - u) * arc_deg / END_SOFT_DEG), 0, 1)
    got *= inside[..., None] * soft[..., None]
    a = got.max(axis=2) / 255.0
    out = np.zeros((SIDE, SIDE, 4), np.float32)
    out[:, :, :3] = np.clip(got / np.maximum(a, 1e-6)[..., None], 0, 255)
    out[:, :, 3] = np.clip(a, 0, 1) * 255.0
    out[a * 255.0 < 1] = 0
    return np.round(out).astype(np.uint8), k


def arcs_of_the_data():
    s = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    values = list(s['w_greatsword_arc_deg']['value']) + [s['w_greatsword_arc_deg_evolved']['value']]
    return sorted(set(int(v) if float(v).is_integer() else v for v in values))


def main():
    path = os.path.join(HERE, 'original', SHEET)
    sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    px = np.array(Image.open(path).convert('RGBA'))
    light = light_of(px)
    w = px.shape[1]
    # the sheet's right half (the cut's afterimage: loose streaks with gaps) is not used: its rim cannot be
    # traced as one curve, and the code fades the cut itself (kit/03-METHOD.md l.109: fades are by code)
    halves = {'cut': read_half(light, 0, w // 2)}
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    index = {}
    for old in os.listdir(os.path.join(HERE, 'pieces')):
        os.remove(os.path.join(HERE, 'pieces', old))
    for arc in arcs_of_the_data():
        for kind, half in halves.items():
            for key, share in enumerate(SWEEP, start=1):
                name = f'{kind}-{arc}-{key}'
                piece, shrink = bend(light, half, arc * share, arc, share)
                Image.fromarray(piece, 'RGBA').save(os.path.join(HERE, 'pieces', name + '.png'))
                ys, xs = np.nonzero(piece[:, :, 3] > 24)
                index[name] = {
                    'sheet': 'original/' + SHEET, 'sha256': sha, 'half': kind, 'arcDeg': arc, 'sweptShare': share, 'rimPx': RIM_PX,
                    'painted': {'rimLengthPx': round(half['length'], 1), 'alongPxOfThePaintingAPxOfThePiece': round(shrink, 3), 'acrossPxOfThePaintingAPxOfThePiece': ACROSS},
                    'paintBox': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1],
                }
                print(name, index[name]['paintBox'], index[name]['painted'])
    with open(os.path.join(HERE, 'pieces', 'index.json'), 'w') as f:
        json.dump(index, f, indent=2); f.write('\n')
    part = json.load(open(os.path.join(HERE, 'part.json')))
    named = sorted(fr['name'] for fr in part['frames'])
    if named != sorted(index):
        raise SystemExit(f'part.json names {named} and the data asks {sorted(index)}: make them the same')


if __name__ == '__main__':
    main()
