#!/usr/bin/env python3
"""THE BLADE'S OWN DEEP BLUE, read from the glaive's picture in flight BY SCRIPT (the lead's ruling of Dec 6, 2026,
5:22 AM MT on the trace: "each stroke a sliver pointed at both ends ..., a pale core in the blade's own deep blue").
NO TAKE; no picture is written.

  python3 assets-src/fx-glaive/deep.py

Of the solid paint of pieces/flight.png (alpha 250 and over) it takes the bluest tenth (blue less red, as cut.py
takes the blade's cyan) and of that tenth the darkest tenth (red and green and blue added, as cut.py's `lum`); the
colour is the middle of each channel. It writes pieces/deep.json with the picture's sha256, which the test holds
against pieces/flight.json."""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
SOLID, BLUEST, DARKEST = 250, 0.9, 0.1


def main():
    data = (HERE / 'pieces/flight.png').read_bytes()
    a = np.asarray(Image.open(HERE / 'pieces/flight.png').convert('RGBA')).astype(int)
    rgb = a[a[:, :, 3] >= SOLID][:, :3]
    blue = rgb[:, 2] - rgb[:, 0]
    bluest = rgb[blue >= np.quantile(blue, BLUEST)]
    lum = bluest.sum(axis=1)
    deep = bluest[lum <= np.quantile(lum, DARKEST)]
    out = {
        'made': 'fx-glaive/deep.py; no take',
        'from': 'pieces/flight.png', 'fromSha256': hashlib.sha256(data).hexdigest(),
        'says': 'of the solid paint (alpha 250 and over) the bluest tenth (blue less red); of that tenth the darkest tenth (red, green and blue added); the middle of each channel',
        'solidPx': int(len(rgb)), 'bluestPx': int(len(bluest)), 'deepPx': int(len(deep)),
        'iceDeepRgb': [int(v) for v in np.median(deep, axis=0)],
    }
    (HERE / 'pieces/deep.json').write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps(out))


if __name__ == '__main__':
    main()
