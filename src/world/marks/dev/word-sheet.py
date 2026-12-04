"""One sheet of the neutral families on the built page (the lead's mail of Dec 3, 2026, 12:03 PM MT: "one
sheet at play size on the built page, looked at by me, before any goes in a pack").

    python3 src/world/marks/dev/word-sheet.py --out <out.png> --steps <n,n,n> --dir <stills> <stem> [<stem> ...]

`<stills>` holds still.mjs's files of each step: `marks-s<step>-wide-bare.png` (no mark) and
`marks-s<step>-wide-<stem>.png` (the family, `--word`). A row a stem: the still of each step cut about what
the mark changed in it (against the bare still of the same step), all cuts of a row of one size, at the
page's own size (100%); at the row's right the last step's cut again at 300%, each pixel three across, cut to
the mark and a little room. A cut wider than the sheet's 300% room is cut about the mark's top. No letter and
no number is drawn on the picture. Reads PIL.
"""
import sys

from PIL import Image, ImageChops

ROOM = 28
GUTTER = 12
GROUND = (38, 38, 42)
BIG = 3
BIG_MOST = 200


def bbox(still, bare):
    d = ImageChops.difference(still, bare).point(lambda v: 255 if v > 24 else 0).convert("L")
    return d.getbbox()


def main(argv):
    out = argv[argv.index("--out") + 1]
    steps = argv[argv.index("--steps") + 1].split(",")
    where = argv[argv.index("--dir") + 1]
    stems = [a for i, a in enumerate(argv) if not a.startswith("--") and (i == 0 or argv[i - 1] not in ("--out", "--steps", "--dir"))]
    rows = []
    for stem in stems:
        stills = [Image.open(f"{where}/marks-s{s}-wide-{stem}.png").convert("RGB") for s in steps]
        bares = [Image.open(f"{where}/marks-s{s}-wide-bare.png").convert("RGB") for s in steps]
        boxes = [bbox(a, b) for a, b in zip(stills, bares)]
        w = max(b[2] - b[0] for b in boxes) + ROOM * 2
        h = max(b[3] - b[1] for b in boxes) + ROOM * 2
        cuts = []
        for im, b in zip(stills, boxes):
            cx, cy = (b[0] + b[2]) // 2, (b[1] + b[3]) // 2
            x0 = min(max(0, cx - w // 2), im.width - w)
            y0 = min(max(0, cy - h // 2), im.height - h)
            cuts.append(im.crop((x0, y0, x0 + w, y0 + h)))
        b = boxes[-1]
        bw = min(b[2] - b[0] + ROOM, BIG_MOST)
        bh = min(b[3] - b[1] + ROOM, BIG_MOST)
        cx = (b[0] + b[2]) // 2
        x0 = max(0, cx - bw // 2)
        y0 = max(0, b[1] - ROOM // 2)
        big = stills[-1].crop((x0, y0, x0 + bw, y0 + bh)).resize((bw * BIG, bh * BIG), Image.Resampling.NEAREST)
        rows.append((cuts, big))
    width = max(sum(c.width for c in cuts) + GUTTER * len(cuts) + big.width for cuts, big in rows) + GUTTER * 2
    height = sum(max(cuts[0].height, big.height) for cuts, big in rows) + GUTTER * (len(rows) + 1)
    sheet = Image.new("RGB", (width, height), GROUND)
    y = GUTTER
    for cuts, big in rows:
        x = GUTTER
        for c in cuts:
            sheet.paste(c, (x, y))
            x += c.width + GUTTER
        sheet.paste(big, (x, y))
        y += max(cuts[0].height, big.height) + GUTTER
    sheet.save(out)
    print(f"word sheet: {out}: {sheet.width} x {sheet.height}; rows {', '.join(stems)}; steps {', '.join(steps)}")


main(sys.argv[1:])
