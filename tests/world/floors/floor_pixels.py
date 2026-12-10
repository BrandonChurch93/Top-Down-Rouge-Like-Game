#!/usr/bin/env python3
"""tests/world/floors/floor_pixels.py: the floor as pixels, at the size of the game (LR330 point 1).

  python3 tests/world/floors/floor_pixels.py [--out <dir>]

Reads tests/world/floors/layouts.json (written by floor.test.ts from src/world/floors/layout.ts: the very
pictures the painter lays, for the four windows), src/world/floors/frames.json and the frames of
assets-src/floor-la1/, draws each layout the way the game's GPU does (every pixel takes the one tile it
lies in, read between its pixels and held at the tile's edge; a decal is scaled, turned and laid over by
its alpha, which is stretched 12..236 to 0..255 as the pack does), and writes
tests/world/floors/readings.json. --out also writes the pictures.

Since floor pass 3 the base is one tile that repeats by itself, laid plainly in one layer. What can show
of such a tile is read three ways, as far as a number can stand for an eye:

SEAM    along every line where two tiles meet in the picture: the step of lightness across the line
        (fine: two pixels apart after a blur of 1 px; coarse: between the two 8 px bands after a blur of
        15 px) is no more than what SEAM_RANK of all the picture's own lines read, each read the same way.
        The base alone is the test. With the decals on (since floor pass 4 they cover a third of the
        field) the same is read where the base shows on both sides of a line, and written down as a
        reading only: on those fewer rows the meter no longer tells the unjoined take 9 (rank 0.9947)
        from the floor's own lines (the highest 0.9921, a line that reads 0.71 on the base alone), so it
        would prove nothing as a test. The decals are no part of the tile and lie in their own cells.
        A seam is a line the painting itself does not have. (Before pass 3 the fine step was read from one
        pixel to the next and held to 1.10 times the picture's middle line. That reading found the plain
        tile's line though the two sides are neighbours of the painting: the card holds the texel at a
        tile's edge instead of reading between two, so the line is crisper by a hair than its
        neighbours, with no step of the painting behind it. The blur of 1 px takes that hair away and
        keeps a step; the dummies below prove it still finds one.)
JOIN    the two lines along which the tile was joined to itself (frames.json, base_join): the step of
        lightness across the join, three pixels apart, is no more than what JOIN_RANK of the same line
        moved aside to every other place of the tile reads.
REPEAT  a tile laid plainly repeats, whatever it holds; it is SEEN to repeat when it holds a landmark,
        a shape an eye finds again one tile on. The reading: the tile's colour (CIELAB) with only the
        shapes of LAND_FINE_L to LAND_BROAD_L left in it (the tile wrapped round, as it lies), and of
        that the largest distance from the surround anywhere in the tile. FOUND above LANDMARK.
SEAM, WITH THE DECALS ON (FLOOR 8; the lead's order of Dec 3, 2026, 8:25 AM MT, and the manager's BUILD-32,
        2 (k)): the reading above is kept as it is, and beside it stands a second meter that is a test. It
        reads the same fine step (two pixels apart after a blur of 1 px) only where the base shows well
        clear of every decal on both sides (LOCAL_CLEAR pixels inside the clear ground, so no decal's soft
        rim is in the blur), only in the columns where at least LOCAL_LEAST of the rows are so read, and
        holds a tile line against LOCAL_RANK of the picture's own columns read the same way. It tells the
        tool's take 9 laid without its join, with the decals on, in each of the four windows (the sixth
        dummy), where the reading above did so by a hair or not at all.
STRIPS  (the manager's BUILD-32, 2 (k): "two strips one period apart read on the four windows with the
        decals on"). For each window, each way the window is more than one tile and STRIP_LEAST_L long:
        the strip from the window's near edge and the strip one tile on, as they are drawn with the
        decals on, laid one on the other. How alike they are is the correlation of their colour (CIELAB)
        at three sizes of shape: the blade (under STRIP_BLADE_L), the tuft (to LAND_FINE_L) and the
        landmark (LAND_FINE_L to LAND_BROAD_L, the shapes REPEAT reads). Beside it the same strip is
        laid on every other strip that is not a tile away (from STRIP_APART_L, a quarter of a L a step):
        the picture's own likeness with itself. FOUND: the strips a tile apart are more alike than any
        other two. This is a READING AND NO PASS LINE: a tile laid plainly IS the same painting one tile
        on, so a machine that lays one strip on the other finds it blade for blade under the decals,
        in the kept floor as in the dummy. What it can say is at which size of shape, and that is
        written down for every window. Whether an eye finds it is the proof sheet's to show.
FOLD    the same likeness for a floor laid mirrored (kit/03-METHOD.md l.82: "mirrored and repeated"): there
        the tile one on is the mirror image, so the strip before a tile line is laid on the mirror image
        of the strip after it, and beside it the same fold at every place that is no tile line. Read on
        the kept floor too, where it must find nothing. A READING AND NO PASS LINE, as STRIPS.
The dummies prove each test can fail: a tile with a slope laid plainly, and the tool's own take 9 laid
plainly without its join, must each give a SEAM on the base alone; the same take joined straight down the middle of its
overlap, not along the line of least difference, must give a JOIN; the working reference with its five
groups of paving, and the kept tile with one spot 1 L wide made 12 of 100 darker, must each give a
REPEAT. The sixth (LR330, point 1: "a dummy with a hard seam is in the set and every reader must find it"): the
tool's take 9 laid plainly without its join, with the decals on, in each of the four windows, must give a
SEAM by the second meter and a repeat by STRIPS; a slope under the same decals must give a SEAM. No clock,
no random number.
"""
import hashlib, json, math, os, sys
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
PART = os.path.join(ROOT, 'assets-src', 'floor-la1')
REFERENCE = os.path.join(ROOT, 'references', 'working', 'Dusk Knight - Working - Floor LA1 Borderland Keep flat calm - take 2 - 1254x1254.png')

