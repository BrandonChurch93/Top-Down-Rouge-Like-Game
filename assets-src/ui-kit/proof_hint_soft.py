#!/usr/bin/env python3
"""THE SOFT DARK SHADE BEHIND THE HINT OF LEVEL UP ON THE PHONE HELD SIDEWAYS, WITHOUT AND WITH (KIT 196).

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_hint_soft.py "<where the laid files are from, in words>" "<the head, short, for the file's name>" <a laid file of the hand> [<another, of a larger text size> ...] [--out DIR] [--cut DIR]

A SHEET OF THIS SCRIPT, NOT A STILL OF THE GAME. What is the game's own on it: the picture as
assets-src/ui-kit/head_soft/make.py cuts it; the boxes of the hint and of its shade, read by their names (`hint`,
`hint shade`) from each laid file given, and the hint's letters' size; the hint's words (src/data/text.json, by the key
the laid file names); the colour of its letters and the dark under them (src/data/ui/styles.json, the treatment of the
style the laid file names); the black over live play (`dim_layer_play`); the kit's own face. What is NOT: the ground
(bars of this script), the numbers in the field (set by this script where the hint stands, under the black over live
play, because the plan gives a damage number read as part of the line as the reason of the shade), and the setting of
the letters (by this script, not by the game's painter). The shade is drawn as the page draws a plate
(src/ui/kit-register.ts l.21). Every px of a strip is the window's own, 3 px a pt.
IT PROVES BEFORE IT WRITES: in each laid file the shade's box lies inside the window and the hint's box inside the
shade's; and it says how much of the letters' height stands on what is whole of the shade and how much on its fall.
`--cut DIR` reads the cut from DIR (a look before the laying). Reads no clock and no random number.
"""
import json
import os
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
SRC = HERE if HERE.name == 'ui-kit' else Path(os.environ['UI_KIT_SRC'])
sys.path.insert(0, str(SRC))
from proof_head_soft import GROUND, INK, PAD, POINTS, RULE, SOFT, STATUS, WINDOW, font, ground, laid, named, px, wrapped  # noqa: E402

ROOT = SRC.parents[1]
STYLES = ROOT / 'src/data/ui/styles.json'
TEXT = ROOT / 'src/data/text.json'
NAME = 'plate.hint.soft'
# How much of the window a strip shows above and under the shade's box, in pt.
AROUND_PT = 36
# The numbers of this script in the field, each at a place given in parts of the shade's box (across, down).
NUMBERS = [('128', 0.12, 0.2), ('64', 0.47, 0.75), ('312', 0.83, 0.35)]
NUMBER_INK = (250, 244, 226)


def words_of(node, key):
    """The words of a key of src/data/text.json, wherever its table lies."""
    if isinstance(node, dict):
        if isinstance(node.get(key), str):
            return node[key]
        for v in node.values():
            hit = words_of(v, key)
            if hit:
                return hit
    return None


def strip(black, plate, shade, hint, letters, words, colour, under, with_shade):
    top = shade[1] - AROUND_PT
    w, h = WINDOW[0], int(round(px(shade[3] + 2 * AROUND_PT)))
    im = ground(w, h).convert('RGBA')
    d = ImageDraw.Draw(im)
    f = font(int(round(px(letters))), 700)
    for number, across, down in NUMBERS:
        d.text((px(shade[0] + shade[2] * across), px(shade[1] - top + shade[3] * down)), number, font=f, fill=NUMBER_INK, anchor='mm')
    im.alpha_composite(Image.new('RGBA', (w, h), (0, 0, 0, round(255 * black))))
    if with_shade:
        box = [px(shade[0]), px(shade[1] - top), px(shade[2]), px(shade[3])]
        im.alpha_composite(laid(plate, box), (int(round(box[0])), int(round(box[1]))))
    d = ImageDraw.Draw(im)
    b = hint['box']
    at = (px(b[0] + b[2] / 2), px(b[1] - top + b[3] / 2))
    d.text((at[0], at[1] + 3), words, font=f, fill=under, anchor='mm')
    d.text(at, words, font=f, fill=colour, anchor='mm')
    return im.convert('RGB')


