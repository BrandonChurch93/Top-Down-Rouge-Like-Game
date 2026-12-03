#!/usr/bin/env python3
"""tests/world/floors/dev/twice.py: what of the painted floor fills pixels twice (the lead's order of Dec 3,
2026, 4:34 AM MT). The base in its one layer fills every pixel of the window once (and the box under it once
more, in one flat colour). Over it every decal is a picture with clear room round its paint, and the card
fills the whole of its box, clear or not. From tests/world/floors/layouts.json (the layouts the painter
gives, written by the floor's test): for each window, how many times over the window's pixels the boxes of
the wear and of the other decals are filled, and the share of the window under at least one such box.

  python3 tests/world/floors/dev/twice.py        prints one line a window; a measure, never a rule
"""
import json, math, os
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
D = 4   # the count is taken on a grid of every fourth pixel

def main():
    layouts = json.load(open(os.path.join(HERE, '..', 'layouts.json')))['layouts']
    for lay in (layouts.values() if isinstance(layouts, dict) else layouts):
        if lay['quality'] != 'high' or (lay['cx'], lay['cy']) != (0, 0): continue
        W, H, k = lay['width'], lay['height'], lay['pxPerL']
        w, h = W // D, H // D
        fills = {'wear': np.zeros((h, w)), 'other': np.zeros((h, w))}
        n = {'wear': 0, 'other': 0}
        for p in lay['parts']:
            name = p['frame'].split('/')[-1]
            if name == 'base': continue
            kind = 'wear' if name.startswith('wear') else 'other'
            c, s = math.cos(p['rot']), math.sin(p['rot'])
            hx, hy = abs(p['sx']) / 2, abs(p['sy']) / 2
            pts = []
            for ux, uy in ((-hx, -hy), (hx, -hy), (hx, hy), (-hx, hy)):
                x, y = p['x'] + ux * c - uy * s, p['y'] + ux * s + uy * c
                pts.append((((x - lay['cx']) * k + W / 2) / D, ((y - lay['cy']) * k + H / 2) / D))
            m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon(pts, fill=1)
            fills[kind] += np.asarray(m); n[kind] += 1
        both = fills['wear'] + fills['other']
        print(f"twice: {lay['window']} {W}x{H}: wear {n['wear']} boxes, filled {fills['wear'].mean():.3f} times the window; "
              f"other decals {n['other']} boxes, {fills['other'].mean():.3f} times; under at least one box {(both > 0).mean():.3f} of the window; "
              f"under two or more {(both > 1).mean():.3f}")

if __name__ == '__main__':
    main()