FRAMES = json.load(open(os.path.join(ROOT, 'src', 'world', 'floors', 'frames.json')))
ORIGINAL_BASE = os.path.join(ROOT, FRAMES['frames']['base']['original'])
# The base as one repeating picture (FLOOR 11, the mend of the join's step): the word "repeat" of the base's
# frame in the part's own file, which the packer carries to the sheet and the loader to how the sheet is read
# past its edge. With it a pixel at a tile's edge is mixed with the far edge's, as inside the tile; without
# it each tile is a picture of its own and the edge's pixel is held (the lay before the mend).
BASE_REPEAT = any(f['name'] == 'base' and f.get('repeat') is True for f in json.load(open(os.path.join(PART, 'part.json')))['frames'])

# PICK of the floors' builder (no plan or kit line gives these numbers; work/reports/floors_builder.md):
# the share of all the picture's lines a tile line must not read above, and the same for the join.
SEAM_RANK = 0.99
JOIN_RANK = 0.99
# PICK of the floors' builder: the landmark above which a plainly repeated tile is seen to repeat at game
# size, as a distance in CIELAB. Set between the readings it was calibrated on (readings.json,
# "calibration"): the kept tile, in which the builder's eye finds no repeat at 100% in the wide window
# (3.3), and pictures where it does or must: the kept tile with one spot 1 L wide made 12 of 100 darker
# (5.5), base take 5 (6.4) and the working reference with its groups of paving (17.5). Three pictures
# and one eye stand behind it, no more.
LANDMARK = 4.5
LAND_FINE_L = 0.3; LAND_BROAD_L = 2.0
# The landmark is read on the tile made four times smaller (its shapes are 0.3 L and more: 7 pixels and more there).
LAND_SHRINK = 4

# PICKS of the floors' builder for the second seam meter (FLOOR 8; no plan or kit line gives them): the same
# rank as SEAM; how far inside the clear ground a pixel is read (the blur's two sigma and the step's one
# pixel); the least share of a column's rows that must be so read for the column to count.
LOCAL_RANK = 0.99
LOCAL_SIGMA = 1.0
LOCAL_CLEAR = 3
LOCAL_LEAST = 0.125
# PICKS of the floors' builder for STRIPS: the blade's size, the least length of a strip, and how far from
# the strip itself and from one tile away another strip must lie to stand for "any other two", with its step.
STRIP_BLADE_L = 0.05
STRIP_LEAST_L = 1.0
STRIP_APART_L = 2.0
STRIP_STEP_L = 0.25
# and for FOLD: the step from one other place to the next (a fold reads two whole strips, so it is read at fewer places).
FOLD_STEP_L = 1.0

def sha(path): return hashlib.sha256(open(path, 'rb').read()).hexdigest()

def lstar(rgb):
    return cv2.cvtColor(np.ascontiguousarray(rgb[..., :3], dtype=np.float32) / 255.0, cv2.COLOR_RGB2LAB)[..., 0]

