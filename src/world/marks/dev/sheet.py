"""Sheets of the marks' proof that are no pair with an approved moment (Q6's proof; proof.mjs calls it).

    python3 src/world/marks/dev/sheet.py windows --out <out.png> <wide.png> <ipad.png> <upright.png> <sideways.png>
    python3 src/world/marks/dev/sheet.py beside --out <out.png> <marked.png> <bare.png> [<marked.png> <bare.png> ...]
    python3 src/world/marks/dev/sheet.py accent --out <out.png> --colour <RRGGBB> <first.png> <after.png>
    python3 src/world/marks/dev/sheet.py field --out <out.png> --box <x>,<y>,<w>,<h> <stand-in.png> <painted.png>

`windows`: the four windows of one step at half size on one sheet: the wide window over the iPad's at the
left, the upright phone at the right, the sideways phone under them. `beside`: each `marked` still cut
about what the marks changed in it (against `bare`, the same step and window with no mark) and the cuts
laid side by side, all cut to the size of the largest change and some room. `accent`: the strike's first
step beside the step after it, both cut about the places of `first` that are of the colour handed whole (the
palette's pale colour, which the rim accent lays on the outer edge) and laid side by side at 300%, each
pixel three across. `field`: the same box of two stills of one step (the stand-in page at the left, the
game's own at the right) at the same size above and at 300% under. No letter and no number is drawn on a picture. Reads PIL and numpy.
"""
import sys

import numpy as np
from PIL import Image

from differ import refuse_equal

ROOM = 60


