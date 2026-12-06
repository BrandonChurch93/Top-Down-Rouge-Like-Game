#!/usr/bin/env python3
"""MEASURES where the paint of the Fireball's ring of embers lies (assets-src/fx-fireball/pieces/embers.png, kept),
for the Pyre Nova's painter, which lays that ring round the knight at the ring's birth and in its wake
(src/world/effects/pyre.ts, PYRE.embers). Writes embers-ring.json beside itself; tests/world/effects/pyre.test.ts
holds the painter's shares to it. Numbers of a picture, none of the game.

  python3 -u assets-src/fx-pyre/embers_read.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
PIECE = HERE.parent / 'fx-fireball' / 'pieces' / 'embers.png'
FAINT = 8  # of 255: a ring of the picture counts as painted where the mean of its alpha is over this

part = json.loads((HERE.parent / 'fx-fireball' / 'part.json').read_text())
a = np.array(Image.open(PIECE).convert('RGBA'))[..., 3].astype(np.float64)
h, w = a.shape
# round the part's own anchor: the point the pack lays on the item's place
cx, cy = part['anchor']
yy, xx = np.mgrid[0:h, 0:w]
d = np.hypot(xx + 0.5 - cx, yy + 0.5 - cy).astype(np.int32)
mean = np.bincount(d.ravel(), weights=a.ravel()) / np.maximum(np.bincount(d.ravel()), 1)
lit = np.nonzero(mean > FAINT)[0]
px = part['size']['px']  # this many px of the picture are the part's setting in L (part.json, size)
out = {
    'piece': 'assets-src/fx-fireball/pieces/embers.png', 'size': [w, h], 'anchor': [cx, cy], 'partPx': px, 'partSetting': part['size']['setting'], 'faint': FAINT,
    'paintFromPx': int(lit.min()), 'paintToPx': int(lit.max()), 'paintStrongestPx': int(np.argmax(mean)),
}
# as shares of the part's own radius (the setting's L): what the painter reads
out['fromOfPart'] = round(out['paintFromPx'] / px, 4)
out['toOfPart'] = round(out['paintToPx'] / px, 4)
out['midOfPart'] = round((out['paintFromPx'] + out['paintToPx']) / 2 / px, 4)
(HERE / 'embers-ring.json').write_text(json.dumps(out, indent=1) + '\n')
print(out)
