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

REGULAR_L = 0.75  # the measure's own split, no number of the game: a found thing under this on both sides is read as a regular body
WINDOWS = ('phoneUpright', 'wide', 'ipad', 'phoneSideways')
PALE = (219, 212, 206)

def px_per_l(window):
    return next(l['pxPerL'] for l in json.load(open(os.path.join(HERE, 'layouts.json')))['layouts'].values() if l['window'] == window)

def main():
    out = {'made_by': 'tests/world/floors/outline_measure.py', 'line': LINE,
           'found': 'all the scene drew on the ground with the pack standing: painted bodies, stand-ins, things and solids',
           'regular_bodies': f'the found things under {REGULAR_L} L on both sides: by the plate, the painted Boar Raiders', 'windows': {}}
    facts = json.load(open(os.path.join(STILLS, 'FACTS.json')))
    out['seed'], out['second'] = facts['seed'], facts['second']
    plate = sys.argv[sys.argv.index('--plate') + 1] if '--plate' in sys.argv else None
    rows = []
    for w in WINDOWS:
        img, found = measure(w)
        cut = REGULAR_L * px_per_l(w)
        regular = sorted([b for b in found if b['w'] < cut and b['h'] < cut], key=lambda b: b['p10'])
        rest = [b for b in found if not (b['w'] < cut and b['h'] < cut)]
        p = [b['p10'] for b in regular]
        out['windows'][w] = {'found': len(found), 'regular_bodies': len(regular),
                             'regular_worst_p10': min(p), 'regular_median_p10': round(float(np.median(p)), 3), 'regular_best_p10': max(p),
                             'regular_under_the_line': sum(v < LINE for v in p),
                             'regular_worst_p10_on_the_standin_ground': min(b['p10_on_the_standin_ground'] for b in regular),
                             'regular_median_of_the_contour_medians': round(float(np.median([b['median'] for b in regular])), 3),
                             'the_rest (x, y, w, h, p10, p10 on the stand-in ground)': [[b['x'], b['y'], b['w'], b['h'], b['p10'], b['p10_on_the_standin_ground']] for b in rest]}
        print(w, {k: v for k, v in out['windows'][w].items() if not k.startswith('the_rest')})
        tiles = []
        for b in regular[:4]:  # the four lowest of the window, each 120 px of the still at 300%
            cx, cy = b['x'] + b['w'] // 2, b['y'] + b['h'] // 2
            x0, y0 = max(0, min(img.shape[1] - 120, cx - 60)), max(0, min(img.shape[0] - 120, cy - 60))
            tiles.append(Image.fromarray(img[y0:y0 + 120, x0:x0 + 120]).resize((360, 360), Image.NEAREST))
        rows.append(tiles)
    if plate:
        sheet = Image.new('RGB', (368 * 4 + 8, 368 * len(rows) + 8), PALE)
        for r, tiles in enumerate(rows):
            for i, t in enumerate(tiles): sheet.paste(t, (i * 368 + 8, r * 368 + 8))
        sheet.save(plate, quality=92, subsampling=0)
        print('plate:', plate, sheet.size, 'rows:', ', '.join(WINDOWS), '(the four lowest regular bodies of each, lowest first, at 300%)')
    out['pass'] = all(v['regular_under_the_line'] == 0 for v in out['windows'].values())
    json.dump(out, open(os.path.join(HERE, 'outline.json'), 'w'), indent=1); open(os.path.join(HERE, 'outline.json'), 'a').write('\n')
    print('outline measure:', 'pass' if out['pass'] else 'UNDER THE LINE')

if __name__ == '__main__':
    main()
