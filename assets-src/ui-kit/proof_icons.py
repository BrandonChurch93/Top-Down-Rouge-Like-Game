#!/usr/bin/env python3
"""The proof of the icons the kit lacked: the kept piece and each take beside the kit's own icons, at the game's size.

    python3 assets-src/ui-kit/proof_icons.py

Two bands (the kit's icons with the kept arrow; the kit's banish with the takes of the close icon). Upper row of a band: every icon at the height its layout gives it on the wide window (one design unit of the computer
is one pixel there), on the ground it stands on in the game (a kit plate, or the fill the layout names).
Lower row of a band: the same pixels four times larger, each pixel a square, nothing drawn again.
The heights are read from src/ui/layouts by the node's name; none is typed here. An icon is the tool's file
(or the kit's file) cut to its drawn box and reduced once, whole, by Lanczos. Nothing is committed to
public/ by this script, and no take is used anywhere by it: the sheet is what the lead sees first.
The width of a line is measured here (stroke), on the file, and printed under its cell; none is typed.
Needs Pillow, numpy and scipy. Reads no clock and no random number.
"""
import json, os
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets-src/ui-kit')
LAY = os.path.join(ROOT, 'src/ui/layouts')
kit = json.load(open(os.path.join(SRC, 'kit.json')))
face = os.path.join(SRC, kit['fonts']['display']['file'])
font, small, title = (ImageFont.truetype(face, s) for s in (20, 16, 30))
PAPER, INK, FAINT = (24, 25, 28, 255), (236, 232, 220, 255), (160, 160, 150, 255)
FIELD = (74, 92, 44, 255)          # a flat grass of the sheet's own: the marker stands over the field
TIMES = 4


def nodes(n):
    if isinstance(n, dict):
        yield n
        for v in n.values():
            if isinstance(v, (dict, list)): yield from nodes(v)
    elif isinstance(n, list):
        for v in n: yield from nodes(v)


def node(file, **want):
    for n in nodes(json.load(open(os.path.join(LAY, file)))):
        if all(n.get(k) == v for k, v in want.items()): return n
    raise SystemExit(f'{file}: no node {want}')


def icon(path, high):
    """A picture cut to what is drawn and reduced, whole, to a height."""
    im = Image.open(os.path.join(SRC, path)).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    h = max(1, round(high))
    return im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)


def whole(path, high):
    """A piece of the kit as the game lays it: the whole file, clear margin and all, reduced to a height."""
    im = Image.open(os.path.join(SRC, path)).convert('RGBA')
    h = max(1, round(high))
    return im.convert('RGBa').resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS).convert('RGBA')


def stroke(path):
    """The width of a picture's line as a part of its drawn height: twice the middle value of the distance to
    the edge along the ridge of the drawn shape (the points no neighbour is deeper than)."""
    a = np.array(Image.open(os.path.join(SRC, path)).convert('RGBA').getchannel('A')) > 127
    ys = np.where(a)[0]
    deep = ndimage.distance_transform_edt(a)
    ridge = (deep == ndimage.maximum_filter(deep, size=3)) & a & (deep > 1)
    return 2 * float(np.median(deep[ridge])) / (ys.max() - ys.min() + 1)


def plate(path, wide, high):
    """A kit plate at a box: reduced to the box's height, its two ends kept and its run cut in the middle."""
    im = Image.open(os.path.join(SRC, path)).convert('RGBA')
    k = round(high) / im.height
    im = im.resize((max(1, round(im.width * k)), round(high)), Image.LANCZOS)
    wide = round(wide)
    if im.width <= wide: return im
    out = Image.new('RGBA', (wide, im.height), (0, 0, 0, 0))
    half = wide // 2
    out.paste(im.crop((0, 0, half, im.height)), (0, 0))
    out.paste(im.crop((im.width - (wide - half), 0, im.width, im.height)), (half, 0))
    return out


def on(ground, pic, x, y):
    ground.alpha_composite(pic, (round(x), round(y)))


def rgba(css):
    r, g, b, a = css[css.index('(') + 1:-1].split(',')
    return (int(r), int(g), int(b), round(float(a) * 255))


