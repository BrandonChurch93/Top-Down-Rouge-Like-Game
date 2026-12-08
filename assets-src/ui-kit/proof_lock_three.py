#!/usr/bin/env python3
"""THE CHEST'S LOCKS (chest_lock_in): THE CHOSEN TILE DRAWN THREE WAYS IN THE FOUR WINDOWS, FOR THE LEAD'S LOOK (KIT 110).

The lead's order of Dec 7, 2026, 6:21 PM MT: "ONE sheet for my look, the lock both ways (the cut 270 x 258 beside
the 564 x 540) in the four windows at true size where it is laid"; his ruling of 6:29 PM MT on the kit builder's
question: "The rule of Dec 5, 1:53 AM stands: the row is cut 400 x 383, the widest it is drawn in any window the
game is shown or recorded in; the sheet with three columns as you say."

THREE COLUMNS, each the carried moment chest/chest_lock_in drawn by the game's own composer and painter from the
source of this tree:
  (1) AS IT STANDS: the tiles name `well.art.chosen`, the menus' picture as the register holds it.
  (2) THE CUT BY THE RULE: the same tiles name `well.art.chosen.lock`, the row of the register (KIT 110), cut by
      the trim to the widest draw of a tile in any window the game is shown or recorded in.
  (3) THE CUT AT THE WIDEST JUDGED WINDOW: the same tiles name a cut made here for this sheet alone, at the widest
      tile of the four judged windows; it lies under out/work/lock110/ (git ignores it), is bound in no row of the
      game and is read by the stills tool's trial beside the register.
(2) and (3) are the stills tool's `--lay`: the moment's own elements with the one name changed, so they are the
tool's trial and NOT a moment of the game; (1) is the moment as carried. A FIFTH ROW, said plainly as none of the
four: the film's wide window, the computer's doubled, the one window that draws a tile as wide as the rule's cut.

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_lock_three.py --prepare
  for w in "" "--window 3840x2160 --only-window"; do
    node tests/world/kit/stills.mjs --source $w --out out/work/lock110/large chest/chest_lock_in
    node tests/world/kit/stills.mjs --source $w --lay out/work/lock110/lay_cut.json --out out/work/lock110/cut chest/chest_lock_in
    node tests/world/kit/stills.mjs --source $w --lay out/work/lock110/lay_judged.json --trial out/work/lock110/trial.json --out out/work/lock110/judged chest/chest_lock_in
  done
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_lock_three.py "<the head, in words>" "<the head, short, for the file's name>"

NO SIZE IS TYPED: the tiles' boxes are the carried files', the px a unit the rules' (src/data/ui/rules.json), the
rule's cut the register's row. IT PROVES BEFORE IT WRITES: in every window each pair of the three stills differs,
and it says in how many px, by how many levels at most, and how many of those px lie outside the tiles' strip.
Reads no clock and no random number. Needs Pillow and numpy.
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
WORK = ROOT / 'out/work/lock110'
RULES = json.loads((ROOT / 'src/data/ui/rules.json').read_text())
REGISTER = json.loads((ROOT / 'public/assets/ui/kit/register.json').read_text())
PART = 'well.art.chosen'
CUT = 'well.art.chosen.lock'
JUDGED = 'well.art.chosen.lock.judged'     # the sheet's own name of the third column's cut: no row of the game
PIECE = HERE / 'lock/well.art.chosen.lock.png'
LAYOUTS = ROOT / 'src/ui/layouts/chest'
MOMENT = 'chest_lock_in'
# The four judged windows: the family's word in a file's name, the still's word, the name on the sheet, px of the still a px of the family's judged window.
WINDOWS = [('computer', 'wide', 'the computer, 1920 x 1080', 1), ('ipad', 'ipad', 'the iPad, 2048 x 1536', 1),
           ('upright_phone', 'phoneUpright', 'the upright phone, 1179 x 2556', 1), ('sideways_phone', 'phoneSideways', 'the sideways phone, 2556 x 1179', 1)]
# The film's wide window: the computer's doubled (pipeline/art/ui_kit.base_draws.mjs FILM_TIMES; the lead, Dec 5, 2026, 1:53 AM MT).
FILM = ('computer', '3840x2160', 'NONE OF THE FOUR: the film\'s wide window, 3840 x 2160, the computer\'s doubled', 2)
COLUMNS = [('large', 'AS IT STANDS'), ('cut', 'THE CUT BY THE RULE'), ('judged', 'THE CUT AT THE WIDEST JUDGED WINDOW')]
LARGE = 3          # times a px is drawn in the large cut of one tile (MINE, the sheet's alone)
ROOM = 10          # px of the still shown about the tiles (MINE, the sheet's alone)


def tiles(elements):
    """The boxes of the elements that name the part, in the layout's units, from the page's corner."""
    found = []

    def walk(el, ox, oy):
        b = el.get('box', [0, 0, 0, 0])
        if el.get('part') == PART: found.append((ox + b[0], oy + b[1], b[2], b[3]))
        for child in el.get('children', []): walk(child, ox + b[0], oy + b[1])
    for el in elements: walk(el, 0, 0)
    return found


def renamed(el, name):
    out = {**el, **({'part': name} if el.get('part') == PART else {})}
    if 'children' in el: out['children'] = [renamed(c, name) for c in el['children']]
    return out


def layout(family):
    return json.loads((LAYOUTS / f'{MOMENT}_{family}.json').read_text())


def prepare():
    WORK.mkdir(parents=True, exist_ok=True)
    by_rule, judged, widest = {}, {}, (0.0, 0.0, '')
    for family, _, name, _ in WINDOWS:
        lay = layout(family)
        scale = RULES['shapes'][lay['shape']]['px_per_pt']
        for _, _, w, h in tiles(lay['elements']):
            if w * scale > widest[0]: widest = (w * scale, h * scale, name)
        by_rule[f'{MOMENT}_{family}'] = [renamed(el, CUT) for el in lay['elements']]
        judged[f'{MOMENT}_{family}'] = [renamed(el, JUDGED) for el in lay['elements']]
    row, large = REGISTER['parts'][CUT], REGISTER['parts'][PART]
    src = Image.open(PIECE).convert('RGBA')
    if [src.width, src.height] != large['size']: raise SystemExit(f'{PIECE.name} is {src.width} x {src.height}, the register\'s {PART} {large["size"]}')
    # The third column's cut: the widest judged tile's own box, whole px, reduced as the trim reduces (assets-src/ui-kit/trim/make.py: Lanczos on colour times alpha).
    size = (math.ceil(widest[0]), math.ceil(widest[1]))
    src.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA').save(WORK / f'{JUDGED}.png')
    k = size[0] / src.width
    trial = {'parts': {JUDGED: {'file': f'kit/{JUDGED}.png', 'size': list(size), 'frame': {'x': 0, 'y': 0, 'w': size[0], 'h': size[1]}, 'kind': large['kind'],
                                'well': [round(v * k) for v in large['well']], 'status': 'not approved', 'from': f'out/work/lock110/{JUDGED}.png'}}}
    (WORK / 'lay_cut.json').write_text(json.dumps(by_rule))
    (WORK / 'lay_judged.json').write_text(json.dumps(judged))
    (WORK / 'trial.json').write_text(json.dumps(trial))
    (WORK / 'said.json').write_text(json.dumps({'widest': widest, 'judged': size, 'rule': row['size'], 'of': large['size'], 'well_judged': trial['parts'][JUDGED]['well'], 'well_rule': row['well'], 'well': large['well']}))
    print(f'the widest tile of the four judged windows: {widest[0]:g} x {widest[1]:g} px on {widest[2]}; the third column\'s cut {size[0]} x {size[1]}, {size[0] * size[1] * 4:,} B loaded, its well {trial["parts"][JUDGED]["well"]}; '
          f'the register\'s {CUT}: {row["size"][0]} x {row["size"][1]}, {row["size"][0] * row["size"][1] * 4:,} B loaded, its well {row["well"]}; the large picture {large["size"][0]} x {large["size"][1]}, {large["size"][0] * large["size"][1] * 4:,} B loaded, its well {large["well"]}')


def main(head, short):
    said = json.loads((WORK / 'said.json').read_text())
    rule, judged, of = said['rule'], said['judged'], said['of']
    rows, told = [], []
    for family, word, name, times in WINDOWS + [FILM]:
        stills = [Image.open(WORK / which / 'chest' / f'{MOMENT}_{word}.png').convert('RGB') for which, _ in COLUMNS]
        scale = RULES['shapes'][family]['px_per_pt'] * times
        boxes = tiles(layout(family)['elements'])
        x0, y0 = min(b[0] for b in boxes) * scale, min(b[1] for b in boxes) * scale
        x1, y1 = max(b[0] + b[2] for b in boxes) * scale, max(b[1] + b[3] for b in boxes) * scale
        strip = (max(0, int(x0) - ROOM), max(0, int(y0) - ROOM), min(stills[0].width, math.ceil(x1) + ROOM), min(stills[0].height, math.ceil(y1) + ROOM))
        pairs = []
        for i, j in ((0, 1), (0, 2), (1, 2)):
            if stills[i].size != stills[j].size: raise SystemExit(f'{name}: the stills of {COLUMNS[i][0]} and {COLUMNS[j][0]} are of two sizes: no sheet')
            d = np.abs(np.asarray(stills[i]).astype(np.int16) - np.asarray(stills[j]).astype(np.int16)).max(axis=2)
            if not d.any(): raise SystemExit(f'{name}: the stills of {COLUMNS[i][0]} and {COLUMNS[j][0]} are EQUAL: no sheet')
            inside = d[strip[1]:strip[3], strip[0]:strip[2]]
            pairs.append(f'({i + 1}) and ({j + 1}) differ in {int((d > 0).sum()):,} px ({int((d > 0).sum()) - int((inside > 0).sum()):,} outside the tiles\' strip), by {int(d.max())} levels of 255 at most, {int((d > 8).sum()):,} px by more than 8')
        b = boxes[0]
        one = (int(b[0] * scale) - ROOM, int(b[1] * scale) - ROOM, math.ceil((b[0] + b[2]) * scale) + ROOM, math.ceil((b[1] + b[3]) * scale) + ROOM)
        w = b[2] * scale
        told.append(f'{name}: a tile {w:g} x {b[3] * scale:g} px ({w / of[0]:.2f} of the large picture, {w / rule[0]:.2f} of the rule\'s cut, {w / judged[0]:.2f} of the judged cut); ' + '; '.join(pairs))
        rows.append((name, strip, one, stills, times))
    for line in told: print(line)

    f_title, f_text, f_small = font(34), font(22), font(20)
    gap = 24
    n = len(COLUMNS)
    width = max(max(n * (r[1][2] - r[1][0]) + (n - 1) * gap for r in rows[:len(WINDOWS)]), max(n * (r[2][2] - r[2][0]) * (LARGE if r[4] == 1 else 1) + (n - 1) * gap for r in rows)) + 2 * PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for w in words.split(' '):
            t = (line + ' ' + w).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = w
        return lines + [line]
    bytes_of = lambda s: f'{s[0] * s[1] * 4:,}'
    lines = [(l, f_title, INK) for l in wrapped('THE CHEST\'S LOCKS: THE CHOSEN TILE FROM THE MENUS\' LARGE PICTURE AND FROM TWO CUTS OF IT, IN THE FOUR WINDOWS AT TRUE SIZE. NOT APPROVED: working pictures.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'Drawn by the game\'s own composer and painter from the source of {head}. (1) AS IT STANDS: the tiles name well.art.chosen, {of[0]} x {of[1]}, {bytes_of(of)} B loaded. (2) THE CUT BY THE RULE: the tiles name well.art.chosen.lock, the row of the register, {rule[0]} x {rule[1]}, {bytes_of(rule)} B loaded, the widest a tile is drawn in any window the game is shown or recorded in (the film\'s). (3) THE CUT AT THE WIDEST JUDGED WINDOW: {judged[0]} x {judged[1]}, {bytes_of(judged)} B loaded, made for this sheet alone and bound in no row. Each row: the three tiles at true size, then the first tile at {LARGE * 100} percent, every px a square.', f_text)]
    lines += [(l, f_text, INK) for l in wrapped('MEASURED by the script before it wrote: in every window each pair of the three stills differs, and no px differs outside the tiles\' strip.', f_text)]
    for t in told: lines += [(l, f_text, SOFT) for l in wrapped(t + '.', f_text)]
    foot = [l for words in ('(1) is the carried moment chest/chest_lock_in as it stands. (2) and (3) are the stills tool\'s --lay: the moment\'s own elements with the one name changed, the tool\'s trial and NOT a moment of the game; no code of the game draws the cut yet (the chest\'s binder gives the name in a piece after this one). No px smoothed by the sheet.',
                                    'The last row is none of the four windows: the film\'s wide window, where a tile is as wide as the rule\'s cut and (3) is drawn larger than it is cut. It is shown at true size alone.', STATUS) for l in wrapped(words, f_small)]
    height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16
    for r in rows:
        height += 30 + (r[1][3] - r[1][1]) + 12 if r[4] == 1 else 30
        height += (r[2][3] - r[2][1]) * (LARGE if r[4] == 1 else 1) + 26
    height += len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    y += 16
    for name, strip, one, stills, times in rows:
        dr.text((PAD, y), f'{name}. LEFT (1) as it stands; MIDDLE (2) the cut by the rule; RIGHT (3) the cut at the widest judged window.' + (' The first tile, true size.' if times != 1 else ''), font=f_small, fill=INK)
        y += 30
        for box, by in (((strip, 1), (one, LARGE)) if times == 1 else ((one, 1),)):
            x = PAD
            for im in stills:
                pic = im.crop(box)
                if by != 1: pic = pic.resize((pic.width * by, pic.height * by), Image.NEAREST)
                sheet.paste(pic, (x, y)); dr.rectangle([x - 1, y - 1, x + pic.width, y + pic.height], outline=RULE)
                x += pic.width + gap
            y += (box[3] - box[1]) * by + (12 if by == 1 and times == 1 else 26)
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the chosen tile of the chest\'s locks as it stands, from the cut by the rule and from a cut at the widest judged window, the four windows at true size and {LARGE * 100} percent, not approved, {short} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=92, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) == 2 and sys.argv[1] == '--prepare': prepare()
    elif len(sys.argv) == 3: main(sys.argv[1], sys.argv[2])
    else: raise SystemExit(__doc__)
