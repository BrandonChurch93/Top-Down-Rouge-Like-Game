#!/usr/bin/env python3
"""THE SAVED RUN'S LAND ON ITS CARD AND ON ITS PANEL, A LAND PAST THE FIRST, IN THE FOUR WINDOWS, BEFORE AND AFTER
(KIT 134; the keeper's O2616). Before: no pack held `picture.<the land's code>` for any land but the first, so the
page left the place its bare plate. After: the kit holds the approved key picture of each such land, reduced once to
the largest draw of the place (assets-src/ui-kit/lands/make.py).

NO MOMENT OF THE GAME SHOWS A RUN SAVED IN ANOTHER LAND (the fixtures save one in the first land alone, and a moment
opened from outside is the carried file as it lies), so the stills are the tool's trial, NOT a moment of the game:
the game's own composer and painter, served from the source, draw the carried file with the ONE change the binder
makes for a saved run (src/ui/binders/resume_panel.ts `showLand`: the land's code in the name of the place and in
its picture). The land's name beside the picture is the file's own and is left as it lies.

  python3 assets-src/ui-kit/proof_lands.py --lay <the land's code> out/work/lay_land.json
  git checkout --detach <the red's commit>
  node tests/world/kit/stills.mjs --source --lay out/work/lay_land.json --out out/work/stills/lands-old main_menu/saved resume_panel/panel
  git checkout <the branch>
  node tests/world/kit/stills.mjs --source --lay out/work/lay_land.json --out out/work/stills/lands-new main_menu/saved resume_panel/panel
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_lands.py <the land's code> "<the head, in words>" "<the head, short, for the file's name>"

IT PROVES BEFORE IT WRITES: at every place of every window the two stills differ inside the picture's box, and it
says in how many px there and how many outside. The places are read from the carried files by the names the binder
reads (not typed); the px of a unit is the rules' own word for the file's shape. Every px of a still is the window's
own; a place is shown at its own size. The seven copies below are the files as they ship, px for px. Reads no clock
and no random number. Needs Pillow and numpy.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
OLD, NEW = ROOT / 'out/work/stills/lands-old', ROOT / 'out/work/stills/lands-new'
LAYOUTS = ROOT / 'src/ui/layouts'
# The moments drawn: the screen, the moment, what the sheet calls it.
MOMENTS = [('main_menu', 'saved', 'the Main Menu with a saved run'), ('resume_panel', 'panel', 'the panel of the saved run')]
# The four judged windows (config/showcase.json): the still's word, the family of the carried file, the name on the sheet.
WINDOWS = [('wide', 'computer', 'the computer, 1920 x 1080'), ('ipad', 'ipad', 'the iPad, 2048 x 1536'),
           ('phoneUpright', 'upright_phone', 'the upright phone, 1179 x 2556'), ('phoneSideways', 'sideways_phone', 'the sideways phone, 2556 x 1179')]
# The names the binder reads (src/ui/binders/resume_panel.ts `LAND_PICTURE`).
CARD = re.compile(r'^((?:tile )?(?:saved run|Resume card) picture, )([^ ]+)(.*)$')
FILE = re.compile(r'[^/]+(?=\.[^./]+$)')
RULES = json.loads((ROOT / 'src/data/ui/rules.json').read_text())
ROOM = 24          # px of the still shown about a place (MINE, the sheet's alone)
GAP = 24           # px between two pictures of the sheet (MINE, the sheet's alone)


def shown(layout, code):
    """The file's elements as the binder leaves them for a run saved in that land; and how many pictures it named."""
    named = 0

    def walk(el):
        nonlocal named
        m = CARD.match(el.get('name', ''))
        if m:
            el['name'] = f'{m.group(1)}{code}{m.group(3)}'
            if 'picture' in el:
                el['picture'] = FILE.sub(code, el['picture']); named += 1
        for child in el.get('children', []): walk(child)
    for el in layout['elements']: walk(el)
    return layout['elements'], named


