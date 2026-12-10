#!/usr/bin/env python3
"""The Title's painted rider, cut for the kit's layer `art.title.rider` (kp1; the lead's order of Dec 9, 2026,
2:55 PM MT; `work/OWED.md` O1615). A WORKING PICTURE; nothing is bound by this script: it writes one picture and
one record in this folder, and the kit's files are read alone.

  python3 assets-src/rider/title-rider.py            writes title/rider.png and title/rider.json
  python3 assets-src/rider/title-rider.py --check    writes nothing; exit 1 if the two files are not what it makes

What it does to the take (the original is opened to read and never changed):
  1. THE CUT: the figure's own box by its alpha.
  2. THE DUSK: the take came lit as at noon (three takes; RECIPE.md, THE TITLE'S RIDER). The painting lies in
     dusk with a low sun behind him, so the figure is laid in a cool shade, weaker toward the sun, and the edge
     that ends toward the sun gets a warm rim. Where the sun stands to him is MEASURED on the computer's painting
     (the brightest of it) and on the layer's box of the computer's Title (the computer rules, the lead's word).
  3. THE FOOT: the lowest rows fade out, so that the tufts at his hooves end in the painting's grass and not in
     an edge.
  4. THE PLACE IN THE BOX: the kit lays a piece whole at its own shape, as large as the box holds, centred, and
     what a row names as `bleed` lies outside the box (src/ui/kit-register.ts `lay`). The layer's box has the
     shape of today's cut. The picture's inner box is given that shape at the figure's full width, from the top;
     what is below it is the bottom bleed, so that the hooves reach below the box into the grass. Clear rows are
     set above the figure (LOWER): they move him down in every window by the same share.
No number of the game is typed: the box and its shape are read from the carried layout, the painting from the kit.
"""
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
TAKE = 'assets-src/rider/original/t11_title.png'
PAINTING = 'assets-src/ui-kit/title/art.title.wide.webp'
LAYOUT = 'src/ui/layouts/title/first_ride_computer.json'
LAYER = 'rider layer (knight; Greatsword rider owed)'  # src/app/title-art.ts `RIDER_AT`
OUT, RECORD = 'assets-src/rider/title/rider.png', 'assets-src/rider/title/rider.json'

# PICKS of the painter (rule 24), each said with its reason in RECIPE.md, THE TITLE'S RIDER:
ALPHA_FLOOR = 8          # the cut: an alpha at or under this is clear ground
SHADE = (0.74, 0.66, 0.86)  # the dusk's shade, a multiply: cool violet, as the painting's far hills and its rocks' dark sides
SHADE_K = 0.85           # how much of the shade lies on him away from the sun
SHADE_NEAR = 0.35        # the share of it taken off at the sun
SHADE_REACH = 0.9        # how far from the sun the shade is whole, in widths of the figure
SATURATION = 0.9         # dusk mutes colour a little
RIM = (1.0, 0.66, 0.30)  # the rim's colour: the painting's low sun
RIM_K = 1.5              # its strength at the very edge
RIM_REACH = 12           # how far in from the edge it reaches, px of the take
RIM_SOFT = 0.8           # its blur, px
BRIGHTEST = 0.998        # the sun: the median place of the painting's pixels brighter than this share of them
FOOT = 22                # the rows that fade at the foot, px of the take
LOWER = 30               # clear rows above the figure, px of the take: how far he is moved down in the box

# What `on_painting` reads (no pick: the kit's and the screens' own names):
KIT = 'assets-src/ui-kit'                           # the kit's originals and its rows (kit.json): read, never written
MOMENT = 'src/ui/layouts/title/first_ride_%s.json'  # the Title's first moment of a family
PAINTING_OF = 'art.title.%s'                        # src/app/title-art.ts `paintingOf`


def read(path):
    return os.path.join(ROOT, path)


def sha256(path):
    return hashlib.sha256(open(read(path), 'rb').read()).hexdigest()


def find(elements, name):
    for el in elements:
        if el.get('name') == name:
            return el
        hit = find(el.get('children', []), name)
        if hit:
            return hit
    return None


