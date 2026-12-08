#!/usr/bin/env python3
"""FOR THE DISK ALONE: cuts every still of one job of the built rule's sheet (flashing_built_sheet.py) to a piece about the
knight, lossless, and writes the piece's place into the job's json (`cut`: left, top, right, bottom on the still).
The piece is HALF px to each side of the knight's own point of that still (the json's rider), kept inside the window.
Nothing is scaled: a pixel of the piece is a pixel of the still.

  python3 assets-src/fx-greatsword/flashing_built_compact.py out/work/fb_<job>
"""
import json
import sys
from pathlib import Path

from PIL import Image

HALF = 520   # PICK of this script: the piece's half side, px of the still

out = Path(sys.argv[1])
for jf in sorted(out.glob('reach-*.json')):
    j = json.loads(jf.read_text())
    W, H = j['width'], j['height']
    for s in j['stills']:
        if 'cut' in s:
            continue
        f = out / Path(s['file']).name
        im = Image.open(f)
        if im.size != (W, H):
            sys.exit(f'{f}: {im.size}, not the window {W}x{H}')
        cx, cy = int(round(s['rider']['px'])), int(round(s['rider']['py']))
        x0 = min(max(cx - HALF, 0), max(W - 2 * HALF, 0))
        y0 = min(max(cy - HALF, 0), max(H - 2 * HALF, 0))
        x1, y1 = min(x0 + 2 * HALF, W), min(y0 + 2 * HALF, H)
        im.convert('RGB').crop((x0, y0, x1, y1)).save(f, compress_level=6)
        s['cut'] = [x0, y0, x1, y1]
    jf.write_text(json.dumps(j, indent=1) + '\n')
