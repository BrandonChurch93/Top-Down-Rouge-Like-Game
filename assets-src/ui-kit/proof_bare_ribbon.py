#!/usr/bin/env python3
"""THE CHEST'S RIBBON WITH NO RIVETS BESIDE THE TALL RIBBON IT IS MADE OF: ONE SHEET (KIT 120; the look sample's line
chest.282; the lead's yes of Dec 9, 2026, 2:15 PM MT, (B): "a working picture by script, marked not approved, no
generated take ... the sheet rides in your piece, you and the screens helper who lays the ribbon decide between
you, and I check the finished piece").

    PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_bare_ribbon.py "<the main the tree holds, for the file's name>"

WHAT THE SHEET IS: the two PICTURES as the kit binds them, px for px, each whole and both of its ends at 300 percent
(each px drawn as a square of 3, nothing smoothed). It is NOT a still of the game: no code lays the bare ribbon yet
(pipeline/art/ui_kit.mjs `NOT_DRAWN_YET`), so no window of the game can show it, and none is shown.

WHAT IS MEASURED before the sheet is written (a sheet of two states is not written when they do not differ): the
two pictures are of one size; they differ, and every px that differs lies in the two ends shown at 300 percent; no
px's alpha differs. Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
PROOF = HERE / 'proof'
FONT = HERE / 'fonts/Vollkorn-wght.ttf'
TALL, BARE = 'section.strip.iron.tall', 'section.strip.iron.tall.bare'
ZOOM = 3
END = 300            # the columns of each end shown at ZOOM
PAD, GAP, LINE = 40, 18, 30
GROUND, INK, DIM = (24, 23, 28, 255), (236, 232, 222, 255), (170, 166, 158, 255)


def main(main_sha):
    binds = json.loads((HERE / 'binds.json').read_text())['rows']
    tall = Image.open(HERE / binds[TALL]['piece']).convert('RGBA')
    bare = Image.open(HERE / binds[BARE]['piece']).convert('RGBA')
    if tall.size != bare.size: raise SystemExit(f'the two pictures are not of one size: {tall.size}, {bare.size}; no sheet is written')
    a, b = np.asarray(tall).astype(int), np.asarray(bare).astype(int)
    differs = np.abs(a - b).max(axis=2) > 0
    count = int(differs.sum())
    if count == 0: raise SystemExit('the two pictures are the same px for px; no sheet is written')
    wide, high = tall.size
    if differs[:, END:wide - END].any(): raise SystemExit('a px differs outside the two ends the sheet shows at 300 percent; no sheet is written')
    if (a[..., 3] != b[..., 3]).any(): raise SystemExit('a px\'s alpha differs; no sheet is written')
    left, right = int(differs[:, :END].sum()), int(differs[:, wide - END:].sum())
    font = lambda size: ImageFont.truetype(str(FONT), size)
    head = [
        'THE CHEST\'S RIBBON WITH NO RIVETS (KIT 120): A WORKING PICTURE, NOT APPROVED. No code lays it yet; this sheet shows the two pictures, not a still of the game.',
        f'The look sample\'s line chest.282. Made by script (assets-src/ui-kit/bare/make.py) of the tall chest ribbon\'s own px: nothing generated, painted, blended, stretched or mirrored.',
    ]
    foot = [
        f'MEASURED by this script before the sheet was written: the two pictures are {wide} x {high} px both; {count} px differ ({left} at the left end, {right} at the right), every one inside the {END} columns of an end shown here; no px\'s alpha differs.',
        f'At each end the field {json.loads((HERE / "bare/bare.json").read_text())["rows"][BARE]["far"]} columns nearer the middle, in its own rows, lies over the stud and its shade, joined along the cut on which the two differ least. The rim, the gold line and the corners are the tall ribbon\'s own.',
        f'Each picture whole at its own size, and both of its ends at {ZOOM * 100} percent (a px a square of {ZOOM}, nothing smoothed). The tree holds main {main_sha[:8]}.',
    ]
    zoom_w, zoom_h = END * ZOOM, high * ZOOM
    sheet_w = max(wide, 2 * zoom_w + GAP) + 2 * PAD
    rows = [(f'AS IT STANDS: {TALL}, {wide} x {high} px, the kind the composer draws on the chest (KIT 71)', tall), (f'KIT 120, NOT APPROVED: {BARE}, {wide} x {high} px', bare)]
    sheet_h = PAD + len(head) * LINE + GAP + sum(LINE + high + GAP for _ in rows) + sum(LINE + zoom_h + GAP for _ in rows) + len(foot) * LINE + PAD
    sheet = Image.new('RGBA', (sheet_w, sheet_h), GROUND)
    draw = ImageDraw.Draw(sheet)
    y = PAD
    for i, line in enumerate(head):
        draw.text((PAD, y), line, font=font(22 if i == 0 else 19), fill=INK if i == 0 else DIM)
        y += LINE
    y += GAP
    for label, im in rows:
        draw.text((PAD, y), label, font=font(19), fill=INK)
        y += LINE
        sheet.alpha_composite(im, ((sheet_w - wide) // 2, y))
        y += high + GAP
    for label, im in rows:
        draw.text((PAD, y), f'{label.split(",")[0]}: its left end and its right end at {ZOOM * 100} percent', font=font(19), fill=INK)
        y += LINE
        x0 = (sheet_w - (2 * zoom_w + GAP)) // 2
        for k, box in enumerate(((0, 0, END, high), (wide - END, 0, wide, high))):
            cut = im.crop(box).resize((zoom_w, zoom_h), Image.NEAREST)
            sheet.alpha_composite(cut, (x0 + k * (zoom_w + GAP), y))
        y += zoom_h + GAP
    for line in foot:
        draw.text((PAD, y), line, font=font(19), fill=DIM)
        y += LINE
    PROOF.mkdir(exist_ok=True)
    name = f'Dusk Knight - the chest ribbon with no rivets beside the tall ribbon, each whole and both ends at 300 percent, not approved, no still of the game, main {main_sha[:8]} - {sheet_w}x{sheet_h}.png'
    sheet.convert('RGB').save(PROOF / name, optimize=True)
    print(f'{name}: {(PROOF / name).stat().st_size} B; the two pictures differ in {count} px ({left} left, {right} right), none outside the ends shown, no alpha')


if __name__ == '__main__':
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    main(sys.argv[1])
