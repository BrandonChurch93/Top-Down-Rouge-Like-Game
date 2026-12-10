#!/usr/bin/env python3
"""FOR THE DISK ALONE: cuts every still of one job of the wings' and the sparks' sheet (sheet.py) to a piece about the knight,
lossless, and writes the piece's place into the job's facts (`cut`: left, top, right, bottom on the still). The piece is
HALF px to each side of the knight's own point of that still (the facts' `knight`), kept inside the window. Nothing is
scaled: a pixel of the piece is a pixel of the still. The stills of the tick before the shapes are laid are removed.

  python3 assets-src/fx-flare/compact.py out/work/ws_<job>
"""
import json
import sys
from pathlib import Path

from PIL import Image

HALF = 460   # PICK of this script: the piece's half side, px of the still

out = Path(sys.argv[1])
for jf in sorted(out.glob('FACTS-*.json')):
    j = json.loads(jf.read_text())
    kept = []
    for s in j['stills']:
        f = out / Path(s['file']).name
        if not s.get('pulse'):
            f.unlink(missing_ok=True)
            continue
        kept.append(s)
        if 'cut' in s:
            continue
        im = Image.open(f)
        W, H = s['width'], s['height']
        if im.size != (W, H):
            sys.exit(f'{f}: {im.size}, not the window {W}x{H}')
        k = s['knight'][0]
        cx, cy = int(round(k['px'])), int(round(k['py']))
        x0 = min(max(cx - HALF, 0), max(W - 2 * HALF, 0))
        y0 = min(max(cy - HALF, 0), max(H - 2 * HALF, 0))
        x1, y1 = min(x0 + 2 * HALF, W), min(y0 + 2 * HALF, H)
        im.convert('RGB').crop((x0, y0, x1, y1)).save(f, compress_level=6)
        s['cut'] = [x0, y0, x1, y1]
    j['stills'] = kept
    jf.write_text(json.dumps(j, indent=1) + '\n')
