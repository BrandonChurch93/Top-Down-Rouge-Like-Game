"""The caltrop patches of one cast as ONE field: the measure and the sheet (Q6's proof; the lead's ruling of
Dec 5, 2026, 4:22 AM MT: "ONE outline about the union of the cast's discs, the wash laid ONCE over the union
(an overlap no darker than the rest), the stripes on the one lattice as now", and "on the second sheet show,
beside the fixture's stripes, ONE OFFER with fewer, broader stripes ..., wide and upright phone at 100
percent on the palest and the darkest floor of land 1").

    python3 src/world/marks/dev/field-sheet.py --dir <stills> --land <LA1> --window <wide|phoneUpright>
        --title <words> --faults <file> --out <out.png>
    python3 src/world/marks/dev/field-sheet.py --dir <stills> --land <LA1> --places wide,phoneUpright

`<stills>` holds patch-still.mjs's files and its FACTS.json. `<file>` is the painter's own list of faults, a
line each, written on the sheet.

The sheet: at the page's own size (100%), each cut to the row of patches: the tell, the field live at three
shares of its time, the same patches each painted alone (the first sheet's picture: before), the field under
three bodies; then the fixture's stripes beside the offer's on the palest and on the darkest ground; under
them three places at 300%, each pixel three across; beside them the ruling, the two facts of the rule, the
plan's words and the measure. One window to a sheet.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the stills differ, each from each, in the part the sheet shows (differ.py, `refuse_equal`): no sheet
    where two are one; the stills of a pale and of a dark place among themselves, cut alike;
  - the wash once: how much of the bare floor's own light and shade the still keeps between the stripes, in
    the middle of an overlap and in a patch's middle, in the field and in the patches painted alone (a wash
    laid twice keeps less); and how many pixels of those boxes the two pictures differ in;
  - the one arc: the pale pixels at the arc's radius about any patch's middle, in the field at half the
    time and at nine tenths, as a share of those when just laid: how much of the line is left, held against
    the share of the time left (FACTS.json, `spent`);
  - the stripes: the strongest wave of what the mark changed in a square inside the last patch, in the
    fixture's stills and in the offer's: how far the stripes lie apart across themselves;
  - the floors: the mean lightness of the bare floor in each row's cut.
With `--places` it writes no sheet: it reads the `none` still of each window named and says the palest and
the darkest box of a row's size on the ground every one of them shows about the rider (the still's middle),
the rider's own place left out: where patch-still.mjs's PLACES come from.
A pixel "differs" where a channel is NEAR or more levels of 255 apart: the measure's own. It writes no sheet
where two stills are one or where the sheet is 3,000,000 B or more. No number of the game is typed: the
pixels to one L and the patches' middles on the screen are FACTS.json's, all else is read from pictures.
Reads PIL and numpy.
"""
import json
import os
import sys
import textwrap

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal  # noqa: E402

