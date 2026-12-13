# The strip of strip.mjs: every kept still cut about the body (one square for all, about the item's place),
# laid in the order the keys were drawn, each with its key, its tick and what the scene said of the body.
# A proof sheet: JPEG of quality 92.
#   python3 src/world/sheets/dev/strip.py <facts.json> <out dir> <what>
# The cut is a framing of this sheet, no number of the game: a square of `radii` of the body's LARGEST radius
# a side, its middle one radius over the item's place (a body stands on its place), drawn `times` larger with
# no smoothing.
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFont

facts_path, out, what = sys.argv[1:4]
facts = json.load(open(facts_path))
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))))
kept = facts['kept']
times = int(facts['times'])
r = max(k['rPx'] for k in kept)
side = int(round(facts['radii'] * r))
ROW = 6
GAP, PAD, LINE, TOP = 8, 10, 24, 96
font = ImageFont.load_default(size=18)
head = ImageFont.load_default(size=22)
INK, DIM, MARK = (236, 236, 236), (168, 168, 168), (255, 232, 96)

cell = side * times
cols = min(ROW, len(kept))
rows = (len(kept) + ROW - 1) // ROW
below = 3 * LINE + PAD
W = cols * cell + (cols + 1) * GAP
H = TOP + rows * (cell + below + GAP) + 3 * LINE + PAD
sheet = Image.new('RGB', (W, H), (0, 0, 0))
draw = ImageDraw.Draw(sheet)


def fit(line, room, f):
    while f.getlength(line) > room and len(line) > 4:
        line = line[:-2]
    return line


draw.text((GAP, PAD), fit(f"{what}: every key of the act \"{facts['act']['card']}\" whose clip begins \"{facts['asked'][0].split('/')[1].rsplit('-', 1)[0].split('-')[0]}\", through the door", W - 2 * GAP, head), font=head, fill=INK)
draw.text((GAP, PAD + 30), fit(f"{facts['ride']['path']}, seed {facts['seed']}, window {facts['width']}x{facts['height']}; body {facts['act']['id']}; one look a tick, the first picture a key is laid in", W - 2 * GAP, font), font=font, fill=DIM)
draw.text((GAP, PAD + 56), fit(f"{len(kept)} of the pack's {len(facts['asked'])} such keys laid" + (f"; NEVER LAID: {', '.join(k.split('/')[1] for k in facts['never'])}" if facts['never'] else ''), W - 2 * GAP, font), font=font, fill=MARK if facts['never'] else DIM)

for i, k in enumerate(kept):
    img = Image.open(os.path.join(root, k['still'])).convert('RGB')
    cx, cy = k['px'], k['py'] - r
    x0, y0 = int(round(cx - side / 2)), int(round(cy - side / 2))
    piece = Image.new('RGB', (side, side), (24, 24, 24))
    box = (max(0, x0), max(0, y0), min(img.width, x0 + side), min(img.height, y0 + side))
    if box[2] > box[0] and box[3] > box[1]:
        piece.paste(img.crop(box), (box[0] - x0, box[1] - y0))
    piece = piece.resize((cell, cell), Image.NEAREST)
    ox = GAP + (i % ROW) * (cell + GAP)
    oy = TOP + (i // ROW) * (cell + below + GAP)
    sheet.paste(piece, (ox, oy))
    k['cut'] = [x0, y0, x0 + side, y0 + side]
    draw.text((ox + 2, oy + cell + 4), fit(k['key'].split('/')[1], cell - 4, font), font=font, fill=INK)
    draw.text((ox + 2, oy + cell + 4 + LINE), fit(f"tick {k['tick']}", cell - 4, font), font=font, fill=DIM)
    draw.text((ox + 2, oy + cell + 4 + 2 * LINE), fit(f"state {k['state']}", cell - 4, font), font=font, fill=DIM)

foot = H - 3 * LINE - PAD + 4
draw.text((GAP, foot), fit(f"each cut {side} x {side} px of the window, drawn {times} times larger, about the item's place; the same square for every key", W - 2 * GAP, font), font=font, fill=DIM)
draw.text((GAP, foot + LINE), fit(f"head {facts['head'][:8]}, {facts['browser']}, {facts['drawing']}", W - 2 * GAP, font), font=font, fill=DIM)
draw.text((GAP, foot + 2 * LINE), fit('a working picture: what is drawn over the body (the rider, marks, other bodies) is the ride\'s own', W - 2 * GAP, font), font=font, fill=DIM)

clip = facts['asked'][0].split('/')[1].rsplit('-', 1)[0].split('-')[0]
name = os.path.join(out, f"Dusk Knight - {what}, every key of its {clip} through the door, seed {facts['seed']} ticks {kept[0]['tick']} to {kept[-1]['tick']} - {W}x{H}.jpg")
sheet.save(name, 'JPEG', quality=92)
facts['sheet'] = {'file': os.path.relpath(name, root), 'bytes': os.path.getsize(name), 'side': side, 'cell': cell}
json.dump(facts, open(facts_path, 'w'), indent=2)
open(facts_path, 'a').write('\n')
print(f"strip: {name}  {os.path.getsize(name)} bytes; {len(kept)} cuts of {side} x {side} px, {times} times")
