#!/usr/bin/env python3
"""O238, the kit's field pictures in a run: the numbers and an enemy's health mark as the game lays them, beside
the scene's stand-in of each, in the four judged windows.

    node tests/world/kit/field_stills.mjs --replay replays/<file> --steps <n,n,...> --window all
    python3 assets-src/ui-kit/proof_field_run.py <the stills' folder> "<the tree's words>" <step>="<what stands there>" ...

Each step makes one sheet. A row a window: left, the painted still whole, brought down to the row's height
(Lanczos), with a line round every place where it and the stand-in still differ; right, each such place cut
from both stills, every pixel TIMES times over (nearest), the stand-in first and the painted one after it.
The places are found, not typed: every pixel of the two stills that is not the same, the near ones taken
together (NEAR px of the still), with ROOM px of the still round them. The stills are the game's own page at
a step of a committed replay (field_stills.mjs); the only thing held back for the stand-in still is the kit's
13 frames of the shared pack. Nothing was generated; only letters and lines are added. Writes
assets-src/ui-kit/proof/Dusk Knight - kit field in a run, <what>, painted beside the stand-in in the four
windows - WxH.png (where the folder holds the pair of fewer windows, as a ride of one window gives it, those
windows are named instead), or .webp where the PNG is over HEAVY bytes. Needs Pillow, numpy, scipy. Reads no clock and
no random number.
"""
import glob, json, os, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
WINDOWS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
# the sheet's own: px of the still (NEAR, ROOM), times (TIMES), px of the sheet (the others)
NEAR, ROOM, TIMES = 24, 12, 3
THUMB_H, PAD, GAP, LEAD = 560, 28, 16, 34
HEAVY, WEBP = 2_000_000, 90
PAPER, INK, FAINT, LINE = (24, 24, 28), (236, 232, 220), (160, 160, 150), (255, 255, 255)
FACE = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
FONT, SMALL, TITLE = (ImageFont.truetype(FACE, s) for s in (24, 20, 32))


def places(painted, standin):
    """The boxes where the two stills differ, each with ROOM round it, left to right; and how many px differ."""
    differ = np.asarray(ImageChops.difference(painted, standin)).max(axis=2) > 0
    lab, _ = ndimage.label(ndimage.binary_dilation(differ, iterations=NEAR))
    boxes = []
    for sl in ndimage.find_objects(lab):
        ys, xs = np.nonzero(differ[sl])
        x0, y0 = sl[1].start + int(xs.min()), sl[0].start + int(ys.min())
        x1, y1 = sl[1].start + int(xs.max()) + 1, sl[0].start + int(ys.max()) + 1
        boxes.append((max(0, x0 - ROOM), max(0, y0 - ROOM), min(painted.width, x1 + ROOM), min(painted.height, y1 + ROOM)))
    return sorted(boxes), int(differ.sum())


def row_of(stills, step, window):
    painted = Image.open(os.path.join(stills, f'field-s{step}-{window}-painted.png')).convert('RGB')
    standin = Image.open(os.path.join(stills, f'field-s{step}-{window}-standin.png')).convert('RGB')
    if painted.size != standin.size:
        raise SystemExit(f'step {step}, {window}: the two stills are not of one size')
    boxes, count = places(painted, standin)
    share = THUMB_H / painted.height
    thumb = painted.resize((round(painted.width * share), THUMB_H), Image.LANCZOS)
    d = ImageDraw.Draw(thumb)
    for x0, y0, x1, y1 in boxes:
        d.rectangle((round(x0 * share) - 2, round(y0 * share) - 2, round(x1 * share) + 2, round(y1 * share) + 2), outline=LINE, width=2)
    cuts = []
    for n, box in enumerate(boxes):
        for word, still in (('stand-in', standin), ('painted', painted)):
            c = still.crop(box)
            cuts.append((f'{n + 1} {word}', c.resize((c.width * TIMES, c.height * TIMES), Image.NEAREST)))
    words = f'{WINDOWS[window]}, {painted.width}x{painted.height}: {count} px of the two stills differ, in {len(boxes)} place{"" if len(boxes) == 1 else "s"} (lined); each place {TIMES} times over, the stand-in then the painted'
    return words, thumb, cuts


def main():
    if len(sys.argv) < 4:
        raise SystemExit(__doc__)
    stills, tree = sys.argv[1], sys.argv[2]
    show = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))
    judged = [w for w in WINDOWS if isinstance(show['windows'].get(w), dict)]
    made = []
    for asked in sys.argv[3:]:
        step, what = asked.split('=', 1)
        # the windows whose pair of stills lies in the folder: all four, or those a ride of one window gives
        windows = [w for w in judged if all(os.path.exists(os.path.join(stills, f'field-s{step}-{w}-{word}.png')) for word in ('painted', 'standin'))]
        if not windows:
            raise SystemExit(f'step {step}: no pair of stills in {stills}')
        where = 'the four windows' if len(windows) == len(judged) else ' and '.join(WINDOWS[w] for w in windows)
        rows = [row_of(stills, step, w) for w in windows]
        wide = max(max(t.width + sum(GAP + c.width for _, c in cuts), 0) for _, t, cuts in rows)
        head = [f'Dusk Knight: the field\'s numbers and an enemy\'s health mark in a run, {what}. Nothing here was generated.', tree]
        W = max(wide, max(round(TITLE.getlength(head[0])), round(SMALL.getlength(head[1])))) + 2 * PAD
        H = PAD + 2 * LEAD + GAP + sum(LEAD + max([t.height] + [c.height + LEAD for _, c in cuts]) + GAP for _, t, cuts in rows) + PAD
        sheet = Image.new('RGB', (W, H), PAPER)
        d = ImageDraw.Draw(sheet)
        d.text((PAD, PAD - 6), head[0], font=TITLE, fill=INK)
        d.text((PAD, PAD + LEAD + 4), head[1], font=SMALL, fill=FAINT)
        y = PAD + 2 * LEAD + GAP
        for words, thumb, cuts in rows:
            d.text((PAD, y), words, font=FONT, fill=INK)
            y += LEAD
            sheet.paste(thumb, (PAD, y))
            x = PAD + thumb.width + GAP
            for name, c in cuts:
                d.text((x, y), name, font=SMALL, fill=FAINT)
                sheet.paste(c, (x, y + LEAD))
                x += c.width + GAP
            y += max([thumb.height] + [c.height + LEAD for _, c in cuts]) + GAP
        stem_of = lambda size: os.path.join(HERE, 'proof', f'Dusk Knight - kit field in a run, {what}, painted beside the stand-in in {where} - {size}')
        for old in glob.glob(stem_of('*') + '.*'):
            os.remove(old)
        stem = stem_of(f'{W}x{H}')
        sheet.save(stem + '.png', optimize=True)
        kept = stem + '.png'
        if os.path.getsize(kept) > HEAVY:
            os.remove(kept)
            kept = stem + '.webp'
            sheet.save(kept, quality=WEBP, method=6, use_sharp_yuv=True)
        made.append((os.path.basename(kept), os.path.getsize(kept)))
    for name, size in made:
        print(f'{size:>10}  {name}')


main()
