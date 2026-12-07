# A body's closer cut, BEFORE BESIDE AFTER, on one sheet: two rides of tell.mjs of the SAME replay, window and
# tick, one on the tree before the part took the word `size.closer` and one on the tree after it (the lead's
# order of Dec 6, 2026, 6:26 AM MT: "each with a sheet at true size on the iPad, before beside after").
#   python3 src/world/sheets/dev/closer.py <before dir> <after dir> <record.json> <what> <out dir>
# The two folders are tell.mjs's `--out` of the two rides; <record.json> is the record's name in both.
# The top row is at TRUE SIZE: the window's own pixels, one for one, nothing scaled. The rows under it are the
# same pixels 4 times, each pixel of the window a square of 4 x 4 (nearest, nothing smoothed), for the eye.
# Both sides are cut at the SAME place of the window (the cuts of the BEFORE record), so a pixel of the left
# stands beside the same pixel of the right. Nothing of the game is typed here: the tick, the cuts, the bodies
# and the trees are read from the two records, the cut's pixels a L from each tree's own pack.json (git show).
# A proof sheet: JPEG of quality 92.
import json
import os
import subprocess
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

before_dir, after_dir, record, what, out = sys.argv[1:6]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
TIMES = 4
GAP, PAD, LINE = 8, 12, 26
INK, DIM, PAPER = (236, 232, 222), (170, 166, 156), (20, 20, 24)


def fail(words):
    sys.stderr.write(f"closer: {words}\n")
    sys.exit(1)


def side_of(folder):
    facts = json.load(open(os.path.join(folder, record)))
    still = os.path.join(folder, os.path.basename(facts['file']))
    return facts, Image.open(still).convert('RGB')


def part_of(facts):
    frame = next((f for f in facts['teller']['frames'] if 'shadow' not in f), None)
    if frame is None:
        fail(f"the teller of {record} names no frame of its own")
    return frame.split('/')[0]


