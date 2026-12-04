#!/usr/bin/env python3
"""
THE RIM FRAMES OF A SHEET'S LOOK, A PROOF PACK ALONE (the lead's order of Dec 4, 2026, 1:26 AM MT, look (d) of the
aura's second sheet: `the gold added as light on his own layers only, STRONGEST AT HIS CONTOUR and falling inward
over about 0.08 L (a light inside his own outline: his alpha times one minus his blurred alpha ...)`).

No take and no painting: for every key of the rider and of the mount a frame `rim-<key>` is DERIVED from that
key's own alpha: white, its alpha = the key's alpha times twice (one minus the key's alpha blurred), cut at one.
The blur is a Gaussian of half the fall (FALL_L / 2 of the part's own pixels a L), so the light is whole at a
straight contour and next to nothing FALL_L inside it; a part thinner than that is lit through.

NOTHING OF THE GAME IS WRITTEN: the frames and a copy of the two part.json that names them go under
out/work/rider/rim-src/ (untracked), beside links to every other folder of assets-src/, and the pack is made by the
pack's own script from there:
    python3 assets-src/rider/rim-frames.py
    npm run art -- --src out/work/rider/rim-src --out out/work/rider/assets
The committed pack, assets-src/*/part.json and src/world/rider/rig.json are not touched. The painter lays a
`rim-<key>` only by the proof page's hand (src/world/rider/index.ts, `Gilt.inner`).
"""
import json
import os
import shutil
import sys

import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets-src')
OUT = os.path.join(ROOT, 'out', 'work', 'rider', 'rim-src')
PARTS = ('rider', 'mount-destrier')
# PICK, the sheet's own and no number of the game: the lead's `about 0.08 L`
FALL_L = float(sys.argv[1]) if len(sys.argv) > 1 else 0.08
TWICE, FULL = 2, 255


def rim_of(key, px):
    a = np.asarray(key.convert('RGBA').split()[3]).astype(float) / FULL
    soft = np.asarray(Image.fromarray((a * FULL).astype(np.uint8)).filter(ImageFilter.GaussianBlur(FALL_L / TWICE * px))).astype(float) / FULL
    v = a * np.clip(TWICE * (1 - soft), 0, 1)
    out = np.zeros(a.shape + (4,), np.uint8)
    out[..., 3] = np.round(v * FULL)
    out[..., :3][out[..., 3] > 0] = FULL
    return Image.fromarray(out, 'RGBA')


def main():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    made = 0
    for name in sorted(os.listdir(SRC)):
        folder = os.path.join(SRC, name)
        if not os.path.isdir(folder):
            continue
        if name not in PARTS:
            os.symlink(folder, os.path.join(OUT, name))
            continue
        there = os.path.join(OUT, name)
        os.makedirs(os.path.join(there, 'rim'))
        for sub in sorted(os.listdir(folder)):
            if sub != 'part.json':
                os.symlink(os.path.join(folder, sub), os.path.join(there, sub))
        part = json.load(open(os.path.join(folder, 'part.json')))
        px = part['size']['px']
        frames = []
        for f in part['frames']:
            frames.append(f)
            if not f['file'].startswith('keys/'):
                continue
            key = os.path.basename(f['file'])
            rim_of(Image.open(os.path.join(folder, f['file'])), px).save(os.path.join(there, 'rim', key))
            frames.append(dict(name='rim-' + f['name'], file='rim/' + key, anchor=f['anchor'], **{'from': f['from']}))
            made += 1
        part['frames'] = frames
        json.dump(part, open(os.path.join(there, 'part.json'), 'w'), indent=2)
    print(f'{made} rim frames, the fall {FALL_L} L, under {os.path.relpath(OUT, ROOT)}')


if __name__ == '__main__':
    main()
