#!/usr/bin/env python3
"""Makes, from each cut key and each cut layer (the frames of part.json), the two frames the code lays over it: the
outline pair and the flash; and first the hood (layers/hood.png), the braced stance's own pixels inside the outline
layers.json names (`hood`), which the painter lays over a raised bow.

Run: python3 assets-src/body-la1-brigand-quarrelmaster/derive.py

  edge/<key>.png   the dark edge and the ivory companion just inward of it (LR323; game-plan/BALANCE-feel.md,
                   Mounted rider edge and contact shadow, and Enemy body edge and contact shadow), as one clear
                   frame of the key's own canvas, so the code lays it over the key with the same anchor.
                   The pale line is laid at the data's strength (src/data/settings.json, edge_ivory_strength,
                   0 to 1): its share of a pixel is multiplied by it; the dark edge does not move.
  flash/<key>.png  the key's own shape in white (its alpha, nothing else), for the hit flash.
  layers/hood.png  the pixels of layers/body.png inside the hood's outline, nothing changed; its edge (edge/hood-1.png)
                   is the braced stance's own edge inside that outline grown by the edge's width outside the paint, so
                   the hood laid over the bow wears the dark edge the body wears there and no line where the outline
                   runs through his paint.

No number is typed here: the widths, the colours and the contour's alpha are read from
src/world/bodies/plan-lines.json (made from game-plan/ by plan-lines.mjs) and the size from part.json.
It ends by writing the mark's trail (the lead's mail of Dec 3, 1:30 AM MT): marks.json, each made file with the path
and sha256 of the tool's untouched file it was cut from (the word `from` of its frame of part.json, which
make-part.py writes and the pack hashes into pack.json).
THE NARROW GAPS STAY OPEN (row O3439, Dec 12, 2026; game-plan/BALANCE-feel.md l.214): no dark edge is laid in ground
bracketed by paint within the clearance (`edge_dark_L` at the part's pixels a L), by row, by column and by both
diagonals: src/world/bodies/big/dev/gaps.py, the bodies' builder's own measure. The contour, the pale line, the
flash and the keys do not move.
"""
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))

def whole_part(home):
    """part.json with the frames and the sets of further.json after its own (the stronger form's, which the game's
    packer does not read: make-part.py; src/world/bodies/big/whole-part.mjs reads the two files the same way)."""
    part = json.load(open(os.path.join(home, 'part.json')))
    aside = os.path.join(home, 'further.json')
    if os.path.exists(aside):
        more = json.load(open(aside))
        part['frames'] = part['frames'] + more['frames']
        part['looks'][0]['sets'] = {**part['looks'][0]['sets'], **more['sets']}
    return part

ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'src', 'world', 'bodies', 'big', 'dev'))
from gaps import narrow_gaps                                         # the one measure of a narrow gap (row O3439)
LINES = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
PART = whole_part(HERE)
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


def pack_clears():
    """The faintest alpha the pack clears from a frame before it trims it, read from the pack's own cleaner
    (pipeline/art/lib/image.mjs, cleanAlpha: alpha at or under its `lo` comes out 0), as
    src/world/bodies/big/dev/build.py reads it. The script stops where the cleaner is not written as it was
    read here."""
    text = open(os.path.join(ROOT, 'pipeline/art/lib/image.mjs')).read()
    found = re.search(r'export function cleanAlpha\(img, lo = (\d+), hi = \d+\)', text)
    if found is None:
        raise SystemExit('pipeline/art/lib/image.mjs: cleanAlpha(img, lo = ..., hi = ...) is not found: what the pack clears cannot be read')
    return int(found.group(1))


