#!/usr/bin/env python3
"""Makes the proof pictures of the Gargoyle Hound's keys (proof/), from keys/ and the approved EN1 sheet.

Run: python3 assets-src/body-la1-gargoyle-hound/proof.py <path of the approved EN1 sheet> <path of FX7-1>
(the two approved pictures are read one at a time out of git, never checked out whole:
 git show "origin/main:references/approved/Dusk Knight - Approved - EN1 - Borderland Keep regular enemies 1 to 5 - 1672x941.png")

The sizes are read, not typed: the body's drawn length from the plan's table (src/data/plan-tables/
BALANCE-feel.json, the table with Drawn length (L), row Light) and the wide window's pixels for it from the
same file's size table (the row of the Light regular: 56.0 px on the 16:9 computer). The ground is one flat
colour, the median of FX7-1's grass, because no painted floor is in the game yet.
"""
import json, os, sys
from PIL import Image, ImageDraw
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
NAME = 'Gargoyle Hound'
KEY = 'EN1-2'


def plan_sizes():
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-feel.json')))
    drawn = wide = None
    for table in t['tables']:
        head = table['header']
        for row in table['rows']:
            if 'Drawn length (L)' in head and row[0] == 'Light':
                drawn = float(row[head.index('Drawn length (L)')])
            if head[0] == 'Element' and row[0].startswith('Light regular'):
                wide = float(row[-1].split(' px')[0])
    return drawn, wide


def en1_2(path):
    """EN1-2 off the approved sheet: the second island of paint of its upper row, by the sheet's own alpha."""
    from scipy import ndimage
    im = Image.open(path).convert('RGBA')
    a = np.array(im)[:, :, 3] > 24
    lab, n = ndimage.label(a)
    big = []
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if h >= 200 or w >= 200:
            big.append((sl[0].start, sl[1].start, i, sl))
    upper = sorted([b for b in big if b[0] < im.height / 3], key=lambda b: b[1])
    _, _, idx, box = upper[1]
    px = np.array(im)[box[0], box[1]].copy()
    px[lab[box[0], box[1]] != idx] = 0
    return Image.fromarray(px, 'RGBA')


def ground(path):
    px = np.array(Image.open(path).convert('RGB')).reshape(-1, 3).astype(int)
    green = px[(px[:, 1] > px[:, 0]) & (px[:, 1] > px[:, 2] + 20)]
    return tuple(int(v) for v in np.median(green, axis=0))


def main():
    en1_path, fx7_path = sys.argv[1], sys.argv[2]
    idx = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv = idx['canvas']
    ref_len = spec['reference']['lengthPx']
    drawn_l, wide_px = plan_sizes()
    k = wide_px / ref_len                    # source px to px of the wide window
    g = ground(fx7_path) + (255,)
    ref = en1_2(en1_path)
    assert ref.width == ref_len, (ref.size, ref_len)
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)

    def key(name, edge=True):
        if name == KEY:
            c = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
            c.paste(ref, (cv['footX'] - ref.width // 2, cv['footY'] - ref.height))
            return c
        c = Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA')
        if edge:   # as the game lays it: the outline pair of derive.py over the key
            c.alpha_composite(Image.open(os.path.join(HERE, 'edge', name + '.png')).convert('RGBA'))
        return c

    def small(name):
        c = key(name)
        return c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)

    def save(im, what):
        name = f'Dusk Knight - {what} - {im.width}x{im.height}.jpg'
        for old in os.listdir(os.path.join(HERE, 'proof')):
            if old.startswith(f'Dusk Knight - {what} - '):
                os.remove(os.path.join(HERE, 'proof', old))
        path = os.path.join(HERE, 'proof', name)
        im.convert('RGB').save(path, quality=92)   # a side by side sheet: JPEG of quality 92 (the lead's rule of Dec 3, 1:03 AM MT)
        print(name, os.path.getsize(path), 'bytes')

    # 1. The pair: the approved key and the painted keys, at the wide window's size, at 400% of it, and at 100% of the source.
    names = [KEY, 'idle-1', 'move-2', 'windup-3', 'strike-2', 'recovery-1']
    sw, sh = round(cv['width'] * k), round(cv['height'] * k)
    crop = (190, 230, 960, 620)              # the part of the canvas that holds paint in these six keys
    cw, ch = crop[2] - crop[0], crop[3] - crop[1]
    pad = 16
    W = pad + len(names) * (cw + pad)
    H = pad + sh + pad + sh * 4 + pad + ch + pad
    out = Image.new('RGBA', (W, H), g)
    for i, n in enumerate(names):
        x = pad + i * (cw + pad)
        s = small(n)
        out.alpha_composite(s, (x + (cw - sw) // 2, pad))
        out.alpha_composite(s.resize((sw * 4, sh * 4), Image.NEAREST), (x + (cw - sw * 4) // 2, pad + sh + pad))
        out.alpha_composite(key(n).crop(crop), (x, pad + sh + pad + sh * 4 + pad))
    d = ImageDraw.Draw(out)
    d.line([(pad + cw + pad // 2, 0), (pad + cw + pad // 2, H)], fill=(20, 21, 22, 255), width=2)
    save(out, f'{NAME} keys beside {KEY} at game size, 400 percent and source size')

    # 2. Every key at the source's size, clip by clip, as cut (no edge laid over).
    rows = [['move-1', 'move-2', 'move-3', 'move-4', 'idle-1', 'idle-2'],
            ['arrival-1', 'arrival-2', 'arrival-3', 'hit-1', 'hit-2', KEY],
            ['windup-1', 'windup-2', 'windup-3', 'strike-1', 'strike-2', 'strike-3'],
            ['recovery-1', 'recovery-2', 'recovery-3', 'death-1', 'death-2', 'death-3']]
    crop = (210, 150, 940, 620)
    cw, ch = crop[2] - crop[0], crop[3] - crop[1]
    out = Image.new('RGBA', (cw * 6, ch * 4), g)
    for r, row in enumerate(rows):
        for c, n in enumerate(row):
            out.alpha_composite(key(n, edge=False).crop(crop), (c * cw, r * ch))
    save(out, f'{NAME} 23 keys at source size with {KEY}')

    # 3. The same keys at the wide window's size, and that row again at 400%.
    order = [n for row in rows for n in row if n != KEY]
    order = [KEY] + order
    step = round(sw * 0.56)
    out = Image.new('RGBA', (pad * 2 + step * len(order) + sw, pad * 3 + sh + sh * 4), g)
    big = Image.new('RGBA', (step * len(order) + sw, sh), (0, 0, 0, 0))
    for i, n in enumerate(order):
        big.alpha_composite(small(n), (i * step, 0))
    out.alpha_composite(big, (pad, pad))
    part = big.crop((0, 0, big.width // 4, sh))
    out.alpha_composite(part.resize((part.width * 4, sh * 4), Image.NEAREST), (pad, pad * 2 + sh))
    save(out, f'{NAME} keys in a row at game size and 400 percent')


if __name__ == '__main__':
    main()
