"""The cure's sheet: a danger mark's rim laid again above the bodies, as built beside two lines.

    python3 src/world/marks/dev/cure-sheet.py rides --window <wide|phoneUpright> --dir <stills of still.mjs>
        --strike <ride.json>:<step> --tell <ride.json>:<step> --thin <stills of pack-still.mjs --lay thin> --out <out.png>
    python3 src/world/marks/dev/cure-sheet.py dense --window <w> --dir <stills of pack-still.mjs --lay dense>
        --land <LA1> --thin <...> --out <out.png>
    python3 src/world/marks/dev/cure-sheet.py thin --window <w> --dir <stills of pack-still.mjs --lay thin>
        --land <LA1> --marks <live|tell|live,tell> --out <out.png>
    python3 src/world/marks/dev/cure-sheet.py bar --window <w> --dir <stills of pack-still.mjs --lay bar --lines pale>
        --land <LA1> --out <out.png>

The lead's order of Dec 4, 2026, 3:55 PM MT: "THE CURE (the rim stroked again above the bodies as a thin
line, the fill staying under): NOT built yet. A SHEET first, nothing built ...: (1) the worst strike tick of
the stored rides ... and the worst tell tick ..., each as built beside the cure; (2) the dense pack over the
smallest mark; (3) a thin pack, three to five bodies on a mark, where the line crosses bodies that hide
little; in the wide window and the upright phone at 100 percent, at most two widths of the line". And of
4:11 PM MT: "show the worst strike tick with the maker counted and name beside it what the rim above the
bodies does to the maker's own picture".

Every sheet has three columns, left to right: the picture AS BUILT; with the PALE line (the mark's pale
inner edge laid again above the bodies); with the WHOLE rim (its dark outer edge and its pale inner edge
laid again). What the lines are is said in dev/rim.ts, where they lie in dev/rim-over.ts. No letter and no
number is drawn on a picture. Every cut is at the page's own size (100%), but the maker's own picture and a thin pack's bodies alone:
  rides  two pairs of rows, the strike's tick above the tell's: the cut about the mark; under it the box of
         the mark's maker (the body the rules name as the hazard's owner), each pixel two across.
  dense  three rows: the tell under the free pack, the strike under the free pack, the strike under the
         held pack.
  thin   for each kind of mark asked (`--marks live,tell`) two pairs of rows: the ring with its four bodies,
         the lane with its four; under each its four bodies alone, left to right as they stand, each pixel
         two across.

  bar    (the lead's ruling of Dec 4, 2026, 4:34 PM MT: "a still where the line crosses a bar") two columns,
         as built and the pale line: the cut about an elite body's health mark at 100%, under it the mark's
         box, each pixel four across. Read from the stills: the mark's box (its red fill and the gold frame
         about it, on the still of the bodies with no mark); that the line runs through that box (the mark's pale edge on the bare
         floor at the box's rows); and that the line changed no pixel of the box and some right above and
         right below it. No sheet where that does not hold.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT) but where
it says STATED:
  - the three cuts of a row differ, each from each (differ.py, `refuse_equal`): no sheet where two are one;
  - the two colours of the line, read from the stills: the colour most pixels took where the pale line was
    laid over what was there, and the colour most of the other pixels took where the whole rim was;
  - how wide each line is drawn: on the thin page's still of the ring on the bare floor, along the row
    through the ring's middle, the run of the dark colour and the run of the pale colour at the ring's left;
  - a row: how many pixels of the cut each line changed against the picture as built (what the line now
    lies over), and how many pixels of the cut wear the pale colour as built and with each line (how much of
    the mark's line a player is shown);
  - rides: the maker's box (STATED: the place its painter lays its pictures at this tick, by the rules'
    state and the scene's camera, dev/rides-cover.mjs; not read from the picture), and how many pixels of
    that box each line changed. Other bodies stand in that box too: the count is of the box, not of the maker;
  - dense, thin: the bodies' pixels of the cut (where the still with the pack and no mark differs from the
    bare floor), and how many of them each line changed; thin: the same body by body.
The tool ends with a fault, and writes no sheet, where two cuts of a row are one picture, where a cut leaves
the still, where no pixel took a line's colour, or where the sheet is 3,000,000 B or more.
WITHIN, the cuts' sizes, and the 200% are the sheet's own; no number here is a number of the game.
Reads PIL, numpy and cv2.
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from differ import refuse_equal

GROUND = (38, 38, 42)
GUTTER = 12
MOST = 3_000_000
# The height of a band of words (a column's names on top, a row's name above it), in px: the sheet's own.
WORDS = 22
# Two colours are one where every channel lies this near: an edge pixel that the line shares with what lies
# beside it is not counted.
WITHIN = 24
# The cut about a mark: this many px about the mark's own box, each way.
ABOUT = 110
# The maker's box: this many px about it, and each pixel this many across.
MAKER_ABOUT = 10
MAKER_BIG = 2
# A thin pack's body: this many px about it, and each pixel this many across.
BODY_ABOUT = 8
BODY_BIG = 2
# The still of the bar, the sheet's own reading of a picture: a health mark's fill is this red or redder and
# no greener or bluer than this; its frame's gold is redder than blue by this much or more and no greener
# than red (the mark's box is the fill grown by the rows of that gold); the rows read above and below the
# box; the cut about it; and how many across each pixel of the close cut is.
BAR_RED = (150, 60)
BAR_GOLD = 55
BAR_BESIDE = 12
BAR_ABOUT = 110
BAR_BIG = 4
COLUMNS = ("as built", "pale", "whole")


def arg(name, argv, default=None):
    if name not in argv:
        if default is not None:
            return default
        raise SystemExit(f"cure sheet: {name} is asked")
    return argv[argv.index(name) + 1]


def load(path):
    if not os.path.exists(path):
        raise SystemExit(f"cure sheet: there is no still {path}")
    return np.array(Image.open(path).convert("RGB"))


def changed(a, b):
    return np.any(a != b, axis=-1)


def near(a, colour):
    return np.all(np.abs(a.astype(int) - np.array(colour, dtype=int)) <= WITHIN, axis=-1)


def most(pixels):
    """The colour most of these pixels wear."""
    if len(pixels) == 0:
        raise SystemExit("cure sheet: no pixel took the line's colour: the line was not laid over anything")
    colours, counts = np.unique(pixels.reshape(-1, 3), axis=0, return_counts=True)
    return tuple(int(c) for c in colours[int(np.argmax(counts))])


def line_colours(built, pale, whole):
    """The pale colour and the dark colour of the line, read where each was laid over the picture as built."""
    p = most(pale[changed(built, pale)])
    over = changed(built, whole) & ~near(whole, p)
    return p, most(whole[over])


def fit(box, shape, what):
    x0, y0, x1, y1 = (int(round(v)) for v in box)
    if x0 < 0 or y0 < 0 or x1 > shape[1] or y1 > shape[0]:
        raise SystemExit(f"cure sheet: the cut of {what} ({x0}, {y0}) to ({x1}, {y1}) leaves the still of {shape[1]} x {shape[0]}")
    return x0, y0, x1, y1


def clamp(box, shape):
    """A cut slid back into the still where it leaves it (a mark near the still's rim), its size kept."""
    x0, y0, x1, y1 = (int(round(v)) for v in box)
    dx = -x0 if x0 < 0 else min(0, shape[1] - x1)
    dy = -y0 if y0 < 0 else min(0, shape[0] - y1)
    return x0 + dx, y0 + dy, x1 + dx, y1 + dy


def cut(a, box):
    x0, y0, x1, y1 = box
    return a[y0:y1, x0:x1]


def widths(thin_dir, land, window, pale, dark):
    """How wide the two lines are drawn: on the ring on the bare floor, along the row through its middle."""
    facts = json.load(open(os.path.join(thin_dir, "FACTS.json")))["stills"]
    f = next(s for s in facts if s["window"] == window and s["land"] == land and s["marks"] == "live" and s["pack"] == "none")
    still = load(os.path.join(thin_dir, f"{land}-{window}-live-none.png"))
    bare = load(os.path.join(thin_dir, f"{land}-{window}-none-none.png"))
    cx, cy = (int(round(f["packs"][0][k])) for k in ("x", "y"))
    row = still[cy, :cx]
    first = int(np.argmax(np.any(row != bare[cy, :cx], axis=-1)))
    reach = row[first:first + 40]
    d = int(np.count_nonzero(near(reach, dark)))
    p = int(np.count_nonzero(near(reach, pale)))
    return d, p, f"{land}-{window}-live-none.png, row {cy}, from x {first}"


def font(size):
    for path in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf"):
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def lay_sheet(rows, out, columns=None, names=None):
    """`rows`: each a list of pictures laid left to right; rows stand one under another.
    `columns`: the columns' names, laid in a band on top, each over its column (the lead's word of Dec 4,
    2026, 6:52 PM MT: "when you make it again, lay the three column names and the four row names on it").
    `names`: a name for each row, or None for a row that has none: laid in a band of its own above the row.
    No word is laid on a picture."""
    names = names or [None] * len(rows)
    band = WORDS if columns else 0
    wide = max(sum(c.shape[1] for c in r) + GUTTER * (len(r) - 1) for r in rows)
    high = band + sum(max(c.shape[0] for c in r) + (WORDS if n else 0) for r, n in zip(rows, names)) + GUTTER * (len(rows) - 1)
    sheet = Image.new("RGB", (wide, high), GROUND)
    draw = ImageDraw.Draw(sheet)
    f = font(WORDS - 7)
    if columns:
        x = 0
        for c, words in zip(rows[0], columns):
            draw.text((x + 4, 3), words, font=f, fill=(255, 255, 255))
            x += c.shape[1] + GUTTER
    y = band
    for r, n in zip(rows, names):
        if n:
            draw.text((4, y + 3), n, font=f, fill=(255, 214, 120))
            y += WORDS
        x = 0
        for c in r:
            sheet.paste(Image.fromarray(c), (x, y))
            x += c.shape[1] + GUTTER
        y += max(c.shape[0] for c in r) + GUTTER
    name = out.replace("<W>x<H>", f"{wide}x{high}")
    os.makedirs(os.path.dirname(name) or ".", exist_ok=True)
    sheet.save(name, optimize=True)
    size = os.path.getsize(name)
    if size >= MOST:
        os.remove(name)
        raise SystemExit(f"cure sheet: the sheet would be {size} B, {MOST} B or more: not written")
    print(f"cure sheet: {name}: {wide} x {high}, {size} B")


def row_lines(who, three, box, pale):
    """The measure of one row: its three cuts differ; what each line changed; how much pale line is shown."""
    cuts = [cut(a, box) for a in three]
    for line in refuse_equal(list(zip([f"{who}, {c}" for c in COLUMNS], cuts)), "cure sheet"):
        print(line)
    built = cuts[0]
    shown = [int(np.count_nonzero(near(c, pale))) for c in cuts]
    print(f"cure sheet: {who}: the cut ({box[0]}, {box[1]}) to ({box[2]}, {box[3]}), {box[2] - box[0]} x {box[3] - box[1]} px; "
          f"changed against the picture as built: the pale line {int(np.count_nonzero(changed(built, cuts[1])))} px, the whole rim {int(np.count_nonzero(changed(built, cuts[2])))} px; "
          f"pixels of the cut in the line's pale colour: as built {shown[0]}, with the pale line {shown[1]}, with the whole rim {shown[2]}"
          + (f" (as built shows {100 * shown[0] / shown[1]:.0f}% of what the pale line shows)" if shown[1] else ""))
    return cuts


def picture_box(p):
    """The box of a picture as its painter laid it, in L (a negative size mirrors it about its anchor)."""
    xs = sorted([p["x"] - p["ax"] * p["sx"], p["x"] + (1 - p["ax"]) * p["sx"]])
    ys = sorted([p["y"] - p["ay"] * p["sy"], p["y"] + (1 - p["ay"]) * p["sy"]])
    return xs[0], ys[0], xs[1], ys[1]


def ride_row(asked, phase, directory, window):
    """A tick of a stored ride: its three stills, the mark's box and its maker's box on the still."""
    path, step = asked.rsplit(":", 1)
    step = int(step)
    ride = json.load(open(path))["rides"][0]
    tick = next((t for t in ride["ticks"][phase] if t["step"] == step), None)
    if tick is None:
        raise SystemExit(f"cure sheet: {path} holds no {phase} tick after {step} steps")
    marks = [r for a in ride["attacks"] if a["key"].endswith(" " + phase) for r in a["rows"] if r["step"] == step]
    if len(marks) != 1:
        raise SystemExit(f"cure sheet: {path}: {len(marks)} marks in their {phase} after {step} steps; the sheet is of a tick with one")
    mark = marks[0]
    key = next(a["key"] for a in ride["attacks"] if a["key"].endswith(" " + phase) and any(r is mark for r in a["rows"]))
    three = [load(os.path.join(directory, f"marks-s{step}-{window}-{look}.png")) for look in ("painted", "rim-pale", "rim-whole")]
    high, wide = three[0].shape[:2]
    cam = tick["cam"]
    k = wide / cam["w"]
    px = lambda x, y: (wide / 2 + (x - cam["x"]) * k, high / 2 + (y - cam["y"]) * k)
    # The mark's box: where the whole rim changed the picture (the line follows the mark's own outline).
    ys, xs = np.nonzero(changed(three[0], three[2]))
    if len(xs) == 0:
        raise SystemExit(f"cure sheet: {path}, step {step}: the whole rim changed no pixel: no body lies on the mark's rim")
    box = clamp((xs.min() - ABOUT, ys.min() - ABOUT, xs.max() + 1 + ABOUT, ys.max() + 1 + ABOUT), three[0].shape)
    maker = mark["maker"]
    if not maker or not maker["pictures"]:
        raise SystemExit(f"cure sheet: {path}, step {step}: the mark's maker is not among the bodies drawn")
    boxes = [picture_box(p) for p in maker["pictures"]]
    x0, y0 = px(min(b[0] for b in boxes), min(b[1] for b in boxes))
    x1, y1 = px(max(b[2] for b in boxes), max(b[3] for b in boxes))
    own = fit((x0 - MAKER_ABOUT, y0 - MAKER_ABOUT, x1 + MAKER_ABOUT, y1 + MAKER_ABOUT), three[0].shape, "the maker")
    # The cut is never narrower than the maker's box as the sheet shows it.
    lack = (own[2] - own[0]) * MAKER_BIG - (box[2] - box[0])
    if lack > 0:
        box = clamp((box[0] - (lack + 1) // 2, box[1], box[2] + (lack + 1) // 2, box[3]), three[0].shape)
    who = f"{window} tick {tick['tick']} ({phase})"
    print(f"cure sheet: {who}: {os.path.basename(path)} of {ride['ride']}, after {step} steps, {key}: STATED by the measure of the rides: {100 * tick['share']:.1f}% of the mark under the bodies, {100 * tick['others']:.1f}% with its maker left out, {tick['bodies']} bodies listed; "
          f"the maker {maker['body']}, {len(maker['pictures'])} pictures")
    return who, three, box, own


def bar_rows(directory, land, window):
    """The still where the line crosses a health mark: as built beside the pale line, and the measure."""
    still = lambda marks, pack, line=None: load(os.path.join(directory, f"{land}-{window}-{marks}-{pack}{'-rim-' + line if line else ''}.png"))
    two = [still("live", "free"), still("live", "free", "pale")]
    # The health mark, read from the still of the bodies with no mark: the box of its fill, grown by its frame.
    pack = still("none", "free").astype(int)
    fill = (pack[..., 0] >= BAR_RED[0]) & (pack[..., 1] <= BAR_RED[1]) & (pack[..., 2] <= BAR_RED[1])
    count, labels, stats, _ = cv2.connectedComponentsWithStats(fill.astype(np.uint8), connectivity=8)
    if count < 2:
        raise SystemExit("cure sheet: no health mark's fill is found on the still of the bodies with no mark")
    i = max(range(1, count), key=lambda j: stats[j, cv2.CC_STAT_AREA])
    fx, fy, fw, fh = (int(stats[i, v]) for v in (cv2.CC_STAT_LEFT, cv2.CC_STAT_TOP, cv2.CC_STAT_WIDTH, cv2.CC_STAT_HEIGHT))
    # Its frame, read up and down from the fill along the fill's middle column: the rows of the frame's gold.
    gold = lambda px: px[0] >= px[1] and px[0] - px[2] >= BAR_GOLD
    col = fx + fw // 2
    up = 0
    while gold(pack[fy - 1 - up, col]):
        up += 1
    down = 0
    while gold(pack[fy + fh + down, col]):
        down += 1
    x0, y0, x1, y1 = fx - max(up, down), fy - up, fx + fw + max(up, down), fy + fh + down
    who = f"bar {land} {window}"
    print(f"cure sheet: {who}: the health mark, read from the still of the bodies with no mark: its fill {int(stats[i, cv2.CC_STAT_AREA])} px in {fh} rows, its frame {up} rows above the fill and {down} below, the mark's box ({x0}, {y0}) to ({x1}, {y1})")
    # Where the line runs at the mark's rows: the pale edge of the mark on the bare floor, the same stroke.
    bare = still("live", "none")
    pale = most(two[1][changed(two[0], two[1])])
    rows_pale = near(bare[y0:y1], pale)
    # The ring's outer line alone: the pale pixels nearest the mark's box, row by row.
    mid = (x0 + x1) / 2
    xs = []
    for r in rows_pale:
        at = np.nonzero(r)[0]
        if len(at):
            xs.append(int(at[np.argmin(np.abs(at - mid))]))
    if not xs:
        raise SystemExit(f"cure sheet: {who}: the mark's pale edge is not found on the bare floor at the health mark's rows")
    if min(xs) < x0 or max(xs) >= x1:
        raise SystemExit(f"cure sheet: {who}: the line runs at x {min(xs)} to {max(xs)} at the health mark's rows, not through its box x {x0} to {x1}: no still of a line crossing a bar")
    over = changed(two[0], two[1])
    inside = int(np.count_nonzero(over[y0:y1, x0:x1]))
    above = int(np.count_nonzero(over[y0 - BAR_BESIDE:y0, x0:x1]))
    below = int(np.count_nonzero(over[y1:y1 + BAR_BESIDE, x0:x1]))
    print(f"cure sheet: {who}: the line runs through the mark's box: at its rows {y0} to {y1 - 1} the pale edge on the bare floor stands at x {min(xs)} to {max(xs)}, the box x {x0} to {x1 - 1} "
          f"({min(xs) - x0} px from its left side, {x1 - 1 - max(xs)} px from its right)")
    print(f"cure sheet: {who}: pixels the line changed against the picture as built: in the mark's box {inside}; in the {BAR_BESIDE} rows above it, between its sides, {above}; in the {BAR_BESIDE} rows below it {below}")
    if inside or not above or not below:
        raise SystemExit(f"cure sheet: {who}: the still does not show the line passing under the health mark (it must change no pixel of the mark's box and some above and below it)")
    about = fit((x0 - BAR_ABOUT, y0 - BAR_ABOUT, x1 + BAR_ABOUT, y1 + BAR_ABOUT), bare.shape, "the health mark")
    cuts = [cut(a, about) for a in two]
    for line in refuse_equal(list(zip([f"{who}, {c}" for c in COLUMNS], cuts)), "cure sheet"):
        print(line)
    print(f"cure sheet: {who}: the cut ({about[0]}, {about[1]}) to ({about[2]}, {about[3]}), {about[2] - about[0]} x {about[3] - about[1]} px; the line's colour as drawn {pale}")
    out = [cuts]
    close = fit((x0 - BAR_BESIDE, y0 - BAR_BESIDE, x1 + BAR_BESIDE, y1 + BAR_BESIDE), bare.shape, "the health mark")
    big = [cv2.resize(cut(a, close), None, fx=BAR_BIG, fy=BAR_BIG, interpolation=cv2.INTER_NEAREST) for a in two]
    for line in refuse_equal(list(zip([f"{who}, the mark's box, {c}" for c in COLUMNS], big)), "cure sheet"):
        print(line)
    out.append(big)
    return out


def main(argv):
    kind = argv[0]
    window = arg("--window", argv)
    directory = arg("--dir", argv)
    out = arg("--out", argv)
    rows = []
    if kind == "rides":
        got = [ride_row(arg("--strike", argv), "live", directory, window), ride_row(arg("--tell", argv), "tell", directory, window)]
        # Read on the tell's tick: on a strike's first tick the dark edge wears the rim's accent and is pale too.
        pale, dark = line_colours(*got[1][1])
        d, p, where = widths(arg("--thin", argv), arg("--land", argv, "LA1"), window, pale, dark)
        print(f"cure sheet: the line's colours as drawn: pale {pale}, dark {dark}; drawn {p} px of the pale and {d} px of the dark across ({where}): the pale line {p} px, the whole rim {d + p} px")
        for who, three, box, own in got:
            cuts = row_lines(who, three, box, pale)
            rows.append(cuts)
            built = cut(three[0], own)
            n = [int(np.count_nonzero(changed(built, cut(a, own)))) for a in three[1:]]
            area = built.shape[0] * built.shape[1]
            print(f"cure sheet: {who}: the maker's box ({own[0]}, {own[1]}) to ({own[2]}, {own[3]}), {area} px (STATED, the place its painter lays it): "
                  f"the pale line changed {n[0]} px of it ({100 * n[0] / area:.1f}%), the whole rim {n[1]} px ({100 * n[1] / area:.1f}%)")
            big = [cv2.resize(cut(a, own), None, fx=MAKER_BIG, fy=MAKER_BIG, interpolation=cv2.INTER_NEAREST) for a in three]
            for line in refuse_equal(list(zip([f"{who}, the maker's box, {c}" for c in COLUMNS], big)), "cure sheet"):
                print(line)
            # Each of the three under its own column: set as wide as the cut above it.
            wide = cuts[0].shape[1]
            padded = []
            for b in big:
                if b.shape[1] > wide:
                    raise SystemExit(f"cure sheet: the maker's box at {MAKER_BIG * 100}% is {b.shape[1]} px wide, wider than the cut of {wide} px")
                cell = np.full((b.shape[0], wide, 3), GROUND, dtype=np.uint8)
                cell[:, :b.shape[1]] = b
                padded.append(cell)
            rows.append(padded)
    elif kind == "bar":
        rows = bar_rows(directory, arg("--land", argv, "LA1"), window)
        lay_sheet(rows, out, ("as built", "the pale line"), ["the line under a health mark, at 100 percent (dev page's stand-in)", f"the health mark at {BAR_BIG * 100} percent"])
        return
    else:
        land = arg("--land", argv, "LA1")
        facts = json.load(open(os.path.join(directory, "FACTS.json")))["stills"]
        still = lambda marks, pack, line=None: load(os.path.join(directory, f"{land}-{window}-{marks}-{pack}{'-rim-' + line if line else ''}.png"))
        bare = still("none", "none")
        asked = [("tell", "free"), ("live", "free"), ("live", "held")] if kind == "dense" else [(m, "free") for m in arg("--marks", argv).split(",")]
        f = next(s for s in facts if s["window"] == window and s["land"] == land and s["marks"] == asked[0][0] and s["pack"] == "free" and s["line"] is None)
        pale = dark = None
        for marks, pack in asked:
            three = [still(marks, pack), still(marks, pack, "pale"), still(marks, pack, "whole")]
            if pale is None:
                pale, dark = line_colours(*three)
                d, p, where = widths(arg("--thin", argv, directory), land, window, pale, dark)
                print(f"cure sheet: the line's colours as drawn: pale {pale}, dark {dark}; drawn {p} px of the pale and {d} px of the dark across ({where}): the pale line {p} px, the whole rim {d + p} px")
                print(f"cure sheet: STATED by the page: {f['enemies']} bodies, {f['hazards']} marks, {f['pxPerL']:.2f} px to the L")
            # The marks of the still, each by itself: the joined patches the mark on the bare floor differs in.
            alone = changed(bare, still(marks, "none")).astype(np.uint8)
            count, labels, stats, _ = cv2.connectedComponentsWithStats(alone, connectivity=8)
            patches = sorted((i for i in range(1, count) if stats[i, cv2.CC_STAT_AREA] > 400), key=lambda i: stats[i, cv2.CC_STAT_LEFT] + stats[i, cv2.CC_STAT_TOP])
            if not patches:
                raise SystemExit(f"cure sheet: no mark is found on the bare floor of {land} {window} {marks}")
            bodies = changed(bare, still("none", pack))
            for n, i in enumerate(patches):
                x, y, w, h = (int(stats[i, v]) for v in (cv2.CC_STAT_LEFT, cv2.CC_STAT_TOP, cv2.CC_STAT_WIDTH, cv2.CC_STAT_HEIGHT))
                about = ABOUT if kind == "dense" else ABOUT // 2
                box = fit((x - about, y - about, x + w + about, y + h + about), bare.shape, "the mark")
                who = f"{kind} {land} {window} {marks} {pack}, mark {n + 1} of {len(patches)}"
                rows.append(row_lines(who, three, box, pale))
                body = cut(bodies, box)
                over = [changed(cut(three[0], box), cut(a, box)) & body for a in three[1:]]
                total = int(np.count_nonzero(body))
                print(f"cure sheet: {who}: the bodies' pixels of the cut {total} ({100 * total / body.size:.0f}% of it); under the pale line {int(np.count_nonzero(over[0]))} of them ({100 * np.count_nonzero(over[0]) / max(total, 1):.1f}%), "
                      f"under the whole rim {int(np.count_nonzero(over[1]))} ({100 * np.count_nonzero(over[1]) / max(total, 1):.1f}%)")
                if kind == "thin":
                    c, lab, st, _ = cv2.connectedComponentsWithStats(body.astype(np.uint8), connectivity=8)
                    each = []
                    for j in range(1, c):
                        if st[j, cv2.CC_STAT_AREA] < 200:
                            continue
                        one = lab == j
                        each.append(f"{int(st[j, cv2.CC_STAT_AREA])} px: {int(np.count_nonzero(over[0] & one))} pale, {int(np.count_nonzero(over[1] & one))} whole")
                    print(f"cure sheet: {who}: body by body (a body's pixels: under the pale line, under the whole rim): {'; '.join(each)}")
                    # Under the row: its bodies, each in its own box and each pixel BODY_BIG across, left to right as they stand.
                    close = []
                    for a in three:
                        cells = []
                        for j in sorted((j for j in range(1, c) if st[j, cv2.CC_STAT_AREA] >= 200), key=lambda j: st[j, cv2.CC_STAT_LEFT]):
                            bx, by, bw, bh = (int(st[j, v]) for v in (cv2.CC_STAT_LEFT, cv2.CC_STAT_TOP, cv2.CC_STAT_WIDTH, cv2.CC_STAT_HEIGHT))
                            one = clamp((box[0] + bx - BODY_ABOUT, box[1] + by - BODY_ABOUT, box[0] + bx + bw + BODY_ABOUT, box[1] + by + bh + BODY_ABOUT), a.shape)
                            cells.append(cv2.resize(cut(a, one), None, fx=BODY_BIG, fy=BODY_BIG, interpolation=cv2.INTER_NEAREST))
                        high = max(x.shape[0] for x in cells)
                        strip = np.full((high, sum(x.shape[1] for x in cells) + GUTTER // 2 * (len(cells) - 1), 3), GROUND, dtype=np.uint8)
                        at = 0
                        for x in cells:
                            strip[:x.shape[0], at:at + x.shape[1]] = x
                            at += x.shape[1] + GUTTER // 2
                        close.append(strip)
                    for line in refuse_equal(list(zip([f"{who}, its bodies, {col}" for col in COLUMNS], close)), "cure sheet"):
                        print(line)
                    rows.append(close)
    lay_sheet(rows, out)


if __name__ == "__main__":
    main(sys.argv[1:])
