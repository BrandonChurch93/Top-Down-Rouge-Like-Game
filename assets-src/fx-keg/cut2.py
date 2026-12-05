"""Cuts the eight views of the Powder-Badger's keg in the world from the tool's file of take 2
(original/t2_badger_keg_views.png: two rows of four) by its alpha. Every pixel of a piece is the take's own; nothing
is repainted, nothing is scaled.

- stand-1, stand-2: the keg standing on its end, seen from in front and above (its lid an oval at the top). The two are
  cut by ONE size of box, each about its own middle from side to side, its foot on the box's lower edge less MARGIN.
- side-1 .. side-3: the keg lying, its long axis across the picture (it rolls up and down the screen), a third of a
  turn a frame. end-1 .. end-3: the keg lying, its lid toward the viewer (it rolls left and right), its lid turned a
  frame. Each three are cut by ONE size of box about each frame's own middle, so they lie on each other.
The haze of alpha under FLOOR is left out (cleared). Writes views/*.png and views/index.json with what it measured:
each piece's box, and how unlike the outlines of a group are once laid on each other (px in one and not the other).
"""
import json, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
FLOOR = 12
MARGIN = 2
NAMES = [['stand-1', 'side-1', 'side-2', 'side-3'], ['stand-2', 'end-1', 'end-2', 'end-3']]
GROUPS = {'stand': ['stand-1', 'stand-2'], 'side': ['side-1', 'side-2', 'side-3'], 'end': ['end-1', 'end-2', 'end-3']}


def main():
    src = os.path.join(HERE, 'original', 't2_badger_keg_views.png')
    im = np.asarray(Image.open(src).convert('RGBA')).copy()
    h, w = im.shape[:2]
    solid = im[..., 3] >= FLOOR
    out = {'source': 'original/t2_badger_keg_views.png', 'size': [w, h], 'alphaFloor': FLOOR, 'hazePx': int(((im[..., 3] > 0) & ~solid).sum()), 'pieces': {}, 'groups': {}}
    cells = {}
    for r, row in enumerate(NAMES):
        for c, name in enumerate(row):
            x0, x1, y0, y1 = c * w // 4, (c + 1) * w // 4, r * h // 2, (r + 1) * h // 2
            ys, xs = np.nonzero(solid[y0:y1, x0:x1])
            assert len(xs), name
            box = [int(x0 + xs.min()), int(y0 + ys.min()), int(x0 + xs.max()) + 1, int(y0 + ys.max()) + 1]
            assert box[0] > x0 and box[2] < x1 and box[1] > y0 and box[3] < y1, (name, box, 'a piece touches its cell')
            cells[name] = box
    os.makedirs(os.path.join(HERE, 'views'), exist_ok=True)
    for g, names in GROUPS.items():
        bw = max(cells[n][2] - cells[n][0] for n in names) + 2 * MARGIN
        bh = max(cells[n][3] - cells[n][1] for n in names) + 2 * MARGIN
        bw += bw % 2
        bh += bh % 2
        masks = []
        for n in names:
            x0, y0, x1, y1 = cells[n]
            mx = (x0 + x1) // 2
            bx = mx - bw // 2
            by = (y1 + MARGIN - bh) if g == 'stand' else ((y0 + y1) // 2 - bh // 2)
            piece = im[by:by + bh, bx:bx + bw].copy()
            assert piece.shape[:2] == (bh, bw), n
            piece[piece[..., 3] < FLOOR] = 0
            Image.fromarray(piece).save(os.path.join(HERE, 'views', f'{n}.png'), optimize=True)
            a = piece[..., 3]
            masks.append(a > 0)
            rgb = piece[..., :3][a >= 250]
            out['pieces'][n] = {'cell': cells[n], 'box': [int(bx), int(by), int(bx + bw), int(by + bh)], 'size': [int(bw), int(bh)], 'paintPx': [cells[n][2] - cells[n][0], cells[n][3] - cells[n][1]],
                                'paintedPx': int((a > 0).sum()), 'alpha': [int(a[a > 0].min()), int(a.max())], 'wholePx': int((a >= 250).sum()), 'meanRgb': [round(float(v), 1) for v in rgb.mean(axis=0)]}
        out['groups'][g] = {'box': [int(bw), int(bh)], 'outlineUnlikePx': {f'{names[i]} and {names[j]}': int((masks[i] ^ masks[j]).sum()) for i in range(len(names)) for j in range(i + 1, len(names))},
                            'paintedPx': [int(m.sum()) for m in masks]}
    json.dump(out, open(os.path.join(HERE, 'views', 'index.json'), 'w'), indent=1)
    for n, p in out['pieces'].items():
        print(n, p['size'], 'paint', p['paintPx'], p['paintedPx'], 'mean', p['meanRgb'])
    for g, v in out['groups'].items():
        print(g, v)
    print('haze px', out['hazePx'])


if __name__ == '__main__':
    main()
