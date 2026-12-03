#!/usr/bin/env python3
"""The proof of the keys: the kept keys of the knight on the Destrier beside the approved KN1-1 and MO1-1,
as one picture with no word on it.

Run: python3 assets-src/rider/proof.py     (after build-rig.py)

The rows, from the top:
  1  at the approved figure's own size (its pixels a L): KN1-1's left figure, the rig at the first gallop key,
     MO1-1's Destrier (top left of six), the rig at the first halt key. No outline pair, no shadow.
  2  the six gallop keys, then the two halt keys, at half that size. No outline pair.
  3  the loose layers at half that size: the horse alone, the three manes, the three tails, the knight with
     his lance, the three capes.
  4  at the size of the game in the wide window (PACK.md, the table of the windows): KN1-1's figure scaled to
     it, then the eight keys with the contact shadow and the outline pair, then the first gallop key looking
     left; and the first three of them again at 400 percent (nearest pixel).
The rig is laid by rigdraw.py as src/world/rider/index.ts lays it.
"""
import json, os, re, sys
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import rigdraw  # noqa: E402

MARKS = json.load(open(os.path.join(HERE, 'rig-marks.json')))
LINES = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
GROUND = (118, 124, 108, 255)


def wide_px_per_l():
    for line in open(os.path.join(ROOT, 'pipeline/art/PACK.md'), encoding='utf8'):
        m = re.match(r'\| wide 1920x1080 \| ([\d.]+) \|', line)
        if m:
            return float(m.group(1))
    raise SystemExit('PACK.md no longer gives the wide window\'s pixels a L')


def approved():
    ap = MARKS['approved']
    src = os.environ.get('KN1_1', '/tmp/ref/KN1-1.png')
    if not os.path.exists(src):
        raise SystemExit(f'{src}: fetch the approved sheet first (git show "origin/main:{ap["file"]}" > /tmp/ref/KN1-1.png)')
    fig = np.array(Image.open(src).convert('RGBA').crop(ap['figureBox']))
    # the box also catches a speck of the sheet's next figure: only the left figure's own shape is shown
    lab, n = ndimage.label(fig[..., 3] > 0)
    big = 1 + int(np.argmax(ndimage.sum(fig[..., 3] > 0, lab, range(1, n + 1))))
    fig[lab != big] = 0
    return Image.fromarray(fig, 'RGBA'), ap['muzzleX'] - ap['rumpX']


