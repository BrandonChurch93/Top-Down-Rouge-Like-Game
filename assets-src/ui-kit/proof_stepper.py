#!/usr/bin/env python3
"""The proof of KIT 12: the stepper's three pictures as they lie in the kit, no screen and no stepper laid.

    python3 assets-src/ui-kit/proof_stepper.py

Top: `stepper.plate`, the kit's file, whole, on the sheet's ground; under it its two ends, each pixel as it
is. Under that: `icon.step_left` (the kit's file) and `icon.step_right` (pieces/icon.step_right.png, the
same picture mirrored left to right by pieces/make.py), each as it lies and each pixel four times over, and
the two laid over one another, the right one mirrored back: where a pixel is not the same it is marked red
(none is, when the piece is the mirror). The sizes are the files' own, read here; none is typed. How a
stepper is laid of them (the plate's height, the arrows' height in the end cells) is the composer's, not
shown. Nothing was generated. Needs Pillow. Reads no clock and no random number.
"""
import json, os
from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets-src/ui-kit')
kit = json.load(open(os.path.join(SRC, 'kit.json')))
rows = kit['rows']
face = os.path.join(SRC, kit['fonts']['display']['file'])
font, title = (ImageFont.truetype(face, s) for s in (20, 30))
PAPER, INK, FAINT, RED = (24, 25, 28, 255), (236, 232, 220, 255), (160, 160, 150, 255), (255, 40, 40, 255)
TIMES, PAD, LINE = 4, 32, 34


def pic(name):
    return Image.open(os.path.join(SRC, rows[name]['original'])).convert('RGBA')


def times(im):
    return im.resize((im.width * TIMES, im.height * TIMES), Image.NEAREST)


def main():
    plate, left, right = pic('stepper.plate'), pic('icon.step_left'), pic('icon.step_right')
    caps = rows['stepper.plate']['caps']
    end = max(caps) * 4
    back = right.transpose(Image.FLIP_LEFT_RIGHT)
    differ = ImageChops.difference(left, back).convert('L').point(lambda v: 255 if v else 0)
    unlike = differ.histogram()[255]
    over = left.copy()
    over.paste(RED, (0, 0), differ)
    W = plate.width + 2 * PAD
    H = PAD + LINE * 2 + plate.height + LINE * 2 + plate.height + LINE * 2 + left.height * TIMES + LINE * 2 + PAD
    sheet = Image.new('RGBA', (W, H), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    d.text((PAD, y), "Dusk Knight: kit 12, the stepper's plate and its two arrows as they lie in the kit. No screen, no stepper laid; nothing generated.", font=title, fill=INK)
    y += LINE * 2
    sheet.alpha_composite(plate, (PAD, y))
    y += plate.height + 8
    d.text((PAD, y), f"stepper.plate: {rows['stepper.plate']['source']}, {plate.width} x {plate.height}, caps {caps[0]} and {caps[1]}, run {rows['stepper.plate']['run']}, the record's word: {rows['stepper.plate']['status']}. Under it its two ends, {end} px of each, as they are:", font=font, fill=FAINT)
    y += LINE * 2 - 8
    sheet.alpha_composite(plate.crop((0, 0, end, plate.height)), (PAD, y))
    sheet.alpha_composite(plate.crop((plate.width - end, 0, plate.width, plate.height)), (PAD + end + PAD, y))
    y += plate.height + LINE
    x = PAD
    cells = [('icon.step_left, the kit\'s file', left), ('the same, each pixel 4 times', times(left)),
             ('icon.step_right, the piece', right), ('the same, each pixel 4 times', times(right)),
             (f'the right one mirrored back over the left: {unlike} px not the same (red)', times(over))]
    for words, im in cells:
        sheet.alpha_composite(im, (x, y))
        d.text((x, y + left.height * TIMES + 8), words, font=font, fill=FAINT)
        x += max(im.width, round(d.textlength(words, font=font))) + PAD
    d.text((PAD, y - LINE + 4), f"icon.step_left: {rows['icon.step_left']['source']}, {left.width} x {left.height}, the record's word: {rows['icon.step_left']['status']}. icon.step_right: {rows['icon.step_right']['original']}, made from it by pieces/make.py.", font=font, fill=FAINT)
    name = f"Dusk Knight - kit 12, the stepper's plate and its two arrows as they lie - {W}x{H}.png"
    sheet.convert('RGB').save(os.path.join(SRC, 'proof', name), optimize=True)
    print(os.path.join(SRC, 'proof', name), 'unlike', unlike)


if __name__ == '__main__':
    main()
