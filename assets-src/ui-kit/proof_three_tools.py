#!/usr/bin/env python3
"""THE HAND'S THREE TOOLS (REROLL, HOLD, BANISH) IN THE FOUR WINDOWS, BEFORE AND AFTER (KIT 136; the keeper's O1401).
Before: the record's icons as cut, drawn larger than cut in a judged window. After: each made again larger by code
of the record's own picture (assets-src/ui-kit/redrawn/make.py, BY CODE), at its widest judged draw.

The stills are drawn by the game's painter served from the source, with the kit before the cure and after:

  git checkout <the red's commit> -- public/assets/ui
  node tests/world/kit/stills.mjs --source --out out/work/tools3/old <screen>/<moment> ...
  git checkout HEAD -- public/assets/ui
  node tests/world/kit/stills.mjs --source --out out/work/tools3/new <screen>/<moment> ...
  node pipeline/art/ui_kit.trim.mjs --where kit/icon.reroll.png kit/icon.hold.png kit/icon.banish.png > out/work/tools3/where.json
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_three_tools.py <screen>/<moment> "<what the moment is, in words>" "<the head, in words>" "<the head, short, for the file's name>"

IT PROVES BEFORE IT WRITES: in every window the two stills differ, and it says in how many px and how many of them lie
outside the places the game's composer gives the three icons (`--where`: the words' place of each tool's plate, in
which the icon is laid beside its word; read, not typed). The icon is found on the stills themselves: the px that
differ inside its place (and the word beside it where that is laid a part of a px aside: the sheet says why). Every px is the window's own; the large cut draws each px whole, none smoothed. Reads no
clock and no random number. Needs Pillow and numpy.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
WORK = ROOT / 'out/work/tools3'
TOOLS = [('kit/icon.reroll.png', 'Reroll'), ('kit/icon.hold.png', 'Hold'), ('kit/icon.banish.png', 'Banish')]
# The four judged windows: the still's word, the family of the layout's file, the window's name in the composer's
# answer, and its name on the sheet.
WINDOWS = [('wide', 'computer', '1920 x 1080', 'the computer, 1920 x 1080'),
           ('ipad', 'ipad', '2048 x 1536', 'the iPad, 2048 x 1536'),
           ('phoneUpright', 'upright_phone', '1179 x 2556', 'the upright phone, 1179 x 2556'),
           ('phoneSideways', 'sideways_phone', '2556 x 1179', 'the sideways phone, 2556 x 1179')]
LARGE = 4          # times a px is drawn in the large cut of an icon (MINE, the sheet's alone)
ROOM = 8           # px of the still shown about an icon (MINE, the sheet's alone)


def main(asked, what, head, short):
    screen, moment = asked.split('/')
    where = json.loads((WORK / 'where.json').read_text())['where']
    # (The composer's answer is of the kit as it stands, AFTER: a draw over the OLD cut is that scale times the made
    # picture's height over the record's, both read from the index of the made pictures.)
    made = json.loads((HERE / 'redrawn/redrawn.json').read_text())['rows']
    rows, said = [], []
    for word, family, window, name in WINDOWS:
        old, new = (Image.open(WORK / which / screen / f'{moment}_{word}.png').convert('RGB') for which in ('old', 'new'))
        d = np.abs(np.asarray(old).astype(np.int16) - np.asarray(new).astype(np.int16)).max(axis=2) > 0
        if not d.any(): raise SystemExit(f'{name}: the two stills are EQUAL: no sheet')
        within = np.zeros_like(d)
        cells = []
        for file, tool in TOOLS:
            places = [p for p in where[file]['places'] if p['window'] == window and p['layout'] == f'{screen}/{moment}_{family}']
            if len(places) > 1: raise SystemExit(f'{name}: {file} has {len(places)} places in {asked}: one is wanted')
            if not places: continue
            x, y, w, h = places[0]['rect']
            x0, y0, x1, y1 = int(np.floor(x)), int(np.floor(y)), int(np.ceil(x + w)), int(np.ceil(y + h))
            within[y0:y1, x0:x1] = True
            ys, xs = np.nonzero(d[y0:y1, x0:x1])
            if len(ys) == 0: raise SystemExit(f'{name}: {tool}: no px differs in its place: no sheet')
            near = (max(0, x0 + int(xs.min()) - ROOM), max(0, y0 + int(ys.min()) - ROOM), min(old.width, x0 + int(xs.max()) + 1 + ROOM), min(old.height, y0 + int(ys.max()) + 1 + ROOM))
            cells.append((tool, places[0]['scale'] * made[file]['size'][1] / made[file]['from'][1], int(d[y0:y1, x0:x1].sum()), near))
        if not cells: raise SystemExit(f'{name}: the composer lays none of the three in {asked}')
        total = int(d.sum())
        said.append(f'{name}: {total:,} px differ, {int((d & ~within).sum()):,} of them outside the icons\' places (' + ', '.join(f'{t} {n:,}' for t, _, n, _ in cells) + ')')
        rows.append((name, cells, old, new))
    for line in said: print(line)

    f_title, f_text, f_small = font(34), font(22), font(20)
    was = ', '.join(f'{t} {made[f]["from"][0]} x {made[f]["from"][1]}' for f, t in TOOLS)
    wider = ', '.join(f'{t} {made[f]["size"][0] - made[f]["from"][0] * made[f]["size"][1] / made[f]["from"][1]:.2f}' for f, t in TOOLS)
    now = ', '.join(f'{t} {made[f]["size"][0]} x {made[f]["size"][1]}' for f, t in TOOLS)
    gap = 24
    width = max(sum(2 * (c[3][2] - c[3][0]) * LARGE + 2 * gap for c in r[1]) for r in rows) + 2 * PAD
    width = max(width, 1500)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for w in words.split(' '):
            t = (line + ' ' + w).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = w
        return lines + [line]
    lines = [(l, f_title, INK) for l in wrapped(f'THE HAND\'S THREE TOOLS, REROLL, HOLD AND BANISH, IN THE FOUR WINDOWS, BEFORE AND AFTER: {what}. NOT APPROVED: working pictures.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'Drawn by the game\'s painter from the source of {head}. In each pair, LEFT, BEFORE: the record\'s icon as cut ({was}), which the page draws larger than cut where the line says "over its cut". RIGHT, AFTER: the same picture made again larger by code ({now}), its edge brought back to the record\'s sharpness; no take, nothing generated, no new drawing. Each icon at 100 percent (the window\'s own px) above, at {LARGE * 100} percent below. The figure over a tool is how many times its OLD cut the page draws it in that window. WHERE A WORD STANDS IN A CUT, ITS PX DIFFER TOO: the page lays an icon by its height and gives it the width of its picture\'s proportions, the made picture is a whole number of px wide, so at the same height it is a part of a px wider ({wider}, in px of the made picture), and the word beside it is laid that part of a px aside. No place of a picture moved (the plan\'s --check).', f_text)]
    lines += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote: in every window the stills differ. ' + '; '.join(said) + '.', f_text)]
    foot = [l for words in (f'Stills: node tests/world/kit/stills.mjs --source {asked} (the tool\'s own moment of the carried layout; no ride, so what lies behind the screen is not the game\'s). The icons\' places: node pipeline/art/ui_kit.trim.mjs --where. No px smoothed.', STATUS) for l in wrapped(words, f_small)]
    height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16
    for r in rows: height += 30 + 28 + max(c[3][3] - c[3][1] for c in r[1]) + 12 + max(c[3][3] - c[3][1] for c in r[1]) * LARGE + 26
    height += len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    y += 16
    for name, cells, old, new in rows:
        dr.text((PAD, y), f'{name}. In each pair BEFORE on the left, AFTER on the right.', font=f_small, fill=INK)
        y += 30
        tall = max(c[3][3] - c[3][1] for c in cells)
        x = PAD
        for tool, scale, _, near in cells:
            wide = (near[2] - near[0]) * LARGE
            dr.text((x, y), f'{tool}: {scale:.4f} times its old cut' + (', over its cut' if scale > 1 else ''), font=f_small, fill=SOFT)
            for i, im in enumerate((old, new)):
                pic = im.crop(near)
                at = (x + i * (wide + gap), y + 28)
                sheet.paste(pic, at); dr.rectangle([at[0] - 1, at[1] - 1, at[0] + pic.width, at[1] + pic.height], outline=RULE)
                big = pic.resize((pic.width * LARGE, pic.height * LARGE), Image.NEAREST)
                at = (x + i * (wide + gap), y + 28 + tall + 12)
                sheet.paste(big, at); dr.rectangle([at[0] - 1, at[1] - 1, at[0] + big.width, at[1] + big.height], outline=RULE)
            x += 2 * (wide + gap)
        y += 28 + tall + 12 + tall * LARGE + 26
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the three tools of the hand, {what}, in the four windows, before and after, 100 and {LARGE * 100} percent, not approved, {short} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=94, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 5: raise SystemExit(__doc__)
    main(*sys.argv[1:])
