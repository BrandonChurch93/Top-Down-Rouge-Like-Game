#!/usr/bin/env python3
"""The seen check of `painted_as` (KIT 10; the lead's order of Dec 3, 2026, 2:35 PM MT): a dead button of a
real screen, as each of some trees paints it, one over the other at 100% and at 400%.

    python3 assets-src/ui-kit/proof_painted_as.py <layouts dir> <screen>/<moment>[,<screen>/<moment>...] \
        <stills dir> <what that tree is> [<stills dir> <what that tree is> ...] [--pair <i> <j> ...]

A stills dir is out/work/stills/kit of the tree its stills were drawn on (tests/world/kit/stills.mjs, the wide
window: its layout is the computer's, laid one unit to one pixel, which the script holds to: it stops when the
still is narrower than the layout's reach, a bleeding ground left out). Nothing is typed of the game and nothing
is drawn by hand: where the dead buttons lie is read from the moment's own carried layout
(<layouts dir>/<screen>/<moment>_computer.json, every element of state `disabled` whose part's name holds
`disabled`), the crop is the still's own pixels, the 400% is each pixel four times over (nearest), and the
captions are the only letters added. `--pair i j` (trees counted from 1) adds a line, measured: how many pixels
of the first dead button differ between the two trees, the widest step of a channel, and the box the differing
pixels lie in, said in px from the button's own left and top. Writes
assets-src/ui-kit/proof/Dusk Knight - kit painted_as, a dead button in two trees - WxH.png.
"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[1:]
PAIRS = []
while '--pair' in ARGS:
    at = ARGS.index('--pair')
    PAIRS.append((int(ARGS[at + 1]) - 1, int(ARGS[at + 2]) - 1))
    del ARGS[at:at + 3]
LAYOUTS, ASKED = ARGS[0], ARGS[1].split(',')
TREES = [(ARGS[i], ARGS[i + 1]) for i in range(2, len(ARGS), 2)]
WINDOW, SHAPE = 'wide', 'computer'
ROOM = 24          # the sheet's own: pixels of the screen kept around the buttons at 100%
TIMES = 4          # the sheet's own: the 400% of the order
CAP, GAP, GROUND, INK = 56, 16, (24, 24, 28), (236, 226, 200)
FONT = ImageFont.truetype(os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf'), 30)


def dead(e, out, at=(0.0, 0.0)):
    """The dead buttons of a layout, each with its box on the screen: a child's box is laid from its parent's
    corner (src/ui/compose.ts `walk`: origin + box, one to one in the wide window)."""
    if isinstance(e, dict):
        box = e.get('box') if isinstance(e.get('box'), list) and len(e['box']) == 4 else None
        if e.get('state') == 'disabled' and 'disabled' in str(e.get('part', '')) and box:
            out.append((e['part'], [at[0] + box[0], at[1] + box[1], box[2], box[3]]))
        below = (at[0] + box[0], at[1] + box[1]) if box else at
        for v in e.values():
            dead(v, out, below)
    elif isinstance(e, list):
        for v in e:
            dead(v, out, at)


def reach(e, most):
    """How wide the layout's own elements of the top reach, a bleeding ground left out."""
    for el in e:
        if el.get('bleed') is True or not isinstance(el.get('box'), list):
            continue
        most[0] = max(most[0], el['box'][0] + el['box'][2])


def differing(diff):
    """How many pixels of a difference picture (RGB) are not black."""
    raw = diff.tobytes()
    return sum(1 for i in range(0, len(raw), 3) if raw[i] or raw[i + 1] or raw[i + 2])


def panel(picture, caption):
    """A picture under its caption; as wide as the wider of the two, so that no caption is cut."""
    wide = max(picture.width, int(FONT.getlength(caption)) + 12)
    out = Image.new('RGB', (wide, picture.height + CAP), GROUND)
    ImageDraw.Draw(out).text((6, 8), caption, font=FONT, fill=INK)
    out.paste(picture, (0, CAP))
    return out


rows = []
for asked in ASKED:
    screen, moment = asked.split('/')
    layout = json.load(open(os.path.join(LAYOUTS, screen, f'{moment}_{SHAPE}.json')))
    found = []
    dead(layout['elements'], found)
    if not found:
        raise SystemExit(f'{asked}: no dead button in its layout')
    stills = [Image.open(os.path.join(d, screen, f'{moment}_{WINDOW}.png')).convert('RGB') for d, _ in TREES]
    if any(st.size != stills[0].size for st in stills):
        raise SystemExit(f'{asked}: the stills are not of one size')
    most = [0]
    reach(layout['elements'], most)
    if most[0] > stills[0].width:
        raise SystemExit(f'{asked}: the layout reaches {most[0]}, wider than the still ({stills[0].width}): not one unit to one pixel')
    part, first = found[0]
    same = [b for p, b in found if p == part and b[1] == first[1]]
    left = max(0, int(min(b[0] for b in same)) - ROOM)
    top = max(0, int(first[1]) - ROOM)
    right = min(stills[0].width, int(max(b[0] + b[2] for b in same) + 0.999) + ROOM)
    bottom = min(stills[0].height, int(first[1] + first[3] + 0.999) + ROOM)
    near = (left, top, right, bottom)
    one = (int(first[0]), int(first[1]), int(first[0] + first[2] + 0.999), int(first[1] + first[3] + 0.999))
    laid = []
    for n, (still, (_, tree)) in enumerate(zip(stills, TREES)):
        laid.append(panel(still.crop(near), f'{n + 1}. {tree}: {screen}/{moment}, the wide window, {part}, at 100%'))
        cut = still.crop(one)
        laid.append(panel(cut.resize((cut.width * TIMES, cut.height * TIMES), Image.NEAREST), f'{n + 1}. the first of them, {cut.width}x{cut.height}, at {TIMES * 100}% (each pixel {TIMES} times over)'))
    said = []
    for i, j in PAIRS:
        diff = ImageChops.difference(stills[i].crop(one), stills[j].crop(one))
        count = differing(diff)
        widest = max(hi for lo, hi in diff.getextrema())
        box = diff.getbbox()
        where = f', all within x {box[0]} to {box[2] - 1}, y {box[1]} to {box[3] - 1} of the button' if box else ''
        said.append(f'MEASURED, {i + 1} against {j + 1}: of the first button\'s {one[2] - one[0]}x{one[3] - one[1]} px, {count} differ (widest step of a channel {widest} of 255){where}.')
    rows.append((laid, said))

width = max(max(c.width for c in laid) for laid, _ in rows)
height = sum(sum(c.height + GAP for c in laid) + CAP * len(said) for laid, said in rows) + GAP * len(rows)
sheet = Image.new('RGB', (width, height), GROUND)
y = 0
for laid, said in rows:
    for col in laid:
        sheet.paste(col, (0, y))
        y += col.height + GAP
    for line in said:
        ImageDraw.Draw(sheet).text((6, y + 8), line, font=FONT, fill=INK)
        y += CAP
    y += GAP
os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
name = f'Dusk Knight - kit painted_as, a dead button in two trees - {sheet.width}x{sheet.height}.png'
sheet.save(os.path.join(HERE, 'proof', name))
print(name)
