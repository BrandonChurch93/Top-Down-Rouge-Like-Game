# The look at 400 percent of a still of tell.mjs: the body in its tell left, the one walking right, each cut
# from the one still about its own DRAWN place, both cuts of one size, with what the scene said of each and
# the frame its painter laid written under it. A proof sheet: JPEG of quality 92.
#   python3 src/world/sheets/dev/tell.py <still.png> <out dir> <what> <facts.json> <still without the teller.png> <still without the walker.png> [<the walker's still.png>]
# With the seventh word the walker is cut from a still of its own (tell.mjs --self: the teller itself at an
# earlier tick of the same ride); the legend then names each side's tick.
# WHICH body is meant is MARKED and MEASURED: tell.mjs draws the same tick again with that one body left out,
# and the pixels of the two stills that differ are where the body is drawn. A hairline box is laid about them
# (the legend says so). Nothing of the mark is read from the item the painter was handed.
import json
import re
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

still, out, what, facts_path, no_teller, no_walker = sys.argv[1:7]
facts = json.load(open(facts_path))
img = Image.open(still).convert('RGB')
# the still each side is cut from: one still for both, or the walker's own (the same body at another tick)
own_still = len(sys.argv) > 7
imgs = [img, Image.open(sys.argv[7]).convert('RGB') if own_still else img]
ticks = [facts['tick'], facts['walk']['tick'] if own_still else facts['tick']]
TIMES = 4
# the cut: a square about the body, this many radii of the LARGER of the two a side (a framing of this sheet, no number of the game)
RADII = 9
# the hairline box stands this many pixels of the still off the body's drawn pixels, and is this many pixels of the sheet thick
OFF, HAIR = 3, 2
GAP, STRIP, PAD, LINE = 8, 142, 12, 26
MARK = (255, 232, 96)


def drawn(without, role, img):
    """The box of the pixels that differ between the still and the still with this body left out, and their count."""
    other = Image.open(without).convert('RGB')
    if other.size != img.size:
        sys.stderr.write(f"tell: the still without the {role} is {other.size}, the still {img.size}\n")
        sys.exit(1)
    mask = Image.merge('RGB', [c.point(lambda v: 255 if v else 0) for c in ImageChops.difference(img, other).split()]).convert('L').point(lambda v: 255 if v else 0)
    box = mask.getbbox()
    if box is None:
        sys.stderr.write(f"tell: the still with the {role} left out is the still itself, pixel for pixel: the body is not drawn, or is wholly covered; no sheet is written\n")
        sys.exit(1)
    return box, img.width * img.height - mask.histogram()[0]


def words(b, role, box, count):
    frame = next((f for f in b['frames'] if not re.search(r'shadow|/(edge|rim|flash|head|nohead)-', f)), None)
    if frame is None:
        # an elite has no whole frame: its body without the head, under its crest's head frame
        frame = next((f for f in b['frames'] if re.search(r'/nohead-', f) and '/flash-' not in f), 'no frame')
    if b['state'] is None:
        said = ['the item says no state (the rules write none', 'while a body moves)']
    elif b['card']:
        said = [f"state {b['state']}, card \"{b['card']}\"", f"ticks {b['stateSince']} to {b['until']}, {round(100 * b['share'])} percent spent"]
    else:
        said = [f"state {b['state']}, no card", '']
    mark = f"the hairline box: the {count} px that change when body {b['id']} alone is left out, {box[2] - box[0]} x {box[3] - box[1]} px at ({box[0]}, {box[1]})"
    return [f"{role}: body {b['id']}, form {b['form']}", *said, f"frame {frame}", mark]


bodies = [facts['teller'], facts['walker']]
marks = [drawn(no_teller, 'teller', imgs[0]), drawn(no_walker, 'walker', imgs[1])]
# both cuts of ONE size, each about the middle of its body's drawn pixels
side = int(round(max(b['rPx'] for b in bodies) * RADII))
side = max(side, max(max(m[0][2] - m[0][0], m[0][3] - m[0][1]) + 2 * (OFF + 2) for m in marks))


def cut(box):
    x0 = (box[0] + box[2]) // 2 - side // 2
    y0 = (box[1] + box[3]) // 2 - side // 2
    x0 = min(max(x0, 0), img.width - side)
    y0 = min(max(y0, 0), img.height - side)
    return (x0, y0, x0 + side, y0 + side)


cuts = [cut(m[0]) for m in marks]
# The two sides are two bodies of one still: proved to differ before the sheet is written (the lead's rule of
# Dec 3, 2026, 11:34 PM MT). The cuts are of one size, so they are compared whole, before a mark is laid;
# a sheet of two equal sides is no proof and is not written.
a, b2 = imgs[0].crop(cuts[0]), imgs[1].crop(cuts[1])
unlike = side * side - Image.merge('RGB', [c.point(lambda v: 255 if v else 0) for c in ImageChops.difference(a, b2).split()]).convert('L').point(lambda v: 255 if v else 0).histogram()[0]
if unlike == 0:
    sys.stderr.write(f"tell: the two sides are the same pixels ({side} x {side} about each body): no sheet is written\n")
    sys.exit(1)
