#!/usr/bin/env python3
"""Lord phase checks, PIL and numpy only.

usage, from the repo root:
  python3 research/round6/tools/lord_phase_check.py outline A.png B.png [--vs I | --vs II]
                                            # outline overlap of two phase cut-outs
  python3 research/round6/tools/lord_phase_check.py danger A.png [...]
                                            # same window as danger_check.py; use danger_check.py
                                            # for the plan's test (--exclude, --recolour)

Cut-outs: RGBA with a transparent ground, one body a picture. An opaque picture on a flat ground
is cut by colour distance (> 22 in RGB) from the median of its four 20 px corners. A sheet of
several bodies is cut to one with a box in the sheet's own pixels, written PATH@x0,y0,x1,y1
(left, top, right, bottom); without the box the whole sheet is measured as one body, with a note.

outline: each body mask is scaled to the upright-phone lord size (long side of the first
cut-out = 2.20 L x 96.4 px = 212 px; the second is scaled to the same body area), centred on
its centroid, and scored as intersection over union. The better of plain and mirrored wins,
because a lord's facing is mirrored in game. 1.00 = the same outline.
outline pass lines (ENEMIES-lords.md, Phase outlines): phase III vs II at most 0.64; phase II or
III vs phase I at most 0.72. Pass --vs I (the other picture is phase I) or --vs II (phase III
against phase II) to print the verdict; without --vs only the overlap is printed. The overlap is
rounded to two places before the test, because the lines were set from rounded figures.

danger: a body pixel (alpha > 127) is danger colour if its CIELAB distance (dE76) is under 20
from any of the default palette's coloured layers in GAME-PLAN-settings.md section 3
(#CD2449 core stroke, #E63962 fill); pass at most 0.10% of body pixels. The same count for the
red_green and blue_yellow palettes is printed too. The Round 5 README's rough window
(hue 300 to 5 deg, saturation over 0.35) is printed for comparison only.
"""
import re
import sys
import numpy as np
from PIL import Image

PAL = {'default': ['#CD2449', '#E63962'],          # core stroke and fill; the body test
       'red_green': ['#1A75FF', '#2E86FF'],         # printed for information only
       'blue_yellow': ['#E03A14', '#F05024']}
DANGER_MAX_PCT = 0.10    # GAME-PLAN-settings.md section 3, body test
OUT_III_II_MAX = 0.64    # ENEMIES-lords.md, Phase outlines
OUT_VS_I_MAX = 0.72
DE_MAX = 20.0
PX_PER_L = 96.4
LORD_L = 2.20

def split_box(spec):
    """PATH or PATH@x0,y0,x1,y1 -> (path, box or None). The box is in the picture's own pixels."""
    m = re.fullmatch(r'(.+)@(\d+),(\d+),(\d+),(\d+)', spec)
    return (m.group(1), tuple(int(v) for v in m.groups()[1:])) if m else (spec, None)

def sheet_note(path, body):
    """Say so on stderr when the largest connected piece is under 0.6 of the body pixels (a sheet)."""
    h, w = body.shape
    k = max(1, max(h, w) // 200)
    m = body[::k, ::k]
    seen = np.zeros_like(m); best = 0; H, W = m.shape
    for y0, x0 in zip(*np.where(m)):
        if seen[y0, x0]: continue
        st = [(y0, x0)]; seen[y0, x0] = True; n = 0
        while st:
            y, x = st.pop(); n += 1
            for yy in (y - 1, y, y + 1):
                for xx in (x - 1, x, x + 1):
                    if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not seen[yy, xx]:
                        seen[yy, xx] = True; st.append((yy, xx))
        best = max(best, n)
    if m.any() and best < 0.6 * m.sum():
        print('note: %s looks like more than one body (largest piece under 0.6 of the body pixels); '
              'if it is a sheet, give one body as PATH@x0,y0,x1,y1' % path, file=sys.stderr)

def load(path):
    path, box = split_box(path)
    im = Image.open(path).convert('RGBA')
    if box: im = im.crop(box)
    a = np.asarray(im).astype(np.float64)
    alpha = a[:, :, 3]
    if (alpha < 128).mean() < 0.02:  # opaque: cut from the flat ground
        rgb = a[:, :, :3]
        c = np.concatenate([rgb[:20, :20].reshape(-1, 3), rgb[:20, -20:].reshape(-1, 3),
                            rgb[-20:, :20].reshape(-1, 3), rgb[-20:, -20:].reshape(-1, 3)])
        bg = np.median(c, 0)
        alpha = np.where(np.sqrt(((rgb - bg) ** 2).sum(2)) > 22, 255.0, 0.0)
    sheet_note(path, alpha > 127)
    return a[:, :, :3], alpha > 127

def to_lab(rgb):
    c = rgb / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)

def hexrgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)

def mask_scaled(mask, scale):
    ys, xs = np.where(mask)
    m = mask[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h, w = m.shape
    im = Image.fromarray((m * 255).astype(np.uint8)).resize(
        (max(1, round(w * scale)), max(1, round(h * scale))), Image.BILINEAR)
    return np.asarray(im) > 127

def centred(m, size=700):
    can = np.zeros((size, size), bool)
    ys, xs = np.where(m)
    oy, ox = int(size / 2 - ys.mean()), int(size / 2 - xs.mean())
    can[oy:oy + m.shape[0], ox:ox + m.shape[1]] = m
    return can

def outline(pa, pb):
    _, ma = load(pa)
    _, mb = load(pb)
    ys, xs = np.where(ma)
    long_a = max(ys.max() - ys.min() + 1, xs.max() - xs.min() + 1)
    sa = LORD_L * PX_PER_L / long_a
    a = centred(mask_scaled(ma, sa))
    sb = np.sqrt(a.sum() / mb.sum())
    b = centred(mask_scaled(mb, sb))
    iou = lambda x, y: (x & y).sum() / (x | y).sum()
    return max(iou(a, b), iou(a, np.fliplr(b)))

def danger(path):
    rgb, m = load(path)
    px = rgb[m]
    lab = to_lab(px)
    out = {}
    for name, cols in PAL.items():
        d = np.min([np.sqrt(((lab - to_lab(hexrgb(c)[None])[0]) ** 2).sum(1)) for c in cols], 0)
        out[name] = (d < DE_MAX).mean() * 100
    mx, mn = px.max(1), px.min(1)
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-9), 0)
    r, g, b = px[:, 0], px[:, 1], px[:, 2]
    hue = np.degrees(np.arctan2(np.sqrt(3) * (g - b), 2 * r - g - b)) % 360
    out['readme_window'] = (((hue >= 300) | (hue <= 5)) & (s > 0.35)).mean() * 100
    return int(m.sum()), out

if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] not in ('outline', 'danger') or (sys.argv[1] == 'outline' and len(sys.argv) < 4):
        print(__doc__); sys.exit(2)
    if sys.argv[1] == 'outline':
        vs = None
        if '--vs' in sys.argv:
            vs = (sys.argv[sys.argv.index('--vs') + 1:] + [''])[0]
            if vs not in ('I', 'II'):
                print(__doc__); sys.exit(2)
        v = outline(sys.argv[2], sys.argv[3])
        line = ''
        if vs:
            lim = OUT_VS_I_MAX if vs == 'I' else OUT_III_II_MAX
            line = '  line %.2f  %s' % (lim, 'PASS' if round(v, 2) <= lim else 'FAIL')
        print('outline overlap %.2f  %s vs %s%s' % (v, sys.argv[2], sys.argv[3], line))
    else:
        for p in sys.argv[2:]:
            n, o = danger(p)
            print('%s  body px %d  default %.2f%% %s  (info: red_green %.2f%%  blue_yellow %.2f%%  README window %.2f%%)'
                  % (p, n, o['default'], 'PASS' if o['default'] <= DANGER_MAX_PCT else 'FAIL',
                     o['red_green'], o['blue_yellow'], o['readme_window']))