def sun_in_box():
    """Where the sun stands, in shares of the layer's box of the computer's Title (x of its width, y of its height)."""
    painting = np.asarray(Image.open(read(PAINTING)).convert('RGB')).astype(np.float32)
    light = painting @ np.array([0.299, 0.587, 0.114], np.float32)
    ys, xs = np.where(light >= np.quantile(light, BRIGHTEST))
    sun = (float(np.median(xs)), float(np.median(ys)))
    layout = json.load(open(read(LAYOUT)))
    box = find(layout['elements'], LAYER)['box']
    # The computer's painting is its window's size and a pt is a px there: the painting's px are the box's.
    px = json.load(open(read('src/data/ui/rules.json')))['shapes'][layout['shape']]['px_per_pt']
    x, y, w, h = [v * px for v in box]
    return ((sun[0] - x) / w, (sun[1] - y) / h), (w, h), sun


def on_painting(size, bleed, lowest):
    """WHERE HE STANDS IN EACH FAMILY'S PAINTING, in shares of that painting (the screens app builder's need of Dec 9,
    2026, 3:44 PM MT: his code lays the layer pinned to the painting and types no number). The place is the one of
    the sheets the lead took: the family's painting laid to cover its reference window (src/data/ui/rules.json), the
    picture laid by the kit's rule (`src/ui/kit-register.ts` `lay`) in the layer's box of the Title's first moment.
    `lowest`: the lowest row of the picture that holds paint."""
    rows = json.load(open(read(f'{KIT}/kit.json')))['rows']
    shapes = json.load(open(read('src/data/ui/rules.json')))['shapes']
    inner_w, inner_h = size[0] - bleed['left'] - bleed['right'], size[1] - bleed['top'] - bleed['bottom']
    out = {}
    for family in sorted(shapes):
        row = rows.get(PAINTING_OF % family)
        if row is None:
            continue
        painting = f"{KIT}/{row['original']}"
        pw, ph = Image.open(read(painting)).size
        px = shapes[family]['px_per_pt']
        w, h = [v * px for v in shapes[family]['pt']]
        f = max(w / pw, h / ph)                       # the painting covers the window, its middle on the window's
        off_x, off_y = (pw * f - w) / 2, (ph * f - h) / 2
        bx, by, bw, bh = [v * px for v in find(json.load(open(read(MOMENT % family)))['elements'], LAYER)['box']]
        s = min(bw / inner_w, bh / inner_h)
        left, top = bx + (bw - inner_w * s) / 2, by + (bh - inner_h * s) / 2
        out[family] = {
            'painting': painting, 'painting_sha256': sha256(painting), 'painting_size': [pw, ph], 'layout': MOMENT % family,
            'foot_line': round((top + inner_h * s + off_y) / (ph * f), 6),
            'foot_middle': round((left + inner_w * s / 2 + off_x) / (pw * f), 6),
            'height': round(inner_h * s / (ph * f), 6),
            'width': round(inner_w * s / (pw * f), 6),
            'bleed': round(bleed['bottom'] * s / (ph * f), 6),
            'hooves': round((top + (lowest + 1) * s + off_y) / (ph * f), 6),
        }
    return out


def cut(take):
    alpha = np.asarray(take)[:, :, 3]
    ys, xs = np.where(alpha > ALPHA_FLOOR)
    return take.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))


