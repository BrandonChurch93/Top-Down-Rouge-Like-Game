#!/usr/bin/env python3
"""The pictures of the rider's and the nine mounts' places before a ride (O1502): for each mount its BODY whole
on clear, and for the rider and each mount a HEAD PORTRAIT, a square of that body. Cuts of approved pictures
(the White Hart: of the working picture MO15-1), pixel for pixel: nothing is generated, scaled or repainted.

    python3 assets-src/ui-kit/portraits/make.py            writes the pictures and portraits.json
    python3 assets-src/ui-kit/portraits/make.py --check    writes nothing; exit 1 when a picture or portraits.json
                                                           is not what the sources and the layouts give now

WHY (the lead's ruling of Dec 5, 2026, 9:19 AM MT, the mapper's rows O1501 to O1503: "on the Loadout ... the
riders tile and the nine mounts tiles hold no picture, in the Stable the mounts well is an empty purple square
... YOURS: O1502, THE PORTRAITS ... Cuts of approved pictures as working pictures, no take without my word").
The carried layouts lay in these places a picture of the planning's cache that the game does not hold
(`art/cache/<id>.webp`, id `knight` or `mount_<stem>`): the body whole, to contain, in the Stable's well and its
tiles and on the Loadout's plinth; and in the Loadout's tiles the same body to cover, with a `crop`, and the note
"STAND-IN: the head is cut by a box from the thing's own picture (P2C-95 (c)); art owed: its head portrait".
The planning's own rule (research/round7/compose/art/art_index.json, `portrait_rule`): "no picture was drawn as a
portrait. A portrait is the body cut-out of the same id".

THE BODY, `picture.<id>.png` (not the knight's: his body is the kit's cut of the approved KN1-1, bodies.json
`body_is`; until KIT 122 that cut was the Title's rider too, from KIT 122 it ships in no row). A cell of a sheet (bodies.json `box`, `join`: the record's row): the box of the approved sheet with
the paint of its neighbours made clear, by the rule and the code of pieces/make.py `alone`. A whole picture
(`box` null): the picture cut to its drawn box (alpha over DRAWN), so that no clear margin stands around it and
the nine stand alike in a well. The knight rides the mount in every one of them, as approved.

THE PORTRAIT, `portrait.<id>.png`. READ on the carried layouts, not typed: every `crop` a layout gives the
body's picture. The planning cut each as the smallest box of the tile's shape that holds the head, so over all
the tiles the narrowest crops give the head's width and its middle across, the lowest crops its height and its
middle down: THE HEAD (`head`). A crop is in px of the planning's cached picture, which is the body reduced to
CACHE_LONG px on its longer side where it is longer (READ: research/round7/compose/art/artlib.py `--max`; the
White Hart's crops end at x = CACHE_LONG, the script holds that no crop passes the cached picture); the head is
brought to the body's own px by that share. The portrait is the SQUARE of the body around the head's middle whose
side is the head's longer side over 1 - 2 * OUTER: the screens' builder lays a portrait to cover its tile and
asked for "a square ..., the head in the middle, nothing needed in the outer tenth" (mail of Dec 5, 2026, 9:25 AM
MT). Where the square passes the body's edge it is clear there (the head stays in the middle; nothing is painted
on). The body's own px, never enlarged; reduced once only where the picture holds ONE figure (see `fit` below:
the Wingless Drake and the White Hart, `reduced` in portraits.json). portraits.json says, for each portrait, the head's box in
px of the portrait (`head`), for a painter that would lay the head whole in any tile.

Reads no clock and no random number. Writes into this folder alone.
"""
import hashlib
import importlib.util
import io
import json
import math
import os
import re
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
ROOT = os.path.dirname(os.path.dirname(SRC))
LAYOUTS = os.path.join(ROOT, 'src', 'ui', 'layouts')
BODIES = os.path.join(HERE, 'bodies.json')
INDEX = os.path.join(HERE, 'portraits.json')
# The planning's cached picture: the body no longer than this on its longer side (artlib.py `--max`; see above).
CACHE_LONG = 640
CACHED = re.compile(r'^art/cache/([a-z_]+?)(_1280|_2560)?\.webp$')
# The share of a portrait's side, at each edge, that the screens' builder may cut away (his mail, see above).
OUTER = 1 / 10
# A pixel is drawn where its alpha is over this (pieces/make.py DRAWN, the record's own threshold).
DRAWN = 8