def shadow(canvas, origin, px_per_l):
    v = lambda n: LINES[n]['value']
    w, h = v('contact_shadow_w_L') * px_per_l, v('contact_shadow_h_L') * px_per_l
    ys, xs = np.mgrid[0:canvas.height, 0:canvas.width]
    r = np.sqrt(((xs + 0.5 - origin[0]) / (w / 2)) ** 2 + ((ys + 0.5 - origin[1]) / (h / 2)) ** 2)
    a = np.clip((1 - r) * (v('contact_shadow_h_L') / 2) / v('contact_shadow_feather_L'), 0, 1) * v('contact_shadow_alpha_pct') / 100
    rgb = [int(v('contact_shadow_rgb').lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    sh = np.zeros((canvas.height, canvas.width, 4), np.uint8)
    sh[..., :3] = rgb
    sh[..., 3] = np.round(a * 255)
    canvas.alpha_composite(Image.fromarray(sh, 'RGBA'))


def cell(w, h, px, state, pivot, edge=False, ground=False, mirror=False, **k):
    c = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    if ground:
        shadow(c, pivot, px)
    halted = state.startswith('halt')
    turn = rigdraw.RIG['haltTurn']
    rigdraw.rig(c, pivot, px, state, edge=edge, tail_rot=turn['tail'] if halted else 0, cape_rot=turn['cape'] if halted else 0, **k)
    return c.transpose(Image.FLIP_LEFT_RIGHT) if mirror else c


def main():
    fig, kn_px = approved()
    mo = Image.open(os.path.join(ROOT, 'assets-src/mount-destrier/passed-in/MO1-1-crop.png')).convert('RGBA')
    states = rigdraw.RIG['gallop'] + rigdraw.RIG['halt']
    keys = [dict(mane=i % 3 if i < 3 else (4 - i) % 3 if i < 6 else 0, tail=(1, 2, 1, 0, 1, 2, 1, 1)[i], cape=(1, 1, 2, 2, 1, 0, 1, 1)[i]) for i in range(8)]
    W, H1 = 3600, 660
    rows = []
    # row 1
    r = Image.new('RGBA', (W, H1), GROUND)
    cw = W // 4
    r.alpha_composite(fig, ((cw - fig.width) // 2, (H1 - fig.height) // 2))
    r.alpha_composite(cell(cw, H1, kn_px, states[0], (int(cw * 0.47), H1 - 60), **keys[0]), (cw, 0))
    white = Image.new('RGBA', mo.size, (255, 255, 255, 255))
    r.alpha_composite(mo, (2 * cw + (cw - mo.width) // 2, (H1 - mo.height) // 2))
    r.alpha_composite(cell(cw, H1, kn_px, states[6], (int(cw * 0.47), H1 - 60), **keys[6]), (3 * cw, 0))
    rows.append(r)
    # row 2
    half = kn_px / 2
    H2, cw = 340, W // 8
    r = Image.new('RGBA', (W, H2), GROUND)
    for i, s in enumerate(states):
        r.alpha_composite(cell(cw, H2, half, s, (int(cw * 0.47), H2 - 30), **keys[i]), (i * cw, 0))
    rows.append(r)
    # row 3: the loose layers
    H3 = 300
    r = Image.new('RGBA', (W, H3), GROUND)
    loose = [f'mount-destrier/horse-{states[0]}'] + [f'mount-destrier/{k}' for k in rigdraw.RIG['mane'] + rigdraw.RIG['tail']] + ['rider/knight'] + [f'rider/{k}' for k in rigdraw.RIG['cape']]
    x = 20
    for name in loose:
        path, _, own = rigdraw._frames[name]
        im = Image.open(path).convert('RGBA')
        k = half / own
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        r.alpha_composite(im, (x, (H3 - im.height) // 2))
        x += im.width + 24
    rows.append(r)
    # row 4: the game's size
    game = wide_px_per_l()
    cw4, H4 = 200, 150
    line = Image.new('RGBA', (cw4 * 10, H4), GROUND)
    small = fig.resize((round(fig.width * game / kn_px), round(fig.height * game / kn_px)), Image.LANCZOS)
    line.alpha_composite(small, ((cw4 - small.width) // 2, (H4 - small.height) // 2))
    for i, s in enumerate(states):
        line.alpha_composite(cell(cw4, H4, game, s, (int(cw4 * 0.47), H4 - 22), edge=True, ground=True, **keys[i]), ((i + 1) * cw4, 0))
    line.alpha_composite(cell(cw4, H4, game, states[0], (int(cw4 * 0.47), H4 - 22), edge=True, ground=True, mirror=True, **keys[0]), (9 * cw4, 0))
    big = line.crop((0, 0, cw4 * 2, H4)).resize((cw4 * 8, H4 * 4), Image.NEAREST)
    r = Image.new('RGBA', (W, H4 * 4), GROUND)
    r.alpha_composite(line, (0, (H4 * 4 - H4) // 2))
    r.alpha_composite(big, (cw4 * 10, 0))
    rows.append(r)
    total = sum(x.height for x in rows)
    out = Image.new('RGBA', (W, total), GROUND)
    y = 0
    for x in rows:
        out.alpha_composite(x, (0, y))
        y += x.height
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    name = f'Dusk Knight - Rider keys beside KN1-1 and MO1-1 - {W}x{total}.png'
    out.convert('RGB').save(os.path.join(HERE, 'proof', name), optimize=True)
    print(name)


if __name__ == '__main__':
    main()
