# The look at 400 percent of a still of tell.mjs: the body in its tell left, the one walking right, each cut
# from the one still about its own place (the facts beside the still say where), with what the scene said of
# each and the frame its painter laid written under it. A proof sheet: JPEG of quality 92.
#   python3 src/world/sheets/dev/tell.py <still.png> <out dir> <what> <facts.json>
import json
import re
import sys
from PIL import Image, ImageDraw, ImageFont

still, out, what, facts_path = sys.argv[1:5]
facts = json.load(open(facts_path))
img = Image.open(still).convert('RGB')
TIMES = 4
# the cut: a square about the body, this many of its radii a side (a framing of this sheet, no number of the game)
RADII = 9
GAP, STRIP, PAD, LINE = 8, 116, 12, 26


def cut(b):
    side = int(round(b['rPx'] * RADII))
    x0 = int(round(b['px'] - side / 2))
    y0 = int(round(b['py'] - side / 2))
    x0 = min(max(x0, 0), img.width - side)
    y0 = min(max(y0, 0), img.height - side)
    return (x0, y0, x0 + side, y0 + side)


def words(b, role):
    frame = next((f for f in b['frames'] if not re.search(r'shadow|/(edge|flash|head|nohead)-', f)), None)
    if frame is None:
        # an elite has no whole frame: its body without the head, under its crest's head frame
        frame = next((f for f in b['frames'] if re.search(r'/nohead-', f) and '/flash-' not in f), 'no frame')
    if b['state'] is None:
        said = ['the item says no state (the rules write none', 'while a body moves)']
    elif b['card']:
        said = [f"state {b['state']}, card \"{b['card']}\"", f"ticks {b['stateSince']} to {b['until']}, {round(100 * b['share'])} percent spent"]
    else:
        said = [f"state {b['state']}, no card", '']
    return [f"{role}: body {b['id']}, form {b['form']}", *said, f"frame {frame}"]


boxes = [cut(facts['teller']), cut(facts['walker'])]
side = max(b[2] - b[0] for b in boxes) * TIMES
sheet = Image.new('RGB', (side * 2 + GAP, side + STRIP), (0, 0, 0))
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default(size=20)
for i, (box, b, role) in enumerate(zip(boxes, [facts['teller'], facts['walker']], ['in its tell', 'walking'])):
    part = img.crop(box).resize(((box[2] - box[0]) * TIMES, (box[3] - box[1]) * TIMES), Image.NEAREST)
    sheet.paste(part, (i * (side + GAP), 0))
    for j, line in enumerate(words(b, role)):
        draw.text((i * (side + GAP) + PAD, side + PAD // 2 + j * LINE), line, font=font, fill=(235, 235, 235))
name = f"{out}/Dusk Knight - {what} in its tell beside one walking at 400 percent, seed {facts['seed']} tick {facts['tick']} - {sheet.width}x{sheet.height}.jpg"
sheet.save(name, 'JPEG', quality=92)
print(f"tell: {name}  the boxes {boxes} of the window, {TIMES} times; left the tell, right the walker")