NEAR = 12
MOST_BYTES = 3_000_000
# How many times finer than the square's own the Fourier picture is read.
FINER = 4
# The square the stripes are read in, in the painted radius: its half side.
SQUARE_HALF = 0.5
# The box the wash is read in, in the painted radius: its half width (its half height twice that).
WASH_HALF = 0.12
GUTTER = 14
LABEL = 20
MARGIN = 10
BIG = 3
PANEL = 700
PANEL_MOST = 2600
INK = (232, 232, 228)
DIM = (170, 170, 164)
PAPER = (26, 26, 28)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SHOTS = [
    ("tell", "1. The tell, half run: four rings, each its own (no cast in a tell)"),
    ("field-00", "2. ONE FIELD, live, just laid: the arc whole along the outline, inside it"),
    ("field-50", "3. ONE FIELD, half its time gone: the arc half drained, clockwise from 12 o'clock"),
    ("field-90", "4. ONE FIELD, nine tenths gone: the last of the arc at the top"),
    ("live-50", "5. BEFORE (the first sheet's 3): the same patches, each painted alone"),
    ("field-bodies-50", "6. As 3, three bodies standing on the field"),
]
OFFERS = [
    ("pale-fixture-50", "7. Palest ground: the FIXTURE's stripes (as 3)"),
    ("pale-offer-50", "8. Palest ground: THE OFFER, fewer and broader"),
    ("dark-fixture-50", "9. Darkest ground: the FIXTURE's stripes"),
    ("dark-offer-50", "10. Darkest ground: THE OFFER"),
]
WORDS = [
    ("THE RULING (the lead, Dec 5, 2026, 4:22 AM MT)",
     "\"ONE outline about the union of the cast's discs, the wash laid ONCE over the union (an overlap no darker than the rest), the stripes on the one lattice as now.\" \"ONE OFFER with fewer, broader stripes ... an offer, nothing built\"."),
    ("FACT (a): do the four patches begin and end on the same step? YES, as the rule is written.",
     "src/sim/boss/marksman.ts l.704 to l.707 (the tree of main 739c642a): one `liveAt` (the Fall Back's tell) and one `endAt` (`liveAt` and the card's time) are reckoned once and written into all four hazards. So: ONE arc for the cast, as shown."),
    ("FACT (b): one Graze a second, or one a ring a second? ONE for the whole cast, as the rule is written.",
     "src/sim/boss/role.ts l.458 to l.474, `lingering`: the four are one group (the first patch's id) that lands again at most once in `lingering_ground_every_s`; game-plan/ENEMIES-bosses.md l.158: \"touching any number of patches of the same attack is one Graze at most once a second, on one shared clock\". Card M3's own line (l.338, \"Each ring touched is a Graze, at most once a second\") reads both ways; the rule took l.158. ONE field promises what the rule does: one ground, one Graze a second. Asked of the rule's writer at 4:25 AM MT; these are my reading of the files."),
    ("THE TELL'S LAST FRAME AND THE FIRST LIVE FRAME (my F6; not judged in a still)",
     "game-plan/ENEMIES-behaviours.md l.55 (FX8-4): the tell is the attack's own (\"Tell: own attack's tell\"), and live \"the separate pale rim arc drains; the outline and stripes hold\"; l.338: the caltrops \"land in the four rings\". So the plan has the stripes and the arc begin with the landing, on the live frame; it names no fade between the two."),
    ("THE FIXTURE (game-plan/GAME-PLAN-settings.md l.136, l.137) AND THE OFFER",
     "Fixture FX8-4 (research/round6/tools/mark_paint.py l.325 to l.329): a stripe 5 px where the dark edge is 6 px, the next 0.18 of the card's unit on. THE OFFER departs from it in two numbers, each twice the fixture's: a stripe twice as broad and twice as far from the next (half as many stripes over the same share of the ground). The way they run, the lattice, the colour and the strength are unchanged."),
]


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def far(a, b):
    return np.any(np.abs(a.astype(np.int16) - b.astype(np.int16)) >= NEAR, axis=-1)


def light(a):
    """The lightness of a picture's pixels, 0 to 255 (Rec. 709's weights of the three channels)."""
    return a[..., 0] * 0.2126 + a[..., 1] * 0.7152 + a[..., 2] * 0.0722


def wave(marked, bare):
    """The strongest wave of what the mark changed in a square: how far its crests lie apart, in pixels, and
    the share of the square's change that is that one wave (its Fourier picture, the level left out)."""
    v = np.abs(marked.astype(np.float64) - bare.astype(np.float64)).sum(axis=-1)
    v = (v - v.mean()) * np.outer(np.hanning(v.shape[0]), np.hanning(v.shape[1]))
    size = (v.shape[0] * FINER, v.shape[1] * FINER)
    power = np.abs(np.fft.fft2(v, s=size)) ** 2
    total = float(power.sum())
    if total == 0:
        return 0.0, 0.0
    fy = np.fft.fftfreq(size[0])
    fx = np.fft.fftfreq(size[1])
    half = np.where(fx[None, :] > 0, power, 0.0)
    ky, kx = np.unravel_index(int(half.argmax()), half.shape)
    reach = range(-2 * FINER, 2 * FINER + 1)
    near = sum(float(power[(ky + j) % size[0], (kx + i) % size[1]]) for j in reach for i in reach)
    return 1 / float(np.hypot(fx[kx], fy[ky])), 2 * near / total


