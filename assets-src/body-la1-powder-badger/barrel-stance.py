#!/usr/bin/env python3
"""Measures, for the keys of the stronger form in which the great barrel stands on the ground (barrel-tell-2, -3, -4),
the BARREL's own columns on the tool's sheet: the last run of columns, left to right, in which the key's paint
reaches within NEAR px of the key's lowest row (he stands left of the barrel in the three keys, and his boots are
the runs before it). keys.json `stance` holds these numbers; cut-keys.py lays the middle of them on the key's
ground point, where the set barrel piece (body-la1-great-barrel) is laid from the tick the wind-up ends.

Run: python3 assets-src/body-la1-powder-badger/barrel-stance.py [--check]
Prints the numbers as JSON; with --check it fails where keys.json holds others. Reads no clock, no random number.
"""
import json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ALPHA_MIN = 40      # paint, as cut-keys.py reads it
NEAR = 10           # px above the key's lowest row that still stand on the ground
GAP = 3             # two columns of ground further apart than this are of two runs
ISLAND_MIN = 40     # a run of painted columns narrower than this is no figure
KEYS = {'t2_barrela.png': {2: 'barrel-tell-2'}, 't3_barrelb.png': {1: 'barrel-tell-3', 2: 'barrel-tell-4'}}   # sheet: the figure's place, from 0 at the left (0 is the scale figure)


def runs(cols, gap):
    out, start, last = [], cols[0], cols[0]
    for x in cols[1:]:
        if x > last + gap:
            out.append((int(start), int(last)))
            start = x
        last = x
    out.append((int(start), int(last)))
    return out


def main():
    found = {}
    for sheet, keys in KEYS.items():
        a = np.array(Image.open(os.path.join(HERE, 'original', sheet)).convert('RGBA'))[:, :, 3] > ALPHA_MIN
        low = np.array([np.where(a[:, x])[0].max() if a[:, x].any() else -1 for x in range(a.shape[1])])
        islands = [r for r in runs(np.where(a.any(axis=0))[0], 1) if r[1] - r[0] >= ISLAND_MIN]
        for place, name in keys.items():
            x0, x1 = islands[place]
            seg = low[x0:x1 + 1]
            ground = runs(np.where(seg >= seg.max() - NEAR)[0] + x0, GAP)
            if len(ground) < 2:
                raise SystemExit(f'{name}: one run of ground alone: no barrel beside his boots')
            found[name] = list(ground[-1])
    print(json.dumps(found))
    if '--check' in sys.argv:
        held = json.load(open(os.path.join(HERE, 'keys.json')))['stance']
        for name, cols in found.items():
            if held.get(name) != cols:
                raise SystemExit(f'{name}: keys.json holds {held.get(name)}, the sheet gives {cols}')
        print('keys.json holds these numbers')


if __name__ == '__main__':
    main()