def dusk(piece, sun, shape):
    """The figure in the painting's dusk. `sun`: its place in shares of the box; `shape`: the box's width to its height."""
    p = np.asarray(piece).astype(np.float32) / 255.0
    rgb, a = p[..., :3], p[..., 3]
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    sx, sy = sun[0] * w, sun[1] * (w / shape)
    near = np.clip(1 - np.hypot(xx - sx, yy - sy) / w / SHADE_REACH, 0, 1)
    k = (SHADE_K * (1 - SHADE_NEAR * near))[..., None]
    light = (rgb * np.array([0.299, 0.587, 0.114], np.float32)).sum(-1, keepdims=True)
    muted = light + (rgb - light) * SATURATION
    shaded = muted * (1 - k) + muted * np.array(SHADE, np.float32) * k
    ux, uy = sx - xx, sy - yy
    n = np.hypot(ux, uy) + 1e-6
    ux, uy = ux / n, uy / n
    rim = np.zeros_like(a)
    for r in range(RIM_REACH, 0, -1):
        x, y = np.rint(xx + ux * r).astype(np.int32), np.rint(yy + uy * r).astype(np.int32)
        inside = (x >= 0) & (x < w) & (y >= 0) & (y < h)
        beyond = np.where(inside, a[np.clip(y, 0, h - 1), np.clip(x, 0, w - 1)], 0.0)
        rim = np.where(beyond < 0.5, (1 - (r - 1) / RIM_REACH) ** 1.5, rim)
    rim = np.asarray(Image.fromarray((rim * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(RIM_SOFT))).astype(np.float32) / 255
    lit = shaded + (1 - shaded) * np.array(RIM, np.float32) * np.clip(rim * RIM_K, 0, 1)[..., None] * (0.55 + 0.45 * light)
    foot = np.clip((h - yy) / FOOT, 0, 1)
    foot = foot * foot * (3 - 2 * foot)
    out = np.dstack([np.clip(lit, 0, 1), a * foot])
    return Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA')


def make():
    sun, (bw, bh), sun_px = sun_in_box()
    shape = bw / bh
    figure = dusk(cut(Image.open(read(TAKE)).convert('RGBA')), sun, shape)
    w, h = figure.size
    piece = Image.new('RGBA', (w, h + LOWER), (0, 0, 0, 0))
    piece.paste(figure, (0, LOWER))
    inner = round(w / shape)
    record = {
        'what': "The Title's painted rider, a WORKING PICTURE, bound nowhere (kp1; work/OWED.md O1615). Made by assets-src/rider/title-rider.py; the kit's row and binds.json are the kit builder's.",
        'file': OUT,
        'size': list(piece.size),
        'bleed': {'left': 0, 'right': 0, 'top': 0, 'bottom': piece.height - inner},
        'inner': [w, inner],
        'take': TAKE,
        'take_sha256': sha256(TAKE),
        'model': 'gpt-image-2.6-flare',
        'read': {'painting': PAINTING, 'painting_sha256': sha256(PAINTING), 'layout': LAYOUT, 'layer': LAYER, 'box_px': [bw, bh], 'sun_px': list(sun_px), 'sun_in_box': [round(v, 4) for v in sun]},
        'on_painting_what': "BY EACH FAMILY'S NAME, where he stands in that family's painting, in shares of the painting: `foot_line` (of its height, from its top): the lower edge of his inner box, under which the kit lays the bleed; `foot_middle` (of its width, from its left): the middle of his picture; `height`, `width`: his inner box; `bleed`: the picture's rows under the foot's line (of the painting's height); `hooves`: the lowest row of his paint (of the painting's height), inside the bleed. As on the sheets the lead took: the painting laid to cover the family's reference window, the picture laid by the kit's rule in the layer's box of the Title's first moment.",
        'on_painting': on_painting(piece.size, {'left': 0, 'right': 0, 'top': 0, 'bottom': piece.height - inner}, int(np.where(np.asarray(piece)[:, :, 3] > ALPHA_FLOOR)[0].max())),
        'picks': {'ALPHA_FLOOR': ALPHA_FLOOR, 'SHADE': SHADE, 'SHADE_K': SHADE_K, 'SHADE_NEAR': SHADE_NEAR, 'SHADE_REACH': SHADE_REACH, 'SATURATION': SATURATION, 'RIM': RIM, 'RIM_K': RIM_K, 'RIM_REACH': RIM_REACH, 'RIM_SOFT': RIM_SOFT, 'BRIGHTEST': BRIGHTEST, 'FOOT': FOOT, 'LOWER': LOWER},
    }
    return piece, record


def main():
    piece, record = make()
    if '--check' in sys.argv:
        there = Image.open(read(OUT)).convert('RGBA')
        same = there.size == piece.size and np.array_equal(np.asarray(there), np.asarray(piece))
        held = json.load(open(read(RECORD)))
        want = dict(record, sha256=held.get('sha256'))
        ok = same and json.loads(json.dumps(want)) == held and held['sha256'] == sha256(OUT)
        print('title/rider.png and title/rider.json are what this script makes' if ok else 'NOT what this script makes: run it again')
        sys.exit(0 if ok else 1)
    os.makedirs(os.path.dirname(read(OUT)), exist_ok=True)
    piece.save(read(OUT), optimize=True)
    record['sha256'] = sha256(OUT)
    with open(read(RECORD), 'w', encoding='utf-8') as f:
        json.dump(record, f, indent=2)
        f.write('\n')
    print(f"{OUT}: {piece.width}x{piece.height}, inner {record['inner'][0]}x{record['inner'][1]}, bleed.bottom {record['bleed']['bottom']}, sun in the box {record['read']['sun_in_box']}, sha256 {record['sha256']}")


if __name__ == '__main__':
    main()
