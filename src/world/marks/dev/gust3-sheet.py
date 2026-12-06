"""The Rallying Roar's gust, THE THIRD SHEET: the second sheet's stills beside the third's, the strip of the
clip, and one cell of the Fox's trail in the same dust (Q6's proof; the lead's rulings of Dec 5, 2026, 8:54 AM
MT on the second sheet: "a puff may outlive the fronts back, as a look alone, inside these bounds ... THEN A
THIRD SHEET WITH THE CLIP, wide and upright phone, and I rule on the clip"; and 9:35 AM MT: "THE LIFT IS 0.4
... then the gusts third sheet on 0.4 ... one cell of the trail at 0.4 with a true Fox Plunder-Rider on it if
the knights painters body is on your tree by then, else say it is the stand-in again").

    python3 src/world/marks/dev/gust3-sheet.py --dir <stills> --before <the second sheet's stills> --trail <the
        trail's stills> --land <LA1> --window <wide|phoneUpright> --title <words> --faults <file> --out <out.png>

`<stills>` and `<the second sheet's stills>` hold gust-still.mjs's files and FACTS.json, of the same lay, made
by the painter of this rev and by the second sheet's (f9652302); `<stills>` holds the clip's kept pictures and
CLIP-FACTS.json besides. `<the trail's stills>` holds trail-still.mjs's `floor`, `today` and `open` and
FACTS.json. `<file>` is the painter's own list of faults, a line each.

The sheet: the ring at a third of the page's size with the front at six shares of its way; at the page's own
size (100%) one stretch of the front today (nothing drawn), on the second sheet and now; the same at 300%; the
strike of the clip, one band of the floor at 100% every so many ticks; the tell now; the window on the rider now;
the Fox's trail in the same dust at 100% and 300%.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED):
  - the stills the sheet sets side by side differ, each from each (differ.py, `refuse_equal`): this one is
    MEASURED, and the tool writes no sheet where two are one;
  - whether the two sets were made of one lay: the stills with nothing handed are one, pixel for pixel;
  - THE LITTER of a still: where it differs from the same moment with nothing handed: its pixels, its mean
    colour against the floor's under it, how far its weakest channel falls short of its strongest (nought is
    a grey), its contrast against the floor; how far from the banner's foot it lies (the nearest and the
    farthest half hundredth of its pixels left out; the farthest pixel of all besides);
  - THE HANG: at each strike, the share of the litter's pixels that lie nearer the banner than any of the
    second sheet's litter did at that moment (BEHIND ITS BAND: the tool types no depth), over how many L
    they reach behind it, and by how many levels of 255 the litter differs from its floor there and in the
    band, on the mean and at the most; and whether any litter lies farther out than the second sheet's;
  - THE STAND-IN of the trail's cell is read from the picture: where `today` differs from `floor`.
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
# The window on the rider, how small: the upright phone's is smaller, so its sheet stays under its bytes.
NEAR_VIEWS = {"wide": 0.3, "phoneUpright": 0.2}
INK = (232, 232, 228)
PAPER = (26, 26, 28)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
STRIKES = (15, 35, 55, 75, 95, 100)
# The strikes the top row shows whole (95 is read and proved unlike, not shown: the sheet stays under its bytes).
SHOWN = (15, 35, 55, 75, 100)
WORDS = [
    ("THE RULINGS (the lead, Dec 5, 2026: 8:54 AM MT on the second sheet 3df22434; 9:35 AM MT on the sheet of three lifts fb2c30cd)",
     "8:54: \"THE TAN AND THE DRAWN-OUT PUFFS: YES. ... THE ONE FAULT LEFT IS YOUR H3 ...: in any one picture every puff stands at one distance from the banner, a dotted ring that grows, and the card says no ring line. SO YOUR (a): YES, a puff may outlive the fronts back, as a look alone, inside these bounds, each held by a test written red first: (1) nothing is ever drawn ahead of the fronts leading edge ...; (2) at every tick the strongest puff lies inside the cards 0.4 L; (3) behind that band a puff is at most half the bands strength and thins to nothing by 1.0 L behind the bands back, slowing as it falls behind (dust that hangs, not a second front); (4) no line, edge, fill, glow or danger colour, as before. THE PLANS WORD OF 0.4 L STANDS FOR THE FRONT; the hang behind it is the leads ruling of today ... THEN A THIRD SHEET WITH THE CLIP, wide and upright phone, and I rule on the clip.\" 9:35: \"THE LIFT IS 0.4 (two fifths toward white) ... It is the lands ONE tone for the gust and the trail both ... One thing I want on the third sheet: one cell of the trail at 0.4 with a true Fox Plunder-Rider on it if the knights painters body is on your tree by then, else say it is the stand-in again.\""),
    ("THE PLAN'S WORDS (game-plan/ENEMIES-bosses.md, card W2; not edited)",
     "l.500: \"nothing is drawn on the floor but litter stirring at the banner's foot ... On release a neutral gust spreads from the banner, 0 to 6 L: separated puffs of the land's own litter, thin and pale, with no ring line, no band edge, no fill, no glow and no danger colour\". l.502: \"its front of separated puffs is 0.4 L deep and has no line and no edge\". No approved picture shows it."),
    ("WHAT IS CHANGED SINCE THE SECOND SHEET (src/world/marks/gust.ts; numbers.ts, GUST.hangL, hangMost, hangOf (PICK 57), DUST_TONE.pale; tests/world/marks/gust-hang.test.ts, 15 tests, 14 written before the paint: 8 of them red on the second sheet's painter)",
     "(1) THE HANG: the front is the same litter in the same places. A puff of dust that stays clear of what hangs already is not gone at the band's back: it thins there to two fifths of its strength, then falls behind the band, carried outward ever slower until it rests 1.0 L behind the band's back, thinning evenly to nothing on the way; never more than half the strength of the band's strongest at that tick. Only dust hangs: no paler heart, no straw. No two hanging puffs touch. (2) THE LIFT: the land's dust is the road's tan two fifths toward white (it was a fifth): (225, 193, 149), its lit heart (252, 216, 167). The tell wears it too. NOTHING ELSE: the places, the shapes, the straws, the ring wall, the card's 0.4 L of the front; nothing wired."),
    ("WHAT THE PAGE LAYS BY HAND, AND THE STAND-INS",
     "No builder of the scene lists the gust or the trail: the page hands each to its painter by hand. The Warlord and the guards are STAND-INS of land 1's pack, standing still. No banner is drawn. THE FOX IN ROW 7 IS THE STAND-IN AGAIN (a body of land 1's pack): the Fox Plunder-Rider's own body is not on this tree (main 5c604899); a branch origin/agent/body-fox holds one, not landed."),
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
    trail_dir = arg(argv, "--trail")
    if not (folder and before and trail_dir and land and window and out):
        raise SystemExit(__doc__)
    who = f"gust third sheet: {land} {window}"

    def facts_of(d):
        return {s["shot"]: s for s in json.load(open(os.path.join(d, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}

    facts, old_facts = facts_of(folder), facts_of(before)
    clip = [s for s in json.load(open(os.path.join(folder, "CLIP-FACTS.json")))["stills"] if s["land"] == land and s["window"] == window][0]
    names = ["tell-today", "tell-50", "near-75", "near-today-75"] + [f"{k}-{s}" for s in STRIKES for k in ("live", "today")]
    old_names = ["tell-today", "tell-50", "near-75", "near-today-75"] + [f"{k}-{s}" for s in STRIKES for k in ("live", "today")]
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
    one_lay = all(np.array_equal(still[n], old[n]) for n in ["tell-today", "near-today-75"] + [f"today-{s}" for s in STRIKES])
    note(f"one lay: the stills with nothing handed of the two sets are {'one, pixel for pixel' if one_lay else 'NOT one'}")
    if not one_lay:
        raise SystemExit(f"{who}: REFUSED: the second sheet's stills and these are not of one lay: what differs between them is not the gust alone")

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
        dist = np.hypot(xx - bx, yy - by) / ppl
        levels = np.abs(pic.astype(np.int16) - bare.astype(np.int16)).max(axis=-1)
        return {"px": px, "mask": m, "dist": dist, "levels": levels, "farthest": float(d.max()), "p10": float(np.percentile(d, 10)), "p90": float(np.percentile(d, 90)), "things": k, "sized": len(ratios), "ratio": float(np.median(ratios)) if ratios else 0.0, "along": int(along),
                "lit": lit, "floor": floor, "short": float((lit.max() - lit.min()) / lit.max()), "contrast": (max(la, lb) + 0.05) / (min(la, lb) + 0.05),
                "near": float(np.percentile(d, 0.5)), "front": float(np.percentile(d, 99.5))}

    strikes = {s: read(still[f"live-{s}"], still[f"today-{s}"], f"live-{s}") for s in STRIKES}
    second = {s: read(old[f"live-{s}"], old[f"today-{s}"], f"live-{s}") for s in STRIKES}
    hang = {}
    for s, g in strikes.items():
        b = second[s]
        if g["px"] == 0 or b["px"] == 0:
            raise SystemExit(f"{who}: REFUSED: the strike at {s} hundredths shows no litter")
        # BEHIND THE BAND: nearer the banner than any of the second sheet's litter at that moment.
        behind = g["mask"] & (g["dist"] < b["near"])
        band = g["mask"] & ~behind
        n = int(behind.sum())
        hang[s] = {"px": n, "share": n / g["px"], "reach": float(b["near"] - g["dist"][behind].min()) if n else 0.0,
                   "mean": float(g["levels"][behind].mean()) if n else 0.0, "most": int(g["levels"][behind].max()) if n else 0,
                   "band_mean": float(g["levels"][band].mean()), "band_most": int(g["levels"][band].max()),
                   "ahead": g["farthest"] - b["farthest"]}
        k = hang[s]
        note(f"strike {s}: {g['px']} px of litter (the second sheet {b['px']}), {g['near']:.2f} to {g['front']:.2f} L from the banner's foot (the second sheet {b['near']:.2f} to {b['front']:.2f}); the middle four fifths of it span {g['p90'] - g['p10']:.2f} L (the second sheet {b['p90'] - b['p10']:.2f}); "
             f"{g['things']} things ({g['sized']} of {MIN_PX} px or more: the middle one's length over breadth {g['ratio']:.2f}; {g['along']} lie within {NEAR_DEG} degrees of the gust's way), mean {tuple(int(round(v)) for v in g['lit'])} on {tuple(int(round(v)) for v in g['floor'])}, short {g['short']:.2f}, contrast {g['contrast']:.2f}")
        note(f"strike {s}, THE HANG: {k['px']} px ({k['share'] * 100:.0f} in 100 of the litter) lie behind the second sheet's band, reaching {k['reach']:.2f} L behind it; they differ from their floor by {k['mean']:.0f} levels on the mean and {k['most']} at the most, the litter in the band by {k['band_mean']:.0f} and {k['band_most']}; "
             f"the farthest litter lies {k['ahead'] * ppl:+.1f} px against the second sheet's")
    was = second[55]
    now = strikes[55]
    note(f"the second sheet's strike 55: {was['px']} px, {was['things']} things ({was['sized']} sized: the middle one {was['ratio']:.2f}; {was['along']} along), mean {tuple(int(round(v)) for v in was['lit'])}, short {was['short']:.2f}, contrast {was['contrast']:.2f}")
    tell_now = read(still["tell-50"], still["tell-today"], "tell-50")
    tell_was = read(old["tell-50"], old["tell-today"], "tell-50")
    near_now = read(still["near-75"], still["near-today-75"], "near-75")

    # The Fox's trail in the same dust: the stand-in and the dust, each read from the picture.
    tfacts = {s["shot"]: s for s in json.load(open(os.path.join(trail_dir, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}
    for n in ("floor", "today", "open"):
        if n not in tfacts:
            raise SystemExit(f"{who}: there is no still \"{n}\" of the trail")
    tr = {n: np.array(Image.open(tfacts[n]["file"]).convert("RGB")) for n in ("floor", "today", "open")}
    body_m = far(tr["today"], tr["floor"])
    dust_m = far(tr["open"], tr["today"])
    if not body_m.any() or not dust_m.any():
        raise SystemExit(f"{who}: REFUSED: the trail's stills show no stand-in or no dust")
    # The stand-in is the piece of what differs that lies on the Runner's place (the rider is drawn in both).
    lab, _ = ndimage.label(body_m, structure=np.ones((3, 3)))
    rx, ry = tfacts["open"]["runner"]["x"], tfacts["open"]["runner"]["y"]
    ys, xs = np.nonzero(body_m)
    nearest = int(np.argmin(np.hypot(xs - rx, ys - ry)))
    piece = lab == lab[ys[nearest], xs[nearest]]
    pys, pxs = np.nonzero(piece)
    body_box = (int(pxs.min()), int(pys.min()), int(pxs.max()) + 1, int(pys.max()) + 1)
    dys, dxs = np.nonzero(dust_m)
    t_lit = tr["open"][dust_m].mean(axis=0)
    t_floor = tr["today"][dust_m].mean(axis=0)
    t_con = (max(luma(t_lit), luma(t_floor)) + 0.05) / (min(luma(t_lit), luma(t_floor)) + 0.05)
    note(f"THE TRAIL'S CELL: the stand-in read from the picture: {int(piece.sum())} px where \"today\" differs from \"floor\", in the box {body_box}, {math.hypot((body_box[0] + body_box[2]) / 2 - rx, (body_box[1] + body_box[3]) / 2 - ry) / tfacts['open']['pxPerL']:.2f} L from the Runner's place of the rules; "
         f"the dust: {int(dust_m.sum())} px where \"open\" differs from \"today\", mean {tuple(int(round(v)) for v in t_lit)} on {tuple(int(round(v)) for v in t_floor)}, contrast {t_con:.2f}")

    # The clip's kept pictures of the strike.
    kept = []
    # The strike's last tick is the still at 100 hundredths (row 1): one state is not shown twice.
    for k in range(clip["keep"], clip["strikeTicks"], clip["keep"]):
        f = os.path.join(folder, f"clip-{land}-{window}-{k:03d}.png")
        if not os.path.exists(f):
            raise SystemExit(f"{who}: there is no kept picture of the clip at tick {k}")
        kept.append((k, np.array(Image.open(f).convert("RGB"))))

    shown = [(f"now live-{s}", still[f"live-{s}"]) for s in STRIKES] + [("now today-55", still["today-55"]), ("second live-55", old["live-55"]), ("now tell-50", still["tell-50"]),
             ("now tell-today", still["tell-today"]), ("now near-75", still["near-75"])] + [(f"clip tick {k}", pic) for k, pic in kept]
    lines = refuse_equal(shown, who)
    lines += refuse_equal([("trail open", tr["open"]), ("trail today", tr["today"]), ("trail floor", tr["floor"])], who)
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
    say(f"{os.path.basename(clip['file'])}, {clip['width']} x {clip['height']}: {clip['frames']} pictures at {clip['hz']} a second, a picture a tick of the rules: {clip['lead']} of the tell's end, {clip['strikeTicks'] + 1} of the strike (the card's time: the front from the banner to the end of its way), {clip['lead']} after it with nothing handed. {clip['unlike']} of them unlike (read as they were drawn). THE BODIES STAND STILL: each picture is the lay at one tick, only the Roar's clock runs. Row 4 is a picture of it every {clip['keep']} ticks (its last tick is cell 5, the strike at 100 hundredths). AFTER THE STRIKE'S LAST TICK the rules hand no front and the page hands nothing: what hangs is gone at once (H4 of the second sheet: the scene builder's question, the lead's mail of 8:54 AM MT).", small, 6)
    say("READ FROM THESE STILLS (dev/gust3-sheet.py; a tool's figures, STATED)", bold, 0)

    def rgb(v):
        return tuple(int(round(c)) for c in v)

    say(f"The stills set side by side differ, each from each ({len(lines)} pairs: differ.py, MEASURED). The two sets are of one lay: their stills with nothing handed are one, pixel for pixel. "
        f"THE LITTER is where a still differs from the same moment with nothing handed. AT 55 HUNDREDTHS, the second sheet, then now: {was['px']}, {now['px']} px of litter in {was['things']}, {now['things']} things. "
        f"ITS COLOUR: {rgb(was['lit'])}, now {rgb(now['lit'])}, on a floor of {rgb(now['floor'])}; its weakest channel falls short of its strongest by {was['short']:.2f}, now {now['short']:.2f} (nought is a grey; the floor's {float((now['floor'].max() - now['floor'].min()) / now['floor'].max()):.2f}); "
        f"contrast against the floor {was['contrast']:.2f}, now {now['contrast']:.2f} to 1. "
        f"HOW DEEP THE LITTER STANDS (H3), over the strikes ({', '.join(str(s) for s in STRIKES)}): on the second sheet it lay over {', '.join(f'{second[s]['front'] - second[s]['near']:.2f}' for s in STRIKES)} L from its nearest to its farthest; now over {', '.join(f'{strikes[s]['front'] - strikes[s]['near']:.2f}' for s in STRIKES)} L; "
        f"the middle four fifths of its pixels spanned {', '.join(f'{second[s]['p90'] - second[s]['p10']:.2f}' for s in STRIKES)} L, now {', '.join(f'{strikes[s]['p90'] - strikes[s]['p10']:.2f}' for s in STRIKES)} L. "
        f"THE HANG, behind the second sheet's band: {', '.join(f'{hang[s]['share'] * 100:.0f}' for s in STRIKES)} in 100 of the litter's pixels, reaching {', '.join(f'{hang[s]['reach']:.2f}' for s in STRIKES)} L behind it. "
        f"HOW STRONG, in levels of 255 from the floor under it, on the mean (and at the most): behind the band {', '.join(f'{hang[s]['mean']:.0f} ({hang[s]['most']})' for s in STRIKES)}; in the band {', '.join(f'{hang[s]['band_mean']:.0f} ({hang[s]['band_most']})' for s in STRIKES)}. "
        f"NOTHING AHEAD: the farthest pixel of litter against the second sheet's at the same moment: {', '.join(f'{hang[s]['ahead'] * ppl:+.1f}' for s in STRIKES)} px. "
        f"WHICH WAY ITS THINGS LIE at 55: of the things of {MIN_PX} px or more, {was['along']} of {was['sized']}, now {now['along']} of {now['sized']}, lie within {NEAR_DEG} degrees of the way from the banner; the middle one's length over breadth {was['ratio']:.2f}, now {now['ratio']:.2f} (things that touch count as one). "
        f"THE TELL half run: {tell_was['px']}, now {tell_now['px']} px; its colour {rgb(tell_was['lit'])}, now {rgb(tell_now['lit'])}. THE WINDOW ON THE RIDER at 75: {near_now['px']} px of litter in it. "
        f"THE TRAIL'S CELL: the stand-in is read from the picture ({int(piece.sum())} px where the still with it differs from the still without); the trail's dust {rgb(t_lit)} on {rgb(t_floor)}, contrast {t_con:.2f} to 1: the gust's dust is {rgb(now['lit'])} as drawn (each a mean over its own floor).", small, 6)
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

    def trail_cut(pic, by):
        """The stand-in and the dust by it: a cut about the middle between the body and the nearest of the dust's middle."""
        bx0, by0 = (body_box[0] + body_box[2]) / 2, (body_box[1] + body_box[3]) / 2
        # A square as wide as the other cuts: the trail runs any way from the body, and the row is as tall already.
        tw = th = min(cw, w, h)
        nearby = np.hypot(dxs - bx0, dys - by0) < max(tw, th) / 2
        mx, my = (float(dxs[nearby].mean()), float(dys[nearby].mean())) if nearby.any() else (bx0, by0)
        return cut_of(pic, ((bx0 + mx) / 2, (by0 + my) / 2), tw, th, by)

    def trail_spot(pic):
        """The dust at 300%: the place in it whose cut holds the most dust."""
        best, at = -1, None
        for k in range(0, len(dxs), max(1, len(dxs) // 400)):
            x0, y0 = int(dxs[k] - spot / 2), int(dys[k] - spot / 2)
            if x0 < 0 or y0 < 0 or x0 + spot > w or y0 + spot > h:
                continue
            got = int(dust_m[y0:y0 + spot, x0:x0 + spot].sum())
            if got > best:
                best, at = got, (float(dxs[k]), float(dys[k]))
        return cut_of(pic, at, spot, spot, BIG)

    stretch = most(now, cw, ch)
    close = most(now, spot, spot)
    foot = place("tell-50", "banner")
    # The tell at 300%: about the middle of its litter as drawn (it lies beside and below the body).
    stir = (float(xx[tell_now["mask"]].mean()), float(yy[tell_now["mask"]].mean())) if tell_now["px"] else foot
    tspot = int(round(TELL_SPOT_L * ppl))
    NEAR_VIEW = NEAR_VIEWS.get(window, 0.2)
    rows = [
        [(whole(still[f"live-{s}"], WHOLE), f"NOW, THE STRIKE at {WHOLE * 100:.0f}%: the front {s} hundredths of its way" + (". Bodies: STAND-INS" if s == STRIKES[0] else "")) for s in SHOWN],
        [(cut_of(still["today-55"], stretch, cw, ch), "100%: TODAY, the strike at 55 hundredths: nothing is drawn"),
         (cut_of(old["live-55"], stretch, cw, ch), "100%: THE SECOND SHEET (f9652302): a fifth toward white, no hang"),
         (cut_of(still["live-55"], stretch, cw, ch), "100%: NOW: two fifths toward white; dust hangs behind the front")],
        [(cut_of(old["live-55"], close, spot, spot, BIG), "300%: THE SECOND SHEET at 55 hundredths"),
         (cut_of(still["live-55"], close, spot, spot, BIG), "300%: NOW, the same place and moment"),
         (cut_of(still["live-15"], most(strikes[15], spot, spot), spot, spot, BIG), "300%: now, the front at 15 hundredths, near the banner"),
         (cut_of(still["live-100"], most(strikes[100], spot, spot), spot, spot, BIG), "300%: now, the front at its end")],
        [(bands(kept[i:i + BANDS]), ("THE CLIP at 100%, one band of the floor from the banner's foot to the right, top to bottom: " if i == 0 else "The same band: ") + f"tick {', '.join(str(k) for k, _ in kept[i:i + BANDS])} of {clip['strikeTicks']}") for i in range(0, len(kept), BANDS)],
        [(cut_of(still["tell-50"], foot, cw, ch), "100%: THE TELL half run, NOW: the second sheet's flecks, at two fifths. STAND-IN."),
         (cut_of(still["tell-50"], stir, tspot, tspot, BIG), "300%: the tell now")],
        [(Image.fromarray(still["near-75"]).resize((int(w * NEAR_VIEW), int(h * NEAR_VIEW)), Image.LANCZOS), f"WINDOW ON THE RIDER, {NEAR_VIEW * 100:.0f}%, the front at 75, now")],
        [(trail_cut(tr["today"], 1), "100%: THE FOX'S TRAIL, today: nothing is drawn. The Fox is the STAND-IN again."),
         (trail_cut(tr["open"], 1), "100%: THE FOX'S TRAIL in the same dust. STAND-IN: the Fox's body is not on this tree"),
         (trail_spot(tr["open"]), "300%: the trail's dust")],
    ]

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
    for q, part in enumerate(wrap(arg(argv, "--title", f"The Roar's gust, the third sheet, {land}, {window}"), head, width_px - GUTTER * 2)[:2]):
        pen.text((GUTTER, 10 + q * 24), part, fill=INK, font=head)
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
