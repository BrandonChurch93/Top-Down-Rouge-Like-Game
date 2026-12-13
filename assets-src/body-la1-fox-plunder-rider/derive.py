#!/usr/bin/env python3
"""Makes, from each cut key (keys/), the two frames the code lays over it: the outline pair and the flash.

Run: python3 assets-src/body-la1-fox-plunder-rider/derive.py

  edge/<key>.png   the dark edge and the ivory companion just inward of it (LR323; game-plan/BALANCE-feel.md,
                   Mounted rider edge and contact shadow, and Enemy body edge and contact shadow), as one clear
                   frame of the key's own canvas, so the code lays it over the key with the same anchor.
                   The pale line is laid at the data's strength (src/data/settings.json, edge_ivory_strength,
                   0 to 1): its share of a pixel is multiplied by it; the dark edge does not move.
  flash/<key>.png  the key's own shape in white (its alpha, nothing else), for the hit flash.

No number is typed here: the widths, the colours and the contour's alpha are read from
src/world/bodies/plan-lines.json (made from game-plan/ by plan-lines.mjs) and the size from part.json.
It ends by writing the mark's trail (the lead's mail of Dec 3, 1:30 AM MT): on each frame of part.json the word
`from`, the tool's untouched file its key was cut from (keys/index.json, `sheet`), which the pack hashes into
pack.json; and marks.json, each made file with that original's path and sha256.
THE NARROW GAPS STAY OPEN (row O3439, Dec 12, 2026; game-plan/BALANCE-feel.md l.214): no dark edge is laid in ground
bracketed by paint within the clearance (`edge_dark_L` at the part's pixels a L), by row, by column and by both
diagonals: src/world/bodies/big/dev/gaps.py, the bodies' builder's own measure. The contour, the pale line, the
flash and the keys do not move.

THE TWO LAYERS OF THE RUN (layers.json): each layer's edge is made on that layer alone, as the giants' painter asks
(its mail of Dec 5, 2026, 4:17 AM MT; drawn boar, boar's edge, rider, rider's edge). THE SEAM (the lead, 4:27 AM:
`no second dark line across his middle where the two meet at any of the four leg keys`): a rider key's edge holds
NO pixel where the rider lies over the boar's paint at ANY of the boar's keys, the rider set by that key's saddle
mark (the boar's paint grown by SEAM_GROW px, for a place between two pixels). Where the rider's outline stands
clear of the boar it keeps its dark edge whole.
"""


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


SEAM_GROW = 1
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'src', 'world', 'bodies', 'big', 'dev'))
from gaps import narrow_gaps                                         # the one measure of a narrow gap (row O3439)
LINES = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
PART = json.load(open(os.path.join(HERE, 'part.json')))
PX_PER_L = PART['size']['px'] / PART['size']['L']


def value(name):
    return LINES[name]['value']


def rgb(name):
    h = value(name).lstrip('#')
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def strength():
    """The standing pale line's strength, 0 to 1 (the lead's ruling of Dec 4, 2026, 2:47 PM MT): the data's setting
    edge_ivory_strength, read by name. The pale band's share of a pixel is multiplied by it and nothing else moves:
    at 1 a frame is the frame as it was, at 0 no pale pixel is laid and the painting shows up to the dark edge."""
    held = json.load(open(os.path.join(ROOT, 'src/data/settings.json'))).get('edge_ivory_strength')
    if held is None:
        raise SystemExit('src/data/settings.json holds no edge_ivory_strength: the pale line cannot be laid')
    return held['value']


def band(s, lo, hi):
    """The share of a pixel inside the band lo..hi of the signed distance s (soft over one pixel)."""
    return np.clip(s - lo + 0.5, 0, 1) * np.clip(hi - s + 0.5, 0, 1)


