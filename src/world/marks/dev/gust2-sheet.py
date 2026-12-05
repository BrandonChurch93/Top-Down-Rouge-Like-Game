"""The Rallying Roar's gust, THE SECOND SHEET: the first sheet's stills beside the second's, and the strip of
the clip (Q6's proof; the lead's ruling of Dec 5, 2026, 7:54 AM MT, (c): "Before any clip, two changes ...
(1) the dust in the tan of land 1s road ... (2) each puff DRAWN OUT along the gusts way ... Then ONE short
clip of the front crossing the ring at the games speed, wide and upright phone").

    python3 src/world/marks/dev/gust2-sheet.py --dir <stills> --before <the first sheet's stills> --land <LA1>
        --window <wide|phoneUpright> --title <words> --faults <file> --out <out.png>

`<stills>` and `<the first sheet's stills>` hold gust-still.mjs's files and FACTS.json, of the same lay, made
by the painter of this rev and by the first sheet's (aed8da79); `<stills>` holds the clip's kept pictures and
CLIP-FACTS.json besides. `<file>` is the painter's own list of faults, a line each.

The sheet: the ring at a third of the page's size with the front at six shares of its way; at the page's own
size (100%) one stretch of the front today (nothing drawn), on the first sheet and now; the same at 300%; the
strike of the clip, one band of the floor at 100% every so many ticks; the tell, first and now; the window on the rider.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED):
  - the stills the sheet sets side by side differ, each from each (differ.py, `refuse_equal`): this one is
    MEASURED, and the tool writes no sheet where two are one;
  - whether the two sets were made of one lay: the stills with nothing handed are one, pixel for pixel;
  - THE LITTER of a still: where it differs from the same moment with nothing handed: its pixels, its mean
    colour against the floor's under it, how far its weakest channel falls short of its strongest (nought is
    a grey), its contrast against the floor;
  - HOW LONG ITS THINGS ARE: of each separate thing of the litter of at least MIN_PX pixels, its longest way
    over its broadest across it (the two spreads of its pixels), and whether its long way lies within NEAR_DEG
    degrees of the way from the banner's foot. A straw is a thing too: the tool does not tell it from a puff.
A pixel "differs" where a channel is NEAR or more levels of 255 apart: the measure's own. No number of the
game is typed: the pixels to one L and the places on the screen are FACTS.json's. Reads PIL, numpy and scipy.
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
MIN_PX = 12
NEAR_DEG = 30
MOST_BYTES = 3_000_000
GUTTER = 12
LABEL = 36
BIG = 3
PANEL = 640
PANEL_MOST = 3600
CUT_L = (4.0, 2.6)
SPOT_L = 1.3
TELL_SPOT_L = 2.0
WHOLE = 1 / 3
# The clip's band, in L: how long, how tall, how far behind the banner's foot it begins; and how many of them a cell holds.
BAND_L = (6.6, 1.5, 0.3)
BANDS = 3
BEYOND_L = 0.5
NEAR_VIEW = 0.3
INK = (232, 232, 228)
PAPER = (26, 26, 28)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
STRIKES = (15, 35, 55, 75, 95, 100)
WORDS = [
    ("THE RULING (the lead, Dec 5, 2026, 7:54 AM MT, on the first sheet, aed8da79)",
     "\"SEEN: at 100 percent the gust is a handful of pale grey-white round blobs and a few straws; they read as pale stones or tufts of cotton lying on the grass, and where several lie at one distance, as a dotted ring; nothing says wind. At 300 percent each is a flat disc with a paler heart. ... (c) NOT as is. Before any clip, two changes, each red first where a test can hold it: (1) the dust in the tan of land 1s road, the trails own tones, as the plan says road dust and straw, not grey-white; (2) each puff DRAWN OUT along the gusts way, longer than it is broad and thinning at its tail, of unlike sizes and depths, so that no still reads as pebbles or as a ring; no shape may close into a line or band (LR328 (7) stands). Then ONE short clip of the front crossing the ring at the games speed, wide and upright phone: motion is what makes this a gust and I rule on the clip, not on a still.\""),
    ("THE PLAN'S WORDS (game-plan/ENEMIES-bosses.md, card W2)",
     "l.500: \"nothing is drawn on the floor but litter stirring at the banner's foot ... On release a neutral gust spreads from the banner, 0 to 6 L: separated puffs of the land's own litter, thin and pale, with no ring line, no band edge, no fill, no glow and no danger colour\". l.502: \"its front of separated puffs is 0.4 L deep and has no line and no edge\". No approved picture shows it."),
    ("WHAT IS CHANGED (src/world/marks/gust.ts; numbers.ts, GUST, PICK 52 and PICK 54; tests/world/marks/gust-wisps.test.ts, 8 tests, written before the paint: 5 of them red on the first sheet's painter)",
     "(1) THE TONES: the dust is the tan of land 1's road as its floor was made (205, 151, 78: assets-src/floor-la1/make.py l.112 to l.113), a fifth of the way to white; its heart is that dust lit, each channel by one factor, so it stays warm. THE ROAD'S TAN ITSELF CAN NOT BE SEEN ON THIS FLOOR (three stills, by eye, STATED): a third of land 1's floor is that earth. (2) THE SHAPE: a puff is a thin tail its whole length, a head at the end that leads and a paler heart in the head, all turned along the way from the banner (up to ten degrees off it): longer than broad, narrower and fainter toward the banner, no part of it round; lengths 0.20 to 0.38 L, breadths 0.3 to 0.45 of the length, strengths 0.6 to 1 of the full. The places lie closer, so more of them wear litter. Unchanged: lifted where the front finds it, carried out slower than the front, gone at the front's back; whole within the card's 0.4 L; whole or nothing at the ring wall; the straws; nothing wired."),
    ("WHAT THE PAGE LAYS BY HAND, AND THE STAND-INS",
     "No builder of the scene lists the gust: the page hands it to the painter from the Roar it laid in the role's bag. The Warlord and the guards are STAND-INS of land 1's pack, standing still. No banner is drawn."),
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
    folder, before, land, window, out = arg(argv, "--dir"), arg(argv, "--before"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--out")
    if not (folder and before and land and window and out):
        raise SystemExit(__doc__)
    who = f"gust second sheet: {land} {window}"

    def facts_of(d):
        return {s["shot"]: s for s in json.load(open(os.path.join(d, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}

    facts, old_facts = facts_of(folder), facts_of(before)
    clip = [s for s in json.load(open(os.path.join(folder, "CLIP-FACTS.json")))["stills"] if s["land"] == land and s["window"] == window][0]
    names = ["tell-today", "tell-50", "near-75", "near-today-75"] + [f"{k}-{s}" for s in STRIKES for k in ("live", "today")]
    old_names = ["tell-today", "tell-50", "near-75", "live-55", "today-55"]
    for n in names:
        if n not in facts:
            raise SystemExit(f"{who}: there is no still \"{n}\"")
    still = {n: np.array(Image.open(facts[n]["file"]).convert("RGB")) for n in names}
    old = {n: np.array(Image.open(old_facts[n]["file"]).convert("RGB")) for n in old_names}
    h, w = still[names[0]].shape[:2]
    f0 = facts["live-55"]
    ppl = f0["pxPerL"]
    yy, xx = np.mgrid[0:h, 0:w]

    def note(line):
        print(f"{who}: {line}")

    def place(n, key):
        p = facts[n][key]
        return (p["x"], p["y"])

    ring_px = math.hypot(place("live-55", "wall")[0] - place("live-55", "middle")[0], place("live-55", "wall")[1] - place("live-55", "middle")[1])
    # One lay: the two sets' stills with nothing handed are one picture.
    one_lay = all(np.array_equal(still[n], old[n]) for n in ("today-55", "tell-today"))
    note(f"one lay: the stills with nothing handed of the two sets are {'one, pixel for pixel' if one_lay else 'NOT one'}")
    if not one_lay:
        raise SystemExit(f"{who}: REFUSED: the first sheet's stills and these are not of one lay: what differs between them is not the gust alone")

    def read(pic, bare, n):
        """The litter of a still: where it differs from the same moment with nothing handed."""
        m = far(pic, bare)
        px = int(m.sum())
        if px == 0:
            return {"px": 0, "mask": m}
        bx, by = place(n, "banner")
        lab, k = ndimage.label(m, structure=np.ones((3, 3)))
        ratios, along = [], 0
        for i, sl in enumerate(ndimage.find_objects(lab)):
            ys, xs = np.nonzero(lab[sl] == i + 1)
            if len(ys) < MIN_PX:
                continue
            ys = ys + sl[0].start
            xs = xs + sl[1].start
            c = np.cov(np.stack([xs, ys]).astype(float))
            vals, vecs = np.linalg.eigh(c)
            ratios.append(math.sqrt(max(vals[1], 1e-9) / max(vals[0], 1 / 12)))
            way = math.atan2(ys.mean() - by, xs.mean() - bx)
            lies = math.atan2(vecs[1, 1], vecs[0, 1])
            off = abs((lies - way + math.pi / 2) % math.pi - math.pi / 2)
            along += off <= math.radians(NEAR_DEG)
        lit = pic[m].mean(axis=0)
        floor = bare[m].mean(axis=0)
        la, lb = luma(lit), luma(floor)
        d = np.hypot(xx[m] - bx, yy[m] - by) / ppl
        return {"px": px, "mask": m, "things": k, "sized": len(ratios), "ratio": float(np.median(ratios)) if ratios else 0.0, "along": int(along),
                "lit": lit, "floor": floor, "short": float((lit.max() - lit.min()) / lit.max()), "contrast": (max(la, lb) + 0.05) / (min(la, lb) + 0.05),
                "near": float(np.percentile(d, 0.5)), "front": float(np.percentile(d, 99.5))}

    strikes = {s: read(still[f"live-{s}"], still[f"today-{s}"], f"live-{s}") for s in STRIKES}
    for s, g in strikes.items():
        if g["px"] == 0:
            raise SystemExit(f"{who}: REFUSED: the strike at {s} hundredths shows no litter")
        note(f"strike {s}: {g['px']} px of litter, {g['near']:.2f} to {g['front']:.2f} L from the banner's foot, {g['things']} things ({g['sized']} of {MIN_PX} px or more: the longest way over the broadest, the middle one {g['ratio']:.2f}; {g['along']} lie within {NEAR_DEG} degrees of the gust's way), mean {tuple(int(round(v)) for v in g['lit'])} on {tuple(int(round(v)) for v in g['floor'])}, short {g['short']:.2f}, contrast {g['contrast']:.2f}")
    was = read(old["live-55"], old["today-55"], "live-55")
    now = strikes[55]
    note(f"the first sheet's strike 55: {was['px']} px, {was['things']} things ({was['sized']} sized: the middle one {was['ratio']:.2f}; {was['along']} along), mean {tuple(int(round(v)) for v in was['lit'])}, short {was['short']:.2f}, contrast {was['contrast']:.2f}")
    tell_now = read(still["tell-50"], still["tell-today"], "tell-50")
    tell_was = read(old["tell-50"], old["tell-today"], "tell-50")
    near_now = read(still["near-75"], still["near-today-75"], "near-75")

    # The clip's kept pictures of the strike.
    kept = []
    # The strike's last tick is the still at 100 hundredths (row 1): one state is not shown twice.
    for k in range(clip["keep"], clip["strikeTicks"], clip["keep"]):
        f = os.path.join(folder, f"clip-{land}-{window}-{k:03d}.png")
        if not os.path.exists(f):
            raise SystemExit(f"{who}: there is no kept picture of the clip at tick {k}")
        kept.append((k, np.array(Image.open(f).convert("RGB"))))

    shown = [(f"now live-{s}", still[f"live-{s}"]) for s in STRIKES] + [("now today-55", still["today-55"]), ("first live-55", old["live-55"]), ("now tell-50", still["tell-50"]), ("first tell-50", old["tell-50"]),
             ("now tell-today", still["tell-today"]), ("now near-75", still["near-75"]), ("first near-75", old["near-75"])] + [(f"clip tick {k}", pic) for k, pic in kept]
    lines = refuse_equal(shown, who)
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
    say("THE CLIP (dev/gust-still.mjs --clip; not committed: no film is)", bold, 0)
    say(f"{os.path.basename(clip['file'])}, {clip['width']} x {clip['height']}: {clip['frames']} pictures at {clip['hz']} a second, a picture a tick of the rules: {clip['lead']} of the tell's end, {clip['strikeTicks'] + 1} of the strike (the card's time: the front from the banner to the end of its way), {clip['lead']} after it with nothing handed. {clip['unlike']} of them unlike (read as they were drawn). THE BODIES STAND STILL: each picture is the lay at one tick, only the Roar's clock runs. Row 4 is a picture of it every {clip['keep']} ticks (its last tick is cell 6, the strike at 100 hundredths).", small, 6)
    say("READ FROM THESE STILLS (dev/gust2-sheet.py; a tool's figures, STATED)", bold, 0)

    def rgb(v):
        return tuple(int(round(c)) for c in v)

    say(f"The stills set side by side differ, each from each ({len(lines)} pairs of {len(shown)}: differ.py, MEASURED). The two sets are of one lay: their stills with nothing handed are one, pixel for pixel. "
        f"THE LITTER is where a still differs from the same moment with nothing handed. AT 55 HUNDREDTHS, the first sheet, then now: {was['px']}, {now['px']} px of litter in {was['things']}, {now['things']} things. "
        f"ITS COLOUR: {rgb(was['lit'])}, now {rgb(now['lit'])}, on a floor of {rgb(now['floor'])}; its weakest channel falls short of its strongest by {was['short']:.2f}, now {now['short']:.2f} (nought is a grey; the floor's {float((now['floor'].max() - now['floor'].min()) / now['floor'].max()):.2f}); "
        f"contrast against the floor {was['contrast']:.2f}, now {now['contrast']:.2f} to 1. "
        f"WHICH WAY ITS THINGS LIE: of the things of {MIN_PX} px or more, {was['along']} of {was['sized']}, now {now['along']} of {now['sized']}, lie within {NEAR_DEG} degrees of the way from the banner (a straw is a thing too, and tumbles). Now the middle one is {now['ratio']:.2f} times as long as broad (no such figure of the first sheet is given: its things were round puffs and thin straws, and a middle figure of the two says nothing). "
        f"OVER THE STRIKES NOW ({', '.join(str(s) for s in STRIKES)}): things {', '.join(str(strikes[s]['things']) for s in STRIKES)}; the middle one's length over breadth {', '.join(f'{strikes[s]['ratio']:.2f}' for s in STRIKES)}; "
        f"the litter from {', '.join(f'{strikes[s]['near']:.2f}' for s in STRIKES)} to {', '.join(f'{strikes[s]['front']:.2f}' for s in STRIKES)} L from the banner's foot. "
        f"THE TELL half run: {tell_was['px']}, now {tell_now['px']} px; its colour {rgb(tell_was['lit'])}, now {rgb(tell_now['lit'])}. THE WINDOW ON THE RIDER at 75: {near_now['px']} px of litter in it.", small, 6)
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD FAULT (the painter's own list, kinds of kit/FAULTS.md)", bold, 0)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, 3)

    cw, ch = min(int(CUT_L[0] * ppl), w), int(CUT_L[1] * ppl)
    spot = int(round(SPOT_L * ppl))

    def cut_of(pic, p, bw, bh, by=1):
        x0 = int(min(max(0, p[0] - bw / 2), w - bw))
        y0 = int(min(max(0, p[1] - bh / 2), h - bh))
        im = Image.fromarray(pic[y0:y0 + bh, x0:x0 + bw])
        return im if by == 1 else im.resize((bw * by, bh * by), Image.NEAREST)

    def whole(pic, share):
        mx, my = place("live-55", "middle")
        half = ring_px + BEYOND_L * ppl
        x0, y0 = int(max(0, mx - half)), int(max(0, my - half))
        x1, y1 = int(min(w, mx + half)), int(min(h, my + half))
        im = Image.fromarray(pic[y0:y1, x0:x1])
        return im.resize((int(im.width * share), int(im.height * share)), Image.LANCZOS)

    def most(g, bw, bh):
        """The place on a strike's front whose cut holds the most litter: the middle of the cut, in the window."""
        bx, by = place("live-55", "banner")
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

    def bands(some):
        """One band of the floor, from just behind the banner's foot to the right, of each picture: one under another."""
        bx, by = place("live-55", "banner")
        x0 = int(max(0, bx - BAND_L[2] * ppl))
        bw = int(min(w - x0, BAND_L[0] * ppl))
        bh = int(BAND_L[1] * ppl)
        y0 = int(min(max(0, by - bh / 2), h - bh))
        im = Image.new("RGB", (bw, bh * len(some) + 4 * (len(some) - 1)), PAPER)
        for i, (_, pic) in enumerate(some):
            im.paste(Image.fromarray(pic[y0:y0 + bh, x0:x0 + bw]), (0, i * (bh + 4)))
        return im

    stretch = most(now, cw, ch)
    close = most(now, spot, spot)
    foot = place("tell-50", "banner")
    # The tell at 300%: about the middle of its litter as drawn (it lies beside and below the body).
    stir = (float(xx[tell_now["mask"]].mean()), float(yy[tell_now["mask"]].mean())) if tell_now["px"] else foot
    tspot = int(round(TELL_SPOT_L * ppl))
    rows = [
        [(whole(still[f"live-{s}"], WHOLE), f"NOW, THE STRIKE at {WHOLE * 100:.0f}%: the front {s} hundredths of its way" + (". Bodies: STAND-INS" if s == STRIKES[0] else "")) for s in STRIKES],
        [(cut_of(still["today-55"], stretch, cw, ch), "100%: TODAY, the strike at 55 hundredths: nothing is drawn"),
         (cut_of(old["live-55"], stretch, cw, ch), "100%: THE FIRST SHEET (aed8da79), the same place and moment"),
         (cut_of(still["live-55"], stretch, cw, ch), "100%: NOW: the road's tan, each puff drawn out along the gust's way")],
        [(cut_of(old["live-55"], close, spot, spot, BIG), "300%: THE FIRST SHEET at 55 hundredths"),
         (cut_of(still["live-55"], close, spot, spot, BIG), "300%: NOW, the same place and moment"),
         (cut_of(still["live-15"], most(strikes[15], spot, spot), spot, spot, BIG), "300%: now, the front at 15 hundredths, near the banner"),
         (cut_of(still["live-100"], most(strikes[100], spot, spot), spot, spot, BIG), "300%: now, the front at its end")],
        [(bands(kept[i:i + BANDS]), ("THE CLIP at 100%, one band of the floor from the banner's foot to the right, top to bottom: " if i == 0 else "The same band: ") + f"tick {', '.join(str(k) for k, _ in kept[i:i + BANDS])} of {clip['strikeTicks']}") for i in range(0, len(kept), BANDS)],
        [(cut_of(old["tell-50"], foot, cw, ch), "100%: THE TELL half run, THE FIRST SHEET. The body is a STAND-IN."),
         (cut_of(still["tell-50"], foot, cw, ch), "100%: THE TELL half run, NOW: the same flecks in the road's tan"),
         (cut_of(still["tell-50"], stir, tspot, tspot, BIG), "300%: the tell now")],
        [(Image.fromarray(old["near-75"]).resize((int(w * NEAR_VIEW), int(h * NEAR_VIEW)), Image.LANCZOS), f"THE WINDOW ON THE RIDER at {NEAR_VIEW * 100:.0f}%, 75 hundredths: THE FIRST SHEET"),
         (Image.fromarray(still["near-75"]).resize((int(w * NEAR_VIEW), int(h * NEAR_VIEW)), Image.LANCZOS), f"THE WINDOW ON THE RIDER at {NEAR_VIEW * 100:.0f}%, 75 hundredths: NOW")],
    ]

    grid_w = max(sum(im.width for im, _ in cells) + GUTTER * (len(cells) - 1) for cells in rows)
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
    pen.text((GUTTER, 12), arg(argv, "--title", f"The Roar's gust, the second sheet, {land}, {window}"), fill=INK, font=head)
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
