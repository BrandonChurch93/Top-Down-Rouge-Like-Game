#!/usr/bin/env python3
"""tests/world/floors/outline_measure.py: the outline measure of LR323 on the built floor, as far as it runs today.

  node tests/world/floors/dev/floor-still.mjs                      first: the stills of the real level
  python3 tests/world/floors/outline_measure.py [--plate <jpg>]   then this; writes tests/world/floors/outline.json

The measure (game-plan/BALANCE-feel.md, `Pass number`, read with LR323; the sums are those of
research/round6/tools/mount_proof.py, `edge_score`): for every pixel of a body's contour, the best ink the
scene really drew within 2 px of it against the nearest floor pixel that shows, after the contact shadow, as
a ratio of linear sRGB luminance; a body's number is the 10th percentile over its contour; the line is 3.0 to 1.

What it runs on (since floor pass 4): whatever the scene draws on the ground at second 30 of the dev rider's
own run with the land's pack standing: the painted bodies the pack holds (the Boar Raiders, the hounds), the
stand-ins of the others, and the painted things and solids, in the four windows. A body is found without any
guess of its colours: the same moment is drawn once with the painted floor and once with the ground alone as
the scene's stand-in (dev/floor.ts, `ground(false)`), and a body is where the two stills are the same. A solid
or a thing is found the same way and is no body: the rows are told apart by eye on the plate. Not run: the
nine fixed patches of the proof (the bodies stand where the run put them: every body in view is measured).
"""
import json, os, sys
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
STILLS = os.path.join(ROOT, 'out', 'work', 'floors', 'stills')
LINE = 3.0   # STATED: game-plan/BALANCE-feel.md, `Pass number`: "at least `3.0:1` in linear sRGB luminance"
NEAR = np.array([[0, 0, 1, 0, 0], [0, 1, 1, 1, 0], [1, 1, 1, 1, 1], [0, 1, 1, 1, 0], [0, 0, 1, 0, 0]], np.uint8)  # 2 px
SMALLEST = 120  # pixels: smaller equal spots are not bodies (a pixel of ground that happens to agree)

def luminance(rgb):
    u = rgb.astype(np.float64) / 255
    v = np.where(u <= .04045, u / 12.92, ((u + .055) / 1.055) ** 2.4)
    return .2126 * v[..., 0] + .7152 * v[..., 1] + .0722 * v[..., 2]

def ratio(a, b): return (np.maximum(a, b) + .05) / (np.minimum(a, b) + .05)
def dt(a): return cv2.distanceTransform(a.astype(np.uint8), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)

def nearest_floor(y, visible):
    _, units = cv2.distanceTransformWithLabels((~visible).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    q = np.zeros(units.max() + 1); q[units[visible]] = y[visible]
    return q[units]

def measure(window, moment='crowd'):
    on = np.asarray(Image.open(os.path.join(STILLS, f'floor-{window}-{moment}-floor.png')).convert('RGB'))
    # the same moment with the ground alone as the stand-in (the bodies and the things as in `on`); before floor
    # pass 4 the still with the whole pack off, in which the bodies were the scene's stand-ins
    alone = os.path.join(STILLS, f'floor-{window}-{moment}-painted-on-standin-ground.png')
    off = np.asarray(Image.open(alone if os.path.exists(alone) else os.path.join(STILLS, f'floor-{window}-{moment}-standin-ground.png')).convert('RGB'))
    same = (np.abs(on.astype(int) - off.astype(int)).max(-1) == 0)
    n, lab, st, _ = cv2.connectedComponentsWithStats(same.astype(np.uint8), connectivity=8)
    m = np.zeros(same.shape, bool)
    for i in range(1, n):
        if st[i, 4] >= SMALLEST: m |= lab == i
    din, dout = dt(m), dt(~m)
    core = m & (din <= 1)
    def best_ink(picture):
        y = luminance(picture)
        bg = nearest_floor(y, ~m & (dout > 1.5))
        ink = ratio(y, bg) * (m & (din <= 3))      # the ink the scene drew: the outline pair's band at the edge
        return cv2.dilate(ink.astype(np.float32), NEAR)
    best, before = best_ink(on), best_ink(off)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8)
    bodies = []
    for i in range(1, n):
        c = core & (lab == i)
        if c.sum() < 20: continue
        bodies.append({'x': int(st[i, 0]), 'y': int(st[i, 1]), 'w': int(st[i, 2]), 'h': int(st[i, 3]),
                       'p10': round(float(np.percentile(best[c], 10)), 3), 'p10_on_the_standin_ground': round(float(np.percentile(before[c], 10)), 3), 'median': round(float(np.median(best[c])), 3), 'contour_px': int(c.sum())})
    return on, bodies

def main():
    out = {'made_by': 'tests/world/floors/outline_measure.py', 'line': LINE, 'bodies': 'all the scene drew on the ground with the pack standing: painted bodies, stand-ins, things and solids', 'windows': {}}
    facts = json.load(open(os.path.join(STILLS, 'FACTS.json')))
    out['seed'], out['second'] = facts['seed'], facts['second']
    plate = sys.argv[sys.argv.index('--plate') + 1] if '--plate' in sys.argv else None
    for w in ('phoneUpright', 'wide', 'ipad', 'phoneSideways'):
        img, bodies = measure(w)
        worst = min(bodies, key=lambda b: b['p10'])
        rider = max(bodies, key=lambda b: b['w'] * b['h'])  # the largest found: the rider with lance, cape and ring
        others = [b for b in bodies if b is not rider]
        out['windows'][w] = {'bodies_measured': len(bodies), 'worst_p10': worst['p10'],
                             'the_largest_body_p10 (the rider, by its size)': rider['p10'], 'the_largest_body_p10_on_the_standin_ground': rider['p10_on_the_standin_ground'],
                             'worst_p10_of_the_others': min(b['p10'] for b in others), 'others_under_the_line': sum(b['p10'] < LINE for b in others), 'median_p10': round(float(np.median([b['p10'] for b in bodies])), 3),
                             'under_the_line': sum(b['p10'] < LINE for b in bodies), 'worst_at': [worst['x'], worst['y'], worst['w'], worst['h']]}
        print(w, out['windows'][w])
        if plate and w == 'phoneUpright':
            tiles = []
            for b in sorted(bodies, key=lambda b: b['p10'])[:6]:
                cx, cy = b['x'] + b['w'] // 2, b['y'] + b['h'] // 2
                x0, y0 = max(0, min(img.shape[1] - 160, cx - 80)), max(0, min(img.shape[0] - 160, cy - 80))
                t = Image.fromarray(img[y0:y0 + 160, x0:x0 + 160]).resize((480, 480), Image.NEAREST)
                tiles.append(t)
            sheet = Image.new('RGB', (480 * len(tiles) + 8 * (len(tiles) - 1), 480), 'black')
            for i, t in enumerate(tiles): sheet.paste(t, (i * 488, 0))
            sheet.save(plate, quality=92, subsampling=0)
    out['pass'] = all(v['under_the_line'] == 0 for v in out['windows'].values())
    json.dump(out, open(os.path.join(HERE, 'outline.json'), 'w'), indent=1); open(os.path.join(HERE, 'outline.json'), 'a').write('\n')
    print('outline measure:', 'pass' if out['pass'] else 'UNDER THE LINE')

if __name__ == '__main__':
    main()
