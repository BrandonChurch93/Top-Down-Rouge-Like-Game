#!/usr/bin/env python3
"""THE GLAIVE'S BODY IN FLIGHT, cut shorter in the haft BY SCRIPT (the lead's ruling of Dec 6, 2026, 4:30 AM MT:
"RIME GLAIVE: B, the short haft (169 px of the haft out, the head untouched) ... The icon on a card stays the whole
cut; only the body in flight is B."; his rule for every thrown weapon: "a thrown weapon's body in flight may be cut
shorter in the haft by script so its head reads at 100 percent in the closer view; the head's pixels are never
touched and the card's icon is never touched"). NO TAKE.

  python3 assets-src/fx-glaive/cut_flight.py

It makes the shorter picture with the very function the ruled sheet was made with (sheet.py, `shortened`), PROVES
that no pixel over the cut moved, cuts the picture to its paint, and writes pieces/flight.png, pieces/flight.json
and part.json (by the hatchet's cut_flight.py, `write_flight`). pieces/glaive.png is read and not written."""
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
import importlib.util


def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def main():
    G = load(HERE / 'sheet.py', 'glaive_sheet')
    W = load(ROOT / 'assets-src/fx-hatchet/cut_flight.py', 'hatchet_cut_flight')
    index = json.loads((HERE / 'pieces/index.json').read_text())
    glaive = Image.open(HERE / 'pieces/glaive.png').convert('RGBA')
    butt, ends = index['buttPx'], index['endsPx']
    mid_len = ((ends[0][0] + ends[1][0]) / 2, (ends[0][1] + ends[1][1]) / 2)
    a = np.asarray(glaive)
    ys, xs = np.nonzero(a[:, :, 3] >= 128)
    sweep_len = float(np.hypot(xs + 0.5 - mid_len[0], ys + 0.5 - mid_len[1]).max())
    top = ends[1] if ends[0] == butt else ends[0]
    long = math.hypot(top[0] - butt[0], top[1] - butt[1])
    ux, uy = (top[0] - butt[0]) / long, (top[1] - butt[1]) / long
    own = math.atan2(top[1] - butt[1], top[0] - butt[0])
    short, short_mid, short_r, taken, long2 = G.shortened(glaive, index, sweep_len)
    # THE HEAD: all that stands over the cut and its soft edge (the upper band, the socket, the blade)
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    t = (xx + 0.5 - butt[0]) * ux + (yy + 0.5 - butt[1]) * uy
    head = t >= G.CUT_TOP + G.SOFT
    # the original is the item icons' own file; the packer wants a part's `from` inside the part's folder, so the
    # same bytes stand under original/ here (sha256 checked against the cut's index)
    name = Path(index['original']).name
    (HERE / 'original').mkdir(exist_ok=True)
    data = (ROOT / index['original']).read_bytes()
    import hashlib
    if hashlib.sha256(data).hexdigest() != index['sha256']:
        raise SystemExit('cut_flight: the icons\' file is not the one the cut was made from')
    if not (HERE / 'original' / name).exists():
        (HERE / 'original' / name).write_bytes(data)
    W.write_flight(HERE, 'fx-glaive', glaive, short, short_mid, short_r, sweep_len / G.LARGER, 'w_glaive_radius_L',
                   {'tipPx': index['tipPx']}, head,
                   {'wholeName': 'glaive.png', 'takenOutOfTheHaftPx': round(taken, 2), 'lengthOfTheWholePx': round(long, 2), 'headTimes': G.LARGER, 'rim': G.RIM,
                    'ownRad': round(own, 6), 'ownSays': 'the turn of the line from the butt to the top in the picture, radians clockwise on the screen from the picture\'s right',
                    'icePaleRgb': index['icePaleRgb'], 'iceCyanRgb': index['iceCyanRgb']},
                   'original/' + name)


if __name__ == '__main__':
    main()
