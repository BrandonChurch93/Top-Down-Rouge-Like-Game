#!/usr/bin/env python3
"""The look of panel.frame laid at the sizes of banish_confirm: the kept picture above, the new one below, each
whole and with its eight joins (the slice lines on its four rails) at 300 percent.

    python3 assets-src/ui-kit-hand/panel.frame/look.py            makes the sheet beside this file
    python3 assets-src/ui-kit-hand/panel.frame/look.py --check    makes it again in memory and compares, px for px
    ... --of look-second.json                                     the same of the sheet that file names (the second take laid under the first)
    ... --of look-third.json                                      the kept picture, the second take and the third take under it
    ... --of look-fourth.json                                     the kept picture, the second, the third and the fourth take under it

The lay is the register's rule as src/ui/kit-register.ts says it (the band `slice_pt` units of the layout thick,
capped where the box is smaller than the corners; the corners at that scale, the runs stretched). The boxes are
read from the layouts named in look.json, the window of each shape from config/showcase.json, the unit as the
window's width over the layout's. It reads no clock and no random number. A look, not the game's painter: the
floor is a plain fill, laid in by the register's floor_inset_pt, and no shadow is drawn.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
N = json.loads((HERE / (sys.argv[sys.argv.index('--of') + 1] if '--of' in sys.argv else 'look.json')).read_text())
ROW = json.loads((ROOT / N['register']['file']).read_text())['parts'][N['register']['id']]
SL = ROW['slice']
C = {k: tuple(v) for k, v in N['colours'].items()}


def boxes():
    """-> [(shape, name, width px, height px, unit)], each box of the layouts that lays the part."""
    windows = json.loads((ROOT / N['windows']['file']).read_text())['windows']
    got = []
    for path in N['layouts']:
        lay = json.loads((ROOT / path).read_text())
        wide = max(e['box'][0] + e['box'][2] for e in lay['elements'] if 'box' in e)
        unit = windows[N['windows']['of'][lay['shape']]]['width'] / wide
        for e in lay['elements']:
            if e.get('part') == N['register']['id']:
                got.append((lay['shape'], e['name'], e['box'][2] * unit, e['box'][3] * unit, unit, e['box'][2], e['box'][3]))
    return got


def lay(im, w, h, unit):
    """-> (the frame laid w x h px, the scale of its corners, its slice lines in px: x1, x2, y1, y2)."""
    scale = ROW['slice_pt'] * unit / SL['top']
    scale = min(scale, w / (SL['left'] + SL['right']), h / (SL['top'] + SL['bottom']))
    xs = [0, SL['left'], im.width - SL['right'], im.width]
    ys = [0, SL['top'], im.height - SL['bottom'], im.height]
    dx = [0, round(SL['left'] * scale), round(w - SL['right'] * scale), round(w)]
    dy = [0, round(SL['top'] * scale), round(h - SL['bottom'] * scale), round(h)]
    out = Image.new('RGBA', (round(w), round(h)), (0, 0, 0, 0))
    pre = im.convert('RGBa')
    for j in range(3):
        for i in range(3):
            tw, th = dx[i + 1] - dx[i], dy[j + 1] - dy[j]
            if (i == 1 and j == 1) or tw <= 0 or th <= 0:
                continue
            part = pre.crop((xs[i], ys[j], xs[i + 1], ys[j + 1])).resize((tw, th), Image.LANCZOS)
            out.paste(part.convert('RGBA'), (dx[i], dy[j]))
    return out, scale, (dx[1], dx[2], dy[1], dy[2])


def stand(frame, unit):
    """-> the laid frame on the ground, the floor a plain fill under it."""
    g = N['ground_px']
    inset = round(ROW['floor_inset_pt'] * unit)
    pic = Image.new('RGBA', (frame.width + 2 * g, frame.height + 2 * g), C['ground'] + (255,))
    ImageDraw.Draw(pic).rectangle((g + inset, g + inset, g + frame.width - inset - 1, g + frame.height - inset - 1), fill=C['floor'] + (255,))
    pic.alpha_composite(frame, (g, g))
    return pic.convert('RGB')


def joins(pic, lines):
    """-> the eight joins as (name, crop at the zoom, 'x' or 'y': which way the slice line runs)."""
    g, c, z = N['ground_px'], N['join'], N['zoom']
    x1, x2, y1, y2 = lines
    far_x, far_y = pic.width - c, pic.height - c
    spots = [('top, left join', g + x1 - c // 2, 0, 'x'), ('top, right join', g + x2 - c // 2, 0, 'x'),
             ('bottom, left join', g + x1 - c // 2, far_y, 'x'), ('bottom, right join', g + x2 - c // 2, far_y, 'x'),
             ('left, upper join', 0, g + y1 - c // 2, 'y'), ('left, lower join', 0, g + y2 - c // 2, 'y'),
             ('right, upper join', far_x, g + y1 - c // 2, 'y'), ('right, lower join', far_x, g + y2 - c // 2, 'y')]
    got = []
    for name, x, y, way in spots:
        tile = Image.new('RGB', (c, c), C['sheet'])
        tile.paste(pic.crop((x, y, x + c, y + c)), (0, 0))
        got.append((name, tile.resize((c * z, c * z), Image.NEAREST), way))
    return got


def sheet():
    font = ImageFont.load_default(size=13)
    big = ImageFont.load_default(size=17)
    gap, label, tick, c, z = N['gap'], N['label'], N['tick'], N['join'], N['zoom']
    tile = c * z
    pictures = [('kept (status fault, the joins)', Image.open(ROOT / N['kept']).convert('RGBA')),
                (N.get('new_label', 'new (a working picture, not approved)'), Image.open(HERE / N['new']).convert('RGBA'))]
    pictures += [(title, Image.open(HERE / name).convert('RGBA')) for title, name in N.get('more', [])]
    rows = boxes()
    line_h = label + tile + 2 * tick
    width = gap + N['whole'][0] + gap + 8 * (tile + gap)
    height = N['title'] + len(rows) * (label + len(pictures) * (line_h + gap)) + gap
    out = Image.new('RGB', (width, height), C['sheet'])
    d = ImageDraw.Draw(out)
    d.text((gap, gap // 2), f'Dusk Knight - panel.frame drawn anew, a working picture, not approved - laid at the sizes of banish_confirm (banish carried), '
           f'each join at {z * 100} percent, the slice line at the ticks - main {N["main"]}', font=big, fill=C['ink'])
    y = N['title']
    for shape, name, w, h, unit, wu, hu in rows:
        first = True
        for title, im in pictures:
            frame, scale, lines = lay(im, w, h, unit)
            if first:
                d.text((gap, y + 3), f'{shape.replace("_", " ")}, "{name}": box {wu:g} x {hu:g} units, {round(w)} x {round(h)} px, 1 unit = {unit:g} px, '
                       f'corners at {scale:.3f} of the picture', font=font, fill=C['ink'])
                y += label
                first = False
            pic = stand(frame, unit)
            d.text((gap, y + 3), title, font=font, fill=C['faint'])
            small = pic.copy()
            small.thumbnail(tuple(N['whole']), Image.LANCZOS)
            out.paste(small, (gap, y + label))
            x = gap + N['whole'][0] + gap
            for jname, crop, way in joins(pic, lines):
                d.text((x, y + 3), jname, font=font, fill=C['faint'])
                top = y + label + tick
                out.paste(crop, (x, top))
                mid = tile // 2
                if way == 'x':
                    d.line([(x + mid, top - tick), (x + mid, top - 1)], fill=C['tick'], width=2)
                    d.line([(x + mid, top + tile), (x + mid, top + tile + tick - 1)], fill=C['tick'], width=2)
                else:
                    d.line([(x - tick, top + mid), (x - 1, top + mid)], fill=C['tick'], width=2)
                    d.line([(x + tile, top + mid), (x + tile + tick - 1, top + mid)], fill=C['tick'], width=2)
                x += tile + gap
            y += line_h + gap
    return out


def main(argv):
    out = sheet()
    path = HERE / f'{N["out"]} - {out.width}x{out.height}.png'
    if '--check' in argv:
        if not path.exists():
            raise SystemExit(f'panel.frame look --check: no sheet at {path}')
        if not np.array_equal(np.asarray(Image.open(path).convert('RGB')), np.asarray(out)):
            raise SystemExit('panel.frame look --check: the sheet made again is not the sheet kept')
        print(f'panel.frame look --check: PASS, {out.width} x {out.height}')
    else:
        out.save(path, format='PNG', optimize=False, compress_level=9)
        print(f'panel.frame look: wrote {path.relative_to(ROOT)}')


if __name__ == '__main__':
    main(sys.argv[1:])
