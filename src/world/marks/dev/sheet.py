"""Sheets of the marks' proof that are no pair with an approved moment (Q6's proof; proof.mjs calls it).

    python3 src/world/marks/dev/sheet.py windows --out <out.png> <wide.png> <ipad.png> <upright.png> <sideways.png>
    python3 src/world/marks/dev/sheet.py beside --out <out.png> <marked.png> <bare.png> [<marked.png> <bare.png> ...]

`windows`: the four windows of one step at half size on one sheet: the wide window over the iPad's at the
left, the upright phone at the right, the sideways phone under them. `beside`: each `marked` still cut
about what the marks changed in it (against `bare`, the same step and window with no mark) and the cuts
laid side by side, all cut to the size of the largest change and some room. No letter and no number is
drawn on a picture. Reads PIL and numpy.
"""
import sys

import numpy as np
from PIL import Image

ROOM = 60


def half(path):
    im = Image.open(path).convert("RGB")
    return im.resize((im.width // 2, im.height // 2), Image.Resampling.LANCZOS)


def windows(out, paths):
    wide, ipad, upright, sideways = (half(p) for p in paths)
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
    for i, (marked, box) in enumerate(cuts):
        x0 = min(max((box[0] + box[2] - w) // 2, 0), marked.width - w)
        y0 = min(max((box[1] + box[3] - h) // 2, 0), marked.height - h)
        sheet.paste(marked.crop((x0, y0, x0 + w, y0 + h)), (i * w, 0))
    sheet.save(out)
    print(f"sheet: {out}: {sheet.width} x {sheet.height}, {len(cuts)} cut(s) of {w} x {h} side by side")


def main():
    argv = sys.argv[1:]
    if len(argv) < 4 or argv[0] not in ("windows", "beside") or "--out" not in argv:
        raise SystemExit(__doc__)
    way = argv.pop(0)
    i = argv.index("--out")
    out = argv[i + 1]
    del argv[i:i + 2]
    if way == "windows":
        if len(argv) != 4:
            raise SystemExit(__doc__)
        windows(out, argv)
    else:
        beside(out, argv)


main()
