#!/usr/bin/env python3
"""assets-src/walls-la1/make.py: the map wall's WORKING pictures, made from the tool's own files in original/.

  python3 assets-src/walls-la1/make.py            writes run_top.png, run_left.png, corner_ul.png,
                                                  part.dev.json and make.json
  python3 assets-src/walls-la1/make.py --check    writes nothing; exit 0 only when all of them are as this
                                                  script makes them from original/ today

WORKING pictures, not approved (the lead's order of Dec 4, 2026, 1:06 AM MT): nothing here is in the game,
the pack or the register. The manifest is named part.dev.json so that the packer, which takes a folder by its
part.json, does not take this one; the dev page's still script copies it to a folder of its own under out/.

The tool's files in original/ are never written. What is done to them, all by this script:
  - run_top: the take's three rows are cut by their alpha, each brought to the first row's courses (a
    stretch between its own course lines, a few pixels), joined A|B|C|A along a line of least difference in
    the stretch where two rows show the same merlon, so that the whole run repeats by itself;
  - run_left: the same from the take's three columns;
  - corner_ul: the take's right tower, cut at a course line of its face (so that its top stands in the clear
    band over the face, kit/addenda/016-the-hold-under-the-strip.md rule 1) and scaled;
  - the three of them cast toward the kept pillar's colours (assets-src/floor-la1/solid_pillar_a.png, read by
    this script, the method of assets-src/floor-la1/ground.py `cast`), a PICK, and scaled DOWN only;
  - under the upper run and beside the left run, on the floor's side of the face line: the shade the wall
    casts at its foot, written by this script into the same picture (no take); the manifest's anchor of a
    run lies on the face line.
The ground beyond a wall is no picture of this folder: the floor that lies there, under the painter's box of
dusk (src/world/floors/look.ts, WALL_LOOK.beyond).
No clock and no random number: the same originals give the same bytes.
Needs Python 3 with Pillow and numpy.
"""
import hashlib, io, json, math, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
FLOOR = os.path.join(ROOT, 'assets-src', 'floor-la1')
sys.path.insert(0, FLOOR)
from ground import _path, cast, FEATHER_PX  # noqa: E402 (the least-cost line and the colour curve of the kept floor)

TAKE_TOP = 'original/wall_run_top_t1.png'
TAKE_LEFT = 'original/wall_run_left_t1.png'
TAKE_CORNER = 'original/wall_corner_t1.png'
# The name of the setting the run's length is read by (a Walled Courtyard's side, src/data/settings.json).
RUN_SETTING = 'courtyard_size_L'
SOLID = 128            # an alpha at and over which a pixel of a take is the wall
# PICK (by eye on the dev page's stills beside the kept pillar): how far the takes' colours go to the kept
# pillar's own, 0 not at all, 1 wholly. A fresh eye faults the takes' stone as pinker and darker than LA1's
# and the kept pillar's (the pillar's middle colour 150,122,73; the take's 127,97,69, read by this script).
CAST_SHARE = 0.7
CAST_SHARES = [1, 5, 10, 25, 50, 75, 90, 95, 99]
# PICK: which of the take's merlons begin and end a period (counted from 0 along the take): the top take's
# rows show eleven, the first to the last are ten whole steps; the left take's columns show fourteen, the
# second to the thirteenth are eleven whole steps (its first step is shorter than the others, its last merlon
# is cut by the picture's edge).
PERIOD_TOP = (0, 10)
PERIOD_LEFT = (1, 12)
# PICK: the corner tower is 1.25 L wide, a little wider than the side wall is thick (1.07 L as made here),
# and keeps its ledge and three courses of its face (the take painted five: with five its top would stand
# 0.5 L under the strip; rule 1 of kit/addenda/016 shows 1.5 L over the face). A look value of a WORKING
# picture, not a size of the rules.
TOWER_L = 1.25
TOWER_COURSES = 3
TOWER_PIECE = 1        # 0: the take's left tower, 1: its right one (its ivy ends above the cut)
# PICK, by eye on the stills: the foot's shade (the light of LA1 comes from the upper left, so the upper and
# the left wall both cast onto the field): its depth in L, its strongest alpha and its colour.
FOOT = {'top_l': 0.5, 'left_l': 0.34, 'alpha': 0.42, 'rgb': [18, 22, 20]}


