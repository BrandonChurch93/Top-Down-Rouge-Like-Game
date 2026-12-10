#!/usr/bin/env python3
"""THE SEAM'S OWN TWO COLOURS, read from the Pyre Nova's cut of the trail BY SCRIPT (the lead's ruling of Dec 6, 2026
on the Pyre's fault 2, "the white seam's inner edge is a many-sided line on steps 16 to 24": cured by code, no take).
NO TAKE; no picture is written.

  python3 assets-src/fx-trail/seam_read.py

The ring's painter (src/world/effects/pyre.ts), when the cure is built, lays soft round lines along the seam's inner edge so that the edge
is a circle and not the sides of the chords. Their colours are the picture's own, read here from pieces/front.png
(alpha as the weight, the middle of nothing: the weighted mean of a whole row, rounded):
  seam  the seam's own row (pieces/front.json, seamRow): its white-hot middle
  foot  the row half way down the soft foot under it (seamRow + keep + fade / 2): the last colour before the ground
It writes pieces/front-seam.json with the picture's sha256; tests/world/effects/pyre.test.ts then holds the painter's
two colours against it.
"""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent


def main():
    cut = json.loads((HERE / 'pieces' / 'front.json').read_text())
    src = HERE / 'pieces' / 'front.png'
    px = np.array(Image.open(src).convert('RGBA')).astype(np.float64)
    if [px.shape[1], px.shape[0]] != cut['frame']:
        raise SystemExit(f'pieces/front.png is {px.shape[1]}x{px.shape[0]}, pieces/front.json says {cut["frame"]}')

    def row(r):
        a = px[r, :, 3]
        if a.sum() <= 0:
            raise SystemExit(f'row {r} holds no paint')
        c = (px[r, :, :3] * a[:, None]).sum(axis=0) / a.sum()
        rgb = [int(round(v)) for v in c]
        return {'row': r, 'rgb': rgb, 'hex': '0x%02x%02x%02x' % tuple(rgb), 'meanAlpha': round(float(a.mean()), 1)}

    seam_row = cut['seamRow']
    foot_row = seam_row + cut['keep'] + cut['fade'] // 2
    out = {
        'made': 'fx-trail/seam_read.py; no take',
        'from': 'pieces/front.png',
        'fromSha256': hashlib.sha256(src.read_bytes()).hexdigest(),
        'says': 'the alpha-weighted mean colour of two whole rows of the piece: the seam\'s own row, and the row half way down the soft foot under it',
        'seam': row(seam_row),
        'foot': row(foot_row),
        # the rows of the flame over the seam in the piece as packed (trimmed to its paint): what the painter calls the reach
        'reachRows': seam_row - cut['paintedRows'][0],
        'footRows': cut['paintedRows'][1] - seam_row,
    }
    (HERE / 'pieces' / 'front-seam.json').write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps(out))


if __name__ == '__main__':
    main()