# and the place the item was handed lies inside the pixels measured: the body marked is the body the facts name
for b, (box, _), role in zip(bodies, marks, ['teller', 'walker']):
    if not (box[0] <= b['px'] <= box[2] and box[1] <= b['py'] <= box[3]):
        sys.stderr.write(f"tell: the {role}'s item lies at ({b['px']:.1f}, {b['py']:.1f}), outside the pixels that change when it is left out {box}: no sheet is written\n")
        sys.exit(1)

big = side * TIMES
font = ImageFont.load_default(size=20)


def wrapped(line, room):
    # a line of the words under a side is held inside that side: broken at a space where it is wider than the side
    out_lines, now = [], ''
    for word in line.split(' '):
        more = word if now == '' else now + ' ' + word
        if now != '' and font.getlength(more) > room:
            out_lines.append(now)
            now = word
        else:
            now = more
    return out_lines + [now]


# the state the item said (tell.mjs --state): a tell by default, a strike where that is looked for
STATE = facts['teller'].get('state') or 'tell'
# the other side: walking, or (tell.mjs --walk <clip>, a body of the fight that is never seen walking there) in the clip asked for
WALK = 'walking' if facts.get('walkClip', 'move') == 'move' else f"in its {facts['walkClip']}"
roles = [f"in its {STATE}, tick {ticks[0]}", f"{WALK}, tick {ticks[1]}"] if own_still else [f'in its {STATE}', WALK]
# the words under each side, each line with its ink (the mark's line in the mark's ink), no line wider than its side
texts = []
for b, (box, count), role in zip(bodies, marks, roles):
    lines = []
    for j, line in enumerate(words(b, role, box, count)):
        lines += [(part, MARK if j == 4 else (235, 235, 235)) for part in wrapped(line, big - 2 * PAD)]
    texts.append(lines)
# the strip under the cuts: its height of before, more where a narrow side breaks its lines
strip = max(STRIP, PAD + max(len(t) for t in texts) * LINE)
sheet = Image.new('RGB', (big * 2 + GAP, big + strip), (0, 0, 0))
draw = ImageDraw.Draw(sheet)
for i, (c, b, (box, count), role) in enumerate(zip(cuts, bodies, marks, roles)):
    ox = i * (big + GAP)
    sheet.paste(imgs[i].crop(c).resize((big, big), Image.NEAREST), (ox, 0))
    # the hairline box, OFF pixels of the still outside the body's drawn pixels, held inside the cut
    x0 = max((box[0] - OFF - c[0]) * TIMES, 0)
    y0 = max((box[1] - OFF - c[1]) * TIMES, 0)
    x1 = min((box[2] + OFF - c[0]) * TIMES, big) - 1
    y1 = min((box[3] + OFF - c[1]) * TIMES, big) - 1
    draw.rectangle((ox + x0, y0, ox + x1, y1), outline=MARK, width=HAIR)
    for j, (line, ink) in enumerate(texts[i]):
        if font.getlength(line) > big - 2 * PAD:
            sys.stderr.write(f"tell: a word of the caption is wider than its side ({line!r}): no sheet is written\n")
            sys.exit(1)
        draw.text((ox + PAD, big + PAD // 2 + j * LINE), line, font=font, fill=ink)
facts['drawn'] = {
    'how': 'the same tick drawn again with the one body left out; the box of the pixels of the two stills that differ, in pixels of the window (x0, y0, x1, y1), and their count',
    'teller': {'box': list(marks[0][0]), 'pixels': marks[0][1]},
    'walker': {'box': list(marks[1][0]), 'pixels': marks[1][1]},
    'cuts': [list(c) for c in cuts], 'side': side, 'unlike': unlike,
}
if own_still:
    name = f"{out}/Dusk Knight - {what} in its {STATE} beside itself {WALK} at 400 percent, seed {facts['seed']} ticks {ticks[1]} and {ticks[0]} - {sheet.width}x{sheet.height}.jpg"
else:
    name = f"{out}/Dusk Knight - {what} in its {STATE} beside one {WALK} at 400 percent, seed {facts['seed']} tick {facts['tick']} - {sheet.width}x{sheet.height}.jpg"
sheet.save(name, 'JPEG', quality=92)
facts['sheet'] = name[name.index('pipeline/'):] if 'pipeline/' in name else name
json.dump(facts, open(facts_path, 'w'), indent=2)
open(facts_path, 'a').write('\n')
print(f"tell: {name}  the cuts {cuts} of the window, each {side} x {side} px, {TIMES} times; left the {STATE}, right the walker")
print(f"tell: MEASURED on the stills: the teller {bodies[0]['id']} is drawn in {marks[0][0]} ({marks[0][1]} px change when it is left out), the walker {bodies[1]['id']} in {marks[1][0]} ({marks[1][1]} px); {unlike} of {side * side} pixels of the two cuts differ")
