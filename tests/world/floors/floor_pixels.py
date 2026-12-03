#!/usr/bin/env python3
"""tests/world/floors/floor_pixels.py: the floor as pixels, at the size of the game (LR330 point 1).

  python3 tests/world/floors/floor_pixels.py [--out <dir>]

Reads tests/world/floors/layouts.json (written by floor.test.ts from src/world/floors/layout.ts: the very
pictures the painter lays, for the four windows) and the frames of assets-src/floor-la1/, draws each
layout the way the game's GPU does (every pixel takes the one tile it lies in, read between its pixels and
held at the tile's edge; a decal is scaled, turned and laid over by its alpha, which is stretched 12..236
to 0..255 as the pack does), and writes tests/world/floors/readings.json. --out also writes the pictures.

The two tests of LR330 point 1, as far as a number can stand for an eye:
SEAM    along every edge where two tiles meet in the picture, the step of lightness from the pixel on one
        side to the pixel on the other (fine), and between the two 8 px bands after a 15 px blur (coarse),
        is no more than 1.10 times the middle (median) of the same reading at every other line of the
        picture. A seam is a line the painting itself does not have.
REPEAT  for every mirror line in the picture, the two strips of 2 L each side, one flipped onto the
        other: the repeat is FOUND when what the strips share is loud enough to see, that is when the
        shared part's contrast (its root mean square in L*, shapes of 0.08 to 1 L) is above LOUD.
        The same for the two strips one whole period (two tiles) apart, where the picture holds both.
The dummies prove the tests can fail: a tile with a slope laid plainly side by side must give a SEAM;
the working reference with its five groups of paving laid mirrored in one layer (the lattice the builder
faulted by eye) must give a REPEAT, and so must the kept base in one layer alone (the four-fold figure
the builder saw where four tiles meet: why the base lies in two layers). No clock, no random number.
"""
import hashlib, json, math, os, sys
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
PART = os.path.join(ROOT, 'assets-src', 'floor-la1')
REFERENCE = os.path.join(ROOT, 'references', 'working', 'Dusk Knight - Working - Floor LA1 Borderland Keep flat calm - take 2 - 1254x1254.png')

SEAM_TOL = 1.10
# with the decals on: the share of all the picture's lines a tile line must not read above (PICK, mine: no plan or kit line gives it)
SEAM_RANK = 0.99
# PICK of the floors' builder: the shared contrast above which a mirrored or repeated shape is seen at game
# size, in L*. Set between the readings it was calibrated on (readings.json, "calibration"): the kept base
# (take 9, crisper than take 5 and so louder in every reading) in its two layers, where the builder's eye finds
# no mirror line (0.65 to 1.61 over the four windows; the readings above 1.5 are of kind "period", two strips
# a whole period apart at the two far edges of a phone's window), and pictures where it does: the same base in
# one layer alone (2.49), takes not kept in one layer (1.8, 2.1, 2.3) and the working reference laid mirrored
# (2.2). It was 1.55 for take 5 (FLOOR 3c210fda).
# No plan or kit line gives this number (work/reports/floors_builder.md).
LOUD = 1.75
STRIP_L = 2.0; FINE_L = 0.08; BROAD_L = 1.0

def sha(path): return hashlib.sha256(open(path, 'rb').read()).hexdigest()

def lstar(rgb):
    return cv2.cvtColor(np.ascontiguousarray(rgb[..., :3], dtype=np.float32) / 255.0, cv2.COLOR_RGB2LAB)[..., 0]

_cache = {}
def frame(name, pack_alpha=True):
    key = (name, pack_alpha)
    if key not in _cache:
        im = np.asarray(Image.open(os.path.join(PART, name.split('/')[-1] + '.png')).convert('RGBA')).astype(np.float32)
        if pack_alpha and name.split('/')[-1] != 'base':
            im[..., 3] = np.clip((im[..., 3] - 12.0) / (236.0 - 12.0), 0, 1) * 255.0
        _cache[key] = im
    return _cache[key]