def places(folder, land, windows):
    """The palest and the darkest box of a row's size on the ground every window named shows."""
    all_facts = json.load(open(os.path.join(folder, "FACTS.json")))["stills"]
    seen = None
    for window in windows:
        f = next(s for s in all_facts if s["land"] == land and s["window"] == window and s["shot"] == "live-50")
        ppl = f["pxPerL"]
        xs = [p["x"] for p in f["patches"]]
        # A row's box in L: its patches' reach with what the sheet cuts about it (the painted rim and a margin).
        step = (xs[1] - xs[0]) / ppl
        bw, bh = (xs[-1] - xs[0]) / ppl + step * 1.9, step * 1.9
        lum = light(np.array(Image.open(os.path.join(folder, f"{land}-{window}-none.png")).convert("RGB")).astype(np.float64))
        h, w = lum.shape
        total = np.pad(lum.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
        here = {}
        reach_x, reach_y = (w / ppl - bw) / 2, (h / ppl - bh) / 2
        for iy in range(-int(reach_y * 5), int(reach_y * 5) + 1):
            for ix in range(-int(reach_x * 5), int(reach_x * 5) + 1):
                gx, gy = ix / 5, iy / 5
                # The rider's own place, and the top of the window (the page draws no bar; the game does).
                if abs(gy) < bh / 2 + 1 or gy < -reach_y * 0.8:
                    continue
                x0, y0 = int(w / 2 + (gx - bw / 2) * ppl), int(h / 2 + (gy - bh / 2) * ppl)
                x1, y1 = x0 + int(bw * ppl), y0 + int(bh * ppl)
                here[(gx, gy)] = (total[y1, x1] - total[y0, x1] - total[y1, x0] + total[y0, x0]) / ((x1 - x0) * (y1 - y0))
        seen = here if seen is None else {k: (seen[k] + v) / 2 for k, v in here.items() if k in seen}
    order = sorted(seen.items(), key=lambda kv: kv[1])
    print(f"field sheet: {land}, the ground that {', '.join(windows)} all show about the rider, a box of a row's size, the mean lightness of the bare floor (0 to 255), {len(order)} places read:")
    for name, (at, v) in (("darkest", order[0]), ("palest", order[-1])):
        print(f"  {name}: the row's middle at x {at[0]:+.1f} L, y {at[1]:+.1f} L of the rider: {v:.1f}")


def main(argv):
    folder, land = arg(argv, "--dir"), arg(argv, "--land")
    if folder and land and "--places" in argv:
        places(folder, land, arg(argv, "--places").split(","))
        return
    window, out = arg(argv, "--window"), arg(argv, "--out")
    if not (folder and land and window and out):
        raise SystemExit(__doc__)
    who = f"field sheet: {land} {window}"
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}
    names = ["none"] + [s for s, _ in SHOTS] + ["pale-none", "dark-none"] + [s for s, _ in OFFERS]
    for n in names:
        if n not in facts:
            raise SystemExit(f"{who}: FACTS.json holds no still \"{n}\"")
    still = {n: np.array(Image.open(os.path.join(folder, f"{land}-{window}-{n}.png")).convert("RGB")) for n in names}
    for n in ("field-00", "field-50", "field-90", "field-bodies-50") + tuple(s for s, _ in OFFERS):
        if not facts[n].get("cast"):
            raise SystemExit(f"{who}: the still \"{n}\" was not asked with its cast")
    for n, _ in OFFERS:
        if bool(facts[n].get("offer")) != ("offer" in n):
            raise SystemExit(f"{who}: the still \"{n}\" was asked with the wrong stripes")
    ppl = facts["field-50"]["pxPerL"]
    h, w = still["none"].shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]

    def mids_of(n):
        return [(p["x"], p["y"]) for p in facts[n]["patches"]]

    mids = mids_of("field-50")
    cx, cy = mids[-1]
    # The painted radius, on the last patch's free side: the last pixel of the row through its middle that the mark changed.
    row = np.nonzero(far(still["field-50"], still["none"])[int(round(cy)), int(round(cx)):])[0]
    if len(row) == 0:
        raise SystemExit(f"{who}: no mark is found at the last patch's middle")
    radius = float(row.max()) + 0.5
    print(f"{who}: READ the painted radius of the last patch: {radius:.1f} px = {radius / ppl:.3f} L (the still has {ppl:.2f} px to one L)")

    def cut_of(at):
        """What the sheet shows of a row: the same cut for every still of that row."""
        x0 = max(0, int(min(x for x, _ in at) - radius) - MARGIN)
        x1 = min(w, int(max(x for x, _ in at) + radius) + MARGIN + 1)
        y0 = max(0, int(at[0][1] - radius) - MARGIN)
        y1 = min(h, int(at[0][1] + radius) + MARGIN + 1)
        return slice(y0, y1), slice(x0, x1)

    cut = cut_of(mids)
    lines = refuse_equal([(n, still[n][cut]) for n in ["none"] + [s for s, _ in SHOTS]], who)
    floors = {"the first row's": float(light(still["none"][cut].astype(np.float64)).mean())}
    cuts = {}
    for place in ("pale", "dark"):
        cuts[place] = cut_of(mids_of(f"{place}-fixture-50"))
        lines += refuse_equal([(n, still[n][cuts[place]]) for n in (f"{place}-none", f"{place}-fixture-50", f"{place}-offer-50")], who)
        floors[place] = float(light(still[f"{place}-none"][cuts[place]].astype(np.float64)).mean())
    for line in lines:
        print(line)
    print(f"{who}: READ the bare floor's mean lightness (0 to 255) in each row's cut: the first row's {floors['the first row\'s']:.1f}, the palest place's {floors['pale']:.1f}, the darkest place's {floors['dark']:.1f}")

    # The wash once: how much of the floor shows through between the stripes, in a box in the middle of each
    # overlap and in a box in each patch's middle (clear of the arcs and the rims in both pictures).
    bx, by = max(2, int(radius * WASH_HALF)), max(4, int(radius * WASH_HALF * 2))

    def through(n, at):
        """The share of the bare floor's own light and shade that the still keeps at the pixels between the
        stripes of the boxes about `at`: the slope of the still's lightness over the bare floor's there (a
        wash of the strength a keeps 1 - a of it). Between the stripes: the half of each box's pixels that
        the mark changed least."""
        floor, seen = [], []
        for x, y in at:
            box = (slice(int(round(y)) - by, int(round(y)) + by), slice(int(round(x)) - bx, int(round(x)) + bx))
            f = light(still["none"][box].astype(np.float64)).ravel()
            s = light(still[n][box].astype(np.float64)).ravel()
            change = np.abs(still[n][box].astype(np.float64) - still["none"][box].astype(np.float64)).sum(axis=-1).ravel()
            keep = change <= np.median(change)
            floor.append(f[keep] - f[keep].mean())
            seen.append(s[keep] - s[keep].mean())
        floor, seen = np.concatenate(floor), np.concatenate(seen)
        return float((floor * seen).sum() / (floor * floor).sum())

    lens_at = [((mids[k][0] + mids[k + 1][0]) / 2, mids[k][1]) for k in range(len(mids) - 1)]
    wash = {}
    for n in ("field-50", "live-50"):
        wash[n] = (through(n, mids), through(n, lens_at))
        print(f"{who}: READ {n}: between the stripes the still keeps {wash[n][0]:.2f} of the bare floor's light and shade in a patch's middle and {wash[n][1]:.2f} in the middle of an overlap "
              f"(boxes of {2 * bx} x {2 * by} px, {len(mids)} and {len(lens_at)} of them)")
    same = [int(np.count_nonzero(far(still["field-50"][int(round(y)) - by:int(round(y)) + by, int(round(x)) - bx:int(round(x)) + bx], still["live-50"][int(round(y)) - by:int(round(y)) + by, int(round(x)) - bx:int(round(x)) + bx])))
            for x, y in mids + lens_at]
    changed = (sum(same[:len(mids)]), sum(same[len(mids):]))
    print(f"{who}: READ the field against the patches painted alone, both at half the time: {changed[0]} px of those boxes differ in the patches' middles, {changed[1]} of {len(lens_at) * 4 * bx * by} in the overlaps' middles")

    # The one arc: the drained pixels on the last patch's free side give its radius and its colour.
    dist = np.hypot(xx - cx, yy - cy)
    drained = far(still["field-50"], still["field-90"]) & (dist < radius) & (xx > cx)
    if not np.any(drained):
        raise SystemExit(f"{who}: the field at half the time and at nine tenths do not differ about the last patch")
    arc_r = float(np.median(dist[drained]))
    on = drained & (np.abs(dist - arc_r) <= 0.75)
    colours, counts = np.unique(still["field-50"][on].reshape(-1, 3), axis=0, return_counts=True)
    pale = colours[counts.argmax()].astype(np.int16)
    band = np.zeros((h, w), dtype=bool)
    for x, y in mids:
        band |= np.abs(np.hypot(xx - x, yy - y) - arc_r) <= 1.0
    held = {n: int(np.count_nonzero(band & np.all(np.abs(still[n].astype(np.int16) - pale) < NEAR, axis=-1))) for n in ("field-00", "field-50", "field-90", "live-50", "none")}
    told = {n: (held[n] - held["none"]) / max(1, held["field-00"] - held["none"]) for n in ("field-50", "field-90")}
    print(f"{who}: READ the arc: its radius {arc_r:.1f} px = {arc_r / ppl:.3f} L about a patch's middle, {(radius - arc_r) / ppl:.3f} L inside the painted outline; its colour #{pale[0]:02X}{pale[1]:02X}{pale[2]:02X}; "
          f"pixels of that colour at that radius about any patch: {held['field-00']} just laid, {held['field-50']} at half the time ({told['field-50']:.3f} of the line left, 0.500 of the time), "
          f"{held['field-90']} at nine tenths ({told['field-90']:.3f} of the line, 0.100 of the time); {held['live-50']} in the patches painted alone at half the time; {held['none']} on the bare floor")

    # The stripes: a square in the last patch's middle, in the fixture's stills and the offer's.
    stripes = {}
    for n, _ in OFFERS:
        px, py = mids_of(n)[-1]
        hs = int(radius * SQUARE_HALF)
        box = (slice(int(round(py)) - hs, int(round(py)) + hs), slice(int(round(px)) - hs, int(round(px)) + hs))
        stripes[n] = wave(still[n][box], still[n.split("-")[0] + "-none"][box])
        print(f"{who}: READ {n}: the strongest wave of the mark in a square of {2 * hs} px in the last patch: {stripes[n][0]:.2f} px = {stripes[n][0] / ppl:.3f} L across, {stripes[n][1]:.3f} of the square's change")

    # The sheet.
    small = ImageFont.truetype(FONT, 13)
    bold = ImageFont.truetype(BOLD, 14)
    head = ImageFont.truetype(BOLD, 18)
    cw, ch = cut[1].stop - cut[1].start, cut[0].stop - cut[0].start
    grid_w = cw * 2 + GUTTER
    rows = (len(SHOTS) + len(OFFERS)) // 2
    grid_h = (ch + LABEL + GUTTER) * rows
    # Three places at 300%, each about the join of the two middle patches: the field, the same before, the offer.
    bw, bh = int(radius * 2.4), int(radius * 1.35)

    def join(n):
        at = mids_of(n)
        k = len(at) // 2
        return int((at[k - 1][0] + at[k][0]) / 2 - bw / 2), int(at[k][1] - radius * 1.1)

    spots = [
        ("field-50", "3 at 300%: where two patches join: one outline, the arc from 12 o'clock, the stripes through"),
        ("live-50", "5 at 300%: the same place before: two rims and two arcs cross, the wash doubles"),
        ("pale-offer-50", "8 at 300%: the offer's stripes at a join"),
    ]
    big_w = (bw * BIG + GUTTER) * len(spots) - GUTTER
    width = GUTTER * 2 + max(grid_w + GUTTER + PANEL, big_w)
    panel_x = GUTTER * 2 + grid_w
    panel_w = width - panel_x - GUTTER
    top = 44

    panel = Image.new("RGB", (panel_w, PANEL_MOST), PAPER)
    ink = ImageDraw.Draw(panel)
    chars = int(panel_w / 7.4)
    ty = 0

    def say(words, f=small, fill=INK, gap=3):
        nonlocal ty
        for part in textwrap.wrap(words, chars) or [""]:
            if ty + 17 > PANEL_MOST:
                raise SystemExit(f"{who}: the panel's words do not fit")
            ink.text((0, ty), part, fill=fill, font=f)
            ty += 17
        ty += gap

    for where, words in WORDS:
        say(where, bold, INK, 0)
        say(words, small, INK, 6)
    say("READ FROM THESE STILLS (dev/field-sheet.py; a tool's figures, STATED)", bold, INK, 0)
    say(f"The stills differ, each from each ({len(lines)} pairs, each row's stills cut alike). WASH: between the stripes the field keeps {wash['field-50'][1]:.2f} of the bare floor's light and shade in the middle of an "
        f"overlap and {wash['field-50'][0]:.2f} in a patch's middle; painted alone the patches kept {wash['live-50'][1]:.2f} and {wash['live-50'][0]:.2f}. ARC: {told['field-50']:.2f} of the line is left at half the time and "
        f"{told['field-90']:.2f} at nine tenths (the hand turns evenly about the cast's middle; the line it crosses is no circle about it). STRIPES, crest to crest across: fixture "
        f"{stripes['pale-fixture-50'][0] / ppl:.3f} L = {stripes['pale-fixture-50'][0]:.1f} px here, offer {stripes['pale-offer-50'][0] / ppl:.3f} L = {stripes['pale-offer-50'][0]:.1f} px. FLOORS: the bare floor's mean "
        f"lightness of 255 under the rows is {floors['pale']:.0f} at the palest place and {floors['dark']:.0f} at the darkest of the ground both windows show about the rider ({floors['the first row\'s']:.0f} under 1 to 6): "
        f"land 1's floor is even at a row's size.", small, INK, 6)
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD FAULT (the painter's own list, kinds of kit/FAULTS.md)", bold, INK, 0)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, INK, 3)

    upper = max(grid_h, ty + GUTTER)
    height = top + upper + LABEL + bh * BIG + GUTTER
    sheet = Image.new("RGB", (width, height), PAPER)
    pen = ImageDraw.Draw(sheet)
    pen.text((GUTTER, 12), arg(argv, "--title", f"The caltrop patches of one cast as one field, {land}, {window}"), fill=INK, font=head)
    sheet.paste(panel.crop((0, 0, panel_w, ty)), (panel_x, top))
    shown = [(n, words, cut) for n, words in SHOTS] + [(n, words, cuts[n.split("-")[0]]) for n, words in OFFERS]
    for i, (n, words, c) in enumerate(shown):
        x = GUTTER + (i % 2) * (cw + GUTTER)
        y = top + (i // 2) * (ch + LABEL + GUTTER)
        pen.text((x, y), words, fill=INK, font=small)
        sheet.paste(Image.fromarray(still[n][c]), (x, y + LABEL))
    y = top + upper
    for i, (n, words) in enumerate(spots):
        px, py = join(n)
        px = min(max(0, px), w - bw)
        py = min(max(0, py), h - bh)
        x = GUTTER + i * (bw * BIG + GUTTER)
        pen.text((x, y), words, fill=INK, font=small)
        sheet.paste(Image.fromarray(still[n][py:py + bh, px:px + bw]).resize((bw * BIG, bh * BIG), Image.NEAREST), (x, y + LABEL))
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    print(f"{who}: wrote {out}, {width} x {height}, {size} B")
    if size >= MOST_BYTES:
        os.remove(out)
        raise SystemExit(f"{who}: the sheet is {size} B, {MOST_BYTES} B or more: not kept")


if __name__ == "__main__":
    main(sys.argv[1:])
