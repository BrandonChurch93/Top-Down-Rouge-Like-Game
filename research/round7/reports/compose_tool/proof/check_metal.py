#!/usr/bin/env python3
"""A second, separate check of the tool's own measures: finds every block that is not the magenta ground in a
metal-only render (scipy) and prints its box in pt next to the layout box the measures file gives.
Usage: python3 proof/check_metal.py out/pause_upright_phone      (needs numpy, scipy, pillow)"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage
for stem in sys.argv[1:]:
    d = json.load(open(stem + '_measures.json')); s = d['px_per_pt']
    a = np.asarray(Image.open(stem + '_metal.png').convert('RGB')).astype(int)
    ground = (abs(a[:, :, 0] - 255) < 40) & (a[:, :, 1] < 40) & (abs(a[:, :, 2] - 255) < 40)
    lab, k = ndimage.label(~ground)
    blobs = [(sl[1].start/s, sl[0].start/s, (sl[1].stop - sl[1].start)/s, (sl[0].stop - sl[0].start)/s) for sl in ndimage.find_objects(lab)]
    blobs = [b for b in blobs if b[2] > 5 and b[3] > 5]
    print(f'{stem}: {len(blobs)} blocks of metal, {len(d["controls"])} controls in the measures file')
    for c in d['controls']:
        b = min(blobs, key=lambda o: abs(o[0] - c['box'][0]) + abs(o[1] - c['box'][1]))
        print(f'   {c["name"]:14s} {c["role"]:10s} layout {c["box"]}   found x {b[0]:.2f} y {b[1]:.2f} w {b[2]:.2f} h {b[3]:.2f} pt')
