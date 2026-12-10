#!/usr/bin/env python3
"""A THIRD CUT OF THE SAME KEPT PICTURE, NO TAKE: the fire trail's SOFT ENDS and the pieces that FILL A TURN
(the lead's order of Dec 10, 2026, 11:13 AM MT: "soft ends on the first and last stamp of a run, the notch
filled ... the piece cut from the takes original, no new take").

Run from the repository's root or from this folder: python3 assets-src/fx-trail/cut_ends.py

It reads pieces/trail.png as cut.py wrote it (the frame, the seam on its middle row) and writes, touching no
colour, scaling nothing and painting nothing in (every piece is the trail's own px with its ALPHA multiplied
by a share, or a crop of them):

  soft-a, soft-b, soft-ab   the whole picture, its alpha falling to nothing toward its right end (a), its left
                            end (b) or both, over the END third of its length, by a half cosine along a ROUND
                            end: at a row v off the seam the fall is over END * sqrt(1 - (v/V)^2) px, V the
                            painted half height on that side, so the end is a half ellipse and no straight cut
  mend-a, mend-b            what soft-a and soft-b took off: trail minus soft, px for px (a whole number each),
                            so that a soft end with its mend laid over it is the whole picture again when a
                            next stamp joins it
  side-a, side-b            a square of the picture over the seam (a) and under it (b), SIDE px of its middle:
                            one half of the band alone, for the half of a stamp that is free at a turn
  tri-a, tri-b              the same squares cut to a right triangle, its point on the seam at the square's
                            left end: the piece of the inner half a turn leaves bare
  fan-a, fan-b              a thin wedge of the same halves, its point on the seam, FAN degrees wide: laid
                            side by side, each drawn as wide as its share of the turn, they fill the outer
                            wedge of a turn

Every number here is a PICK of the picture, none a number of the game. pieces/ends.json says what was made and
MEASURES it (soft + mend = trail on every px; the rows and columns that hold paint).
"""
import hashlib, json, math, os
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
END_SHARE = 3   # PICK: the fall is over one third of the picture's length (255 / 3 = 85 px = half the band's 170 px: the round end of the rules' capsule at the picture's own scale)
FAN_DEG = 15.0  # PICK: a wedge so thin that drawn narrower or as wide its far edge parts from a round one by under one part in a hundred (1 - cos 7.5 deg = 0.0086)
SS = 4          # the mask's edge is measured on SS x SS points a px (a covered share, no hard stair)


def cover(shape, inside):
    """The share of each px that `inside(x, y)` holds, on SS x SS points a px."""
    h, w = shape
    acc = np.zeros((h, w), dtype=np.float64)
    for j in range(SS):
        for i in range(SS):
            x = np.arange(w, dtype=np.float64)[None, :] + (i + 0.5) / SS
            y = np.arange(h, dtype=np.float64)[:, None] + (j + 0.5) / SS
            acc += inside(x, y)
    return acc / (SS * SS)


