#!/usr/bin/env python3
"""
THE THUNDER BELL'S STRIKE OVER THE KNIGHT (the keeper's row O2656; the lead's fx54 of Dec 10, 2026, 6:07 AM MT):
the cells of the sweep (rooted_stills.py) on which another weapon of the ride's build, the Thunder Bell, lays its
strike over him, set side by side at their own size. Nothing is scaled.

  python3 assets-src/fx-curse/bell_stills.py --cells <dir of the cells and their books> --main 817cc4b7 --head <sha of the page> \\
      --page "<what page the cells are of>" --out assets-src/fx-curse/proof

PROVES before the picture is written, and breaks if a proof fails: no two cells are equal pixel for pixel; every
cell is as large as its book's cut says; every cell's book names the page of the head named, its tree clean.
WHAT IS NOT MEASURED: that the lights are the Bell's and that they lie over him. That is the eye's (STATED).
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, WARN, head_of  # noqa: E402

GUARD = 'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'
# The cells: the book (a ride's window) and the step shown. Found by the eye on the sweep's leaves, not by a rule.
CELLS = [('blight_curse-la1-1-ipad', 8460), ('blight_curse-la1-1-phoneSideways', 6020), ('blight_curse-la1-1-phoneSideways', 21722)]
WINDOW_WORDS = {'ipad': 'the iPad', 'phoneSideways': 'the sideways phone'}
GAP = 6     # PICK: the dark line between two cells, as rooted_sheet.py's GAP
EDGE = 16   # PICK: the leaf's margin


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def main():
    cells_dir, out, main_sha, page, head = arg('--cells'), arg('--out'), arg('--main'), arg('--page'), arg('--head')
    shown = []
    for book, step in CELLS:
        b = json.load(open(os.path.join(cells_dir, book + '.cells.json')))
        if b['page']['dirty'] or not b['page']['commit'].startswith(head):
            raise SystemExit(f"bell stills: the cells of {book} are of the page of {b['page']['commit'][:8]} (dirty: {b['page']['dirty']}), not of {head} clean")
        hit = [c for c in b['cells'] if int(c['show']) == step]
        if len(hit) != 1:
            raise SystemExit(f'bell stills: {len(hit)} cells of {book} at step {step}')
        c = hit[0]
        im = Image.open(os.path.join(cells_dir, c['file'])).convert('RGB')
        if list(im.size) != list(c['cut'][2:]):
            raise SystemExit(f"bell stills: {c['file']} is {im.size}, its cut says {c['cut'][2:]}")
        shown.append((book.rsplit('-', 1)[1], c, im))
    for i in range(len(shown)):
        for j in range(i + 1, len(shown)):
            if shown[i][2].size == shown[j][2].size and shown[i][2].tobytes() == shown[j][2].tobytes():
                raise SystemExit('bell stills: two cells are equal pixel for pixel')
    width = EDGE * 2 + sum(im.size[0] for _, _, im in shown) + GAP * (len(shown) - 1)
    lines = [
        ("DUSK KNIGHT. THE THUNDER BELL'S STRIKE IS DRAWN OVER THE KNIGHT (the keeper's row O2656)", INK),
        (PARTNER, WARN),
        (GUARD, WARN),
        ('Stills of the built game\'s own page, ' + page + ', over main ' + main_sha + '; rides of the real rules, the Blight Curse as the starter, land 1 level 1, seed 20261202, the rider kept alive (so his bar may read empty). Each cell is cut about the knight and pasted pixel for pixel: nothing is scaled.', INK),
        ("WHAT A FRESH EYE FAULTS (STATED): where the foe the Bell strikes stands at him, the lightning lies over the horse and the rider and the horse reads dark blue (parts pass through each other). RULED by the lead (fx54): the pair thunder_bell and circle is listed under the knight, over every enemy and its marks; the scene builder's to build.", INK),
        ('MEASURED by the script: no two cells equal pixel for pixel; each as large as its cut says; each of the page named, its tree clean. NOT MEASURED: that the lights are the Bell\'s (by the eye and the ride\'s build).', DIM),
    ]
    head, font, top = head_of(lines, width, size=13, lead=17, top=14)
    small = ImageFont.truetype(FONT, 11)
    tall = max(im.size[1] for _, _, im in shown)
    leaf = Image.new('RGB', (width, top + tall + 44), GROUND)
    d = ImageDraw.Draw(leaf)
    for n, (text, ink, y) in enumerate(head):
        d.text((EDGE, y), text, font=ImageFont.truetype(BOLD, 13) if n == 0 else font, fill=ink)
    x = EDGE
    for window, c, im in shown:
        leaf.paste(im, (x, top))
        d.text((x, top + im.size[1] + 6), f"{WINDOW_WORDS[window]}, step {int(c['show']):,}, tick {int(c['tick']):,}", font=small, fill=DIM)
        d.text((x, top + im.size[1] + 20), f"{im.size[0]}x{im.size[1]} of the window {c['window'][0]}x{c['window'][1]}", font=small, fill=DIM)
        x += im.size[0] + GAP
    name = f"Dusk Knight - The Thunder Bells strike over the knight, iPad step 8460, sideways phone steps 6020 and 21722 - main {main_sha} - {leaf.size[0]}x{leaf.size[1]}.png"
    path = os.path.join(out, name)
    leaf.save(path, optimize=True)
    size = os.path.getsize(path)
    if size > 3_000_000:
        raise SystemExit(f'bell stills: {size} B is over the proofs\' limit')
    print(f'  {size} B  {name}')
    print(f'bell stills: {len(shown)} cells; no two equal; each as large as its cut')


if __name__ == '__main__':
    main()
