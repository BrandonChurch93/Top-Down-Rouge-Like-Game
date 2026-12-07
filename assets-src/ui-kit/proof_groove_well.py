#!/usr/bin/env python3
"""THE BAR OF A TASK ON CODEX: ACHIEVEMENTS, ON THE iPAD: THE PIECE OF A ROW AT THE FOOT OF THE GROOVE'S WELL, BEFORE
AND AFTER THE CURE (KIT 90; the same fault as KIT 87's, at the foot of bar.groove.track painted again larger).

The two stills are drawn by the game's painter served from the source, with the pack before the cure and after:

  git checkout <the red's commit> -- public/assets/ui
  node tests/world/kit/stills.mjs --source --windows ipad --out out/work/e3/groove/old codex_achievements/one_done
  git checkout HEAD -- public/assets/ui
  node tests/world/kit/stills.mjs --source --windows ipad --out out/work/e3/groove/new codex_achievements/one_done
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_groove_well.py "<the head, in words>" "<the head, short, for the file's name>"

IT PROVES BEFORE IT WRITES: the two stills differ; the place shown large is the box about the px that differ by
more than the rest of the bar does (the row of the piece), found by the script and not typed. Every px of the
large cut is drawn whole, none smoothed. Reads no clock and no random number. Needs Pillow and numpy.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
WORK = ROOT / 'out/work/e3/groove'
MOMENT = 'codex_achievements/one_done'
LARGE = 8          # times a px is drawn in the large cut (MINE, the sheet's alone)
ROOM = 10          # rows of the still shown over and under the bar (MINE, the sheet's alone)
SIDE = 44          # px of the still shown at each side of the piece in the large cut (MINE, the sheet's alone)


def main(head, short):
    old, new = (Image.open(WORK / which / f'{MOMENT}_ipad.png').convert('RGB') for which in ('old', 'new'))
    d = np.abs(np.asarray(old).astype(np.int16) - np.asarray(new).astype(np.int16)).max(axis=2)
    if not d.any(): raise SystemExit('the two stills are EQUAL: no sheet')
    ys, xs = np.nonzero(d)
    row = int(np.argmax(d.max(axis=1)))
    rest = int(np.delete(d, row, axis=0).max())
    px = np.nonzero(d[row] > rest)[0]
    said = (f'the two stills differ in {int((d > 0).sum()):,} px, in x {int(xs.min())} to {int(xs.max()) + 1}, y {int(ys.min())} to {int(ys.max()) + 1}; the most {int(d.max())} levels of 255, on row y{row} '
            f'over {len(px)} px (x {int(px.min())} to {int(px.max()) + 1}); every other row by {rest} or less (the fill, laid in a well one row shorter)')
    print(said)
    bar = (max(0, int(xs.min()) - ROOM), int(ys.min()) - ROOM, min(old.width, int(xs.max()) + 1 + ROOM), int(ys.max()) + 1 + ROOM)
    near = (int(px.min()) - SIDE, row - 2 * ROOM, int(px.max()) + 1 + SIDE, row + ROOM)
    cuts = [(f'The whole bar at 100 percent (the iPad\'s own px): x {bar[0]} to {bar[2]}, y {bar[1]} to {bar[3]}', lambda im: im.crop(bar)),
            (f'The foot of the well about the piece, at {LARGE * 100} percent: x {near[0]} to {near[2]}, y {near[1]} to {near[3]}', lambda im: im.crop(near).resize(((near[2] - near[0]) * LARGE, (near[3] - near[1]) * LARGE), Image.NEAREST))]
    f_title, f_text, f_small = font(34), font(22), font(20)
    width = max(c(old).width for _, c in cuts) + 2 * PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for word in words.split(' '):
            t = (line + ' ' + word).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = word
        return lines + [line]
    lines = [(l, f_title, INK) for l in wrapped('THE BAR OF A TASK ON CODEX: ACHIEVEMENTS, ON THE iPAD: THE PIECE OF A ROW AT THE FOOT OF ITS WELL, BEFORE AND AFTER THE CURE. NOT APPROVED: a working picture.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'The iPad (2048 x 1536), drawn by the game\'s painter from the source of {head}. BEFORE: the well of the larger groove ended on a piece of a row 16 px long under a whole row, so the rim\'s lower inner edge had a gap one row high there. AFTER: the row is cut from the well\'s shape; the rim has one lower inner edge. The track\'s own picture is untouched.', f_text)]
    lines += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote: ' + said + '.', f_text)]
    foot = [l for words in ('Stills: node tests/world/kit/stills.mjs --source --windows ipad codex_achievements/one_done (the tool\'s own moment of the carried layout; no ride). No px smoothed.', STATUS) for l in wrapped(words, f_small)]
    height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16 + sum(2 * (30 + c(old).height + 12) + 14 for _, c in cuts) + len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    y += 16
    for words, cut in cuts:
        for state, im in (('BEFORE', old), ('AFTER', new)):
            dr.text((PAD, y), f'{state}. {words}', font=f_small, fill=INK if state == 'AFTER' else SOFT)
            pic = cut(im)
            sheet.paste(pic, (PAD, y + 30))
            dr.rectangle([PAD - 1, y + 29, PAD + pic.width, y + 30 + pic.height], outline=RULE)
            y += 30 + pic.height + 12
        y += 14
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the bar of a task on Codex Achievements on the iPad, the piece of a row at the foot of its well before and after the cure, 100 and {LARGE * 100} percent, not approved, {short} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=94, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
