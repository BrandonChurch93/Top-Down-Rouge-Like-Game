#!/usr/bin/env python3
"""The proof of an elite and its rim (proof/), from the strips and the stills that
src/world/bodies/dev/still.mjs wrote under out/work/bodies/ and the approved picture of the elite versions.

Run: node src/world/bodies/dev/still.mjs --seed <seed> --at <second>
     python3 assets-src/<the part>-elite/proof.py <approved EN27 sheet>

One sheet (JPEG, quality 92), a row a window (wide, iPad, upright phone, sideways phone), each on the strips'
own flat ground:
  1. the approved elite of EN27 (this body's tile, the white round it made clear), scaled so that the side that
     stands for the body's length is the Elite's drawn length in that window's pixels (the rim outside it);
  2. the elite as the game draws it alone, walking: four moments at 100 percent (the window's own pixels);
  3. the first of those at 300 percent (nearest pixel), where the rim's two lines can be counted;
  4. where the level's still of that window holds this elite: the place round it at 100 percent and its
     middle at 300 percent.
No size is typed: the pixels a L are read from out/work/bodies/FACTS.json, the length from this part's
part.json, and which side stands for it from keys.json. The pictures hold no word.
"""
import json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
NAME = os.path.basename(HERE)
OUT = os.path.join(ROOT, 'out/work/bodies')
PROOF = os.path.join(HERE, 'proof')
PART = json.load(open(os.path.join(HERE, 'part.json')))
SPEC = json.load(open(os.path.join(HERE, 'keys.json')))
SHORT = NAME.split('-', 2)[2]
PAD = 16
ZOOM = 3
LABELS = {'wide': 'wide', 'ipad': 'iPad', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone'}
# EN27's four tiles as shares of the sheet: which one holds this body (left, top, right, bottom)
TILES = {'boar-raider-elite': (0.0, 0.0, 0.5, 0.5), 'gargoyle-hound-elite': (0.5, 0.0, 1.0, 0.5)}


def save(im, what):
    os.makedirs(PROOF, exist_ok=True)
    name = f'Dusk Knight - {what} - {im.width}x{im.height}.jpg'
    for old in os.listdir(PROOF):
        if old.startswith(f'Dusk Knight - {what} - '):
            os.remove(os.path.join(PROOF, old))
    path = os.path.join(PROOF, name)
    im.convert('RGB').save(path, quality=92)
    print(f'{name}  {os.path.getsize(path)} bytes')


def approved(path):
    """This body's tile of EN27, trimmed to its paint, the sheet's white made clear; and the paint's size."""
    im = Image.open(path).convert('RGBA')
    l, t, r, b = TILES[SHORT]
    tile = np.array(im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height))))
    paint = tile[..., :3].min(axis=2) < 244
    ys, xs = np.where(paint)
    tile = tile[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    # clear the white that the paint does not enclose: what a flood from the border reaches
    from scipy import ndimage
    white = tile[..., :3].min(axis=2) >= 244
    lab, _ = ndimage.label(white)
    border = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1])
    border.discard(0)
    tile[np.isin(lab, list(border)), 3] = 0
    return Image.fromarray(tile, 'RGBA')


def main():
    facts = json.load(open(os.path.join(OUT, 'FACTS.json')))
    ref = approved(sys.argv[1])
    upright = 'heightPx' in SPEC['reference']
    rows = []
    for window, label in LABELS.items():
        f = next((s for s in facts['stills'] if s.get('window') == window and s.get('painter') == 'on'), None)
        if f is None:
            continue
        px = f['pxPerL']
        walk = Image.open(os.path.join(OUT, f'strip-{window}-{SHORT}-walk-1x.png')).convert('RGB')
        big = Image.open(os.path.join(OUT, f'strip-{window}-{SHORT}-walk-{ZOOM}x.png')).convert('RGB')
        big = big.crop((0, 0, big.width // 4, big.height))
        g = walk.getpixel((0, 0))
        want = PART['size']['L'] * px
        k = want / (ref.height if upright else ref.width)
        r = ref.resize((max(1, round(ref.width * k)), max(1, round(ref.height * k))), Image.LANCZOS)
        cell = Image.new('RGB', (r.width + 2 * PAD, walk.height), g)
        cell.paste(r, (PAD, (walk.height - r.height) // 2), r)
        parts = [cell, walk, big]
        mine = [e for e in f.get('elitesInView', []) if e['body'] == PART['looks'][0]['look']]
        if mine:
            on = Image.open(os.path.join(OUT, f'level-{window}-on.png')).convert('RGB')
            # the body stands on its place and rises from it: the middle of the look is half its length up
            cx = on.width / 2 + mine[0]['x'] * px
            cy = on.height / 2 + mine[0]['y'] * px - (want / 2 if upright else want / 4)
            half = int(want * 1.5)
            x0 = int(min(max(cx - half, 0), on.width - 2 * half)); y0 = int(min(max(cy - half, 0), on.height - 2 * half))
            parts.append(on.crop((x0, y0, x0 + 2 * half, y0 + 2 * half)))
            q = int(want * 0.75)
            x1 = int(min(max(cx - q, 0), on.width - 2 * q)); y1 = int(min(max(cy - q, 0), on.height - 2 * q))
            parts.append(on.crop((x1, y1, x1 + 2 * q, y1 + 2 * q)).resize((2 * q * ZOOM, 2 * q * ZOOM), Image.NEAREST))
        h = max(p.height for p in parts)
        row = Image.new('RGB', (sum(p.width for p in parts) + PAD * (len(parts) + 1), h + 2 * PAD), (24, 24, 24))
        x = PAD
        for p in parts:
            row.paste(p, (x, PAD + (h - p.height) // 2))
            x += p.width + PAD
        rows.append(row)
    sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), (24, 24, 24))
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    f0 = next(s for s in facts['stills'] if s.get('painter') == 'on')
    body = ' '.join(w.capitalize() for w in SHORT.split('-')[:-1])
    level = f' and in the level second {round(f0["clockS"])} seed {f0["seed"]}' if any(e['body'] == PART['looks'][0]['look'] for s in facts['stills'] for e in (s.get('elitesInView') or [])) else ''
    save(sheet, f'{body} elite with the rim in the four windows beside EN27 at the game size, walking at 100 and {ZOOM}00 percent{level}')


if __name__ == '__main__':
    main()
