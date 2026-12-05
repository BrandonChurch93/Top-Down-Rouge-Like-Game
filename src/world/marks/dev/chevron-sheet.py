"""The lane's travelling chevrons (way A), THE SHEET: a Charge lane or a Stampede lane of land 1 in its tell with
the chevrons' word handed by hand, beside the same lane as the game draws it today (way B's band), the plan's
words and the approved pictures (Q6's proof; the mapper's row O1630; the lead's order of Dec 5, 2026, 11:58 AM
MT: "the lanes travelling chevrons as a SHEET FIRST (way A ...; no arrowhead, the plan has no line for one),
wide and upright phone, on a Charge lane and a Stampede lane, at the game size and 300 percent, with your own
list of faults").

    python3 src/world/marks/dev/chevron-sheet.py --dir <stills> --land <LA1> --window <wide|phoneUpright>
        --lane <charge|stampede> --approved <m1.png,m2.png,m3.png> --title <words> --faults <file> --out <out.png>

`<stills>` holds chevron-still.mjs's files and FACTS.json (the ticks of the lane's tell are read there). `<file>` is the painter's own list of faults, a line each.

The sheet: (a lane that crosses the window: the whole window at a third, way A and today); the lane at the
page's own size (100%) at each share of its tell where its chevrons are in the window; the same tick as the
game draws it today, the lane with the bodies, and the strike's first tick; the chevrons at 300% (nearest
neighbour: every pixel of the page three times its size); cuts of the approved pictures.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED):
  - the stills the sheet sets side by side differ, each from each (differ.py, `refuse_equal`): this one is
    MEASURED, and the tool writes no sheet where two are one;
  - whether the strike's first tick asked with the word and without is one picture;
  - THE LANE: where the half-run still differs from the floor: how broad across;
  - THE CHEVRONS of a share: where its still differs STRONGLY from the stills of the other shares (the lane's
    wash differs faintly from share to share, the chevrons' lines strongly): their pixels, where their point
    is along the lane from its first end, how long and how broad they are;
  - how far the point goes in a tick of the rules, against the chevrons' own length;
  - THE BODIES: at each body's place, whether the still with the bodies differs from the still without; and how
    many of the chevrons' pixels a body covers at each share.
A pixel "differs" where a channel is NEAR or more levels of 255 apart, "strongly" where STRONG or more: the
measure's own. No number of the game is typed: the pixels to one L and the places on the screen are
FACTS.json's. Reads PIL and numpy.
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal, unlike  # noqa: E402

NEAR = 4
STRONG = 40
MOST_BYTES = 3_000_000
GUTTER = 12
LABEL = 52
PANEL = 640
PANEL_MOST = 4200
# A crossing's cut at 100%, in L along the window's longer and shorter side; the margin about a short lane, in L.
CUT_L = (4.4, 3.0)
MARGIN_L = 0.25
# The whole window of a crossing: at a third in a wide window, at a quarter in an upright one.
WHOLE_WIDE = 1 / 3
WHOLE_TALL = 1 / 4
# The spot at 300%, in L, and how many times its size.
SPOT_L = 1.25
BIG = 3
# How far about a body's place the picture is read for it, in L.
BODY_L = 0.6
# The approved pictures: the cut of each, as shares of its width and height, and how broad it is shown.
APPROVED = {"charge": (0.06, 0.22, 0.80, 0.50), "stampede": (0.0, 0.18, 1.0, 0.60)}
APPROVED_W = 420
INK = (232, 232, 228)
PAPER = (26, 26, 28)
BOX = (255, 255, 255)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
WORDS = {
    "order": ("THE ORDER (the lead, Dec 5, 2026, 11:58 AM MT; the mapper's row O1630: \"a danger lane has no sign of its way\")",
              "\"go on now with the lanes travelling chevrons as a SHEET FIRST (way A, as ordered at 11:40 AM; no arrowhead, the plan has no line for one), wide and upright phone, on a Charge lane and a Stampede lane, at the game size and 300 percent, with your own list of faults.\" NOTHING IS WIRED: the game draws every lane with way B's band today."),
    "plan": ("THE PLAN'S WORDS (not edited)",
             "game-plan/ENEMIES-behaviours.md l.48: \"Quick Cut-in when an elite, a giant, a boss or a lord uses it ..., and Crow Sweep: Charge or Stampede lane | A: travelling chevrons, FX6-2/4 | Chevrons point along the attack path and reach the far rim at release. Ride sideways out of the whole lane before then. Crow Sweep also shows its entry edge.\" "),
    "charge": "l.131 (the Cut-in): \"Charge lane FX6-2, 0.72 s; two chevrons slide down the line and stop at the far rim\". l.132: \"1.50 L long by 0.52 L wide, Hit\". ",
    "stampede": "l.115 (the Crow Sweep): \"Stampede lane for ev_stampede_warn_s ...; moving chevrons cover the crossing, with an edge marker showing a silhouette and entry direction throughout.\" l.117: \"1.40 L wide, straight from entry edge to the opposite camera boundary sampled at lock.\" ",
    "settings": "game-plan/GAME-PLAN-settings.md l.137: \"Every pale line is Bright interior motion at full strength, with the dark surround ... All of it lies inside the two edge lines.\" l.103 (reduced motion): \"a steady positional step at 0%, 50% and 90% of the authored tell can replace smooth travel\": NOT BUILT (nor is it for way B).",
    "child": ("WHAT THE CHILD DOES (src/world/marks/chevrons.ts; numbers.ts, CHEVRON, PICK 59; tests/world/marks/chevrons.test.ts, 22 tests written before the painter: 22 red with no numbers, 15 red with the numbers alone, 22 green on the child)",
              "The kit's fixture as it stands (references/prompts/mark_paint.py l.253 to l.285), moved onto the painted footprint: TWO open chevrons, the pale line in its dark surround, the same size on every lane (never scaled), the second a fixed step behind the first. The lead chevron's point runs EVENLY with the tell, from where the two first stand whole inside the two edge lines at the attacker's end to where its surround touches the far rim's edge lines at release. In the tell the lane wears its wash and its two edge lines and NO band: the chevrons are its one front. The strike is the whole fill, as way B's. A lane too small to hold the two wears way B's band. No arrowhead."),
    "page": ("WHAT THE PAGE LAYS BY HAND, AND THE STAND-INS",
             "No builder says which lane is way A: the page's painter hands each lane in its tell with the painter's own word (numbers.ts, CHEVRON.word: MINE UNTIL RULED) in the place of its footprint's kind (dev/chevron-hand.ts). The lanes are laid as the rules lay them (dev/lane-lay.ts), every size and time by the data's names; the page runs no rules: EVERY BODY STANDS STILL. "),
    "page-charge": "CHARGE: an elite Pack Flanker's Cut-in: its maker, an elite Gargoyle Hound (land 1's own body), at its first end; one Hound of the pack laid on its middle line BY THE PAGE (no rule puts it there); the rider beside its far end.",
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
    who = f"chevron sheet: {land} {window} {lane}"
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window and s["lane"] == lane}
    shares = sorted(int(n[2:]) for n in facts if n.startswith("a-"))
    if len(shares) < 3:
        raise SystemExit(f"{who}: there are fewer than three stills of the tell")

    def load(name):
        if name not in facts:
            raise SystemExit(f"{who}: there is no still \"{name}\"")
        return np.array(Image.open(facts[name]["file"]).convert("RGB"))

    floor = load("floor")
    a = {n: load(f"a-{n:02d}") for n in shares}
    b = {n: load(f"b-{n:02d}") for n in shares}
    ba = {n: load(f"bodies-a-{n:02d}") for n in shares}
    live_a, live_b = load("live-a"), load("live-b")
    h, w = floor.shape[:2]
    WHOLE = WHOLE_WIDE if w >= h else WHOLE_TALL
    half = min(shares, key=lambda n: abs(n - 50))
    f0 = facts[f"a-{half:02d}"]
    ppl = f0["pxPerL"]
    fx, fy = f0["from"]["x"], f0["from"]["y"]
    ux, uy = f0["middle"]["x"] - fx, f0["middle"]["y"] - fy
    norm = math.hypot(ux, uy)
    ux, uy = ux / norm, uy / norm
    yy, xx = np.mgrid[0:h, 0:w]
    along = ((xx - fx) * ux + (yy - fy) * uy) / ppl
    across = (-(xx - fx) * uy + (yy - fy) * ux) / ppl

    def note(line):
        print(f"{who}: {line}")

    # The lane: where the half-run still differs from the floor.
    lane_mask = apart(a[half], floor, NEAR)
    if not lane_mask.any():
        raise SystemExit(f"{who}: REFUSED: the half-run still shows no lane")
    broad = float(across[lane_mask].max() - across[lane_mask].min())
    seen_from, seen_to = float(along[lane_mask].min()), float(along[lane_mask].max())
    note(f"the lane on the picture: {int(lane_mask.sum())} px, {broad:.2f} L broad across, from {seen_from:.2f} to {seen_to:.2f} L along from its first end")

    # The chevrons of a share: where its still differs strongly from all the other shares' but one at the most.
    chev = {}
    for n in shares:
        votes = sum(apart(a[n], a[m], STRONG).astype(np.int8) for m in shares if m != n)
        m = votes >= len(shares) - 2
        px = int(m.sum())
        if px == 0:
            chev[n] = None
            note(f"tell {n}: no chevron in the window")
            continue
        al, ac = along[m], across[m]
        ys, xs = np.nonzero(m)
        chev[n] = {"mask": m, "px": px, "point": float(al.max()), "tail": float(al.min()), "broad": float(ac.max() - ac.min()), "cx": float(xs.mean()), "cy": float(ys.mean())}
        note(f"tell {n}: the chevrons: {px} px, their point {al.max():.2f} L along from the lane's first end, {al.max() - al.min():.2f} L long together, {ac.max() - ac.min():.2f} L broad ({(ac.max() - ac.min()) / broad * 100:.0f} in 100 of the lane's breadth)")
    seen = [n for n in shares if chev[n]]
    unseen = [n for n in shares if not chev[n]]
    if len(seen) < 3:
        raise SystemExit(f"{who}: REFUSED: fewer than three stills of the tell show a chevron")

    # A tick's way: the tell's ticks are the stills' facts.
    step = None
    if f0.get("tellTicks"):
        run = f0["tellTicks"]
        first, last = seen[0], seen[-1]
        # The page lays a share to the nearest tick, a half upward (dev/lane-lay.ts, Math.round).
        ran = math.floor(run * last / 100 + 0.5) - math.floor(run * first / 100 + 0.5)
        step = {"run": run, "px": (chev[last]["point"] - chev[first]["point"]) * ppl / ran, "long": (chev[half]["point"] - chev[half]["tail"]) * ppl}
        note(f"the tell is {run} ticks of the rules: the point goes {step['px']:.1f} px a tick (from tell {first} to tell {last}); the two chevrons together are {step['long']:.0f} px long")

    alike = unlike(live_a, live_b) is None
    note(f"the strike's first tick asked with the word and without: {'one picture, pixel for pixel' if alike else 'NOT one picture'}")

    # The bodies, read from the drawn picture.
    bodies = []
    for k, place in enumerate(facts[f"bodies-a-{half:02d}"].get("bodiesAt", [])):
        px = int((apart(ba[half], a[half], NEAR) & (np.hypot(xx - place["x"], yy - place["y"]) <= BODY_L * ppl)).sum())
        bodies.append(px)
    maker = int((apart(ba[half], a[half], NEAR) & (np.hypot(xx - fx, yy - fy) <= BODY_L * ppl)).sum()) if lane == "charge" else None
    hidden = {n: int((apart(ba[n], a[n], NEAR) & chev[n]["mask"]).sum()) for n in seen}
    note(f"the bodies, read from the picture (px within {BODY_L} L of each place that differ from the still without them): {', '.join(str(p) for p in bodies)}" + (f"; the maker at the first end: {maker}" if maker is not None else ""))
    note("the chevrons' pixels a body covers: " + ", ".join(f"tell {n}: {hidden[n]} of {chev[n]['px']}" for n in seen))

    # What is shown.
    short = lane == "charge"
    if short:
        ys, xs = np.nonzero(apart(ba[half], floor, NEAR) | apart(ba[seen[0]], floor, NEAR))
        m = int(MARGIN_L * ppl)
        box = (max(0, xs.min() - m), max(0, ys.min() - m), min(w, xs.max() + m + 1), min(h, ys.max() + m + 1))
        cut_of = {n: box for n in shares}
    else:
        cw, ch = (CUT_L[0], CUT_L[1]) if abs(ux) >= abs(uy) else (CUT_L[1], CUT_L[0])
        cw, ch = min(int(cw * ppl), w), min(int(ch * ppl), h)
        cut_of = {}
        for n in seen:
            x0 = int(min(max(0, chev[n]["cx"] - cw / 2), w - cw))
            y0 = int(min(max(0, chev[n]["cy"] - ch / 2), h - ch))
            cut_of[n] = (x0, y0, x0 + cw, y0 + ch)
    sp = int(round(SPOT_L * ppl))

    def cut(pic, n):
        x0, y0, x1, y1 = cut_of[n]
        return Image.fromarray(pic[y0:y1, x0:x1])

    def spot(pic, n):
        x0 = int(min(max(0, chev[n]["cx"] - sp / 2), w - sp))
        y0 = int(min(max(0, chev[n]["cy"] - sp / 2), h - sp))
        return Image.fromarray(pic[y0:y0 + sp, x0:x0 + sp]).resize((sp * BIG, sp * BIG), Image.NEAREST)

    def whole(pic, boxes):
        im = Image.fromarray(pic).resize((int(w * WHOLE), int(h * WHOLE)), Image.LANCZOS)
        pen = ImageDraw.Draw(im)
        for n in boxes:
            x0, y0, x1, y1 = cut_of[n]
            pen.rectangle([x0 * WHOLE, y0 * WHOLE, x1 * WHOLE, y1 * WHOLE], outline=BOX, width=1)
        return im

    # The shares shown of a crossing: at most four of those seen, the first, the half and the last among them.
    show = seen if short else sorted(set([seen[0], half, seen[-1]] + seen[1:2]))[:4]
    spots = sorted(set([show[0], half, show[-1]]))
    named = [(f"way A, tell {n}", a[n]) for n in show] + [(f"today, tell {half}", b[half]), (f"bodies, tell {half}", ba[half]), ("the strike's first tick", live_a)]
    if short:
        named += [(f"bodies, tell {n}", ba[n]) for n in (show[0], show[-1]) if n != half]
    lines = refuse_equal(named, who)
    for line in lines:
        print(line)

    rows = []
    if not short:
        rows.append([(whole(a[half], show), f"{WHOLE * 100:.0f}% OF THE WINDOW: WAY A, the tell {half} in 100 run. The boxes: the cuts below. No bodies"),
                     (whole(b[half], []), f"{WHOLE * 100:.0f}%: THE SAME TICK AS THE GAME DRAWS IT TODAY (way B's band)")])
    rows.append([(cut(a[n], n), f"100%: WAY A, tell {n} in 100 run" + ("" if short else ": the cut follows the chevrons")) for n in show])
    second = [(cut(b[half], half), f"100%: TODAY (way B's band), tell {half}")]
    if short:
        second += [(cut(ba[n], n), f"100%: WAY A WITH THE BODIES, tell {n}" + (": the maker stands on the two" if n == show[0] else "")) for n in sorted(set([show[0], half, show[-1]]))]
    else:
        second += [(cut(ba[half], half), f"100%: WAY A WITH THE BODIES (STAND-INS for the crows), tell {half}")]
    second.append((cut(live_a, half), "100%: THE STRIKE'S FIRST TICK (with the word and without: " + ("one picture)" if alike else "NOT one picture)")))
    rows.append(second)
    rows.append([(spot(a[n], n), f"{BIG * 100}%: WAY A, tell {n}") for n in spots] + [(spot(b[half], half), f"{BIG * 100}%: TODAY, tell {half}, the same spot")])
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

    say(WORDS["order"][0], bold, 0)
    say(WORDS["order"][1], small, 6)
    say(WORDS["plan"][0], bold, 0)
    say(WORDS["plan"][1] + WORDS[lane] + WORDS["settings"], small, 6)
    say(WORDS["child"][0], bold, 0)
    say(WORDS["child"][1], small, 6)
    say(WORDS["page"][0], bold, 0)
    say(WORDS["page"][1] + WORDS[f"page-{lane}"], small, 6)
    say("READ FROM THESE STILLS (dev/chevron-sheet.py; a tool's figures, STATED)", bold, 0)
    say(f"The stills set side by side differ, each from each ({len(lines)} pairs: differ.py, MEASURED). "
        f"The strike's first tick asked with the word and without is {'ONE picture, pixel for pixel (the word is of the tell alone): shown once' if alike else 'NOT one picture'}. "
        f"THE LANE on the picture is {broad:.2f} L broad ({broad * ppl:.0f} px at {ppl:.1f} px to one L); the window shows it from {seen_from:.1f} to {seen_to:.1f} L along from its first end. "
        f"THE CHEVRONS are where a still differs strongly from the other shares' stills. SHARES OF THE TELL, in 100: {', '.join(str(n) for n in seen)}. "
        f"THEIR POINT, in L along from the lane's first end: {', '.join(f'{chev[n]['point']:.2f}' for n in seen)}. "
        f"The two together are {chev[half]['point'] - chev[half]['tail']:.2f} L long and {chev[half]['broad']:.2f} L broad: {chev[half]['broad'] * ppl:.0f} px, {chev[half]['broad'] / broad * 100:.0f} in 100 of the lane's breadth. "
        + (f"NOT IN THE WINDOW AT ALL at the tell {', '.join(str(n) for n in unseen)} in 100 run: the lane begins and ends beyond the window's edges. " if unseen else "In the window at every share shown. ")
        + (f"A TICK'S WAY: the tell is {step['run']} ticks; the point goes {step['px']:.1f} px a tick, and the two chevrons together are {step['long']:.0f} px long. " if step else "")
        + f"THE BODIES, read from the picture (px that differ from the still without them, within {BODY_L} L of each place): {', '.join(str(p) for p in bodies)}"
        + (f"; the maker at the first end: {maker}. " if maker is not None else ". ")
        + f"OF THE CHEVRONS' PIXELS, A BODY COVERS: {', '.join(f'tell {n}: {hidden[n]} of {chev[n]['px']}' for n in seen)}.", small, 6)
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
    for q, part in enumerate(wrap(arg(argv, "--title", f"The lane's chevrons, {lane}, {land}, {window}"), head, width_px - GUTTER * 2)[:2]):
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