def main():
    inside = value('edge_dark_inside_L') * PX_PER_L
    outside = (value('edge_dark_L') - value('edge_dark_inside_L')) * PX_PER_L
    if outside > value('edge_dark_outside_max_L') * PX_PER_L + 1e-9:
        raise SystemExit('the dark edge would stand further outside than the plan allows')
    ivory = value('edge_ivory_L') * PX_PER_L
    clearance = value('edge_dark_L') * PX_PER_L                         # the plan's clearance of a narrow gap (gaps.py)
    pale_share = strength()
    level = value('edge_contour_alpha_pct') / 100 * 255
    dark, pale = np.array(rgb('edge_dark_rgb'), float), np.array(rgb('edge_ivory_rgb'), float)
    for sub in ('edge', 'flash'):
        os.makedirs(os.path.join(HERE, sub), exist_ok=True)
    names = sorted(n[:-4] for n in os.listdir(os.path.join(HERE, 'keys')) if n.endswith('.png'))
    # the seam: where a rider key lies over the boar's paint at any boar key
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
    layers = json.load(open(os.path.join(HERE, 'layers.json')))
    over = {n for n in names if index[n].get('layer') == 'over'}
    under_any = None
    for b, (sx, sy) in layers['saddle'].items():
        m = np.array(Image.open(os.path.join(HERE, 'keys', b + '.png')).convert('RGBA'))[..., 3] >= level
        m = ndimage.binary_dilation(m, iterations=SEAM_GROW)
        dx, dy = round(sx - layers['seat'][0]), round(sy - layers['seat'][1])   # the rider is drawn this far from its own canvas
        m = np.roll(m, (-dy, -dx), axis=(0, 1))                                  # so the boar lies here in the rider's canvas
        under_any = m if under_any is None else (under_any | m)
    bdir = os.path.join(HERE, 'beside')                                 # a choice shown beside a key on a sheet (cut-keys.py): its edge by the same rule, no key of the part
    for old in [f for f in os.listdir(bdir) if f.startswith('edge-')] if os.path.isdir(bdir) else []:
        _removes_nothing(os.path.join(bdir, old))
    besides = sorted(n[:-4] for n in os.listdir(bdir) if n.endswith('.png')) if os.path.isdir(bdir) else []
    for name in names + besides:
        is_b = name in besides
        im = np.array(Image.open(os.path.join(HERE, 'beside' if is_b else 'keys', name + '.png')).convert('RGBA'))
        a = im[..., 3].astype(float)
        m = a >= level
        # the signed distance to the contour in pixels: above 0 inside the paint
        s = np.where(m, ndimage.distance_transform_edt(m) - 0.5, -(ndimage.distance_transform_edt(~m) - 0.5))
        cd, ci = band(s, -outside, inside), band(s, inside, inside + ivory) * pale_share
        cd = np.where(narrow_gaps(m, clearance), 0, cd)                 # a narrow gap stays open: no dark edge in it
        total = np.clip(cd + ci, 0, 1)
        out = np.zeros_like(im)
        w = np.maximum(cd + ci, 1e-9)[..., None]
        out[..., :3] = np.round((dark * cd[..., None] + pale * ci[..., None]) / w).astype(np.uint8)
        out[..., 3] = np.round(total * 255).astype(np.uint8)
        out[out[..., 3] == 0] = 0
        if name in over or is_b:
            out[under_any] = 0
        if out[0].any() or out[-1].any() or out[:, 0].any() or out[:, -1].any():
            raise SystemExit(f'{name}: the edge touches the canvas; the canvas of keys.json is too small')
        if is_b:
            Image.fromarray(out, 'RGBA').save(os.path.join(bdir, 'edge-' + name + '.png'), optimize=True)
            continue
        Image.fromarray(out, 'RGBA').save(os.path.join(HERE, 'edge', name + '.png'), optimize=True)
        fl = np.zeros_like(im)
        fl[..., :3] = 255
        fl[..., 3] = im[..., 3]
        fl[fl[..., 3] == 0] = 0
        Image.fromarray(fl, 'RGBA').save(os.path.join(HERE, 'flash', name + '.png'), optimize=True)
    for sub in ('edge', 'flash'):                                       # the edge and the flash of a key that is no more
        for old in os.listdir(os.path.join(HERE, sub)):
            if old.endswith('.png') and old[:-4] not in names:
                _removes_nothing(os.path.join(HERE, sub, old))
    trail(names)
    print(f'{len(names)} keys: edge/ and flash/ written ({outside:.2f} px outside, {inside:.2f} inside, {ivory:.2f} ivory at {PX_PER_L:.1f} px a L, the pale line at strength {pale_share})')


def trail(names):
    """Each made file's original: `from` on the frames of part.json, and marks.json (path and sha256)."""
    import hashlib
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
    part_dir = os.path.relpath(HERE, ROOT).replace(os.sep, '/')
    marks = {}
    for name in names:
        sheet = index[name]['sheet']
        sha = hashlib.sha256(open(os.path.join(HERE, sheet), 'rb').read()).hexdigest()
        if sha != index[name]['sheetSha256']:
            raise SystemExit(f'{name}: {sheet} is not the file keys/index.json names (sha256 differs)')
        for sub in ('keys', 'edge', 'flash'):
            marks[f'{part_dir}/{sub}/{name}.png'] = {'original': f'{part_dir}/{sheet}', 'sha256': sha}
    for frame in PART['frames']:
        key = os.path.basename(frame['file'])[:-4]
        frame['from'] = index[key]['sheet']
    with open(os.path.join(HERE, 'part.json'), 'w') as f:
        json.dump(PART, f, indent=2)
        f.write('\n')
    with open(os.path.join(HERE, 'marks.json'), 'w') as f:
        json.dump({'made_by': ['cut-keys.py', 'derive.py'], 'files': marks}, f, indent=1)
        f.write('\n')


if __name__ == '__main__':
    main()
