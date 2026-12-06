"""The Rallying Roar's gust: the measure and the sheet (Q6's proof; the lead's ruling of Dec 5, 2026, 3:56 AM MT,
point 3: "Each sheet on land 1's floor, wide and upright phone at 100 and 300 percent, beside the plan's words
for it and the approved picture where one shows it, with your own list of faults; TO ME FIRST").

    python3 src/world/marks/dev/gust-sheet.py --dir <stills> --land <LA1> --window <wide|phoneUpright>
        --title <words> --faults <file> --out <out.png>

`<stills>` holds gust-still.mjs's files and its FACTS.json. `<file>` is the painter's own list of faults, a
line each, written on the sheet.

The sheet: the ring at a third of the page's size with the gust's front at six shares of its way; at the page's
own size (100%) a stretch of the front as the game draws the Roar today, with the gust handed, and with no
guards, a guard in the gust, and the tell at the banner's foot; the same places at 300%, each pixel three
across (the tell's about the middle of its litter as drawn); the whole window standing on the rider, as the game's camera does; beside them the order, the plan's
words, what is built and the measure. One window to a sheet.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED):
  - the stills the sheet sets side by side differ, each from each (differ.py, `refuse_equal`);
  - THE LITTER of a still: where it differs from the same moment with nothing handed. Of each strike: how many
    pixels, how far from the banner's foot the nearest and the farthest lie (the farthest is the front as
    drawn; their difference the depth as drawn), how many separate things, the broadest of them, the share of
    the round about the banner that holds litter at any depth, the longest bare stretch of that round, and
    how many of its pixels lie beyond the ring wall;
  - how pale it is: the litter's mean colour against the floor's under it (the same pixels of the still with
    nothing handed), and the contrast of the two;
  - what the guards hide: the litter's pixels of the still with guards against the same front with none;
  - the tell: the litter's pixels, how many things, how far from the banner's foot, and whether the three
    shares of the tell differ (it stirs);
  - the stand-in's body: where the still with it differs from the same with nobody, the largest piece.
A pixel "differs" where a channel is NEAR or more levels of 255 apart: the measure's own. It writes no sheet
where two stills it sets side by side are one, where a strike shows no litter, or where the sheet is
3,000,000 B or more. No number of the game is typed: the pixels to one L and the places on the screen are
FACTS.json's, all else is read from pictures. Reads PIL, numpy and scipy.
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
MOST_BYTES = 3_000_000
GUTTER = 12
LABEL = 36
BIG = 3
PANEL = 640
PANEL_MOST = 3600
# In L: the cut at 100% (across, down); the place at 300%, and the tell's (the litter lies about a body). The ring whole: at this share of the page's size, so
# far beyond the ring wall. The window on the rider: the whole window at this share. The round about the
# banner is read in so many looks.
CUT_L = (4.0, 2.6)
SPOT_L = 1.3
TELL_SPOT_L = 2.0
WHOLE = 1 / 3
BEYOND_L = 0.5
NEAR_VIEW = 0.3
LOOKS = 1440
INK = (232, 232, 228)
PAPER = (26, 26, 28)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
STRIKES = (15, 35, 55, 75, 95, 100)
TELLS = (20, 50, 80)
WORDS = [
    ("THE ORDER (the lead, Dec 5, 2026, 3:56 AM MT, point 3)",
     "\"build each of yours red first on a dev lay that hands the word by hand, a sheet each, IN THE ORDER A PLAYER MEETS THEM: ... the Roar's gust (level 6). Each sheet on land 1's floor, wide and upright phone at 100 and 300 percent, beside the plan's words for it and the approved picture where one shows it, with your own list of faults; TO ME FIRST, each: I look before one is wired into the game.\""),
    ("THE PLAN'S WORDS (game-plan/ENEMIES-bosses.md; LEAD-RULINGS.md; boss-cards/LA1-borderland-keep.md)",
     "ENEMIES-bosses l.500 (card W2, Tell): \"nothing is drawn on the floor but litter stirring at the banner's foot; the body's keys and the cry carry the 0.9 s wind-up. On release a neutral gust spreads from the banner, 0 to 6 L: separated puffs of the land's own litter, thin and pale, with no ring line, no band edge, no fill, no glow and no danger colour, because it never hurts the knight (LR328). To be drawn.\" l.502 (Strike, 1.0 s): \"the gust grows from the banner to the ring wall; its front of separated puffs is 0.4 L deep and has no line and no edge. It does not hurt the knight. Every guard it passes takes a pale gold rim glow (an on-body buff cue, to be drawn; never the danger colour)\". LEAD-RULINGS l.415, LR328 (2): \"A harmless effect that spreads is things in motion (puffs, flecks), never a line or band that travels.\" (7): a moving front is \"any line, band or edge that travels over the floor\". (8): \"The litter, which the painter may choose within the land's palette: LA1 road dust and straw\". LA1 card l.143: \"Neutral gust from the banner: separated thin pale puffs of road dust and straw, with no ring line, no band edge, no fill, no glow on the floor, never the danger colour; pale gold rim glow on the guards\"."),
    ("NO APPROVED PICTURE SHOWS IT",
     "references/approved holds the danger marks (FX6) alone; the card says \"To be drawn\". Nothing is laid beside the stills."),
    ("WHAT IS BUILT (src/world/marks/gust.ts; numbers.ts, GUST, PICK 52; 18 tests of tests/world/marks/gust.test.ts, 15 of them written before the paint)",
     "ALL CODE, no picture. THE STRIKE: the floor about the banner holds places of litter, each with a number of its own (no clock, no chance): a puff of the game's own dust (two to four lobes, the trail's two tones, PICK 48) or, one place in four, a straw. A place is lifted on the tick the rules' front reaches it; its litter stands just inside the front, is carried out slower than the front, thins and is gone at the front's back. EVERY part lies whole between the rules' front and the card's depth behind it: nothing runs ahead of the gust that hastes a guard. No one shape travels from the banner to the wall: what the front wears is the litter of the ground it is passing (LR328 (2), (7)). No two things touch (the puffs are separated); nothing is laid beyond the ring wall. THE TELL: a few flecks and straws going round small ways just outside the body that stands on the banner's foot (in the Roar the Warlord holds the banner up, so the foot is under it). No danger colour, no wash, no line, no glow."),
    ("WHAT THE PAGE LAYS BY HAND, AND THE STAND-INS",
     "No builder of the scene lists the gust: the role keeps the banner's place and the front's distance in its own bag (src/sim/boss/warlord.ts, banner, gust), which the scene does not read. The page hands the painter one item after the arena: the row warning, the look gust. THE WARLORD IS A STAND-IN (land 1's giant Boar Raider with a boss's radii); THE GUARDS ARE STAND-INS (bodies of the pack, laid by hand, standing still); NO BANNER is drawn (the pack holds none). The window stands on the ring's middle but for the last row."),
    ("NOT HERE", "The guards' pale gold rim (the bodies' builder's rim by code), the Warlord's body, its poses and its banner, the cry, MOTION (a still shows one tick of a gust that crosses the ring in the card's one second), the seven other lands' litters (dead leaves, mist, sand, snow, ash, petals, stone dust: not built), LA2's paw prints, the standard's target bar."),
]


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def far(a, b):
    return np.any(np.abs(a.astype(np.int16) - b.astype(np.int16)) >= NEAR, axis=-1)


def luma(c):
    """The relative luminance of an sRGB colour (WCAG's)."""
    v = np.asarray(c, dtype=float) / 255
    v = np.where(v <= 0.03928, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    return float(0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2])


def main(argv):
    folder, land, window, out = arg(argv, "--dir"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--out")
    if not (folder and land and window and out):
        raise SystemExit(__doc__)
    who = f"gust sheet: {land} {window}"
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}
    names = ["tell-today", "tell-nobody", "tell-alone", "bare-55", "bare-today-55", "near-75", "near-today-75"] + [f"tell-{t}" for t in TELLS] + [f"{k}-{s}" for s in STRIKES for k in ("live", "today")]
    for n in names:
        if n not in facts:
            raise SystemExit(f"{who}: there is no still \"{n}\"")
    still = {n: np.array(Image.open(facts[n]["file"]).convert("RGB")) for n in names}
    h, w = still[names[0]].shape[:2]
    f0 = facts["live-55"]
    ppl = f0["pxPerL"]
    yy, xx = np.mgrid[0:h, 0:w]

    def note(line):
        print(f"{who}: {line}")

    def place(n, key):
        p = facts[n][key]
        return (p["x"], p["y"])

    # The ring's radius on the screen: from its middle to the point of its wall the page names.
    ring_px = math.hypot(place("live-55", "wall")[0] - place("live-55", "middle")[0], place("live-55", "wall")[1] - place("live-55", "middle")[1])

    def read(n, bare):
        """The litter of a still: where it differs from the same moment with nothing handed."""
        m = far(still[n], still[bare])
        px = int(m.sum())
        if px == 0:
            return {"px": 0, "mask": m}
        bx, by = place(n, "banner")
        d = np.hypot(xx[m] - bx, yy[m] - by) / ppl
        ang = np.arctan2(yy[m] - by, xx[m] - bx)
        hit = np.zeros(LOOKS, dtype=bool)
        hit[((ang + math.pi) / (2 * math.pi) * LOOKS).astype(int) % LOOKS] = True
        run = longest = 0
        for k in range(2 * LOOKS):
            run = 0 if hit[k % LOOKS] else run + 1
            longest = max(longest, run)
        lab, k = ndimage.label(m, structure=np.ones((3, 3)))
        broad = 0.0
        for sl in ndimage.find_objects(lab):
            broad = max(broad, (sl[0].stop - sl[0].start) / ppl, (sl[1].stop - sl[1].start) / ppl)
        mx, my = place(n, "middle")
        beyond = int((np.hypot(xx[m] - mx, yy[m] - my) > ring_px).sum())
        lit = still[n][m].mean(axis=0)
        floor = still[bare][m].mean(axis=0)
        la, lb = luma(lit), luma(floor)
        front = float(np.percentile(d, 99.5))
        return {"px": px, "mask": m, "near": float(np.percentile(d, 0.5)), "front": front, "things": k, "broad": broad,
                "round": float(hit.mean()), "bare": min(longest, LOOKS) / LOOKS * 2 * math.pi * front, "beyond": beyond,
                "lit": lit, "floor": floor, "contrast": (max(la, lb) + 0.05) / (min(la, lb) + 0.05), "d": d, "ang": ang}

    strikes = {s: read(f"live-{s}", f"today-{s}") for s in STRIKES}
    for s, g in strikes.items():
        if g["px"] == 0:
            raise SystemExit(f"{who}: REFUSED: the strike at {s} hundredths shows no litter: the still with the gust handed and the still with none are alike")
        note(f"strike {s}: {g['px']} px of litter, {g['near']:.2f} to {g['front']:.2f} L from the banner's foot ({g['front'] - g['near']:.2f} L deep), {g['things']} things, the broadest {g['broad']:.2f} L, {g['round']:.2f} of the round holds litter, longest bare stretch {g['bare']:.2f} L, {g['beyond']} px beyond the wall, litter {tuple(int(round(v)) for v in g['lit'])} on floor {tuple(int(round(v)) for v in g['floor'])}, contrast {g['contrast']:.2f}")
    bare = read("bare-55", "bare-today-55")
    near = read("near-75", "near-today-75")
    tells = {t: read(f"tell-{t}", "tell-today") for t in TELLS}
    alone = read("tell-alone", "tell-nobody")
    for t, g in tells.items():
        if g["px"] == 0:
            raise SystemExit(f"{who}: REFUSED: the tell at {t} hundredths shows no litter")
        note(f"tell {t}: {g['px']} px of litter, {g['things']} things, {g['near']:.2f} to {g['front']:.2f} L from the banner's foot, contrast {g['contrast']:.2f}")
    note(f"tell alone: {alone['px']} px, {alone['things']} things, {alone.get('near', 0):.2f} to {alone.get('front', 0):.2f} L")
    note(f"no guards, 55: {bare['px']} px against {strikes[55]['px']} px with guards; window on the rider, 75: {near['px']} px")
    # The stand-in: where the tell with it differs from the same with nobody, the largest piece.
    lab, k = ndimage.label(far(still["tell-today"], still["tell-nobody"]), structure=np.ones((3, 3)))
    if k == 0:
        raise SystemExit(f"{who}: REFUSED: the still with the stand-in and the still with nobody are alike")
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, k + 1))
    sl = ndimage.find_objects(lab)[int(np.argmax(sizes))]
    body = ((sl[1].stop - sl[1].start) / ppl, (sl[0].stop - sl[0].start) / ppl)
    note(f"the stand-in: {body[0]:.2f} L by {body[1]:.2f} L")

    shown = [f"live-{s}" for s in STRIKES] + ["today-55", "bare-55", "tell-today", "tell-alone", "near-75", "near-today-75"] + [f"tell-{t}" for t in TELLS]
    lines = refuse_equal([(n, still[n]) for n in shown], who)
    for line in lines:
        print(line)

    small = ImageFont.truetype(FONT, 13)
    bold = ImageFont.truetype(BOLD, 14)
    head = ImageFont.truetype(BOLD, 18)

    def wrap(words, f, width):
        got, line = [], ""
        for word in words.split():
            tried = f"{line} {word}".strip()
            if line and f.getlength(tried) > width - 4:
                got.append(line)
                line = word
            else:
                line = tried
        return got + [line]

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

    for where, words in WORDS:
        say(where, bold, 0)
        say(words, small, 6)
    say("READ FROM THESE STILLS (dev/gust-sheet.py; a tool's figures, STATED)", bold, 0)

    def over(key, fmt):
        return ", ".join(fmt.format(strikes[s][key]) for s in STRIKES)

    g = strikes[55]
    say(f"The stills set side by side differ, each from each ({len(lines)} pairs of {len(shown)}: differ.py, MEASURED). "
        f"THE LITTER is where a still differs from the same moment with nothing handed. THE STRIKE at {', '.join(str(s) for s in STRIKES)} hundredths of its way: "
        f"the farthest litter (the front as drawn) {over('front', '{:.2f}')} L from the banner's foot; the nearest {over('near', '{:.2f}')} L; "
        f"so the front is {', '.join(f'{strikes[s]['front'] - strikes[s]['near']:.2f}' for s in STRIKES)} L deep as drawn. "
        f"Separate things: {over('things', '{}')}; the broadest {max(strikes[s]['broad'] for s in STRIKES):.2f} L. "
        f"Of the round about the banner {over('round', '{:.2f}')} holds litter at some depth; the longest bare stretch {over('bare', '{:.1f}')} L (the banner stands off the ring's middle: where the front has met the wall nothing is laid, so the last shares show the round the wall cuts). "
        f"Pixels of litter: {over('px', '{}')} of {w * h}; beyond the ring wall: {over('beyond', '{}')}. "
        f"HOW PALE: at 55 the litter's mean colour is {tuple(int(round(v)) for v in g['lit'])} on a floor of {tuple(int(round(v)) for v in g['floor'])}: contrast {g['contrast']:.2f} to 1 (over the strikes {min(strikes[s]['contrast'] for s in STRIKES):.2f} to {max(strikes[s]['contrast'] for s in STRIKES):.2f}). "
        f"WHAT THE GUARDS HIDE at 55: {g['px']} px of litter with guards, {bare['px']} px with none" + (" (in this still no guard stands on a puff). " if g['px'] == bare['px'] else ". ") +
        f"THE WINDOW ON THE RIDER at 75: {near['px']} px of litter in it. "
        f"THE TELL at {', '.join(str(t) for t in TELLS)} hundredths: {', '.join(str(tells[t]['px']) for t in TELLS)} px of litter in {', '.join(str(tells[t]['things']) for t in TELLS)} things, "
        f"{min(tells[t]['near'] for t in TELLS):.2f} to {max(tells[t]['front'] for t in TELLS):.2f} L from the banner's foot; about a banner alone {alone['px']} px in {alone['things']} things, out to {alone.get('front', 0):.2f} L. "
        f"THE STAND-IN, read from the picture: {body[0]:.2f} L by {body[1]:.2f} L.", small, 6)
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD FAULT (the painter's own list, kinds of kit/FAULTS.md)", bold, 0)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, 3)

    cw, ch = int(CUT_L[0] * ppl), int(CUT_L[1] * ppl)
    cw = min(cw, w)
    spot = int(round(SPOT_L * ppl))
    cell = spot * BIG

    def cut_of(n, p, bw, bh):
        x0 = int(min(max(0, p[0] - bw / 2), w - bw))
        y0 = int(min(max(0, p[1] - bh / 2), h - bh))
        return Image.fromarray(still[n][y0:y0 + bh, x0:x0 + bw])

    def big(n, p):
        return cut_of(n, p, spot, spot).resize((cell, cell), Image.NEAREST)

    def whole(n):
        mx, my = place(n, "middle")
        half = ring_px + BEYOND_L * ppl
        x0, y0 = int(max(0, mx - half)), int(max(0, my - half))
        x1, y1 = int(min(w, mx + half)), int(min(h, my + half))
        im = Image.fromarray(still[n][y0:y1, x0:x1])
        return im.resize((int(im.width * WHOLE), int(im.height * WHOLE)), Image.LANCZOS)

    def most(g, n, bw, bh):
        """The place on a strike's front whose cut holds the most litter: the middle of the cut, in the window."""
        bx, by = place(n, "banner")
        mid = (g["near"] + g["front"]) / 2 * ppl
        best, at = -1, None
        for k in range(72):
            a = k / 72 * 2 * math.pi
            px, py = bx + math.cos(a) * mid, by + math.sin(a) * mid
            x0, y0 = int(px - bw / 2), int(py - bh / 2)
            if x0 < 0 or y0 < 0 or x0 + bw > w or y0 + bh > h:
                continue
            got = int(g["mask"][y0:y0 + bh, x0:x0 + bw].sum())
            if got > best:
                best, at = got, (px, py)
        return at

    stretch = most(g, "live-55", cw, ch)
    close = most(g, "live-55", spot, spot)
    # The guard with the most litter about it, over the strikes.
    guard = None
    for s in STRIKES:
        for k, p in enumerate(facts[f"live-{s}"]["guardsAt"]):
            x0, y0 = int(p["x"] - spot / 2), int(p["y"] - spot / 2)
            if x0 < 0 or y0 < 0 or x0 + spot > w or y0 + spot > h:
                continue
            got = int(strikes[s]["mask"][y0:y0 + spot, x0:x0 + spot].sum())
            if guard is None or got > guard[0]:
                guard = (got, s, k, (p["x"], p["y"]))
    foot = place("tell-50", "banner")
    rows = []
    wholes = [(whole(f"live-{s}"), f"THE STRIKE at {WHOLE * 100:.0f}%: the front {s} hundredths of its way ({strikes[s]['front']:.2f} L as drawn)" + (". Bodies: STAND-INS" if s == STRIKES[0] else "")) for s in STRIKES]
    rows.append(wholes)
    rows.append([
        (cut_of("today-55", stretch, cw, ch), "100%: TODAY, the strike at 55 hundredths: nothing is drawn"),
        (cut_of("live-55", stretch, cw, ch), "100%: BY HAND, the gust's front at 55 hundredths, the same place"),
        (cut_of("bare-55", stretch, cw, ch), "100%: the same with no guards"),
    ] + ([(cut_of(f"live-{guard[1]}", guard[3], cw, ch), f"100%: a guard (a STAND-IN) in the gust, at {guard[1]} hundredths")] if guard else []))
    rows.append([
        (big("today-55", close), "300%: today, no gust"),
        (big("live-55", close), "300%: the front at 55 hundredths"),
    ] + ([(big(f"live-{guard[1]}", guard[3]), f"300%: a guard in the gust ({guard[1]} hundredths)")] if guard else [])
        + [(big("live-15", most(strikes[15], "live-15", spot, spot)), "300%: the front at 15 hundredths, near the banner"),
           (big("live-100", most(strikes[100], "live-100", spot, spot)), "300%: the front at its end")])
    rows.append([
        (cut_of("tell-today", foot, cw, ch), "100%: THE TELL, TODAY: nothing is drawn. The body is a STAND-IN."),
        (cut_of("tell-50", foot, cw, ch), "100%: THE TELL BY HAND, half run: litter stirring at the banner's foot"),
        (cut_of("tell-alone", foot, cw, ch), "100%: the same about a banner that stands alone (no banner is drawn)"),
    ])
    # The tell at 300%: about the middle of its litter as drawn (it lies beside and below the body).
    tm = np.zeros((h, w), dtype=bool)
    for t in TELLS:
        tm |= tells[t]["mask"]
    stir = (float(xx[tm].mean()), float(yy[tm].mean()))
    tspot = int(round(TELL_SPOT_L * ppl))

    def big_tell(n):
        return cut_of(n, stir, tspot, tspot).resize((tspot * BIG, tspot * BIG), Image.NEAREST)

    rows.append([(big_tell(f"tell-{t}"), f"300%: the tell {t} hundredths run ({tells[t]['things']} things show)") for t in TELLS] + [(big("tell-alone", foot), "300%: a banner alone, half run")])

    def near_view(n):
        return Image.fromarray(still[n]).resize((int(w * NEAR_VIEW), int(h * NEAR_VIEW)), Image.LANCZOS)

    rows.append([(near_view("near-today-75"), f"THE WINDOW ON THE RIDER at {NEAR_VIEW * 100:.0f}%, as the game's camera stands: today, the strike at 75 hundredths"),
                 (near_view("near-75"), f"THE WINDOW ON THE RIDER at {NEAR_VIEW * 100:.0f}%: the gust by hand, 75 hundredths")])

    def width_of(cells):
        return sum(im.width for im, _ in cells) + GUTTER * (len(cells) - 1)

    grid_w = max(width_of(cells) for cells in rows)
    top = 44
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
    pen.text((GUTTER, 12), arg(argv, "--title", f"The Roar's gust, {land}, {window}"), fill=INK, font=head)
    sheet.paste(panel.crop((0, 0, PANEL, ty)), (GUTTER * 2 + grid_w, top))
    for k, (im, words, x, y0) in enumerate(lay):
        for q, part in enumerate(wrap(f"{k + 1}. {words}", small, im.width)[:2]):
            pen.text((x, y0 + q * 16), part, fill=INK, font=small)
        sheet.paste(im, (x, y0 + LABEL))
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    print(f"{who}: wrote {out}, {width_px} x {height}, {size} B")
    if size >= MOST_BYTES:
        os.remove(out)
        raise SystemExit(f"{who}: the sheet is {size} B, {MOST_BYTES} B or more: not kept")


if __name__ == "__main__":
    main(sys.argv[1:])
