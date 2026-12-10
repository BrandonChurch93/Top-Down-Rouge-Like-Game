#!/usr/bin/env python3
"""The Giant Marsh Leech's look, take 1 and take 2, beside its regular: the retake the lead ordered for the rim of
the mouth that take 1 cut on the canvas's right edge (Dec 4, 2026, 10:30 AM MT).

Left: the regular, the cut off the approved sheet EN14 that was passed in. Middle: take 1, the tool's WHOLE canvas.
Right: take 2, the tool's WHOLE canvas. Each canvas is shrunk to fit and framed by a thin line so that its edge
shows; no pixel is repainted. PROVED before the sheet is written: the two takes are different files (sha256) and
different pictures (their canvases differ in size or in pixels), and the solid pixels on each canvas's edge are
counted and written on the sheet. Reads no clock and no random number.
Run: python3 assets-src/body-la3-giant-marsh-leech/look-proof.py
"""
import hashlib, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
CELL_W, CELL_H, PAD, WORDS = 720, 520, 14, 58
GROUND, LINE, INK = (58, 60, 66), (150, 152, 160), (232, 232, 236)
SOLID = 24
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a "
          "store or given a copyright line before Brandon's word in writing.")


def font(px):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, px)
    return ImageFont.load_default()


def edge(im):
    a = np.asarray(im)[..., 3]
    return int((a[0] > SOLID).sum() + (a[-1] > SOLID).sum() + (a[:, 0] > SOLID).sum() + (a[:, -1] > SOLID).sum())


def main():
    files = [os.path.join(HERE, 'passed-in', 'EN14-2-marsh-leech-cut.png'),
             os.path.join(HERE, 'original', 't1_look.png'), os.path.join(HERE, 'original', 't2_look.png')]
    ims = [Image.open(f).convert('RGBA') for f in files]
    shas = [hashlib.sha256(open(f, 'rb').read()).hexdigest() for f in files]
    if shas[1] == shas[2] or (ims[1].size == ims[2].size and ims[1].tobytes() == ims[2].tobytes()):
        sys.exit('STOPPED, no sheet written: take 1 and take 2 are one picture')
    said = ['the regular, EN14-2, cut off the approved sheet',
            f'take 1, the whole canvas {ims[1].width}x{ims[1].height}: {edge(ims[1])} solid px on its edge',
            f'take 2, the whole canvas {ims[2].width}x{ims[2].height}: {edge(ims[2])} solid px on its edge. THE WORKING LOOK']
    sheet = Image.new('RGB', (CELL_W * 3, WORDS + CELL_H + 30), GROUND)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, 8), 'Giant Marsh Leech: the look, take 1 and take 2, beside its regular. WORKING PICTURES, not approved. Not built, in no pack, NOT in the game.', font=font(17), fill=INK)
    d.text((PAD, 32), STATUS, font=font(13), fill=LINE)
    for k, im in enumerate(ims):
        s = min((CELL_W - 2 * PAD) / im.width, (CELL_H - 2 * PAD) / im.height, 1 if k == 0 else 9)
        fit = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
        x, y = k * CELL_W + (CELL_W - fit.width) // 2, WORDS + (CELL_H - fit.height) // 2
        sheet.paste(fit, (x, y), fit)
        if k:
            d.rectangle([x - 1, y - 1, x + fit.width, y + fit.height], outline=LINE)
        d.text((k * CELL_W + PAD, WORDS + CELL_H + 6), said[k], font=font(13), fill=INK)
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    name = f'Dusk Knight - Work In Progress - Giant Marsh Leech look, take 1 and take 2, beside its regular - {sheet.width}x{sheet.height}.jpg'
    sheet.save(os.path.join(HERE, 'proof', name), quality=92)
    print(name, os.path.getsize(os.path.join(HERE, 'proof', name)), 'B;', '; '.join(said[1:]))


if __name__ == '__main__':
    main()
