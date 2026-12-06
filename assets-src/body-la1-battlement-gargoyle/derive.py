#!/usr/bin/env python3
"""Makes, from each cut key (keys/), the two frames the code lays over it: the outline pair and the flash.

Run: python3 assets-src/body-la1-battlement-gargoyle/derive.py

  edge/<key>.png   the dark edge and the ivory companion just inward of it (LR323; game-plan/BALANCE-feel.md,
                   Mounted rider edge and contact shadow, and Enemy body edge and contact shadow), as one clear
                   frame of the key's own canvas, so the code lays it over the key with the same anchor.
  flash/<key>.png  the key's own shape in white (its alpha, nothing else), for the hit flash.

No number is typed here: the widths, the colours and the contour's alpha are read from
src/world/bodies/plan-lines.json (made from game-plan/ by plan-lines.mjs) and the size from part.json.
THE STANDING PALE LINE'S STRENGTH (the lead's ruling of Dec 4, 2026, 2:47 PM MT, on Brandon's question of 2:20 PM MT:
"THE STANDING PALE LINE GOES FROM EVERY BODY AND FROM THE KNIGHT. The dark edge stays as it is: colour, width,
place."; "it is made so that it can come back without a painting"): the ivory companion's share of a pixel is
multiplied by the data's named strength (src/data/settings.json, `edge_ivory_strength`, 0 to 1) and nothing else
moves. At 0 no pale pixel is laid and the painting shows up to the dark edge; at 1 the frame is the pair as it was,
byte for byte. The pale line's colour and width stay in the data: others read them.
  python3 <this file> --strength <0 to 1> --out <folder>   a proof's own run: the edge frames alone at that strength
                                                         into that folder; nothing of the part is written.
It ends by writing the mark's trail (the lead's mail of Dec 3, 1:30 AM MT): on each frame of part.json the word
`from`, the tool's untouched file its key was cut from (keys/index.json, `sheet`), which the pack hashes into
pack.json; and marks.json, each made file with that original's path and sha256.
The plan's line on narrow gaps (the same line of the dark edge: "do not fill background bracketed by foreground
within two pixels of clearance at the reference scale (orthogonal or diagonal)"): where ground lies between paint
and paint along a row, a column or either diagonal and that stretch of ground is no longer than the clearance, the
dark edge's outer strip is not laid there, so the gap stays open; the strip inside the paint stays.
PICK (the same line, Dec 3, 2026, 9:33 PM MT; O421 of work/OWED.md): a PINHOLE, a closed hole of the paint that lies
wholly within that clearance, is ground an eye does not see as a gap at the game's size, and the pair's two inner
strips laid round it stood as a pale ring larger than the hole (in the Gargoyle Hound's mouth in most of its keys).
No pair is laid round a pinhole: the contour is measured with the pinholes closed, and nothing is laid in them
(tests/world/bodies/pinholes.test.ts). A closed hole wider than the clearance keeps its pair.
PICK (game-plan/BALANCE-feel.md l.214): the clearance is read as `edge_dark_L`, since that line itself words its
0.0207 L as "2 px at 96.4 px/L", the two pixels of the reference scale; no number is typed for it.
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
LINES = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
SETTINGS = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
PALE_STRENGTH = 'edge_ivory_strength'
PART = json.load(open(os.path.join(HERE, 'part.json')))
GRIP = json.load(open(os.path.join(HERE, 'grip.json')))
BLOCK = 'block'
PX_PER_L = PART['size']['px'] / PART['size']['L']


def value(name):
    return LINES[name]['value']


def rgb(name):
    h = value(name).lstrip('#')
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def pale_strength(asked=None):
    """The standing pale line's strength: the data's, or a proof's own where it asks one."""
    v = SETTINGS[PALE_STRENGTH]['value'] if asked is None else float(asked)
    if not (0 <= v <= 1):
        raise SystemExit(f'{PALE_STRENGTH} is {v}: a strength is 0 to 1')
    return v


def band(s, lo, hi):
    """The share of a pixel inside the band lo..hi of the signed distance s (soft over one pixel)."""
    return np.clip(s - lo + 0.5, 0, 1) * np.clip(hi - s + 0.5, 0, 1)


def bracketed(m, limit, step=1.0):
    """Down each column: the ground that lies in a stretch of ground closed by paint at both ends and no longer than `limit`."""
    h, w = m.shape
    at = np.arange(h)[:, None] * np.ones((1, w), int)
    before = np.maximum.accumulate(np.where(m, at, -1), axis=0)
    after = np.minimum.accumulate(np.where(m, at, h + h)[::-1], axis=0)[::-1]
    return (~m) & (before >= 0) & (after < h) & ((after - before - 1) * step <= limit + 1e-9)


def narrow_gaps(m, limit):
    """The ground bracketed by paint within `limit` pixels of clearance: by row, by column and by both diagonals."""
    h, w = m.shape
    rows, cols = np.arange(h)[:, None], np.arange(w)[None, :]
    gaps = bracketed(m, limit) | bracketed(m.T, limit).T
    for lean in (rows, h - 1 - rows):
        sheared = np.zeros((h, w + h), bool)
        sheared[rows, cols + lean] = m
        gaps |= bracketed(sheared, limit, 2 ** 0.5)[rows, cols + lean]
    return gaps


def pinholes(m, gaps):
    """The closed holes of the paint `m` (ground that no way of ground joins to the canvas's rim) that lie wholly
    in narrow gaps: every pixel of such a hole is bracketed by paint within the clearance."""
    pieces, n = ndimage.label(~m)
    rim = set(np.unique(np.concatenate([pieces[0], pieces[-1], pieces[:, 0], pieces[:, -1]])))
    out = np.zeros_like(m)
    for i in range(1, n + 1):
        if i in rim:
            continue
        hole = pieces == i
        if gaps[hole].all():
            out |= hole
    return out


