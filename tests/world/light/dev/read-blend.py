#!/usr/bin/env python3
"""In which colour space the light is multiplied over the floor, read from two stills of one state (the lead's
fb38: "linear or sRGB as measured"; kit/04-LOOK.md section 5).

  python3 tests/world/light/dev/read-blend.py <FACTS.json of light-still.mjs> <window> [--json <file>]

The stills must be made with a look whose ambient light is UNDER white (an offer: --look of light-still.mjs), or
there is nothing to read. In a part of the picture far from every light (the corner that lies farthest from the
knight), every pixel of the lit still is set against the same pixel of the still as today:
  - multiplied in the pictures' own bytes (sRGB):  lit = today * t          (t: the table's byte over 255)
  - multiplied in linear light:                    lit = srgb(linear(today) * t)
and the share of pixels each form holds within one of 255 is printed. It reads, and decides nothing.
"""
import json, os, sys
import numpy as np
from PIL import Image

SIDE = 240     # the side of the corner read, in px (of this reader)
MIN_BYTE = 40  # darker pixels are left out: a ratio of small numbers says little


def lin(c):
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def srgb(l):
    return 255.0 * np.where(l <= 0.0031308, l * 12.92, 1.055 * np.power(np.maximum(l, 0), 1 / 2.4) - 0.055)


def main():
    argv = sys.argv[1:]
    js = None
    if '--json' in argv:
        i = argv.index('--json'); js = argv[i + 1]; del argv[i:i + 2]
    if len(argv) < 2:
        print(__doc__); sys.exit(2)
    facts = json.load(open(argv[0])); win = facts['windows'][argv[1]]
    d = os.path.dirname(argv[0])
    a = np.asarray(Image.open(os.path.join(d, win['stills']['today']['file'])).convert('RGB')).astype(float)
    b = np.asarray(Image.open(os.path.join(d, win['stills']['light']['file'])).convert('RGB')).astype(float)
    look = facts['look']
    t = np.round(np.minimum(np.array(look['ambient']) * np.array(look['grade']), 1) * 255)
    if (t >= 255).all():
        print('the ambient light times the grade is white: nothing to read; hand light-still.mjs a look under white'); sys.exit(1)
    out = {'made': 'python3 tests/world/light/dev/read-blend.py', 'window': argv[1], 'table_bytes_far_from_lights': [int(v) for v in t], 'corners': []}
    h, w = a.shape[:2]
    for name, ys, xs in (('upper left', slice(0, SIDE), slice(0, SIDE)), ('upper right', slice(0, SIDE), slice(w - SIDE, w)),
                         ('lower left', slice(h - SIDE, h), slice(0, SIDE)), ('lower right', slice(h - SIDE, h), slice(w - SIDE, w))):
        ra, rb = a[ys, xs].reshape(-1, 3), b[ys, xs].reshape(-1, 3)
        m = ra.min(axis=1) >= MIN_BYTE
        ra, rb = ra[m], rb[m]
        as_bytes = np.round(ra * t / 255)
        as_linear = np.round(srgb(lin(ra) * (t / 255)))
        row = {'corner': name, 'pixels': int(m.sum()), 'median_lit_over_today': [round(float(v), 4) for v in np.median(rb / ra, axis=0)],
               'held_as_bytes': round(float((np.abs(as_bytes - rb).max(axis=1) <= 1).mean()), 4),
               'held_as_linear': round(float((np.abs(as_linear - rb).max(axis=1) <= 1).mean()), 4)}
        out['corners'].append(row)
        print(f"{name}: {row['pixels']} px; lit over today, median r g b {row['median_lit_over_today']} (the table: {[round(float(v) / 255, 4) for v in t]}); held within 1 of 255 as bytes multiplied: {row['held_as_bytes']}, as linear light multiplied: {row['held_as_linear']}")
    if js:
        with open(js, 'w') as f:
            json.dump(out, f, indent=1); f.write('\n')


main()
