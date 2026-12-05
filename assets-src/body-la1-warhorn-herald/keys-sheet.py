#!/usr/bin/env python3
"""THE KEYS' SHEET of a body: every cut key at the game's size on land 1's painted floor (the pale place over the
dark place) and the same cell at 300 percent beside it, a row a clip. PROVES before it writes: no two keys are one
picture, no two drawn cells are one picture, and each key's height and the place of its legs are READ BACK from
the drawn cell (the cell against the bare floor), never from the key that was laid.

  python3 assets-src/<body>/keys-sheet.py      from the repo's root, after cut-keys.py (and quarrel.py where a body has one)

Reads part.json.offer (the frames, the size, the anchor), keys.json (the canvas), look.json (the body's name and
class), keys-sheet.json (the sheet's words) and the floor's stills of out/work/rider/floor-r23 (made by
src/world/rider/dev/floor.mjs). Every size is read by name: the drawn length from the plan's table in src/data, the
px a L from the still's place.json. Writes proof/<the sheet>.jpg (quality 92, lower only over 3,000,000 B, said) and
proof/keys-sheet.json (every measure).
"""
import importlib.util, io, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(HERE, 'look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
BIG = 3            # the close look: 300 percent, nearest pixel
STANCE = 0.25      # the legs: the paint of this lowest share of a key
M, GAP, LABEL = 30, 22, 170
DIFFERS = 12       # a pixel of a drawn cell is the body's where it stands this far (RGB, summed) from the bare floor


def main():
    part = json.load(open(os.path.join(HERE, 'part.json.offer')))
    spec_ = json.load(open(os.path.join(HERE, 'keys.json')))
    look = json.load(open(os.path.join(HERE, 'look.json')))
    words = json.load(open(os.path.join(HERE, 'keys-sheet.json')))
    place = json.load(open(os.path.join(ROOT, LS.FLOOR, 'place.json')))
    px_l = place['plain'][0]['pxPerL']
    L = LS.drawn_length(look['className'])
    if abs(L - part['size']['L']) > 1e-9:
        LS.stop(f'part.json.offer says {part["size"]["L"]} L, the plan\'s table {L} L')
    f = L * px_l / part['size']['px']
    ax, ay = part['anchor']
    sets = part['looks'][0]['sets']
    files = {fr['name']: fr['file'] for fr in part['frames']}
    names = [n for s in sets.values() for n in s]
    keys = {n: Image.open(os.path.join(HERE, files[n])).convert('RGBA') for n in names}
    if len({k.tobytes() for k in keys.values()}) != len(names):
        LS.stop('two keys are one picture')
    cw, ch = round(spec_['canvas']['width'] * f), round(spec_['canvas']['height'] * f)
    floors = []
    for i in (0, 1):
        still = Image.open(os.path.join(ROOT, LS.FLOOR, f'plain-{i}.png')).convert('RGB')
        fx, fy = round(place['plain'][i]['x'] + LS.BESIDE_L * px_l), round(place['plain'][i]['y'] - ay * f)
        floors.append(still.crop((fx, fy, fx + cw, fy + ch)))

    cells, read = {}, {}
    for n in names:
        small = LS.scaled(keys[n], f).resize((cw, ch)) if LS.scaled(keys[n], f).size != (cw, ch) else LS.scaled(keys[n], f)
        pair = []
        for fl in floors:
            c = fl.copy(); c.paste(small, (0, 0), small); pair.append(c)
        cells[n] = pair
        # read back from the DRAWN cell on the pale floor
        diff = np.abs(np.asarray(pair[0]).astype(int) - np.asarray(floors[0]).astype(int)).sum(-1) > DIFFERS
        ys, xs = np.where(diff)
        top, bottom = int(ys.min()), int(ys.max()) + 1
        low = ys >= bottom - max(1, round((bottom - top) * STANCE))
        read[n] = {'heightPx': bottom - top, 'widthPx': int(xs.max()) + 1 - int(xs.min()), 'bootsBottomFromAnchorPx': round(bottom - ay * f, 1),
                   'legsMiddleFromAnchorPx': round(float((xs[low].min() + xs[low].max() + 1) / 2 - ax * f), 1)}
    if len({c[0].tobytes() for c in cells.values()}) != len(names):
        LS.stop('two drawn cells are one picture')

    per = max(len(s) for s in sets.values())
    kw = cw + GAP // 2 + cw * BIG + GAP
    W = M + LABEL + per * kw + M
    f_t, f_h, f_s, f_b = (ImageFont.truetype(LS.BOLD, 34), ImageFont.truetype(LS.BOLD, 24), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 22))
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    hs = [read[n]['heightPx'] for n in names]
    off = [read[n]['legsMiddleFromAnchorPx'] for n in names]
    lines = [
        f'MEASURED, read back from the drawn cells (the cell against the bare floor): {len(names)} keys, no two one picture, as keys and as drawn; the plan\'s length {L * px_l:.1f} px ({L:g} L at {px_l:g} px a L); '
        + '; '.join(f'{s} ' + ', '.join(str(read[n]["heightPx"]) for n in ns) for s, ns in sets.items()) + ' px tall. '
        + f'The legs\' middle (the lowest quarter of his paint) stands {min(off):+.1f} to {max(off):+.1f} px from the anchor\'s column (the ivory tick under each close look), where the painter lays the contact shadow: '
        + 'the keys that stand furthest off it are ' + ', '.join(f'{n} {read[n]["legsMiddleFromAnchorPx"]:+.1f}' for n in sorted(names, key=lambda n: -abs(read[n]['legsMiddleFromAnchorPx']))[:4]) + '.',
        words['says'],
        LS.STATUS,
        'WHAT A FRESH EYE SEES (kit/FAULTS.md). ' + words['faults'],
    ]
    wrapped = [(i, l) for i, t in enumerate(lines) for l in LS.wrap(probe, t, f_b if i == len(lines) - 1 else f_s, W - 2 * M)]
    title = LS.wrap(probe, words['title'], f_t, W - 2 * M)
    row_h = ch * BIG + 14 + 50 + GAP
    H = M + len(title) * 46 + 14 + len(sets) * row_h + 10 + sum(34 if i == len(lines) - 1 else 27 for i, _ in wrapped) + 12 * len(lines) + M
    sheet = Image.new('RGB', (W, H), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    y = M
    for l in title:
        d.text((M, y), l, font=f_t, fill=(240, 236, 224)); y += 46
    y += 14
    for s, ns in sets.items():
        d.text((M, y + 4), s, font=f_h, fill=(240, 200, 120))
        d.text((M, y + 40), f'{len(ns)} keys', font=f_s, fill=(200, 200, 200))
        d.text((M, y + 66), 'left: the game\'s', font=f_s, fill=(160, 160, 160))
        d.text((M, y + 88), 'size, pale place', font=f_s, fill=(160, 160, 160))
        d.text((M, y + 110), 'over dark place', font=f_s, fill=(160, 160, 160))
        for i, n in enumerate(ns):
            x = M + LABEL + i * kw
            sheet.paste(cells[n][0], (x, y))
            sheet.paste(cells[n][1], (x, y + ch + 8))
            bx = x + cw + GAP // 2
            sheet.paste(cells[n][0].resize((cw * BIG, ch * BIG), Image.NEAREST), (bx, y))
            tx = bx + round(ax * f * BIG)
            d.line((tx, y + ch * BIG + 2, tx, y + ch * BIG + 12), fill=(240, 236, 224), width=2)
            r = read[n]
            d.text((bx, y + ch * BIG + 14), f'{n}   {r["widthPx"]}x{r["heightPx"]} px', font=f_s, fill=(210, 210, 210))
            d.text((bx, y + ch * BIG + 36), f'legs {r["legsMiddleFromAnchorPx"]:+.1f} px from the tick', font=f_s, fill=(170, 170, 170))
        y += row_h
    y += 10
    for i, l in wrapped:
        last = i == len(lines) - 1
        if l is wrapped[[j for j, _ in wrapped].index(i)][1]:
            y += 12
        d.text((M, y), l, font=f_b if last else f_s, fill=(240, 236, 224) if last else (200, 200, 200)); y += 34 if last else 27
    q = LS.QUALITY
    while True:
        buf = io.BytesIO(); sheet.save(buf, 'JPEG', quality=q, subsampling=0)
        if buf.tell() <= LS.MOST:
            break
        q -= 2
    name = f'Dusk Knight - {words["what"]} - {W}x{H}.jpg'
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    open(os.path.join(HERE, 'proof', name), 'wb').write(buf.getvalue())
    json.dump({'keys': len(names), 'factor': f, 'pxPerL': px_l, 'lengthL': L, 'cell': [cw, ch], 'readBack': read, 'sheet': name, 'bytes': buf.tell(), 'quality': q},
              open(os.path.join(HERE, 'proof', 'keys-sheet.json'), 'w'), indent=1)
    print(name, buf.tell(), 'B, quality', q)
    print(lines[0])


if __name__ == '__main__':
    main()
