"""The lane's travelling chevrons (way A), THE SECOND SHEET: the two looks beside one another, the train on a
crossing, and the filled two over a faint swept wash (Q6's proof; the lead's ruling of Dec 5, 2026, 12:43 PM MT
on the first four sheets: "the second sheet lays BOTH beside one another at the game size, on the Charge lane
and in the train: the thin open pair as built, and filled pale chevrons in the dark surround at about half the
painted breadth ... Also on that sheet ...: the Charge lane with the filled pair OVER a faint swept wash (way Bs
fill at a named low strength, no pale head line), as a third column").

    python3 src/world/marks/dev/chevron2-sheet.py --dir <stills> --land <LA1> --window <wide|phoneUpright>
        --lane <charge|stampede> --approved <m1.png,m2.png,m3.png> --title <words> --faults <file> --out <out.png>
        [--shares 0,25,50,75,100] [--strength 0.5 --strengths 0.35:<folder>,0.8:<folder>]

`<stills>` holds chevron-still.mjs's files of `--looks` and FACTS.json. `<file>` is the painter's own list of
faults, a line each.

THE CHARGE LANE: a row for each share of the tell, a column for each look (open, filled, filled over the swept
wash) and one for the lane as the game draws it today, all at the page's own size (100%); the looks with the
bodies; each look at 300% (nearest neighbour); with `--strengths` one row of the swept wash at the half-run tell
at other strengths beside the sheet's own (`--strength`) and today's lane: each `<folder>` holds the same stills
of the swept look made with CHEVRON.sweptOf set to that number BY HAND (a probe: nothing of it is committed);
cuts of the approved FX6-2.
THE STAMPEDE LANE: the whole window made smaller at each share of the tell, the open train beside the filled;
cuts at 100% of both, of today's band and of both with the bodies; each at 300%; cuts of the approved FX6-4.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED):
  - the stills the sheet sets side by side differ, each from each (differ.py, `refuse_equal`): this one is
    MEASURED, and the tool writes no sheet where two are one;
  - THE LANE: where the half-run still of the filled look differs from the floor: its pixels in the window and
    how broad it is across;
  - THE CHEVRONS of a look at a share: where its still differs STRONGLY from the bare lane, which is read pixel
    for pixel as the middle one of the open look's stills and today's first (the tool writes no sheet where a
    pixel wears a chevron on half of them or more; the swept look's are read on the filled look's stills: the
    same parts, held by the painter's test):
    their pixels and the share of the lane's they are, how many pieces they are, how broad the broadest is;
  - a tick's way of the lead point, against the step from one unit to the next;
  - THE BODIES: how many of the chevrons' pixels a body covers;
  - THE SWEPT WASH: where the swept still differs from the filled one at the same share: its pixels and how
    many levels of 255 it stands off, on the mean; and the same of today's band.
A pixel "differs" where a channel is NEAR or more levels of 255 apart, "strongly" where STRONG or more: the
measure's own. No number of the game is typed: the pixels to one L and the places on the screen are
FACTS.json's. Reads PIL, numpy and scipy.
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal  # noqa: E402

NEAR = 4
STRONG = 40
# A piece of the chevrons' paint smaller than this is not counted as one (a seam of two stills).
PIECE_PX = 12
MOST_BYTES = 3_000_000
GUTTER = 12
LABEL = 52
PANEL = 640
PANEL_MOST = 4600
# A crossing's cut at 100%, in L along the lane and across it; the margin about a short lane, in L.
CUT_L = (4.6, 3.0)
MARGIN_L = 0.3
# The whole window of a crossing, made smaller (so small that the sheet stays a clear margin under MOST_BYTES).
WHOLE_WIDE = 0.27
WHOLE_TALL = 0.21
# The spot at 300%, in L, and how many times its size.
SPOT_L = {"charge": 1.9, "stampede": 2.4}
BIG = 3
# The approved pictures: the cut of each, as shares of its width and height, and how broad it is shown.
APPROVED = {"charge": (0.06, 0.22, 0.80, 0.50), "stampede": (0.0, 0.18, 1.0, 0.60)}
APPROVED_W = 400
INK = (232, 232, 228)
PAPER = (26, 26, 28)
BOX = (255, 255, 255)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The swept look is no more (the lead's ruling of Dec 5, 2026, 3:13 PM MT: dropped): the stills hold none; what
# this tool says and reads of it below is of the sheet as it was mailed.
LOOKS = {"charge": ["open", "filled"], "stampede": ["open", "filled"]}
NAME = {
    "charge": {"open": "OPEN (the thin two, as built)", "filled": "FILLED (the two)", "swept": "FILLED OVER A FAINT SWEPT WASH"},
    "stampede": {"open": "THE TRAIN, OPEN", "filled": "THE TRAIN, FILLED"},
}
WORDS = {
    "order": ("THE RULING (the lead, Dec 5, 2026, 12:43 PM MT, on the first four sheets)",
              "\"QUESTION 1 YES: the train on a crossing (l.115 moving chevrons cover the crossing; FX6-4 shows one, two, three), red first, the second Stampede sheet. QUESTION 2 ...: the only chevrons Brandons eye has passed are the FILLED ones of FX6-2 and FX6-4, more than half the lane broad. So the second sheet lays BOTH beside one another at the game size, on the Charge lane and in the train: the thin open pair as built, and filled pale chevrons in the dark surround at about half the painted breadth (a filled chevron is a pale line grown broad: l.137 holds, all of it inside the two edge lines). My working pick is the FILLED ... Keep both behind the one lever until he has seen it. Also on that sheet ...: the Charge lane with the filled pair OVER a faint swept wash (way Bs fill at a named low strength, no pale head line), as a third column: I want to see whether the lane then tells when without reading as the Rams band.\" NOTHING IS WIRED: the game draws every lane with way B's band today."),
    "plan": ("THE PLAN'S WORDS (not edited)",
             "game-plan/ENEMIES-behaviours.md l.48: \"... Charge or Stampede lane | A: travelling chevrons, FX6-2/4 | Chevrons point along the attack path and reach the far rim at release.\" "),
    "charge": "l.131 (the Cut-in): \"Charge lane FX6-2, 0.72 s; two chevrons slide down the line and stop at the far rim\". l.132: \"1.50 L long by 0.52 L wide, Hit\". ",
    "stampede": "l.115 (the Crow Sweep): \"Stampede lane for ev_stampede_warn_s ...; moving chevrons cover the crossing\". l.117: \"1.40 L wide, straight from entry edge to the opposite camera boundary sampled at lock.\" ",
    "settings": "game-plan/GAME-PLAN-settings.md l.136: \"A glyph's own size (a chevron's arms ...) and every line weight are not scaled\"; the fixtures \"are a proposal\". l.137: \"Every pale line is Bright interior motion at full strength, with the dark surround ... All of it lies inside the two edge lines. The order of painting is wash, fill, surround, pale lines, dark edge, pale edge.\"",
    "child": ("WHAT IS BUILT (src/world/marks/chevrons.ts; numbers.ts, CHEVRON; each written red first: tests/world/marks/chevron-train.test.ts, chevron-look.test.ts)",
              "ONE LEVER, CHEVRON.filled (Brandon's): what a lane that carries the chevrons' word wears. It stands at OPEN, as built; the looks are asked by name for this sheet alone. "
              "OPEN: the kit's fixture, two open chevrons of the rim's pale line in its dark surround, the same size on every lane. "
              "FILLED (PICK 62): the same chevron with its line grown broad: the chevron is CHEVRON.fillBroadOf of the lane's painted breadth from the outside of one arm to the outside of the other, its pale line CHEVRON.fillLineOf of that, round at the point and the arms' ends, in the same dark surround; a lane wears two, the train's step apart. It grows with the lane (the fixture's does not: settings l.136). "
              "THE TRAIN (PICK 61, a crossing's word of its own): the lead unit runs evenly with the tell to the far rim, and a unit comes in at the attacker's end each time the lead has run a step (CHEVRON.stepOf of the painted breadth): one, two, three, and at release the crossing is covered. A unit of the open train is the fixture's two; of the filled, one chevron. "
              "THE SWEPT WASH (PICK 63): way B's fill, part for part, at CHEVRON.sweptOf of its strength under the filled two; no pale head line, no dark one, no brightening. "
              "In every look the strike is the whole fill, as way B's; a lane too small to hold the chevrons wears way B's band."),
    "page": ("WHAT THE PAGE LAYS BY HAND, AND THE STAND-INS",
             "No builder says which lane is way A: the page's painter hands each lane in its tell with the painter's own word of a look (dev/chevron-hand.ts). The lanes are laid as the rules lay them (dev/lane-lay.ts), every size and time by the data's names; the page runs no rules: EVERY BODY STANDS STILL. "),
    "page-charge": "CHARGE: an elite Pack Flanker's Cut-in: its maker, an elite Gargoyle Hound, at its first end; one Hound of the pack laid on its middle line BY THE PAGE; the rider beside its far end.",
    "page-stampede": "STAMPEDE: the Crow Sweep's crossing, from beyond one edge of the window to beyond the other. THE CROWS HAVE NO PICTURE: the bodies in the crossing are STAND-INS (Hounds and Boars of land 1's pack, laid by the page). The screen's edge marker is not the marks' and is not on this page.",
}


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def apart(a, b, by):
    return np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=-1) >= by


def main(argv):
    folder, land, window, lane, out = arg(argv, "--dir"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--lane"), arg(argv, "--out")
    if not (folder and land and window and lane and out):
        raise SystemExit(__doc__)
    who = f"chevron sheet 2: {land} {window} {lane}"
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window and s["lane"] == lane}
    looks = LOOKS[lane]
    short = lane == "charge"
    every = sorted(int(n.split("-")[1]) for n in facts if n.startswith("open-"))
    asked = arg(argv, "--shares")
    shares = [int(n) for n in asked.split(",")] if asked else every
    if len(every) < 3 or any(n not in every for n in shares):
        raise SystemExit(f"{who}: the stills of the tell are {every}; asked {shares}")

    def load(name):
        if name not in facts:
            raise SystemExit(f"{who}: there is no still \"{name}\"")
        return np.array(Image.open(facts[name]["file"]).convert("RGB"))

    def note(line):
        print(f"{who}: {line}")

    floor = load("floor")
    pic = {look: {n: load(f"{look}-{n:02d}") for n in every} for look in looks}
    today = {n: load(f"today-{n:02d}") for n in every}
    h, w = floor.shape[:2]
    WHOLE = WHOLE_WIDE if w >= h else WHOLE_TALL
    half = min(every, key=lambda n: abs(n - 50))
    with_bodies = sorted(int(n.split("-")[2]) for n in facts if n.startswith("bodies-open-"))
    bod = {look: {n: load(f"bodies-{look}-{n:02d}") for n in with_bodies} for look in looks}
    bod_today = load(f"bodies-today-{half:02d}")
    f0 = facts[f"filled-{half:02d}"]
    ppl = f0["pxPerL"]
    fx, fy = f0["from"]["x"], f0["from"]["y"]
    ux, uy = f0["middle"]["x"] - fx, f0["middle"]["y"] - fy
    norm = math.hypot(ux, uy)
    ux, uy = ux / norm, uy / norm
    yy, xx = np.mgrid[0:h, 0:w]
    along = ((xx - fx) * ux + (yy - fy) * uy) / ppl
    across = (-(xx - fx) * uy + (yy - fy) * ux) / ppl

    # The lane: where the half-run still differs from the floor.
    lane_mask = apart(pic["filled"][half], floor, NEAR)
    if not lane_mask.any():
        raise SystemExit(f"{who}: REFUSED: the half-run still shows no lane")
    lane_px = int(lane_mask.sum())
    broad = float(across[lane_mask].max() - across[lane_mask].min())
    seen_from, seen_to = float(along[lane_mask].min()), float(along[lane_mask].max())
    note(f"the lane on the picture: {lane_px} px, {broad:.2f} L broad across, from {seen_from:.2f} to {seen_to:.2f} L along from its first end")

    # The lane with no chevron on it: pixel for pixel the middle one of the open look's stills and today's first
    # (the thin open chevrons lie on any one pixel in fewer than half of them: held below).
    stack = np.stack([pic["open"][n] for n in every] + [today[every[0]]])
    bare = np.median(stack, axis=0).astype(np.uint8)
    on = sum(apart(p, bare, STRONG).astype(np.int8) for p in stack)
    if int(on.max()) * 2 >= len(stack):
        raise SystemExit(f"{who}: REFUSED: a pixel wears a chevron on {int(on.max())} of the {len(stack)} stills the bare lane is read from")
    del stack
    # The chevrons of a look at a share: where its still differs strongly from the bare lane.
    chev = {}
    for look in looks:
        src = "filled" if look == "swept" else look
        chev[look] = {}
        for n in every:
            m = apart(pic[src][n], bare, STRONG)
            px = int(m.sum())
            if px == 0:
                chev[look][n] = None
                continue
            marks, many = ndimage.label(m, structure=np.ones((3, 3)))
            sizes = ndimage.sum(m, marks, range(1, many + 1))
            pieces = [k + 1 for k, s in enumerate(sizes) if s >= PIECE_PX]
            widest = max((float(across[marks == k].max() - across[marks == k].min()) for k in pieces), default=0.0)
            al = along[m]
            ys, xs = np.nonzero(m)
            # The lead piece: the one that reaches farthest along the lane.
            lead = max(pieces, key=lambda k: along[marks == k].max()) if pieces else None
            ly, lx = np.nonzero(marks == lead) if lead else (ys, xs)
            chev[look][n] = {"mask": m, "px": px, "pieces": len(pieces), "widest": widest, "point": float(al.max()), "tail": float(al.min()), "cx": float(xs.mean()), "cy": float(ys.mean()), "lx": float(lx.mean()), "ly": float(ly.mean())}
        if look != "swept":
            note(f"{look}: the chevrons at the tell " + "; ".join(
                f"{n}: " + ("none in the window" if not chev[look][n] else f"{chev[look][n]['pieces']} pieces, {chev[look][n]['px']} px ({chev[look][n]['px'] / lane_px * 100:.1f} in 100 of the lane's), the broadest {chev[look][n]['widest']:.2f} L ({chev[look][n]['widest'] / broad * 100:.0f} in 100 of the lane's breadth), the lead point {chev[look][n]['point']:.2f} L along")
                for n in every))
    seen = {look: [n for n in every if chev[look][n]] for look in looks}
    if any(len(seen[look]) < 2 for look in looks):
        raise SystemExit(f"{who}: REFUSED: a look shows a chevron on fewer than two stills of the tell")

    # A tick's way of the lead point, between the first two shares at which it is in the window (not at its edge).
    step = {}
    run = f0.get("tellTicks")
    for look in looks:
        if look == "swept" or not run:
            continue
        inside = [n for n in seen[look] if chev[look][n]["point"] < seen_to - 0.5]
        if len(inside) >= 2:
            first, last = inside[0], inside[-1]
            ran = math.floor(run * last / 100 + 0.5) - math.floor(run * first / 100 + 0.5)
            step[look] = (chev[look][last]["point"] - chev[look][first]["point"]) * ppl / ran
            note(f"{look}: the tell is {run} ticks of the rules: the lead point goes {step[look]:.1f} px a tick (from tell {first} to tell {last})")

    # The bodies: the chevrons' pixels a body covers.
    hidden = {look: {n: (int((apart(bod[look][n], pic[look][n], NEAR) & chev[look][n]["mask"]).sum()), chev[look][n]["px"]) for n in with_bodies if chev[look][n]} for look in looks if look != "swept"}
    for look in hidden:
        note(f"{look}: of the chevrons' pixels a body covers: " + ", ".join(f"tell {n}: {a} of {b}" for n, (a, b) in hidden[look].items()))

    # The swept wash, and today's band, against the filled look at the same share: where and how many levels.
    def off(a, b):
        d = np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=-1)
        m = d >= NEAR
        return (int(m.sum()), float(d[m].mean()) if m.any() else 0.0, float(along[m].max()) if m.any() else float("nan"))

    swept = {n: off(pic["swept"][n], pic["filled"][n]) for n in every} if "swept" in looks else {}
    band = {n: off(today[n], floor) for n in every}
    wash = off(pic["filled"][half], floor)
    # The wash at other strengths (`--strengths 0.35:<folder>,0.8:<folder>`: the same stills made with the named
    # number set by hand, for the one row that sets the strengths side by side; `--strength`: the sheet's own).
    own = arg(argv, "--strength")
    others = []
    for item in [x for x in (arg(argv, "--strengths") or "").split(",") if x]:
        k, d = item.split(":", 1)
        f = os.path.join(d, f"{land}-{window}-{lane}-swept-{half:02d}.png")
        if not os.path.exists(f):
            raise SystemExit(f"{who}: there is no still {f}")
        others.append((k, np.array(Image.open(f).convert("RGB"))))
    if swept:
        note("the swept wash against the filled look without it: " + "; ".join(f"tell {n}: {swept[n][0]} px, {swept[n][1]:.0f} levels on the mean, its front {swept[n][2]:.2f} L along (the lead chevron's point {chev['filled'][n]['point']:.2f} L)" for n in every))
        for k, p in others:
            o = off(p, pic["filled"][half])
            note(f"the swept wash at {k} of way B's strength (the number set by hand) against the filled look without it, tell {half}: {o[0]} px, {o[1]:.0f} levels on the mean")
    note(f"the lane's own paint against the floor at the tell {half} (the filled look: wash, edges, chevrons): {wash[0]} px, {wash[1]:.0f} levels on the mean; today's band: {band[half][0]} px, {band[half][1]:.0f} levels on the mean")

    # What is shown.
    sp = int(round(SPOT_L[lane] * ppl))

    def clamp(cx, cy, cw, ch):
        x0 = int(min(max(0, cx - cw / 2), w - cw))
        y0 = int(min(max(0, cy - ch / 2), h - ch))
        return (x0, y0, x0 + cw, y0 + ch)

    if short:
        m = int(MARGIN_L * ppl)
        ys, xs = np.nonzero(lane_mask)
        tight = (max(0, xs.min() - m), max(0, ys.min() - m), min(w, xs.max() + m + 1), min(h, ys.max() + m + 1))
        ys, xs = np.nonzero(lane_mask | apart(bod["filled"][half], floor, NEAR) | apart(bod["filled"][with_bodies[0]], floor, NEAR))
        loose = (max(0, xs.min() - m), max(0, ys.min() - m), min(w, xs.max() + m + 1), min(h, ys.max() + m + 1))
    else:
        cl, ca = int(CUT_L[0] * ppl), int(CUT_L[1] * ppl)
        cw, ch = (cl, ca) if abs(ux) >= abs(uy) else (ca, cl)
        cw, ch = min(cw, w), min(ch, h)

    def box_at(n):
        """A crossing's cut at a share: the lead chevron of the filled train near its front edge."""
        c = chev["filled"][n]
        back = CUT_L[0] * ppl * 0.32
        return clamp(c["lx"] - ux * back, c["ly"] - uy * back, cw, ch)

    def cut(p, box):
        x0, y0, x1, y1 = box
        return Image.fromarray(p[y0:y1, x0:x1])

    def spot(p, look, n):
        c = chev["filled" if look == "today" else look][n]
        x0, y0, _, _ = clamp(c["lx"] - ux * sp * 0.2, c["ly"] - uy * sp * 0.2, sp, sp)
        return Image.fromarray(p[y0:y0 + sp, x0:x0 + sp]).resize((sp * BIG, sp * BIG), Image.NEAREST)

    def whole(p, boxes):
        im = Image.fromarray(p).resize((int(w * WHOLE), int(h * WHOLE)), Image.LANCZOS)
        pen = ImageDraw.Draw(im)
        for x0, y0, x1, y1 in boxes:
            pen.rectangle([x0 * WHOLE, y0 * WHOLE, x1 * WHOLE, y1 * WHOLE], outline=BOX, width=1)
        return im

    # At the tell's first tick the swept wash is a sliver at the lane's first end and the maker stands on it:
    # the swept look with the bodies is shown at the half-run tell alone.
    # A crossing's first end lies beyond the window: a share at which no chevron is in the window is not shown
    # (the looks are one picture there), and the measure above says which.
    listed = shares if short else [n for n in shares if chev["filled"][n]]
    named = [(f"{look}, tell {n}", pic[look][n]) for look in looks for n in listed] + [(f"today, tell {n}", today[n]) for n in listed]
    named += [(f"bodies, {look}, tell {n}", bod[look][n]) for look in looks for n in with_bodies if not (look == "swept" and n == with_bodies[0])] + [(f"bodies, today, tell {half}", bod_today)]
    named += [(f"the wash at {k}, tell {half}", p) for k, p in others]
    lines = refuse_equal(named, who)
    for line in lines:
        print(line)

    rows = []
    pct = f"{WHOLE * 100:.0f}%"
    if short:
        for n in shares:
            rows.append([(cut(pic[look][n], tight), f"100%: {NAME[lane][look]}, tell {n} in 100 run") for look in looks] + [(cut(today[n], tight), f"100%: TODAY (way B's band), tell {n}")])
        rows.append([(cut(bod[look][n], loose), f"100%: {NAME[lane][look]} WITH THE BODIES, tell {n}" + (": the maker stands on them" if n == with_bodies[0] else "")) for n in with_bodies for look in looks if not (look == "swept" and n == with_bodies[0])])
        rows.append([(spot(pic[look][half], look, half), f"{BIG * 100}%: {NAME[lane][look]}, tell {half}") for look in looks] + [(spot(today[half], "today", half), f"{BIG * 100}%: TODAY, tell {half}, the same spot")])
        if others and "swept" in looks:
            at = sorted([(float(k), k, p, True) for k, p in others] + ([(float(own), own, pic["swept"][half], False)] if own else []))
            rows.append([(cut(p, tight), f"100%: THE WASH AT {k} of way B's strength, tell {half}" + (" (the number set by hand)" if by_hand else " (as named: this sheet's)")) for _, k, p, by_hand in at]
                        + [(cut(today[half], tight), f"100%: TODAY, tell {half}")])
    else:
        shown = [n for n in shares if chev["filled"][n]]
        cuts = sorted(set([min(shown, key=lambda n: abs(n - 50)), shown[-1]]))
        boxes = {n: box_at(n) for n in cuts}
        if w >= h:
            for n in shown:
                rows.append([(whole(pic[look][n], [boxes[n]] if n in boxes else []), f"{pct} OF THE WINDOW: {NAME[lane][look]}, tell {n} in 100 run" + (". The box: the cut below" if n in boxes else "")) for look in looks])
        else:
            for look in looks:
                rows.append([(whole(pic[look][n], [boxes[n]] if n in boxes else []), f"{pct}: {NAME[lane][look]}, tell {n}" + (". The box: the cut below" if n in boxes else "")) for n in shown])
        rows.append([(cut(pic[look][n], boxes[n]), f"100%: {NAME[lane][look]}, tell {n}") for n in cuts for look in looks])
        rows.append([(cut(today[half], boxes[cuts[0]]), f"100%: TODAY (way B's band), tell {half}")]
                    + [(cut(bod[look][half], boxes[cuts[0]]), f"100%: {NAME[lane][look]} WITH THE BODIES (STAND-INS for the crows), tell {half}") for look in looks])
        rows.append([(spot(pic[look][half], look, half), f"{BIG * 100}%: {NAME[lane][look]}, tell {half}") for look in looks])
    approved = [p for p in (arg(argv, "--approved") or "").split(",") if p]
    if approved:
        ax, ay, aw, ah = APPROVED[lane]
        cells = []
        for k, path in enumerate(approved):
            im = Image.open(path).convert("RGB")
            im = im.crop((int(ax * im.width), int(ay * im.height), int((ax + aw) * im.width), int((ay + ah) * im.height)))
            cells.append((im.resize((APPROVED_W, int(im.height * APPROVED_W / im.width)), Image.LANCZOS), f"APPROVED {'FX6-2' if short else 'FX6-4'}, way A, moment {k + 1} of {len(approved)} (a cut, made smaller)"))
        rows.append(cells)

    small = ImageFont.truetype(FONT, 13)
    bold = ImageFont.truetype(BOLD, 14)
    head = ImageFont.truetype(BOLD, 18)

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

    panel = Image.new("RGB", (PANEL, PANEL_MOST), PAPER)
    ink = ImageDraw.Draw(panel)
    ty = 0

    def say(words, f=small, gap_after=3):
        nonlocal ty
        for part in wrap(words, f, PANEL):
            if ty + 17 > PANEL_MOST:
                raise SystemExit(f"{who}: the panel's words do not fit")
            ink.text((0, ty), part, fill=INK, font=f)
            ty += 17
        ty += gap_after

    def figures(look):
        return "; ".join(
            f"tell {n}: " + ("none in the window" if not chev[look][n] else f"{chev[look][n]['pieces']} pieces, {chev[look][n]['px']} px ({chev[look][n]['px'] / lane_px * 100:.1f} in 100 of the lane's)")
            for n in shares)

    say(WORDS["order"][0], bold, 0)
    say(WORDS["order"][1], small, 6)
    say(WORDS["plan"][0], bold, 0)
    say(WORDS["plan"][1] + WORDS[lane] + WORDS["settings"], small, 6)
    say(WORDS["child"][0], bold, 0)
    say(WORDS["child"][1], small, 6)
    say(WORDS["page"][0], bold, 0)
    say(WORDS["page"][1] + WORDS[f"page-{lane}"], small, 6)
    say("READ FROM THESE STILLS (dev/chevron2-sheet.py; a tool's figures, STATED)", bold, 0)
    say(f"The stills set side by side differ, each from each ({len(lines)} pairs: differ.py, MEASURED). "
        f"THE LANE on the picture is {broad:.2f} L broad ({broad * ppl:.0f} px at {ppl:.1f} px to one L), {lane_px} px of it in the window. "
        "THE CHEVRONS of a look are where its still differs strongly from the bare lane (pixel for pixel the middle one of the open look's stills and today's first); a piece is paint that hangs together (a chevron in its surround). "
        + " ".join(f"{NAME[lane][look]}: {figures(look)}; the broadest piece at the tell {half}: {chev[look][half]['widest']:.2f} L, {chev[look][half]['widest'] * ppl:.0f} px, {chev[look][half]['widest'] / broad * 100:.0f} in 100 of the lane's breadth." for look in looks if look != "swept" and chev[look][half])
        + " THE LEAD POINT, in L along the lane from its first end: " + " ".join(f"{look}: " + ", ".join(f"tell {n}: {chev[look][n]['point']:.2f}" for n in shares if chev[look][n]) + "." for look in looks if look != "swept")
        + " " + " ".join(f"A TICK'S WAY, {look}: the lead point goes {step[look]:.1f} px a tick." for look in step)
        + (f" The tell is {run} ticks." if run else "")
        + " OF THE CHEVRONS' PIXELS A BODY COVERS: " + " ".join(f"{look}: " + ", ".join(f"tell {n}: {a} of {b}" for n, (a, b) in hidden[look].items()) + "." for look in hidden)
        + (" THE SWEPT WASH, against the filled look without it: " + "; ".join(f"tell {n}: {swept[n][0]} px, {swept[n][1]:.0f} levels of 255 on the mean, its front {swept[n][2]:.2f} L along" for n in shares) + "."
           + "".join(f" At {k} of way B's strength (the number set by hand), tell {half}: {off(p, pic['filled'][half])[1]:.0f} levels." for k, p in others) if swept else "")
        + f" TODAY'S BAND against the bare floor at the tell {half}: {band[half][0]} px, {band[half][1]:.0f} levels on the mean; the filled look's whole paint there: {wash[0]} px, {wash[1]:.0f} levels.", small, 6)
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD FAULT (the painter's own list, kinds of kit/FAULTS.md)", bold, 0)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, 3)

    grid_w = max(sum(im.width for im, _ in cells) + GUTTER * (len(cells) - 1) for cells in rows)
    top = 66
    y = top
    lay = []
    for cells in rows:
        x = GUTTER
        tall = max(im.height for im, _ in cells)
        for im, words in cells:
            lay.append((im, words, x, y))
            x += im.width + GUTTER
        y += tall + LABEL + GUTTER
    width_px = GUTTER * 3 + grid_w + PANEL
    height = max(y, top + ty + GUTTER)
    sheet = Image.new("RGB", (width_px, height), PAPER)
    pen = ImageDraw.Draw(sheet)
    for q, part in enumerate(wrap(arg(argv, "--title", f"The lane's chevrons, the second sheet, {lane}, {land}, {window}"), head, width_px - GUTTER * 2)[:2]):
        pen.text((GUTTER, 10 + q * 24), part, fill=INK, font=head)
    sheet.paste(panel.crop((0, 0, PANEL, ty)), (GUTTER * 2 + grid_w, top))
    for k, (im, words, x, yq) in enumerate(lay):
        for q, part in enumerate(wrap(f"{k + 1}. {words}", small, im.width)[:3]):
            pen.text((x, yq + q * 16), part, fill=INK, font=small)
        sheet.paste(im, (x, yq + LABEL))
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    print(f"{who}: wrote {out}, {width_px} x {height}, {size} B")
    if size >= MOST_BYTES:
        os.remove(out)
        raise SystemExit(f"{who}: the sheet is {size} B, {MOST_BYTES} B or more: not kept")


if __name__ == "__main__":
    main(sys.argv[1:])
