#!/usr/bin/env python3
"""The three looks of land 3's giants on one sheet, for the lead's eye before any sheet of keys.

Top row: each giant's regular, the cut off the approved sheet EN14 that was passed in (passed-in/).
Bottom row: the giant's look, the tool's file of take 1 (original/t1_look.png), shrunk to fit and nothing else:
no pixel repainted, no colour changed. Left to right: the Bog Drowned, the Marsh Leech, the Mire Troll.
The ground is one flat grey of the script's own, so that a clear edge shows. Reads no clock and no random number.
Run: python3 assets-src/body-la3-giant-bog-drowned/looks-proof.py
"""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
BODIES = [('bog-drowned', 1), ('marsh-leech', 2), ('mire-troll', 3)]
CELL_W, TOP_H, LOOK_H, PAD = 640, 300, 660, 10
GROUND = (58, 60, 66)


def fit(im, w, h):
    s = min(w / im.width, h / im.height)
    return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)


def main():
    sheet = Image.new('RGB', (CELL_W * len(BODIES), TOP_H + LOOK_H), GROUND)
    for k, (body, n) in enumerate(BODIES):
        folder = os.path.join(SRC, f'body-la3-giant-{body}')
        regular = fit(Image.open(os.path.join(folder, 'passed-in', f'EN14-{n}-{body}-cut.png')).convert('RGBA'), CELL_W - 2 * PAD, TOP_H - 2 * PAD)
        sheet.paste(regular, (k * CELL_W + (CELL_W - regular.width) // 2, (TOP_H - regular.height) // 2), regular)
        look = fit(Image.open(os.path.join(folder, 'original', 't1_look.png')).convert('RGBA'), CELL_W - 2 * PAD, LOOK_H - 2 * PAD)
        sheet.paste(look, (k * CELL_W + (CELL_W - look.width) // 2, TOP_H + (LOOK_H - look.height) // 2), look)
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    name = f'Dusk Knight - Work In Progress - Land 3 giants, the three looks, take 1 each, under their regulars - {sheet.width}x{sheet.height}.jpg'
    sheet.save(os.path.join(HERE, 'proof', name), quality=92)
    print(name, os.path.getsize(os.path.join(HERE, 'proof', name)), 'B')


if __name__ == '__main__':
    main()
