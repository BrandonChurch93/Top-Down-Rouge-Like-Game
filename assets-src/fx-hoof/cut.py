#!/usr/bin/env python3
"""
THE HOOF-DUST'S KICK: the six pieces of the ONE take cut by its alpha (the lead's ruling of Dec 7, 2026, 9:50 AM MT: "YES, ONE take as you describe it (two or
three small shapes of dry earth thrown back from a hoof, the dark outline of the game, its angle; laid small and whole at the hind hooves early in the stride
and gone quickly, one firm beat a stride); a sheet before any build"). Nothing scaled, nothing repainted: each piece is the take's own px inside the box of its
paint (alpha over HAZE), the px of alpha HAZE or under made clear. Writes pieces/kick-<n>-young.png, pieces/kick-<n>-late.png and pieces/index.json with what it
measured: each piece's box in the take, its size, its painted px, and THE ROOT (where the hoof struck: the take was asked with the burst's root at the lower
right, the dust thrown back to the left): PICK, the middle of the lowest tenth of the paint of the piece's right third.
  python3 assets-src/fx-hoof/cut.py
"""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
TAKE = HERE / 'original/t1_hoof_kick.png'
HAZE = 11   # PICK: alpha of this or under is left out (the tool's faint haze), as the keg's cut has it
COLS, ROWS = 3, 2
AGES = ('young', 'late')


def main():
    im = Image.open(TAKE)
    if im.mode != 'RGBA':
        raise SystemExit('the take is not RGBA')
    a = np.asarray(im).copy()
    W, H = im.size
    paint = a[:, :, 3] > HAZE
    out = {'take': 'original/t1_hoof_kick.png', 'sha256': hashlib.sha256(TAKE.read_bytes()).hexdigest(), 'size': [W, H], 'haze_alpha': HAZE,
           'haze_px_left_out': int(((a[:, :, 3] > 0) & ~paint).sum()), 'pieces': []}
    # no paint on a border between two cells: the six are apart
    for c in range(1, COLS):
        if paint[:, c * W // COLS].any():
            raise SystemExit(f'paint crosses the border of column {c}')
    for r in range(1, ROWS):
        if paint[r * H // ROWS, :].any():
            raise SystemExit(f'paint crosses the border of row {r}')
    (HERE / 'pieces').mkdir(exist_ok=True)
    for r in range(ROWS):
        for c in range(COLS):
            x0, x1, y0, y1 = c * W // COLS, (c + 1) * W // COLS, r * H // ROWS, (r + 1) * H // ROWS
            ys, xs = np.nonzero(paint[y0:y1, x0:x1])
            bx0, bx1, by0, by1 = x0 + xs.min(), x0 + xs.max() + 1, y0 + ys.min(), y0 + ys.max() + 1
            piece = a[by0:by1, bx0:bx1].copy()
            piece[piece[:, :, 3] <= HAZE] = 0
            p = piece[:, :, 3] > 0
            h, w = p.shape
            right = p[:, (2 * w) // 3:]
            rys, rxs = np.nonzero(right)
            low = rys >= rys.max() - max(1, (rys.max() - rys.min()) // 10)
            root = [int(round((2 * w) // 3 + rxs[low].mean())), int(round(rys[low].mean()))]
            name = f'kick-{c + 1}-{AGES[r]}'
            Image.fromarray(piece, 'RGBA').save(HERE / 'pieces' / f'{name}.png', optimize=True)
            rgb = piece[:, :, :3][p].astype(float)
            out['pieces'].append({'name': name, 'file': f'pieces/{name}.png', 'box_in_the_take': [int(bx0), int(by0), int(bx1), int(by1)], 'size': [int(w), int(h)],
                                  'painted_px': int(p.sum()), 'root': root, 'root_share': [round(root[0] / w, 4), round(root[1] / h, 4)],
                                  'mean_colour': [int(round(v)) for v in rgb.mean(axis=0)], 'bytes': (HERE / 'pieces' / f'{name}.png').stat().st_size})
            print(name, out['pieces'][-1]['size'], 'root', root, 'px', int(p.sum()), 'colour', out['pieces'][-1]['mean_colour'])
    (HERE / 'pieces/index.json').write_text(json.dumps(out, indent=1) + '\n')
    print('haze left out', out['haze_px_left_out'], 'px')


if __name__ == '__main__':
    main()
