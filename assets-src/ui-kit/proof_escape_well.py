#!/usr/bin/env python3
"""THE GATE CLOCK'S BAR ON THE iPAD: THE PIECE OF RIM AT THE LEFT END OF ITS FILL, BEFORE AND AFTER THE CURE (KIT 87).

The sixth reader's E3: on the bars of the gate clock that carry no word (running, paused) a piece of the rim one
row high and about 16 columns long stood one row lower than the rim beside it, at the left end of the fill. The
cure is the kit's own (assets-src/ui-kit/redrawn/make.py, SHORT_ROW; rims/make.py; npm run kit). This sheet shows
the two moments drawn by the game's painter served from the source, with the pack before the cure and after it:

  git checkout <the red's commit> -- public/assets/ui
  node tests/world/kit/stills.mjs --source --windows ipad --out out/work/e3/old boss_bar/bar_runner_running boss_bar/bar_runner_paused
  git checkout HEAD -- public/assets/ui
  node tests/world/kit/stills.mjs --source --windows ipad --out out/work/e3/new boss_bar/bar_runner_running boss_bar/bar_runner_paused
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_escape_well.py "<the head, in words>" "<the head, short, for the file's name>"

The cut of a still is the box about every px in which the two stills of the moment differ, with ROOM px about it;
at LARGE times every px is drawn whole, none smoothed, about the bar's left end.
IT PROVES BEFORE IT WRITES: the two stills of each moment differ. Reads no clock and no random number.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/e3'
MOMENTS = [('boss_bar/bar_runner_running', 'the gate clock while it runs (gold fill)'), ('boss_bar/bar_runner_paused', 'the gate clock paused (steel fill)')]
ROOM = 14
LARGE = 8
END = 96           # px of the still shown at LARGE times, from the cut's left edge
PAD = 36
GROUND, INK, SOFT, RULE = (22, 20, 18), (236, 230, 218), (166, 160, 150), (70, 64, 58)
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def font(size):
    return ImageFont.truetype(str(HERE / 'fonts/Vollkorn-wght.ttf'), size)


def main(head, short):
    rows, said = [], []
    for moment, words in MOMENTS:
        old, new = (Image.open(WORK / which / f'{moment}_ipad.png').convert('RGB') for which in ('old', 'new'))
        d = np.abs(np.asarray(old).astype(np.int16) - np.asarray(new).astype(np.int16)).max(axis=2)
        if not d.any(): raise SystemExit(f'{moment}: the two stills are EQUAL: no sheet')
        ys, xs = np.nonzero(d)
        box = (max(0, int(xs.min()) - ROOM - PAD), max(0, int(ys.min()) - ROOM), min(old.size[0], int(xs.max()) + 1 + ROOM), min(old.size[1], int(ys.max()) + 1 + ROOM))
        row = int(np.argmax(d.max(axis=1)))
        line = f'{moment}: the two stills differ in {int((d > 0).sum()):,} px, the most {int(d.max())} levels of 255 on row y{row}; every other row by {int(np.delete(d, row, axis=0).max())} or less'
        print(line)
        said.append(line)
        rows.append((words, old, new, box))
    f_title, f_text, f_small = font(34), font(22), font(20)
    wide = END * LARGE
    width = PAD + 2 * (wide + PAD)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for word in words.split(' '):
            t = (line + ' ' + word).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = word
        return lines + [line]
    head_lines = [(l, f_title, INK) for l in wrapped('THE GATE CLOCK\'S BAR ON THE iPAD: THE PIECE OF RIM AT THE LEFT END OF ITS FILL, BEFORE AND AFTER THE CURE', f_title)]
    head_lines += [(l, f_text, SOFT) for l in wrapped(f'The iPad (2048 x 1536), drawn by the game\'s painter from the source of {head}. BEFORE: the well of the larger escape track began on a piece of a row, so the rim kept that row over 35 columns of the picture alone (16 on this bar). '
                                                      'AFTER: the row is cut from the well\'s shape; the rim has one lower edge. The track\'s own picture is untouched. Not approved.', f_text)]
    head_lines += [(l, f_text, SOFT) for words in said for l in wrapped('MEASURED by the script: ' + words + '.', f_text)]
    foot_lines = [l for words in ('Stills: node tests/world/kit/stills.mjs --source --windows ipad (the tool\'s own moments of the carried layouts; no ride). No px smoothed.', STATUS) for l in wrapped(words, f_small)]
    cuts = []
    for words, old, new, box in rows:
        whole = lambda im, box=box: im.crop((box[0], box[1], min(box[2], box[0] + wide), box[3]))
        large = lambda im, box=box: im.crop((box[0], box[1], box[0] + END, box[3])).resize((END * LARGE, (box[3] - box[1]) * LARGE), Image.NEAREST)
        cuts += [(f'{words}, at 100 percent (the iPad\'s own px)', whole, old, new), (f'{words}, its left end at {LARGE * 100} percent', large, old, new)]
    y0 = PAD + sum(48 if f is f_title else 30 for _, f, _ in head_lines) + 20 + 36
    height = y0 + sum(30 + c(o).size[1] + 26 for _, c, o, _ in cuts) + len(foot_lines) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in head_lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    for i, words in enumerate(('BEFORE: the well begins on a piece of a row', 'AFTER: the short row cut from the well')):
        dr.text((PAD + i * (wide + PAD), y0 - 36), words, font=f_text, fill=INK)
    y = y0
    for words, cut, old, new in cuts:
        dr.text((PAD, y), words, font=f_small, fill=SOFT)
        for i, im in enumerate((old, new)):
            pic = cut(im)
            sheet.paste(pic, (PAD + i * (wide + PAD), y + 30))
            dr.rectangle([PAD + i * (wide + PAD) - 1, y + 29, PAD + i * (wide + PAD) + pic.size[0], y + 30 + pic.size[1]], outline=RULE)
        y += 30 + cut(old).size[1] + 26
    for i, l in enumerate(foot_lines): dr.text((PAD, y + 4 + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the gate clock\'s bar on the iPad, the piece of rim at the left end of its fill before and after the cure, 100 and {LARGE * 100} percent, not approved, {short} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=94, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
