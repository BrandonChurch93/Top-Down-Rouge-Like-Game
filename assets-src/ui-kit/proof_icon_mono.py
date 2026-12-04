#!/usr/bin/env python3
"""KIT 19, the app icon's monochrome layer as it was and as cured (the lead's order of Dec 4, 2026, 1:58 AM MT,
BUILD-41C 3: "A sheet to me: the layer as it is and as cured at 1024, 180, 32 and 16 px, on a pale and a dark
plate, beside the icon in colour").

    python3 assets-src/ui-kit/icon/make.py
    python3 assets-src/ui-kit/proof_icon_mono.py

AS IT WAS is the layer of the commit WAS (KIT 16's, the one the manager looked at), read from git. AS CURED is
the layer make.py writes now, read from disk. Each is shown as a launcher shows such a layer, its alpha filled
with one ink: this sheet's dark ink on its pale plate and its pale ink on its dark plate. The layer's picture
is the box of the foreground (83.3 percent of the layer, in its middle); that box is cut to 1024, 180, 32 and
16 px by Lanczos, so that each cut lies as the icon's own export of that size lies (app-icon-1024.png,
apple-touch-icon.png, favicon-32.png, favicon-16.png, shown as they are). The 32 and 16 px cuts are shown as
they are and beside that every pixel TIMES32 and TIMES16 times over (nearest). Nothing was generated for this
sheet; only letters are added.

A SHEET OF TWO STATES PROVES ITS STILLS DIFFER (the lead's rule of Dec 3, 2026, 11:34 PM MT): the script stops
unless the two layers differ pixel for pixel, unless every pair of cuts differs, and unless every cut is of
the size the sheet says; it prints what it measured. Writes assets-src/ui-kit/proof/Dusk Knight - kit app icon
monochrome layer, as it was and as cured, at 1024, 180, 32 and 16 px on a pale and a dark plate, beside the
icon in colour - WxH.webp. Needs Pillow, numpy, scipy, git. Reads no clock and no random number.
"""
import glob, io, json, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
RECORD = json.load(open(os.path.join(HERE, 'icon', 'icon.json')))
FACE = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
WAS = 'ea028cf2f795a62b86e762ea72bf1d834a590e5c'      # the kit's rev that held KIT 16's layer (handed in for t38)
LAYER_FILE = 'icon/store/adaptive-monochrome-432.png'
SIDES = (1024, 180, 32, 16)                           # the order's sizes; the icon's exports of those sizes:
COLOUR = {1024: 'app-icon-1024.png', 180: 'apple-touch-icon.png', 32: 'favicon-32.png', 16: 'favicon-16.png'}
# this sheet's own: the gap, the letters' sizes, the ground and its inks, the two plates and the ink on each,
# the times a small cut's pixel is shown, and the WebP's quality
GAP, BIG, SMALL, GROUND, INK, DIM = 36, 46, 32, (22, 22, 26), (236, 232, 222), (160, 158, 150)
PALE, DARK, ON_PALE, ON_DARK = (232, 228, 218), (16, 20, 28), (24, 26, 32), (236, 232, 222)
TIMES32, TIMES16, QUALITY = 4, 8, 92


def export(name):
    row = next(e for e in RECORD['exports'] if e['file'].endswith('/' + name))
    return Image.open(os.path.join(HERE, row['file'])).convert('RGB')


def box_of(layer):
    """The alpha of the layer's picture box (where the foreground lies)."""
    side = RECORD['adaptive']['foreground_px']
    lead = (RECORD['adaptive']['layer_px'] - side) // 2
    return layer.getchannel('A').crop((lead, lead, lead + side, lead + side))


def cut(alpha, side, plate, ink):
    """The layer's picture at `side` px on a plate, filled with one ink."""
    a = alpha.resize((side, side), Image.LANCZOS)
    still = Image.new('RGB', (side, side), plate)
    still.paste(Image.new('RGB', (side, side), ink), (0, 0), a)
    return still


def holes(ink):
    lab, n = ndimage.label(~ink)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    inner = [i for i in range(1, n + 1) if i not in edge]
    return int(np.isin(lab, inner).sum()), len(inner)