def save(name, px):
    px = px.copy()
    px[px[:, :, 3] == 0] = 0
    path = os.path.join(HERE, 'pieces', name + '.png')
    Image.fromarray(px, 'RGBA').save(path)
    a = px[:, :, 3]
    rows = np.nonzero(a.max(axis=1) > 0)[0]
    cols = np.nonzero(a.max(axis=0) > 0)[0]
    return {'file': f'pieces/{name}.png', 'size': [int(px.shape[1]), int(px.shape[0])],
            'paintedColumns': [int(cols.min()), int(cols.max()) + 1], 'paintedRows': [int(rows.min()), int(rows.max()) + 1],
            'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest()}


def main():
    index = json.load(open(os.path.join(HERE, 'pieces', 'index.json')))
    src = os.path.join(HERE, 'pieces', 'trail.png')
    px = np.array(Image.open(src).convert('RGBA'))
    h, w = px.shape[:2]
    if [w, h] != index['frame']:
        raise SystemExit('pieces/trail.png is not the frame of pieces/index.json')
    seam = h // 2
    top, bottom = index['paintedRows']
    if w % END_SHARE:
        raise SystemExit('the picture is not a whole number of end lengths long')
    end = w // END_SHARE
    alpha = px[:, :, 3].astype(np.float64)

    # the round fall toward the right end: 1 before the end third, a half cosine down to 0 on a half ellipse
    v = np.arange(h, dtype=np.float64)[:, None] + 0.5 - seam
    high = np.where(v < 0, seam - top, bottom - seam).astype(np.float64)
    reach = end * np.sqrt(np.clip(1.0 - (v / high) ** 2, 0.0, 1.0))            # px of fall on this row
    s = np.arange(w, dtype=np.float64)[None, :] + 0.5 - (w - end)                # px into the end third
    share = np.where(reach > 0, np.clip(s / np.maximum(reach, 1e-9), 0.0, 1.0), (s > 0).astype(np.float64))
    fall_a = 0.5 + 0.5 * np.cos(share * np.pi)
    fall_a = np.where(s <= 0, 1.0, fall_a)
    fall_b = fall_a[:, ::-1]

    said = {'from': 'pieces/trail.png', 'fromSha256': hashlib.sha256(open(src, 'rb').read()).hexdigest(), 'frame': [w, h], 'seamRow': seam,
            'endShare': END_SHARE, 'endPx': end, 'fanDeg': FAN_DEG, 'pieces': {}}

    def faded(fall):
        out = px.copy()
        out[:, :, 3] = np.floor(alpha * fall + 0.5).astype(np.uint8)
        return out

    soft_a, soft_b, soft_ab = faded(fall_a), faded(fall_b), faded(fall_a * fall_b)
    said['pieces']['soft-a'] = save('soft-a', soft_a)
    said['pieces']['soft-b'] = save('soft-b', soft_b)
    said['pieces']['soft-ab'] = save('soft-ab', soft_ab)
    for name, soft in (('mend-a', soft_a), ('mend-b', soft_b)):
        out = px.copy()
        out[:, :, 3] = px[:, :, 3] - soft[:, :, 3]
        said['pieces'][name] = save(name, out)
        back = np.array(Image.open(os.path.join(HERE, 'pieces', name + '.png')).convert('RGBA'))
        if not np.array_equal(back[:, :, 3].astype(np.int32) + soft[:, :, 3].astype(np.int32), px[:, :, 3].astype(np.int32)):
            raise SystemExit(f'{name}: soft and mend are not the trail px for px')
    # MEASURED: a soft end and its mend are the whole picture, on every px
    said['softAndMendAreTheTrail'] = True
    # MEASURED: how much of the picture's paint a soft end keeps (the sum of alpha, of the whole picture's)
    said['softKeeps'] = {k: round(float(p[:, :, 3].sum() / px[:, :, 3].sum()), 4) for k, p in (('soft-a', soft_a), ('soft-b', soft_b), ('soft-ab', soft_ab))}

    # the halves: a square of the picture's middle over the seam (a) and under it (b)
    for name, r0, r1 in (('a', top, seam), ('b', seam, bottom)):
        side = r1 - r0
        c0 = (w - side) // 2
        sq = px[r0:r1, c0:c0 + side].copy()
        said['pieces'][f'side-{name}'] = {**save(f'side-{name}', sq), 'columnsOfTrail': [c0, c0 + side], 'rowsOfTrail': [r0, r1], 'anchor': [0, side if name == 'a' else 0]}
        # the right triangle: its point on the seam at the left end, its right angle on the seam at the right end
        tri = sq.copy()
        keep = cover(tri.shape[:2], (lambda x, y: (x + y >= side)) if name == 'a' else (lambda x, y: (y <= x)))
        tri[:, :, 3] = np.floor(tri[:, :, 3] * keep + 0.5).astype(np.uint8)
        said['pieces'][f'tri-{name}'] = {**save(f'tri-{name}', tri), 'columnsOfTrail': [c0, c0 + side], 'rowsOfTrail': [r0, r1], 'anchor': [0, side if name == 'a' else 0]}
        # the wedge: its point on the seam, FAN_DEG wide, as high as the half
        t = math.tan(math.radians(FAN_DEG / 2))
        fw = 2 * math.ceil(side * t)
        f0 = (w - fw) // 2
        fan = px[r0:r1, f0:f0 + fw].copy()
        if name == 'a':
            keep = cover(fan.shape[:2], lambda x, y: np.abs(x - fw / 2) <= (side - y) * t)
        else:
            keep = cover(fan.shape[:2], lambda x, y: np.abs(x - fw / 2) <= y * t)
        fan[:, :, 3] = np.floor(fan[:, :, 3] * keep + 0.5).astype(np.uint8)
        said['pieces'][f'fan-{name}'] = {**save(f'fan-{name}', fan), 'columnsOfTrail': [f0, f0 + fw], 'rowsOfTrail': [r0, r1], 'anchor': [fw / 2, side if name == 'a' else 0], 'high': side}

    with open(os.path.join(HERE, 'pieces', 'ends.json'), 'w') as f:
        json.dump(said, f, indent=2)
        f.write('\n')
    for k, p in said['pieces'].items():
        print(k, p['size'], 'painted columns', p['paintedColumns'], 'rows', p['paintedRows'])
    print('soft keeps', said['softKeeps'])


if __name__ == '__main__':
    main()