def sharpest():
    """The most pixels 1 L takes in any of the four windows (assets-src/floor-la1/make.py, sharpest)."""
    windows = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']
    s = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    area, lo, hi = s['view_area_L2']['value'], s['view_min_aspect']['value'], s['view_max_aspect']['value']
    best = 0.0
    for w in windows.values():
        if not isinstance(w, dict) or not w.get('width', 0) > 0: continue
        ar = w['width'] / w['height']; c = min(hi, max(lo, ar))
        width_l = math.sqrt(area * c); height_l = math.sqrt(area / c)
        if ar > hi: width_l = height_l * ar
        best = max(best, w['width'] / width_l)
    return best


def setting(name):
    row = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))[name]
    assert row['kind'] == 'number' and row['unit'] == 'L', name
    return row['value']


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def take(rel):
    return np.asarray(Image.open(os.path.join(HERE, rel)).convert('RGBA'))


def bands(solid, axis, share=0.0):
    """The stretches along `axis` in which the take holds a piece: [(from, to)]. `share`: the part of a row
    (or a column) that must be solid for it to count (a stray pixel under a wall's foot is no row of it)."""
    on = solid.mean(axis=1 - axis) > share
    out, start = [], None
    for i, v in enumerate(on):
        if v and start is None: start = i
        if not v and start is not None: out.append((start, i)); start = None
    if start is not None: out.append((start, len(on)))
    return [b for b in out if b[1] - b[0] > 8]


