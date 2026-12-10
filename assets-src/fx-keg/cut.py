"""Cuts the eight pieces of the Powder-Badger's keg in the world from the tool's file (original/t1_badger_keg.png:
two rows of four) by its alpha. Every pixel of a piece is the take's own; nothing is repainted.

- roll-1 .. roll-4: the keg on its side, a quarter of a turn a frame. The four are cut by ONE box about the keg's own
  barrel (the fuse stub that sticks out to a side is inside the box, not what centres it), so they lie on each other.
- tumble: the keg in the air. puff-1, puff-2: black smoke, young and old. burst: staves and hoops.
- splinter-1 .. splinter-N: the staves, hoops and lid halves of `burst`, each cut alone (its parts joined where they
  stand nearer than JOIN px), the largest first, with where its middle stood from the burst's middle (`off`, px): a
  blast throws each from the middle its own way at the keg's own scale, so no stave is drawn larger than the keg's.
- `ember`: where the lit end of the fuse stands in a rolling frame and in `tumble`, from the piece's middle (the
  barrel's middle of a rolling frame), in px: the middle of its brightest orange.
The haze of alpha under FLOOR is left out (cleared). Writes pieces/*.png and pieces/index.json with what it measured.
"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
FLOOR = 12
NAMES = [['roll-1', 'roll-2', 'roll-3', 'roll-4'], ['tumble', 'puff-1', 'puff-2', 'burst']]
JOIN = 3
SPLINTERS = 10
SPLINTER_MIN_PX = 900


def ember(piece):
    """The lit end of the fuse: the middle of the piece's bright orange (red high, blue low), or None."""
    r, g, b, a = [piece[..., i].astype(int) for i in range(4)]
    hot = (a >= 200) & (r >= 215) & (g >= 110) & (g <= 205) & (b <= 90) & (r - b >= 150)
    lab, n = ndimage.label(hot)
    if n == 0:
        return None
    sizes = ndimage.sum(hot, lab, range(1, n + 1))
    k = int(np.argmax(sizes)) + 1
    if sizes[k - 1] < 6:
        return None
    ys, xs = np.nonzero(lab == k)
    return [float(xs.mean()), float(ys.mean()), int(sizes[k - 1])]


def main():
    src = os.path.join(HERE, 'original', 't1_badger_keg.png')
    im = np.asarray(Image.open(src).convert('RGBA')).copy()
    h, w = im.shape[:2]
    solid = im[..., 3] >= FLOOR
    out = {'source': 'original/t1_badger_keg.png', 'size': [w, h], 'alphaFloor': FLOOR, 'hazePx': int(((im[..., 3] > 0) & ~solid).sum()), 'pieces': {}}
    cells = {}
    for r, row in enumerate(NAMES):
        for c, name in enumerate(row):
            x0, x1, y0, y1 = c * w // 4, (c + 1) * w // 4, r * h // 2, (r + 1) * h // 2
            ys, xs = np.nonzero(solid[y0:y1, x0:x1])
            assert len(xs), name
            box = [int(x0 + xs.min()), int(y0 + ys.min()), int(x0 + xs.max()) + 1, int(y0 + ys.max()) + 1]
            # a piece must not touch its cell's edge (it would be cut)
            assert box[0] > x0 and box[2] < x1 and box[1] > y0 and box[3] < y1, (name, box)
            cells[name] = box
    # the barrel of a rolling frame: the columns where more than half of the keg's height is painted
    rolls = {}
    for name in NAMES[0]:
        x0, y0, x1, y1 = cells[name]
        cols = solid[y0:y1, x0:x1].sum(axis=0)
        barrel = np.nonzero(cols > 0.5 * (y1 - y0))[0]
        rolls[name] = {'barrel': [int(x0 + barrel.min()), int(x0 + barrel.max()) + 1], 'mid': (x0 + barrel.min() + x0 + barrel.max() + 1) / 2, 'top': y0, 'bottom': y1}
    half = max(max(r['mid'] - cells[n][0], cells[n][2] - r['mid']) for n, r in rolls.items())
    half = int(np.ceil(half)) + 2
    top = min(r['top'] for r in rolls.values()) - 2
    bottom = max(r['bottom'] for r in rolls.values()) + 2
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    for name, box in cells.items():
        if name in rolls:
            m = int(round(rolls[name]['mid']))
            box = [m - half, top, m + half, bottom]
        piece = im[box[1]:box[3], box[0]:box[2]].copy()
        piece[piece[..., 3] < FLOOR] = 0
        Image.fromarray(piece).save(os.path.join(HERE, 'pieces', f'{name}.png'), optimize=True)
        a = piece[..., 3]
        info = {'box': box, 'size': [box[2] - box[0], box[3] - box[1]], 'paintedPx': int((a > 0).sum()), 'alpha': [int(a[a > 0].min()), int(a.max())], 'wholePx': int((a >= 250).sum())}
        if name in rolls:
            info['barrelPx'] = rolls[name]['barrel'][1] - rolls[name]['barrel'][0]
            info['heightPx'] = rolls[name]['bottom'] - rolls[name]['top']
        e = ember(piece) if name in rolls or name == 'tumble' else None
        if e:
            info['ember'] = {'fromMiddlePx': [round(e[0] - (box[2] - box[0]) / 2, 1), round(e[1] - (box[3] - box[1]) / 2, 1)], 'px': e[2]}
        out['pieces'][name] = info
    # the splinters of the burst, each alone
    bx = cells['burst']
    burst = im[bx[1]:bx[3], bx[0]:bx[2]].copy()
    burst[burst[..., 3] < FLOOR] = 0
    joined = ndimage.binary_dilation(burst[..., 3] > 0, iterations=JOIN)
    lab, n = ndimage.label(joined)
    parts = []
    for k in range(1, n + 1):
        own = (lab == k) & (burst[..., 3] > 0)
        if own.sum() >= SPLINTER_MIN_PX:
            parts.append((int(own.sum()), k))
    parts.sort(reverse=True)
    out['splinters'] = {'of': 'burst', 'joinPx': JOIN, 'minPx': SPLINTER_MIN_PX, 'found': n, 'kept': min(len(parts), SPLINTERS), 'pieces': {}}
    mid = [(bx[2] - bx[0]) / 2, (bx[3] - bx[1]) / 2]
    for i, (px, k) in enumerate(parts[:SPLINTERS]):
        own = (lab == k) & (burst[..., 3] > 0)
        ys, xs = np.nonzero(own)
        b = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        piece = burst[b[1]:b[3], b[0]:b[2]].copy()
        piece[~own[b[1]:b[3], b[0]:b[2]]] = 0
        Image.fromarray(piece).save(os.path.join(HERE, 'pieces', f'splinter-{i + 1}.png'), optimize=True)
        out['splinters']['pieces'][f'splinter-{i + 1}'] = {'size': [b[2] - b[0], b[3] - b[1]], 'paintedPx': px, 'off': [round((b[0] + b[2]) / 2 - mid[0], 1), round((b[1] + b[3]) / 2 - mid[1], 1)]}
    json.dump(out, open(os.path.join(HERE, 'pieces', 'index.json'), 'w'), indent=1)
    print(json.dumps(out))


if __name__ == '__main__':
    main()
