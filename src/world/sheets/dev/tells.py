# One sheet of the bodies of a level, each in its tell beside one of its kind walking, at 100 and at 400 percent:
# a row a body, cut from the stills of tell.mjs about each body's own place (the facts beside each still say
# where), with what the scene said of each and the frame its painter laid. A proof sheet: JPEG of quality 92.
#   python3 src/world/sheets/dev/tells.py <out dir> "<head line>" "<the tree, for the file's name>" <facts.json> [<facts.json> ...]
# The stills are found from where it is run (the root of the tree), as the facts name them.
import json
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

out, head, tree = sys.argv[1:4]
TIMES = 4
# the cut: a square about the body, this many of its radii a side, and no wider than SIDE px (a framing of
# this sheet, no number of the game)
RADII, SIDE = 9, 216
GAP, PAD, LINE, HEAD = 8, 12, 24, 44
font = ImageFont.load_default(size=18)
big = ImageFont.load_default(size=22)


def own(b):
    return next((f for f in b['frames'] if not re.search(r'shadow|/(edge|flash|head|nohead)-', f)), 'no frame')


def cut(img, b, side):
    x0 = min(max(int(round(b['px'] - side / 2)), 0), img.width - side)
    y0 = min(max(int(round(b['py'] - side / 2)), 0), img.height - side)
    return img.crop((x0, y0, x0 + side, y0 + side))


rows = []
for path in sys.argv[4:]:
    f = json.load(open(path))
    img = Image.open(f['file']).convert('RGB')
    t, w = f['teller'], f['walker']
    side = min(int(round(max(t['rPx'], w['rPx']) * RADII)), SIDE)
    name = os.path.basename(path).replace('-tell.json', '').replace('-', ' ')
    words = [
        f"{name}: tick {f['tick']} of seed {f['seed']}, {f['width']}x{f['height']}",
        f"IN ITS TELL: body {t['id']}, form {t['form']}, card \"{t['card']}\", ticks {t['stateSince']} to {t['until']}, {round(100 * t['share'])} percent spent; frame {own(t)}",
        f"WALKING: body {w['id']}, form {w['form']}; frame {own(w)}",
        "each pair: the tell left, the walker right; first at 100 percent, then at 400",
    ]
    cells = [cut(img, t, side), cut(img, w, side)]
    cells += [c.resize((side * TIMES, side * TIMES), Image.NEAREST) for c in cells]
    width = sum(c.width for c in cells) + GAP * (len(cells) - 1)
    height = side * TIMES + PAD + LINE * len(words) + PAD
    row = Image.new('RGB', (width, height), (0, 0, 0))
    d = ImageDraw.Draw(row)
    x = 0
    for c in cells:
        row.paste(c, (x, 0))
        x += c.width + GAP
    for j, line in enumerate(words):
        d.text((PAD, side * TIMES + PAD + j * LINE), line, font=font, fill=(235, 235, 235))
    rows.append(row)

W = max(r.width for r in rows)
H = HEAD + sum(r.height for r in rows) + GAP * (len(rows) - 1)
sheet = Image.new('RGB', (W, H), (0, 0, 0))
ImageDraw.Draw(sheet).text((PAD, 10), head, font=big, fill=(255, 255, 255))
y = HEAD
for r in rows:
    sheet.paste(r, (0, y))
    y += r.height + GAP
name = f"{out}/Dusk Knight - each body of LA1.1 in its tell beside one walking at 100 and 400 percent, {tree} - {sheet.width}x{sheet.height}.jpg"
sheet.save(name, 'JPEG', quality=92)
print(name, os.path.getsize(name), 'bytes')
