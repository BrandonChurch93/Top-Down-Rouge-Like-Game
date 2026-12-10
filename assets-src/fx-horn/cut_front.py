#!/usr/bin/env python3
"""A SECOND CUT OF THE SAME KEPT PICTURE, NO TAKE: `pieces/front-a.png` and `pieces/front-b.png`, the far part of
the Frost Horn's gust laid out straight and cut in two, for a frost that travels out on all sides (the Frostfire Maelstrom's ice ring,
src/world/effects/maelstrom.ts; game-plan/BALANCE-weapons.md l.1114: "From the Horn: Freeze outright";
game-plan/SOUND.md l.348: "A ring of freezing air leaving the rider on all sides ... a wave of fine ice
crackling as it spreads").

Run from the repository's root or from this folder: python3 assets-src/fx-horn/cut_front.py

What it does, and nothing else: reads the gust of original/t1_horn.png as cut.py reads and measures it (the same
alpha from the light, the same point, length, angle and middle line; nothing typed here), and lays the part of
the fan between FROM of its measured length and its farthest paint out as a straight band: a row of the band is
one circle about the fan's point (the top row the farthest), a column one ray from it; the band is as long as
the arc of the kept angle on the circle of the fan's measured length, at cut.py's own scale (LENGTH pixels the
length). Every pixel keeps its distance from the point; no colour is repainted and nothing is painted in. The
band is then cut into its two halves, HALF columns each (the two lie over each other by the few columns the
band is short of twice HALF): a ring is laid of many short chords and not of few long ones, so that it stands
round and no chord is squeezed or stretched far, and two unlike pieces in turn do not come round as one
pattern. On each half the ALPHA is multiplied by two ramps: up from the foot over FADE rows (a soft foot, not
a cut edge) and in from each end over FEATHER columns (two chords' ends cross at their halves, as the Pyre's).
It MEASURES what is left (pieces/front.json): the rows that hold paint, how far over the foot the frost is
still a body and not shard tips (of the two halves the lower top and the higher foot: what BOTH hold), and the
foot's row (the frames' anchor, part.json).
"""
import hashlib, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import cut  # noqa: E402

FROM = 0.6       # PICK: the band's foot lies at this share of the fan's measured length: nearer the point the gust is thin streaks, not frost
SPAN = 0.8       # PICK: the middle share of the fan's measured angle kept: the fan's two sides thin out to single shards
FADE = 48        # PICK: rows over which the alpha rises from the foot: the frost thins toward the rider, it does not end at a line
FEATHER = 28     # PICK: columns at each end of a half over which the alpha rises by a half cosine
HALF = 216       # PICK: the columns of one half: an even number, the anchor on a whole pixel
NAMES = ('front-a', 'front-b')


