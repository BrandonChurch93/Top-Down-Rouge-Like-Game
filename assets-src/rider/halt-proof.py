#!/usr/bin/env python3
"""The start out of a halt, tick by tick, at the wide window's own pixels (100 %).

Reads the pictures a step that src/world/rider/dev/proof.mjs --strip <step> wrote to out/work/rider/strip/
(named by their step) and writes
proof/Dusk Knight - Rider from halt to gallop tick by tick, own ride of la1-1-none-seed-0 steps <a> to <b> - <W>x<H>.png.
The ride of la1-1-none-seed-0 holds one start and no stop (proof.mjs --scan); the stop is the same law of the
painter read the other way, over `rider_stop_s`.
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
frames = sorted(glob.glob(os.path.join(ROOT, 'out/work/rider/strip', '*.png')))
if not frames:
    sys.exit('no strip: run src/world/rider/dev/proof.mjs --strip <step> first')
steps = [int(re.search(r'(\d+)\.png$', f).group(1)) for f in frames]
BOX_W, BOX_H, COLS = 360, 300, 6
w, h = Image.open(frames[0]).size
box = ((w - BOX_W) // 2, (h - BOX_H) // 2 - BOX_H // 6)                 # the camera keeps the rider near the middle
rows = -(-len(frames) // COLS)
sheet = Image.new('RGB', (COLS * BOX_W, rows * BOX_H))
for k, f in enumerate(frames):
    im = Image.open(f).convert('RGB').crop((box[0], box[1], box[0] + BOX_W, box[1] + BOX_H))
    sheet.paste(im, ((k % COLS) * BOX_W, (k // COLS) * BOX_H))
name = f'Dusk Knight - Rider from halt to gallop tick by tick, own ride of la1-1-none-seed-0 steps {steps[0]} to {steps[-1]} - {sheet.width}x{sheet.height}.png'
for old in glob.glob(os.path.join(PROOF, 'Dusk Knight - Rider from halt to gallop tick by tick*.png')):
    _removes_nothing(old)
sheet.save(os.path.join(PROOF, name))
print(name)
