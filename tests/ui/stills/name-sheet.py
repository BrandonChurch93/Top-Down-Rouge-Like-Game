#!/usr/bin/env python3
"""A name set over a line's end, the page beside the record's own picture: one sheet a word, a pixel a pixel.

The lead's mail of Dec 4, 2026, 8:05 AM MT: "the three worst as stills side by side at 100 percent, and whether
the record's own picture shows them over the end". The words are those tests/ui/breaks/record-lines.py prints
as "a name over a line's end" (a name of two words that is the whole label of a cell too narrow for it).

Run (the stills by tests/ui/stills/screens3.mjs; the record's proofs are read out of git, nothing of research/
is checked out):

    python3 tests/ui/stills/name-sheet.py <screen> <moment> <family> <x> <y> <width> <height> [...seven more a word]

`family` is computer, ipad, sideways_phone or upright_phone; the four numbers are the word's rect on the
composed screen, in the still's pixels (src/ui/compose.ts gives it; they are places in a picture, none of the
game's numbers). For each word it cuts that rect, and a margin round it, out of the still and out of the record's
proof of the same size, and READS FROM THE TWO PICTURES how many lines of letters stand in the rect: the rows
that hold ink (pixels far from the rect's own ground) in runs, a run a line. It prints both counts and draws
out/work/stills/screens-3/name-sheet/<screen>_<moment>_<family>.png: the record over the page. It ends 1 where
a picture is missing or of another size; it judges nothing. Needs: pip install pillow numpy.
"""
import io, os, subprocess, sys

import numpy as np
from PIL import Image

STILL = {'computer': 'wide', 'ipad': 'ipad', 'sideways_phone': 'phoneSideways', 'upright_phone': 'phoneUpright'}
FAR = 96          # a pixel is ink where a channel is this far from the rect's ground (of 255): the tool's own eye
MARGIN = 24       # px shown round the rect
SEAM = 6          # px between the two pictures


def lines_in(img, box):
    """How many runs of rows hold ink in the box: the lines of letters drawn there."""
    a = np.asarray(img.crop(box).convert('RGB')).astype(int)
    ground = np.median(a.reshape(-1, 3), axis=0)
    ink = (np.abs(a - ground).max(axis=2) > FAR).sum(axis=1) >= 2
    runs = 0; on = False; gap = 0
    for row in ink:
        if row:
            if not on: runs += 1
            on = True; gap = 0
        else:
            gap += 1
            if gap >= 2: on = False          # a row or two with no ink ends a line (a descender's foot is not a line of its own)
    return runs


def main():
    args = sys.argv[1:]
    if not args or len(args) % 7: sys.exit(__doc__)
    out = 'out/work/stills/screens-3/name-sheet'; os.makedirs(out, exist_ok=True); bad = 0
    for i in range(0, len(args), 7):
        screen, moment, family = args[i:i + 3]; x, y, w, h = (float(v) for v in args[i + 3:i + 7])
        still = f'out/work/stills/screens-3/{screen}/{moment}_{STILL[family]}.png'
        proof = f'research/round7/compose/gallery/{screen}/{moment}_{family}.webp'
        got = subprocess.run(['git', 'show', f'origin/main:{proof}'], capture_output=True)
        if got.returncode or not os.path.exists(still): print(f'MISSING {still if got.returncode == 0 else proof}'); bad = 1; continue
        page = Image.open(still).convert('RGB'); rec = Image.open(io.BytesIO(got.stdout)).convert('RGB')
        if page.size != rec.size: print(f'SIZES {screen} {moment} {family}: the page {page.size}, the record {rec.size}'); bad = 1; continue
        box = (round(x), round(y), round(x + w), round(y + h))
        wide = (max(0, box[0] - MARGIN), max(0, box[1] - MARGIN), min(page.width, box[2] + MARGIN), min(page.height, box[3] + MARGIN))
        a, b = rec.crop(wide), page.crop(wide)
        sheet = Image.new('RGB', (a.width, a.height * 2 + SEAM), (255, 0, 255)); sheet.paste(a, (0, 0)); sheet.paste(b, (0, a.height + SEAM))
        name = f'{out}/{screen}_{moment}_{family}.png'; sheet.save(name)
        print(f'{screen} {moment} {family}: lines of letters in the rect {box}: the record {lines_in(rec, box)}, the page {lines_in(page, box)}; {name} ({os.path.getsize(name):,} B), the record over the page')
    sys.exit(bad)


if __name__ == '__main__': main()