def main():
    px, sha = cut.sheet(cut.SHEET)
    (gust, _gx, _gy), _after = cut.parts(px, 2, 1)
    py, length, whole, mid = cut.measure(gust)
    k = cut.LENGTH / length                                   # cut.py's own scale: LENGTH pixels the measured length
    a = gust[:, :, 3].astype(np.float32) / 255.0
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.hypot(xx, yy - py)
    th = np.degrees(np.arctan2(yy - py, xx))
    half = whole * SPAN / 2.0
    kept = (np.abs(th - mid) <= half) & (a > cut.SEEN / 255.0)
    far = float(r[kept].max())                                # the farthest paint inside the kept angle
    foot = FROM * length
    rows = int(np.ceil((far - foot) * k))
    cols = int(round(cut.LENGTH * np.radians(2 * half)))      # the arc of the kept angle on the circle of the measured length
    ry = foot + (rows - 0.5 - np.arange(rows, dtype=np.float32)) / k          # the top row the farthest circle
    tx = mid - half + (np.arange(cols, dtype=np.float32) + 0.5) / cols * 2 * half
    rr, tt = np.meshgrid(ry, tx, indexing='ij')
    sx, sy = rr * np.cos(np.radians(tt)), py + rr * np.sin(np.radians(tt))
    ok = (sx >= 0) & (sx < w - 1) & (sy >= 0) & (sy < h - 1)
    x0, y0 = np.floor(sx[ok]).astype(int), np.floor(sy[ok]).astype(int)
    fx, fy = (sx[ok] - x0)[:, None], (sy[ok] - y0)[:, None]
    pre = gust.astype(np.float32)
    pre[:, :, :3] *= pre[:, :, 3:4] / 255.0                   # premultiplied, so that no dark fringe grows (as cut.py's bend)
    out = np.zeros((rows, cols, 4), np.float32)
    out[ok] = pre[y0, x0] * (1 - fx) * (1 - fy) + pre[y0, x0 + 1] * fx * (1 - fy) + pre[y0 + 1, x0] * (1 - fx) * fy + pre[y0 + 1, x0 + 1] * fx * fy
    al = np.maximum(out[:, :, 3:4], 1e-6)
    out[:, :, :3] = np.clip(out[:, :, :3] / al * 255.0, 0, 255)
    if not (HALF < cols <= 2 * HALF):
        raise SystemExit(f'the band is {cols} columns: not two halves of {HALF}')
    # the two ramps, on the alpha alone
    up = np.clip((rows - 0.5 - np.arange(rows, dtype=np.float64)) / FADE, 0.0, 1.0)
    up = 0.5 - 0.5 * np.cos(up * np.pi)
    c = np.arange(HALF, dtype=np.float64) + 0.5
    ends = np.clip(np.minimum(c, HALF - c) / FEATHER, 0.0, 1.0)
    ends = 0.5 - 0.5 * np.cos(ends * np.pi)
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    halves = {}
    for name, x0 in zip(NAMES, (0, cols - HALF)):
        half_px = out[:, x0:x0 + HALF].copy()
        half_px[:, :, 3] *= up[:, None] * ends[None, :]
        half_px = np.round(half_px).astype(np.uint8)
        half_px[half_px[:, :, 3] == 0] = 0
        Image.fromarray(half_px, 'RGBA').save(os.path.join(HERE, 'pieces', name + '.png'))
        painted = np.nonzero(half_px[:, :, 3].max(axis=1) > 0)[0]
        mid_cols = half_px[:, FEATHER:HALF - FEATHER, 3]
        cover = (mid_cols > 64).mean(axis=1)                  # a row's share of columns that hold paint of over a quarter of full alpha
        body = [i for i in range(rows) if cover[i] >= 0.5]
        if not body:
            raise SystemExit(f'{name}: no row is a body')
        halves[name] = {
            'piece': f'pieces/{name}.png', 'fromColumn': int(x0), 'paintedRows': [int(painted.min()), rows],
            # the share of the frame's height, counted up from the foot, over which the frost is a body: the highest row at least half of whose
            # columns between the feathered ends hold paint of over a quarter of full alpha; and the lowest such row (the soft foot under it)
            'bodyTopOfFrame': round((rows - min(body)) / rows, 4), 'bodyFootOfFrame': round((rows - 1 - max(body)) / rows, 4),
            'meanAlphaOfTheBody': round(float(mid_cols[min(body):max(body) + 1].mean() / 255.0), 4),
        }
    said = {
        'pieces': list(NAMES), 'from': cut.SHEET, 'fromSha256': sha,
        'band': [cols, rows], 'frame': [HALF, rows], 'footRow': rows, 'fromOfLength': FROM, 'spanOfAngle': SPAN, 'fade': FADE, 'featherColumns': FEATHER,
        'measured': {'pointRow': py, 'lengthPainted': length, 'angleDegPainted': whole, 'middleDeg': mid, 'farthestPaintInTheKeptAngle': round(far, 1), 'scale': round(k, 6)},
        # the band's foot stands for this share of cut.py's LENGTH from the fan's point, and the frame's top for this share
        'footOfLength': FROM, 'topOfLength': round(far / length, 4),
        # what BOTH halves hold: the lower of their body tops, the higher of their body feet
        'bodyTopOfFrame': min(h['bodyTopOfFrame'] for h in halves.values()),
        'bodyFootOfFrame': max(h['bodyFootOfFrame'] for h in halves.values()),
        'halves': halves,
    }
    json.dump(said, open(os.path.join(HERE, 'pieces', 'front.json'), 'w'), indent=2)
    open(os.path.join(HERE, 'pieces', 'front.json'), 'a').write('\n')
    print(json.dumps(said))


if __name__ == '__main__':
    main()
