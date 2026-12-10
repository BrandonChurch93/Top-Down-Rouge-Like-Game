#!/usr/bin/env python3
"""THE FIRST LESSON OF A RIDE FOR A CONTROLLER, "HOLD TO RIDE": THE STICK'S CAP IN THE FOUR WINDOWS, BEFORE AND AFTER
(KIT 93; the mapper's O1713). Before: the register held no row `cap.stick`, so the painter drew the plain dark plate
that is the sign of a missing piece. After: the record's own painted cap is a row of the kit.

The stills are drawn by the game's painter served from the source, with the kit before the cure and after:

  git checkout <the red's commit> -- public/assets/ui
  node tests/world/kit/stills.mjs --source --out out/work/cap/old teach_captions/teach_ride_controller teach_captions/teach_ride_controller_not_approved
  git checkout HEAD -- public/assets/ui
  node tests/world/kit/stills.mjs --source --out out/work/cap/new teach_captions/teach_ride_controller teach_captions/teach_ride_controller_not_approved
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_stick_cap.py "<the head, in words>" "<the head, short, for the file's name>"

IT PROVES BEFORE IT WRITES: in every window the two stills differ, and it says in how many px and how many of them
lie outside the cap's box. The place shown is the lesson's plate about the cap, read from the carried layout (the
element that names `cap.stick` and the element it lies in), not typed. Every px is the window's own; the large cut
draws each px whole, none smoothed. Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
WORK = ROOT / 'out/work/cap'
SCREEN = 'teach_captions'
PART = 'cap.stick'
# The four judged windows: the still's word, the layout's file (as carried: some hold `not_approved` in their
# name), and the window's name on the sheet.
WINDOWS = [('wide', 'teach_ride_controller_computer', 'the computer, 1920 x 1080'),
           ('ipad', 'teach_ride_controller_not_approved_ipad', 'the iPad, 2048 x 1536'),
           ('phoneUpright', 'teach_ride_controller_not_approved_upright_phone', 'the upright phone, 1179 x 2556'),
           ('phoneSideways', 'teach_ride_controller_sideways_phone', 'the sideways phone, 2556 x 1179')]
RULES = json.loads((ROOT / 'src/data/ui/rules.json').read_text())
LARGE = 4          # times a px is drawn in the large cut of the cap (MINE, the sheet's alone)
ROOM = 12          # px of the still shown about the plate and about the cap (MINE, the sheet's alone)


def boxes(layout):
    """The box of the element that names the cap and of the element it lies in, in the layout's units."""
    found = []

    def walk(el, ox, oy, over):
        b = el.get('box', [0, 0, 0, 0])
        here = (ox + b[0], oy + b[1], b[2], b[3])
        if el.get('part') == PART: found.append((here, over))
        for child in el.get('children', []): walk(child, here[0], here[1], here)
    for el in layout['elements']: walk(el, 0, 0, None)
    if len(found) != 1: raise SystemExit(f'{len(found)} elements name {PART}: one is wanted')
    return found[0]


