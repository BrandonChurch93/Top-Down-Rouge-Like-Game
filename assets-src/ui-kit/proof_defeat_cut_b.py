#!/usr/bin/env python3
"""KIT 15, the Defeat art as cut B of the picked picture: the two pieces at 100 percent, and the game's own
Defeat screen with them in the four judged windows.

    python3 assets-src/ui-kit/proof_defeat_cut_b.py <the stills' folder> "<the tree's words>"

The stills are `node tests/world/kit/stills.mjs defeat/defeat_standard` of a tree whose Defeat layouts name the
part on the art's element (`art.defeat.knight.sword`; upright phone `art.defeat.knight`), the box as it is.
The sheet's words say which tree that was. (The words over the art in such a still are the element's own name:
the composer writes a placeholder's name over its box.) Top: each piece as it ships, no pixel scaled, with its name, its
size and its box on the picked picture (read from pieces/make.py's own table). Below: the four stills, each
brought down to SHARE of its size (Lanczos). Nothing was generated or repainted; only letters are added.
Writes assets-src/ui-kit/proof/Dusk Knight - kit Defeat art, cut B of the picked picture, the two pieces at 100
percent and the Defeat screen in the four windows - WxH.png (.webp where the PNG is over HEAVY bytes). Needs
Pillow. Reads no clock and no random number.
"""
import importlib.util, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
WINDOWS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneSideways': 'the sideways phone', 'phoneUpright': 'the upright phone'}
PIECES = ('art.defeat.knight.sword', 'art.defeat.knight')
# the sheet's own (no number of the game)
SHARE, PAD, GAP, LEAD = 0.5, 32, 28, 30
HEAVY, WEBP = 2_000_000, 90
PAPER, INK, FAINT = (24, 24, 28), (236, 232, 220), (160, 160, 150)
FACE = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
FONT, SMALL, TITLE = (ImageFont.truetype(FACE, s) for s in (24, 20, 32))


def main():
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    stills, tree = sys.argv[1], sys.argv[2]
    spec = importlib.util.spec_from_file_location('make', os.path.join(HERE, 'pieces', 'make.py'))
    make = importlib.util.module_from_spec(spec); spec.loader.exec_module(make)
    pieces = [(n, Image.open(os.path.join(HERE, 'pieces', f'{n}.png')).convert('RGB'), make.PIECES[f'{n}.png']['cut']) for n in PIECES]
    shots = []
    for window, said in WINDOWS.items():
        im = Image.open(os.path.join(stills, f'defeat_standard_{window}.png')).convert('RGB')
        shots.append((said, im.size, im.resize((round(im.width * SHARE), round(im.height * SHARE)), Image.LANCZOS)))
    head = [
        'THE KIT, KIT 15: THE DEFEAT ART AS CUT B OF THE PICKED PICTURE. A WORKING PICTURE, NOT APPROVED.',
        'Two boxes of the picture Brandon picked for Defeat (Round 4, UI11-4), pixel for pixel. No take, nothing generated, nothing repainted. The clean plate is another thing and stays held.',
        tree,
    ]
    lay_w = shots[0][2].width + GAP + shots[1][2].width
    row2_w = shots[2][2].width + GAP + shots[3][2].width
    width = max(lay_w, row2_w, sum(p.width for _, p, _ in pieces) + GAP, max(int(SMALL.getlength(h)) for h in head[1:])) + 2 * PAD
    y_pieces = PAD + 44 + 2 * LEAD + GAP
    y_row1 = y_pieces + LEAD + max(p.height for _, p, _ in pieces) + LEAD + 2 * GAP + LEAD
    y_row2 = y_row1 + max(shots[0][2].height, shots[1][2].height) + GAP + LEAD
    height = y_row2 + max(shots[2][2].height, shots[3][2].height) + PAD
    sheet = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), head[0], font=TITLE, fill=INK)
    for i, h in enumerate(head[1:]):
        d.text((PAD, PAD + 44 + i * LEAD), h, font=SMALL, fill=FAINT)
    x = PAD
    for name, p, cut in pieces:
        d.text((x, y_pieces), f'{name}  {p.width}x{p.height}, at 100 percent', font=SMALL, fill=INK)
        sheet.paste(p, (x, y_pieces + LEAD))
        d.text((x, y_pieces + LEAD + p.height + 4), f'the picked picture\'s x {cut[0]} to {cut[2]}, y {cut[1]} to {cut[3]}', font=SMALL, fill=FAINT)
        x += max(p.width, int(SMALL.getlength(f'{name}  {p.width}x{p.height}, at 100 percent'))) + 2 * GAP
    for row, y in ((shots[:2], y_row1), (shots[2:], y_row2)):
        x = PAD
        for said, size, im in row:
            d.text((x, y - LEAD), f'{said}, {size[0]}x{size[1]}, shown at {SHARE:g} of its size', font=SMALL, fill=INK)
            sheet.paste(im, (x, y))
            x += im.width + GAP
    out = os.path.join(HERE, 'proof', f'Dusk Knight - kit Defeat art, cut B of the picked picture, the two pieces at 100 percent and the Defeat screen in the four windows - {sheet.width}x{sheet.height}.png')
    sheet.save(out, optimize=True)
    if os.path.getsize(out) > HEAVY:
        os.remove(out)
        out = out[:-4] + '.webp'
        sheet.save(out, 'WEBP', quality=WEBP, method=6)
    print(out, os.path.getsize(out))


main()