_cache = {}
def frame(name, pack_alpha=True):
    key = (name, pack_alpha)
    if key not in _cache:
        im = np.asarray(Image.open(os.path.join(PART, name.split('/')[-1] + '.png')).convert('RGBA')).astype(np.float32)
        # the part of the file the pack keeps (frames.json, `box`; make.py, kept_box): the game draws that, at the
        # sides frames.json names for it, and so does this file
        x0, y0, x1, y1 = FRAMES['frames'][name.split('/')[-1]]['box']
        im = im[y0:y1, x0:x1].copy()
        if pack_alpha and name.split('/')[-1] != 'base':
            im[..., 3] = np.clip((im[..., 3] - 12.0) / (236.0 - 12.0), 0, 1) * 255.0
        _cache[key] = im
    return _cache[key]

def draw(lay, base=None, mirrored=None, with_decals=True, layers=None, clear=False, repeat=None, under=None):
    """The picture of one layout: float RGB, height by width. `layers`: the base's layers (the layout's own).
    With `clear`: the picture and where no decal lies on the base (True where the base shows untouched).
    `repeat`: the base read as one repeating picture (True) or each tile as a picture of its own (False); not
    given, as the part's file says (BASE_REPEAT). A mirrored lay is the same either way: at a fold the pixel
    past the edge is the edge's own, so it is always drawn with the edge held. `under`: a ready picture of the
    base (height by width, RGB) to lay the decals on, in place of the tiles (the blind reading's dummy)."""
    W, H, ppl, cx, cy = lay['width'], lay['height'], lay['pxPerL'], lay['cx'], lay['cy']
    tile = frame('base')[..., :3] if base is None else base
    if mirrored is None: mirrored = bool(lay.get('mirrored', False))
    if repeat is None: repeat = BASE_REPEAT
    repeat = bool(repeat) and not mirrored
    # a tile of another size than the kept one is laid at its own pixels a L, as the kept one is
    T = lay['tileL'] * tile.shape[1] / frame('base').shape[1]
    xs = cx + (np.arange(W) + 0.5 - W / 2) / ppl
    ys = cy + (np.arange(H) + 0.5 - H / 2) / ppl
    def tex(v, n):
        i = np.floor(v / T); u = v / T - i
        if mirrored: u = np.where(i.astype(np.int64) & 1, 1 - u, u)
        t = u * n - 0.5
        return (t if repeat else np.clip(t, 0, n - 1)).astype(np.float32)
    # one repeating picture: the tile with its far edge's pixel before its first and its first after its last,
    # so that a place half a pixel past an edge is the mix of the two edges (what the sheet's "repeat" does)
    src = np.pad(tile, ((1, 1), (1, 1), (0, 0)), mode='wrap') if repeat else tile
    out = None if under is None else under.astype(np.float32).copy()
    for layer in (lay['layers'] if layers is None else layers) if under is None else ():
        mx, my = np.meshgrid(tex(xs - layer['ox'], tile.shape[1]), tex(ys - layer['oy'], tile.shape[0]))
        if repeat: mx = mx + 1; my = my + 1
        got = cv2.remap(src, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        out = got if out is None else got * layer['alpha'] + out * (1 - layer['alpha'])
    hid = np.zeros((H, W), dtype=np.float32)
    if with_decals:
        for p in lay['parts']:
            if p['frame'].endswith('/base'): continue
            im = frame(p['frame'])
            h, w = im.shape[:2]
            pre = im.copy(); pre[..., :3] *= pre[..., 3:4] / 255.0
            sx, sy = p['sx'] * ppl / w, p['sy'] * ppl / h
            c, s = math.cos(p['rot']), math.sin(p['rot'])
            px, py = (p['x'] - cx) * ppl + W / 2, (p['y'] - cy) * ppl + H / 2
            # frame pixel (u, v), from its middle, scaled (a negative scale mirrors), turned, moved to its place
            M = np.array([[c * sx, -s * sy, px - (c * sx * w / 2 - s * sy * h / 2)],
                          [s * sx, c * sy, py - (s * sx * w / 2 + c * sy * h / 2)]], dtype=np.float64)
            M[:, 2] += M[:, 0] * 0.5 + M[:, 1] * 0.5 - 0.5  # pixel centres
            lay_ = cv2.warpAffine(pre, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
            a = lay_[..., 3:4] / 255.0 * p['alpha']
            out = lay_[..., :3] * p['alpha'] + out * (1 - a)
            hid = np.maximum(hid, a[..., 0])
    if clear: return out, hid < 0.02
    return out

def edges(lay, layers=None, tile_px=None):
    """The tile edges of every layer inside the picture: (pixel columns, pixel rows), each the first pixel after the edge."""
    W, H, ppl, cx, cy, T = lay['width'], lay['height'], lay['pxPerL'], lay['cx'], lay['cy'], lay['tileL']
    if tile_px is not None: T = T * tile_px / frame('base').shape[1]
    def lines(c, n, o):
        lo, hi = c - n / 2 / ppl, c + n / 2 / ppl
        return [int(round((k * T + o - c) * ppl + n / 2)) for k in range(math.ceil((lo - o) / T), math.floor((hi - o) / T) + 1)]
    ls = lay['layers'] if layers is None else layers
    return (sorted({x for l in ls for x in lines(cx, W, l['ox']) if 16 < x < W - 16}),
            sorted({y for l in ls for y in lines(cy, H, l['oy']) if 16 < y < H - 16}))

def seam(img, lay, layers=None, tile_px=None, clear=None):
    """Every tile line of the picture against the picture's own lines, by rank (SEAM, the head of the file).
    With `clear` (where no decal lies on the base): the fine reading of a line is taken where the base shows on
    both sides of it, since a decal that lies across a tile line hides the line and is no part of the base (floor
    pass 4: the decals cover a third of the field, and with them in the reading the unjoined take was lost)."""
    L = lstar(img); G = cv2.GaussianBlur(L, (0, 0), 1.0); B = cv2.GaussianBlur(L, (0, 0), 15)
    out = {'pass': True, 'lines': 0}
    ex, ey = edges(lay, layers, tile_px)
    # two pixels inside the clear ground, so that no decal's soft rim is read as the base
    C = None if clear is None else cv2.erode(clear.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32)
    for axis, at in ((1, ex), (0, ey)):
        g, b = (G, B) if axis == 1 else (G.T, B.T)
        n = b.shape[1]
        fine = np.zeros(n)  # fine[x]: column x - 1 against column x + 1
        if C is None: fine[1: n - 1] = np.abs(g[:, 2:] - g[:, :-2]).mean(0)
        else:
            c_ = C if axis == 1 else C.T
            w = c_[:, 2:] * c_[:, :-2]
            fine[1: n - 1] = (np.abs(g[:, 2:] - g[:, :-2]) * w).sum(0) / np.maximum(w.sum(0), 1.0)
        cs = np.cumsum(np.pad(b, ((0, 0), (1, 0))), axis=1)
        x = np.arange(8, n - 8)
        coarse = np.zeros(n); coarse[x] = np.abs((cs[:, x] - cs[:, x - 8]) / 8 - (cs[:, x + 8] - cs[:, x]) / 8).mean(0)  # coarse[x]: bands either side of column x's left edge
        # every line read as a tile line is: the largest of the three readings round it (a pixel's rounding either way)
        f3 = np.maximum.reduce([fine[8: n - 10], fine[9: n - 9], fine[10: n - 8]]); c3 = np.maximum.reduce([coarse[8: n - 10], coarse[9: n - 9], coarse[10: n - 8]])
        fm = float(np.quantile(f3, SEAM_RANK)); cm = float(np.quantile(c3, SEAM_RANK))
        for e in at:
            # the edge lies between column e - 1 and column e
            f = float(max(fine[e - 2: e + 1])) if e >= 2 else float(fine[e]); c = float(max(coarse[e - 1: e + 2]))
            ok = f <= fm and c <= cm
            out['lines'] += 1; out['pass'] = out['pass'] and ok
            out.setdefault('worst', []).append({'axis': 'x' if axis == 1 else 'y', 'at': e, 'fine': round(f, 3), 'fine_rank': round(float(np.mean(f3 <= f)), 4), 'fine_bound': round(fm, 3),
                                                'coarse': round(c, 3), 'coarse_rank': round(float(np.mean(c3 <= c)), 4), 'coarse_bound': round(cm, 3), 'pass': ok})
    return out

def seam_local(img, lay, clear, layers=None, tile_px=None):
    """The second meter (SEAM, WITH THE DECALS ON, the head of the file): every tile line of the picture, read
    where the base shows well clear of the decals, against the picture's own columns read the same way."""
    G = cv2.GaussianBlur(lstar(img), (0, 0), LOCAL_SIGMA)
    r = LOCAL_CLEAR
    C = cv2.erode(clear.astype(np.uint8), np.ones((2 * r + 1, 2 * r + 1), np.uint8)).astype(np.float32)
    out = {'pass': True, 'lines': 0, 'worst': []}
    ex, ey = edges(lay, layers, tile_px)
    for axis, at in ((1, ex), (0, ey)):
        g, c_ = (G, C) if axis == 1 else (G.T, C.T)
        rows, n = g.shape
        # step[x]: column x - 1 against column x, the two pixels either side of the line that lies before column x
        d = np.abs(g[:, 1:] - g[:, :-1]); w = c_[:, 1:] * c_[:, :-1]
        ws = w.sum(0)
        step = np.full(n, np.nan); step[1:] = np.where(ws >= LOCAL_LEAST * rows, (d * w).sum(0) / np.maximum(ws, 1.0), np.nan)
        # every line is read as a tile line is: the largest of the three readings round it (a pixel's rounding either way)
        three = np.fmax.reduce([np.roll(step, 1), step, np.roll(step, -1)])
        own = three[8: n - 8]; own = own[~np.isnan(own)]
        if own.size == 0: continue
        bound = float(np.quantile(own, LOCAL_RANK)); middle = float(np.median(own))
        for e in at:
            near = step[e - 1: e + 2]
            read = not bool(np.all(np.isnan(near)))
            f = float(np.nanmax(near)) if read else 0.0
            ok = f <= bound
            out['lines'] += 1; out['pass'] = out['pass'] and ok
            out['worst'].append({'axis': 'x' if axis == 1 else 'y', 'at': e, 'read': read, 'step': round(f, 3), 'bound': round(bound, 3), 'middle': round(middle, 3),
                                 'rank': round(float(np.mean(own <= f)), 4), 'columns_read': round(float(own.size / max(1, n - 16)), 3), 'pass': ok})
    return out

def shapes(img, px_per_l):
    """The picture's colour (CIELAB) at three sizes of shape: the blade, the tuft and the landmark (STRIPS). The two
    broad blurs are made on the picture LAND_SHRINK times smaller, as the landmark's are."""
    lab = cv2.cvtColor(np.ascontiguousarray(np.clip(img, 0, 255) / 255.0, dtype=np.float32), cv2.COLOR_RGB2LAB)
    h, w = lab.shape[:2]; k = LAND_SHRINK
    small = cv2.resize(lab, (max(1, w // k), max(1, h // k)), interpolation=cv2.INTER_AREA)
    def broad(l): return cv2.resize(cv2.GaussianBlur(small, (0, 0), l * px_per_l / k), (w, h), interpolation=cv2.INTER_LINEAR)
    blade = cv2.GaussianBlur(lab, (0, 0), STRIP_BLADE_L * px_per_l); fine = broad(LAND_FINE_L)
    return {'blade': lab - blade, 'tuft': blade - fine, 'landmark': fine - broad(LAND_BROAD_L)}

def alike(a, b):
    """How alike two pieces of a picture are: the correlation of their colour, each about its own middle."""
    a = a - a.mean((0, 1)); b = b - b.mean((0, 1))
    return float((a * b).sum() / math.sqrt(float((a * a).sum()) * float((b * b).sum()) + 1e-9))

def fold(img, lay, sizes=None):
    """FOLD (the head of the file): at every tile line with STRIP_LEAST_L of picture on both sides, the strip before
    the line laid on the mirror image of the strip after it, and the same at every other place that is no tile line."""
    W, H, ppl = lay['width'], lay['height'], lay['pxPerL']
    P = int(round(lay['tileL'] * ppl)); least = int(STRIP_LEAST_L * ppl); apart = int(STRIP_APART_L * ppl); step = max(1, int(round(FOLD_STEP_L * ppl)))
    if sizes is None: sizes = shapes(img, ppl)
    ex, ey = edges(lay)
    out = {}
    for axis, n, at in (('x', W, ex), ('y', H, ey)):
        def at_line(s_, e):
            w = min(e, n - e, P)
            return alike(s_[:, e - w: e], s_[:, e: e + w][:, ::-1])
        lines = [e for e in at if min(e, n - e) >= least]
        if not lines: continue
        elsewhere = [q for q in range(least, n - least + 1, step) if all(abs(q - e) >= apart for e in at)]
        got = {'lines_px': lines, 'elsewhere': len(elsewhere)}
        for name, s in sizes.items():
            s_ = s if axis == 'x' else s.transpose(1, 0, 2)
            here = max(at_line(s_, e) for e in lines); there = max(at_line(s_, q) for q in elsewhere) if elsewhere else 0.0
            got[name] = {'folded_at_a_tile_line': round(here, 3), 'folded_anywhere_else_most': round(there, 3), 'found': bool(here > there)}
        out[axis] = got
    return out

def strips(img, lay, tile_px=None, tiles=1, sizes=None):
    """STRIPS (the head of the file): for each way the window allows it, the strip at the window's near edge laid
    on the strip one tile on (`tiles`: or more), and on every other strip; their likeness at three sizes of shape."""
    W, H, ppl = lay['width'], lay['height'], lay['pxPerL']
    T = lay['tileL'] * (1 if tile_px is None else tile_px / frame('base').shape[1])
    P = int(round(tiles * T * ppl))
    if sizes is None: sizes = shapes(img, ppl)
    out = {'period_px': P}
    for axis, n in (('x', W), ('y', H)):
        w = n - P
        if w < STRIP_LEAST_L * ppl: continue
        got = {'strip_px': [w, H] if axis == 'x' else [W, w], 'second_strip_from_px': P}
        for name, s in sizes.items():
            s_ = s if axis == 'x' else s.transpose(1, 0, 2)
            at_period = alike(s_[:, :w], s_[:, P: P + w])
            others = [alike(s_[:, :w], s_[:, q: q + w]) for q in range(int(STRIP_APART_L * ppl), P - int(STRIP_APART_L * ppl), max(1, int(round(STRIP_STEP_L * ppl))))]
            got[name] = {'one_tile_apart': round(at_period, 3), 'any_other_two_most': round(max(others), 3), 'others': len(others), 'found': bool(at_period > max(others))}
        out[axis] = got
    return out

def join(tile, cols, rows):
    """The step across the tile's two joins against the same line moved aside (JOIN, the head of the file).
    cols[y]: the first join's column in row y; rows[x]: the second join's row in column x."""
    L = lstar(tile)
    out = {'pass': True, 'lines': []}
    for name, l, line in (('the first join (it runs down the tile)', L, cols), ('the second join (it runs across the tile)', L.T, rows)):
        h, w = l.shape
        line = np.asarray(line[:h]); ys = np.arange(h)
        def step(shift):
            a = (line + shift - 2) % w; b = (line + shift + 1) % w
            return float(np.abs(l[ys, a] - l[ys, b]).mean())
        here = step(0)
        aside = np.array([step(k) for k in range(8, w - 8, 3)])
        bound = float(np.quantile(aside, JOIN_RANK))
        ok = here <= bound
        out['pass'] = out['pass'] and ok
        out['lines'].append({'line': name, 'step': round(here, 3), 'rank': round(float(np.mean(aside <= here)), 4), 'bound': round(bound, 3), 'middle_aside': round(float(np.median(aside)), 3), 'pass': ok})
    return out

def landmark(tile, px_per_l):
    """The largest shape of LAND_FINE_L to LAND_BROAD_L in the tile, as a distance in CIELAB from its surround (REPEAT)."""
    k = LAND_SHRINK
    small = cv2.resize(np.ascontiguousarray(tile[..., :3], dtype=np.float32), (tile.shape[1] // k, tile.shape[0] // k), interpolation=cv2.INTER_AREA)
    lab = cv2.cvtColor(small / 255.0, cv2.COLOR_RGB2LAB)
    def blur(a, sigma):
        q = min(int(3 * sigma) + 1, a.shape[0], a.shape[1])  # the tile wrapped round, as it lies in the field
        return cv2.GaussianBlur(np.pad(a, ((q, q), (q, q), (0, 0)), mode='wrap'), (0, 0), sigma)[q:-q, q:-q]
    S = blur(lab, LAND_FINE_L * px_per_l / k) - blur(lab, LAND_BROAD_L * px_per_l / k)
    d = np.sqrt((S ** 2).sum(2))
    y, x = np.unravel_index(int(d.argmax()), d.shape)
    big = float(d.max())
    return {'pass': big <= LANDMARK, 'largest': round(big, 3), 'at_px': [int(x * k), int(y * k)], 'root_mean_square': round(float(np.sqrt((d ** 2).mean())), 3)}

def main():
    out_dir = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else None
    layouts = json.load(open(os.path.join(HERE, 'layouts.json')))
    ppl = FRAMES['pxPerL']; bj = FRAMES['base_join']
    res = {'made_by': 'tests/world/floors/floor_pixels.py', 'layouts_sha256': sha(os.path.join(HERE, 'layouts.json')),
           'frames_sha256': {n: sha(os.path.join(PART, n)) for n in sorted(os.listdir(PART)) if n.endswith('.png')},
           'tolerances': {'seam_rank': SEAM_RANK, 'join_rank': JOIN_RANK, 'landmark_Lab': LANDMARK, 'land_fine_L': LAND_FINE_L, 'land_broad_L': LAND_BROAD_L},
           'base_repeat': BASE_REPEAT,
           'floor': {}, 'tile': {}, 'dummies': {}, 'calibration': {}}
    if out_dir: os.makedirs(out_dir, exist_ok=True)
    ok = True
    for name, lay in layouts['layouts'].items():
        base_only = draw(lay, with_decals=False); full, shows = draw(lay, clear=True)
        s = seam(base_only, lay); s2 = seam(full, lay, clear=shows)
        res['floor'][name] = {'seam_base_alone': {k: s[k] for k in ('pass', 'lines')}, 'seam_lines': s.get('worst', []),
                              'seam_with_decals': {k: s2[k] for k in ('pass', 'lines')}, 'seam_with_decals_lines': s2.get('worst', [])}
        ok = ok and s['pass']  # with the decals on: a reading, no test (the head of the file, SEAM)
        # FLOOR 8: the second meter, with the decals on, is a test; the strips are a reading
        s3 = seam_local(full, lay, shows)
        res['floor'][name]['seam_with_decals_local'] = {k: s3[k] for k in ('pass', 'lines')}; res['floor'][name]['seam_with_decals_local_lines'] = s3['worst']
        ok = ok and s3['pass']
        if lay['quality'] == 'high':
            sz = shapes(full, lay['pxPerL'])
            res['floor'][name]['strips_with_decals'] = strips(full, lay, sizes=sz)
            res['floor'][name]['fold_with_decals'] = fold(full, lay, sizes=sz)
        if out_dir:
            Image.fromarray(np.clip(full + 0.5, 0, 255).astype(np.uint8)).save(os.path.join(out_dir, f'{name}.png'))
            if lay['quality'] == 'high': Image.fromarray(np.clip(base_only + 0.5, 0, 255).astype(np.uint8)).save(os.path.join(out_dir, f'{name}-base-alone.png'))
    tile = frame('base')[..., :3]
    j = join(tile, bj['cols'], bj['rows']); lm = landmark(tile, ppl)
    # THE TILE'S FINE STEP (a reading, no test of its own here; tests/world/floors/sharp.test.ts holds it to its own reading of the file and to what
    # make.py wrote down): the mean step of lightness from a px to its neighbour, both ways, the tile wrapped as it lies (assets-src/floor-la1/sharpen.py, fine_step).
    light = tile @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    fine = float((np.abs(light - np.roll(light, 1, 0)).mean() + np.abs(light - np.roll(light, 1, 1)).mean()) / 2)
    res['tile'] = {'join': j, 'repeat': lm, 'fine_step': round(fine, 3)}
    ok = ok and j['pass'] and lm['pass']
    # The dummies, at the layout with the camera where four tiles meet.
    first = next(l for n, l in layouts['layouts'].items() if l['cx'] == 0 and l['cy'] == 0)
    n = tile.shape[0]
    slope = np.tile(np.linspace(70, 150, n, dtype=np.float32)[None, :, None], (n, 1, 3))
    d1 = seam(draw(first, base=slope, with_decals=False), first)
    t9 = np.asarray(Image.open(ORIGINAL_BASE).convert('RGB')).astype(np.float32)
    d2 = seam(draw(first, base=t9, with_decals=False), first, tile_px=t9.shape[1])
    d2b_img, d2b_shows = draw(first, base=t9, clear=True)
    d2b = seam(d2b_img, first, tile_px=t9.shape[1], clear=d2b_shows)
    # the same take joined straight down the middle of its overlap, each way: no line of least difference
    m = bj['overlap_px']; h = m // 2
    straight = t9[: t9.shape[0] - m, : t9.shape[1] - m].copy()
    straight[:, :h] = t9[: t9.shape[0] - m, t9.shape[1] - m: t9.shape[1] - m + h]
    d3 = join(straight, [h] * straight.shape[0], [h] * straight.shape[1])
    ref = np.asarray(Image.open(REFERENCE).convert('RGB')).astype(np.float32)
    d4 = landmark(ref, ppl)
    yy, xx = np.mgrid[: n, : n]
    spot = tile * (1 - 0.12 * np.exp(-((xx - n * 0.46) ** 2 + (yy - n * 0.37) ** 2) / (2 * (0.5 * ppl) ** 2)))[..., None]
    d5 = landmark(spot, ppl)
    res['dummies'] = {'a slope laid plainly: a seam must be found': {'found': not d1['pass'], 'lines': d1.get('worst', [])[:1]},
                      'the tool\'s take 9 laid plainly without its join: a seam must be found': {'found': not d2['pass'], 'lines': d2.get('worst', [])[:2]},
                      'take 9 joined straight down the middle of its overlap: a join must be found': {'found': not d3['pass'], 'lines': d3['lines'][:1]},
                      'the working reference with its groups of paving: a repeat must be found': {'found': not d4['pass'], 'largest': d4['largest']},
                      'the kept tile with one spot 1 L wide made 12 of 100 darker: a repeat must be found': {'found': not d5['pass'], 'largest': d5['largest']}}
    res['with_decals_reading'] = {'the tool\'s take 9 laid plainly without its join, with the decals on, read where the base shows (a reading, no test)': {'found': not d2b['pass'], 'lines': d2b.get('worst', [])[:2]}}
    # The sixth dummy (LR330, point 1; the lead's order of 8:25 AM MT; the manager's BUILD-32, 2 (k)): a hard seam
    # under the floor's own decals, in each of the four windows, at the layout where four tiles meet.
    windows = {}
    for name, lay in layouts['layouts'].items():
        if not (lay['cx'] == 0 and lay['cy'] == 0 and lay['quality'] == 'high'): continue
        img9, shows9 = draw(lay, base=t9, clear=True)
        m9 = seam_local(img9, lay, shows9, tile_px=t9.shape[1]); st9 = strips(img9, lay, tile_px=t9.shape[1])
        imgs, showss = draw(lay, base=slope, clear=True)
        ms = seam_local(imgs, lay, showss)
        windows[name] = {'take 9 without its join, the second seam meter': {'found': not m9['pass'], 'lines': [l for l in m9['worst'] if not l['pass']][:2]},
                         'take 9 without its join, the strips': {'found': any(v['blade']['found'] for k, v in st9.items() if k in ('x', 'y')), 'strips': st9},
                         'a slope, the second seam meter': {'found': not ms['pass'], 'lines': [l for l in ms['worst'] if not l['pass']][:1]}}
        if out_dir: Image.fromarray(np.clip(img9 + 0.5, 0, 255).astype(np.uint8)).save(os.path.join(out_dir, f'{name}-dummy-take9.png'))
    res['dummies']['a hard seam under the decals, in each of the four windows (the tool\'s take 9 laid plainly without its join; a slope): every reader must find it'] = {
        'found': len(windows) == 4 and all(r['found'] for w in windows.values() for r in w.values()), 'windows': windows}
    # The lead's order of Dec 3, 2026, 3:07 PM MT: "say in it what the floor reads laid mirrored and repeated as
    # kit/03-METHOD.md l.82 has it, measured the same way, so she can rule between the two." The same tile, the
    # same decals, the same four windows; every other tile is its mirror image, each way. A reading, no test.
    mirrored = {}
    for name, lay in layouts['layouts'].items():
        if not (lay['cx'] == 0 and lay['cy'] == 0 and lay['quality'] == 'high'): continue
        img, shows = draw(lay, mirrored=True, clear=True)
        sz = shapes(img, lay['pxPerL']); m = seam_local(img, lay, shows)
        mirrored[name] = {'seam_with_decals_local': {k: m[k] for k in ('pass', 'lines')}, 'seam_with_decals_local_lines': m['worst'],
                          'strips_one_tile_apart': strips(img, lay, sizes=sz), 'strips_two_tiles_apart': strips(img, lay, tiles=2, sizes=sz), 'fold': fold(img, lay, sizes=sz)}
        if out_dir: Image.fromarray(np.clip(img + 0.5, 0, 255).astype(np.uint8)).save(os.path.join(out_dir, f'{name}-mirrored.png'))
    res['mirrored_reading'] = mirrored
    res['calibration'] = {'the kept tile': lm['largest'], 'the kept tile with a spot 12 of 100 darker': d5['largest'], 'the working reference': d4['largest'],
                          'base take 5 (read once on Dec 3, 2026, with the fine shapes of the full-size tile)': 6.377, 'LANDMARK': LANDMARK}
    ok = ok and all(d['found'] for d in res['dummies'].values())
    res['pass'] = bool(ok)
    json.dump(res, open(os.path.join(HERE, 'readings.json'), 'w'), indent=1); open(os.path.join(HERE, 'readings.json'), 'a').write('\n')
    print('floor_pixels:', 'pass' if ok else 'FAIL')
    for name, v in res['floor'].items(): print(' ', name, 'seam', v['seam_base_alone'], 'with decals', v['seam_with_decals'], [(l['axis'], l['at'], l['fine_rank'], l['coarse_rank']) for l in v['seam_lines']])
    print('  tile', json.dumps(res['tile']))
    print('  dummies', json.dumps({k: v['found'] for k, v in res['dummies'].items()}))
    for name, v in res['floor'].items():
        print(' ', name, 'second seam meter', v['seam_with_decals_local'], [(l['axis'], l['at'], round(l['step'] / l['bound'], 3), l['rank']) for l in v['seam_with_decals_local_lines']])
        if 'strips_with_decals' in v: print('    strips', json.dumps(v['strips_with_decals'])); print('    fold', json.dumps(v['fold_with_decals']))
    for name, v in res['mirrored_reading'].items(): print('  mirrored', name, json.dumps(v))
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    main()