def main(head, short):
    rows, said = [], []
    for word, file, name in WINDOWS:
        still = f'{file.replace("_computer", "").replace("_ipad", "").replace("_upright_phone", "").replace("_sideways_phone", "")}_{word}.png'
        old, new = (Image.open(WORK / which / SCREEN / still).convert('RGB') for which in ('old', 'new'))
        layout = json.loads((ROOT / 'src/ui/layouts' / SCREEN / f'{file}.json').read_text())
        cap, plate = boxes(layout)
        # px a unit: the rules' own word for the layout's shape (src/data/ui/rules.json, shapes, px_per_pt).
        scale = RULES['shapes'][layout['shape']]['px_per_pt']
        d = np.abs(np.asarray(old).astype(np.int16) - np.asarray(new).astype(np.int16)).max(axis=2)
        if not d.any(): raise SystemExit(f'{name}: the two stills are EQUAL: no sheet')
        cx0, cy0, cx1, cy1 = (int(np.floor(cap[0] * scale)), int(np.floor(cap[1] * scale)), int(np.ceil((cap[0] + cap[2]) * scale)), int(np.ceil((cap[1] + cap[3]) * scale)))
        inside = int((d[cy0:cy1, cx0:cx1] > 0).sum())
        total = int((d > 0).sum())
        said.append(f'{name}: {total:,} px differ, {total - inside:,} of them outside the cap\'s box ({cx1 - cx0} x {cy1 - cy0} px)')
        px0, py0, px1, py1 = (int(plate[0] * scale) - ROOM, int(plate[1] * scale) - ROOM, int(np.ceil((plate[0] + plate[2]) * scale)) + ROOM, int(np.ceil((plate[1] + plate[3]) * scale)) + ROOM)
        rows.append((name, cap, scale, (max(0, px0), max(0, py0), min(old.width, px1), min(old.height, py1)), (cx0 - ROOM, cy0 - ROOM, cx1 + ROOM, cy1 + ROOM), old, new))
    for line in said: print(line)

    f_title, f_text, f_small = font(34), font(22), font(20)
    gap = 24
    width = max(2 * (r[3][2] - r[3][0]) + gap for r in rows)
    width = max(width, max(2 * (r[4][2] - r[4][0]) * LARGE + gap for r in rows)) + 2 * PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for w in words.split(' '):
            t = (line + ' ' + w).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = w
        return lines + [line]
    lines = [(l, f_title, INK) for l in wrapped('THE FIRST LESSON OF A RIDE FOR A CONTROLLER, "HOLD TO RIDE": THE STICK\'S CAP IN THE FOUR WINDOWS, BEFORE AND AFTER. NOT APPROVED: a working picture.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'Drawn by the game\'s painter from the source of {head}. LEFT, BEFORE: the register holds no row cap.stick, and the painter draws the plain dark plate of a missing piece under the letter. RIGHT, AFTER: the planning record\'s own painted stick cap (references/kit/parts/cap.stick.cap.webp, 313 x 323, status passed) is a row of the kit, made smaller once to its widest draw (99 x 102). Each window: the lesson\'s plate at 100 percent (the window\'s own px), then the cap at {LARGE * 100} percent.', f_text)]
    lines += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote: in every window the stills differ. ' + '; '.join(said) + '.', f_text)]
    foot = [l for words in ('Stills: node tests/world/kit/stills.mjs --source teach_captions/teach_ride_controller and teach_captions/teach_ride_controller_not_approved (the tool\'s own moments of the carried layouts; no ride, so the field behind the plate is not the game\'s). No px smoothed. The letter L is the layout\'s.', STATUS) for l in wrapped(words, f_small)]
    height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16
    for r in rows: height += 30 + (r[3][3] - r[3][1]) + 12 + (r[4][3] - r[4][1]) * LARGE + 26
    height += len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    y += 16
    for name, cap, scale, plate, near, old, new in rows:
        dr.text((PAD, y), f'{name}: the cap\'s box {cap[2]:g} x {cap[3]:g} units, {scale:g} px a unit. BEFORE on the left, AFTER on the right.', font=f_small, fill=INK)
        y += 30
        x = PAD
        for im in (old, new):
            pic = im.crop(plate)
            sheet.paste(pic, (x, y)); dr.rectangle([x - 1, y - 1, x + pic.width, y + pic.height], outline=RULE)
            x += pic.width + gap
        y += plate[3] - plate[1] + 12
        x = PAD
        for im in (old, new):
            pic = im.crop(near)
            pic = pic.resize((pic.width * LARGE, pic.height * LARGE), Image.NEAREST)
            sheet.paste(pic, (x, y)); dr.rectangle([x - 1, y - 1, x + pic.width, y + pic.height], outline=RULE)
            x += pic.width + gap
        y += (near[3] - near[1]) * LARGE + 26
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the stick cap of the first lesson for a controller in the four windows, before and after, 100 and {LARGE * 100} percent, not approved, {short} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=94, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
