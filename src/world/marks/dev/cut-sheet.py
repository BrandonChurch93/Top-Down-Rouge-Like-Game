"""The sheet of the marks whose paint stops at a wall (MARKS 22; Q6's proof).

    PYTHONDONTWRITEBYTECODE=1 python3 cut-sheet.py --window <wide|phoneUpright> --out <dir>
        --row "<row>@<stills dir>=<the row's name>" [--row ...]

Reads the stills of dev/cut-still.mjs (<row>-<window>-whole.png, -cut.png, -bare.png: one moment drawn with
no item handed the word `paintCut`, with each mark handed it, and with no mark at all) and FACTS.json beside
them (the ring wall's face and the walls' bodies as the STATE holds them, in px of the page), and lays one
sheet for the window: a row for each `--row`, under its name; in each the still with no word and the still
with the word, the same crop, and beside them one place where the paint meets the wall at 300 percent, with
no word and with it. The columns' names stand above.

The lead's rule of Dec 3, 2026, 11:33 PM MT (a sheet that sets two states side by side "is made by a script
that PROVES the stills differ ... and where the sheet claims a size or a place, that size or place measured
on the still itself"): no sheet is written where two of a row's three stills are one picture (differ.py),
and what the sheet claims is read from the DRAWN stills, held against the state's wall:
  - PAST THE WALL (past the ring wall's face; in a map wall's body): how many pixels the marks painted there
    (a pixel is painted where the still is not the bare one) with no word and with it, and how far past the
    face the farthest painted pixel of each lies; at a map wall the same count BEHIND it too (clear of its
    body, on its far side from the marks). A ring row is REFUSED where the still with the word paints
    farther past the face than SEAM, or where the still with no word paints nothing past it (the row would
    show no cut).
  - BEFORE THE WALL (farther than SEAM before it): how many pixels the two stills differ in, how many of
    those are the other still's picture one pixel aside (a line that lies a pixel off), and of the rest the
    count and the widest difference of a channel.
Every number here is the tool's own, of pixels of a picture: none is a number of the game.
Reads PIL, numpy and cv2. The sheet is refused at 3,000,000 B or more (the lead's cap of a proof).
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from differ import refuse_equal

WHO = "cut sheet"
SHOWS = ("whole", "cut", "bare")
# How near the wall's line a pixel is the seam's and no side's, in px of the still: the edge's soft pixel
# and the round cut's own stair (wall-cut.ts: a round cut lies off to the side of more paint).
SEAM = 3
# A pixel is "the other still's picture one pixel aside" where a neighbour there is within this of it.
ASIDE = 8
# The layout: a picture's widest side on the sheet, the place at 300 percent, the gaps, the words.
WIDE = 520
PLACE = 96
TIMES = 3
GAP = 8
PAD = 40
WORDS = 22
CAP = 3_000_000
COLUMNS = ("NO WORD HANDED: PAINTED WHOLE", "paintCut HANDED: MARKS 22", "WHERE PAINT MEETS WALL AT 300 PERCENT: WHOLE, CUT")
FONTS = ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf")


def fault(words):
    raise SystemExit(f"{WHO}: REFUSED: {words}")


def font(size):
    for path in FONTS:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def load(path):
    if not os.path.exists(path):
        fault(f"{path} is not there: make the stills first (dev/cut-still.mjs)")
    return np.array(Image.open(path).convert("RGB"))


def changed(a, b):
    return np.any(a != b, axis=-1)


def past_of(fact, shape):
    """How far each pixel lies past the wall, in px: over 0 past the ring wall's face (in a wall's body),
    under 0 before it. And the words for it."""
    h, w = shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float64)
    ring = fact.get("ring")
    if ring:
        return np.hypot(xx - ring["x"], yy - ring["y"]) - ring["r"], "past the ring wall's face", None
    walls = fact.get("walls") or []
    if not walls:
        fault(f"{fact['file']}: the state holds neither a locked ring wall nor a wall that cuts a mark")
    far = np.full((h, w), -1e9)
    sides = []
    for q in walls:
        ax, ay, bx, by = q["a"]["x"], q["a"]["y"], q["b"]["x"], q["b"]["y"]
        dx, dy = bx - ax, by - ay
        long = dx * dx + dy * dy
        t = np.clip(((xx - ax) * dx + (yy - ay) * dy) / long, 0, 1) if long > 0 else np.zeros((h, w))
        deep = q["r"] - np.hypot(xx - ax - dx * t, yy - ay - dy * t)
        far = np.maximum(far, deep)
        # Which side of the wall's spine a pixel lies on, and whether it lies clear of the body.
        sides.append((np.sign(dx * (yy - ay) - dy * (xx - ax)), deep < 0))
    return far, "in a map wall's body", sides


def behind(sides, painted):
    """The pixels that lie behind a map wall: clear of its body, on the side of its spine where the fewer
    of the painted pixels lie (the marks stand before the wall)."""
    out = np.zeros(painted.shape, bool)
    for side, clear in sides:
        fore = 1 if np.count_nonzero(painted & (side > 0)) >= np.count_nonzero(painted & (side < 0)) else -1
        out |= clear & (side == -fore)
    return out


def aside(a, b, where):
    """Of the pixels `where`, which are in `b` the picture of `a` one pixel aside (or `a`'s of `b`)."""
    ai, bi = a.astype(np.int16), b.astype(np.int16)
    best = np.full(a.shape[:2], 255, np.int16)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dx == 0 and dy == 0:
                continue
            for near, of in ((ai, bi), (bi, ai)):
                moved = np.roll(np.roll(near, dy, axis=0), dx, axis=1)
                best = np.minimum(best, np.abs(moved - of).max(axis=-1))
    return where & (best <= ASIDE)


def clamp(box, shape):
    x0, y0, x1, y1 = box
    return max(0, x0), max(0, y0), min(shape[1], x1), min(shape[0], y1)


def row(word, window):
    head, name = word.split("=", 1)
    key, directory = head.split("@", 1)
    facts = json.load(open(os.path.join(directory, "FACTS.json")))["stills"]
    of = {f["show"]: f for f in facts if f["row"] == key and f["window"] == window}
    if set(of) != set(SHOWS):
        fault(f"{directory}/FACTS.json holds no three stills of the row {key} in the window {window}")
    still = {s: load(os.path.join(directory, f"{key}-{window}-{s}.png")) for s in SHOWS}
    who = f"{WHO}: {key} {window}"
    lines = refuse_equal([(f"{key}-{window}-{s}.png", still[s]) for s in SHOWS], who)
    if of["cut"]["handed"]["items"] == 0 or of["whole"]["handed"]["items"] != 0:
        fault(f"{key} {window}: the still of the cut handed the word to {of['cut']['handed']['items']} items, the whole one to {of['whole']['handed']['items']}")
    past, where, sides = past_of(of["cut"], still["cut"].shape)
    ringed = sides is None
    painted = {s: changed(still[s], still["bare"]) for s in ("whole", "cut")}
    beyond = past > 0
    count = {s: int(np.count_nonzero(painted[s] & beyond)) for s in painted}
    far = {s: (float(past[painted[s]].max()) if painted[s].any() else float("nan")) for s in painted}
    if ringed and far["cut"] > SEAM:
        fault(f"{key} {window}: with the word the marks paint {far['cut']:.2f} px past the ring wall's face as the state holds it, more than the seam of {SEAM} px")
    if ringed and count["whole"] == 0:
        fault(f"{key} {window}: with no word nothing is painted past the ring wall's face: the row would show no cut")
    before = past < -SEAM
    differ = changed(still["whole"], still["cut"]) & before
    moved = aside(still["whole"], still["cut"], differ)
    rest = differ & ~moved
    widest = int(np.abs(still["whole"].astype(np.int16) - still["cut"].astype(np.int16)).max(axis=-1)[rest].max()) if rest.any() else 0
    lines.append(
        f"{who}: MEASURED on the stills, {where}: painted with no word {count['whole']:,} px, with the word {count['cut']:,} px; "
        f"the farthest painted pixel lies {far['whole']:.2f} px past it with no word, {far['cut']:.2f} px with the word (under 0: before it)"
    )
    lines.append(
        f"{who}: MEASURED on the stills, more than {SEAM} px before the wall: {int(np.count_nonzero(differ)):,} px differ between the two; "
        f"{int(np.count_nonzero(moved)):,} of them are the other still's picture one pixel aside (within {ASIDE} of 255), "
        f"{int(np.count_nonzero(rest)):,} are not (widest difference of a channel {widest} of 255)"
    )
    if not ringed:
        back = behind(sides, painted["whole"] | painted["cut"])
        lines.append(
            f"{who}: MEASURED on the stills, behind a map wall (clear of its body, on its far side from the marks; {int(np.count_nonzero(back)):,} px of the still lie there): "
            f"painted with no word {int(np.count_nonzero(painted['whole'] & back)):,} px, with the word {int(np.count_nonzero(painted['cut'] & back)):,} px"
        )
    # The crop: all the marks painted in either still, a margin about them.
    either = painted["whole"] | painted["cut"]
    ys, xs = np.nonzero(either)
    box = clamp((int(xs.min()) - PAD, int(ys.min()) - PAD, int(xs.max()) + 1 + PAD, int(ys.max()) + 1 + PAD), either.shape)
    # The place at 300 percent: where the painted ground of the whole still meets the wall's line, the
    # topmost such pixel at a ring wall (the leftmost at a map wall): an end of the mark's edge at the wall.
    at = painted["whole"] & (past > -SEAM) & (past < 0)
    ys, xs = np.nonzero(at)
    if len(ys) == 0:
        fault(f"{key} {window}: no painted pixel of the whole still lies at the wall's line")
    i = int(np.lexsort((xs, ys))[0]) if ringed else int(np.lexsort((ys, xs))[0])
    cx, cy = int(xs[i]), int(ys[i])
    half = PLACE // 2
    x0 = min(max(cx - half, 0), either.shape[1] - PLACE)
    y0 = min(max(cy - half, 0), either.shape[0] - PLACE)
    place = (x0, y0, x0 + PLACE, y0 + PLACE)
    lines.append(f"{who}: the crop {box[2] - box[0]} x {box[3] - box[1]} px at ({box[0]}, {box[1]}); the place at {TIMES * 100} percent {PLACE} x {PLACE} px at ({x0}, {y0})")
    return {"name": name, "still": still, "box": box, "place": place, "lines": lines}


def lay(rows, window, out):
    f = font(15)
    pictures = []
    for r in rows:
        x0, y0, x1, y1 = r["box"]
        share = min(1.0, WIDE / max(x1 - x0, y1 - y0))
        size = (max(1, round((x1 - x0) * share)), max(1, round((y1 - y0) * share)))
        two = [Image.fromarray(r["still"][s][y0:y1, x0:x1]).resize(size, Image.LANCZOS) for s in ("whole", "cut")]
        px0, py0, px1, py1 = r["place"]
        near = [Image.fromarray(r["still"][s][py0:py1, px0:px1]).resize((PLACE * TIMES, PLACE * TIMES), Image.NEAREST) for s in ("whole", "cut")]
        pictures.append((r["name"], round(share * 100), two, near))
    column = max(p[2][0].width for p in pictures)
    width = GAP + 2 * (column + GAP) + 2 * (PLACE * TIMES + GAP)
    height = WORDS + GAP + sum(WORDS + max(p[2][0].height, PLACE * TIMES) + GAP for p in pictures)
    sheet = Image.new("RGB", (width, height), (16, 16, 20))
    draw = ImageDraw.Draw(sheet)
    xs = (GAP, GAP + column + GAP, GAP + 2 * (column + GAP))
    for x, words in zip(xs, COLUMNS):
        draw.text((x, 3), words, font=f, fill=(255, 255, 255))
    y = WORDS + GAP
    for name, percent, two, near in pictures:
        draw.text((GAP, y + 2), f"{name} (the two pictures at {percent} percent)", font=f, fill=(255, 214, 120))
        y += WORDS
        sheet.paste(two[0], (xs[0], y))
        sheet.paste(two[1], (xs[1], y))
        sheet.paste(near[0], (xs[2], y))
        sheet.paste(near[1], (xs[2] + PLACE * TIMES + GAP, y))
        y += max(two[0].height, PLACE * TIMES) + GAP
    os.makedirs(out, exist_ok=True)
    scratch = os.path.join(out, f"cut-sheet-{window}.png")
    sheet.save(scratch, optimize=True)
    size = os.path.getsize(scratch)
    if size >= CAP:
        os.remove(scratch)
        fault(f"the sheet of the window {window} is {size:,} B, {CAP:,} B or more: lay fewer rows or narrower pictures")
    return scratch, sheet.size, size


def main(argv):
    def one(name):
        return argv[argv.index(name) + 1] if name in argv else None
    window, out = one("--window"), one("--out")
    words = [argv[i + 1] for i, a in enumerate(argv[:-1]) if a == "--row"]
    if not window or not out or not words:
        raise SystemExit(__doc__)
    rows = [row(w, window) for w in words]
    for r in rows:
        print("\n".join(r["lines"]))
    path, (w, h), size = lay(rows, window, out)
    # Read back: the sheet that was written is the one that is named.
    back = Image.open(path)
    if back.size != (w, h):
        fault(f"{path} reads back {back.size}, laid {w} x {h}")
    print(f"{WHO}: {path} {w}x{h}, {size:,} B, {len(rows)} rows")


if __name__ == "__main__":
    main(sys.argv[1:])
