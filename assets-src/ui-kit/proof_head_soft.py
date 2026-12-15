#!/usr/bin/env python3
"""THE SOFT DARK PLATE OF THE HEADING OF LEVEL UP ON THE PHONE HELD SIDEWAYS, WITHOUT AND WITH (KIT 194; the keeper's O3522).

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_head_soft.py <a laid file of the hand> "<where that file is from, in words>" "<the head, short, for the file's name>" [--out DIR]

A SHEET OF THIS SCRIPT, NOT A STILL OF THE GAME. What is the game's own on it: the picture as
assets-src/ui-kit/head_soft/make.py cuts it; the boxes of the heading's plate and of its word, read by their names
(`head plate`, `head word`) from the laid file given; the boxes of the HUD's pieces, read by their names from
src/ui/layouts/hud/hud_wave_sideways_phone.json; the black over live play (src/data/ui/styles.json, `dim_layer_play`);
the kit's own face. What is NOT: the ground (bars of this script, so that the plate is seen over light and over dark),
the HUD's pieces (flat boxes at their places), and the letters (set by this script in one flat gold, not by the game's
painter). The plate is drawn as the page draws a plate (src/ui/kit-register.ts l.21: "the picture's height fills the
box's height, the two caps keep their shape"). Every px of a strip is the window's own, 3 px a pt.
IT PROVES BEFORE IT WRITES: the plate's box lies inside the window and clear of the health bar and of the gold plate
by at least CLEAR_PT on each side, and it says by how much. Reads no clock and no random number.
"""
import json
import math
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CUT = HERE / 'head_soft' / 'cut.json'
HUD = ROOT / 'src/ui/layouts/hud/hud_wave_sideways_phone.json'
STYLES = ROOT / 'src/data/ui/styles.json'
NAME = 'plate.heading.soft'
# The window of the phone held sideways and its points (config/showcase.json; the laid file's own shape).
WINDOW = (2556, 1179)
POINTS = (852, 393)
# How much of the window's top a strip shows, in pt.
STRIP_PT = 100
# The lead's sm108 F4 (c): "at least 2 pt clear of the health bar and of the gold plate".
CLEAR_PT = 2
PAD = 36
GROUND, INK, SOFT, RULE = (22, 20, 18), (236, 230, 218), (166, 160, 150), (70, 64, 58)
# The HUD's pieces shown as flat boxes at their own places (read by name), and the one tone they are given here.
HUD_PIECES = ['experience bar', 'level plate', 'health bar', 'gold plate', 'kills plate', 'Pause']
HUD_TONE = (150, 132, 96)
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def font(size, weight=None):
    f = ImageFont.truetype(str(HERE / 'fonts/Vollkorn-wght.ttf'), size)
    if weight is not None:
        f.set_variation_by_axes([weight])
    return f


def wrapped(words, f, width):
    """The words in as many lines as the width asks, broken at spaces."""
    out, line = [], ''
    for word in words.split(' '):
        trial = f'{line} {word}'.strip()
        if line and f.getlength(trial) > width:
            out.append(line)
            line = word
        else:
            line = trial
    return out + [line]


def named(node, name):
    if isinstance(node, dict):
        if node.get('name') == name and 'box' in node:
            return node
        for v in node.values():
            hit = named(v, name)
            if hit:
                return hit
    elif isinstance(node, list):
        for v in node:
            hit = named(v, name)
            if hit:
                return hit
    return None


def px(pt):
    return pt * WINDOW[0] / POINTS[0]


def laid(plate, box):
    """The plate drawn into a box of px as the page draws a plate: the height fills the box, the caps keep their shape."""
    im, caps = plate
    w, h = int(round(box[2])), int(round(box[3]))
    scale = h / im.height
    if (caps[0] + caps[1]) * scale > w:
        scale = w / (caps[0] + caps[1])
    left, right = int(round(caps[0] * scale)), int(round(caps[1] * scale))
    out = Image.new('RGBA', (w, h))
    out.paste(im.crop((0, 0, caps[0], im.height)).resize((left, h), Image.LANCZOS), (0, 0))
    out.paste(im.crop((im.width - caps[1], 0, im.width, im.height)).resize((right, h), Image.LANCZOS), (w - right, 0))
    if w - left - right > 0:
        out.paste(im.crop((caps[0], 0, im.width - caps[1], im.height)).resize((w - left - right, h), Image.LANCZOS), (left, 0))
    return out