def main():
    inside = value('edge_dark_inside_L') * PX_PER_L
    outside = (value('edge_dark_L') - value('edge_dark_inside_L')) * PX_PER_L
    if outside > value('edge_dark_outside_max_L') * PX_PER_L + 1e-9:
        raise SystemExit('the dark edge would stand further outside than the plan allows')
    ivory = value('edge_ivory_L') * PX_PER_L
    clearance = value('edge_dark_L') * PX_PER_L                         # the plan's clearance of a narrow gap (gaps.py)
    pale_share = strength()
    level = value('edge_contour_alpha_pct') / 100 * 255
    clears = pack_clears()
    dark, pale = np.array(rgb('edge_dark_rgb'), float), np.array(rgb('edge_ivory_rgb'), float)
    for sub in ('edge', 'flash'):
        os.makedirs(os.path.join(HERE, sub), exist_ok=True)
    plain = [f for f in PART['frames'] if not f['name'].startswith('edge-')]
    hood = next((f for f in plain if f['name'] == 'hood-1'), None)
    hood_mask = None
    if hood is not None:
        # the hood: the braced stance's own pixels inside the outline; written before its edge is made
        body = Image.open(os.path.join(HERE, 'layers', 'body.png')).convert('RGBA')
        mask = Image.new('L', body.size, 0)
        ImageDraw.Draw(mask).polygon([tuple(p) for p in json.load(open(os.path.join(HERE, 'layers.json')))['hood']['polygon']], fill=255)
        hood_mask = np.array(mask) > 0
        px = np.array(body)
        px[~hood_mask] = 0
        Image.fromarray(px, 'RGBA').save(os.path.join(HERE, 'layers', 'hood.png'), optimize=True)
    names = []
    for frame in plain:
        name = frame['name']
        names.append(name)
        # the hood's edge is the body's own edge there, not the edge of the cut-out
        src = 'layers/body.png' if name == 'hood-1' else frame['file']
        im = np.array(Image.open(os.path.join(HERE, src)).convert('RGBA'))
        a = im[..., 3].astype(float)
        m = a >= level
        # the signed distance to the contour in pixels: above 0 inside the paint
        s = np.where(m, ndimage.distance_transform_edt(m) - 0.5, -(ndimage.distance_transform_edt(~m) - 0.5))
        cd, ci = band(s, -outside, inside), band(s, inside, inside + ivory) * pale_share
        cd = np.where(narrow_gaps(m, clearance), 0, cd)                 # a narrow gap stays open: no dark edge in it
        if name == 'hood-1':
            near = ndimage.binary_dilation(hood_mask, iterations=int(np.ceil(outside)) + 1)
            cd, ci = cd * near, ci * near
            im = np.array(Image.open(os.path.join(HERE, frame['file'])).convert('RGBA'))
        total = np.clip(cd + ci, 0, 1)
        out = np.zeros_like(im)
        w = np.maximum(cd + ci, 1e-9)[..., None]
        out[..., :3] = np.round((dark * cd[..., None] + pale * ci[..., None]) / w).astype(np.uint8)
        out[..., 3] = np.round(total * 255).astype(np.uint8)
        # NO PIXEL THE PACK CLEARS IS LAID (row O3330, Dec 12, 2026; build.py's rule since Dec 6): a band whose
        # width falls a hair past a whole pixel ends in a ring one pixel wide of a faint alpha; the pack clears
        # it before it trims, so the file would reach a pixel farther than the sheet.
        out[out[..., 3] <= clears] = 0
        if out[0].any() or out[-1].any() or out[:, 0].any() or out[:, -1].any():
            raise SystemExit(f'{name}: the edge touches the canvas; the canvas of keys.json is too small')
        Image.fromarray(out, 'RGBA').save(os.path.join(HERE, 'edge', name + '.png'), optimize=True)
        fl = np.zeros_like(im)
        fl[..., :3] = 255
        fl[..., 3] = im[..., 3]
        fl[fl[..., 3] == 0] = 0
        Image.fromarray(fl, 'RGBA').save(os.path.join(HERE, 'flash', name + '.png'), optimize=True)
    trail(names)
    print(f'{len(names)} keys: edge/ and flash/ written ({outside:.2f} px outside, {inside:.2f} inside, {ivory:.2f} ivory at {PX_PER_L:.1f} px a L, the pale line at strength {pale_share})')


def trail(names):
    """Each made file's original: marks.json (path and sha256), by the word `from` of the frames of part.json."""
    import hashlib
    part_dir = os.path.relpath(HERE, ROOT).replace(os.sep, '/')
    marks = {}
    for frame in PART['frames']:
        if frame['name'].startswith('edge-'):
            continue
        sheet = frame['from']
        sha = hashlib.sha256(open(os.path.join(HERE, sheet), 'rb').read()).hexdigest()
        for path in (frame['file'], f"edge/{frame['name']}.png", f"flash/{frame['name']}.png"):
            marks[f'{part_dir}/{path}'] = {'original': f'{part_dir}/{sheet}', 'sha256': sha}
    with open(os.path.join(HERE, 'marks.json'), 'w') as f:
        json.dump({'made_by': ['cut-keys.py', 'cut-layers.py', 'turn-crank.py', 'derive.py'], 'files': marks}, f, indent=1)
        f.write('\n')


if __name__ == '__main__':
    main()