def lay(code, out):
    """The file `stills.mjs --lay` reads: every drawn moment's elements with the land's code in the place."""
    laid, named = {}, 0
    for screen, moment, _ in MOMENTS:
        for _, family, _ in WINDOWS:
            key = f'{moment}_{family}'
            if key in laid: raise SystemExit(f'{key}: two files of that name')
            laid[key], n = shown(json.loads((LAYOUTS / screen / f'{key}.json').read_text()), code)
            if n == 0: raise SystemExit(f'{screen}/{key}: no place of the saved run\'s land')
            named += n
    Path(out).write_text(json.dumps(laid))
    print(f'{out}: {len(laid)} files, {named} pictures named for {code}')


def places(layout):
    """The box of every picture of the saved run's land, in the file's units from the window's corner, with its name."""
    found = []

    def walk(el, ox, oy):
        b = el.get('box', [0, 0, 0, 0])
        here = (ox + b[0], oy + b[1], b[2], b[3])
        if CARD.match(el.get('name', '')) and 'picture' in el: found.append((el['name'], here))
        for child in el.get('children', []): walk(child, here[0], here[1])
    for el in layout['elements']: walk(el, 0, 0)
    return found


def main(code, head, short):
    lands = json.loads((HERE / 'lands/lands.json').read_text())['lands']
    name_of = {l['code']: l['name'] for l in json.loads((ROOT / 'src/data/levels.json').read_text())['lands']}
    rows, said = [], []
    for screen, moment, what in MOMENTS:
        for word, family, window in WINDOWS:
            old, new = (Image.open(d / screen / f'{moment}_{word}.png').convert('RGB') for d in (OLD, NEW))
            if old.size != new.size: raise SystemExit(f'{screen}/{moment} {window}: the stills are of two sizes')
            layout = json.loads((LAYOUTS / screen / f'{moment}_{family}.json').read_text())
            scale = RULES['shapes'][layout['shape']]['px_per_pt']
            d = np.abs(np.asarray(old).astype(np.int16) - np.asarray(new).astype(np.int16)).max(axis=2) > 0
            if not d.any(): raise SystemExit(f'{screen}/{moment} {window}: the two stills are EQUAL: no sheet')
            # The file as the binder leaves it, so that a place is called by the name it then has.
            found = places({'elements': shown(layout, code)[0]})
            edges = [(int(np.floor(b[0] * scale)), int(np.floor(b[1] * scale)), int(np.ceil((b[0] + b[2]) * scale)), int(np.ceil((b[1] + b[3]) * scale))) for _, b in found]
            every = np.zeros(d.shape, dtype=bool)
            for x0, y0, x1, y1 in edges: every[y0:y1, x0:x1] = True
            for i, (name, box) in enumerate(found):
                x0, y0, x1, y1 = edges[i]
                # What differs in this box and in no other place's: a place another lies over (the card behind the open panel) shows nothing of its own.
                others = np.zeros(d.shape, dtype=bool)
                for j, (ox0, oy0, ox1, oy1) in enumerate(edges):
                    if j != i: others[oy0:oy1, ox0:ox1] = True
                own = int((d & ~others)[y0:y1, x0:x1].sum())
                if own == 0: said.append(f'{what}, {window}, "{name}": 0 px of its own differ in its box (the panel lies over it)'); continue
                cut = (max(0, x0 - ROOM), max(0, y0 - ROOM), min(old.width, x1 + ROOM), min(old.height, y1 + ROOM))
                rows.append((f'{what}, {window}: "{name}", its box {box[2]:g} x {box[3]:g} units, {scale:g} px a unit, {x1 - x0} x {y1 - y0} px', cut, old, new))
                said.append(f'{what}, {window}, "{name}": {int(d[y0:y1, x0:x1].sum()):,} of {(x1 - x0) * (y1 - y0):,} px differ in its box')
            if not (d & every).any(): raise SystemExit(f'{screen}/{moment} {window}: the stills differ in no place of the land\'s picture: no sheet')
            said.append(f'{what}, {window}: {int((d & ~every).sum()):,} px differ outside every such box')
    for line in said: print(line)

    copies = [(n, Image.open(HERE / 'lands' / n).convert('RGB'), row) for n, row in sorted(lands.items())]
    f_title, f_text, f_small = font(34), font(22), font(20)
    per_row = 4
    width = max(max(2 * (r[1][2] - r[1][0]) + GAP for r in rows), per_row * max(c[1].width for c in copies) + (per_row - 1) * GAP) + 2 * PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for w in words.split(' '):
            t = (line + ' ' + w).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = w
        return lines + [line]
    lines = [(l, f_title, INK) for l in wrapped(f'THE SAVED RUN\'S LAND ON ITS CARD AND ON ITS PANEL, A LAND PAST THE FIRST ({code}, {name_of[code]}), IN THE FOUR WINDOWS, BEFORE AND AFTER. NOT APPROVED: a working picture.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'Drawn by the game\'s composer and painter from the source of {head}. THE TOOL\'S TRIAL, NOT A MOMENT OF THE GAME: no moment of the game shows a run saved in another land, so the carried file is drawn with the one change the binder makes for a saved run (the land\'s code in the place\'s name and picture). The land\'s NAME beside the picture is the file\'s own, left as it lies. LEFT, BEFORE: no pack holds the land\'s picture and the place stands its bare plate. RIGHT, AFTER: the kit\'s copy of the approved key picture of the land, reduced once to the largest draw of the place. Each place at its own size, px for px.', f_text)]
    lines += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote: at every place shown the two stills differ. ' + '; '.join(said) + '.', f_text)]
    foot = [l for words in ('Below: the seven copies as they ship, px for px (the pieces of assets-src/ui-kit/lands/; each ships byte for byte as kit/picture.land<its number>.webp), each the approved key picture of its land whole (references/approved/), reduced once; the page lays each to cover its box, the middle in view. Nobody has judged a copy in its place. The paintings at their own size are no part of this: they wait on a hold by screen.', STATUS) for l in wrapped(words, f_small)]
    height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16
    for r in rows: height += 30 + (r[1][3] - r[1][1]) + 26
    strip_rows = -(-len(copies) // per_row)
    height += 16 + strip_rows * (30 + max(c[1].height for c in copies) + 18) + len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    y += 16
    for label, cut, old, new in rows:
        dr.text((PAD, y), f'{label}. BEFORE on the left, AFTER on the right.', font=f_small, fill=INK)
        y += 30
        x = PAD
        for im in (old, new):
            pic = im.crop(cut)
            sheet.paste(pic, (x, y)); dr.rectangle([x - 1, y - 1, x + pic.width, y + pic.height], outline=RULE)
            x += pic.width + GAP
        y += cut[3] - cut[1] + 26
    y += 16
    tall = max(c[1].height for c in copies)
    for i, (n, pic, row) in enumerate(copies):
        x = PAD + (i % per_row) * (max(c[1].width for c in copies) + GAP)
        yy = y + (i // per_row) * (30 + tall + 18)
        dr.text((x, yy), f'{n}, {pic.width} x {pic.height}, {row["bytes"]:,} B', font=f_small, fill=INK)
        sheet.paste(pic, (x, yy + 30)); dr.rectangle([x - 1, yy + 29, x + pic.width, yy + 30 + pic.height], outline=RULE)
    y += strip_rows * (30 + tall + 18)
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the saved run land picture on its card and panel in the four windows, before and after, and the seven copies as shipped, not approved, {short} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=92, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) == 4 and sys.argv[1] == '--lay': lay(sys.argv[2], sys.argv[3])
    elif len(sys.argv) == 4: main(sys.argv[1], sys.argv[2], sys.argv[3])
    else: raise SystemExit(__doc__)
