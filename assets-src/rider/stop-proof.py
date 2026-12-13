#!/usr/bin/env python3
"""A stop and the start after it, tick by tick, at the wide window's own pixels (100 %).

Reads proof/stop.json and the pictures a step that
  node src/world/rider/dev/proof.mjs --stop <at>,<again> --from <step> --to <step>
wrote to out/work/rider/stop/ (named by their step): MY OWN RIDE, the inputs of the replay with its steering
left out from <at> on, the stick let go at <at> and the last steering given anew at <again> (the replay itself
holds no stop). Writes
proof/Dusk Knight - Rider from gallop to halt and off again tick by tick, own ride with the stick let go at step <at>, steps <a> to <b> and <c> to <d> - <W>x<H>.png:
the upper half is the stop (two steps before the stick is let go, then on), the lower half the start (two
steps before the steering is given again, then on). No word on it.
"""
import glob, json, os, sys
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
fact = json.load(open(os.path.join(PROOF, 'stop.json')))
BOX_W, BOX_H, COLS, EACH, LEAD = 360, 300, 6, 12, 2
runs = [range(fact[k] - LEAD + 1, fact[k] - LEAD + 1 + EACH) for k in ('at', 'again')]
sheet = None
k = 0
for run in runs:
    for step in run:
        f = os.path.join(ROOT, 'out/work/rider/stop', f'{step:05d}.png')
        if not os.path.exists(f):
            sys.exit(f'no picture of step {step}: run src/world/rider/dev/proof.mjs --stop first, from {runs[0][0]} or before to {runs[1][-1]} or after')
        im = Image.open(f).convert('RGB')
        if sheet is None:
            w, h = im.size
            box = ((w - BOX_W) // 2, (h - BOX_H) // 2 - BOX_H // 6)      # the camera keeps the rider near the middle
            sheet = Image.new('RGB', (COLS * BOX_W, 2 * (EACH // COLS) * BOX_H))
        sheet.paste(im.crop((box[0], box[1], box[0] + BOX_W, box[1] + BOX_H)), ((k % COLS) * BOX_W, (k // COLS) * BOX_H))
        k += 1
name = (f"Dusk Knight - Rider from gallop to halt and off again tick by tick, own ride with the stick let go at step {fact['at']}, "
        f"steps {runs[0][0]} to {runs[0][-1]} and {runs[1][0]} to {runs[1][-1]} - {sheet.width}x{sheet.height}.png")
for old in glob.glob(os.path.join(PROOF, 'Dusk Knight - Rider from gallop to halt and off again*.png')):
    _removes_nothing(old)
sheet.save(os.path.join(PROOF, name), optimize=True)
print(name)