def cells():
    out = []
    orig = lambda n: kit['rows'][n]['original']
    # the kit's three, as the lead named them
    pause = node('hud/hud_wave_computer.json', icon='icon.pause')
    g = plate(orig('button.iconbox.pause'), pause['box'][2], pause['box'][3])
    p = icon(orig('icon.pause'), pause['icon_h']); on(g, p, (g.width - p.width) / 2, (g.height - p.height) / 2)
    out.append(("the kit's icon.pause", f"{pause['icon_h']:g} px high in its box", g))
    skip = node('level_up/hand_standard_computer.json', icon='icon.skip')
    close = node('level_up/hand_pick_banish_computer.json', icon='icon.close')
    g = plate(orig('button.small.iron'), 3 * close['box'][3], close['box'][3])
    p = icon(orig('icon.skip'), skip['icon_h']); on(g, p, (g.width - p.width) / 2, (g.height - p.height) / 2)
    out.append(("the kit's icon.skip", f"{skip['icon_h']:g} px high on the small iron button", g))
    kills = node('chest/chest_lands_computer.json', name='kills icon')
    g = Image.new('RGBA', (round(2 * kills['box'][2]), round(2 * kills['box'][3])), (30, 26, 22, 255))
    p = icon(orig('icon.coin'), kills['box'][3]); on(g, p, (g.width - p.width) / 2, (g.height - p.height) / 2)
    out.append(("the kit's icon.coin", f"{kills['box'][3]:g} px high (PICK: the count icons' box)", g))
    # the kept arrow: the piece as the game lays it (pieces/make.py), no longer the take turned here
    mark = node('hud/hud_guide_arrows_off_computer.json', name='boss edge marker, top')
    back = node('hud/hud_guide_arrows_off_computer.json', name='boss marker backing')
    arrow = node('hud/hud_guide_arrows_off_computer.json', icon='icon.guide_arrow')
    skull = node('hud/hud_guide_arrows_off_computer.json', name='boss mark')
    w, h = round(mark['box'][2]), round(mark['box'][3])
    g = Image.new('RGBA', (w + 40, h + 40), FIELD)
    box = Image.new('RGBA', g.size, (0, 0, 0, 0))
    ImageDraw.Draw(box).rounded_rectangle([20, 20, 20 + w - 1, 20 + h - 1], radius=back['radius'], fill=rgba(back['fill']), outline=rgba(back['stroke']), width=back['stroke_w'])
    g.alpha_composite(box)
    p = whole(orig('icon.guide_arrow'), arrow['icon_h'])
    on(g, p, 20 + arrow['box'][0] + (arrow['box'][2] - p.width) / 2, 20 + arrow['box'][1] + (arrow['box'][3] - p.height) / 2)
    p = icon('original/redraw/icon.skull.large.png', skull['box'][3])
    on(g, p, 20 + skull['box'][0] + (skull['box'][2] - p.width) / 2, 20 + skull['box'][1])
    out.append(('KEPT icon.guide_arrow (take 1)', f"the piece, {arrow['icon_h']:g} px in the boss marker over the kit's skull", g))
    # the skull the kit holds: no take
    g = Image.new('RGBA', (round(2 * kills['box'][2]), round(2 * kills['box'][3])), (30, 26, 22, 255))
    p = icon('original/redraw/icon.skull.large.png', kills['box'][3]); on(g, p, (g.width - p.width) / 2, (g.height - p.height) / 2)
    out.append(("the kit's icon.skull.large", f"{kills['box'][3]:g} px high: the kills icon (NO TAKE made)", g))
    # the close icon: the kit's banish, whose line the X is held to, and the takes
    low = []
    high = close['icon_h']
    def button(pic):
        g = plate(orig('button.small.gold'), 3 * close['box'][3], close['box'][3])
        on(g, pic, (g.width - pic.width) / 2, (g.height - pic.height) / 2)
        return g
    line = stroke(orig('icon.banish'))
    low.append(("the kit's icon.banish", f"{high:g} px high; its line {line * high:.1f} px", button(icon(orig('icon.banish'), high))))
    for n in (1, 2, 3, 4):
        path = f'original/takes/icon_close_t{n}.png'
        low.append((f'TAKE {n} icon.close', f"{high:g} px high; its line {stroke(path) * high:.1f} px", button(icon(path, high))))
    # a take whose line is heavier than the banish's, laid smaller so that the two lines are equal
    for n in (2,):
        path = f'original/takes/icon_close_t{n}.png'
        less = high * line / stroke(path)
        low.append((f'TAKE {n} icon.close, laid smaller', f"{less:.1f} px high; its line {stroke(path) * less:.1f} px, the banish's", button(icon(path, less))))
    return out, low


def main():
    bands = cells()
    gap, pad = 28, 32
    d0 = ImageDraw.Draw(Image.new('RGBA', (8, 8)))
    wide = lambda c: max(c[2].width * TIMES, round(d0.textlength(c[0], font=font)), round(d0.textlength(c[1], font=small)))
    r1 = max(c[2].height for cs in bands for c in cs); r2 = r1 * TIMES
    band = 30 + r1 + 30 + r2 + 70
    W = max(sum(wide(c) for c in cs) + gap * (len(cs) - 1) for cs in bands) + 2 * pad
    H = pad + 44 + band * len(bands) + pad
    sheet = Image.new('RGBA', (W, H), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((pad, pad), "Dusk Knight: the icons the kit lacked. In each band the upper row is at the game's size on the wide window, the lower row the same pixels four times.", font=title, fill=INK)
    for k, cs in enumerate(bands):
        x = pad
        y1 = pad + 44 + band * k + 30
        for c in cs:
            name, words, g = c
            cw = wide(c)
            on(sheet, g, x + (cw - g.width) / 2, y1 + (r1 - g.height) / 2)
            big = g.resize((g.width * TIMES, g.height * TIMES), Image.NEAREST)
            on(sheet, big, x + (cw - big.width) / 2, y1 + r1 + 30 + (r2 - big.height) / 2)
            d.text((x, y1 + r1 + 30 + r2 + 10), name, font=font, fill=INK)
            d.text((x, y1 + r1 + 30 + r2 + 36), words, font=small, fill=FAINT)
            x += cw + gap
    out = os.path.join(SRC, 'proof', f"Dusk Knight - kit icons, the kept arrow and four takes of the close icon beside the kit's icons at the game's size - {W}x{H}.png")
    for old in os.listdir(os.path.join(SRC, 'proof')):
        if old.startswith('Dusk Knight - kit icons, the kept arrow'): os.remove(os.path.join(SRC, 'proof', old))
    sheet.convert('RGB').save(out, optimize=True)
    print(out)

main()