def main():
    rel = os.path.relpath(os.path.join(HERE, LAYER_FILE), subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], cwd=HERE, text=True).strip())
    was = Image.open(io.BytesIO(subprocess.check_output(['git', 'show', f'{WAS}:{rel}'], cwd=HERE))).convert('RGBA')
    now = Image.open(os.path.join(HERE, LAYER_FILE)).convert('RGBA')
    # THE PROOF: the two layers differ, and how
    a, b = np.asarray(was)[..., 3] > 0, np.asarray(now)[..., 3] > 0
    if was.size != now.size or not (a != b).any():
        raise SystemExit('the layer as it was and the layer as cured do not differ: no sheet')
    facts = {'was': (int(a.sum()),) + holes(a), 'cured': (int(b.sum()),) + holes(b)}
    print(f'mono: MEASURED the layers differ in {int((a != b).sum())} of {a.size} pixels ({was.size[0]} x {was.size[1]}); as it was: {facts["was"][0]} px of ink, {facts["was"][2]} holes ({facts["was"][1]} px); as cured: {facts["cured"][0]} px of ink, {facts["cured"][2]} hole ({facts["cured"][1]} px, the eye slit)')
    if (facts['cured'][0], facts['cured'][1]) != (RECORD['monochrome']['ink_px'], RECORD['monochrome']['slit_px']):
        raise SystemExit('the cured layer on disk is not the record\'s')
    stills = {}
    for side in SIDES:
        colour = export(COLOUR[side])
        if colour.size != (side, side):
            raise SystemExit(f'{COLOUR[side]}: not {side} px')
        stills[side] = {'colour': colour}
        for plate, ground, ink in (('pale', PALE, ON_PALE), ('dark', DARK, ON_DARK)):
            x, y = cut(box_of(was), side, ground, ink), cut(box_of(now), side, ground, ink)
            differ = int((np.asarray(x) != np.asarray(y)).any(axis=2).sum())
            if x.size != (side, side) or y.size != (side, side) or differ == 0:
                raise SystemExit(f'{side} px on the {plate} plate: the two stills do not differ or are not of that size')
            print(f'mono: MEASURED {side} px on the {plate} plate: both stills {x.size[0]} x {x.size[1]}, they differ in {differ} of {side * side} pixels')
            stills[side][f'was {plate}'], stills[side][f'cured {plate}'] = x, y
    big, small = ImageFont.truetype(FACE, BIG), ImageFont.truetype(FACE, SMALL)
    one = SIDES[0]
    line = BIG + SMALL + GAP
    head = 3 * (BIG + 10) + GAP
    width = 3 * one + 4 * GAP
    height = head + 2 * (one + line + GAP) + GAP
    sheet = Image.new('RGB', (width, height), GROUND)
    d = ImageDraw.Draw(sheet)
    d.text((GAP, GAP // 2), 'Dusk Knight: the app icon\'s monochrome layer, AS IT WAS (KIT 16) and AS CURED (KIT 19). A WORKING PICTURE, NOT APPROVED.', font=big, fill=INK)
    d.text((GAP, GAP // 2 + BIG + 10), f'LR159: "a single-colour helmet silhouette monochrome layer". As it was: {facts["was"][0]:,} px of ink of the {was.size[0]} px layer, no hole. As cured: the helm with its plume, {facts["cured"][0]:,} px of ink, the eye slit a hole of {facts["cured"][1]:,} px.', font=small, fill=DIM)
    d.text((GAP, GAP // 2 + 2 * (BIG + 10)), 'Nothing of the layer is generated: cured by code and a mask cut by hand from the original (icon/make.py). Each cut: the layer\'s picture box at that size, one ink on a plate of this sheet. In colour: the icon\'s own export of that size.', font=small, fill=DIM)

    if sheet.crop((width - GAP // 2, 0, width, head)).getextrema() != tuple((c, c) for c in GROUND):
        raise SystemExit('a line of the head runs off the sheet')

    def put(img, x, y, a, b=None):
        sheet.paste(img, (x, y))
        d.text((x, y + img.height + 6), a, font=big if b is not None else small, fill=INK)
        if b is not None:
            d.text((x, y + img.height + 6 + BIG + 6), b, font=small, fill=DIM)

    cols = [GAP + i * (one + GAP) for i in range(3)]
    rows = [head, head + one + line + GAP]
    put(stills[one]['colour'], cols[0], rows[0], f'the icon in colour, {one} px', COLOUR[one] + ', as it is')
    put(stills[one]['was pale'], cols[1], rows[0], f'AS IT WAS, {one} px, pale plate', 'the layer the manager looked at')
    put(stills[one]['was dark'], cols[2], rows[0], f'AS IT WAS, {one} px, dark plate', 'the same layer')
    put(stills[one]['cured pale'], cols[1], rows[1], f'AS CURED, {one} px, pale plate', 'the helm with its plume, the eye slit a hole')
    put(stills[one]['cured dark'], cols[2], rows[1], f'AS CURED, {one} px, dark plate', 'the same layer; the plume runs off the picture as it does in the icon')
    # the small cuts, in the lower left cell: a row a size, five across
    names = ['colour', 'was pale', 'was dark', 'cured pale', 'cured dark']
    step = (one - 4 * 16) // 5
    y = rows[1]
    for i, name in enumerate(['in colour', 'as it was', 'as it was', 'AS CURED', 'AS CURED']):
        d.text((cols[0] + i * (step + 16), y), name, font=small, fill=INK)
    y += SMALL + 14
    for side, times in ((SIDES[1], 1), (SIDES[2], TIMES32), (SIDES[3], TIMES16)):
        tall = side * times
        for i, name in enumerate(names):
            img = stills[side][name]
            x = cols[0] + i * (step + 16)
            sheet.paste(img, (x, y))
            if times > 1:
                sheet.paste(img.resize((tall, tall), Image.NEAREST), (x + side + 12, y))
        d.text((cols[0], y + tall + 6), f'{side} px, as it is' + (f', and every pixel {times} times over' if times > 1 else ''), font=small, fill=DIM)
        y += tall + SMALL + 14 + GAP
    name = f'Dusk Knight - kit app icon monochrome layer, as it was and as cured, at 1024, 180, 32 and 16 px on a pale and a dark plate, beside the icon in colour - {width}x{height}.webp'
    for old in glob.glob(os.path.join(HERE, 'proof', 'Dusk Knight - kit app icon monochrome layer, as it was and as cured*')):
        os.remove(old)
    out = os.path.join(HERE, 'proof', name)
    sheet.save(out, 'WEBP', quality=QUALITY, method=6)
    print(f'mono: {os.path.relpath(out, HERE)} ({os.path.getsize(out):,} bytes)')


main()
