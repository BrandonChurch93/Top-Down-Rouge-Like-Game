"""The striped lingering patch on a floor: the measure and the sheet (Q6's proof; the lead's ruling of Dec 5,
2026, 3:56 AM MT, point 3: "Each sheet on land 1's floor, wide and upright phone at 100 and 300 percent,
beside the plan's words for it and the approved picture where one shows it, with your own list of faults").

    python3 src/world/marks/dev/patch-sheet.py --dir <stills> --land <LA1> --window <wide|phoneUpright>
        --draft <picture> --title <words> --faults <file> --out <out.png>

`<stills>` holds patch-still.mjs's files and its FACTS.json: the same four patches with no mark, in their
tell, live at three shares of their time, live with no word (as the game draws them today) and live under
three bodies. `<picture>` is the plan's picture of the mark, laid beside the stills as it is; `<file>` the
painter's own list of faults, a line each, written on the sheet.

The sheet: the six stills with a mark at the page's own size (100%), each cut to the row of patches; under
them three places at 300%, each pixel three across; beside them the plan's words, the picture and the
measure. One window to a sheet.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the seven stills differ, each from each, in the part the sheet shows (differ.py, `refuse_equal`): no
    sheet where two are one;
  - the painted radius: on the patch laid last (nothing of another lies over it), how far from its middle
    the still with the mark differs from the still with none, on the side away from its neighbours;
  - the draining arc: the pixels in which the still at half the time and the still at nine tenths differ,
    on that patch's side away from its neighbours, are the piece of the arc drained between the two (the
    stripes and the rim hold: nothing else differs there); their distance from
    the patch's middle is the arc's radius, their colour the arc's; the share of the turn on which each live
    still holds that colour at that radius is the time it tells as left, and it is held against the share
    the still was asked at (FACTS.json, `spent`);
  - the stripes: in a square inside that patch's arc, the strongest wave of what the mark changed (its
    Fourier picture): how far the stripes lie apart across themselves, how they lean, and the share of the
    square's change that is that one wave;
  - today: in the still with no word that wave holds less than WAVE_LEAST of the change.
`--judge` ends with a fault where a told share lies further from the asked one than TOLD_OFF, where the
stripes are found in the still with no word or not found in a still with it.
A pixel "differs" where a channel is NEAR or more levels of 255 apart: the measure's own. It writes no
sheet where two stills are one or where the sheet is 3,000,000 B or more. No number of the game is typed:
the pixels to one L and the patches' middles on the screen are FACTS.json's, all else is read from pictures.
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
TOLD_OFF = 0.03
ANGLES = 720
# The share of a square's change that one wave holds: under this, no stripes.
WAVE_LEAST = 0.25
# How many times finer than the square's own the Fourier picture is read.
FINER = 4
# The square the stripes are read in, in the arc's radius: its half side, and how far right of the middle.
SQUARE_HALF = 0.45
SQUARE_OFF = 0.27
GUTTER = 14
LABEL = 20
MARGIN = 10
BIG = 3
PANEL = 700
PANEL_MOST = 2400
INK = (232, 232, 228)
DIM = (170, 170, 164)
PAPER = (26, 26, 28)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SHOTS = [
    ("tell", "1. The tell, half run: the mark's own (FX6-7, way B), no stripe"),
    ("live-00", "2. Live, just laid: the arc whole (the strike's first frame: the rim's accent)"),
    ("live-50", "3. Live, half its time gone: the arc half drained"),
    ("live-90", "4. Live, nine tenths gone: the arc nearly out; stripes and rim hold"),
    ("today-50", "5. As the game draws 3 today (no word reaches the painter): a whole fill"),
    ("bodies-50", "6. As 3, three bodies standing on the patches"),
]
PLAN = [
    ("game-plan/ENEMIES-bosses.md l.338 (the Quarrelmaster, card M3, Fall Back)",
     "\"the caltrops land in the four rings and stay as sharp ground for 3.0 s, drawn as a striped mark. Each ring touched is a Graze, at most once a second.\""),
    ("game-plan/ENEMIES-behaviours.md l.55 (FX8-4, Striped lingering patch)",
     "\"Live time remaining: the separate pale rim arc drains; the outline and stripes hold\"; \"Keep every harmful stripe and fixed rim to the last harmful frame. At cutoff, remove the damage mark ... The draining arc is not a shrinking hit area.\""),
    ("game-plan/GAME-PLAN-settings.md l.136, l.137",
     "\"The fixtures are those of research/round6/tools/mark_paint.py (function fixture): ... a lingering patch's stripes and draining arc ... an angle is not changed. What the fixture keeps at a set distance from the shape's edge keeps that distance, in L, from the painted outline. A glyph's own size ... and every line weight are not scaled.\"; \"a patch's stripes are Core stroke at 0.82 strength. Every pale line is Bright interior motion at full strength, with the dark surround\""),
    ("game-plan/LEAD-RULINGS.md l.379", "\"A player needs to read striped patch, not the material\""),
]


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def far(a, b):
    return np.any(np.abs(a.astype(np.int16) - b.astype(np.int16)) >= NEAR, axis=-1)


def stripes(marked, bare, at=None):
    """The stripes of a square of a still, against the same square with no mark: how far they lie apart
    across themselves, in pixels, how steeply they rise to the right on the screen, in degrees, the share of
    the square's change that is that one wave (the strongest of its Fourier picture, the level left out),
    and where that wave stands in the picture. With `at`, the share of the wave that stands there instead:
    how much of this square's change is another still's stripes."""
    v = np.abs(marked.astype(np.float64) - bare.astype(np.float64)).sum(axis=-1)
    v = (v - v.mean()) * np.outer(np.hanning(v.shape[0]), np.hanning(v.shape[1]))
    size = (v.shape[0] * FINER, v.shape[1] * FINER)
    power = np.abs(np.fft.fft2(v, s=size)) ** 2
    total = float(power.sum())
    if total == 0:
        return 0.0, 0.0, 0.0, at
    fy = np.fft.fftfreq(size[0])
    fx = np.fft.fftfreq(size[1])
    if at is None:
        half = np.where(fx[None, :] > 0, power, 0.0)
        at = np.unravel_index(int(half.argmax()), half.shape)
    ky, kx = at
    # The wave with what the window spreads of it, and its mirror.
    reach = range(-2 * FINER, 2 * FINER + 1)
    near = sum(float(power[(ky + j) % size[0], (kx + i) % size[1]]) for j in reach for i in reach)
    wx, wy = float(fx[kx]), float(fy[ky])
    rise = (180 - np.degrees(np.arctan2(wx, -wy))) % 180
    return 1 / float(np.hypot(wx, wy)), float(rise), 2 * near / total, at


def main(argv):
    folder, land, window, out = arg(argv, "--dir"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--out")
    if not (folder and land and window and out):
        raise SystemExit(__doc__)
    who = f"patch sheet: {land} {window}"
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}
    names = ["none"] + [s for s, _ in SHOTS]
    for n in names:
        if n not in facts:
            raise SystemExit(f"{who}: FACTS.json holds no still \"{n}\"")
    still = {n: np.array(Image.open(os.path.join(folder, f"{land}-{window}-{n}.png")).convert("RGB")) for n in names}
    ppl = facts["live-50"]["pxPerL"]
    mids = [(p["x"], p["y"]) for p in facts["live-50"]["patches"]]
    cx, cy = mids[-1]
    h, w = still["none"].shape[:2]

    # The painted radius, on the last patch's free side: the last pixel of the row through its middle that the mark changed.
    marked = far(still["live-50"], still["none"])
    row = np.nonzero(marked[int(round(cy)), int(round(cx)):])[0]
    if len(row) == 0:
        raise SystemExit(f"{who}: no mark is found at the last patch's middle")
    radius = float(row.max()) + 0.5
    print(f"{who}: MEASURED the painted radius of the last patch: {radius:.1f} px = {radius / ppl:.3f} L (the still has {ppl:.2f} px to one L)")

    # What the sheet shows: the row of patches, cut the same in every still.
    x0 = max(0, int(min(x for x, _ in mids) - radius) - MARGIN)
    x1 = min(w, int(max(x for x, _ in mids) + radius) + MARGIN + 1)
    y0 = max(0, int(cy - radius) - MARGIN)
    y1 = min(h, int(cy + radius) + MARGIN + 1)
    lines = refuse_equal([(n, still[n][y0:y1, x0:x1]) for n in names], who)
    for line in lines:
        print(line)

    # The draining arc: what differs between half the time and nine tenths, about the last patch's middle.
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.hypot(xx - cx, yy - cy)
    # On the side away from the neighbours: a neighbour's arc drains too, and shows through this patch's wash.
    drained = far(still["live-50"], still["live-90"]) & (dist < radius) & (xx > cx)
    if not np.any(drained):
        raise SystemExit(f"{who}: the stills at half the time and at nine tenths do not differ about the last patch")
    arc_r = float(np.median(dist[drained]))
    on = drained & (np.abs(dist - arc_r) <= 0.75)
    colours, counts = np.unique(still["live-50"][on].reshape(-1, 3), axis=0, return_counts=True)
    pale = colours[counts.argmax()].astype(np.int16)
    turn = (np.degrees(np.arctan2(xx[drained] - cx, -(yy[drained] - cy))) + 360) % 360
    print(f"{who}: MEASURED the arc: its radius {arc_r:.1f} px = {arc_r / ppl:.3f} L, {(radius - arc_r) / ppl:.3f} L inside the painted outline; its colour #{pale[0]:02X}{pale[1]:02X}{pale[2]:02X}; "
          f"96 of 100 pixels that differ between half the time and nine tenths lie from {np.percentile(turn, 98):.0f} to {np.percentile(turn, 2):.0f} degrees clockwise of 12 o'clock")
    told = {}
    bad = []
    for n in ("live-00", "live-50", "live-90", "today-50"):
        held = 0
        for k in range(ANGLES):
            a = 2 * np.pi * k / ANGLES
            hit = False
            for dr in (-1, 0, 1):
                px = int(round(cx + np.sin(a) * (arc_r + dr)))
                py = int(round(cy - np.cos(a) * (arc_r + dr)))
                if 0 <= px < w and 0 <= py < h and np.all(np.abs(still[n][py, px].astype(np.int16) - pale) < NEAR):
                    hit = True
            held += hit
        told[n] = held / ANGLES
        asked = 1 - facts[n]["spent"] if n != "today-50" else 0.0
        print(f"{who}: MEASURED {n}: the arc stands on {told[n]:.3f} of the turn at the arc's radius (asked: {asked:.3f} of the time left{', no arc' if n == 'today-50' else ''})")
        if abs(told[n] - asked) > TOLD_OFF:
            bad.append(f"{n} tells {told[n]:.3f} of the time left, asked {asked:.3f}")

    # The stripes: in a square inside the last patch's arc, clear of its neighbour's paint.
    half = int(arc_r * SQUARE_HALF)
    sx, sy = int(round(cx + arc_r * SQUARE_OFF)), int(round(cy))
    box = (slice(sy - half, sy + half), slice(sx - half, sx + half))
    across, rise, share, at = stripes(still["live-50"][box], still["none"][box])
    print(f"{who}: MEASURED live-50: the strongest wave of the mark in a square of {2 * half} px inside the arc: {across:.2f} px = {across / ppl:.3f} L across, "
          f"rising {rise:.1f} degrees to the right, {share:.3f} of the square's change")
    bare = stripes(still["today-50"][box], still["none"][box], at)[2]
    print(f"{who}: MEASURED today-50: that wave is {bare:.3f} of the square's change")
    if share < WAVE_LEAST:
        bad.append("no stripes are found in the still with the word")
    if bare >= WAVE_LEAST:
        bad.append("stripes are found in the still with no word")

    # The sheet.
    font = ImageFont.truetype(FONT, 14)
    small = ImageFont.truetype(FONT, 13)
    bold = ImageFont.truetype(BOLD, 14)
    head = ImageFont.truetype(BOLD, 18)
    cw, ch = x1 - x0, y1 - y0
    grid_w = cw * 2 + GUTTER
    grid_h = (ch + LABEL + GUTTER) * 3
    # Three places at 300%: the top of the last two patches at half the time and at nine tenths, and a body on a patch.
    bw, bh = int(radius * 2.4), int(radius * 1.35)
    bx, by = int(cx - radius * 1.4), int(cy - radius * 1.1)
    mx, my = mids[1]
    places = [
        ("live-50", bx, by, "3 at 300%: rim, arc from 12 o'clock, stripes, where two patches overlap"),
        ("live-90", bx, by, "4 at 300%: the same place, the arc nearly out"),
        ("bodies-50", int(mx - bw / 2), int(my - bh * 0.62), "6 at 300%: a body on a patch's middle"),
    ]
    big_w = (bw * BIG + GUTTER) * len(places) - GUTTER
    width = GUTTER * 2 + max(grid_w + GUTTER + PANEL, big_w)
    panel_x = GUTTER * 2 + grid_w
    panel_w = width - panel_x - GUTTER
    top = 44

    # The panel, on a picture of its own: the plan's words, the picture, the measure, the faults.
    panel = Image.new("RGB", (panel_w, PANEL_MOST), PAPER)
    ink = ImageDraw.Draw(panel)
    chars = int(panel_w / 7.4)
    ty = 0

    def say(words, f=font, fill=INK, gap=3):
        nonlocal ty
        for part in textwrap.wrap(words, chars) or [""]:
            if ty + 17 > PANEL_MOST:
                raise SystemExit(f"{who}: the panel's words do not fit")
            ink.text((0, ty), part, fill=fill, font=f)
            ty += 17
        ty += gap

    say("THE PLAN'S WORDS", bold)
    for where, words in PLAN:
        say(where, small, DIM, 0)
        say(words, small, INK, 5)
    draft = arg(argv, "--draft")
    if draft:
        say("THE PICTURE: a DRAFT of round 5, never approved; no approved picture shows FX8-4 (references/drafts/round-5/). Its arc lies on the rim; the fixture the plan names sets it inside.", small, DIM, 2)
        pic = Image.open(draft).convert("RGB")
        pw = min(panel_w, 560)
        pic = pic.resize((pw, round(pic.height * pw / pic.width)), Image.LANCZOS)
        panel.paste(pic, (0, ty))
        ty += pic.height + 8
    say("READ FROM THESE STILLS (dev/patch-sheet.py)", bold)
    say(f"The seven stills differ, each from each ({len(lines)} pairs). Painted radius {radius / ppl:.2f} L. Arc {(radius - arc_r) / ppl:.2f} L inside the painted outline; it stands on "
        f"{told['live-00']:.2f}, {told['live-50']:.2f} and {told['live-90']:.2f} of the turn in 2, 3 and 4 (asked 1.00, 0.50, 0.10). Stripes {across / ppl:.3f} L apart across, rising {rise:.0f} degrees to the right; "
        f"that wave is {share:.2f} of the mark's change in 3 and {bare:.2f} in 5 (no stripes).", small, INK, 6)
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD FAULT (the painter's own list, kinds of kit/FAULTS.md)", bold)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, INK, 3)

    upper = max(grid_h, ty + GUTTER)
    height = top + upper + LABEL + bh * BIG + GUTTER
    sheet = Image.new("RGB", (width, height), PAPER)
    pen = ImageDraw.Draw(sheet)
    pen.text((GUTTER, 12), arg(argv, "--title", f"The striped lingering patch, {land}, {window}"), fill=INK, font=head)
    sheet.paste(panel.crop((0, 0, panel_w, ty)), (panel_x, top))
    for i, (n, words) in enumerate(SHOTS):
        x = GUTTER + (i % 2) * (cw + GUTTER)
        y = top + (i // 2) * (ch + LABEL + GUTTER)
        pen.text((x, y), words, fill=INK, font=small)
        sheet.paste(Image.fromarray(still[n][y0:y1, x0:x1]), (x, y + LABEL))
    y = top + upper
    for i, (n, px, py, words) in enumerate(places):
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
    if bad and "--judge" in argv:
        raise SystemExit(f"{who}: FAULT: " + "; ".join(bad))
    for b in bad:
        print(f"{who}: FAULT (not judged): {b}")


if __name__ == "__main__":
    main(sys.argv[1:])
