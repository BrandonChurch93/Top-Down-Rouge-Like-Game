# WHERE THE INTERFACE IS DRAWN OVER THE FIELD, window by window, READ FROM THE GAME'S OWN STILLS (the lead's
# order of Dec 6, 2026, 5:45 AM MT: "the same measure in the three other windows with the strip's DRAWN pieces
# counted"). A still with the interface against the same step without it (tools/view.mjs, and --interface off):
# a pixel that differs is under a drawn piece. The mask of a window is the UNION over the steps given, so a
# piece that happens to be the ground's colour at one step is still found; it is written in cells of CELL px
# (a cell is covered where half of its pixels or more are) for tests/scenes/level/warning-seen.test.ts.
#
#   python3 src/scenes/level/dev/hud-mask.py --ride la1-1-none-seed-0 --steps 6816,20000
# In: out/work/scene/t52/on/<ride>-s<step>-<window>.png and off/<...>-plain.png. Out: out/work/scene/t52/hud-mask.json.
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..')
OUT = os.path.join(ROOT, 'out', 'work', 'scene', 't52')
CELL = 4      # px of the window a cell of the mask is wide and high
DIFFERS = 2   # steps of 255: under it two pixels are the same

ap = argparse.ArgumentParser()
ap.add_argument('--ride', required=True)
ap.add_argument('--steps', required=True)
a = ap.parse_args()
windows = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']
masks = {}
for name, win in windows.items():
    if not isinstance(win, dict) or 'width' not in win:
        continue
    union = None
    each = []
    for step in a.steps.split(','):
        stem = f"{a.ride}-s{step}-{name}"
        p_on, p_off = os.path.join(OUT, 'on', stem + '.png'), os.path.join(OUT, 'off', stem + '-plain.png')
        if not (os.path.exists(p_on) and os.path.exists(p_off)):
            print('STOP: the stills of ' + stem + ' are not made')
            sys.exit(1)
        on = np.asarray(Image.open(p_on).convert('RGB')).astype(np.int16)
        off = np.asarray(Image.open(p_off).convert('RGB')).astype(np.int16)
        if on.shape != off.shape or on.shape[1] != win['width'] or on.shape[0] != win['height']:
            print('STOP: ' + stem + ' is not of the window\'s size')
            sys.exit(1)
        m = np.abs(on - off).max(axis=2) > DIFFERS
        if m.sum() == 0:
            print('STOP: ' + stem + ': the interface covers nothing: the two stills are one')
            sys.exit(1)
        each.append(int(m.sum()))
        union = m if union is None else (union | m)
    h, w = union.shape
    rows_n, cols_n = h // CELL, w // CELL
    cells = union[: rows_n * CELL, : cols_n * CELL].reshape(rows_n, CELL, cols_n, CELL).mean(axis=(1, 3)) >= 0.5
    masks[name] = {'w': w, 'h': h, 'cell': CELL, 'cols': cols_n, 'rows': [''.join('1' if c else '0' for c in row) for row in cells]}
    print(f"{name} {w}x{h}: covered px by step {each}, the union {int(union.sum())} ({union.mean() * 100:.2f}% of the window), cells {int(cells.sum())} of {cells.size}")
json.dump({'ride': a.ride, 'steps': a.steps, 'windows': masks}, open(os.path.join(OUT, 'hud-mask.json'), 'w'))
