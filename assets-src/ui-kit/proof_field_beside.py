#!/usr/bin/env python3
"""A WORKING SHEET, NOT APPROVED (O238; the lead's order of Dec 3, 2026, 2:51 PM MT): the field's numbers and
an enemy's health mark at the game's size, laid over the approved HUD picture of the wide window, beside that
picture as it is.

    python3 assets-src/ui-kit/proof_field_beside.py "<path of the approved HUD picture of the wide window>"

Left: the approved picture, brought to the wide window's size (config/showcase.json; Lanczos; it is said on the
sheet by how much). Right: the same, with four numbers and three health marks over it, each made by
proof_field.py's own sums at the wide window's size (the data's: see that file's head; none typed here). Under
them, the right picture's marks each pixel four times. WHERE a mark stands is this sheet's own, set by eye over
a body of the approved picture as a share of the picture (PLACES): the game's place of a mark over a body is
the scene's, not shown here. Nothing was generated. Needs Pillow. Reads no clock and no random number.
"""
import os, sys
from PIL import Image, ImageDraw
import proof_field as pf

PLACES = {  # the sheet's own: the middle of each mark, as a share of the picture's width and height
    'plain 128': (0.255, 0.385), 'plain 7': (0.150, 0.515), 'big 2047': (0.445, 0.745), 'big 365': (0.585, 0.725),
    'health an elite 62%': (0.175, 0.315), 'health a giant 100%': (0.553, 0.283), 'health a giant 35%': (0.655, 0.585),
}
TIMES, PAD, HEAD = 4, 32, 44


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    approved = Image.open(sys.argv[1]).convert('RGBA')
    w = pf.show['windows']['wide']
    size = (w['width'], w['height'])
    left = approved.resize(size, Image.LANCZOS)
    right = left.copy()
    fam = pf.FAMILY['wide']
    ppp, ppl = pf.px_per_pt('wide'), pf.px_per_l(w)
    sizes = {f: pf.views['fieldNumberSizes']['faces'][f]['sizes'][fam] * ppp for f in ('plain', 'big')}
    light = pf.styles['treatments'][pf.styles['styles']['small']['treatment']]['color']
    gold = pf.styles['treatments'][pf.styles['styles']['number_gold']['treatment']]['color']
    marks = {'plain 128': pf.number(128, sizes['plain'], light), 'plain 7': pf.number(7, sizes['plain'], light),
             'big 2047': pf.number(2047, sizes['big'], gold), 'big 365': pf.number(365, sizes['big'], gold)}
    for who, setting, share in pf.BODIES:
        marks[f'health {who} {round(share * 100)}%'] = pf.health(pf.settings[setting]['value'] * ppl, share)
    if set(marks) != set(PLACES):
        raise SystemExit(f'the marks {sorted(marks)} and the places {sorted(PLACES)} are not the same names')
    cuts = []
    for name, pic in marks.items():
        cx, cy = PLACES[name]
        x, y = round(cx * size[0] - pic.width / 2), round(cy * size[1] - pic.height / 2)
        right.alpha_composite(pic, (x, y))
        room = max(pic.height, 24)
        box = (max(0, x - room), max(0, y - room), min(size[0], x + pic.width + room), min(size[1], y + pic.height + room))
        cuts.append((name, box))
    bigs = []
    for name, box in cuts:
        c = right.crop(box)
        bigs.append((name, c.resize((c.width * TIMES, c.height * TIMES), Image.NEAREST)))
    row_w = sum(b.width for _, b in bigs) + PAD * (len(bigs) - 1)
    W = max(2 * size[0] + PAD, row_w) + 2 * PAD
    H = PAD + HEAD * 2 + size[1] + PAD + HEAD + max(b.height for _, b in bigs) + HEAD + PAD
    sheet = Image.new('RGBA', (W, H), pf.PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), "Dusk Knight: WORKING SHEET, NOT APPROVED. The field's numbers and an enemy's health mark at the game's size (the wide window), over the approved HUD picture. Nothing here was generated.", font=pf.title, fill=pf.INK)
    y = PAD + HEAD
    k = size[0] / approved.width
    d.text((PAD, y), f'APPROVED: {os.path.basename(sys.argv[1])}, brought to {size[0]} x {size[1]} ({k:.3f} times, Lanczos). It shows no number over the field and no health mark over an enemy.', font=pf.font, fill=pf.FAINT)
    d.text((PAD + size[0] + PAD, y), f"NOT APPROVED: the same, with the kit's marks at the wide window's size: the numbers' em {sizes['plain']:g} px plain, {sizes['big']:g} px for a big hit; 1 L is {ppl:.2f} px. Where each stands is this sheet's, set by eye.", font=pf.font, fill=pf.FAINT)
    y += HEAD
    sheet.alpha_composite(left, (PAD, y))
    sheet.alpha_composite(right, (PAD + size[0] + PAD, y))
    y += size[1] + PAD
    d.text((PAD, y), f"The right picture's marks, each pixel {TIMES} times over. A health mark's width is its kind's by the data (an elite, a giant), not the body's under it:", font=pf.font, fill=pf.FAINT)
    y += HEAD
    x = PAD
    tall = max(b.height for _, b in bigs)
    for name, b in bigs:
        sheet.alpha_composite(b, (x, y))
        d.text((x, y + tall + 8), name, font=pf.font, fill=pf.FAINT)
        x += b.width + PAD
    name = f"Dusk Knight - kit field WORKING SHEET NOT APPROVED, the numbers and the enemy's health mark at the game's size beside the approved HUD - {W}x{H}.png"
    sheet.convert('RGB').save(os.path.join(pf.SRC, 'proof', name), optimize=True)
    print(os.path.join(pf.SRC, 'proof', name))


if __name__ == '__main__':
    main()
