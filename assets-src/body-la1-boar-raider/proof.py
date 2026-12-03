#!/usr/bin/env python3
"""Makes the proof pictures of the Boar Raider's keys (proof/), from keys/ and the approved EN1 sheet.

Run: python3 assets-src/body-la1-boar-raider/proof.py <path of the approved EN1 sheet> <path of FX7-1>
(the two approved pictures are read one at a time out of git, never checked out whole:
 git show "origin/main:references/approved/Dusk Knight - Approved - EN1 - Borderland Keep regular enemies 1 to 5 - 1672x941.png")

The sizes are read, not typed: the body's drawn length from the plan's table (src/data/plan-tables/
BALANCE-feel.json, table L233, row Fodder) and the wide window's pixels a L from the same file's size table
(the Fodder row: 44.0 px on the 16:9 computer). The ground is one flat colour, the median of FX7-1's
grass, because no painted floor is in the game yet.
"""
import json, os, sys
from PIL import Image, ImageDraw
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))


def plan_sizes():
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-feel.json')))
    drawn = wide = None
    for table in t['tables']:
        head = table['header']
        for row in table['rows']:
            if 'Drawn length (L)' in head and row[0] == 'Fodder':
                drawn = float(row[head.index('Drawn length (L)')])
            if head[0] == 'Element' and row[0].startswith('Fodder enemy'):
                wide = float(row[-1].split(' px')[0])
    return drawn, wide


def en1_1(path):
    """EN1-1 off the approved sheet: the island of paint at its top left, by the sheet's own alpha."""
    from scipy import ndimage
    im = Image.open(path).convert('RGBA')
    a = np.array(im)[:, :, 3] > 24
    lab, n = ndimage.label(a)
    best, box = None, None
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if h < 200 or w < 200:
            continue
        key = sl[0].start + sl[1].start
        if best is None or key < best:
            best, box, idx = key, sl, i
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
    ref_h = spec['reference']['heightPx']
    drawn_l, wide_px = plan_sizes()
    k = wide_px / ref_h                      # source px to px of the wide window
    g = ground(fx7_path) + (255,)
    ref = en1_1(en1_path)
    assert ref.height == ref_h, (ref.size, ref_h)
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)

    def key(name):
        if name == 'EN1-1':
            c = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
            c.paste(ref, (cv['footX'] - ref.width // 2, cv['footY'] - ref.height))
            return c
        return Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA')

    def small(name):
        c = key(name)
        return c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)

    def save(im, what):
        name = f'Dusk Knight - {what} - {im.width}x{im.height}.jpg'
        for old in os.listdir(os.path.join(HERE, 'proof')):
            if old.startswith(f'Dusk Knight - {what} - '):
                os.remove(os.path.join(HERE, 'proof', old))
        im.convert('RGB').save(os.path.join(HERE, 'proof', name), quality=92)   # a side by side sheet: JPEG of quality 92 (the lead's rule of Dec 3, 1:03 AM MT)
        print(name)

    # 1. The pair: the approved key and the painted keys, at the wide window's size, at 400% of it, and at 100% of the source.
    names = ['EN1-1', 'idle-1', 'move-1', 'windup-3', 'strike-1', 'recovery-1']
    sw, sh = round(cv['width'] * k), round(cv['height'] * k)
    crop = (170, 60, 660, 620)               # the part of the canvas that holds paint in these six keys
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
    save(out, 'Boar Raider keys beside EN1-1 at game size, 400 percent and source size')

    # 2. Every key at the source's size, clip by clip.
    rows = [['move-1', 'move-2', 'move-3', 'move-4', 'idle-1', 'idle-2'],
            ['arrival-1', 'arrival-2', 'arrival-3', 'hit-1', 'hit-2', 'EN1-1'],
            ['windup-1', 'windup-2', 'windup-3', 'strike-1', 'strike-2', 'strike-3'],
            ['recovery-1', 'recovery-2', 'recovery-3', 'death-1', 'death-2', 'death-3']]
    crop = (84, 90, 684, 620)
    cw, ch = crop[2] - crop[0], crop[3] - crop[1]
    out = Image.new('RGBA', (cw * 6, ch * 4), g)
    for r, row in enumerate(rows):
        for c, n in enumerate(row):
            out.alpha_composite(key(n).crop(crop), (c * cw, r * ch))
    save(out, 'Boar Raider 23 keys at source size with EN1-1')

    # 3. The same keys at the wide window's size, and that row again at 400%.
    order = [n for row in rows for n in row if n != 'EN1-1']
    order = ['EN1-1'] + order
    step = round(sw * 0.62)
    out = Image.new('RGBA', (pad * 2 + step * len(order) + sw, pad * 3 + sh + sh * 4), g)
    big = Image.new('RGBA', (step * len(order) + sw, sh), (0, 0, 0, 0))
    for i, n in enumerate(order):
        big.alpha_composite(small(n), (i * step, 0))
    out.alpha_composite(big, (pad, pad))
    part = big.crop((0, 0, big.width // 4, sh))
    out.alpha_composite(part.resize((part.width * 4, sh * 4), Image.NEAREST), (pad, pad * 2 + sh))
    save(out, 'Boar Raider keys in a row at game size and 400 percent')


if __name__ == '__main__':
    main()