def cut_said(head, pack, part):
    text = subprocess.run(['git', 'show', f"{head}:public/assets/{pack}/pack.json"], cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    if text.returncode != 0:
        fail(f"git show {head}:public/assets/{pack}/pack.json: {text.stderr.strip()}")
    row = json.loads(text.stdout)['parts'].get(part)
    if row is None:
        fail(f"public/assets/{pack}/pack.json of {head} holds no part {part}")
    return row


sides = [side_of(before_dir), side_of(after_dir)]
(fb, ib), (fa, ia) = sides
# the two rides are ONE moment: the same replay by its hash, the same window, seed and tick, the same two bodies
for key in ['window', 'width', 'height', 'seed', 'tick']:
    if fb[key] != fa[key]:
        fail(f"the two records differ in \"{key}\": {fb[key]} before, {fa[key]} after; no sheet is written")
if fb['ride'].get('sha256') != fa['ride'].get('sha256'):
    fail("the two records are of two replays; no sheet is written")
for role in ['teller', 'walker']:
    if fb[role]['id'] != fa[role]['id']:
        fail(f"the {role} is body {fb[role]['id']} before and body {fa[role]['id']} after; no sheet is written")
if fb['head'] == fa['head']:
    fail(f"both records are of the tree {fb['head']}: a sheet of one tree is no proof and is not written")
if ib.size != ia.size or ib.size != (fb['width'], fb['height']):
    fail(f"the stills are {ib.size} and {ia.size}, the window {fb['width']} x {fb['height']}")

part = part_of(fb)
pack = fb['door']['pack']
said = [cut_said(fb['head'], pack, part), cut_said(fa['head'], pack, part)]
if 'closer' in said[0]:
    fail(f"the tree before ({fb['head']}) already tells a closer cut of {part}")
if 'closer' not in said[1]:
    fail(f"the tree after ({fa['head']}) tells no closer cut of {part}")

cuts = [tuple(c) for c in fb['drawn']['cuts']]
side = fb['drawn']['side']
big = side * TIMES


def unlike(a, b):
    mask = Image.merge('RGB', [c.point(lambda v: 255 if v else 0) for c in ImageChops.difference(a, b).split()]).convert('L').point(lambda v: 255 if v else 0)
    return a.width * a.height - mask.histogram()[0]


pairs = [(ib.crop(c), ia.crop(c)) for c in cuts]
differ = [unlike(a, b) for a, b in pairs]
if sum(differ) == 0:
    fail("the cuts before and after are the same pixels: no sheet is written")

font = ImageFont.load_default(size=20)
head_font = ImageFont.load_default(size=26)
col = 2 * big + GAP
width = PAD + col + PAD


def wrapped(line, room, f=font):
    lines, now = [], ''
    for word in line.split(' '):
        more = word if now == '' else now + ' ' + word
        if now != '' and f.getlength(more) > room:
            lines.append(now)
            now = word
        else:
            now = more
    return lines + [now]


roles = ['in its tell', 'walking']
top = [
    f"{what}: the closer cut, BEFORE beside AFTER, in the {fb['window']} window {fb['width']} x {fb['height']}, seed {fb['seed']}, tick {fb['tick']} of {fb['ride']['replay']}",
    f"LEFT, before: tree {fb['head']}, {part} cut at {said[0]['pxPerL']} px a L (the pack's own size). RIGHT, after: tree {fa['head']}, cut at {said[1]['pxPerL']} px a L by the word \"closer\": \"{said[1]['closer']}\".",
    f"Both sides are the same {side} x {side} px of the window: body {fb['teller']['id']} {roles[0]} at ({cuts[0][0]}, {cuts[0][1]}), body {fb['walker']['id']} {roles[1]} at ({cuts[1][0]}, {cuts[1][1]}). MEASURED here: {differ[0]} and {differ[1]} of {side * side} px differ, before to after.",
    f"Drawn by {fa['drawing']}, browser {fa['browser']}. Top row: TRUE SIZE, the window's pixels one for one. Under it: the same pixels {TIMES} times, each a square of {TIMES} x {TIMES}, nothing smoothed.",
]
top_lines = [l for line in top for l in wrapped(line, width - 2 * PAD)]
label_h = LINE + 4
height = PAD + len(top_lines) * LINE + PAD + label_h + side + PAD + sum(label_h + big + PAD for _ in pairs)
sheet = Image.new('RGB', (width, height), PAPER)
d = ImageDraw.Draw(sheet)
y = PAD
for line in top_lines:
    d.text((PAD, y), line, font=font, fill=INK)
    y += LINE
y += PAD

# the top row: true size, the two bodies, each before beside after
d.text((PAD, y), 'TRUE SIZE (100 percent): each pair is BEFORE left, AFTER right', font=font, fill=DIM)
y += label_h
x = PAD
for i, (a, b) in enumerate(pairs):
    sheet.paste(a, (x, y))
    sheet.paste(b, (x + side + GAP, y))
    d.text((x + 2 * side + 2 * GAP, y + side - LINE), f"body {[fb['teller'], fb['walker']][i]['id']} {roles[i]}", font=font, fill=DIM)
    x += col // 2 + GAP
y += side + PAD

# under it: the same pixels 4 times, nearest
for i, (a, b) in enumerate(pairs):
    d.text((PAD, y), f"{TIMES * 100} percent, body {[fb['teller'], fb['walker']][i]['id']} {roles[i]}: BEFORE left ({said[0]['pxPerL']} px a L), AFTER right ({said[1]['pxPerL']} px a L)", font=font, fill=DIM)
    y += label_h
    sheet.paste(a.resize((big, big), Image.NEAREST), (PAD, y))
    sheet.paste(b.resize((big, big), Image.NEAREST), (PAD + big + GAP, y))
    y += big + PAD

os.makedirs(out, exist_ok=True)
name = f"Dusk Knight - {what} at the closer cut on the iPad, before beside after at true size and {TIMES * 100} percent, seed {fb['seed']} tick {fb['tick']} - {sheet.width}x{sheet.height}.jpg"
if fb['window'] != 'ipad':
    name = name.replace(' on the iPad,', f" in the {fb['window']} window,")
path = os.path.join(out, name)
sheet.save(path, 'JPEG', quality=92)
print(f"closer: {path}  {os.path.getsize(path)} bytes; {differ[0]} and {differ[1]} of {side * side} px differ; before {said[0]['pxPerL']} px a L, after {said[1]['pxPerL']} px a L")
