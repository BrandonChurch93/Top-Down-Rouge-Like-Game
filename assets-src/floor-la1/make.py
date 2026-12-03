#!/usr/bin/env python3
"""assets-src/floor-la1/make.py: the floor's files, made from the tool's own files in original/.

  python3 assets-src/floor-la1/make.py            writes base.png, the decals, part.json and
                                                  src/world/floors/frames.json
  python3 assets-src/floor-la1/make.py --check    writes nothing; exit 0 only when all of them are as
                                                  this script makes them from original/ today

The tool's files in original/ are never written. What stands here is cut and scaled only: no colour is
changed and no alpha is cleaned (the pack cleans the tool's alpha, PACK SHAPE of the sheets' builder).
No clock and no random number: the same originals give the same bytes.
Needs Python 3 with Pillow, numpy and OpenCV (cv2: the connected parts of a sheet of cut-outs).
"""
import hashlib, io, json, math, os, sys
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
FRAMES_JSON = os.path.join(ROOT, 'src', 'world', 'floors', 'frames.json')
SOLIDS_JSON = os.path.join(ROOT, 'src', 'world', 'floors', 'solids.json')
sys.path.insert(0, HERE)
from solids import build_solids  # noqa: E402 (the three solid props: solids.py beside this file)

# PICK: a paving slab's side is 0.27 L, LA1's painted scale
# (references/drafts/round-6/extra/ground/pair/NOTE.md, line 8: "a paving slab is 40 px wide (0.27 L)").
SLAB_L = 0.27
# PICK: a clump of flowers is 0.6 L across. LA1's clumps are 40 to 80 px across at its 150 px a L
# (same NOTE.md, line 8, for the scale; read by ruler on references/approved/LA1, the clumps at its right edge).
FLOWERS_L = 0.6
# PICK: the longest stretch of worn earth (the long drift of the sheet) is 7 L long: at that size the grass
# tufts painted on the wear are as small as the base's own tufts (read by ruler on the two takes), and LA1's
# longest wear runs across its meadow (references/approved/ LA1; the lead's eye of Dec 3, 2026, 2:08 AM MT:
# "paths of many sizes that join the paving").
EARTH_LONGEST_L = 7.0
# The side of the middle slab of the fourth sheet of decals, in that sheet's pixels: read by ruler on the take
# (its slabs are 56 to 100 px from corner to corner, the middle one 78 px, so 55 px a side). A reading of a
# picture, not a size of the game: with SLAB_L it gives the sheet's scale.
SLAB_PX_SHEET_4 = 55.0

def sharpest():
    """The most pixels 1 L takes in any of the four windows: the sum of pipeline/art/pack.mjs (sharpest)
    and of src/core/window.ts (visibleArea), from config/showcase.json and src/data/settings.json by name."""
    windows = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']
    s = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    area, lo, hi = s['view_area_L2']['value'], s['view_min_aspect']['value'], s['view_max_aspect']['value']
    out = {}
    for name, w in windows.items():
        if not isinstance(w, dict) or not w.get('width', 0) > 0: continue
        ar = w['width'] / w['height']; c = min(hi, max(lo, ar))
        width_l = math.sqrt(area * c); height_l = math.sqrt(area / c)
        if ar > hi: width_l = height_l * ar
        out[name] = w['width'] / width_l
    return max(out.values()), out

def parts_of(path, grow=41, level=128):
    """The separate cut-outs of a sheet, each the box of its solid pixels, in reading order (rows of the
    sheet, then left to right). Pixels nearer than `grow` belong to one cut-out (a scatter of pebbles)."""
    im = Image.open(path).convert('RGBA')
    solid = (np.asarray(im)[..., 3] > level).astype(np.uint8)
    n, lab = cv2.connectedComponents(cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (grow, grow))))
    boxes = []
    for i in range(1, n):
        ys, xs = np.nonzero((lab == i) & (solid > 0))
        boxes.append((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    row = lambda b: 0 if (b[1] + b[3]) / 2 < im.height / 2 else 1
    boxes.sort(key=lambda b: (row(b), b[0]))
    return im, boxes

def groups_of(path, count, rows, grow=25, level=128):
    """The `count` cut-outs of a sheet whose cut-outs have loose crumbs round them (tufts, chips): the
    `count` largest joined shapes, each with the crumbs nearest to it, in reading order (`rows` rows, then left
    to right). Each is given as its box and a copy of the sheet in which every other cut-out is clear."""
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)
    solid = (a[..., 3] > level).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (grow, grow))))
    big = sorted(range(1, n), key=lambda i: -st[i, 4])[:count]
    assert len(big) == count, (n, count)
    # every pixel's nearest large shape
    dist = np.stack([cv2.distanceTransform((lab != i).astype(np.uint8), cv2.DIST_L2, 3) for i in big])
    near = dist.argmin(0)
    out = []
    for k in range(count):
        mine = (near == k) & (a[..., 3] > 0)
        ys, xs = np.nonzero(mine & (solid > 0))
        box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        own = a.copy(); own[~mine] = 0
        out.append((box, Image.fromarray(own, 'RGBA')))
    band = lambda b: min(rows - 1, int((b[1] + b[3]) / 2 * rows / im.height))
    out.sort(key=lambda o: (band(o[0]), o[0][0]))
    return im, out

