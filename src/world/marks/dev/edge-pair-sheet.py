# A sheet of ONE place of two stills side by side, at true size and enlarged (every pixel a square, nothing
# smoothed), for a fault that lies in a few pixels (MARKS 110: the pale line beside a body on a rim, with the
# edges' listing and without it):
#   python3 -B src/world/marks/dev/edge-pair-sheet.py --a <still.png> --b <still.png> --word-a "..." --word-b "..."
#       --box x0,y0,x1,y1 --head "..." --out <file.png> [--times 3] [--same <still.png> --word-same "..."]
# IT PROVES THE STILLS DIFFER before it writes: the pixels of the box are counted one by one, and a box with
# no pixel changed stops the sheet; the count, and how many changed by more than a tenth of the scale in a
# channel, are written on the sheet. With --same a third still is laid beside the two and the script says
# whether it is, in the box, the still A pixel for pixel (it writes which; it does not stop on either).
# The stills are another tool's (dev/edge-still.mjs): HAND-SET and HELD, and the head must say so.
import argparse
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The sheet's own: the gaps in px, the colours, and what share of the scale counts as a change an eye may catch.
GAP = 12
EDGE = 20
INK = (20, 20, 24)
PAPER = (244, 242, 236)
MUCH = 0.1


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def wrap(words, fnt, broad):
    """The words in lines no broader than `broad` px in this font."""
    out, line = [], ""
    for word in words.split():
        tried = (line + " " + word).strip()
        if line and fnt.getlength(tried) > broad:
            out.append(line)
            line = word
        else:
            line = tried
    return out + ([line] if line else [])


def changed(a, b):
    """How many pixels of two pictures of one size differ, and how many by more than MUCH of the scale in a channel."""
    d = ImageChops.difference(a, b)
    r, g, bl = d.split()
    most = ImageChops.lighter(ImageChops.lighter(r, g), bl)
    h = most.histogram()
    return sum(h[1:]), sum(h[int(255 * MUCH) + 1:])


def main():
    ap = argparse.ArgumentParser()
    for name in ("a", "b", "word-a", "word-b", "box", "head", "out"):
        ap.add_argument("--" + name, required=True)
    ap.add_argument("--times", type=int, default=3)
    ap.add_argument("--same")
    ap.add_argument("--word-same", default="")
    q = ap.parse_args()
    box = tuple(int(v) for v in q.box.split(","))
    if len(box) != 4 or box[2] <= box[0] or box[3] <= box[1]:
        sys.exit("edge pair sheet: --box asks x0,y0,x1,y1 with a width and a height")
    a = Image.open(q.a).convert("RGB")
    b = Image.open(q.b).convert("RGB")
    if a.size != b.size:
        sys.exit(f"edge pair sheet: the stills are not one size: {a.size} and {b.size}")
    ca, cb = a.crop(box), b.crop(box)
    some, much = changed(ca, cb)
    if some == 0:
        sys.exit("edge pair sheet: NO PIXEL of the box differs between the two stills: no sheet is written")
    cells = [(q.word_a, ca), (q.word_b, cb)]
    said = f"PROVED by this script before it wrote: {some} pixels of the place differ between the two, {much} of them by more than a tenth of the scale."
    if q.same:
        c = Image.open(q.same).convert("RGB")
        if c.size != a.size:
            sys.exit(f"edge pair sheet: the third still is not the size of the two: {c.size}")
        cc = c.crop(box)
        n, _ = changed(ca, cc)
        cells.append((q.word_same, cc))
        said += f" The third is {'the first, pixel for pixel' if n == 0 else f'NOT the first: {n} pixels differ'}."
    w, h = ca.size
    t = q.times
    f, fb, fs = font(22), font(26, True), font(18)
    cell_w = max(w * t, 360)
    width = EDGE * 2 + len(cells) * cell_w + (len(cells) - 1) * GAP
    where = f"The place is the pixels {box[0]},{box[1]} to {box[2]},{box[3]} of a still of {a.size[0]}x{a.size[1]}. Above at true size, below each pixel {t} by {t}, nothing smoothed."
    # The words, each broken to the sheet's breadth: a line that runs off the sheet is a fault of the sheet.
    lines = [(ln, fb, 34) for ln in wrap(q.head, fb, width - EDGE * 2)] + [(ln, fs, 24) for words in (said, where) for ln in wrap(words, fs, width - EDGE * 2)]
    head_h = sum(step for _, _, step in lines) + 14
    height = EDGE + head_h + 30 + h + GAP + 24 + h * t + EDGE
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    y = EDGE
    for ln, fnt, step in lines:
        d.text((EDGE, y), ln, font=fnt, fill=INK)
        y += step
    y0 = EDGE + head_h
    for i, (word, im) in enumerate(cells):
        x = EDGE + i * (cell_w + GAP)
        if f.getlength(word) > cell_w:
            sys.exit(f"edge pair sheet: the word \"{word}\" is broader than its cell: say it shorter")
        d.text((x, y0), word, font=f, fill=INK)
        sheet.paste(im, (x, y0 + 30))
        sheet.paste(im.resize((w * t, h * t), Image.NEAREST), (x, y0 + 30 + h + GAP + 24))
    name = q.out
    sheet.save(name)
    print(f"edge pair sheet: {name} {sheet.size[0]}x{sheet.size[1]}; {said}")


main()
