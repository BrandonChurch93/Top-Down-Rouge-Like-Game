#!/usr/bin/env python3
"""
THE STATIC CHARGE'S CRACKLES ARE DRAWN OVER THE KNIGHT (the mount's storm line, the look mutation_storm, a circle
at the knight's place: src/world/effects/mutations.ts, stormSparks): the cells of one ride (rooted_stills.py, of
the moments of storm_moments.mjs) side by side at their own size. Nothing is scaled.

  python3 assets-src/fx-curse/storm_stills.py --cells <dir> --main <sha> --head <sha of the page> --page "<what page>" \\
      --listed "<what the scene's list says, and how it was read>" --out assets-src/fx-curse/proof

PROVES before the picture is written, and breaks if a proof fails: no two cells are equal pixel for pixel; every
cell is as large as its book's cut says; the book names the page of the head named, its tree clean.
WHAT IS NOT MEASURED HERE: that the lights lie over him. That is the eye's (STATED) and the scene's own list's.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, WARN, head_of  # noqa: E402

GUARD = 'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'
WINDOW_WORDS = {'wide': 'the computer', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
GAP = 6     # PICK: the dark line between two cells, as rooted_sheet.py's GAP
EDGE = 16   # PICK: the leaf's margin
ROW = 4     # PICK: cells a row


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def main():
    cells_dir, out, main_sha, page, head, listed = arg('--cells'), arg('--out'), arg('--main'), arg('--page'), arg('--head'), arg('--listed')
    names = [n for n in sorted(os.listdir(cells_dir)) if n.startswith('mutation_storm-') and n.endswith('.cells.json')]
    if len(names) != 1:
        raise SystemExit(f'storm stills: {cells_dir} holds {len(names)} books of the storm line, one wanted')
    b = json.load(open(os.path.join(cells_dir, names[0])))
    if b['page']['dirty'] or not b['page']['commit'].startswith(head):
        raise SystemExit(f"storm stills: the cells are of the page of {b['page']['commit'][:8]} (dirty: {b['page']['dirty']}), not of {head} clean")
    shown = []
    for c in b['cells']:
        im = Image.open(os.path.join(cells_dir, c['file'])).convert('RGB')
        if list(im.size) != list(c['cut'][2:]):
            raise SystemExit(f"storm stills: {c['file']} is {im.size}, its cut says {c['cut'][2:]}")
        shown.append((c, im))
    for i in range(len(shown)):
        for j in range(i + 1, len(shown)):
            if shown[i][1].tobytes() == shown[j][1].tobytes():
                raise SystemExit('storm stills: two cells are equal pixel for pixel')
    cell = shown[0][1].size[0]
    rows = (len(shown) + ROW - 1) // ROW
    width = EDGE * 2 + ROW * cell + GAP * (ROW - 1)
    window = WINDOW_WORDS[b['window']]
    lines = [
        ("DUSK KNIGHT. THE STATIC CHARGE'S CRACKLES ARE DRAWN OVER THE KNIGHT", INK),
        (PARTNER, WARN),
        (GUARD, WARN),
        ('Stills of the built game\'s own page, ' + page + ', over main ' + main_sha + f'; one ride of the real rules (the Thunder Bell as the starter, land 1 level 1, seed 20261202, the rider kept alive), {window}: {len(shown)} scans of the mount\'s storm line in the order of the ride, each on the second step after it is first listed, cut about the knight and pasted pixel for pixel: nothing is scaled.', INK),
        ('WHAT A FRESH EYE FAULTS (STATED): the blue crackles stand round the knight AND ON HIM: his armour, his cape and the horse are hidden or read dark blue where one lies over him (one thing reads as another; parts pass through each other).', INK),
        ('THE SCENE\'S LIST: ' + listed, INK),
        ('MEASURED by the script: no two cells equal pixel for pixel; each as large as its cut says; the book of the page named, its tree clean. NOT MEASURED on the stills: which lights are the storm line\'s and that they lie over him (the eye\'s, and the list\'s above).', DIM),
    ]
    head_lines, font, top = head_of(lines, width, size=13, lead=17, top=14)
    small = ImageFont.truetype(FONT, 11)
    leaf = Image.new('RGB', (width, top + rows * (cell + 24) + 10), GROUND)
    d = ImageDraw.Draw(leaf)
    for n, (text, ink, y) in enumerate(head_lines):
        d.text((EDGE, y), text, font=ImageFont.truetype(BOLD, 13) if n == 0 else font, fill=ink)
    for n, (c, im) in enumerate(shown):
        x, y = EDGE + (n % ROW) * (cell + GAP), top + (n // ROW) * (cell + 24)
        leaf.paste(im, (x, y))
        d.text((x, y + cell + 5), f"step {int(c['show']):,}, tick {int(c['tick']):,}; {im.size[0]}x{im.size[1]} of the window {c['window'][0]}x{c['window'][1]}", font=small, fill=DIM)
    name = f"Dusk Knight - The Static Charges crackles over the knight, {window}, {len(shown)} scans of one ride, the page of {head} - main {main_sha} - {leaf.size[0]}x{leaf.size[1]}.png"
    path = os.path.join(out, name)
    leaf.save(path, optimize=True)
    size = os.path.getsize(path)
    if size > 3_000_000:
        raise SystemExit(f'storm stills: {size} B is over the proofs\' limit')
    print(f'  {size} B  {name}')
    print(f'storm stills: {len(shown)} cells; no two equal; each as large as its cut')


if __name__ == '__main__':
    main()
