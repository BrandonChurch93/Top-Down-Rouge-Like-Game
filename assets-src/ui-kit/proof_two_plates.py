#!/usr/bin/env python3
"""TWO LONG PLATES IN THE FOUR WINDOWS, BEFORE AND AFTER (KIT 165; the keeper's row O1401): the parchment strip of
the Evolution screen and the dark pill of the Fusion screen. Before: the record's plate as cut, drawn 2.7 to 2.8
times its cut at Text size 150 on the upright phone. After: the same plate painted again from a kept take, its two
caps and its height at its widest judged draw and its run short (assets-src/ui-kit/redrawn/make.py, head (8)).

The stills are drawn by the game's painter served from the source, with the kit before the cure and after:

  git checkout <the head before> -- public/assets/ui src/ui/part-edges.json
  node tests/world/kit/stills.mjs --source [--text 150] --out out/work/two165/old <screen>/<moment> ...
  git checkout HEAD -- public/assets/ui src/ui/part-edges.json
  node tests/world/kit/stills.mjs --source [--text 150] --out out/work/two165/new <screen>/<moment> ...
  node pipeline/art/ui_kit.trim.mjs --where kit/strip.parchment.png kit/pill.dark.plain.h160.png   (its JSON to out/work/two165/where.json)
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_two_plates.py "<the head before, in words>" "<the head after, in words>"

IT PROVES BEFORE IT WRITES: in every window and at each Text size the two stills differ, and it says in how many
px and how many of them lie outside the places the game's composer gives the two plates (`--where`: read, not
typed). A pair of stills with the plate in it that are equal, or a place in which no px differs, stops it: no
sheet; a window whose layout holds no such plate at a Text size is said and not shown. The same is counted, and
said, for every other moment in OTHERS that a plate stands in (drawn smaller there; not shown). Every px is the
window's own; the large cut draws each px whole, none smoothed. Reads no clock and no random number. Needs Pillow
and numpy.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
WORK = ROOT / 'out/work/two165'
FILES = ['kit/strip.parchment.png', 'kit/pill.dark.plain.h160.png']
# The plate's file, its name on the sheet, the moment it is shown in, what that moment is, the words of the file's name.
PLATES = [(FILES[0], 'the parchment strip', 'evolution/evolution_m4', 'the Evolution screen, the strip that says what the evolution uses', 'the parchment strip of the Evolution screen'),
          (FILES[1], 'the dark pill', 'fusion/fusion_m4', 'the Fusion screen, the pill that says what the mount gains', 'the dark pill of the Fusion screen')]
# The other moments drawn for the count alone (a plate stands in them smaller): not shown.
# With each, why px differ outside the composer's place there (SEEN on the stills, by eye; the place is the composer's
# upright box of one element).
OTHERS = [('fusion/fusion_m3', 'the strip stands on a card the layout turns, and the composer\'s place is the upright box'),
          ('chest/chest_war_chest', 'the strip is drawn again on every row of the list, and the composer\'s place is the first row\'s')]
WINDOWS = [('wide', 'computer', '1920 x 1080', 'the computer, 1920 x 1080'),
           ('ipad', 'ipad', '2048 x 1536', 'the iPad, 2048 x 1536'),
           ('phoneUpright', 'upright_phone', '1179 x 2556', 'the upright phone, 1179 x 2556'),
           ('phoneSideways', 'sideways_phone', '2556 x 1179', 'the sideways phone, 2556 x 1179')]
TEXTS = [('', 'the Text size the page opens at'), ('_t150', 'Text size 150')]
LARGE = 4          # times a px is drawn in the large cut (MINE, the sheet's alone)
ROOM = 10          # px of the still shown about a plate (MINE, the sheet's alone)
CUT = (132, 84)    # px of the still in the large cut, from the plate's upper left corner (MINE, the sheet's alone)
GAP = 24


def pair(where, screen, moment, word, family, window, ending):
    """The two stills of a moment, where they differ, and the places of the two plates in it."""
    old, new = (Image.open(WORK / which / screen / f'{moment}_{word}{ending}.png').convert('RGB') for which in ('old', 'new'))
    d = np.abs(np.asarray(old).astype(np.int16) - np.asarray(new).astype(np.int16)).max(axis=2) > 0
    within = np.zeros_like(d)
    places = {f: [p for p in where[f]['places'] if p['window'] == window and p['layout'] == f'{screen}/{moment}_{family}{ending}'] for f in FILES}
    for f in FILES:
        for p in places[f]:
            x, y, w, h = p['rect']
            within[int(np.floor(y)):int(np.ceil(y + h)), int(np.floor(x)):int(np.ceil(x + w))] = True
    return old, new, d, within, places


def main(before, after):
    where = json.loads((WORK / 'where.json').read_text())['where']
    made = json.loads((HERE / 'redrawn/redrawn.json').read_text())['rows']
    f_title, f_text, f_small = font(34), font(22), font(20)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    # The other moments: counted and said, a moment in which a plate stands and no px differs is a stop as well.
    others = []
    for asked, why in OTHERS:
        screen, moment = asked.split('/')
        total = outside = pairs = 0
        for word, family, window, name in WINDOWS:
            for ending, text in TEXTS:
                if not (WORK / 'new' / screen / f'{moment}_{word}{ending}.png').exists(): continue
                old, new, d, within, places = pair(where, screen, moment, word, family, window, ending)
                if not any(places.values()): continue
                if not (d & within).any(): raise SystemExit(f'{asked}, {name}, {text}: a plate stands in it and no px differs in its place')
                pairs += 1; total += int(d.sum()); outside += int((d & ~within).sum())
        others.append(f'{asked}: {pairs} pairs of stills in which a plate stands, {total:,} px differ, {outside:,} of them outside the plates\' places ({why})')
    for line in others: print(line)

    for file, label, asked, what, short in PLATES:
        screen, moment = asked.split('/')
        m = made[file]
        rows, said, none = [], [], []
        for word, family, window, name in WINDOWS:
            for ending, text in TEXTS:
                cells = []
                old, new, d, within, places = pair(where, screen, moment, word, family, window, ending)
                if not places[file]:
                    none.append(f'{name}, {text}'); continue
                if not d.any(): raise SystemExit(f'{label}, {name}, {text}: the two stills are EQUAL: no sheet')
                p = max(places[file], key=lambda q: q['scale'])
                x, y, w, h = p['rect']
                x0, y0, x1, y1 = int(np.floor(x)), int(np.floor(y)), int(np.ceil(x + w)), int(np.ceil(y + h))
                inside = int(d[y0:y1, x0:x1].sum())
                if inside == 0: raise SystemExit(f'{label}, {name}, {text}: no px differs in its place: no sheet')
                near = (max(0, x0 - ROOM), max(0, y0 - ROOM), min(old.width, x1 + ROOM), min(old.height, y1 + ROOM))
                cut = (near[0], near[1], min(near[2], near[0] + CUT[0]), min(near[3], near[1] + CUT[1]))
                if not d[cut[1]:cut[3], cut[0]:cut[2]].any(): raise SystemExit(f'{label}, {name}, {text}: no px differs in the large cut: no sheet')
                over = p['scale'] * m['size'][1] / m['from'][1]
                cells.append((text, over, p['scale'], old.crop(near), new.crop(near), old.crop(cut), new.crop(cut)))
                said.append(f'{name}, {text}: {int(d.sum()):,} px differ, {inside:,} in the plate\'s place, {int((d & ~within).sum()):,} outside the two plates\' places')
                rows.append((name, cells))
        if not rows: raise SystemExit(f'{label}: no window holds it: no sheet')
        for line in said: print(f'{label}: {line}')
        if none: print(f'{label}: the layout holds no such plate in: ' + '; '.join(none))

        def wide_of(c): return 2 * (c[3].width + GAP) + 2 * (c[5].width * LARGE + GAP)
        width = max(max(sum(wide_of(c) for c in r[1]) for r in rows) + 2 * PAD, 1900)

        def wrapped(words, f):
            lines, line = [], ''
            for w in words.split(' '):
                t = (line + ' ' + w).strip()
                if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
                else: lines.append(line); line = w
            return lines + [line]
        lines = [(l, f_title, INK) for l in wrapped(f'{label.upper()} IN THE FOUR WINDOWS, BEFORE AND AFTER: {what}. A WORKING LOOK, NOT APPROVED: a picture generated by a machine that Brandon has not seen.', f_title)]
        lines += [(l, f_text, SOFT) for l in wrapped(f'Drawn by the game\'s painter from the source. In each pair, LEFT, BEFORE ({before}): the record\'s plate as cut, {m["from"][0]} x {m["from"][1]}, which the page draws larger than cut where the figure over the pair is above 1. RIGHT, AFTER ({after}): the same plate painted again from {m["take"]} (model gpt_image_2_6_flare), made {m["size"][0]} x {m["size"][1]}: its two ends and its height at its widest judged draw, the run between its ends {m["short"]} px long (the painter stretches a run along every box). First each pair whole at 100 percent, then its upper left corner at {LARGE * 100} percent, each px drawn whole.', f_text)]
        lines += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote: in every window and at both Text sizes the stills differ. ' + '; '.join(said) + '. ' + ('The layout of this moment holds no such plate in: ' + '; '.join(none) + ' (not shown). ' if none else '') + 'In the other moments a plate stands in, drawn smaller and not shown: ' + '; '.join(others) + '.', f_text)]
        foot = [l for words in (f'Stills: node tests/world/kit/stills.mjs --source [--text 150] {asked} (the tool\'s own moment of the carried layout; no ride, so what lies behind the screen is not the game\'s). The plates\' places: node pipeline/art/ui_kit.trim.mjs --where. Sheet: assets-src/ui-kit/proof_two_plates.py.', STATUS) for l in wrapped(words, f_small)]
        height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16
        for _, cells in rows:
            tall = max(max(c[3].height, c[5].height * LARGE) for c in cells)
            height += 30 + 28 + tall + 26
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
            tall = max(max(c[3].height, c[5].height * LARGE) for c in cells)
            x = PAD
            for text, over, scale, old, new, old_cut, new_cut in cells:
                dr.text((x, y), f'{text}: before {over:.4f} times its cut' + (', over its cut' if over > 1 else '') + f'; after {scale:.4f} times its cut', font=f_small, fill=SOFT)
                for pic in (old, new, old_cut.resize((old_cut.width * LARGE, old_cut.height * LARGE), Image.NEAREST), new_cut.resize((new_cut.width * LARGE, new_cut.height * LARGE), Image.NEAREST)):
                    sheet.paste(pic, (x, y + 28)); dr.rectangle([x - 1, y + 27, x + pic.width, y + 28 + pic.height], outline=RULE)
                    x += pic.width + GAP
            y += 28 + tall + 26
        for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
        out = HERE / 'proof' / f'Dusk Knight - Working look - {short}, before and after in the four windows, 100 and {LARGE * 100} percent, not approved - {width}x{height}.webp'
        sheet.save(out, 'WEBP', quality=94, method=6)
        print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main(*sys.argv[1:])
