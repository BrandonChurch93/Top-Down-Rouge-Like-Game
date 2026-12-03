#!/usr/bin/env python3
"""A proof of parts on the real page: stills of the page at 100%, one under another, and beside each the
parts named, cut out of that still and shown larger (each pixel a square, nothing smoothed).

    python3 assets-src/ui-kit/proof_cuts.py "<what the sheet shows>" <times> \\
        <still> <layout> "<caption>" <part>[/<state>]=<word> ... [-- <still> <layout> "<caption>" ...]

Each still is drawn by tests/world/kit/stills.mjs (through the door, by the game's own painter) of the layout
named beside it. Where a part stands is read from the layout (the box of the first element of that part and
state, or of that icon, laid in its parents' boxes); none is typed. The captions are the only letters added. Writes
assets-src/ui-kit/proof/Dusk Knight - <what> - WxH.png. Reads no clock and no random number. Needs Pillow.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
kit = json.load(open(os.path.join(HERE, 'kit.json')))
font = ImageFont.truetype(os.path.join(HERE, kit['fonts']['display']['file']), 26)
PAPER, INK = (24, 25, 28), (236, 232, 220)
GAP, HEAD, MARGIN = 24, 54, 6  # the sheet's own: margins, the caption's band, the ground kept round a cut (px of the still)

what, times = sys.argv[1], int(sys.argv[2])
groups, rest = [], sys.argv[3:]
while rest:
    end = rest.index('--') if '--' in rest else len(rest)
    groups.append(rest[:end]); rest = rest[end + 1:]

bands = []
for still_path, layout_path, caption, *specs in groups:
    still = Image.open(still_path).convert('RGB')
    layout = json.load(open(layout_path))
    wanted = [(s.partition('=')[0], s.partition('=')[2]) for s in specs]
    first = {}
    def walk(e, ox, oy):
        b = e.get('box', [0, 0, 0, 0])
        x, y = ox + b[0], oy + b[1]
        key = e['part'] + ('/' + e['state'] if isinstance(e.get('state'), str) else '') if isinstance(e.get('part'), str) else None
        if key in dict(wanted) and key not in first: first[key] = (x, y, b[2], b[3])
        # An icon is named by its own name; where it stands alone its box is the element's middle, `icon_h` square.
        icon = e.get('icon') if isinstance(e.get('icon'), str) else None
        if icon in dict(wanted) and icon not in first:
            h = e.get('icon_h', b[3] / 2)
            first[icon] = (x + b[2] / 2 - h / 2, y + b[3] / 2 - h / 2, h, h) if 'text_key' not in e and 'text' not in e else (x, y, b[2], b[3])
        for c in e.get('children', []): walk(c, x, y)
    for e in layout['elements']: walk(e, 0, 0)
    cuts = []
    for key, word in wanted:
        x, y, w, h = first[key]
        cut = still.crop((round(x) - MARGIN, round(y) - MARGIN, round(x + w) + MARGIN, round(y + h) + MARGIN))
        cuts.append((cut.resize((cut.width * times, cut.height * times), Image.NEAREST), f'{word}, {times} times'))
    bands.append((still, f'{layout["screen"]}: {caption}', cuts))

def wide(c): return max(c[0].width, int(font.getlength(c[1])))
width = max(GAP + s.width + GAP + sum(wide(c) + GAP for c in cuts) for s, _, cuts in bands)
height = sum(HEAD + max(s.height, max(c.height for c, _ in cuts)) + GAP for s, _, cuts in bands)
sheet = Image.new('RGB', (width, height), PAPER)
draw = ImageDraw.Draw(sheet)
y = 0
for still, caption, cuts in bands:
    draw.text((GAP, y + 12), caption, font=font, fill=INK)
    sheet.paste(still, (GAP, y + HEAD))
    x = GAP + still.width + GAP
    for c in cuts:
        draw.text((x, y + 12), c[1], font=font, fill=INK)
        sheet.paste(c[0], (x, y + HEAD))
        x += wide(c) + GAP
    y += HEAD + max(still.height, max(c.height for c, _ in cuts)) + GAP
out = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {width}x{height}.png')
sheet.save(out)
print(out)
