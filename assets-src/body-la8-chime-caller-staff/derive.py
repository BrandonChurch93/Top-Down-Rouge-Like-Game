#!/usr/bin/env python3
"""THE STAFF'S DARK EDGE, a frame of its own beside each cut key (edge/<key>.png); no picture is generated here.

Run: python3 assets-src/body-la8-chime-caller-staff/derive.py

tests/world/bodies/outline-guard.test.ts (b) holds every part of cut keys to an outline; this is the staff's.
PICK (game-plan/ENEMIES-elites.md l.541: a `targetable` prop of the `Light` health class): the staff takes the
bodies' dark edge, by the rule of a regular body, and no pale line (edge_ivory_strength, src/data/settings.json).
PICK (the same line: the staff is the thing planted; MEASURED on the sheet of 1:09 PM, Dec 11, 2026: the edge laid
round every loose mark turned the thin rays of the chime and the shards of `break-2` into dark blots): the edge goes
round the STANDING STAFF alone, the piece of paint that holds the foot point of keys.json (the nearest paint to it),
and round no loose mark beside it (a ray, a shard, a chip that does not touch the staff).
The rule itself is not written twice: the functions are those of assets-src/body-la1-siege-sapper/derive.py, read
from that file; the widths and the colour are the plan's by name (src/world/bodies/plan-lines.json); the pixels a
L are this folder's keys.json (`reference.heightPx` over `reference.lengthL`). No number is typed here.
NOT MADE: flash/, part.json, marks.json, baked/ (no painter draws the staff yet; nothing loads this folder).
"""
import importlib.util, json, os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
RULE = os.path.join(HERE, '..', 'body-la1-siege-sapper', 'derive.py')
spec = importlib.util.spec_from_file_location('regular_derive', RULE)
R = importlib.util.module_from_spec(spec)
spec.loader.exec_module(R)
REF = json.load(open(os.path.join(HERE, 'keys.json')))['reference']
PX_PER_L = REF['heightPx'] / REF['lengthL']
CANVAS = json.load(open(os.path.join(HERE, 'keys.json')))['canvas']
FOOT = (CANVAS['footX'], CANVAS['footY'])


def main():
    strength = R.pale_strength(None)
    inside = R.value('edge_dark_inside_L') * PX_PER_L
    outside = (R.value('edge_dark_L') - R.value('edge_dark_inside_L')) * PX_PER_L
    ivory = R.value('edge_ivory_L') * PX_PER_L
    level = R.value('edge_contour_alpha_pct') / 100 * 255
    clearance = R.value('edge_dark_L') * PX_PER_L
    dark, pale = np.array(R.rgb('edge_dark_rgb'), float), np.array(R.rgb('edge_ivory_rgb'), float)
    os.makedirs(os.path.join(HERE, 'edge'), exist_ok=True)
    names = sorted(n[:-4] for n in os.listdir(os.path.join(HERE, 'keys')) if n.endswith('.png'))
    laid = {}
    for name in names:
        im = np.array(Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA'))
        m = im[..., 3].astype(float) >= level
        lab, _ = ndimage.label(m, structure=np.ones((3, 3)))
        ys, xs = np.nonzero(m)
        near = np.argmin((xs - FOOT[0]) ** 2 + (ys - FOOT[1]) ** 2)
        m = lab == lab[ys[near], xs[near]]
        gaps = R.narrow_gaps(m, clearance)
        pins = R.pinholes(m, gaps)
        whole = m | pins
        s = np.where(whole, ndimage.distance_transform_edt(whole) - 0.5, -(ndimage.distance_transform_edt(~whole) - 0.5))
        cd, ci = R.band(s, -outside, inside), R.band(s, inside, inside + ivory) * strength
        cd = np.where(gaps | pins, 0, cd)
        ci = np.where(pins, 0, ci)
        out = np.zeros_like(im)
        w = np.maximum(cd + ci, 1e-9)[..., None]
        out[..., :3] = np.round((dark * cd[..., None] + pale * ci[..., None]) / w).astype(np.uint8)
        out[..., 3] = np.round(np.clip(cd + ci, 0, 1) * 255).astype(np.uint8)
        out[out[..., 3] == 0] = 0
        if out[0].any() or out[-1].any() or out[:, 0].any() or out[:, -1].any():
            raise SystemExit(f'{name}: the edge touches the canvas; the canvas of keys.json is too small')
        Image.fromarray(out, 'RGBA').save(os.path.join(HERE, 'edge', name + '.png'), optimize=True)
        laid[name] = int((out[..., 3] > 0).sum())
    print(f'{len(names)} keys: edge/ written at the strength {strength:g}, {PX_PER_L:.1f} px a L ({outside:.2f} px outside, {inside:.2f} inside); px laid: {laid}')


if __name__ == '__main__':
    main()