def half(path):
    im = Image.open(path).convert("RGB")
    return im.resize((im.width // 2, im.height // 2), Image.Resampling.LANCZOS)


def proved(named):
    """The lead's rule of Dec 3, 2026, 11:33 PM MT: no sheet where two of its pictures are one and the same."""
    for line in refuse_equal(named, "sheet"):
        print(line)


def windows(out, paths):
    wide, ipad, upright, sideways = (half(p) for p in paths)
    proved([(p, np.array(im)) for p, im in zip(paths, (wide, ipad, upright, sideways))])
    left = max(wide.width, ipad.width)
    top = max(wide.height + ipad.height, upright.height)
    sheet = Image.new("RGB", (max(left + upright.width, sideways.width), top + sideways.height), (0, 0, 0))
    sheet.paste(wide, (0, 0))
    sheet.paste(ipad, (0, wide.height))
    sheet.paste(upright, (left, 0))
    sheet.paste(sideways, (0, top))
    sheet.save(out)
    print(f"sheet: {out}: {sheet.width} x {sheet.height}, four windows at half size")


def change(marked, bare):
    a = np.array(marked).astype(np.int16)
    b = np.array(bare).astype(np.int16)
    ys, xs = np.nonzero(np.any(np.abs(a - b) > 8, axis=-1))
    if xs.size == 0:
        raise SystemExit("no mark was found")
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def beside(out, paths):
    if not paths or len(paths) % 2:
        raise SystemExit(__doc__)
    cuts = []
    for k in range(0, len(paths), 2):
        marked = Image.open(paths[k]).convert("RGB")
        bare = Image.open(paths[k + 1]).convert("RGB")
        cuts.append((marked, change(marked, bare)))
    w = min(max(c[1][2] - c[1][0] for c in cuts) + ROOM, min(c[0].width for c in cuts))
    h = min(max(c[1][3] - c[1][1] for c in cuts) + ROOM, min(c[0].height for c in cuts))
    sheet = Image.new("RGB", (w * len(cuts), h), (0, 0, 0))
    laid = []
    for i, (marked, box) in enumerate(cuts):
        x0 = min(max((box[0] + box[2] - w) // 2, 0), marked.width - w)
        y0 = min(max((box[1] + box[3] - h) // 2, 0), marked.height - h)
        laid.append(marked.crop((x0, y0, x0 + w, y0 + h)))
        sheet.paste(laid[i], (i * w, 0))
    proved([(paths[2 * i], np.array(cut)) for i, cut in enumerate(laid)])
    sheet.save(out)
    print(f"sheet: {out}: {sheet.width} x {sheet.height}, {len(cuts)} cut(s) of {w} x {h} side by side")


TIMES = 3


def accent(out, colour, paths):
    first, after = (Image.open(p).convert("RGB") for p in paths)
    want = np.array([int(colour[k:k + 2], 16) for k in (0, 2, 4)], dtype=np.uint8)
    ys, xs = np.nonzero(np.all(np.array(first) == want, axis=-1))
    if xs.size == 0:
        raise SystemExit(f"no place of the colour {colour} was found in {paths[0]}")
    x0, y0 = max(int(xs.min()) - ROOM, 0), max(int(ys.min()) - ROOM, 0)
    x1, y1 = min(int(xs.max()) + 1 + ROOM, first.width), min(int(ys.max()) + 1 + ROOM, first.height)
    w, h = (x1 - x0) * TIMES, (y1 - y0) * TIMES
    proved([(p, np.array(im.crop((x0, y0, x1, y1)))) for p, im in zip(paths, (first, after))])
    sheet = Image.new("RGB", (w * 2, h), (0, 0, 0))
    for i, im in enumerate((first, after)):
        sheet.paste(im.crop((x0, y0, x1, y1)).resize((w, h), Image.Resampling.NEAREST), (i * w, 0))
    sheet.save(out)
    in_after = int(np.count_nonzero(np.all(np.array(after.crop((x0, y0, x1, y1))) == want, axis=-1)))
    print(f"sheet: {out}: {sheet.width} x {sheet.height}, two cuts of {x1 - x0} x {y1 - y0} at {TIMES * 100}%; places of {colour}: {xs.size} in the first, {in_after} in the same cut of the one after")


def field(out, box, paths):
    x, y, w, h = (int(v) for v in box.split(","))
    cuts = [Image.open(p).convert("RGB").crop((x, y, x + w, y + h)) for p in paths]
    proved([(p, np.array(cut)) for p, cut in zip(paths, cuts)])
    sheet = Image.new("RGB", (w * TIMES * 2, h + h * TIMES), (0, 0, 0))
    for i, cut in enumerate(cuts):
        sheet.paste(cut, (i * w * TIMES + (w * TIMES - w) // 2, 0))
        sheet.paste(cut.resize((w * TIMES, h * TIMES), Image.Resampling.NEAREST), (i * w * TIMES, h))
    sheet.save(out)
    differ = int(np.count_nonzero(np.any(np.array(cuts[0]) != np.array(cuts[1]), axis=-1)))
    print(f"sheet: {out}: {sheet.width} x {sheet.height}, the box {w} x {h} at {x}, {y} of two stills at the same size above and at {TIMES * 100}% under; {differ} of its {w * h} places differ")


def main():
    argv = sys.argv[1:]
    if len(argv) < 4 or argv[0] not in ("windows", "beside", "accent", "field") or "--out" not in argv:
        raise SystemExit(__doc__)
    way = argv.pop(0)
    i = argv.index("--out")
    out = argv[i + 1]
    del argv[i:i + 2]
    if way == "accent":
        if "--colour" not in argv:
            raise SystemExit(__doc__)
        i = argv.index("--colour")
        colour = argv[i + 1]
        del argv[i:i + 2]
        if len(argv) != 2:
            raise SystemExit(__doc__)
        accent(out, colour, argv)
        return
    if way == "field":
        if "--box" not in argv:
            raise SystemExit(__doc__)
        i = argv.index("--box")
        box = argv[i + 1]
        del argv[i:i + 2]
        if len(argv) != 2:
            raise SystemExit(__doc__)
        field(out, box, argv)
        return
    if way == "windows":
        if len(argv) != 4:
            raise SystemExit(__doc__)
        windows(out, argv)
    else:
        beside(out, argv)


if __name__ == "__main__":
    main()