def draw(lay, base=None, mirrored=True, with_decals=True, layers=None):
    """The picture of one layout: float RGB, height by width. `layers`: the base's layers (the layout's own)."""
    W, H, ppl, cx, cy = lay['width'], lay['height'], lay['pxPerL'], lay['cx'], lay['cy']
    tile = frame('base')[..., :3] if base is None else base
    T = lay['tileL']
    xs = cx + (np.arange(W) + 0.5 - W / 2) / ppl
    ys = cy + (np.arange(H) + 0.5 - H / 2) / ppl
    def tex(v, n):
        i = np.floor(v / T); u = v / T - i
        if mirrored: u = np.where(i.astype(np.int64) & 1, 1 - u, u)
        return np.clip(u * n - 0.5, 0, n - 1).astype(np.float32)
    out = None
    for layer in (lay['layers'] if layers is None else layers):
        mx, my = np.meshgrid(tex(xs - layer['ox'], tile.shape[1]), tex(ys - layer['oy'], tile.shape[0]))
        got = cv2.remap(tile, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        out = got if out is None else got * layer['alpha'] + out * (1 - layer['alpha'])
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
    return out

def edges(lay, layers=None):
    """The tile edges of every layer inside the picture: (pixel columns, pixel rows), each the first pixel after the edge."""
    W, H, ppl, cx, cy, T = lay['width'], lay['height'], lay['pxPerL'], lay['cx'], lay['cy'], lay['tileL']
    def lines(c, n, o):
        lo, hi = c - n / 2 / ppl, c + n / 2 / ppl
        return [int(round((k * T + o - c) * ppl + n / 2)) for k in range(math.ceil((lo - o) / T), math.floor((hi - o) / T) + 1)]
    ls = lay['layers'] if layers is None else layers
    return (sorted({x for l in ls for x in lines(cx, W, l['ox']) if 16 < x < W - 16}),
            sorted({y for l in ls for y in lines(cy, H, l['oy']) if 16 < y < H - 16}))

def seam(img, lay, layers=None, by='median'):
    """by 'median': a tile line may read no more than SEAM_TOL times the picture's median line (the base alone, an even
    field). by 'rank': with the decals on, a line that a decal crosses reads above the median as any such line does, so a
    tile line is held instead to the picture's own spread: no more than the reading that SEAM_RANK of all lines stay under."""
    L = lstar(img); B = cv2.GaussianBlur(L, (0, 0), 15)
    out = {'pass': True, 'lines': 0}
    for axis, at in ((1, edges(lay, layers)[0]), (0, edges(lay, layers)[1])):
        l, b = (L, B) if axis == 1 else (L.T, B.T)
        fine = np.abs(np.diff(l, axis=1)).mean(0)  # fine[x]: between column x and x + 1
        cs = np.cumsum(np.pad(b, ((0, 0), (1, 0))), axis=1)
        n = b.shape[1]; x = np.arange(8, n - 8)
        coarse = np.zeros(n); coarse[x] = np.abs((cs[:, x] - cs[:, x - 8]) / 8 - (cs[:, x + 8] - cs[:, x]) / 8).mean(0)  # coarse[x]: bands either side of column x's left edge
        for e in at:
            # the edge lies between column e - 1 and column e; a pixel's rounding either way is read too
            f = float(max(fine[e - 2: e + 1])); c = float(max(coarse[e - 1: e + 2]))
            if by == 'rank':
                # every line read as the tile line is: the largest of its three neighbours
                f3 = np.maximum.reduce([fine[8: n - 11], fine[9: n - 10], fine[10: n - 9]]); c3 = np.maximum.reduce([coarse[8: n - 10], coarse[9: n - 9], coarse[10: n - 8]])
                fm = float(np.quantile(f3, SEAM_RANK)); cm = float(np.quantile(c3, SEAM_RANK))
                ok = f <= fm and c <= cm
            else:
                fm = float(np.median(fine[8: n - 9])); cm = float(np.median(coarse[8: n - 8]))
                ok = f <= fm * SEAM_TOL and c <= cm * SEAM_TOL
            out['lines'] += 1; out['pass'] = out['pass'] and ok
            out.setdefault('worst', []).append({'axis': 'x' if axis == 1 else 'y', 'at': e, 'fine': round(f, 3), 'fine_else': round(fm, 3), 'coarse': round(c, 3), 'coarse_else': round(cm, 3), 'pass': ok})
    return out

def shapes(img, ppl):
    """Lightness with only the shapes an eye picks at game size left in it: between FINE_L and BROAD_L."""
    L = lstar(img)
    return cv2.GaussianBlur(L, (0, 0), FINE_L * ppl) - cv2.GaussianBlur(L, (0, 0), BROAD_L * ppl)

def repeat(img, lay, layers=None):
    ppl, T = lay['pxPerL'], lay['tileL']
    S = shapes(img, ppl); n = int(STRIP_L * ppl); per = 2 * T * ppl
    out = {'pass': True, 'lines': 0, 'loudest': 0.0, 'readings': []}
    for axis, at in ((1, edges(lay, layers)[0]), (0, edges(lay, layers)[1])):
        s = S if axis == 1 else S.T
        for e in at:
            k = min(n, e, s.shape[1] - e)
            if k < ppl: continue  # less than 1 L on a side: no strip to compare
            a, b = s[:, e - k: e], s[:, e: e + k][:, ::-1]
            shared = float(np.sqrt(np.mean(((a + b) / 2) ** 2) - np.mean((a + b) / 2) ** 2)) if a.size else 0.0
            # what the two strips share beyond what two strangers would: the shared part less the differing part
            differ = float(np.sqrt(np.mean(((a - b) / 2) ** 2)))
            loud = max(0.0, shared - differ)
            out['lines'] += 1; out['loudest'] = max(out['loudest'], loud)
            out['readings'].append({'kind': 'mirror', 'axis': 'x' if axis == 1 else 'y', 'at': e, 'shared': round(shared, 3), 'differ': round(differ, 3), 'loud': round(loud, 3)})
        k = int(s.shape[1] - per)
        if k >= ppl:  # the picture holds a strip and its own repeat one period on
            a, b = s[:, :k], s[:, s.shape[1] - k:]
            shared = float(np.std((a + b) / 2)); differ = float(np.sqrt(np.mean(((a - b) / 2) ** 2)))
            loud = max(0.0, shared - differ)
            out['lines'] += 1; out['loudest'] = max(out['loudest'], loud)
            out['readings'].append({'kind': 'period', 'axis': 'x' if axis == 1 else 'y', 'width_px': k, 'shared': round(shared, 3), 'differ': round(differ, 3), 'loud': round(loud, 3)})
    out['loudest'] = round(out['loudest'], 3); out['pass'] = out['loudest'] <= LOUD
    return out

def main():
    out_dir = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else None
    layouts = json.load(open(os.path.join(HERE, 'layouts.json')))
    res = {'made_by': 'tests/world/floors/floor_pixels.py', 'layouts_sha256': sha(os.path.join(HERE, 'layouts.json')),
           'frames_sha256': {n: sha(os.path.join(PART, n)) for n in sorted(os.listdir(PART)) if n.endswith('.png')},
           'tolerances': {'seam': SEAM_TOL, 'seam_rank_with_decals': SEAM_RANK, 'loud_Lstar': LOUD, 'strip_L': STRIP_L, 'fine_L': FINE_L, 'broad_L': BROAD_L},
           'floor': {}, 'dummies': {}, 'calibration': {}}
    if out_dir: os.makedirs(out_dir, exist_ok=True)
    ok = True
    for name, lay in layouts['layouts'].items():
        base_only = draw(lay, with_decals=False); full = draw(lay)
        s = seam(base_only, lay); s2 = seam(full, lay, by='rank'); r = repeat(full, lay); r0 = repeat(base_only, lay)
        res['floor'][name] = {'seam_base_alone': {k: s[k] for k in ('pass', 'lines')}, 'seam_lines': s.get('worst', []),
                              'seam_with_decals': {k: s2[k] for k in ('pass', 'lines')}, 'seam_with_decals_lines': s2.get('worst', []),
                              'repeat': {k: r[k] for k in ('pass', 'lines', 'loudest')}, 'repeat_lines': r['readings'],
                              'repeat_base_alone': {k: r0[k] for k in ('pass', 'lines', 'loudest')}}
        ok = ok and s['pass'] and s2['pass'] and r['pass'] and r0['pass']
        if out_dir:
            Image.fromarray(np.clip(full + 0.5, 0, 255).astype(np.uint8)).save(os.path.join(out_dir, f'{name}.png'))
            if lay['quality'] == 'high': Image.fromarray(np.clip(base_only + 0.5, 0, 255).astype(np.uint8)).save(os.path.join(out_dir, f'{name}-base-alone.png'))
    # The dummies, at a layout with the camera where four tiles of the first layer meet, each in one layer alone.
    first = next(l for n, l in layouts['layouts'].items() if l['cx'] == 0 and l['cy'] == 0)
    one = first['layers'][:1]
    n = frame('base').shape[0]
    slope = np.tile(np.linspace(70, 150, n, dtype=np.float32)[None, :, None], (n, 1, 3))
    d1 = seam(draw(first, base=slope, mirrored=False, with_decals=False, layers=one), first, one)
    ref = np.asarray(Image.open(REFERENCE).convert('RGB')).astype(np.float32)
    d2 = repeat(draw(first, base=ref, with_decals=False, layers=one), first, one)
    d3 = repeat(draw(first, with_decals=False, layers=one), first, one)
    d4 = seam(draw(first, mirrored=False, with_decals=False, layers=one), first, one)
    d5 = seam(draw(first, mirrored=False, layers=one), first, one, by='rank')
    res['dummies'] = {'slope laid plainly: a seam must be found': {'found': not d1['pass'], 'lines': d1.get('worst', [])[:1]},
                      'working reference laid mirrored in one layer: a repeat must be found': {'found': not d2['pass'], 'loudest': d2['loudest']},
                      'the kept base in one layer alone: a repeat must be found': {'found': not d3['pass'], 'loudest': d3['loudest']},
                      'the kept base laid plainly, not mirrored (for the record, no demand)': {'seam_found': not d4['pass'], 'lines': d4.get('worst', [])[:2]},
                      'the kept base laid plainly, not mirrored, the decals on, read by rank: a seam must be found': {'found': not d5['pass'], 'lines': d5.get('worst', [])[:2]}}
    res['calibration'] = {'the base in its two layers, loudest of all layouts': max(v['repeat_base_alone']['loudest'] for v in res['floor'].values()),
                          'the base in one layer alone': d3['loudest'], 'working reference mirrored in one layer': d2['loudest'],
                          'takes not kept, one layer alone (read once on Dec 3, 2026, files not in the repo)': {'base take 2': 1.469, 'base take 6': 1.805, 'base take 4': 2.089, 'base take 1': 2.332},
                          'LOUD': LOUD}
    ok = ok and (not d1['pass']) and (not d2['pass']) and (not d3['pass']) and (not d5['pass'])
    res['pass'] = bool(ok)
    json.dump(res, open(os.path.join(HERE, 'readings.json'), 'w'), indent=1); open(os.path.join(HERE, 'readings.json'), 'a').write('\n')
    print('floor_pixels:', 'pass' if ok else 'FAIL')
    for name, v in res['floor'].items(): print(' ', name, 'seam', v['seam_base_alone'], 'repeat', v['repeat'], 'base alone', v['repeat_base_alone']['loudest'])
    print('  dummies', json.dumps(res['dummies'])[:900])
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    main()
