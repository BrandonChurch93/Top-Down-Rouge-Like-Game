"""The filled chevron's body at three strengths, ONE STRIP for the third sheet (the painter's own question:
CHEVRON.fillOf was set by eye; the approved FX6-2 and FX6-4 show an edge clearly lighter than the body).

    python3 src/world/marks/dev/chevron3-fill.py --stills <k>:<folder>,<k>:<folder>,... --own <k>
        --land <LA1> --window <wide> --share <50> --title <words> --out <out.png>

Each `<folder>` holds chevron-still.mjs's stills of `--ways` of a Charge lane (the Cut-in's filled two) made
with CHEVRON.fillOf at `<k>`: the sheet's own (`--own`) as named, the others SET BY HAND (a probe: nothing of
them is committed). The strip: the lane at 100% and at 300% (nearest neighbour) at each strength.
Read from the stills (a tool's figures, STATED): the stills differ, each from each (differ.py, MEASURED: the
tool writes no strip where two are one); THE BODY is where the weakest and the strongest still differ; of each
still the body's mean colour and how many levels of 255 it stands off the edge's colour, which is read on the
same still as the commonest colour of the pixels that touch the body and do not differ.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal  # noqa: E402

NEAR = 4
BIG = 3
MARGIN_L = 0.25
GUTTER = 12
INK = (232, 232, 228)
PAPER = (26, 26, 28)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def main(argv):
    stills, own, land, window, out = arg(argv, "--stills"), arg(argv, "--own"), arg(argv, "--land", "LA1"), arg(argv, "--window", "wide"), arg(argv, "--out")
    share = int(arg(argv, "--share", "50"))
    if not (stills and own and out):
        raise SystemExit(__doc__)
    who = f"chevron fill strip: {land} {window}"
    sets = sorted((float(k), k, d) for k, d in (x.split(":", 1) for x in stills.split(",")))
    pics = []
    for _, k, d in sets:
        facts = {s["shot"]: s for s in json.load(open(os.path.join(d, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window and s["lane"] == "charge"}
        f = facts[f"filled-{share:02d}"]
        floor = np.array(Image.open(os.path.join(d, os.path.basename(facts["floor"]["file"]))).convert("RGB"))
        pics.append((k, np.array(Image.open(os.path.join(d, os.path.basename(f["file"]))).convert("RGB")), floor, f["pxPerL"]))
    lines = refuse_equal([(f"the body at {k}", p) for k, p, _, _ in pics], who)
    for line in lines:
        print(line)

    def apart(a, b, by):
        return np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=-1) >= by

    body = apart(pics[0][1], pics[-1][1], NEAR)
    if not body.any():
        raise SystemExit(f"{who}: REFUSED: the weakest and the strongest still show no body")
    ring = ndimage.binary_dilation(body, structure=np.ones((3, 3))) & ~body
    ppl = pics[0][3]
    lane = apart(pics[0][1], pics[0][2], NEAR)
    ys, xs = np.nonzero(lane)
    m = int(MARGIN_L * ppl)
    h, w = lane.shape
    box = (max(0, xs.min() - m), max(0, ys.min() - m), min(w, xs.max() + m + 1), min(h, ys.max() + m + 1))
    small = ImageFont.truetype(FONT, 13)
    head = ImageFont.truetype(BOLD, 16)

    def wrap(words, f, width):
        res, line = [], ""
        for word in words.split():
            tried = f"{line} {word}".strip()
            if line and f.getlength(tried) > width - 4:
                res.append(line)
                line = word
            else:
                line = tried
        return res + [line]

    cells = []
    for k, p, _, _ in pics:
        mean = p[body].mean(axis=0)
        near = p[ring]
        colours, counts = np.unique(near.reshape(-1, 3), axis=0, return_counts=True)
        edge = colours[counts.argmax()]
        off = float(np.abs(mean - edge).max())
        said = f"THE BODY AT {k} OF THE BRIGHT" + (" (as named: the sheet's)" if k == own else " (the number SET BY HAND)") + f": the body's mean colour {int(mean[0])}, {int(mean[1])}, {int(mean[2])}; {off:.0f} levels of 255 off its edge's {int(edge[0])}, {int(edge[1])}, {int(edge[2])}"
        print(f"{who}: {said}; the body {int(body.sum())} px")
        im = Image.fromarray(p[box[1]:box[3], box[0]:box[2]])
        cells.append((im.resize((im.width * BIG, im.height * BIG), Image.NEAREST), im, said))
    title = wrap(arg(argv, "--title", "The filled chevron's body at three strengths"), head, sum(c[0].width for c in cells) + GUTTER * (len(cells) + 1))
    top = 14 + len(title) * 22
    tall = cells[0][0].height
    lines_most = max(len(wrap(c[2], small, c[0].width)) for c in cells)
    width_px = sum(c[0].width for c in cells) + GUTTER * (len(cells) + 1)
    height = top + tall + 6 + lines_most * 16 + GUTTER + cells[0][1].height + 22 + GUTTER
    sheet = Image.new("RGB", (width_px, height), PAPER)
    pen = ImageDraw.Draw(sheet)
    for q, part in enumerate(title):
        pen.text((GUTTER, 8 + q * 22), part, fill=INK, font=head)
    x = GUTTER
    for bigger, same, said in cells:
        sheet.paste(bigger, (x, top))
        for q, part in enumerate(wrap(said, small, bigger.width)):
            pen.text((x, top + tall + 3 + q * 16), part, fill=INK, font=small)
        y2 = top + tall + 6 + lines_most * 16 + GUTTER
        sheet.paste(same, (x, y2))
        pen.text((x + same.width + 8, y2 + 4), "the same at 100%", fill=INK, font=small)
        x += bigger.width + GUTTER
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    sheet.save(out, optimize=True)
    print(f"{who}: the stills differ, each from each ({len(lines)} pairs); wrote {out}, {width_px} x {height}, {os.path.getsize(out)} B")


if __name__ == "__main__":
    main(sys.argv[1:])
