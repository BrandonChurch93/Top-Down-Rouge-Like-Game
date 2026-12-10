#!/usr/bin/env python3
"""THE HATCHET'S BODY IN FLIGHT, cut shorter in the haft BY SCRIPT (the lead's ruling of Dec 6, 2026, 4:30 AM MT:
"THE OTHER (148 px of the wrapped haft out, the head 1.3 times as large)"; his rule for every thrown weapon: "a
thrown weapon's body in flight may be cut shorter in the haft by script so its head reads at 100 percent in the
closer view; the head's pixels are never touched and the card's icon is never touched"). NO TAKE.

  python3 assets-src/fx-hatchet/cut_flight.py

It makes the shorter picture with the very function the ruled sheet was made with (sheet_column.py, `shortened`),
PROVES that no pixel of the head moved, cuts the picture to its paint, and writes pieces/flight.png,
pieces/flight.json and part.json. pieces/hatchet.png (the card's icon's cut) is read and not written.
`write_flight` is lent to the glaive's cut_flight.py."""
import hashlib
import importlib.util
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent


def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def write_flight(here, part, whole, short, short_mid, short_r, part_radius_px, setting, points, head_mask, meta, original):
    """Writes pieces/flight.png (cut to its paint), pieces/flight.json and part.json of the folder `here`."""
    a, b = np.asarray(whole), np.asarray(short)
    if a.shape != b.shape:
        sys.exit('cut_flight: the shorter picture is not in the frame of the whole one')
    # a pixel of the head MOVED when its alpha changed, or when it holds paint (alpha above 0) and a colour changed;
    # a pixel of alpha 0 is seen by no one, and its stray colour under alpha 0 is counted apart and said
    ha, hb = a[head_mask], b[head_mask]
    moved = int(((ha[:, 3] != hb[:, 3]) | (((ha[:, 3] > 0) | (hb[:, 3] > 0)) & np.any(ha[:, :3] != hb[:, :3], axis=-1))).sum())
    unseen = int(((ha[:, 3] == 0) & (hb[:, 3] == 0) & np.any(ha[:, :3] != hb[:, :3], axis=-1)).sum())
    if moved:
        sys.exit(f'cut_flight: {moved} px of the head moved: the head is never touched')
    ys, xs = np.nonzero(b[:, :, 3] > 0)
    x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
    piece = short.crop((x0, y0, x1, y1))
    (here / 'pieces').mkdir(exist_ok=True)
    piece.save(here / 'pieces/flight.png')
    mid = [round(short_mid[0] - x0, 2), round(short_mid[1] - y0, 2)]
    solid_y, solid_x = np.nonzero(np.asarray(piece)[:, :, 3] >= 128)
    far = float(np.hypot(solid_x + 0.5 - mid[0], solid_y + 0.5 - mid[1]).max())
    if far > short_r + 0.01 or far > part_radius_px:
        sys.exit(f'cut_flight: the farthest solid paint ({far:.2f} px) stands past the circle ({short_r:.2f}) or past the hit radius\'s px ({part_radius_px:.2f})')
    index = {
        'made': f'{here.name}/cut_flight.py; no take',
        'from': 'pieces/' + meta['wholeName'], 'fromSha256': hashlib.sha256((here / 'pieces' / meta['wholeName']).read_bytes()).hexdigest(),
        'file': 'pieces/flight.png', 'sha256': hashlib.sha256((here / 'pieces/flight.png').read_bytes()).hexdigest(),
        'size': [piece.width, piece.height], 'cutOfTheWholeFrame': [x0, y0, x1 - x0, y1 - y0],
        'middlePx': mid, 'circleRadiusPx': round(short_r, 2), 'farthestSolidPaintPx': round(far, 2),
        'partRadiusPx': round(part_radius_px, 2),
        'headPxHeld': int(head_mask.sum()), 'headPxOfPaint': int((ha[:, 3] > 0).sum()), 'headPxMoved': moved, 'headPxOfNoAlphaWhoseUnseenColourWasCleared': unseen,
        **{k: (v if not isinstance(v, (list, tuple)) else [round(v[0] - x0, 2), round(v[1] - y0, 2)]) for k, v in points.items()},
        **{k: v for k, v in meta.items() if k != 'wholeName'},
    }
    (here / 'pieces/flight.json').write_text(json.dumps(index, indent=1) + '\n')
    part_json = {
        'part': part, 'pack': 'common',
        'size': {'px': round(part_radius_px, 2), 'setting': setting},
        'anchor': 'centre', 'alpha': 'asis',
        'frames': [{'name': 'flight', 'anchor': mid, 'file': 'pieces/flight.png', 'from': original}],
    }
    (here / 'part.json').write_text(json.dumps(part_json, indent=2) + '\n')
    print(json.dumps(index))
    return index


def main():
    C = load(HERE / 'sheet_column.py', 'hatchet_column')
    index = json.loads((HERE / 'pieces/index.json').read_text())
    hatchet = Image.open(HERE / 'pieces/hatchet.png').convert('RGBA')
    butt, ends = index['buttPx'], index['endsPx']
    mid_len = ((ends[0][0] + ends[1][0]) / 2, (ends[0][1] + ends[1][1]) / 2)
    ys, xs = np.nonzero(np.asarray(hatchet)[:, :, 3] >= 128)
    sweep_len = float(np.hypot(xs + 0.5 - mid_len[0], ys + 0.5 - mid_len[1]).max())
    top = ends[1] if ends[0] == butt else ends[0]
    own = math.atan2(top[1] - butt[1], top[0] - butt[0])
    short, short_mid, short_r, taken, long, head_mask = C.shortened(hatchet, index, sweep_len)
    write_flight(HERE, 'fx-hatchet', hatchet, short, short_mid, short_r, sweep_len / C.LARGER, 'w_hatchets_radius_L',
                 {'heelPx': index['heelPx']}, head_mask,
                 {'wholeName': 'hatchet.png', 'takenOutOfTheHaftPx': round(taken, 2), 'lengthOfTheWholePx': round(long, 2), 'headTimes': C.LARGER, 'rim': C.RIM,
                  'ownRad': round(own, 6), 'ownSays': 'the turn of the line from the butt to the top in the picture, radians clockwise on the screen from the picture\'s right'},
                 index['original'])


if __name__ == '__main__':
    main()
