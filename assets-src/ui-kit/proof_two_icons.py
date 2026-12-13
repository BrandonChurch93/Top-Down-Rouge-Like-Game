#!/usr/bin/env python3
"""THE CRACKED SHIELD OF "HITS TAKEN" AND THE WARNING TRIANGLE IN THE FOUR WINDOWS, BEFORE AND AFTER (KIT 163; the
keeper's row O1401). Before: the record's icon as cut, drawn larger than cut in a judged window. After: the same
icon painted again from a kept take (assets-src/ui-kit/redrawn/make.py), at its widest judged draw.

The stills are drawn by the game's painter served from the source, with the kit before the cure and after:

  git checkout <the head before> -- public/assets/ui src/ui/part-edges.json
  node tests/world/kit/stills.mjs --source --text 150 --out out/work/two163/old <screen>/<moment> ...
  git checkout HEAD -- public/assets/ui src/ui/part-edges.json
  node tests/world/kit/stills.mjs --source --text 150 --out out/work/two163/new <screen>/<moment> ...
  node pipeline/art/ui_kit.trim.mjs --where kit/icon.hits_taken.png kit/icon.warning.png   (its JSON to out/work/two163/where.json)
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_two_icons.py "<the head before, in words>" "<the head after, in words>"

IT PROVES BEFORE IT WRITES: in every window and at each Text size the two stills differ, and it says in how many
px and how many of them lie outside the places the game's composer gives the icon (`--where`: the place of the plate the icon lies in, read, not
typed; the icon itself is found on the stills, as the px that differ inside that place). A
pair of equal stills, or a place in which no px differs, stops it: no sheet. Every px is the window's own; the large
cut draws each px whole, none smoothed. Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
WORK = ROOT / 'out/work/two163'
# The icon's file, its name on the sheet, the moment it is shown in, what that moment is, the words of the file's name.
ICONS = [('kit/icon.hits_taken.png', 'the cracked shield of "Hits taken"', 'pause/pause_stats', 'the Pause, its page of the ride\'s figures', 'the cracked shield of Hits taken on the Pause'),
         ('kit/icon.warning.png', 'the warning triangle', 'resume_panel/boss_note', 'the saved ride\'s panel with its note of a lord', 'the warning triangle on the saved ride\'s panel')]
# The four judged windows: the still's word, the family of the layout's file, the window's name in the composer's
# answer, and its name on the sheet.
WINDOWS = [('wide', 'computer', '1920 x 1080', 'the computer, 1920 x 1080'),
           ('ipad', 'ipad', '2048 x 1536', 'the iPad, 2048 x 1536'),
           ('phoneUpright', 'upright_phone', '1179 x 2556', 'the upright phone, 1179 x 2556'),
           ('phoneSideways', 'sideways_phone', '2556 x 1179', 'the sideways phone, 2556 x 1179')]
# The Text sizes shown: the ending of a still's and a layout's name, and its name on the sheet.
TEXTS = [('', 'the Text size the page opens at'), ('_t150', 'Text size 150')]
LARGE = 4          # times a px is drawn in the large cut of an icon (MINE, the sheet's alone)
ROOM = 14          # px of the still shown about an icon (MINE, the sheet's alone)
GAP = 24


def main(before, after):
    where = json.loads((WORK / 'where.json').read_text())['where']
    # (The composer's answer is of the kit as it stands, AFTER: a draw over the OLD cut is that scale times the made
    # picture's height over the record's, both read from the index of the made pictures.)
    made = json.loads((HERE / 'redrawn/redrawn.json').read_text())['rows']
    f_title, f_text, f_small = font(34), font(22), font(20)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for file, label, asked, what, short in ICONS:
        screen, moment = asked.split('/')
        m = made[file]
        rows, said = [], []
        for word, family, window, name in WINDOWS:
            cells = []
            for ending, text in TEXTS:
                old, new = (Image.open(WORK / which / screen / f'{moment}_{word}{ending}.png').convert('RGB') for which in ('old', 'new'))
                d = np.abs(np.asarray(old).astype(np.int16) - np.asarray(new).astype(np.int16)).max(axis=2) > 0
                if not d.any(): raise SystemExit(f'{label}, {name}, {text}: the two stills are EQUAL: no sheet')
                places = [p for p in where[file]['places'] if p['window'] == window and p['layout'] == f'{screen}/{moment}_{family}{ending}']
                if not places: raise SystemExit(f'{label}, {name}, {text}: the composer lays no {file} in {asked}')
                within = np.zeros_like(d)
                for p in places:
                    x, y, w, h = p['rect']
                    within[int(np.floor(y)):int(np.ceil(y + h)), int(np.floor(x)):int(np.ceil(x + w))] = True
                inside = int((d & within).sum())
                if inside == 0: raise SystemExit(f'{label}, {name}, {text}: no px differs in its place: no sheet')
                # The place shown: the one of the widest draw (the first of them in the composer's order). The icon is
                # found on the stills themselves: the px that differ inside that place, with a little room about them.
                p = max(places, key=lambda q: q['scale'])
                x, y, w, h = p['rect']
                x0, y0, x1, y1 = int(np.floor(x)), int(np.floor(y)), int(np.ceil(x + w)), int(np.ceil(y + h))
                ys, xs = np.nonzero(d[y0:y1, x0:x1])
                if len(ys) == 0: raise SystemExit(f'{label}, {name}, {text}: no px differs in the place of its widest draw: no sheet')
                near = (max(0, x0 + int(xs.min()) - ROOM), max(0, y0 + int(ys.min()) - ROOM), min(old.width, x0 + int(xs.max()) + 1 + ROOM), min(old.height, y0 + int(ys.max()) + 1 + ROOM))
                over = p['scale'] * m['size'][1] / m['from'][1]
                cells.append((text, over, p['scale'], near, old.crop(near), new.crop(near)))
                said.append(f'{name}, {text}: {int(d.sum()):,} px differ, {int((d & ~within).sum()):,} of them outside the icon\'s place' + (f' ({len(places)} places)' if len(places) > 1 else ''))
            rows.append((name, cells))
        for line in said: print(f'{label}: {line}')

        width = max(max(sum(2 * ((c[3][2] - c[3][0]) * LARGE + GAP) for c in r[1]) for r in rows) + 2 * PAD, 1900)

        def wrapped(words, f):
            lines, line = [], ''
            for w in words.split(' '):
                t = (line + ' ' + w).strip()
                if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
                else: lines.append(line); line = w
            return lines + [line]
        lines = [(l, f_title, INK) for l in wrapped(f'{label.upper()} IN THE FOUR WINDOWS, BEFORE AND AFTER: {what}. A WORKING LOOK, NOT APPROVED: a picture generated by a machine that Brandon has not seen.', f_title)]
        lines += [(l, f_text, SOFT) for l in wrapped(f'Drawn by the game\'s painter from the source. In each pair, LEFT, BEFORE ({before}): the record\'s icon as cut, {m["from"][0]} x {m["from"][1]}, which the page draws larger than cut where the line says "over its cut". RIGHT, AFTER ({after}): the same icon painted again from one kept take of gpt_image_2_6_flare ({m["take"]}), made at {m["size"][0]} x {m["size"][1]}, its widest judged draw ({m["scale"]:.4f} times the old cut: {m["widest"]["window"]}, {m["widest"]["layout"]}). Laid on the record\'s by the kit\'s script: {m["same"]["shape"]} of the px either draws are drawn by both; a channel\'s mean difference {m["same"]["colour"]} of 255. Above, the px of the window as they are; below, the same px {LARGE} times, each px whole.', f_text)]
        lines += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote: in every window and at both Text sizes the stills differ. ' + '; '.join(said) + '.', f_text)]
        foot = [l for words in (f'Stills: node tests/world/kit/stills.mjs --source --text 150 {asked} (the tool\'s own moment of the carried layout; no ride, so what lies behind the screen is not the game\'s). The icon\'s places: node pipeline/art/ui_kit.trim.mjs --where. No px smoothed.', STATUS) for l in wrapped(words, f_small)]
        height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16
        for _, cells in rows:
            tall = max(c[3][3] - c[3][1] for c in cells)
            height += 30 + 28 + tall + 12 + tall * LARGE + 26
        height += len(foot) * 28 + PAD
        sheet = Image.new('RGB', (width, height), GROUND)
        dr = ImageDraw.Draw(sheet)
        y = PAD
        for l, f, ink in lines:
            dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
        y += 16
        for name, cells in rows:
            dr.text((PAD, y), f'{name}. In each pair BEFORE on the left, AFTER on the right.', font=f_small, fill=INK)
            y += 30
            tall = max(c[3][3] - c[3][1] for c in cells)
            x = PAD
            for text, over, _, near, old, new in cells:
                wide = (near[2] - near[0]) * LARGE
                dr.text((x, y), f'{text}: {over:.4f} times its old cut' + (', over its cut' if over > 1 else ''), font=f_small, fill=SOFT)
                for i, pic in enumerate((old, new)):
                    at = (x + i * (wide + GAP), y + 28)
                    sheet.paste(pic, at); dr.rectangle([at[0] - 1, at[1] - 1, at[0] + pic.width, at[1] + pic.height], outline=RULE)
                    big = pic.resize((pic.width * LARGE, pic.height * LARGE), Image.NEAREST)
                    at = (x + i * (wide + GAP), y + 28 + tall + 12)
                    sheet.paste(big, at); dr.rectangle([at[0] - 1, at[1] - 1, at[0] + big.width, at[1] + big.height], outline=RULE)
                x += 2 * (wide + GAP)
            y += 28 + tall + 12 + tall * LARGE + 26
        for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
        out = HERE / 'proof' / f'Dusk Knight - Working look - {short}, before and after in the four windows, 100 and {LARGE * 100} percent, not approved - {width}x{height}.webp'
        sheet.save(out, 'WEBP', quality=94, method=6)
        print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main(*sys.argv[1:])
