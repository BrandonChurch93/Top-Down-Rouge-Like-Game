#!/usr/bin/env python3
"""THE FLOOR STAYS UNDER ITS FRAME (KIT 112): A CARD OF THE LEVEL UP HAND BOTH WAYS IN THE FOUR WINDOWS, FOR THE LEAD'S LOOK.

The sheets builder's mail of Dec 7, 2026, 7:45 PM MT (SEEN at the film's wide window: tan squares outside the
four corner notches of a card); the lead's word of 8:07 PM MT: "The tan squares at the films window after the
child, as you say."

TWO COLUMNS, each the carried moment level_up/hand_standard drawn by the game's own composer and painter:
  (1) AS IT STOOD: from the source of the tree before the cure (the register's card.frame.default with the
      record's `floor_inset_pt`).
  (2) CURED: from the source of the tree with the cure (the same row with the least inset at which no px of the
      parchment lies outside the frame's outline, assets-src/ui-kit/floors/floors.json).
Both are moments of the game as carried: nothing is laid for the sheet. A FIFTH ROW, said plainly as none of the
four: the film's wide window, the computer's doubled, where the squares were first seen.

  git checkout <the tree before>   (or the stills made before the cure was written)
  node tests/world/kit/stills.mjs --source --window 3840x2160 --out out/work/tan/before level_up/hand_standard
  git checkout <the tree with the cure>
  node tests/world/kit/stills.mjs --source --window 3840x2160 --out out/work/tan/after level_up/hand_standard
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_floor_in.py "<the head, in words>" "<the head, short, for the file's name>"

NO SIZE IS TYPED: the cards' boxes and corners are the carried files', the px a unit the rules'
(src/data/ui/rules.json), the insets the index's. IT PROVES BEFORE IT WRITES: in every window the two stills
differ; no px differs outside the cards; and it says how many px differ in the cards' corners (where the
parchment stood outside the outline) and how many elsewhere in the cards, each with the most levels of 255.
ELSEWHERE IS NEARLY THE WHOLE PARCHMENT, and the sheet says so: the painter crops the parchment's picture by the
floor's place (src/ui/kit-register.ts `floorTiles`: "the crop moves with the box's place"), so a floor begun
further in shows the same parchment a few px along; and the soft dark edge goes in with the floor. Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
WORK = ROOT / 'out/work/tan'
RULES = json.loads((ROOT / 'src/data/ui/rules.json').read_text())
REGISTER = json.loads((ROOT / 'public/assets/ui/kit/register.json').read_text())
FLOORS = json.loads((HERE / 'floors/floors.json').read_text())
PART = 'card.frame.default'
LAYOUTS = ROOT / 'src/ui/layouts/level_up'
MOMENT = 'hand_standard'
# The four judged windows: the family's word in a file's name, the still's word, the name on the sheet, px of the still a px of the family's judged window.
WINDOWS = [('computer', 'wide', 'the computer, 1920 x 1080', 1), ('ipad', 'ipad', 'the iPad, 2048 x 1536', 1),
           ('upright_phone', 'phoneUpright', 'the upright phone, 1179 x 2556', 1), ('sideways_phone', 'phoneSideways', 'the sideways phone, 2556 x 1179', 1)]
# The film's wide window: the computer's doubled (pipeline/art/ui_kit.base_draws.mjs FILM_TIMES; the lead, Dec 5, 2026, 1:53 AM MT).
FILM = ('computer', '3840x2160', 'NONE OF THE FOUR: the film\'s wide window, 3840 x 2160, the computer\'s doubled', 2)
COLUMNS = [('before', 'AS IT STOOD'), ('after', 'CURED')]
LARGE = 8          # times a px is drawn in the large cuts of the corners (MINE, the sheet's alone)
ROOM = 6           # px of the still shown about a card and about a corner (MINE, the sheet's alone)


def cards(elements):
    """The boxes of the elements that name the part, in the layout's units from the page's corner, each with the side of its corner."""
    found = []

    def walk(el, ox, oy):
        b = el.get('box', [0, 0, 0, 0])
        if el.get('part') == PART: found.append((ox + b[0], oy + b[1], b[2], b[3], el.get('slice_pt', REGISTER['parts'][PART]['slice_pt'])))
        for child in el.get('children', []): walk(child, ox + b[0], oy + b[1])
    for el in elements: walk(el, 0, 0)
    return found


def main(head, short):
    row, floor = REGISTER['parts'][PART], FLOORS['rows'][PART]
    if row['floor_inset_pt'] != floor['floor_inset_pt'] or floor['from'] != 'picture': raise SystemExit(f'{PART}: the register of this tree does not hold the cure: no sheet')
    rows, told = [], []
    for family, word, name, times in WINDOWS + [FILM]:
        stills = [Image.open(WORK / which / 'level_up' / f'{MOMENT}_{word}.png').convert('RGB') for which, _ in COLUMNS]
        if stills[0].size != stills[1].size: raise SystemExit(f'{name}: the two stills are of two sizes: no sheet')
        scale = RULES['shapes'][family]['px_per_pt'] * times
        boxes = cards(json.loads((LAYOUTS / f'{MOMENT}_{family}.json').read_text())['elements'])
        d = np.abs(np.asarray(stills[0]).astype(np.int16) - np.asarray(stills[1]).astype(np.int16)).max(axis=2)
        if not d.any(): raise SystemExit(f'{name}: the two stills are EQUAL: no sheet')
        in_cards, in_corners = np.zeros(d.shape, bool), np.zeros(d.shape, bool)
        for x, y, w, h, corner in boxes:
            x0, y0, x1, y1 = int(x * scale), int(y * scale), math.ceil((x + w) * scale), math.ceil((y + h) * scale)
            in_cards[y0:y1, x0:x1] = True
            c = math.ceil(corner * scale)
            for cx, cy in ((x0, y0), (x1 - c, y0), (x0, y1 - c), (x1 - c, y1 - c)): in_corners[cy:cy + c, cx:cx + c] = True
        outside = int((d[~in_cards] > 0).sum())
        if outside: raise SystemExit(f'{name}: {outside} px differ outside the cards: no sheet')
        corner_d, band_d = d[in_corners], d[in_cards & ~in_corners]
        x, y, w, h, corner = boxes[0]
        c = math.ceil(corner * scale)
        one = (int(x * scale) - ROOM, int(y * scale) - ROOM, math.ceil((x + w) * scale) + ROOM, math.ceil((y + h) * scale) + ROOM)
        told.append(f'{name}: {len(boxes)} cards, the first {w * scale:g} x {h * scale:g} px, its corner {corner * scale:g} px; the two stills differ in {int((d > 0).sum()):,} px, 0 outside the cards: '
                    f'{int((corner_d > 0).sum()):,} in the cards\' corners, by {int(corner_d.max())} levels of 255 at most ({int((corner_d > 40).sum()):,} px by more than 40: where the parchment stood outside the outline); '
                    f'{int((band_d > 0).sum()):,} elsewhere in the cards, by {int(band_d.max())} levels at most ({int((band_d > 8).sum()):,} px by more than 8: the parchment\'s grain a few px along, and the soft dark edge gone in with the floor)')
        rows.append((name, one, c, stills, times))
    for line in told: print(line)

    f_title, f_text, f_small = font(34), font(22), font(20)
    gap = 24
    n = len(COLUMNS)
    width = max(max(n * (r[1][2] - r[1][0]) + (n - 1) * gap for r in rows), max(n * 4 * (r[2] + 2 * ROOM) * (LARGE if r[4] == 1 else LARGE // r[4]) + (n * 4 - 1) * gap for r in rows)) + 2 * PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for w in words.split(' '):
            t = (line + ' ' + w).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = w
        return lines + [line]
    lines = [(l, f_title, INK) for l in wrapped('A CARD OF THE LEVEL UP HAND: THE PARCHMENT AS IT STOOD, OUTSIDE THE CUT CORNERS OF ITS FRAME, AND BEGUN WHERE THE CORNERS END. NOT APPROVED: working pictures.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'The carried moment level_up/{MOMENT}, drawn by the game\'s own composer and painter. (1) AS IT STOOD: the source of {head} before the cure, the floor of {PART} begun {floor["record_pt"]} pt in from the frame\'s edge (the record\'s). (2) CURED: the same with the cure, the floor begun {floor["floor_inset_pt"]} pt in: the least at which no px of it lies outside the frame\'s outline on the picture ({floor["shows_px"]} px stood outside; the least is {floor["least_px"]} px, the frame\'s band reaches {floor["band_px"]} px, so the floor still lies under the band). No picture is changed and nothing else of the row.', f_text)]
    lines += [(l, f_text, INK) for l in wrapped('MEASURED by the script before it wrote: in every window the two stills differ, and no px differs outside the cards.', f_text)]
    for t in told: lines += [(l, f_text, SOFT) for l in wrapped(t + '.', f_text)]
    foot = [l for words in ('Each window: the first card at true size, (1) left and (2) right; under it the card\'s four corners (top left, top right, bottom left, bottom right) enlarged, (1) the four on the left and (2) the four on the right. WHAT ELSE DIFFERS, on nearly every px of the parchment: the painter crops the parchment\'s picture by the floor\'s place, so the same parchment lies a few px along; and the soft dark edge keeps its width and goes in with the floor.',
                            'The last row is none of the four windows: the film\'s wide window, where the squares were first seen.', STATUS) for l in wrapped(words, f_small)]
    height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16
    for _, one, c, _, times in rows:
        height += 30 + (one[3] - one[1]) + 12 + (c + 2 * ROOM) * (LARGE if times == 1 else LARGE // times) + 26
    height += len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    y += 16
    for name, one, c, stills, times in rows:
        by = LARGE if times == 1 else LARGE // times
        dr.text((PAD, y), f'{name}. The first card at true size, LEFT (1) as it stood, RIGHT (2) cured; under it its four corners at {by * 100} percent, (1) then (2).', font=f_small, fill=INK)
        y += 30
        x = PAD
        for im in stills:
            pic = im.crop(one)
            sheet.paste(pic, (x, y)); dr.rectangle([x - 1, y - 1, x + pic.width, y + pic.height], outline=RULE)
            x += pic.width + gap
        y += one[3] - one[1] + 12
        x = PAD
        side = c + 2 * ROOM
        for im in stills:
            for cx, cy in ((one[0], one[1]), (one[2] - side, one[1]), (one[0], one[3] - side), (one[2] - side, one[3] - side)):
                pic = im.crop((cx, cy, cx + side, cy + side)).resize((side * by, side * by), Image.NEAREST)
                sheet.paste(pic, (x, y)); dr.rectangle([x - 1, y - 1, x + pic.width, y + pic.height], outline=RULE)
                x += pic.width + gap
        y += side * by + 26
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - a card of the Level up hand with its parchment as it stood and begun where the cut corners of its frame end, the four windows at true size and the corners at {LARGE * 100} percent, not approved, {short} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=92, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) == 3: main(sys.argv[1], sys.argv[2])
    else: raise SystemExit(__doc__)
