#!/usr/bin/env python3
"""Turns begun inside unfinished turns, tick by tick, at the wide window's own pixels (100 %).

Reads the pictures a step that src/world/rider/dev/proof.mjs --strip <step> --ticks <n> wrote (copied from
out/work/rider/strip/ to out/work/rider/turns/, named by their step; never committed) and writes
proof/Dusk Knight - Rider turns inside turns tick by tick, own ride of la1-1-none-seed-0 steps <a> to <b> and <c> to <d> - <W>x<H>.png:
a run of steps begins a new row; six steps a row, left to right. No word stands on the sheet.
"""
import glob, os, re, sys
from PIL import Image


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
PROOF = os.path.join(HERE, 'proof')
frames = sorted(glob.glob(os.path.join(ROOT, 'out/work/rider/turns', '*.png')))
if not frames:
    sys.exit('no pictures: run src/world/rider/dev/proof.mjs --strip <step> first and copy them to out/work/rider/turns/')
steps = [int(re.search(r'(\d+)\.png$', f).group(1)) for f in frames]
runs = [[0]]
for i in range(1, len(steps)):
    if steps[i] == steps[i - 1] + 1: runs[-1].append(i)
    else: runs.append([i])
BOX_W, BOX_H, COLS = 360, 300, 6
w, h = Image.open(frames[0]).size
box = ((w - BOX_W) // 2, (h - BOX_H) // 2 - BOX_H // 6)                 # the camera keeps the rider near the middle
rows = sum(-(-len(r) // COLS) for r in runs)
sheet = Image.new('RGB', (COLS * BOX_W, rows * BOX_H))
row = 0
for r in runs:
    for k, i in enumerate(r):
        im = Image.open(frames[i]).convert('RGB').crop((box[0], box[1], box[0] + BOX_W, box[1] + BOX_H))
        sheet.paste(im, ((k % COLS) * BOX_W, (row + k // COLS) * BOX_H))
    row += -(-len(r) // COLS)
spans = ' and '.join(f'{steps[r[0]]} to {steps[r[-1]]}' for r in runs)
name = f'Dusk Knight - Rider turns inside turns tick by tick, own ride of la1-1-none-seed-0 steps {spans} - {sheet.width}x{sheet.height}.png'
for old in glob.glob(os.path.join(PROOF, 'Dusk Knight - Rider turns inside turns tick by tick*.png')):
    _removes_nothing(old)
sheet.save(os.path.join(PROOF, name))
print(name)
