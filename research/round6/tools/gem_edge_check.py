#!/usr/bin/env python3
"""Gem dark-edge check on a floor (PIL and numpy only).

usage, from the repo root:
  python3 research/round6/tools/gem_edge_check.py SHOT FLOOR OUT.jpg [SCALE] [EDGE_PX]
  SHOT   a game shot with gems (cyan diamonds: hue 175-215 deg, saturation > 0.45, value > 0.6)
  FLOOR  the land's floor picture (backdrop)
  SCALE  resize of the gem cut-outs (default 1.383 = 96.4 / 69.7 px per L, the labelled SC8-1 card, 1230 px wide, to upright phone; give SCALE for any other shot)
  EDGE_PX  dark edge width in device px (default 3 = 1 pt at 3x)
Cuts each gem out of SHOT, lays it on FLOOR twice (as drawn, and with a dark edge #141018),
and prints for each: the median luminance ratio (WCAG relative luminance) of gem body to the
floor ring just outside it, and of the edge ring to that floor ring. Pass: edge ratio >= 3:1
(WCAG 2.1 SC 1.4.11 non-text contrast) for every gem. The edge colour #141018 is fixed in the script and is not the danger colour; that is not tested here.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

EDGE_RGB = (20, 16, 24)


def rel_lum(rgb):
    c = np.asarray(rgb, float) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return c[..., 0] * 0.2126 + c[..., 1] * 0.7152 + c[..., 2] * 0.0722


def ratio(a, b):
    return (max(a, b) + 0.05) / (min(a, b) + 0.05)


def grow(mask, px):
    im = Image.fromarray((mask * 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.MaxFilter(2 * px + 1))) > 127


def gems(shot):
    hsv = np.asarray(Image.fromarray(shot).convert('HSV')).astype(float)
    h = hsv[..., 0] * 360 / 255; s = hsv[..., 1] / 255; v = hsv[..., 2] / 255
    m = (h > 175) & (h < 215) & (s > 0.45) & (v > 0.6)
    from collections import deque
    seen = np.zeros_like(m); out = []
    H, W = m.shape
    for y, x in zip(*np.where(m)):
        if seen[y, x]:
            continue
        q = deque([(y, x)]); seen[y, x] = True; pts = []
        while q:
            cy, cx = q.popleft(); pts.append((cy, cx))
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < H and 0 <= nx < W and m[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True; q.append((ny, nx))
        ys, xs = zip(*pts)
        hh, ww = max(ys) - min(ys) + 1, max(xs) - min(xs) + 1
        if 12 <= len(pts) <= 400 and 0.8 <= hh / ww <= 4:  # gems are upright crystals; drops thin bar lines
            out.append((min(ys), max(ys) + 1, min(xs), max(xs) + 1, pts))
    return out


def main():
    shot = np.asarray(Image.open(sys.argv[1]).convert('RGB'))
    floor = Image.open(sys.argv[2]).convert('RGB')
    out = sys.argv[3]
    scale = float(sys.argv[4]) if len(sys.argv) > 4 else 96.4 / 69.7
    edge = int(sys.argv[5]) if len(sys.argv) > 5 else 3
    found = gems(shot)
    pad = edge + 6
    tiles = []; rows = []
    for i, (y0, y1, x0, x1, pts) in enumerate(found):
        m = np.zeros((y1 - y0, x1 - x0), bool)
        for py, px in pts:
            m[py - y0, px - x0] = True
        m = np.asarray(Image.fromarray(m).filter(ImageFilter.MaxFilter(3))) > 0  # close tiny holes
        crop = shot[y0:y1, x0:x1]
        w, h = max(1, round(m.shape[1] * scale)), max(1, round(m.shape[0] * scale))
        crop = np.asarray(Image.fromarray(crop).resize((w, h), Image.LANCZOS))
        m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((w, h))) > 127
        T = np.zeros((h + 2 * pad, w + 2 * pad), bool); T[pad:pad + h, pad:pad + w] = m
        C = np.zeros(T.shape + (3,), np.uint8); C[pad:pad + h, pad:pad + w] = crop
        fx = 200 + (i * 37) % (floor.width - 400); fy = 200 + (i * 53) % (floor.height - 400)
        bg = np.asarray(floor.crop((fx, fy, fx + T.shape[1], fy + T.shape[0])))
        before = bg.copy(); before[T] = C[T]
        ring_e = grow(T, edge) & ~T
        after = before.copy(); after[ring_e] = EDGE_RGB
        ring_f = grow(T, edge + 4) & ~grow(T, edge)
        lf = np.median(rel_lum(bg[ring_f])); lg = np.median(rel_lum(C[T])); le = np.median(rel_lum(after[ring_e]))
        rows.append((ratio(lg, lf), ratio(le, lf)))
        tiles.append((before, after))
    print(f'gems found: {len(rows)}; scale {scale:.3f}; edge {edge} px')
    b = np.array([r[0] for r in rows]); a = np.array([r[1] for r in rows])
    print(f'as drawn, gem body to floor: median {np.median(b):.2f}:1, min {b.min():.2f}:1')
    print(f'with edge, edge ring to floor: median {np.median(a):.2f}:1, min {a.min():.2f}:1')
    print('PASS' if a.min() >= 3.0 else 'FAIL')
    # proof plate: top row as drawn, bottom row with edge, each tile shown 4x
    tw = max(t[0].shape[1] for t in tiles); th = max(t[0].shape[0] for t in tiles)
    n = min(len(tiles), 12)
    P = Image.new('RGB', (n * tw * 4, 2 * th * 4), (0, 0, 0))
    for i in range(n):
        for r in range(2):
            t = Image.fromarray(tiles[i][r]).resize((tiles[i][r].shape[1] * 4, tiles[i][r].shape[0] * 4), Image.NEAREST)
            P.paste(t, (i * tw * 4, r * th * 4))
    P.save(out, quality=90)


if __name__ == '__main__':
    if len(sys.argv) < 4:
        print(__doc__); sys.exit(2)
    main()