def pieces_make():
    spec = importlib.util.spec_from_file_location('pieces_make', os.path.join(SRC, 'pieces', 'make.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def png(im):
    out = io.BytesIO()
    im.save(out, 'PNG', optimize=False, compress_level=9)
    return out.getvalue()


def crops_of(ids):
    """Every `crop` the carried layouts give a body's cached picture, and the screens that hold one."""
    crops = {i: set() for i in ids}
    screens = {i: set() for i in ids}
    whole = {i: set() for i in ids}

    def walk(e, screen):
        m = CACHED.match(e.get('picture') or '')
        if m and m.group(1) in crops:
            if 'crop' in e:
                if m.group(2): raise SystemExit(f'portraits: a crop of the larger cached picture {e["picture"]}: the script reads the crops of the plain one alone')
                crops[m.group(1)].add(tuple(e['crop'])); screens[m.group(1)].add(screen)
            else:
                whole[m.group(1)].add(screen)
        for c in e.get('children', []): walk(c, screen)

    for screen in sorted(os.listdir(LAYOUTS)):
        folder = os.path.join(LAYOUTS, screen)
        if not os.path.isdir(folder): continue
        for name in sorted(os.listdir(folder)):
            if not name.endswith('.json') or name == 'MANIFEST.json': continue
            with open(os.path.join(folder, name)) as f:
                for e in json.load(f).get('elements', []): walk(e, screen)
    return crops, screens, whole


def head_of(crops, size):
    """The head in px of the body: the narrowest crops give its width and middle across, the lowest its height
    and middle down. `size` is the body's picture as the planning cached it (whole, before any cut to the drawn box)."""
    share = max(size) / CACHE_LONG if max(size) > CACHE_LONG else 1
    cached = (round(size[0] / share), round(size[1] / share))
    for c in crops:
        if c[0] < 0 or c[1] < 0 or c[0] + c[2] > cached[0] or c[1] + c[3] > cached[1]:
            raise SystemExit(f'portraits: the crop {c} passes the cached picture {cached}: CACHE_LONG is not the planning\'s')
    w = min(c[2] for c in crops)
    h = min(c[3] for c in crops)
    xs = sorted({c[0] + c[2] / 2 for c in crops if c[2] == w})
    ys = sorted({c[1] + c[3] / 2 for c in crops if c[3] == h})
    # The tiles round a box to whole px: the middles of like crops lie within a px of each other.
    if xs[-1] - xs[0] > 1 or ys[-1] - ys[0] > 1: raise SystemExit(f'portraits: the crops have no one middle (across {xs}, down {ys})')
    cx, cy = (xs[0] + xs[-1]) / 2, (ys[0] + ys[-1]) / 2
    return [(cx - w / 2) * share, (cy - h / 2) * share, w * share, h * share]


def build():
    with open(BODIES) as f: bodies = json.load(f)['bodies']
    pm = pieces_make()
    crops, screens, whole = crops_of(list(bodies))
    files, index = {}, {}
    # THE LARGEST BODY OF A SHEET: the widest and the tallest box the record gives a mount (the rider's is his own piece).
    boxed = [b['box'] for b in bodies.values() if b.get('box') and not b.get('body_is')]
    fit = (max(x[2] for x in boxed), max(x[3] for x in boxed))
    for i, b in bodies.items():
        if not crops[i]: raise SystemExit(f'portraits: no carried layout gives {i} a crop: there is no head to read')
        take = Image.open(os.path.join(SRC, b['take'])).convert('RGBA')
        if b.get('box'):
            x, y, w, h = b['box']
            body = pm.alone(take, (x, y, x + w, y + h), b['join']).crop((x, y, x + w, y + h))
            at, cached_of = (x, y), (w, h)
        else:
            box = take.getchannel('A').point(lambda v: 255 if v > DRAWN else 0).getbbox()
            body = take.crop(box)
            at, cached_of = box[:2], take.size
        # A body of a picture of ONE figure (no box in the record) is several times a body of a sheet of six. It is
        # reduced once, whole, to lie within the largest body of a sheet (`fit`), so that the nine are of one grain
        # and the Stable's well, which draws a body of a sheet at its own size on the judged windows, draws these so
        # too; shipped as cut they were loaded at their full size and drawn at four tenths of it. Reduced on
        # premultiplied colour (no fringe of the clear ground), by Lanczos; nothing else is scaled.
        reduced = min(1, fit[0] / body.width, fit[1] / body.height) if not b.get('box') else 1
        if reduced < 1:
            body = body.convert('RGBa').resize((round(body.width * reduced), round(body.height * reduced)), Image.LANCZOS).convert('RGBA')
        if b.get('body_is'):
            with open(os.path.join(SRC, b['body_is']), 'rb') as f: held = f.read()
            if Image.open(io.BytesIO(held)).convert('RGBA').tobytes() != body.tobytes() or Image.open(io.BytesIO(held)).size != body.size:
                raise SystemExit(f'portraits: {b["body_is"]} is not the body of {i} as this script cuts it')
            body_file = '../' + b['body_is']
        else:
            body_file = f'picture.{i}.png'
            files[body_file] = png(body)
        # The head in px of the body: a whole picture's crops count from the picture's corner, the body from its drawn box's.
        hx, hy, hw, hh = head_of(crops[i], cached_of)
        if not b.get('box'): hx, hy = hx - at[0], hy - at[1]
        hx, hy, hw, hh = (v * reduced for v in (hx, hy, hw, hh))
        side = math.ceil(max(hw, hh) / (1 - 2 * OUTER))
        left, top = round(hx + hw / 2 - side / 2), round(hy + hh / 2 - side / 2)
        portrait = Image.new('RGBA', (side, side), (0, 0, 0, 0))
        portrait.paste(body.crop((max(0, left), max(0, top), min(body.width, left + side), min(body.height, top + side))), (max(0, -left), max(0, -top)))
        name = f'portrait.{i}.png'
        files[name] = png(portrait)
        index[name] = {
            'of': body_file, 'body': list(body.size), 'at': [left, top], 'side': side,
            'head': [round(hx - left), round(hy - top), round(hw), round(hh)],
            'crops': len(crops[i]), 'tiles_on': sorted(screens[i]), 'whole_on': sorted(whole[i]),
            'tile': b['tile'], 'name': b['name'], 'take': b['take'], 'take_sha256': hashlib.sha256(open(os.path.join(SRC, b['take']), 'rb').read()).hexdigest(),
        }
        if b.get('working'): index[name]['working'] = True
        if reduced < 1: index[name]['reduced'] = round(reduced, 4)
    doc = {
        'note': 'Made by assets-src/ui-kit/portraits/make.py; never edited by hand. For each portrait: `of`, the body it is a square of (a file of this folder, or the kit\'s piece); `body`, that body\'s size; `at` and `side`, the square in px of the body (it may pass the body\'s edge: clear there); `head`, the head\'s box [x, y, w, h] in px of the PORTRAIT, read from the carried layouts\' crops; `crops`, how many different crops the layouts give; `tiles_on` and `whole_on`, the screens whose layouts lay the body cropped in a tile and whole.',
        'outer': OUTER, 'cache_long': CACHE_LONG, 'portraits': index,
    }
    files['portraits.json'] = (json.dumps(doc, indent=1, ensure_ascii=False) + '\n').encode()
    return files


def main(argv):
    check = '--check' in argv
    faults = 0
    files = build()
    for name, data in files.items():
        path = os.path.join(HERE, name)
        if check:
            if not os.path.exists(path) or open(path, 'rb').read() != data:
                print(f'portraits: {name} is not what the sources and the layouts give now'); faults += 1
        else:
            with open(path, 'wb') as f: f.write(data)
    extra = sorted(n for n in os.listdir(HERE) if n.endswith('.png') and n not in files)
    for n in extra: print(f'portraits: {n} is made by no row of bodies.json'); faults += 1
    print(f'portraits: {len(files) - 1} pictures and portraits.json, {sum(len(d) for d in files.values())} bytes, {"checked, " if check else ""}{faults} faults')
    return 1 if faults else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
