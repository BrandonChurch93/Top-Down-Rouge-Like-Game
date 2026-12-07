#!/usr/bin/env python3
"""FOR THE DISK ALONE: cuts every still of one job of the sparks' and the wings' second sheets (sparks_sheet.py,
wings_under_sheet.py) to a piece about the knight's place of the STATE at that still (the facts' `riderAt`, which is the same
whether his picture is painted or hidden), lossless, the still without the stand-in marks (`nomarks`) with it, and writes the
piece's place into the job's facts (`cut`: left, top, right, bottom on the still). The piece is HALF px to each side, kept
inside the window. Nothing is scaled. The stills of the tick before the shapes are laid are removed.

  python3 assets-src/fx-flare/compact_at.py out/work/<job>
"""
import json
import sys
from pathlib import Path

from PIL import Image

HALF = 400   # PICK of this script: the piece's half side, px of the still

out = Path(sys.argv[1])
for jf in sorted(out.glob('FACTS-*.json')):
    j = json.loads(jf.read_text())
    kept = []
    for s in j['stills']:
        files = [out / Path(s[k]).name for k in ('file', 'nomarks') if s.get(k)]
        if not s.get('pulse'):
            for f in files:
                f.unlink(missing_ok=True)
            continue
        kept.append(s)
        if 'cut' in s:
            continue
        W, H = s['width'], s['height']
        cx, cy = int(round(s['riderAt']['px'])), int(round(s['riderAt']['py']))
        x0 = min(max(cx - HALF, 0), max(W - 2 * HALF, 0))
        y0 = min(max(cy - HALF, 0), max(H - 2 * HALF, 0))
        x1, y1 = min(x0 + 2 * HALF, W), min(y0 + 2 * HALF, H)
        for f in files:
            im = Image.open(f)
            if im.size != (W, H):
                sys.exit(f'{f}: {im.size}, not the window {W}x{H}')
            im.convert('RGB').crop((x0, y0, x1, y1)).save(f, compress_level=6)
        s['cut'] = [x0, y0, x1, y1]
    j['stills'] = kept
    jf.write_text(json.dumps(j, indent=1) + '\n')
