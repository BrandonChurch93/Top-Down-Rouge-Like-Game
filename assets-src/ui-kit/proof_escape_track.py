#!/usr/bin/env python3
"""THE ESCAPE TRACK PAINTED AGAIN AT 1651 x 104 BESIDE THE ONE OF 1271 x 80, AT THE iPAD'S DRAW (KIT 83).

On the cut of T53 (trial/t53-cut fe7c362f) the trim check is red: the page draws kit/bar.escape.track.png at 1.3
times its cut in boss_bar/bar_runner_escaping_ipad. The cure is the kit's own: pipeline/art/ui_kit.trim.mjs, then
assets-src/ui-kit/redrawn/make.py, rims/make.py, npm run kit, the base table. This sheet shows the moment drawn by
the game's painter served from the source with the old picture and with the new one:

  node tests/world/kit/stills.mjs --source --windows ipad --out out/work/t53/old boss_bar/bar_runner_escaping   (before the cure)
  node tests/world/kit/stills.mjs --source --windows ipad --out out/work/t53/new boss_bar/bar_runner_escaping   (after it)
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_escape_track.py "<the head, in words>"

The cut of the still is the box about every px in which the two stills differ, with ROOM px about it; at 300
percent every px is drawn 3 x 3, none smoothed, about the plate's left end and about its middle.
IT PROVES BEFORE IT WRITES: the two stills differ. Reads no clock and no random number.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/t53'
STILL = 'boss_bar/bar_runner_escaping_ipad.png'
ROOM = 24
LARGE = 3
PAD = 36
GROUND, INK, SOFT, RULE = (22, 20, 18), (236, 230, 218), (166, 160, 150), (70, 64, 58)
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def font(size):
    return ImageFont.truetype(str(HERE / 'fonts/Vollkorn-wght.ttf'), size)


def main(head):
    old, new = (Image.open(WORK / which / STILL).convert('RGB') for which in ('old', 'new'))
    d = np.abs(np.asarray(old).astype(np.int16) - np.asarray(new).astype(np.int16)).max(axis=2)
    if not d.any(): raise SystemExit('the two stills are EQUAL: no sheet')
    ys, xs = np.nonzero(d)
    count, most = int((d > 0).sum()), int(d.max())
    box = (max(0, int(xs.min()) - ROOM), max(0, int(ys.min()) - ROOM), min(old.size[0], int(xs.max()) + 1 + ROOM), min(old.size[1], int(ys.max()) + 1 + ROOM))
    print(f'the two stills differ in {count:,} px (the most {most} levels of 255), inside x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()} of {old.size[0]} x {old.size[1]}')
    w, h = box[2] - box[0], box[3] - box[1]
    part = w // LARGE                      # px of the still across one cut at 300 percent
    mid = (box[0] + box[2]) // 2
    cuts = [('at 100 percent (the iPad\'s own px)', lambda im: im.crop(box)),
            (f'at 300 percent, its left end', lambda im: im.crop((box[0], box[1], box[0] + part, box[3])).resize((part * LARGE, h * LARGE), Image.NEAREST)),
            (f'at 300 percent, its middle', lambda im: im.crop((mid - part // 2, box[1], mid - part // 2 + part, box[3])).resize((part * LARGE, h * LARGE), Image.NEAREST))]
    f_title, f_text, f_small = font(34), font(22), font(20)
    width = PAD + 2 * (w + PAD)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for word in words.split(' '):
            t = (line + ' ' + word).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = word
        return lines + [line]
    head_lines = [(l, f_title, INK) for l in wrapped('THE ESCAPE TRACK ON THE iPAD: AS THE KIT SHIPS IT (1271 x 80) AND PAINTED AGAIN (1651 x 104)', f_title)]
    head_lines += [(l, f_text, SOFT) for l in wrapped(f'boss_bar/bar_runner_escaping, the iPad (2048 x 1536), drawn by the game\'s painter from the source of {head}. The page draws the plate 104 px high there: 1.3 times the cut of 80. '
                                                      f'MEASURED by the script: the two stills differ in {count:,} px, the most by {most} levels of 255. Not approved.', f_text)]
    foot_lines = [l for words in ('Stills: node tests/world/kit/stills.mjs --source --windows ipad (the tool\'s own moment of the carried layout; no ride). No px smoothed.', STATUS) for l in wrapped(words, f_small)]
    y0 = PAD + sum(48 if f is f_title else 30 for _, f, _ in head_lines) + 20 + 36
    height = y0 + sum(30 + c(old).size[1] + 26 for _, c in cuts) + len(foot_lines) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in head_lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    for i, said in enumerate(('BEFORE: 1271 x 80, drawn larger than its cut', 'AFTER: painted again at 1651 x 104')):
        dr.text((PAD + i * (w + PAD), y0 - 36), said, font=f_text, fill=INK)
    y = y0
    for said, cut in cuts:
        dr.text((PAD, y), said, font=f_small, fill=SOFT)
        for i, im in enumerate((old, new)):
            pic = cut(im)
            sheet.paste(pic, (PAD + i * (w + PAD), y + 30))
            dr.rectangle([PAD + i * (w + PAD) - 1, y + 29, PAD + i * (w + PAD) + pic.size[0], y + 30 + pic.size[1]], outline=RULE)
        y += 30 + cut(old).size[1] + 26
    for i, l in enumerate(foot_lines): dr.text((PAD, y + 4 + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the escape track on the iPad as shipped and painted again larger, 100 and 300 percent, not approved, the cut of T53 fe7c362f - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=94, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    main(sys.argv[1])