def one_slab_px(im):  # noqa: the lone slabs of a sheet
    """The side of one slab in the sheet's pixels: the slabs that stand alone are squares on a corner, so the
    side is the box's width over the root of two (the median of the lone slabs of the upper row)."""
    solid = (np.asarray(im)[..., 3] > 128).astype(np.uint8)
    solid[im.height // 2:] = 0  # the paving is the sheet's upper row
    n, _, st, _ = cv2.connectedComponentsWithStats(solid)
    areas = sorted(st[i, 4] for i in range(1, n) if st[i, 4] > 1000)
    lone = [st[i] for i in range(1, n) if st[i, 4] > 1000 and st[i, 4] < 1.5 * areas[0]]
    return float(np.median([(s[2] + s[3]) / 2 for s in lone])) / math.sqrt(2)

def cut(im, box, factor, pad=6):
    """One cut-out, with `pad` clear pixels round it, scaled down by `factor` (never up) with its colours
    weighted by their alpha, so no fringe of the clear pixels' colour comes in."""
    assert factor <= 1.0, 'a picture is never scaled up'
    x0, y0, x1, y1 = box
    c = im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))
    w, h = max(1, round(c.width * factor)), max(1, round(c.height * factor))
    return c.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')

def png_bytes(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=False); return b.getvalue()

def sha(b): return hashlib.sha256(b).hexdigest()

