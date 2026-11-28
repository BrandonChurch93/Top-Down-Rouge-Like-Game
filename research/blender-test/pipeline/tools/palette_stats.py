"""Colour statistics of painted vs rendered figure at game size (system python3).
    python3 tools/palette_stats.py out/x/E_03.png [more frames...]  [--refs refs/knight_0.png,...]
Classifies opaque pixels by hue/sat/value into material classes and prints value percentiles (10/30/50/70/90) and
mean colour per class, painted first, then rendered. Also prints, per class, the colours at those percentiles."""
import sys, os, colorsys
import numpy as np
from PIL import Image
K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[1:]
refs = [os.path.join(K, 'refs', 'knight_%d.png' % i) for i in range(6)]
if '--refs' in args:
    refs = args[args.index('--refs') + 1].split(','); args = args[:args.index('--refs')]

def load(p, h=128):
    im = Image.open(p).convert('RGBA'); bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    im = im.crop(bb); s = h / im.height
    return np.array(im.resize((round(im.width * s), h), Image.LANCZOS)).astype(np.float32) / 255

def classify(a):
    m = a[..., 3] > 0.9; rgb = a[..., :3][m]
    mx = rgb.max(1); mn = rgb.min(1); v = mx; s = (mx - mn) / np.maximum(mx, 1e-4)
    r, g, b = rgb.T
    h = np.zeros_like(v)
    d = np.maximum(mx - mn, 1e-4)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6.0
    cls = np.full(len(v), 'other', dtype=object)
    cls[(v < 0.16)] = 'ink/black'
    rest = v >= 0.16
    cls[rest & (s < 0.22)] = 'steel'
    cls[rest & (s >= 0.22) & (h > 0.085) & (h < 0.20)] = 'gold'
    red = rest & (s >= 0.22) & ((h < 0.035) | (h > 0.93))
    cls[red] = 'red cloth'
    brown = rest & (s >= 0.22) & (h >= 0.035) & (h <= 0.085)
    cls[brown] = 'brown horse'
    return cls, rgb, v

def report(name, arrs):
    cls = []; rgb = []; v = []
    for a in arrs:
        c, r, vv = classify(a); cls.append(c); rgb.append(r); v.append(vv)
    cls = np.concatenate(cls); rgb = np.concatenate(rgb); v = np.concatenate(v)
    print('==', name, 'opaque px', len(v))
    for k in ['ink/black', 'steel', 'gold', 'red cloth', 'brown horse', 'other']:
        m = cls == k
        if not m.any(): continue
        o = np.argsort(v[m]); rr = rgb[m][o]
        pc = [rr[min(len(rr) - 1, int(len(rr) * q))] for q in (0.1, 0.3, 0.5, 0.7, 0.9)]
        print('  %-12s %5.1f%%  value p10..p90 %s  cols %s' % (k, 100 * m.mean(),
              ' '.join('%.2f' % x for x in np.percentile(v[m], [10, 30, 50, 70, 90])),
              ' '.join('#%02x%02x%02x' % tuple((c * 255).astype(int)) for c in pc)))

report('PAINTED', [load(p) for p in refs])
report('RENDERED', [load(p) for p in args])