def merlons(strip):
    """Where each merlon of a strip (the wall along x, its merlons at its top) begins, in pixels."""
    a = strip[..., 3] >= SOLID
    full = int(np.argmax(a.mean(axis=1) > 0.98))          # the first row the wall fills: the parapet's top
    top = a[max(2, full // 4):max(3, full // 2)].mean(axis=0) > 0.5
    return [x for x in range(1, len(top)) if top[x] and not top[x - 1]], full


def lines(strip, level):
    """The rows of a strip's dark course lines (its mean light under `level`, a low point), and its height."""
    a = strip[..., 3] >= SOLID
    lum = (strip[..., :3].mean(axis=2) * a).sum(axis=1) / np.maximum(1, a.sum(axis=1))
    return [k for k in range(1, len(lum) - 1) if lum[k] < level and lum[k] <= lum[k - 1] and lum[k] < lum[k + 1]]


def to_courses(strip, mine, theirs, height):
    """`strip` stretched between its own course lines `mine` so that they lie on `theirs` (each of `mine` goes
    to the nearest of `theirs` within 8 pixels; the others stay between), to `height` rows."""
    pairs = [(0.0, 0.0)]
    for m in mine:
        near = min(theirs, key=lambda t: abs(t - m))
        if abs(near - m) <= 8 and near > pairs[-1][1] and m > pairs[-1][0]: pairs.append((float(m), float(near)))
    pairs.append((float(strip.shape[0]), float(height)))
    ys = np.interp(np.arange(height) + 0.5, [p[1] for p in pairs], [p[0] for p in pairs]) - 0.5
    y0 = np.clip(np.floor(ys).astype(int), 0, strip.shape[0] - 1); y1 = np.clip(y0 + 1, 0, strip.shape[0] - 1)
    f = np.clip(ys - y0, 0, 1)[:, None, None]
    pre = premul(strip)
    return unpremul(pre[y0] * (1 - f) + pre[y1] * f), pairs


def premul(rgba):
    a = rgba.astype(np.float32)
    a[..., :3] *= a[..., 3:4] / 255.0
    return a


def unpremul(pre):
    out = pre.copy()
    al = np.maximum(out[..., 3:4], 1e-3)
    out[..., :3] = np.where(out[..., 3:4] > 0.5, out[..., :3] * 255.0 / al, 0)
    return np.clip(out + 0.5, 0, 255).astype(np.uint8)


def ring(strips, start, period):
    """The strips (each the wall along x, the same height) joined one after the other into one that repeats
    along x: strip i lies from i * period, and where two lie over each other (`over` pixels: the same
    merlon of both) they meet on a line of least difference. Returns the ring and, for every join, the mean
    difference along its line (the sum of the squares of the four channels' differences, premultiplied)."""
    n = len(strips)
    h = strips[0].shape[0]
    over = min(s.shape[1] for s in strips) - start - period
    assert over > 16, over
    out = np.zeros((h, n * period, 4), np.float32)
    joins = []
    for i in range(n):
        a = premul(strips[i][:, start:start + period + over])
        b = premul(strips[(i + 1) % n][:, start:start + over])
        out[:, i * period + over:(i + 1) * period] = a[:, over:period]
        tail = a[:, period:period + over]
        d = ((tail - b) ** 2).sum(axis=2)
        cost = d + np.roll(d, 1, 1); cost[:, :4] = np.inf; cost[:, -4:] = np.inf
        s, mean = _path(cost, False)
        xs = np.arange(over)[None, :]
        w = np.clip((xs - s[:, None]) / FEATHER_PX + 0.5, 0, 1)[..., None]   # 0: the strip that ends, 1: the one that begins
        at = ((i + 1) % n) * period
        out[:, at:at + over] = tail * (1 - w) + b * w
        joins.append({'after': i, 'over_px': int(over), 'mean_cost': round(float(mean), 2), 'line_from_px': int(s.min()), 'line_to_px': int(s.max()), 'line_px': [int(v) for v in s]})
    return unpremul(out), joins


def scaled(rgba, w, h):
    """Down only, on premultiplied colour."""
    assert w <= rgba.shape[1] and h <= rgba.shape[0], (w, h, rgba.shape)
    pre = premul(rgba)
    chans = [np.asarray(Image.fromarray(pre[..., c]).resize((w, h), Image.LANCZOS)) for c in range(4)]
    return unpremul(np.clip(np.stack(chans, axis=2), 0, 255))


def pillar_curve():
    """The kept pillar's colours at CAST_SHARES, a channel (its solid pixels)."""
    p = np.asarray(Image.open(os.path.join(FLOOR, 'solid_pillar_a.png')).convert('RGBA'))
    px = p[p[..., 3] >= 200][:, :3].astype(np.float64)
    return [[float(np.percentile(px[:, c], q)) for q in CAST_SHARES] for c in range(3)]


def toward_pillar(rgba, curve):
    """The take's solid pixels sent CAST_SHARE of the way to the kept pillar's colours at the same shares."""
    solid = rgba[..., 3] >= SOLID
    px = rgba[solid][:, :3]
    full = cast(px[None, :, :], CAST_SHARES, curve)[0].astype(np.float32)
    # The curve is read on the solid pixels and laid on every pixel (the soft edge too).
    out = rgba.copy()
    lut = []
    for c in range(3):
        order = np.argsort(px[:, c], kind='stable')
        v = px[order, c].astype(np.float64); o = full[order, c].astype(np.float64)
        table = np.interp(np.arange(256), v, o)
        lut.append(table)
        out[..., c] = np.clip(rgba[..., c] * (1 - CAST_SHARE) + table[rgba[..., c]] * CAST_SHARE + 0.5, 0, 255).astype(np.uint8)
    return out


def png(rgba):
    buf = io.BytesIO()
    Image.fromarray(rgba, 'RGBA').save(buf, 'PNG', optimize=False, compress_level=9)
    return buf.getvalue()


def build():
    facts = {'originals': {t: sha(os.path.join(HERE, t)) for t in (TAKE_TOP, TAKE_LEFT, TAKE_CORNER)}}
    run_l = setting(RUN_SETTING)
    ppl_want = sharpest()
    run_px = int(round(run_l * ppl_want))
    ppl = run_px / run_l
    curve = pillar_curve()
    files = {}

    # The upper wall's run.
    t = take(TAKE_TOP)
    rows = bands(t[..., 3] >= SOLID, 0, 0.02)
    assert len(rows) == 3, rows
    strips = [t[a:b] for a, b in rows]
    starts, _ = merlons(strips[0])
    period = starts[PERIOD_TOP[1]] - starts[PERIOD_TOP[0]]
    steps = PERIOD_TOP[1] - PERIOD_TOP[0]
    first = lines(strips[0], 60)
    height = strips[0].shape[0]
    fitted, how = [strips[0]], []
    for s in strips[1:]:
        f, pairs = to_courses(s, lines(s, 60), first, height)
        fitted.append(f); how.append(pairs)
    joined, joins = ring(fitted, 0, period)
    k = run_px / joined.shape[1]
    top = scaled(toward_pillar(joined, curve), run_px, int(round(height * k)))
    files['run_top.png'] = top
    facts['run_top'] = {'rows': rows, 'merlons_px': starts, 'period_px': int(period), 'steps_a_period': steps, 'course_lines_px': first, 'stretched': how,
                        'joins': joins, 'scale': round(k, 6), 'px': [int(top.shape[1]), int(top.shape[0])], 'step_L': round(run_l / (3 * steps), 4), 'depth_L': round(top.shape[0] / ppl, 4)}

    # The left wall's run: the take's columns, turned so that the wall runs along x for the join, and back.
    t = take(TAKE_LEFT)
    cols = bands(t[..., 3] >= SOLID, 1, 0.02)
    assert len(cols) == 3, cols
    width = min(b - a for a, b in cols)
    strips = [np.ascontiguousarray(np.transpose(t[:, a:a + width], (1, 0, 2))) for a, b in cols]
    starts, _ = merlons(strips[0])
    period_l = starts[PERIOD_LEFT[1]] - starts[PERIOD_LEFT[0]]
    steps_l = PERIOD_LEFT[1] - PERIOD_LEFT[0]
    lowest = max(int(np.argmax(s[..., 3].max(axis=0) >= SOLID)) for s in strips)   # a column's first painted pixel along the wall
    joined, joins = ring(strips, starts[PERIOD_LEFT[0]], period_l)
    k_l = run_px / joined.shape[1]
    left = scaled(toward_pillar(np.ascontiguousarray(np.transpose(joined, (1, 0, 2))), curve), int(round(width * k_l)), run_px)
    files['run_left.png'] = left
    facts['run_left'] = {'cols': cols, 'merlons_px': starts, 'period_px': int(period_l), 'steps_a_period': steps_l, 'first_painted_px': lowest, 'joins': joins,
                         'scale': round(k_l, 6), 'px': [int(left.shape[1]), int(left.shape[0])], 'step_L': round(run_l / (3 * steps_l), 4), 'depth_L': round(left.shape[1] / ppl, 4)}

    # The corner's tower.
    t = take(TAKE_CORNER)
    solid = t[..., 3] >= SOLID
    pieces = bands(solid, 1)
    assert len(pieces) == 2, pieces
    x0, x1 = pieces[TOWER_PIECE]
    (y0, y1), = bands(solid[:, x0:x1], 0)
    tower = t[y0:y1, x0:x1]
    # The face's course lines: the dark rows of the tower's lower part that run its whole width.
    a = tower[..., 3] >= SOLID
    lum = (tower[..., :3].mean(axis=2) * a).sum(axis=1) / np.maximum(1, a.sum(axis=1))
    wide = a.mean(axis=1) > 0.9
    dark = [y for y in range(1, len(lum) - 1) if wide[y] and lum[y] < 55 and lum[y] <= lum[y - 1] and lum[y] < lum[y + 1]]
    courses = [dark[0]]
    for y in dark[1:]:
        if y - courses[-1] > 12: courses.append(y)
    # From the foot upward: the last line is the foot's own outline; five courses stand over it.
    foot = courses[-1]
    per = (foot - courses[-6]) / 5.0
    cut = min(courses, key=lambda y: abs(y - (foot - (5 - TOWER_COURSES) * per)))
    tower = tower[:cut + 3].copy()            # the course line itself and its two rows of outline stay as the new foot
    k_c = TOWER_L * ppl / tower.shape[1]
    tw, th = int(round(tower.shape[1] * k_c)), int(round(tower.shape[0] * k_c))
    corner = scaled(toward_pillar(tower, curve), tw, th)
    files['corner_ul.png'] = corner
    # Its place: its middle on the middle of the side wall's thickness, its foot on the upper wall's face line.
    anchor = [round(tw / 2 + left.shape[1] / 2, 2), float(th)]
    facts['corner_ul'] = {'piece_box': [int(x0), int(y0), int(x1), int(y1)], 'course_lines_px': courses, 'cut_at_px': int(cut), 'scale': round(k_c, 6), 'px': [tw, th],
                          'anchor_px': anchor, 'wide_L': round(tw / ppl, 4), 'tall_L': round(th / ppl, 4)}

    # The foot's shade: strongest on the face line, gone at its depth (a smooth fall), in the run's own picture.
    def shade(depth_l):
        n = int(round(depth_l * ppl))
        return np.clip((1 - (np.arange(n) + 0.5) / n) ** 1.6 * FOOT['alpha'] * 255 + 0.5, 0, 255).astype(np.uint8)
    f = shade(FOOT['top_l'])
    ft = np.zeros((len(f), top.shape[1], 4), np.uint8); ft[..., :3] = FOOT['rgb']; ft[..., 3] = f[:, None]
    files['run_top.png'] = np.concatenate([top, ft], axis=0)
    anchor_top = [0.0, float(top.shape[0])]
    f = shade(FOOT['left_l'])
    fl = np.zeros((left.shape[0], len(f), 4), np.uint8); fl[..., :3] = FOOT['rgb']; fl[..., 3] = f[None, :]
    files['run_left.png'] = np.concatenate([left, fl], axis=1)
    anchor_left = [float(left.shape[1]), 0.0]
    facts['foot'] = {'top_px': int(ft.shape[0]), 'left_px': int(fl.shape[1]), **FOOT}

    part = {
        'part': 'walls-la1',
        'pack': 'walls-la1-dev',
        'working': 'WORKING pictures, not approved: a dev page proof, nothing in the game, the pack or the register (the lead\'s order of Dec 4, 2026, 1:06 AM MT). Named part.dev.json so that the packer does not take this folder.',
        'size': {'px': run_px, 'setting': RUN_SETTING},
        'alpha': 'asis',
        'anchor': 'centre',
        'frames': [
            {'name': 'run_top', 'file': 'run_top.png', 'anchor': anchor_top, 'from': TAKE_TOP},
            {'name': 'run_left', 'file': 'run_left.png', 'anchor': anchor_left, 'from': TAKE_LEFT},
            {'name': 'corner_ul', 'file': 'corner_ul.png', 'anchor': anchor, 'from': TAKE_CORNER},
        ],
    }
    facts['px_per_L'] = round(ppl, 6)
    facts['sharpest_px_per_L'] = round(ppl_want, 6)
    facts['run_L'] = run_l
    out = {name: png(img) for name, img in files.items()}
    out['part.dev.json'] = (json.dumps(part, indent=2) + '\n').encode()
    facts['made'] = {name: hashlib.sha256(b).hexdigest() for name, b in sorted(out.items())}
    out['make.json'] = (json.dumps(facts, indent=2) + '\n').encode()
    return out


def main():
    out = build()
    check = '--check' in sys.argv
    bad = 0
    for name, data in out.items():
        path = os.path.join(HERE, name)
        if check:
            if not os.path.exists(path) or open(path, 'rb').read() != data:
                print(f'walls-la1: {name} is not as make.py makes it'); bad += 1
        else:
            open(path, 'wb').write(data)
            print(f'walls-la1: {name} {len(data)} B')
    if check: print('walls-la1: all as made' if not bad else f'walls-la1: {bad} differ')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
