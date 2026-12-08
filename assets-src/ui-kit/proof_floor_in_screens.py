#!/usr/bin/env python3
"""THE FLOOR STAYS UNDER ITS FRAME (KIT 112): ONE CORNER OF A CARD ON EVERY OTHER SCREEN THAT LAYS THE FRAME, FOR THE LEAD'S LOOK.

The lead's order of Dec 7, 2026, 9:35 PM MT: "ONE sheet of one corner of that frame on each of the eight other
screens you named (banish_confirm, buy_confirm, evolution, fusion, kit_swatch, outfitter, store,
teach_captions), computer and upright phone, at true size and enlarged".

WHICH SCREENS: this script READS the carried files itself and shows every screen but level_up of which an
element's `part` is the frame. It names on the sheet the screens of the order that it does not find so, and dies
if it finds one that the order did not name.

TWO STATES of each, the carried moment drawn by the game's own composer and painter:
  (1) AS IT STOOD: the source of the head with the pack's register.json and pack.json as KIT 111 held them (the
      one number at the record's).
  (2) CURED: the source of the head.

  git show <KIT 111>:public/assets/ui/kit/register.json > public/assets/ui/kit/register.json   (and pack.json)
  node tests/world/kit/stills.mjs --source --out out/work/tan/before_more <screen>/<moment> ...
  git checkout -- public/assets/ui/kit/register.json public/assets/ui/pack.json
  node tests/world/kit/stills.mjs --source --out out/work/tan/after_more <screen>/<moment> ...
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_floor_in_screens.py "<the head, in words>" "<the head, short, for the file's name>"

NO SIZE OF THE GAME IS TYPED: a card's box, its turn and its corner are the carried file's, the px a unit the
rules' (src/data/ui/rules.json). IT PROVES BEFORE IT WRITES, for every row: the two stills differ, and they
differ in the corner that is shown; it says how many px and by how many levels. Reads no clock and no random
number. Needs Pillow and numpy.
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
LAYOUTS = ROOT / 'src/ui/layouts'
SHOWN_BEFORE = 'level_up'      # the screen of KIT 112's first sheet
ORDERED = ['banish_confirm', 'buy_confirm', 'evolution', 'fusion', 'kit_swatch', 'outfitter', 'store', 'teach_captions']   # the lead's order, word for word
# The moment shown of a screen: the first of its carried moments, by name, that lays the part and is no trial (`not_approved`).
WINDOWS = [('computer', 'wide', 'the computer, 1920 x 1080'), ('upright_phone', 'phoneUpright', 'the upright phone, 1179 x 2556')]
COLUMNS = [('before_more', 'AS IT STOOD'), ('after_more', 'CURED')]
LARGE = 8          # times a px is drawn in the large cut (MINE, the sheet's alone)
ROOM = 6           # px of the still shown about the corner in the large cut (MINE, the sheet's alone)
TRUE = 220         # px a side of the cut at true size (MINE, the sheet's alone)
TRUE_IN = 70       # px from the corner to that cut's middle, along the card's own sides (MINE, the sheet's alone)
SEEN = 40          # levels of 255 over which a px is counted as plainly other (MINE, the sheet's alone: the first sheet's)


def lays(elements):
    """The elements that name the part: (the box from the page's corner, the corner's side, the turns that hold it: degrees and the middle turned about)."""
    found = []

    def walk(el, ox, oy, turns):
        b = el.get('box', [0, 0, 0, 0])
        x, y = ox + b[0], oy + b[1]
        if 'rotate' in el: turns = turns + [(el['rotate'], x + b[2] / 2, y + b[3] / 2)]
        if el.get('part') == PART: found.append((x, y, b[2], b[3], el.get('slice_pt', REGISTER['parts'][PART]['slice_pt']), turns))
        for child in el.get('children', []): walk(child, x, y, turns)
    for el in elements: walk(el, 0, 0, [])
    return found


def placed(px, py, turns):
    """A point of the layout where the turns put it (the canvas's turn: clockwise on the screen for a number over nought)."""
    for deg, cx, cy in reversed(turns):
        a = math.radians(deg)
        dx, dy = px - cx, py - cy
        px, py = cx + dx * math.cos(a) - dy * math.sin(a), cy + dx * math.sin(a) + dy * math.cos(a)
    return px, py


def screens():
    """Every screen but the first sheet's whose carried files lay the part, with the moment shown."""
    out = {}
    for folder in sorted(p for p in LAYOUTS.iterdir() if p.is_dir() and p.name != SHOWN_BEFORE):
        for f in sorted(folder.glob('*_computer.json')):
            if 'not_approved' in f.name: continue
            if lays(json.loads(f.read_text()).get('elements', [])):
                out[folder.name] = f.name[:-len('_computer.json')]
                break
    return out


def cut(im, mx, my, side):
    x, y = round(mx - side / 2), round(my - side / 2)
    return im.crop((x, y, x + side, y + side))


def main(head, short):
    row, floor = REGISTER['parts'][PART], FLOORS['rows'][PART]
    if row['floor_inset_pt'] != floor['floor_inset_pt'] or floor['from'] != 'picture': raise SystemExit(f'{PART}: the register of this tree does not hold the cure: no sheet')
    found = screens()
    more = [s for s in found if s not in ORDERED]
    if more: raise SystemExit(f'screens that lay {PART} and were not in the order: {more}: no sheet')
    not_laid = [s for s in ORDERED if s not in found]
    rows, told = [], []
    for screen, moment in found.items():
        for family, word, name in WINDOWS:
            file = LAYOUTS / screen / f'{moment}_{family}.json'
            if not file.exists():
                told.append(f'{screen}/{moment}, {name}: NO FILE of this window is carried: not shown')
                continue
            stills = [Image.open(WORK / which / screen / f'{moment}_{word}.png').convert('RGB') for which, _ in COLUMNS]
            if stills[0].size != stills[1].size: raise SystemExit(f'{screen}, {name}: the two stills are of two sizes: no sheet')
            scale = RULES['shapes'][family]['px_per_pt']
            boxes = lays(json.loads(file.read_text())['elements'])
            d = np.abs(np.asarray(stills[0]).astype(np.int16) - np.asarray(stills[1]).astype(np.int16)).max(axis=2)
            if not d.any(): raise SystemExit(f'{screen}, {name}: the two stills are EQUAL: no sheet')
            mask = Image.new('L', stills[0].size, 0)
            for x, y, w, h, _, turns in boxes:
                ImageDraw.Draw(mask).polygon([tuple(v * scale for v in placed(px, py, turns)) for px, py in ((x, y), (x + w, y), (x + w, y + h), (x, y + h))], fill=255)
            outside = int((d[np.asarray(mask) == 0] > 0).sum())
            x, y, w, h, corner, turns = boxes[0]
            deg = sum(t[0] for t in turns)
            c = math.ceil(corner * scale)
            side = math.ceil((c + 2 * ROOM) * (abs(math.sin(math.radians(deg))) + abs(math.cos(math.radians(deg)))))
            large_at = [v * scale for v in placed(x + corner / 2, y + corner / 2, turns)]
            true_at = [v * scale for v in placed(x + TRUE_IN / scale, y + TRUE_IN / scale, turns)]
            lx, ly = round(large_at[0] - side / 2), round(large_at[1] - side / 2)
            shown = d[ly:ly + side, lx:lx + side]
            if not (shown > SEEN).any(): raise SystemExit(f'{screen}, {name}: the two stills do not differ by more than {SEEN} levels in the corner shown: no sheet')
            told.append(f'{screen}/{moment}, {name}: {len(boxes)} cards, the first {w * scale:g} x {h * scale:g} px' + (f', turned {deg:g} degrees' if deg else '') + f', its corner {corner * scale:g} px; '
                        f'the two stills differ in {int((d > 0).sum()):,} px, {outside:,} outside the cards; in the corner shown {int((shown > 0).sum()):,} px differ, by {int(shown.max())} levels of 255 at most ({int((shown > SEEN).sum()):,} px by more than {SEEN})')
            rows.append((f'{screen}/{moment}, {name}', stills, true_at, large_at, side))
    for line in told: print(line)
    if not_laid: print(f'NOT LAID: {not_laid}')

    f_title, f_text, f_small = font(34), font(22), font(20)
    gap = 24
    n = len(COLUMNS)
    width = n * TRUE + n * max(r[4] for r in rows) * LARGE + (2 * n - 1) * gap + 2 * PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for w in words.split(' '):
            t = (line + ' ' + w).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = w
        return lines + [line]
    lines = [(l, f_title, INK) for l in wrapped('ONE CORNER OF A CARD ON EVERY OTHER SCREEN THAT LAYS THE FRAME: THE PARCHMENT AS IT STOOD AND BEGUN WHERE THE CUT CORNERS END. NOT APPROVED: working pictures.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'Each row a carried moment, drawn by the game\'s own composer and painter; the top left corner of its first card. (1) AS IT STOOD: the source of {head} with the pack\'s register as KIT 111 held it, the floor of {PART} begun {floor["record_pt"]} pt in (the record\'s). (2) CURED: the source of {head}, the floor begun {floor["floor_inset_pt"]} pt in. Each row: (1) and (2) at true size, then (1) and (2) at {LARGE * 100} percent.', f_text)]
    lines += [(l, f_text, INK) for l in wrapped(f'MEASURED by the script before it wrote: in every row the two stills differ, and they differ by more than {SEEN} levels of 255 in the corner that is shown.', f_text)]
    if not_laid: lines += [(l, f_text, INK) for l in wrapped(f'NOT ON THIS SHEET, READ by this script in the carried files: {", ".join(not_laid)} lay no element whose part is {PART}. The builder\'s list of nine screens in KIT 112\'s block was wrong for these: their files hold the look\'s name `card_frame_default`, not the part.', f_text)]
    for t in told: lines += [(l, f_text, SOFT) for l in wrapped(t + '.', f_text)]
    foot = [l for l in wrapped(STATUS, f_small)]
    height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16
    for r in rows: height += 30 + max(TRUE, r[4] * LARGE) + 26
    height += len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    y += 16
    for name, stills, true_at, large_at, side in rows:
        dr.text((PAD, y), f'{name}. (1) as it stood, (2) cured, at true size; (1), (2) at {LARGE * 100} percent.', font=f_small, fill=INK)
        y += 30
        x = PAD
        for im in stills:
            pic = cut(im, true_at[0], true_at[1], TRUE)
            sheet.paste(pic, (x, y)); dr.rectangle([x - 1, y - 1, x + pic.width, y + pic.height], outline=RULE)
            x += pic.width + gap
        for im in stills:
            pic = cut(im, large_at[0], large_at[1], side).resize((side * LARGE, side * LARGE), Image.NEAREST)
            sheet.paste(pic, (x, y)); dr.rectangle([x - 1, y - 1, x + pic.width, y + pic.height], outline=RULE)
            x += pic.width + gap
        y += max(TRUE, side * LARGE) + 26
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - one corner of a card on every other screen that lays the frame, as it stood and cured, computer and upright phone at true size and at {LARGE * 100} percent, not approved, {short} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=92, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) == 3: main(sys.argv[1], sys.argv[2])
    else: raise SystemExit(__doc__)
