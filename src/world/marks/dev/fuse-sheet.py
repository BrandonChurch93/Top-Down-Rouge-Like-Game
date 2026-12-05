"""The Great Barrel's three fuse marks: the measure and the sheet (Q6's proof; the SECOND sheet, after the
lead's ruling of Dec 5, 2026, 5:11 AM MT on the first: "THE THREE LONG ARCS STAY ... with four mends and a
SECOND SHEET before any wiring"; the lead's rulings of Dec 5, 2026, 3:56 AM MT, point 3: "Each sheet on land 1's floor, wide and upright phone at 100 and 300 percent,
beside the plan's words for it and the approved picture where one shows it, with your own list of faults;
TO ME FIRST", and 4:49 AM MT: "NEXT: YES, the Great Barrel's three fuse marks and states, red first").

    python3 src/world/marks/dev/fuse-sheet.py --dir <stills> --land <LA1> --window <wide|phoneUpright>
        --panels <shot,shot,...> --cols <n> --title <words> --faults <file> --out <out.png> [--spot <w,h>]
        [--approved <picture> --approved-box <x0,y0,x1,y1>]

`<stills>` holds barrel-still.mjs's files and its FACTS.json. `<file>` is the painter's own list of faults,
a line each, written on the sheet. `--panels`: the stills shown at the page's own size, in that order.
`--spot`: the size of a place shown at 300%, in the still's pixels (190,120 where not said).
`--approved`: the plan's approved picture that shows the thing, and the box of it laid on the sheet.

The sheet: at the page's own size (100%), each cut to the ring: the stills asked; under them eight places at
300%, each pixel three across; beside them the order, the plan's words, the approved picture, the picks and
the measure. One window to a sheet.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED):
  - the stills differ, each from each, in the part the sheet shows (differ.py, `refuse_equal`): EVERY still
    of the window, shown at 100% or not;
  - the marks' line: where the still with the word and the same still without it differ (the marks alone):
    its radius about the ring's middle and how far that lies inside the painted outline; the bare places
    along it (the gaps), how many and how wide;
  - how broad each thing is ACROSS the line, walked along the ring's radius through the line's middle in
    quarters of a pixel, bearing by bearing: the cord's pale and the cord with its surround (the middle
    value over the bearings where a mark stands), the ash (the middle value where a mark is burnt), the
    bead's pale core and the bead with its surround (the most, by the burning end); and how strong the ash
    is laid: at the ash's middle, how far the pixel has gone from the same still without the word towards
    the dark of a cord's surround. (The first sheet's "6 px" for the bead was a breadth averaged over a
    span of bearings broader than the bead, not its breadth across: a slip of this tool, mended here.)
  - the bodies: where the still with bodies and the same still without differ, the bearing of each about
    the ring's middle, and what of the marks lies at that bearing (a standing mark, ash, a gap, the bead);
  - the count: the pale pixels at that radius in each still of the tell, as a share of those in the first
    loop's first frame (all the marks whole): how much of the marks is left; and the bearing at which the
    pale line ends (the burning end), in degrees clockwise from 12 o'clock.
A pixel "differs" where a channel is NEAR or more levels of 255 apart: the measure's own. It writes no sheet
where two stills are one or where the sheet is 3,000,000 B or more. No number of the game is typed: the
pixels to one L, the ring's middle on the screen and the time asked are FACTS.json's, all else is read from
pictures. Reads PIL and numpy.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal  # noqa: E402

NEAR = 12
MOST_BYTES = 3_000_000
GUTTER = 14
LABEL = 20
MARGIN = 4
BIG = 3
PANEL = 640
PANEL_MOST = 3200
# The 300% places: their width and height in the still's pixels.
# The bins of a turn the line is read in, and the reach across it, in pixels.
BINS = 1440
# So many bins of the turn close a stitch between two pales; the bearings walked across the line; a step of the walk in px.
STITCH = 4
TURNS = 7200
STEP = 0.25
# The pale is a bead's where it is so many cords broad across the line, or more.
BEAD_OF_CORD = 1.5
ACROSS = 14
INK = (232, 232, 228)
PAPER = (26, 26, 28)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
ALL = ["none", "first", "m3", "m2", "m1", "last", "live", "today-m2", "bodies-m2"]
TELLS = ["first", "m3", "m2", "m1", "last"]
SAID = {
    "first": "A first loop's tell, its first frame: the three cords whole",
    "m3": "The time of 2.5 marks left: the third cord burns (the last clockwise)",
    "m2": "1.5 marks left: the third is ash, the second burns",
    "m1": "0.5 left: the first cord burns, two are ash",
    "last": "0.1 left: the last of the first cord, by 12 o'clock",
    "live": "The strike: the barrel bursts (the mark's own strike, no fuse)",
    "today-m2": "TODAY: 1.5 left with no word: as the game draws the ring now",
    "bodies-m2": "1.5 left, four bodies standing on the marks' line",
}
WORDS = [
    ("THE RULING THIS SHEET ANSWERS (the lead, Dec 5, 2026, 5:11 AM MT, on the first sheet, 31df349f)",
     "\"a standing mark reads as the rim's line laid twice, and the ash is the boldest line on the ring. RULED: Q1: THE THREE LONG ARCS STAY ... with four mends and a SECOND SHEET before any wiring: (i) the mark is a CORD, not a line: about twice as broad as the rim's pale line and set a little further in, marked as a cord in a way that reads at 100 percent in the wide window (a twist of slanted stitches if it reads there; the breadth alone if nothing does). Its dark surround stays whole along a mark ... (ii) The ash is the faintest thing on the ring: a third as broad, half strength, so the eye counts what is left. (iii) The bead at least 0.12 L across, a pale core in its dark surround, a short pale flare behind it. (iv) Round caps at a mark's ends.\" Nothing here is wired: the word `fuse` is laid by hand on a dev page."),
    ("THE PLAN'S WORDS (game-plan/ENEMIES-bosses.md, card Bo4, the stronger Bombardier)",
     "l.409: \"Tell: one Landing ring of radius 3.5 L around the spot where the barrel is set; three fuse marks on its rim burn down one after another, 0.8 s each, so the rider can count (`bombardier.barrel.tell_s` = 2.4).\" l.411: \"Strike, 0.2 s: the barrel bursts. Heavy.\" l.414: \"leave the ring, and if possible keep the Bombardier inside it.\" l.146: a first loop \"plays every tell 0.2 s longer\". The family (ENEMIES-behaviours.md l.51): a Landing ring is way B, \"advancing fill ... The fixed rim shows the full area to leave\"; GAME-PLAN-settings.md l.137: \"wash, fill, surround, pale lines, dark edge, pale edge\"."),
    ("THE FOUR MENDS AS BUILT (numbers.ts, FUSE; each held by a test of tests/world/marks/fuse.test.ts written before the paint)",
     "(i) THE CORD: its pale twice the rim's pale line, its dark surround one unbroken piece of the circle along a standing mark; its middle 0.32 L inside the painted outline (was 0.24; PICK 42: the ruling names no number). STITCHES: KEPT, they read at 100% in the wide window (stills 1 to 4): a dark slant of 45 degrees across the pale every two cord's breadths, 0.35 of a cord broad (PICK 43), counted from the mark's near end, so none crawls while the mark burns. (ii) THE ASH: a third as broad as the standing cord with its surround (PICK 44: the ruling does not say a third of what), the dark edge's colour at half strength, laid as ONE piece so no part of it lies on another. (iii) THE BEAD: pale core two and a half cords across and never under 0.12 L (PICK 45), in its dark surround; behind it over the ash a pale flare that tapers to a point one and a half bead's breadths from the bead's middle (PICK 46). (iv) ROUND CAPS on both ends of a cord and of its ash. A gap is still 17 degrees, now from cap's tip to cap's tip."),
    ("NO FIXTURE AND NO APPROVED PICTURE DRAWS A FUSE MARK ON THE GROUND",
     "The approved EN9-3 (below, from references/approved, EN9) shows the barrel's three lit fuses on its lid, each a cord with a spark: the cord and the bead here are after it. RULED 5:11 AM: the fill from the middle beside the fuses YES; the barrel with its three fuse states is the giants' painter's picture; the scene will hand `mark = fuse` in T48."),
    ("THE BURN'S SENSE (the ruling's Q3: \"every draining arc of the game turns the same way as the patch's\")",
     "What stands, stands from 12 o'clock clockwise; its end runs BACK, against the clock, to 12 o'clock. So turn the lingering patch's arc (FX8-4), the one arc of a cast, and these fuses: the last cord clockwise burns first. A test holds the patch and the fuses to one sense; I found no other draining arc in the marks: none to mend."),
    ("NOT HERE", "The barrel itself and its three fuse states (the giants' painter's), the Bombardier, the sound, motion, other lands; the pale line above the bodies (the scene's switch is off)."),
]


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def far(a, b):
    return np.any(np.abs(a.astype(np.int16) - b.astype(np.int16)) >= NEAR, axis=-1)


def runs(flags):
    """The runs of True in a ring of flags: (first, length) each, a run over the seam counted once."""
    n = len(flags)
    if flags.all():
        return [(0, n)]
    start = int(np.argmin(flags))
    turned = np.roll(flags, -start)
    out, i = [], 0
    while i < n:
        if turned[i]:
            j = i
            while j < n and turned[j]:
                j += 1
            out.append(((i + start) % n, j - i))
            i = j
        else:
            i += 1
    return out


def main(argv):
    folder, land, window, out = arg(argv, "--dir"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--out")
    if not (folder and land and window and out):
        raise SystemExit(__doc__)
    who = f"fuse sheet: {land} {window}"
    shown = arg(argv, "--panels", ",".join(n for n in ALL if n != "none")).split(",")
    cols = int(arg(argv, "--cols", "3"))
    SPOT_W, SPOT_H = (int(v) for v in arg(argv, "--spot", "190,120").split(","))
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}
    for n in ALL:
        if n not in facts:
            raise SystemExit(f"{who}: FACTS.json holds no still \"{n}\"")
    for n in shown:
        if n not in SAID:
            raise SystemExit(f"{who}: there is no still \"{n}\" to show")
    if facts["today-m2"]["word"] or not all(facts[n]["word"] for n in TELLS + ["live", "bodies-m2"]):
        raise SystemExit(f"{who}: a still was asked with the wrong word")
    still = {n: np.array(Image.open(os.path.join(folder, f"{land}-{window}-{n}.png")).convert("RGB")) for n in ALL}
    ppl = facts["m2"]["pxPerL"]
    cx, cy = facts["m2"]["middle"]["x"], facts["m2"]["middle"]["y"]
    h, w = still["none"].shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.hypot(xx - cx, yy - cy)
    # The bearing of a pixel about the ring's middle, in turns clockwise from 12 o'clock.
    bearing = (np.arctan2(yy - cy, xx - cx) / (2 * np.pi) + 0.25) % 1.0

    # The painted radius: the last pixel of the row through the ring's middle that the mark changed.
    row = np.nonzero(far(still["m2"], still["none"])[int(round(cy)), int(round(cx)):])[0]
    if len(row) == 0:
        raise SystemExit(f"{who}: no mark is found at the ring's middle")
    radius = float(row.max()) + 0.5
    print(f"{who}: READ the painted radius of the ring: {radius:.1f} px = {radius / ppl:.3f} L (the still has {ppl:.2f} px to one L)")

    x0, x1 = max(0, int(cx - radius) - MARGIN), min(w, int(cx + radius) + MARGIN + 1)
    y0, y1 = max(0, int(cy - radius) - MARGIN), min(h, int(cy + radius) + MARGIN + 1)
    cut = (slice(y0, y1), slice(x0, x1))
    lines = refuse_equal([(n, still[n][cut]) for n in ALL], who)
    for line in lines:
        print(line)

    # The marks alone: where the still with the word and the same still without it differ.
    marks = far(still["m2"], still["today-m2"])
    if not np.any(marks):
        raise SystemExit(f"{who}: the still with the word and the one without do not differ")
    line_r = float(np.median(dist[marks]))
    reach = float(np.abs(dist[marks] - line_r).max())
    print(f"{who}: READ the marks (m2 against today-m2, {int(marks.sum())} px differ): their line at {line_r:.1f} px = {line_r / ppl:.3f} L about the ring's middle, {(radius - line_r) / ppl:.3f} L inside the painted outline; "
          f"no differing pixel farther than {reach:.1f} px from that radius")
    band = np.abs(dist - line_r) <= 1.0
    seen = np.zeros(BINS, dtype=bool)
    seen[(bearing[marks & band] * BINS).astype(int) % BINS] = True
    gaps = [(a, n) for a, n in runs(~seen) if n > 1]
    deg = 360.0 / BINS
    print(f"{who}: READ the bare places along the line's middle (a cord or its ash stands on every mark in m2): {len(gaps)} gaps, "
          + ", ".join(f"{n * deg:.1f} degrees = {n * deg * np.pi / 180 * line_r / ppl:.2f} L about {((a + n / 2) * deg) % 360:.0f} degrees clockwise from 12 o'clock" for a, n in gaps))

    # The pale's colour: the commonest colour of the marks' pixels on the line's middle.
    on = marks & (np.abs(dist - line_r) <= 0.75)
    # (The marks' pixels there are a cord's pale, its stitches or a burnt mark's ash: the commonest of the lighter half.)
    there = still["m2"][on].reshape(-1, 3)
    lum = there[:, 0] * 0.2126 + there[:, 1] * 0.7152 + there[:, 2] * 0.0722
    colours, counts = np.unique(there[lum > (lum.min() + lum.max()) / 2], axis=0, return_counts=True)
    pale = colours[counts.argmax()].astype(np.int16)

    def is_pale(n):
        return np.all(np.abs(still[n].astype(np.int16) - pale) < NEAR, axis=-1)

    def standing(n):
        """The bearings where a cord's pale lies on the line's middle, the stitches between two pales closed."""
        got = np.zeros(BINS, dtype=bool)
        got[(bearing[band & is_pale(n)] * BINS).astype(int) % BINS] = True
        wide = got.copy()
        for k in range(1, STITCH + 1):
            wide |= np.roll(got, k) | np.roll(got, -k)
        return wide

    # How broad each thing is across the line: walked along the ring's radius through the line's middle.
    walk = np.arange(-ACROSS, ACROSS + STEP / 2, STEP)
    turns = np.arange(TURNS) / TURNS

    def across(mask, turn):
        a = (turn - 0.25) * 2 * np.pi
        px = np.clip(np.rint(cx + np.cos(a) * (line_r + walk)).astype(int), 0, w - 1)
        py = np.clip(np.rint(cy + np.sin(a) * (line_r + walk)).astype(int), 0, h - 1)
        got = mask[py, px]
        i = j = len(walk) // 2
        if not got[i]:
            return 0.0
        while i > 0 and got[i - 1]:
            i -= 1
        while j < len(walk) - 1 and got[j + 1]:
            j += 1
        return (j - i + 1) * STEP

    pale_m2 = marks & is_pale("m2")
    stand = standing("m2")
    is_stand = stand[(turns * BINS).astype(int) % BINS]
    is_mark = seen[(turns * BINS).astype(int) % BINS]
    broad_m2 = np.array([across(pale_m2, t) for t in turns])
    # The cord's pale across: over the bearings where a cord stands, its ninth tenth (a stitch narrows it, the bead broadens it).
    cord_px = float(np.percentile(broad_m2[is_stand & (broad_m2 > 0)], 90))

    held = {n: int(np.count_nonzero(band & is_pale(n))) for n in TELLS + ["today-m2", "live"]}
    told = {n: (held[n] - held["today-m2"]) / max(1, held["first"] - held["today-m2"]) for n in TELLS}
    ends = {}
    for n in TELLS:
        # The burning end: the middle of the bearings where the pale is broadest across the line, if it is
        # broader there than a cord by half again (the bead); with no bead, the far end of the last run of
        # pale along the line, clockwise from 12 o'clock.
        if n == "m2":
            broad = broad_m2
        else:
            pale_n = is_pale(n)
            broad = np.array([across(pale_n, t) for t in turns])
        if broad.max() >= cord_px * BEAD_OF_CORD:
            top = np.nonzero(broad >= broad.max() - STEP)[0]
            ends[n] = float(np.degrees(np.angle(np.exp(2j * np.pi * top / TURNS).mean())) % 360.0)
        else:
            stands = [(a, k) for a, k in runs(standing(n)) if k * deg > 2]
            ends[n] = (max((a + k - STITCH) * deg for a, k in stands) if stands else 0.0) % 360.0
    print(f"{who}: READ the pale's colour #{pale[0]:02X}{pale[1]:02X}{pale[2]:02X}; pixels of it at the line's radius: "
          + ", ".join(f"{n} {held[n]} ({told[n]:.3f} of the first frame's; asked {'all' if facts[n]['left'] is None else facts[n]['left']} marks' time left; the burning end {ends[n]:.1f} degrees clockwise from 12 o'clock)" for n in TELLS)
          + f"; today-m2 {held['today-m2']}, live {held['live']}")

    end_turn = ends["m2"] / 360
    # A bearing by the burning end: within the bead's and its flare's reach along the line.
    by_end = np.abs((turns - end_turn + 0.5) % 1.0 - 0.5) * 2 * np.pi * line_r <= ACROSS * 2
    all_m2 = np.array([across(marks, t) for t in turns])
    all_px = float(np.median(all_m2[is_stand & ~by_end]))
    ash_px = float(np.median(all_m2[is_mark & ~is_stand & ~by_end & (all_m2 > 0)]))
    bead_pale, bead_all = float(broad_m2[by_end].max()), float(all_m2[by_end].max())
    # The rim's own pale line, by the same walk a little way out: the pale run nearest the painted outline.
    rim = []
    pale_all = is_pale("m2")
    for t in turns[::20]:
        a = (t - 0.25) * 2 * np.pi
        rr = np.arange(radius - ACROSS, radius + 1, STEP)
        got = pale_all[np.clip(np.rint(cy + np.sin(a) * rr).astype(int), 0, h - 1), np.clip(np.rint(cx + np.cos(a) * rr).astype(int), 0, w - 1)]
        if got.any():
            j = int(np.nonzero(got)[0].max())
            i = j
            while i > 0 and got[i - 1]:
                i -= 1
            rim.append((j - i + 1) * STEP)
    rim_px = float(np.median(rim)) if rim else 0.0
    print(f"{who}: READ across the line in m2 (px, then L): the cord's pale {cord_px:.1f} = {cord_px / ppl:.3f} (the rim's own pale line {rim_px:.1f} = {rim_px / ppl:.3f}); the cord with its surround {all_px:.1f} = {all_px / ppl:.3f}; "
          f"the ash {ash_px:.1f} = {ash_px / ppl:.3f} ({ash_px / all_px:.2f} of the cord with its surround); the bead's pale core {bead_pale:.1f} = {bead_pale / ppl:.3f}; the bead with its surround {bead_all:.1f} = {bead_all / ppl:.3f}")

    # How strong the ash is laid: at its middle, how far a pixel has gone from the same still without the word
    # towards the dark of a cord's surround (the commonest colour of the marks' darker pixels where a cord stands).
    stand_px = stand[(bearing * BINS).astype(int) % BINS]
    near_end = np.abs((bearing - end_turn + 0.5) % 1.0 - 0.5) * 2 * np.pi * line_r <= ACROSS * 2
    d_px = still["m2"][marks & stand_px & ~is_pale("m2") & (np.abs(dist - line_r) <= ACROSS)].reshape(-1, 3)
    d_cols, d_counts = np.unique(d_px, axis=0, return_counts=True)
    dark = d_cols[d_counts.argmax()].astype(np.float64)
    ash_at = marks & ~stand_px & ~near_end & (np.abs(dist - line_r) <= 0.5)
    t_px = still["today-m2"][ash_at].astype(np.float64)
    m_px = still["m2"][ash_at].astype(np.float64)
    strength = float(np.median((t_px - m_px).sum(axis=1) / np.maximum(1.0, (t_px - dark).sum(axis=1))))
    print(f"{who}: READ the ash's strength: {strength:.2f} of the way from the floor under it to the cord's dark #{int(dark[0]):02X}{int(dark[1]):02X}{int(dark[2]):02X} ({int(ash_at.sum())} px of the ash's middle)")

    # The sheet.
    small = ImageFont.truetype(FONT, 13)
    bold = ImageFont.truetype(BOLD, 14)
    head = ImageFont.truetype(BOLD, 18)
    cw, ch = x1 - x0, y1 - y0
    grid_w = (cw + GUTTER) * cols - GUTTER
    rows = -(-len(shown) // cols)
    grid_h = (ch + LABEL + GUTTER) * rows

    def spot(turn):
        """A place on the marks' line at a bearing (turns clockwise from 12 o'clock), as the top left of its box."""
        a = (turn - 0.25) * 2 * np.pi
        px, py = cx + np.cos(a) * line_r, cy + np.sin(a) * line_r
        return int(min(max(0, px - SPOT_W / 2), w - SPOT_W)), int(min(max(0, py - SPOT_H / 2), h - SPOT_H))

    # The bodies: where the still with them and the same still without differ, by their bearing.
    bodies = far(still["bodies-m2"], still["m2"]) & (np.abs(dist - line_r) <= ppl)
    at = np.zeros(360, dtype=bool)
    at[(bearing[bodies] * 360).astype(int) % 360] = True
    found = []
    for a0, k in runs(at):
        mid = (a0 + k / 2) % 360
        i = int(mid / deg) % BINS
        on_what = "the burning end" if abs(mid - ends["m2"]) <= k / 2 else "a gap" if not seen[i] else "a standing mark" if stand[i] else "a burnt mark"
        found.append((mid, on_what))
    print(f"{who}: READ the bodies (bodies-m2 against m2, within one L of the line): {len(found)}, "
          + ", ".join(f"about {mid:.0f} degrees clockwise from 12 o'clock, on {what}" for mid, what in found))

    def body(what):
        got = [mid for mid, on_what in found if on_what == what]
        if not got:
            raise SystemExit(f"{who}: no body stands on {what}")
        return got[0] / 360

    end = ends["m2"] / 360

    def gap_by(turn):
        """The middle of the gap nearest a bearing, in turns."""
        mids = [((a + n / 2) / BINS) % 1.0 for a, n in gaps]
        return min(mids, key=lambda m: abs((m - turn + 0.5) % 1.0 - 0.5)) if mids else turn

    spots = [
        ("m2", end, "1.5 left at 300%: the burning end: bead, flare, cord, ash"),
        ("today-m2", end, "TODAY at 300%: the same place with no word"),
        ("m2", gap_by(0.0), "1.5 left at 300%: 12 o'clock: an ash's end, a cord's cap"),
        ("m2", gap_by(1 / 3), "1.5 left at 300%: the bare rim between two cords"),
        ("bodies-m2", body("the burning end"), "Bodies at 300%: a body on the burning end"),
        ("bodies-m2", body("a standing mark"), "Bodies at 300%: a body on a standing mark"),
        ("bodies-m2", body("a burnt mark"), "Bodies at 300%: a body on a burnt mark (ash)"),
        ("last", ends["last"] / 360, "0.1 left at 300%: the last of the first cord, the fill's head"),
    ]
    per = 4
    big_w = (SPOT_W * BIG + GUTTER) * per - GUTTER
    big_h = (SPOT_H * BIG + LABEL + GUTTER) * -(-len(spots) // per)
    left_w = max(grid_w, big_w)
    width_px = GUTTER * 3 + left_w + PANEL
    panel_x = GUTTER * 2 + left_w
    top = 44

    panel = Image.new("RGB", (PANEL, PANEL_MOST), PAPER)
    ink = ImageDraw.Draw(panel)
    ty = 0

    def wrap(words, f):
        """The words in lines no wider than the panel, by the font's own measure."""
        out, line = [], ""
        for word in words.split():
            tried = f"{line} {word}".strip()
            if line and f.getlength(tried) > PANEL - 4:
                out.append(line)
                line = word
            else:
                line = tried
        return out + [line]

    def say(words, f=small, gap_after=3):
        nonlocal ty
        for part in wrap(words, f):
            if ty + 17 > PANEL_MOST:
                raise SystemExit(f"{who}: the panel's words do not fit")
            ink.text((0, ty), part, fill=INK, font=f)
            ty += 17
        ty += gap_after

    for i, (where, words) in enumerate(WORDS):
        say(where, bold, 0)
        say(words, small, 6)
        approved = arg(argv, "--approved")
        if i == 3 and approved:
            box = tuple(int(v) for v in arg(argv, "--approved-box").split(","))
            pic = Image.open(approved).convert("RGB").crop(box)
            pic.thumbnail((PANEL // 2, 220), Image.LANCZOS)
            panel.paste(pic, (0, ty))
            ink.text((pic.width + 10, ty + 4), "APPROVED: EN9-3, the stronger", fill=INK, font=small)
            ink.text((pic.width + 10, ty + 21), "Bombardier (a part of the sheet,", fill=INK, font=small)
            ink.text((pic.width + 10, ty + 38), "made smaller): three lit fuses", fill=INK, font=small)
            ink.text((pic.width + 10, ty + 55), "on the barrel's lid.", fill=INK, font=small)
            ty += pic.height + 8
    say("READ FROM THESE STILLS (dev/fuse-sheet.py; a tool's figures, STATED)", bold, 0)
    say(f"The stills differ, each from each ({len(lines)} pairs of {len(ALL)} stills, cut alike; those not shown at 100% too). THE LINE's middle lies {(radius - line_r) / ppl:.2f} L inside the painted outline; along it {len(gaps)} bare places of "
        + ", ".join(f"{n * deg:.0f}" for _, n in gaps) + " degrees ("
        + ", ".join(f"{n * deg * np.pi / 180 * line_r / ppl:.2f}" for _, n in gaps) + f" L). ACROSS THE LINE in still 1.5 left, px: the cord's pale {cord_px:.1f} (the rim's pale line {rim_px:.1f}), the cord with its surround {all_px:.1f}, the ash {ash_px:.1f}, "
        f"the bead's pale core {bead_pale:.1f} = {bead_pale / ppl:.2f} L, the bead with its surround {bead_all:.1f}. THE ASH is laid {strength:.2f} of the way from the floor to the cord's dark. THE COUNT, the pale left on the line's middle as a share of the first frame's: "
        + ", ".join(f"{told[n]:.2f} with {facts[n]['left']} marks' time left" for n in TELLS if facts[n]["left"] is not None)
        + "; the bead stands " + ", ".join(f"{ends[n]:.0f}" for n in TELLS if facts[n]["left"] is not None) + " degrees clockwise from 12 o'clock.", small, 6)
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD FAULT (the painter's own list, kinds of kit/FAULTS.md)", bold, 0)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, 3)

    height = top + max(grid_h + big_h, ty + GUTTER)
    sheet = Image.new("RGB", (width_px, height), PAPER)
    pen = ImageDraw.Draw(sheet)
    pen.text((GUTTER, 12), arg(argv, "--title", f"The Great Barrel's three fuse marks, {land}, {window}"), fill=INK, font=head)
    sheet.paste(panel.crop((0, 0, PANEL, ty)), (panel_x, top))
    for i, n in enumerate(shown):
        x = GUTTER + (i % cols) * (cw + GUTTER)
        y = top + (i // cols) * (ch + LABEL + GUTTER)
        pen.text((x, y), f"{i + 1}. {SAID[n]}", fill=INK, font=small)
        sheet.paste(Image.fromarray(still[n][cut]), (x, y + LABEL))
    for i, (n, turn, words) in enumerate(spots):
        px, py = spot(turn)
        x = GUTTER + (i % per) * (SPOT_W * BIG + GUTTER)
        y = top + grid_h + (i // per) * (SPOT_H * BIG + LABEL + GUTTER)
        pen.text((x, y), words, fill=INK, font=small)
        sheet.paste(Image.fromarray(still[n][py:py + SPOT_H, px:px + SPOT_W]).resize((SPOT_W * BIG, SPOT_H * BIG), Image.NEAREST), (x, y + LABEL))
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    print(f"{who}: wrote {out}, {width_px} x {height}, {size} B")
    if size >= MOST_BYTES:
        os.remove(out)
        raise SystemExit(f"{who}: the sheet is {size} B, {MOST_BYTES} B or more: not kept")


if __name__ == "__main__":
    main(sys.argv[1:])
