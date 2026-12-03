#!/usr/bin/env python3
"""The proof of the chosen and the locked tile: a still of the real page at 100%, and beside it the three
tiles of that still, cut out of it and shown three times as large (each pixel a square, nothing smoothed).

    python3 assets-src/ui-kit/proof_wells.py <still> <layout>

The still is drawn by tests/world/kit/stills.mjs (through the door, by the game's own painter) of the layout
named. Where each tile stands is read from the layout (the box of the first element of each part, laid in
its parents' boxes); none is typed. The captions are the only letters added. Writes
assets-src/ui-kit/proof/Dusk Knight - <what> - WxH.png. Reads no clock and no random number. Needs Pillow.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
kit = json.load(open(os.path.join(HERE, 'kit.json')))
font = ImageFont.truetype(os.path.join(HERE, kit['fonts']['display']['file']), 26)
PAPER, INK = (24, 25, 28), (236, 232, 220)
GAP, HEAD, TIMES, MARGIN = 24, 54, 3, 10  # the sheet's own: margins, the enlargement, the ground kept round a tile (px of the still)
TILES = [('well.art.chosen', 'chosen'), ('well.art', 'plain'), ('well.art.locked', 'locked')]

still = Image.open(sys.argv[1]).convert('RGB')
layout = json.load(open(sys.argv[2]))
first = {}
def walk(e, ox, oy):
    b = e.get('box', [0, 0, 0, 0])
    x, y = ox + b[0], oy + b[1]
    if e.get('part') in dict(TILES) and e['part'] not in first: first[e['part']] = (x, y, b[2], b[3], e.get('name', ''))
    for c in e.get('children', []): walk(c, x, y)
for e in layout['elements']: walk(e, 0, 0)

cuts = []
for part, word in TILES:
    x, y, w, h, name = first[part]
    box = (round(x) - MARGIN, round(y) - MARGIN, round(x + w) + MARGIN, round(y + h) + MARGIN)
    cut = still.crop(box)
    cuts.append((cut.resize((cut.width * TIMES, cut.height * TIMES), Image.NEAREST), f'{word}: {part}, {TIMES} times'))
width = GAP + still.width + GAP + sum(c.width + GAP for c, _ in cuts)
height = HEAD + max(still.height, max(c.height for c, _ in cuts)) + GAP
sheet = Image.new('RGB', (width, height), PAPER)
draw = ImageDraw.Draw(sheet)
draw.text((GAP, 12), f'{layout["screen"]}, the wide window at 100%, through the door: the first tile is chosen, the dark ones locked', font=font, fill=INK)
sheet.paste(still, (GAP, HEAD))
x = GAP + still.width + GAP
for cut, caption in cuts:
    draw.text((x, 12), caption, font=font, fill=INK)
    sheet.paste(cut, (x, HEAD))
    x += cut.width + GAP
what = 'kit tiles, a chosen, a plain and a locked tile on the Codex armoury at the game\'s size'
out = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {width}x{height}.png')
sheet.save(out)
print(out)