def build():
    px_per_l, windows = sharpest()
    files = {}
    originals = {}
    def orig(name):
        p = os.path.join(HERE, 'original', name)
        originals['original/' + name] = sha(open(p, 'rb').read())
        return p
    # The base: the tool's file as it is, byte for byte. It is laid at the sharpest window's pixels a L, so no
    # window ever shows it larger than it was painted (never stretched, LR330 point 1).
    base_bytes = open(orig('floor_base_t9.png'), 'rb').read()
    base = Image.open(io.BytesIO(base_bytes)).convert('RGB')
    files['base.png'] = base_bytes
    tile_l = base.width / px_per_l
    mean = np.asarray(base).reshape(-1, 3).mean(0)
    under = '#%02x%02x%02x' % tuple(int(round(v)) for v in mean)
    frames = [{'name': 'base', 'file': 'base.png', 'alone': True, 'opaque': True}]
    sizes = {'base': [base.width, base.height]}
    # Each made file's original: its path and sha256, so that each file of the game is traced to the tool's file.
    came = {'base': 'original/floor_base_t9.png'}
    # The flowers: the two clumps of the first sheet. Its paving and the second sheet's are no longer cut (few,
    # small and clean beside LA1's: the lead's eye of Dec 3, 2026, 2:08 AM MT), nor is its scatter of pale pebbles.
    im, boxes = parts_of(orig('floor_decals_t1.png'))
    assert len(boxes) == 6, boxes
    flowers_px_per_l = max(boxes[3][2] - boxes[3][0], boxes[4][2] - boxes[4][0]) / FLOWERS_L
    for name, box in zip(['flowers_yellow', 'flowers_violet'], boxes[3:5]):
        came[name] = 'original/floor_decals_t1.png'
        out = cut(im, box, px_per_l / flowers_px_per_l)
        files[name + '.png'] = png_bytes(out); sizes[name] = [out.width, out.height]
    # The loose stones: the four scatters of the second sheet, at that sheet's own slab size.
    im, boxes = parts_of(orig('floor_decals_t2.png'), grow=81)
    assert len(boxes) == 8, boxes
    slab2_px_per_l = one_slab_px(im) / SLAB_L
    for name, box in zip(['stones_a', 'stones_b', 'stones_c', 'stones_d'], boxes[4:]):
        out = cut(im, box, px_per_l / slab2_px_per_l); came[name] = 'original/floor_decals_t2.png'
        files[name + '.png'] = png_bytes(out); sizes[name] = [out.width, out.height]
    # The paving: the five worn groups of the fourth sheet, each with its own fringe of worn earth, at the
    # size that makes its middle slab LA1's 0.27 L.
    im, groups = groups_of(orig('floor_decals_t4.png'), 5, 2)
    slab4_px_per_l = SLAB_PX_SHEET_4 / SLAB_L
    for name, (box, own) in zip(['paving_a', 'paving_b', 'paving_c', 'paving_d', 'paving_e'], groups):
        out = cut(own, box, px_per_l / slab4_px_per_l); came[name] = 'original/floor_decals_t4.png'
        files[name + '.png'] = png_bytes(out); sizes[name] = [out.width, out.height]
    # The worn earth: the five broad stretches of the sixth sheet (two long drifts, a large patch with bays, a
    # middle one, a small one), at one scale.
    im, groups = groups_of(orig('floor_earth_t6.png'), 5, 3)
    earth_px_per_l = max(max(b[2] - b[0], b[3] - b[1]) for b, _ in groups) / EARTH_LONGEST_L
    for name, (box, own) in zip(['earth_a', 'earth_b', 'earth_c', 'earth_d', 'earth_e'], groups):
        out = cut(own, box, px_per_l / earth_px_per_l); came[name] = 'original/floor_earth_t6.png'
        files[name + '.png'] = png_bytes(out); sizes[name] = [out.width, out.height]
    for name in sorted(n for n in sizes if n != 'base'):
        frames.append({'name': name, 'file': name + '.png'})
    trace = lambda n: {'original': 'assets-src/floor-la1/' + came[n], 'original_sha256': originals[came[n]]}
    # `from`: the pack's word for the tool's untouched file a frame was made from (it hashes the file itself).
    for f in frames: f['from'] = came[f['name']]
    # The three solid props (solids.py): their frames carry their own ground pivot and `from`.
    solid_files, solid_frames, solid_rows, solid_originals = build_solids(px_per_l, png_bytes)
    files.update(solid_files); frames.extend(solid_frames); originals.update(solid_originals)
    for f, row in zip(solid_frames, solid_rows): sizes[f['name']] = row['px']; came[f['name']] = f['from']
    part = {
        'part': 'floor-la1', 'pack': 'la1',
        'size': {'px': base.width, 'L': round(tile_l, 6),
                 'pick': 'the base tile is laid at the sharpest window\'s pixels a L (the windows of config/showcase.json through view_area_L2, view_min_aspect and view_max_aspect of src/data/settings.json; the sum of pipeline/art/pack.mjs, sharpest), so it is never drawn larger than painted (LR330 point 1); made by assets-src/floor-la1/make.py'},
        'anchor': 'centre',
        'frames': frames,
    }
    meta = {
        'made_by': 'assets-src/floor-la1/make.py; do not edit by hand',
        'part': 'floor-la1', 'pack': part['pack'], 'pxPerL': round(px_per_l, 6), 'tileL': round(tile_l, 6), 'under': under,
        'frames': {n: {'px': sizes[n], 'wL': round(sizes[n][0] / px_per_l, 6), 'hL': round(sizes[n][1] / px_per_l, 6), **trace(n)} for n in sorted(sizes)},
        'files': {n: sha(files[n]) for n in sorted(files)},
        'originals': originals,
        'source_px_per_L': {'flowers': round(flowers_px_per_l, 3), 'stones of sheet 2': round(slab2_px_per_l, 3), 'paving of sheet 4': round(slab4_px_per_l, 3), 'earth': round(earth_px_per_l, 3)},
    }
    out = {os.path.join(HERE, n): b for n, b in files.items()}
    out[os.path.join(HERE, 'part.json')] = (json.dumps(part, indent=2) + '\n').encode()
    out[FRAMES_JSON] = (json.dumps(meta, indent=2) + '\n').encode()
    out[SOLIDS_JSON] = (json.dumps({'made_by': 'assets-src/floor-la1/make.py (solids.py); do not edit by hand', 'pack': part['pack'], 'pxPerL': round(px_per_l, 6), 'solids': solid_rows}, indent=2) + '\n').encode()
    return out, meta

def main():
    out, meta = build()
    if '--check' in sys.argv:
        bad = [os.path.relpath(p, ROOT) for p, b in out.items() if not os.path.exists(p) or open(p, 'rb').read() != b]
        for p in bad: print('make.py --check: not as made today:', p)
        sys.exit(1 if bad else 0)
    for p, b in out.items():
        os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, 'wb').write(b)
    print(json.dumps(meta, indent=1))

if __name__ == '__main__':
    main()
