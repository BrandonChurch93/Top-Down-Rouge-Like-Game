#!/usr/bin/env python3
"""The proof of KIT 5: stills of the real page side by side at 100%, each under one caption line.

    python3 assets-src/ui-kit/proof_words.py "<what the sheet shows>" <still>=<caption> [<still>=<caption> ...]

The stills are drawn by tests/world/kit/stills.mjs (through the door) or by tools/playproof.mjs (a ride); this
script pastes them as they are, top edges level, and writes the captions, the only letters added. Writes
assets-src/ui-kit/proof/Dusk Knight - <what the sheet shows> - WxH.png. Reads no clock and no random number.
Needs Pillow.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
kit = json.load(open(os.path.join(HERE, 'kit.json')))
font = ImageFont.truetype(os.path.join(HERE, kit['fonts']['display']['file']), 26)
PAPER, INK = (24, 25, 28), (236, 232, 220)
GAP, HEAD = 24, 54  # the sheet's own margins, px of the sheet

what = sys.argv[1]
cells = []
for arg in sys.argv[2:]:
    path, _, caption = arg.partition('=')
    cells.append((Image.open(path).convert('RGB'), caption))
width = sum(im.width for im, _ in cells) + GAP * (len(cells) + 1)
height = max(im.height for im, _ in cells) + HEAD + GAP
sheet = Image.new('RGB', (width, height), PAPER)
draw = ImageDraw.Draw(sheet)
x = GAP
for im, caption in cells:
    draw.text((x, 12), caption, font=font, fill=INK)
    sheet.paste(im, (x, HEAD))
    x += im.width + GAP
out = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {width}x{height}.png')
sheet.save(out)
print(out)
