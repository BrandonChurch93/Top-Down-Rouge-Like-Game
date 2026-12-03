#!/usr/bin/env python3
"""Makes, from each cut key (keys/), the three frames the code lays over it: the outline pair, the flash and the elite rim.

Run: python3 assets-src/body-la1-ironclad-captain/derive.py

  edge/<key>.png   the dark edge and the ivory companion just inward of it (LR323; game-plan/BALANCE-feel.md,
                   Mounted rider edge and contact shadow, and Enemy body edge and contact shadow), as one clear
                   frame of the key's own canvas, so the code lays it over the key with the same anchor.
  flash/<key>.png  the key's own shape in white (its alpha, nothing else), for the hit flash.
  rim/<key>.png    the elite rim (LR70, as LR175 and LR202 of game-plan/LEAD-RULINGS.md draw it by code): a gold
                   line round the body with a dark line outside it, laid just outside the dark edge so that
                   neither hides the other; a frame of its own, so the code can bring it in and let it go dark.
                   Its widths are the rulings' device pixels of the upright phone, brought to this part's own
                   pixels by the plan's pixels a L of that phone: on the phone it is the rulings' width.

No number is typed here: the widths, the colours and the contour's alpha are read from
src/world/bodies/plan-lines.json and src/world/bodies/big/plan-lines.json (each made from game-plan/ by its
plan-lines.mjs) and the size from part.json.
It ends by writing the mark's trail (the lead's mail of Dec 3, 1:30 AM MT): on each frame of part.json the word
`from`, the tool's untouched file its key was cut from (keys/index.json, `sheet`), which the pack hashes into
pack.json; and marks.json, each made file with that original's path and sha256.
Not done: the plan's line on narrow gaps (no dark in ground bracketed by paint within two pixels).
"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
LINES = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
LINES.update(json.load(open(os.path.join(ROOT, 'src/world/bodies/big/plan-lines.json')))['values'])
PART = json.load(open(os.path.join(HERE, 'part.json')))
PX_PER_L = PART['size']['px'] / PART['size']['L']


def value(name):
    return LINES[name]['value']


def rgb(name):
    h = value(name).lstrip('#')
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def band(s, lo, hi):
    """The share of a pixel inside the band lo..hi of the signed distance s (soft over one pixel)."""
    return np.clip(s - lo + 0.5, 0, 1) * np.clip(hi - s + 0.5, 0, 1)


def main():
    inside = value('edge_dark_inside_L') * PX_PER_L
    outside = (value('edge_dark_L') - value('edge_dark_inside_L')) * PX_PER_L
    if outside > value('edge_dark_outside_max_L') * PX_PER_L + 1e-9:
        raise SystemExit('the dark edge would stand further outside than the plan allows')
    ivory = value('edge_ivory_L') * PX_PER_L
    level = value('edge_contour_alpha_pct') / 100 * 255
    dark, pale = np.array(rgb('edge_dark_rgb'), float), np.array(rgb('edge_ivory_rgb'), float)
    to_px = PX_PER_L / value('phone_px_per_L')
    gold_w, rim_dark_w = value('elite_rim_gold_px') * to_px, value('elite_rim_dark_px') * to_px
    gold, rim_dark = np.array(rgb('elite_rim_gold_rgb'), float), np.array(rgb('elite_rim_dark_rgb'), float)
    for sub in ('edge', 'flash', 'rim'):
        os.makedirs(os.path.join(HERE, sub), exist_ok=True)
    names = sorted(n[:-4] for n in os.listdir(os.path.join(HERE, 'keys')) if n.endswith('.png'))
    for name in names:
        im = np.array(Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA'))
        a = im[..., 3].astype(float)
        m = a >= level
        # the signed distance to the contour in pixels: above 0 inside the paint
        s = np.where(m, ndimage.distance_transform_edt(m) - 0.5, -(ndimage.distance_transform_edt(~m) - 0.5))
        cd, ci = band(s, -outside, inside), band(s, inside, inside + ivory)
        total = np.clip(cd + ci, 0, 1)
        out = np.zeros_like(im)
        w = np.maximum(cd + ci, 1e-9)[..., None]
        out[..., :3] = np.round((dark * cd[..., None] + pale * ci[..., None]) / w).astype(np.uint8)
        out[..., 3] = np.round(total * 255).astype(np.uint8)
        out[out[..., 3] == 0] = 0
        if out[0].any() or out[-1].any() or out[:, 0].any() or out[:, -1].any():
            raise SystemExit(f'{name}: the edge touches the canvas; the canvas of keys.json is too small')
        Image.fromarray(out, 'RGBA').save(os.path.join(HERE, 'edge', name + '.png'), optimize=True)
        # the elite rim: gold from the dark edge's outer side outward, then its dark line
        cg, ck = band(s, -outside - gold_w, -outside), band(s, -outside - gold_w - rim_dark_w, -outside - gold_w)
        rm = np.zeros_like(im)
        wr = np.maximum(cg + ck, 1e-9)[..., None]
        rm[..., :3] = np.round((gold * cg[..., None] + rim_dark * ck[..., None]) / wr).astype(np.uint8)
        rm[..., 3] = np.round(np.clip(cg + ck, 0, 1) * 255).astype(np.uint8)
        rm[rm[..., 3] == 0] = 0
        if rm[0].any() or rm[-1].any() or rm[:, 0].any() or rm[:, -1].any():
            raise SystemExit(f'{name}: the rim touches the canvas; the canvas of keys.json is too small')
        Image.fromarray(rm, 'RGBA').save(os.path.join(HERE, 'rim', name + '.png'), optimize=True)
        fl = np.zeros_like(im)
        fl[..., :3] = 255
        fl[..., 3] = im[..., 3]
        fl[fl[..., 3] == 0] = 0
        Image.fromarray(fl, 'RGBA').save(os.path.join(HERE, 'flash', name + '.png'), optimize=True)
    trail(names)
    print(f'{len(names)} keys: edge/, flash/ and rim/ written (rim {gold_w:.2f} px gold and {rim_dark_w:.2f} px dark; edge {outside:.2f} px outside, {inside:.2f} inside, {ivory:.2f} ivory at {PX_PER_L:.1f} px a L)')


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
        for sub in ('keys', 'edge', 'flash', 'rim'):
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
