#!/usr/bin/env python3
"""A proof of parts on the real page: stills of the page at 100%, one under another, and beside each the
parts named, cut out of that still and shown larger (each pixel a square, nothing smoothed).

    python3 assets-src/ui-kit/proof_cuts.py "<what the sheet shows>" <times> \\
        <still> <layout> "<caption>" <part>[/<state>]=<word> ... [-- <still> <layout> "<caption>" ...]

`--out <folder>` before the rest: the sheet is written into that folder, not under proof/.
A cut is the part's own box, to the pixel: no ground of the page is kept round it (tests/world/kit/ui_kit.proof.test.ts).

`<times>` with a `c` behind it (`1c`): the cuts alone, the stills left out, each band's caption naming its still.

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
GAP, HEAD = 24, 54  # the sheet's own: margins, the caption's band
# No ground is kept round a cut: a cut is the part's own box and nothing else. Until KIT 6 rev 4 a cut kept 6 px
# of the page round it, and what stood beside a part read as a mark of the part (the lead's finding of Dec 3,
# 2026, 11:02 AM MT: "a small yellow tick outside its lower right corner" of button.danger on the upright
# phone, which was the gold inner line of the panel the button stands in).
MARGIN = 0

# `<times>` ending in `c` (as `1c`): the cuts alone, the still left out (a sheet of many screens stays small);
# the band's caption then names the still's file, so that the whole page can be opened beside it.
# `--out <folder>` before everything else: the sheet is written there, not under proof/ (the kit's test of the cutter).
OUT = os.path.join(HERE, 'proof')
if len(sys.argv) > 2 and sys.argv[1] == '--out': OUT = sys.argv[2]; del sys.argv[1:3]
what, alone = sys.argv[1], sys.argv[2].endswith('c')
times = int(sys.argv[2].rstrip('c'))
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
    # The still's px to one unit of the layout: a phone's and the iPad's layout is in points and its still in
    # px. The layout's own width and height are the furthest edges of its top elements; the still's width over
    # the one must be its height over the other, or the still is not of this layout.
    lw = max(e['box'][0] + e['box'][2] for e in layout['elements'] if 'box' in e)
    lh = max(e['box'][1] + e['box'][3] for e in layout['elements'] if 'box' in e)
    k = still.width / lw
    assert abs(still.height / lh - k) < 0.02 * k, f'{still_path} is {still.size}, the layout {lw} x {lh}: not one scale'
    cuts = []
    for key, word in wanted:
        x, y, w, h = (v * k for v in first[key])
        cut = still.crop((round(x) - MARGIN, round(y) - MARGIN, round(x + w) + MARGIN, round(y + h) + MARGIN))
        cuts.append((cut.resize((cut.width * times, cut.height * times), Image.NEAREST), f'{word}, {times} times'))
    if alone: bands.append((Image.new('RGB', (0, 0)), f'{layout["screen"]}: {caption} ({os.path.basename(still_path)})', cuts))
    else: bands.append((still, f'{layout["screen"]}: {caption}', cuts))

def wide(c): return max(c[0].width, int(font.getlength(c[1])))
def band_w(s, caption, cuts): return (GAP if alone else GAP + s.width + GAP) + sum(wide(c) + GAP for c in cuts)
def band_h(s, cuts): return (HEAD if alone else 0) + max(s.height, max(c.height for c, _ in cuts))
width = max(max(band_w(s, cap, cuts), (2 * GAP + int(font.getlength(cap))) if alone else 0) for s, cap, cuts in bands)
height = sum(HEAD + band_h(s, cuts) + GAP for s, _, cuts in bands)
sheet = Image.new('RGB', (width, height), PAPER)
draw = ImageDraw.Draw(sheet)
y = 0
for still, caption, cuts in bands:
    draw.text((GAP, y + 12), caption, font=font, fill=INK)
    if not alone: sheet.paste(still, (GAP, y + HEAD))
    x = GAP if alone else GAP + still.width + GAP
    top = y + HEAD if alone else y  # the cuts alone: each cut's word on a line of its own, under the band's caption
    for c in cuts:
        draw.text((x, top + 12), c[1], font=font, fill=INK)
        sheet.paste(c[0], (x, top + HEAD))
        x += wide(c) + GAP
    y += HEAD + band_h(still, cuts) + GAP
out = os.path.join(OUT, f'Dusk Knight - {what} - {width}x{height}.png')
sheet.save(out)
print(out)
