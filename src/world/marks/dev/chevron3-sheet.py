"""The lane's travelling chevrons (way A), THE THIRD SHEET: the crossing's filled train in three ways, in the
sharp shape; and the Cut-in's filled two, near one another, at the tell 0, 50 and 100 (Q6's proof; the lead's
ruling of Dec 5, 2026, 3:13 PM MT on the second sheet: "THE THIRD SHEET lays on the crossing, in the sharp
shape, the whole window and the 100 percent row, wide and upright: (a) the whole train as built, (b) the train
in groups of three with a gap as long as a group, (c) the lead three alone, which grow one, two, three at the
entry and travel to the far rim; under each the count of pieces in the window and the lanes share of pixels
... The reduced-motion step (settings l.103) as a line of words on that sheet (what you will build), no
build"; and his point (2): "say on the sheet from which lane length the full step holds, and show the Cut-in
at tell 0, 50 and 100 so that the travel is seen").

    python3 src/world/marks/dev/chevron3-sheet.py --dir <stills> --land <LA1> --window <wide|phoneUpright>
        --part <crossing|cutin> --approved <m1.png,m2.png,m3.png> --title <words> --faults <file> --out <out.png>
        [--shares 10,15,20,50,100] [--say <words of the painter's law, set under the measure>]
        [--rows <whole|cuts>]   a crossing's sheet in two, each a clear margin under 3 MB: the whole window at
                                each share; the cuts at 100% and 300% and the approved

`<stills>` holds chevron-still.mjs's files of `--ways` and FACTS.json. `<file>` is the painter's own list of
faults, a line each.

THE CROSSING: the whole window made smaller at each share of the tell, the three ways beside one another; a
cut at 100% of each way at the half-run tell, and of each with the bodies beside today's band; the lead
chevrons at 300% (nearest neighbour); cuts of the approved FX6-4. UNDER each picture of a way: how many pieces
of the chevrons' paint are in the window and the share of the lane's pixels they are.
THE CUT-IN: the lane at 100% and at 300% at the tell 0, 50 and 100, the same cut each time, so that the travel
is seen; with the bodies; cuts of the approved FX6-2.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED):
  - the stills the sheet sets side by side differ, each from each (differ.py, `refuse_equal`): this one is
    MEASURED, and the tool writes no sheet where two are one;
  - THE LANE: where the half-run still differs from the floor: its pixels in the window, how broad it is;
  - THE CHEVRONS of a way at a share: where its still differs STRONGLY from the bare lane, which is read pixel
    for pixel as the middle one of a set of stills on which a pixel seldom wears a chevron (a crossing: the
    lead three's stills at every share; a Cut-in: the thin open two's stills and today's first; the tool
    writes no sheet where a pixel wears a chevron on half of them or more): their pixels and the share of
    the lane's they are, and how many pieces they are (paint that hangs together: a chevron in its surround;
    two whose surrounds touch are one piece; a piece the window's edge cuts counts);
  - the lead point, in L along the lane, and a tick's way of it;
  - THE BODIES: how many of the chevrons' pixels a body covers.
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
MOST_BYTES = 2_900_000
GUTTER = 12
# The most lines of a title and of the words under a picture: the tool writes no sheet that would cut words off.
TITLE_MOST = 4
LINES_MOST = 9
PANEL = 640
PANEL_MOST = 5200
# A crossing's cut at 100%, in L along the lane and across it; the margin about a short lane, in L.
CUT_L = (10.5, 2.6)
MARGIN_L = 0.25
# The whole window of a crossing, made smaller (so small that the sheet stays a clear margin under MOST_BYTES).
WHOLE_WIDE = 0.27
WHOLE_TALL = 0.2
# The spot at 300%, in L, and how many times its size.
SPOT_L = 2.3
BIG = 3
APPROVED = {"cutin": (0.06, 0.22, 0.80, 0.50), "crossing": (0.0, 0.18, 1.0, 0.60)}
APPROVED_W = 400
INK = (232, 232, 228)
PAPER = (26, 26, 28)
BOX = (255, 255, 255)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
LANE = {"crossing": "stampede", "cutin": "charge"}
WAYS = ["whole", "threes", "lead"]
NAME = {"whole": "(a) THE WHOLE TRAIN", "threes": "(b) IN THREES, a gap as long as a three", "lead": "(c) THE LEAD THREE ALONE"}
WORDS = {
    "order": ("THE RULING (the lead, Dec 5, 2026, 3:13 PM MT, on the second sheet)",
              "\"(4) YES: sharp and notched as the approved FX6-2 and FX6-4 show (a pointed tip, a notched tail, the arms ends cut, the lighter edge inside the fill) ... The dark surround STAYS ... (2) D2: ... on a lane too short for the step the two stand as near as their surrounds let; say on the sheet from which lane length the full step holds, and show the Cut-in at tell 0, 50 and 100 so that the travel is seen. (3) THE SWEPT WASH: NO, dropped ... AND U2 ...: 17 pale arrows across the whole window is the brightest thing on the field and the approved shows one, two, three and no more. THE THIRD SHEET lays on the crossing, in the sharp shape, the whole window and the 100 percent row, wide and upright: (a) the whole train as built, (b) the train in groups of three with a gap as long as a group, (c) the lead three alone, which grow one, two, three at the entry and travel to the far rim; under each the count of pieces in the window and the lanes share of pixels. My lean is (b) or (c); no pick until seen.\""),
    "plan": ("THE PLAN'S WORDS (not edited)",
             "game-plan/ENEMIES-behaviours.md l.48: \"... Charge or Stampede lane | A: travelling chevrons, FX6-2/4 | Chevrons point along the attack path and reach the far rim at release.\" "),
    "cutin": "l.131 (the Cut-in): \"Charge lane FX6-2, 0.72 s; two chevrons slide down the line and stop at the far rim\". l.132: \"1.50 L long by 0.52 L wide, Hit\". ",
    "crossing": "l.115 (the Crow Sweep): \"Stampede lane for ev_stampede_warn_s ...; moving chevrons cover the crossing\". l.117: \"1.40 L wide, straight from entry edge to the opposite camera boundary sampled at lock.\" ",
    "settings": "game-plan/GAME-PLAN-settings.md l.137: \"Every pale line is Bright interior motion at full strength, with the dark surround ... All of it lies inside the two edge lines.\" l.103 (reduced motion): \"Keeps the same directional progress and endpoint. Holds edge contrast steady with zero strobing; a steady positional step at 0%, 50% and 90% of the authored tell can replace smooth travel, with the endpoint reached at the same release event.\"",
    "built": ("WHAT IS BUILT (src/world/marks/chevrons.ts; numbers.ts, CHEVRON; each written red first: tests/world/marks/chevron-sharp.test.ts, chevron-near.test.ts, chevron-ways.test.ts)",
              "THE SHARP SHAPE (PICK 64): a filled chevron is two straight arms that meet in a point at the front and leave a notch behind; each arm's end is cut along the lane; the body is the bright at CHEVRON.fillOf of its strength, held in an edge of the rim's pale line at full strength, the whole in the dark surround at the weight it has today, mitred at the point. It is CHEVRON.fillBroadOf of the lane's painted breadth from arm's end to arm's end. THE SWEPT WASH IS OUT (PICK 63 with it). "
              "THE LEVER, CHEVRON.filled, stands at OPEN in the code: every look here is asked by name, for this sheet alone. "),
    "built-crossing": "THE TRAIN'S THREE WAYS (PICK 66 for what the gap measures): in all three the lead chevron's point runs evenly with the tell to the far rim, and a chevron stands only where it is whole inside the lines at the attacker's end, so each way GROWS there one by one. (a) one at every step (CHEVRON.stepOf of the painted breadth) behind the lead. (b) CHEVRON.groupOf a step apart, then bare lane as long as the group (from its lead point to its hindmost arm ends), and so on. (c) the lead CHEVRON.groupOf and no more. At release (the strike) every way is the whole fill, as way B's.",
    "built-cutin": "A SHORT LANE'S TWO (PICK 65, the second sheet's fault D2): a lane's filled two stand the train's step apart only where the lead then still travels CHEVRON.runOf steps in the tell; on a shorter lane they stand as near as their surrounds let (the second's surround's front on the back of the first's).",
    "page": ("WHAT THE PAGE LAYS BY HAND, AND THE STAND-INS",
             "No builder says which lane is way A: the page's painter hands each lane in its tell with the painter's own word of a look (dev/chevron-hand.ts). The lanes are laid as the rules lay them (dev/lane-lay.ts), every size and time by the data's names; the page runs no rules: EVERY BODY STANDS STILL. NOTHING IS WIRED. "),
    "page-cutin": "CHARGE: an elite Pack Flanker's Cut-in: its maker, an elite Gargoyle Hound, at its first end; one Hound of the pack laid on its middle line BY THE PAGE; the rider beside its far end.",
    "page-crossing": "STAMPEDE: the Crow Sweep's crossing, laid by the page from beyond one edge of the window to beyond the other: THE ENTRY LIES OUTSIDE THE WINDOW HERE, the chevrons come into the window already grown; the pictures at the first shares show them coming in. THE CROWS HAVE NO PICTURE: the bodies in the crossing are STAND-INS (Hounds and Boars of land 1's pack, laid by the page). The screen's edge marker is not the marks' and is not on this page.",
    "reduced": ("THE REDUCED-MOTION STEP (settings l.103): WHAT I WILL BUILD, NOT BUILT, nothing of it is on this sheet",
                "With reduced motion the chevrons do not slide. The footprint, the edges and the count stay; the lead point STANDS at the place it has at 0 in 100 of the tell, then at 50, then at 90 (three steady places, each held until the next; the plan's three numbers, read from the settings by name), and at release the strike is the whole fill at the same event as with motion. No strength changes at a step: nothing strobes, the edges' contrast is steady. One law for the lane's two and for the train in whichever way is ruled: every chevron of it stands and steps with the lead. Red first; the word of reduced motion is the scene's to hand (one line for kit/REQUESTS.md)."),
}


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def apart(a, b, by):
    return np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=-1) >= by


def main(argv):
    folder, land, window, part, out = arg(argv, "--dir"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--part"), arg(argv, "--out")
    if not (folder and land and window and part in LANE and out):
        raise SystemExit(__doc__)
    lane = LANE[part]
    crossing = part == "crossing"
    who = f"chevron sheet 3: {land} {window} {part}"
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window and s["lane"] == lane}
    looks = WAYS if crossing else ["filled"]
    first = looks[0]
    every = sorted(int(n.split("-")[1]) for n in facts if n.startswith(f"{first}-"))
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
    todays = sorted(int(n.split("-")[1]) for n in facts if n.startswith("today-"))
    today = {n: load(f"today-{n:02d}") for n in todays}
    h, w = floor.shape[:2]
    WHOLE = WHOLE_WIDE if w >= h else WHOLE_TALL
    half = min(every, key=lambda n: abs(n - 50))
    with_bodies = sorted(int(n.split("-")[2]) for n in facts if n.startswith(f"bodies-{first}-"))
    bod = {look: {n: load(f"bodies-{look}-{n:02d}") for n in with_bodies} for look in looks}
    bod_today = load(f"bodies-today-{half:02d}")
    f0 = facts[f"{first}-{half:02d}"]
    ppl = f0["pxPerL"]
    fx, fy = f0["from"]["x"], f0["from"]["y"]
    ux, uy = f0["middle"]["x"] - fx, f0["middle"]["y"] - fy
    norm = math.hypot(ux, uy)
    ux, uy = ux / norm, uy / norm
    yy, xx = np.mgrid[0:h, 0:w]
    along = ((xx - fx) * ux + (yy - fy) * uy) / ppl
    across = (-(xx - fx) * uy + (yy - fy) * ux) / ppl

    lane_mask = apart(pic[first][half], floor, NEAR)
    if not lane_mask.any():
        raise SystemExit(f"{who}: REFUSED: the half-run still shows no lane")
    lane_px = int(lane_mask.sum())
    broad = float(across[lane_mask].max() - across[lane_mask].min())
    seen_from, seen_to = float(along[lane_mask].min()), float(along[lane_mask].max())
    note(f"the lane on the picture: {lane_px} px, {broad:.2f} L broad across, from {seen_from:.2f} to {seen_to:.2f} L along from its first end")

    # The lane with no chevron on it, pixel for pixel the middle one of stills on which a pixel seldom wears one.
    if crossing:
        stack = np.stack([pic["lead"][n] for n in every])
    else:
        stack = np.stack([np.array(Image.open(facts[f"open-{n:02d}"]["file"]).convert("RGB")) for n in every] + [today[todays[0]]])
    bare = np.median(stack, axis=0).astype(np.uint8)
    on = sum(apart(p, bare, STRONG).astype(np.int8) for p in stack)
    if int(on.max()) * 2 >= len(stack):
        raise SystemExit(f"{who}: REFUSED: a pixel wears a chevron on {int(on.max())} of the {len(stack)} stills the bare lane is read from")
    note(f"the bare lane is read from {len(stack)} stills; a pixel wears a chevron on {int(on.max())} of them at the most")
    del stack

    def read(p):
        m = apart(p, bare, STRONG)
        px = int(m.sum())
        if px == 0:
            return None
        marks, many = ndimage.label(m, structure=np.ones((3, 3)))
        sizes = ndimage.sum(m, marks, range(1, many + 1))
        pieces = [k + 1 for k, s in enumerate(sizes) if s >= PIECE_PX]
        if not pieces:
            return None
        lead = max(pieces, key=lambda k: along[marks == k].max())
        ly, lx = np.nonzero(marks == lead)
        al = along[m]
        return {"mask": m, "px": px, "pieces": len(pieces), "point": float(al.max()), "tail": float(al.min()), "lx": float(lx.mean()), "ly": float(ly.mean()),
                "widest": max(float(across[marks == k].max() - across[marks == k].min()) for k in pieces)}

    chev = {look: {n: read(pic[look][n]) for n in every} for look in looks}

    def count(look, n):
        c = chev[look][n]
        return "no chevron in the window" if not c else f"{c['pieces']} piece{'s' if c['pieces'] != 1 else ''} in the window, {c['px'] / lane_px * 100:.1f} in 100 of the lane's pixels"

    for look in looks:
        note(f"{look}: " + "; ".join(f"tell {n}: " + (count(look, n) + (f", {chev[look][n]['px']} px, the lead point {chev[look][n]['point']:.2f} L along, the broadest piece {chev[look][n]['widest']:.2f} L" if chev[look][n] else "")) for n in every))
    seen = {look: [n for n in every if chev[look][n]] for look in looks}
    if any(len(seen[look]) < 2 for look in looks):
        raise SystemExit(f"{who}: REFUSED: a way shows a chevron on fewer than two stills of the tell")

    run = f0.get("tellTicks")
    step = {}
    for look in looks:
        inside = [n for n in seen[look] if chev[look][n]["point"] < seen_to - 0.5] if crossing else seen[look]
        if run and len(inside) >= 2:
            a0, a1 = inside[0], inside[-1]
            ran = math.floor(run * a1 / 100 + 0.5) - math.floor(run * a0 / 100 + 0.5)
            step[look] = ((chev[look][a1]["point"] - chev[look][a0]["point"]) * ppl / ran, a0, a1, chev[look][a1]["point"] - chev[look][a0]["point"])
            note(f"{look}: the tell is {run} ticks of the rules: the lead point goes {step[look][3]:.2f} L ({step[look][3] * ppl:.0f} px) from tell {a0} to tell {a1}, {step[look][0]:.1f} px a tick")

    hidden = {look: {n: (int((apart(bod[look][n], pic[look][n], NEAR) & chev[look][n]["mask"]).sum()), chev[look][n]["px"]) for n in with_bodies if chev[look][n]} for look in looks}
    for look in hidden:
        note(f"{look}: of the chevrons' pixels a body covers: " + ", ".join(f"tell {n}: {a} of {b}" for n, (a, b) in hidden[look].items()))

    def off(a, b):
        d = np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=-1)
        m = d >= NEAR
        return (int(m.sum()), float(d[m].mean()) if m.any() else 0.0)

    band = off(today[half], floor)
    paint = {look: off(pic[look][half], floor) for look in looks}
    note(f"against the floor at the tell {half}: today's band {band[0]} px, {band[1]:.0f} levels on the mean; " + "; ".join(f"{look} (wash, edges, chevrons) {paint[look][0]} px, {paint[look][1]:.0f} levels" for look in looks))

    sp = int(round(SPOT_L * ppl))

    def clamp(cx, cy, cw, ch):
        x0 = int(min(max(0, cx - cw / 2), w - cw))
        y0 = int(min(max(0, cy - ch / 2), h - ch))
        return (x0, y0, x0 + cw, y0 + ch)

    def cut(p, box):
        x0, y0, x1, y1 = box
        return Image.fromarray(p[y0:y1, x0:x1])

    def big(p, box):
        im = cut(p, box)
        return im.resize((im.width * BIG, im.height * BIG), Image.NEAREST)

    def whole(p, boxes):
        im = Image.fromarray(p).resize((int(w * WHOLE), int(h * WHOLE)), Image.LANCZOS)
        pen = ImageDraw.Draw(im)
        for x0, y0, x1, y1 in boxes:
            pen.rectangle([x0 * WHOLE, y0 * WHOLE, x1 * WHOLE, y1 * WHOLE], outline=BOX, width=1)
        return im

    rows = []
    pct = f"{WHOLE * 100:.0f}%"
    if crossing:
        shown = [n for n in shares if any(chev[look][n] for look in looks)]
        # At the entry the ways are ONE picture until the whole train's fourth chevron stands: the ways whose
        # stills at a share are one, pixel for pixel, are shown ONCE there and said so (read here, from the stills).
        groups = {}
        for n in shown:
            groups[n] = []
            for look in looks:
                for grp in groups[n]:
                    if np.array_equal(pic[grp[0]][n], pic[look][n]):
                        grp.append(look)
                        break
                else:
                    groups[n].append([look])
            note(f"tell {n}: " + "; ".join((" and ".join(NAME[k][:3] for k in grp) + (" are one picture, pixel for pixel" if len(grp) > 1 else " stands alone")) for grp in groups[n]))
        entry = [n for n in shown if len(groups[n]) == 1]
        after = [n for n in shown if len(groups[n]) > 1]
        named = [(f"{grp[0]}, tell {n}", pic[grp[0]][n]) for n in shown for grp in groups[n]]
        named += [(f"bodies, {look}, tell {half}", bod[look][half]) for look in looks] + [(f"bodies, today, tell {half}", bod_today), (f"today, tell {half}", today[half])]
        cl, ca = int(CUT_L[0] * ppl), int(CUT_L[1] * ppl)
        cw, ch = (cl, ca) if abs(ux) >= abs(uy) else (ca, cl)
        cw, ch = min(cw, w), min(ch, h)
        c = chev["whole"][half]
        # The cut: the lead chevron near its front edge, the lane behind it.
        back = CUT_L[0] * ppl * 0.4
        box = clamp(c["lx"] - ux * back, c["ly"] - uy * back, cw, ch)
        x0, y0, _, _ = clamp(c["lx"] - ux * sp * 0.25, c["ly"] - uy * sp * 0.25, sp, sp)
        spot = (x0, y0, x0 + sp, y0 + sp)
        size = (int(w * WHOLE), int(h * WHOLE))

        def cell(look, n):
            """A way at a share; where its still is one with an earlier way's, a bare cell that says so."""
            grp = next(g_ for g_ in groups[n] if look in g_)
            if grp[0] != look:
                return (Image.new("RGB", size, PAPER), f"tell {n}: {NAME[look][:3]} IS HERE ONE PICTURE WITH {NAME[grp[0]][:3]}, pixel for pixel: not shown twice")
            both = " AND ".join(NAME[k][:3] for k in grp) + " (one picture)" if len(grp) > 1 else NAME[look] if w >= h else NAME[look][:3]
            return (whole(pic[look][n], [box] if n == half else []), f"{pct}, tell {n} in 100 run: {both}: {count(look, n)}" + (". The box: the cut below" if n == half and w >= h else ""))

        only = arg(argv, "--rows")
        if entry:
            rows.append([(whole(pic[first][n], []), f"{pct}, tell {n}: AT THE ENTRY (a), (b) AND (c) ARE ONE PICTURE, pixel for pixel: {count(first, n)}") for n in entry])
        if w >= h:
            for n in after:
                rows.append([cell(look, n) for look in looks])
        else:
            for look in looks:
                rows.append([cell(look, n) for n in after])
        tall = h > w
        cells = [(cut(pic[look][half], box), f"100%, tell {half}: {NAME[look]}: in this cut {count_in(chev[look][half], box, lane_mask)}") for look in looks]
        withb = [(cut(bod[look][half], box), f"100% WITH THE BODIES (STAND-INS for the crows), tell {half}: {NAME[look]}: a body covers {hidden[look][half][0]} of the chevrons' {hidden[look][half][1]} px") for look in looks]
        withb.append((cut(bod_today, box), f"100% WITH THE BODIES, tell {half}: TODAY (way B's band)"))
        if tall:
            rows.append(cells + withb)
        else:
            for a, b in zip(cells, withb):
                rows.append([a, b])
            rows.append([withb[-1], (cut(today[half], box), f"100%, tell {half}: TODAY (way B's band), no body")])
        rows.append([(big(pic["whole"][half], spot), f"{BIG * 100}%, tell {half}: THE SHARP SHAPE, the lead chevrons of (a) (the same chevron in every way)"),
                     (big(bod["whole"][half], spot), f"{BIG * 100}%, tell {half}: the same spot with the bodies")])
        many = (1 if entry else 0) + (len(after) if w >= h else len(looks))
        rows = rows[:many] if only == "whole" else rows[many:] if only == "cuts" else rows
    else:
        named = [(f"filled, tell {n}", pic["filled"][n]) for n in shares] + [(f"today, tell {n}", today[n]) for n in todays if n in shares]
        named += [(f"bodies, filled, tell {n}", bod["filled"][n]) for n in with_bodies] + [(f"bodies, today, tell {half}", bod_today)]
        m = int(MARGIN_L * ppl)
        ys, xs = np.nonzero(lane_mask)
        tight = (max(0, xs.min() - m), max(0, ys.min() - m), min(w, xs.max() + m + 1), min(h, ys.max() + m + 1))
        ys, xs = np.nonzero(lane_mask | apart(bod["filled"][half], floor, NEAR) | apart(bod["filled"][with_bodies[0]], floor, NEAR))
        loose = (max(0, xs.min() - m), max(0, ys.min() - m), min(w, xs.max() + m + 1), min(h, ys.max() + m + 1))

        def where(n):
            c = chev["filled"][n]
            return f"the lead point {c['point']:.2f} L along the lane ({(c['point'] - chev['filled'][shares[0]]['point']) * ppl:+.0f} px from the tell {shares[0]}); the two are {c['px'] / lane_px * 100:.1f} in 100 of the lane's pixels" if c else "no chevron"

        rows.append([(big(pic["filled"][n], tight), f"{BIG * 100}%, tell {n} in 100 run: THE FILLED TWO, NEAR: {where(n)}") for n in shares])
        rows.append([(cut(pic["filled"][n], tight), f"100%, tell {n}: THE FILLED TWO: {where(n)}") for n in shares] + [(cut(today[n], tight), f"100%, tell {n}: TODAY (way B's band)") for n in todays if n in shares and n == half])
        rows.append([(cut(bod["filled"][n], loose), f"100% WITH THE BODIES, tell {n}" + (": the maker stands on them" if n == with_bodies[0] else "") + f": a body covers {hidden['filled'][n][0]} of the chevrons' {hidden['filled'][n][1]} px") for n in with_bodies if n in hidden["filled"]]
                    + [(cut(bod_today, loose), f"100% WITH THE BODIES, tell {half}: TODAY")])
    lines = refuse_equal(named, who)
    for line in lines:
        print(line)
    approved = [p for p in (arg(argv, "--approved") or "").split(",") if p]
    if approved and not (crossing and arg(argv, "--rows") == "whole"):
        ax, ay, aw, ah = APPROVED[part]
        cells = []
        for k, path in enumerate(approved):
            im = Image.open(path).convert("RGB")
            im = im.crop((int(ax * im.width), int(ay * im.height), int((ax + aw) * im.width), int((ay + ah) * im.height)))
            cells.append((im.resize((APPROVED_W, int(im.height * APPROVED_W / im.width)), Image.LANCZOS), f"APPROVED {'FX6-4' if crossing else 'FX6-2'}, way A, moment {k + 1} of {len(approved)} (a cut, made smaller)"))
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
        for part_ in wrap(words, f, PANEL):
            if ty + 17 > PANEL_MOST:
                raise SystemExit(f"{who}: the panel's words do not fit")
            ink.text((0, ty), part_, fill=INK, font=f)
            ty += 17
        ty += gap_after

    say(WORDS["order"][0], bold, 0)
    say(WORDS["order"][1], small, 6)
    say(WORDS["plan"][0], bold, 0)
    say(WORDS["plan"][1] + WORDS[part] + WORDS["settings"], small, 6)
    say(WORDS["built"][0], bold, 0)
    say(WORDS["built"][1] + WORDS[f"built-{part}"], small, 6)
    extra = arg(argv, "--say")
    if extra:
        say("THE PAINTER'S LAW IN FIGURES (STATED: reckoned from the painter's numbers, not read from a picture)", bold, 0)
        say(extra, small, 6)
    say(WORDS["page"][0], bold, 0)
    say(WORDS["page"][1] + WORDS[f"page-{part}"], small, 6)
    say("READ FROM THESE STILLS (dev/chevron3-sheet.py; a tool's figures, STATED)", bold, 0)
    words = (f"The stills set side by side differ, each from each ({len(lines)} pairs: differ.py, MEASURED). "
             f"THE LANE on the picture is {broad:.2f} L broad ({broad * ppl:.0f} px at {ppl:.1f} px to one L), {lane_px} px of it in the window. "
             "THE CHEVRONS of a way are where its still differs strongly from the bare lane; a piece is paint that hangs together (a chevron in its surround; one the window's edge cuts counts). ")
    if crossing:
        words += " ".join(f"{NAME[look]}: " + "; ".join(f"tell {n}: {count(look, n)}" for n in every) + "." for look in looks)
        words += " A TICK'S WAY of the lead point: " + " ".join(f"{look}: {step[look][0]:.1f} px a tick." for look in step) + (f" The tell is {run} ticks." if run else "")
        words += " OF THE CHEVRONS' PIXELS A BODY COVERS at the tell " + f"{half}: " + ", ".join(f"{look}: {hidden[look][half][0]} of {hidden[look][half][1]}" for look in looks) + "."
        words += f" AGAINST THE BARE FLOOR at the tell {half}: today's band {band[0]} px, {band[1]:.0f} levels of 255 on the mean; " + "; ".join(f"{NAME[look][:3]} {paint[look][0]} px, {paint[look][1]:.0f} levels" for look in looks) + "."
    else:
        c = chev["filled"]
        words += "THE FILLED TWO: " + "; ".join(f"tell {n}: " + (f"the lead point {c[n]['point']:.2f} L along the lane from its first end, the hindmost paint {c[n]['tail']:.2f} L, {c[n]['px'] / lane_px * 100:.1f} in 100 of the lane's pixels (the two's surrounds touch: they hang together as one piece)" if c[n] else "none") for n in every) + "."
        if "filled" in step:
            s = step["filled"]
            words += f" THE TRAVEL: the lead point goes {s[3]:.2f} L ({s[3] * ppl:.0f} px) from the tell {s[1]} to the tell {s[2]}, {s[0]:.1f} px a tick; the tell is {run} ticks."
        words += " OF THE CHEVRONS' PIXELS A BODY COVERS: " + ", ".join(f"tell {n}: {a} of {b}" for n, (a, b) in hidden["filled"].items()) + "."
        words += f" AGAINST THE BARE FLOOR at the tell {half}: today's band {band[0]} px, {band[1]:.0f} levels of 255 on the mean; the filled look's whole paint {paint['filled'][0]} px, {paint['filled'][1]:.0f} levels."
    say(words, small, 6)
    say(WORDS["reduced"][0], bold, 0)
    say(WORDS["reduced"][1], small, 6)
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD FAULT (the painter's own list, kinds of kit/FAULTS.md)", bold, 0)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, 3)

    grid_w = max(sum(im.width for im, _ in cells) + GUTTER * (len(cells) - 1) for cells in rows)
    width_px = GUTTER * 3 + grid_w + PANEL
    title = wrap(arg(argv, "--title", f"The lane's chevrons, the third sheet, {part}, {land}, {window}"), head, width_px - GUTTER * 2)
    if len(title) > TITLE_MOST:
        raise SystemExit(f"{who}: the title is {len(title)} lines, more than {TITLE_MOST}")
    top = 18 + len(title) * 24
    y = top
    lay = []
    k = 0
    for cells in rows:
        x = GUTTER
        tall_ = max(im.height for im, _ in cells)
        said_ = []
        for im, said in cells:
            k += 1
            words_ = wrap(f"{k}. {said}", small, im.width)
            if len(words_) > LINES_MOST:
                raise SystemExit(f"{who}: the words under picture {k} are {len(words_)} lines, more than {LINES_MOST}")
            said_.append(words_)
            lay.append((im, words_, x, y))
            x += im.width + GUTTER
        y += tall_ + 6 + max(len(q) for q in said_) * 16 + GUTTER
    height = max(y, top + ty + GUTTER)
    sheet = Image.new("RGB", (width_px, height), PAPER)
    pen = ImageDraw.Draw(sheet)
    for q, part_ in enumerate(title):
        pen.text((GUTTER, 10 + q * 24), part_, fill=INK, font=head)
    sheet.paste(panel.crop((0, 0, PANEL, ty)), (GUTTER * 2 + grid_w, top))
    # The words stand UNDER each picture.
    for im, words_, x, yq in lay:
        sheet.paste(im, (x, yq))
        for q, part_ in enumerate(words_):
            pen.text((x, yq + im.height + 3 + q * 16), part_, fill=INK, font=small)
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    print(f"{who}: wrote {out}, {width_px} x {height}, {size} B")
    if size >= MOST_BYTES:
        os.remove(out)
        raise SystemExit(f"{who}: the sheet is {size} B, {MOST_BYTES} B or more: not kept")


def count_in(c, box, lane_mask):
    """The chevrons' pieces inside a cut, and the share of the lane's pixels in the cut they are."""
    if not c:
        return "no chevron"
    x0, y0, x1, y1 = box
    m = c["mask"][y0:y1, x0:x1]
    _, many = ndimage.label(m, structure=np.ones((3, 3)))
    sizes = ndimage.sum(m, _, range(1, many + 1))
    pieces = int(sum(1 for s in sizes if s >= PIECE_PX))
    lane = int(lane_mask[y0:y1, x0:x1].sum())
    return f"{pieces} piece{'s' if pieces != 1 else ''}, {m.sum() / max(1, lane) * 100:.1f} in 100 of the lane's pixels in the cut"


if __name__ == "__main__":
    main(sys.argv[1:])