def main(argv):
    out_dir, cut_dir = SRC / 'proof', SRC / 'head_soft'
    for word in ('--out', '--cut'):
        if word in argv:
            at = argv.index(word)
            if word == '--out':
                out_dir = Path(argv[at + 1])
            else:
                cut_dir = Path(argv[at + 1])
            argv = argv[:at] + argv[at + 2:]
    where, short, files = argv[0], argv[1], argv[2:]
    styles = json.load(open(STYLES, encoding='utf8'))
    text = json.load(open(TEXT, encoding='utf8'))
    cut = json.load(open(cut_dir / 'cut.json', encoding='utf8'))['cuts'][NAME]
    plate = (Image.open(cut_dir / cut['file']).convert('RGBA'), cut['caps'])
    black = float(re.fullmatch(r'rgba\(0,0,0,(\.\d+)\)', styles['dim_layer_play']['color']).group(1))
    hex3 = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) if len(s) == 7 else tuple(int(c * 2, 16) for c in s[1:])
    whole = (cut['size'][1] - 2 * cut['fall']['down_px']) / cut['size'][1]

    strips, said = [], []
    for n, file in enumerate(files):
        hand = json.load(open(file, encoding='utf8'))
        shade, hint = named(hand, 'hint shade'), named(hand, 'hint')
        sb, hb = shade['box'], hint['box']
        # IT PROVES BEFORE IT WRITES
        if sb[0] < 0 or sb[1] < 0 or sb[0] + sb[2] > POINTS[0] or sb[1] + sb[3] > POINTS[1]:
            raise SystemExit(f'{file}: the shade\'s box {sb} is not inside the window')
        if hb[0] < sb[0] or hb[1] < sb[1] or hb[0] + hb[2] > sb[0] + sb[2] or hb[1] + hb[3] > sb[1] + sb[3]:
            raise SystemExit(f'{file}: the hint\'s box {hb} is not inside its shade\'s {sb}')
        treatment = styles['treatments'][styles['styles'][hint['style']]['treatment']]
        colour, under = hex3(treatment['color']), hex3(treatment['shadow'].split(' ')[-1])
        words = words_of(text, hint['text_key'])
        # a text that grows with the Text size is set at its size times the laid file's own text size
        letters = hint['size'] * (hand['text_scale'] if hint.get('scales') else 1)
        on_fall = max(0.0, (letters - sb[3] * whole) / 2)
        said.append(f'{Path(file).name}: hint shade {sb}, hint {hb}, letters {letters:g}; the whole of the shade is {sb[3] * whole:.1f} pt high in that box, so {on_fall:.2f} pt of the letters\' height at the top and at the foot stand on its fall')
        if n == 0:
            strips.append((f'WITHOUT THE SHADE: {AROUND_PT} pt above and under the box of the shade, the window\'s own px ({WINDOW[0]} px across); {Path(file).name}', strip(black, plate, sb, hint, letters, words, colour, under, False)))
        strips.append((f'WITH THE SHADE at the box the layout names, drawn as the page draws a plate; letters {letters:g}; {Path(file).name}', strip(black, plate, sb, hint, letters, words, colour, under, True)))

    alone = plate[0]
    small, body, large = font(22), font(26), font(40)
    lines = [
        (large, INK, 'WORKING PICTURE, NOT APPROVED: the soft dark shade behind the hint of Level up (KIT 196)'),
        (body, INK, 'A sheet of a script, not a still of the game. The shade is made by code alone, of no take; it is bound in no row and cut into no pack. Brandon has not seen it.'),
        (body, SOFT, f'The picture: {cut["file"]}, {cut["size"][0]} x {cut["size"][1]} px, a plate of three slices (caps {cut["caps"][0]} and {cut["caps"][1]}), one ink {cut["ink"]}, {round(cut["strength"] * 100)} percent in its middle, falling to nothing on its four sides ({cut["fall"]["across_px"]} px across, {cut["fall"]["down_px"]} px down). The plan: kit/addenda/038-level-up-keeps-one-margin.md, point 5: "a soft dark shade behind it (about 65 percent black, feathered)".'),
        (body, SOFT, f'The boxes, in pt of the phone held sideways ({POINTS[0]} x {POINTS[1]}), read by name from {where}:'),
        *[(body, SOFT, line) for line in said],
        (body, SOFT, 'NOT THE GAME\'S: the ground (bars), the numbers in the field (set by this script where the hint stands, under the game\'s own black over live play), the setting of the letters (this script\'s, in the colour and over the dark the style names).'),
    ]
    W = WINDOW[0]
    lines = [(f, ink, part) for f, ink, words in lines for part in wrapped(words, f, W - 2 * PAD)]
    head_h = PAD + sum(f.size + 14 for f, _, _ in lines) + 10
    label_h = 44
    H = head_h + sum(label_h + im.height + 18 for _, im in strips) + label_h + alone.height + 2 * PAD + 12 + PAD + small.size + 20
    sheet = Image.new('RGB', (W, H), GROUND)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for f, ink, words in lines:
        d.text((PAD, y), words, font=f, fill=ink)
        y += f.size + 14
    y += 10
    for words, im in strips:
        d.text((PAD, y), words, font=body, fill=INK)
        y += label_h
        sheet.paste(im, (0, y))
        y += im.height + 18
    d.text((PAD, y), 'THE PICTURE AS CUT, each px whole, on a light ground and on a dark; then drawn three times as long, the run alone longer', font=body, fill=INK)
    y += label_h
    x = PAD
    for tone in ((228, 222, 206), (34, 40, 36)):
        tile = Image.new('RGBA', (alone.width + 2 * PAD, alone.height + 2 * PAD), tone + (255,))
        tile.alpha_composite(alone, (PAD, PAD))
        sheet.paste(tile.convert('RGB'), (x, y))
        x += tile.width + PAD
    tile = Image.new('RGBA', (3 * alone.width + 2 * PAD, alone.height + 2 * PAD), (228, 222, 206, 255))
    tile.alpha_composite(laid(plate, [0, 0, 3 * alone.width, alone.height]), (PAD, PAD))
    sheet.paste(tile.convert('RGB'), (x, y))
    y += alone.height + 2 * PAD + 12
    d.line((PAD, y, W - PAD, y), fill=RULE)
    d.text((PAD, y + 8), STATUS, font=small, fill=SOFT)
    out_dir.mkdir(parents=True, exist_ok=True)
    name = f'Dusk Knight - the soft dark shade behind the hint of Level up, the phone held sideways, without and with, not approved, {short} - {W}x{H}.png'
    sheet.save(out_dir / name, optimize=True)
    print(f'{name}: {(out_dir / name).stat().st_size} bytes')
    for line in said:
        print(line)


if __name__ == '__main__':
    main(sys.argv[1:])
