#!/usr/bin/env python3
"""The proof sheet of the Title's default rider, the cut on clear (KIT 31): the approved picture's box as it
is, and the cut at 100 percent on a dark ground and on a light one, so that what was made clear and what
was kept can be seen. No still of the game: the kit's own cut of the approved KN1-1, NOT APPROVED as a cut.

    python3 assets-src/ui-kit/proof_title_rider.py     writes the sheet under assets-src/ui-kit/proof/

The script PROVES that the box and the cut differ (the neighbour's paint made clear) and that every pixel the
cut keeps is the approved picture's own, and says the counts on the sheet. Reads no clock and no random number.
"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, 'pieces'))
import make  # the pieces' own script: the take and the box are read from it, not typed again

NAME = 'art.title.rider.png'
SPEC = make.PIECES[NAME]
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
LAYER = 'rider layer (knight; Greatsword rider owed)'
PAD, HEAD, FOOT = 24, 76, 64
DARK, LIGHT, INK, PAPER = (18, 20, 26), (214, 208, 196), (236, 232, 222), (30, 32, 38)


def widest():
    """The family whose layout gives the layer its widest box in px of its reference window, and that width."""
    shapes = json.load(open(os.path.join(ROOT, 'src', 'data', 'ui', 'rules.json')))['shapes']
    best = ('', 0.0)
    for family, shape in shapes.items():
        layout = json.load(open(os.path.join(ROOT, 'src', 'ui', 'layouts', 'title', f'first_ride_{family}.json')))
        def walk(e):
            nonlocal best
            if e.get('name') == LAYER and e['box'][2] * shape['px_per_pt'] > best[1]: best = (family, e['box'][2] * shape['px_per_pt'])
            for c in e.get('children', []): walk(c)
        for e in layout.get('elements', []): walk(e)
    return best


def main():
    spec = SPEC
    take = Image.open(os.path.join(HERE, spec['take'])).convert('RGBA')
    box = take.crop(spec['cut'])
    cut = Image.open(os.path.join(HERE, 'pieces', NAME)).convert('RGBA')
    if cut.size != box.size: raise SystemExit('the cut is not of the box')
    # PROOF 1: the stills differ. PROOF 2: where the cut is painted it is the picture's own pixel.
    a_box, a_cut = box.getchannel('A'), cut.getchannel('A')
    cleared = sum(1 for p, q in zip(a_box.getdata(), a_cut.getdata()) if p != q)
    if cleared == 0: raise SystemExit('the cut is the box: nothing was made clear, the sheet would show one still twice')
    kept = a_cut.point(lambda v: 255 if v > 0 else 0)
    diff = ImageChops.difference(box, cut)
    changed = Image.composite(diff, Image.new('RGBA', cut.size, (0, 0, 0, 0)), kept).getbbox()
    if changed is not None: raise SystemExit('a kept pixel is not the approved picture\'s own')
    painted = sum(1 for v in a_cut.getdata() if v > 0)
    w, h = cut.size
    W, H = PAD * 4 + w * 3, HEAD + h + FOOT
    sheet = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(sheet)
    face = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
    big, small = ImageFont.truetype(face, 26), ImageFont.truetype(face, 19)
    d.text((PAD, 14), 'The Title\'s default rider: the approved KN1-1 cut alone on clear. A WORKING PICTURE, NOT APPROVED AS A CUT. No still of the game.', font=big, fill=INK)
    says = ['The approved picture\'s box as it is: the next figure reaches in', 'The cut, at 100 percent, on a dark ground', 'The same cut on a light ground']
    for i, (im, ground) in enumerate([(box, DARK), (cut, DARK), (cut, LIGHT)]):
        x = PAD + i * (w + PAD)
        tile = Image.new('RGB', (w, h), ground)
        tile.paste(im, (0, 0), im)
        sheet.paste(tile, (x, HEAD))
        d.text((x, HEAD - 28), says[i], font=small, fill=INK)
    d.text((PAD, HEAD + h + 10), f'MEASURED by this script: {w} x {h} px, the picture\'s own size; {cleared:,} pixels of the box made clear (the neighbour\'s paint); {painted:,} pixels kept, each the approved picture\'s own colour and alpha; none scaled, none repainted.', font=small, fill=INK)
    family, px = widest()
    d.text((PAD, HEAD + h + 34), f'The layer\'s box is of this shape in every family; the widest ({family.replace("_", " ")}, {px:g} px wide in its reference window) draws it {px / w:.2f} times larger than it is cut.', font=small, fill=INK)
    out = os.path.join(HERE, 'proof', f'Dusk Knight - kit Title rider, the approved KN1-1 cut alone on clear, at 100 percent on two grounds - {W}x{H}.png')
    sheet.save(out, optimize=True)
    print(out, os.path.getsize(out), 'B;', cleared, 'cleared;', painted, 'kept')


if __name__ == '__main__':
    main()