def ground(w, h):
    """Bars of this script, light to dark and back, under the black over live play."""
    im = Image.new('RGB', (w, h))
    d = ImageDraw.Draw(im)
    bars = [(214, 198, 150), (96, 138, 92), (58, 84, 60), (176, 92, 70), (232, 224, 204), (70, 96, 140), (40, 46, 40), (198, 170, 96)]
    step = 72
    for i, x in enumerate(range(0, w, step)):
        d.rectangle((x, 0, x + step - 1, h), fill=bars[i % len(bars)])
    return im


def strip(hud, black, plate, plate_box, word_box, gold, size_pt, with_plate):
    w, h = WINDOW[0], int(round(px(STRIP_PT)))
    im = ground(w, h).convert('RGBA')
    d = ImageDraw.Draw(im)
    for name in HUD_PIECES:
        b = named(hud, name)['box']
        d.rectangle((px(b[0]), px(b[1]), px(b[0] + b[2]) - 1, px(b[1] + b[3]) - 1), fill=HUD_TONE)
    im.alpha_composite(Image.new('RGBA', (w, h), (0, 0, 0, round(255 * black))))
    if with_plate:
        box = [px(v) for v in plate_box]
        im.alpha_composite(laid(plate, box), (int(round(box[0])), int(round(box[1]))))
    d = ImageDraw.Draw(im)
    f = font(int(round(px(size_pt))), 700)
    d.text((px(word_box[0] + word_box[2] / 2), px(word_box[1] + word_box[3] / 2)), 'LEVEL UP', font=f, fill=gold, anchor='mm')
    return im.convert('RGB')


