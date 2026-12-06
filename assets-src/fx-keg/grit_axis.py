#!/usr/bin/env python3
"""THE GRIT'S OWN LONG AXIS, read from the steel part's kept piece BY SCRIPT, for the Dead Fuse's pop (the lead's
ruling of Dec 6, 2026, 5:39 AM MT: "build it, red first, no take ... The flash, the grit, the radius, the 6 and 21
steps, no red fill: as drawn"). NO TAKE; no picture is written.

  python3 assets-src/fx-keg/grit_axis.py

The pop throws the grit as streaks along their ways (pop_sheet.py, `long_axis`), so the painter must know which way
the piece's streak lies, where its middle is and how long it is. All three are measured on the piece as the pack
holds it: cut to its own paint (every pixel of alpha over 0, as pipeline/art/pack.mjs trims a frame of a part of
"alpha": "asis"), on the paint of alpha 64 and over (pop_sheet.py's own bound). It writes pieces/grit-axis.json
with the picture's sha256; tests/world/effects/deadfuse.test.ts holds the painter's three numbers against it."""
import hashlib
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
PIECE = HERE.parent / 'fx-steel' / 'pieces' / 'grit.png'
PAINT = 64


def main():
    data = PIECE.read_bytes()
    im = Image.open(PIECE).convert('RGBA')
    box = im.getchannel('A').getbbox()
    a = np.asarray(im.crop(box))
    h, w = a.shape[:2]
    ys, xs = np.nonzero(a[:, :, 3] >= PAINT)
    mx, my = float(xs.mean()), float(ys.mean())
    pts = np.stack([xs - mx, ys - my], axis=1)
    val, vec = np.linalg.eigh(pts.T @ pts)
    d = vec[:, int(np.argmax(val))]
    if d[0] < 0:
        d = -d
    out = {
        'made': 'fx-keg/grit_axis.py; no take',
        'from': '../fx-steel/pieces/grit.png', 'fromSha256': hashlib.sha256(data).hexdigest(),
        'says': 'the piece cut to its own paint (alpha over 0); on its paint of alpha 64 and over: the middle of that paint as shares of the cut piece, '
                'the way its longest axis lies (radians, clockwise on the screen from the right, its right half) and that axis\'s whole reach as a share of the cut piece\'s breadth',
        'cutPx': [int(w), int(h)], 'cutBox': [int(v) for v in box], 'paintPx': int(len(xs)),
        'mid': [round(mx / w, 6), round(my / h, 6)],
        'rot': round(math.atan2(float(d[1]), float(d[0])), 6),
        'longOfWide': round(float(np.ptp(pts @ d)) / w, 6),
    }
    (HERE / 'pieces/grit-axis.json').write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps(out))


if __name__ == '__main__':
    main()