def main(asked=None, out_dir=None):
    strength = pale_strength(asked)
    inside = value('edge_dark_inside_L') * PX_PER_L
    outside = (value('edge_dark_L') - value('edge_dark_inside_L')) * PX_PER_L
    if outside > value('edge_dark_outside_max_L') * PX_PER_L + 1e-9:
        raise SystemExit('the dark edge would stand further outside than the plan allows')
    ivory = value('edge_ivory_L') * PX_PER_L
    level = value('edge_contour_alpha_pct') / 100 * 255
    clearance = value('edge_dark_L') * PX_PER_L
    open_px = 0
    pin_count = 0
    dark, pale = np.array(rgb('edge_dark_rgb'), float), np.array(rgb('edge_ivory_rgb'), float)
    if out_dir is not None:
        os.makedirs(out_dir, exist_ok=True)
    for sub in (() if out_dir is not None else ('edge', 'flash')):
        os.makedirs(os.path.join(HERE, sub), exist_ok=True)
    names = sorted(n[:-4] for n in os.listdir(os.path.join(HERE, 'keys')) if n.endswith('.png'))
    # THE CARRIED BLOCK (grip.py, block/laid.png: a frame of the part on the keys' own canvas) wears the same
    # dark edge as the body, made here as a key's is; its file is the block's own, not one of keys/
    for name in names + [BLOCK]:
        im = np.array(Image.open(os.path.join(HERE, GRIP['laid']['file']) if name == BLOCK else os.path.join(HERE, 'keys', name + '.png')).convert('RGBA'))
        a = im[..., 3].astype(float)
        m = a >= level
        gaps = narrow_gaps(m, clearance)
        # the pinholes: no contour runs round them, so the pair is measured from the paint with them closed
        pins = pinholes(m, gaps)
        pin_count += int(ndimage.label(pins)[1])
        whole = m | pins
        # the signed distance to the contour in pixels: above 0 inside the paint
        s = np.where(whole, ndimage.distance_transform_edt(whole) - 0.5, -(ndimage.distance_transform_edt(~whole) - 0.5))
        cd, ci = band(s, -outside, inside), band(s, inside, inside + ivory) * strength
        open_px += int((gaps & (cd > 0)).sum())
        # a narrow gap stays open, and a pinhole is never filled by a strip that reaches it from another contour
        cd = np.where(gaps | pins, 0, cd)
        ci = np.where(pins, 0, ci)
        total = np.clip(cd + ci, 0, 1)
        out = np.zeros_like(im)
        w = np.maximum(cd + ci, 1e-9)[..., None]
        out[..., :3] = np.round((dark * cd[..., None] + pale * ci[..., None]) / w).astype(np.uint8)
        out[..., 3] = np.round(total * 255).astype(np.uint8)
        out[out[..., 3] == 0] = 0
        if out[0].any() or out[-1].any() or out[:, 0].any() or out[:, -1].any():
            raise SystemExit(f'{name}: the edge touches the canvas; the canvas of keys.json is too small')
        if out_dir is not None:
            Image.fromarray(out, 'RGBA').save(os.path.join(out_dir, name + '.png'), optimize=True)
            continue
        Image.fromarray(out, 'RGBA').save(os.path.join(HERE, 'edge', name + '.png'), optimize=True)
        fl = np.zeros_like(im)
        fl[..., :3] = 255
        fl[..., 3] = im[..., 3]
        fl[fl[..., 3] == 0] = 0
        Image.fromarray(fl, 'RGBA').save(os.path.join(HERE, 'flash', name + '.png'), optimize=True)
    if out_dir is not None:
        print(f'{len(names)} keys: the edge frames alone at the strength {strength:g} into {out_dir}; nothing of the part written')
        return
    trail(names)
    print(f'the standing pale line at the strength {strength:g} ({PALE_STRENGTH}, src/data/settings.json)')
    print(f'{len(names)} keys: edge/ and flash/ written ({outside:.2f} px outside, {inside:.2f} inside, {ivory:.2f} ivory at {PX_PER_L:.1f} px a L; narrow gaps left open: {open_px} px of the outer strip, clearance {clearance:.2f} px; pinholes with no pair round them: {pin_count})')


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
    block_from = GRIP['block']['from']
    if hashlib.sha256(open(os.path.join(HERE, block_from), 'rb').read()).hexdigest() != GRIP['block']['fromSha256']:
        raise SystemExit(f'{block_from} is not the file grip.json names (sha256 differs)')
    for made in (GRIP['laid']['file'], f'edge/{BLOCK}.png', f'flash/{BLOCK}.png'):
        marks[f'{part_dir}/{made}'] = {'original': f'{part_dir}/{block_from}', 'sha256': GRIP['block']['fromSha256']}
    for frame in PART['frames']:
        key = os.path.basename(frame['file'])[:-4]
        frame['from'] = block_from if frame['name'] in (BLOCK, 'edge-' + BLOCK) else index[key]['sheet']
    with open(os.path.join(HERE, 'part.json'), 'w') as f:
        json.dump(PART, f, indent=2)
        f.write('\n')
    with open(os.path.join(HERE, 'marks.json'), 'w') as f:
        json.dump({'made_by': ['cut-keys.py', 'grip.py', 'derive.py'], 'files': marks}, f, indent=1)
        f.write('\n')


if __name__ == '__main__':
    args = sys.argv[1:]
    if args:
        if len(args) != 4 or args[0] != '--strength' or args[2] != '--out':
            raise SystemExit('derive.py, or derive.py --strength <0 to 1> --out <folder>')
        main(args[1], args[3])
    else:
        main()