def main(argv):
    out_dir = HERE / 'proof'
    if '--out' in argv:
        at = argv.index('--out')
        out_dir = Path(argv[at + 1])
        argv = argv[:at] + argv[at + 2:]
    file, where, short = argv
    hand = json.load(open(file, encoding='utf8'))
    hud = json.load(open(HUD, encoding='utf8'))
    styles = json.load(open(STYLES, encoding='utf8'))
    record = json.load(open(CUT, encoding='utf8'))
    cut = record['cuts'][NAME]
    plate = (Image.open(HERE / 'head_soft' / cut['file']).convert('RGBA'), cut['caps'])
    black = float(re.fullmatch(r'rgba\(0,0,0,(\.\d+)\)', styles['dim_layer_play']['color']).group(1))
    stops = re.findall(r'#[0-9a-f]{6}', styles['treatments'][styles['styles']['title']['treatment']]['fill'])
    # The flat gold the letters are set in on this sheet: the second stop of the treatment's fill, read.
    gold = tuple(int(stops[1][i:i + 2], 16) for i in (1, 3, 5))
    head, word = named(hand, 'head plate'), named(hand, 'head word')
    pb, wb = head['box'], word['box']
    health, coin = named(hud, 'health bar')['box'], named(hud, 'gold plate')['box']
    # IT PROVES BEFORE IT WRITES
    left, right = pb[0] - (health[0] + health[2]), coin[0] - (pb[0] + pb[2])
    if pb[0] < 0 or pb[1] < 0 or pb[0] + pb[2] > POINTS[0] or left < CLEAR_PT or right < CLEAR_PT:
        raise SystemExit(f'the plate\'s box {pb} is not inside the window and {CLEAR_PT} pt clear of the health bar ({left:.1f}) and of the gold plate ({right:.1f})')
    middle = abs((pb[0] + pb[2] / 2) - POINTS[0] / 2)

    strips = [strip(hud, black, plate, pb, wb, gold, word['size'], False), strip(hud, black, plate, pb, wb, gold, word['size'], True)]
    alone = plate[0]
    small, body, large = font(22), font(26), font(40)
    lines = [
        (large, INK, 'WORKING PICTURE, NOT APPROVED: the soft dark plate of the heading of Level up (KIT 194; the keeper\'s row O3522)'),
        (body, INK, 'A sheet of a script, not a still of the game. The plate is made by code alone, of no take; it is bound in no row and cut into no pack. Brandon has not seen it.'),
        (body, SOFT, f'The picture: {cut["file"]}, {cut["size"][0]} x {cut["size"][1]} px, a plate of three slices (caps {cut["caps"][0]} and {cut["caps"][1]}), one ink {cut["ink"]}, {round(cut["strength"] * 100)} percent in its middle, nothing on its four sides, no bleed.'),
        (body, SOFT, f'The boxes, in pt of the phone held sideways ({POINTS[0]} x {POINTS[1]}): head plate {pb}, head word {wb}, letters {word["size"]}: {where}.'),
        (body, SOFT, f'The plate\'s box stands {left:.1f} pt clear of the health bar and {right:.1f} pt clear of the gold plate; its middle is {middle:.1f} pt off the window\'s. (The lead\'s sm108 F4 (c): at least {CLEAR_PT} pt.)'),
        (body, SOFT, 'NOT THE GAME\'S: the ground (bars, so that the plate is seen over light and over dark, under the game\'s own black over live play), the HUD\'s pieces (flat boxes at their own places), the letters (one flat gold, set here).'),
    ]
    W = WINDOW[0]
    lines = [(f, ink, part) for f, ink, words in lines for part in wrapped(words, f, W - 2 * PAD)]
    head_h = PAD + sum(f.size + 14 for f, _, _ in lines) + 10
    label_h = 44
    lower_h = max(alone.height, int(round(px(pb[3])))) + 2 * PAD + label_h
    H = head_h + 2 * (label_h + strips[0].height + 18) + lower_h + PAD + small.size + 20
    sheet = Image.new('RGB', (W, H), GROUND)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for f, ink, words in lines:
        d.text((PAD, y), words, font=f, fill=ink)
        y += f.size + 14
    y += 10
    for words, im in zip([f'WITHOUT THE PLATE: the top {STRIP_PT} pt of the window at its own px ({W} px across)', 'WITH THE PLATE at the box the layout names, drawn as the page draws a plate'], strips):
        d.text((PAD, y), words, font=body, fill=INK)
        y += label_h
        sheet.paste(im, (0, y))
        y += im.height + 18
    # the cut alone on a light ground and on a dark, each px whole; then the plate at a short box and at the widest the ruling allows
    d.text((PAD, y), 'THE PICTURE AS CUT, on a light ground and on a dark; then drawn at half the layout\'s width and at the widest box the ruling allows (276 pt), the run alone longer', font=body, fill=INK)
    y += label_h
    x = PAD
    for tone in ((228, 222, 206), (34, 40, 36)):
        tile = Image.new('RGBA', (alone.width + 2 * PAD, alone.height + 2 * PAD), tone + (255,))
        tile.alpha_composite(alone, (PAD, PAD))
        sheet.paste(tile.convert('RGB'), (x, y))
        x += tile.width + PAD
    for wide_pt in (pb[2] / 2, 276):
        box = [0, 0, px(wide_pt), px(pb[3])]
        tile = Image.new('RGBA', (int(round(box[2])) + 2 * PAD, alone.height + 2 * PAD), (228, 222, 206, 255))
        tile.alpha_composite(laid(plate, box), (PAD, PAD + (alone.height - int(round(box[3]))) // 2))
        sheet.paste(tile.convert('RGB'), (x, y))
        x += tile.width + PAD
    y += alone.height + 2 * PAD + 12
    d.line((PAD, y, W - PAD, y), fill=RULE)
    d.text((PAD, y + 8), STATUS, font=small, fill=SOFT)
    out_dir.mkdir(parents=True, exist_ok=True)
    name = f'Dusk Knight - the soft dark plate of the heading of Level up, the phone held sideways, without and with, not approved, {short} - {W}x{H}.png'
    sheet.save(out_dir / name, optimize=True)
    print(f'{name}: {(out_dir / name).stat().st_size} bytes; clear {left:.1f} and {right:.1f} pt; off the middle {middle:.1f} pt')


if __name__ == '__main__':
    main(sys.argv[1:])
