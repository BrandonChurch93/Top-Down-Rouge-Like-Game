"""Lays the rig's layers as the code does (src/world/rider/index.ts), for the proofs: the same order, the same
joins of src/world/rider/rig.json. Used by proof.py; draws nothing of its own."""
import json, math, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PARTS = {p: json.load(open(os.path.join(ROOT, 'assets-src', p, 'part.json'))) for p in ('mount-destrier', 'rider')}
RIG = json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))
_frames = {}
for p, man in PARTS.items():
    for f in man['frames']:
        _frames[f'{p}/{f["name"]}'] = (os.path.join(ROOT, 'assets-src', p, f['file']), f['anchor'], man['size']['px'] / man['size']['L'])


def layer(canvas, origin, px_per_l, name, at, rot=0.0):
    """One frame with its anchor on `at` (L from the pivot), turned `rot` about the anchor."""
    path, anchor, own = _frames[name]
    im = Image.open(path).convert('RGBA')
    k = px_per_l / own
    c, s = math.cos(rot), math.sin(rot)
    # output pixel -> source pixel
    ox, oy = origin[0] + at[0] * px_per_l, origin[1] + at[1] * px_per_l
    a, b, d, e = c / k, s / k, -s / k, c / k
    cc = anchor[0] - a * ox - b * oy
    ff = anchor[1] - d * ox - e * oy
    pm = np.array(im).astype(np.float32)
    pm[..., :3] *= pm[..., 3:4] / 255
    if k < 0.75:
        # shrink first, as a mipmap would, so a small picture is not sampled raw
        step = max(1, int(round(1 / k / 1.5)))
        if step > 1:
            w2, h2 = im.width // step, im.height // step
            pm = pm[:h2 * step, :w2 * step].reshape(h2, step, w2, step, 4).mean((1, 3))
            a, b, d, e = a / step, b / step, d / step, e / step
            cc, ff = (cc + 0.5) / step - 0.5, (ff + 0.5) / step - 0.5
    src = Image.fromarray(np.clip(pm, 0, 255).astype(np.uint8), 'RGBA')
    out = src.transform(canvas.size, Image.AFFINE, (a, b, cc, d, e, ff), Image.BICUBIC)
    o = np.array(out).astype(np.float32)
    base = np.array(canvas).astype(np.float32)
    base[..., :3] *= base[..., 3:4] / 255
    inv = 1 - o[..., 3:4] / 255
    res = o + base * inv
    al = res[..., 3:4]
    res[..., :3] = np.where(al > 0, res[..., :3] / np.maximum(al, 1e-6) * 255, 0)
    canvas.paste(Image.fromarray(np.clip(res, 0, 255).astype(np.uint8), 'RGBA'))


def rig(canvas, origin, px_per_l, state, mane=0, tail=0, cape=0, tail_rot=0.0, cape_rot=0.0, edge=True, hang=False, cape_edge=True):
    # cape_edge=False is the look `bare` of src/world/rider/index.ts (CapeLook): the cape without the rig's edge
    st = RIG['states'][state]
    def both(name, at, rot=0.0, with_edge=True):
        part, key = name.split('/')
        layer(canvas, origin, px_per_l, name, at, rot)
        if edge and with_edge:
            layer(canvas, origin, px_per_l, f'{part}/edge-{key}', at, rot)
    both(f'mount-destrier/{RIG["tail"][tail]}', st['dock'], tail_rot)
    both(f'mount-destrier/horse-{state}', (0, 0))
    both(f'mount-destrier/{RIG["mane"][mane]}', st['poll'], st['maneRot'])
    # the knight rides the stride: lifted out of the saddle by `rise`, leaning by `lean` about his seat
    seat = (st['seat'][0], st['seat'][1] - st['rise'])
    c, s = math.cos(st['lean']), math.sin(st['lean'])
    cx, cy = RIG['collar']
    collar = (seat[0] + cx * c - cy * s, seat[1] + cx * s + cy * c)
    both(f'rider/{RIG["capeHang" if hang else "cape"][cape]}', collar, cape_rot, cape_edge)
    both('rider/knight', seat, st['lean'])
