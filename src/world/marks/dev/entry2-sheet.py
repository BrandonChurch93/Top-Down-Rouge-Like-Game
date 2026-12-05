"""The entry mark's SECOND sheet: the measure and the sheet (Q6's proof; the lead's rulings of Dec 5, 2026, on
sheet 7: 7:30 AM MT, (a) "a second sheet with the entry marks line broad enough for the pale to run whole under
the notch", (b) "turned IN"; 7:36 AM MT, "The DRAWING lies inward: ... its middle ONE OF ITS OWN DRAWN RADII
inward from the rules point ... its outer edge touches the wall at the rules point").

    python3 src/world/marks/dev/entry2-sheet.py --dir <stills> --land <LA1> --window <wide|phoneUpright>
        --title <words> --faults <file> --out <out.png>

`<stills>` holds the files of `entry-still.mjs --set second` and its FACTS.json. `<file>` is the painter's own
list of faults, a line each, written on the sheet.

The sheet: each call's ring whole at two fifths of its size and the window on the rider at three tenths; at the
page's own size (100%) one mark of the Call to Arms as the game draws the call today, as sheet 7 offered it (on
the wall), drawn inward with today's line (with the notch and with none), with the BROAD line and the notch, with the
broad line and no notch, and at the strike; the same at 300%, each pixel three across; the other marks of the ring at 300%; the
Rookery Call's the same way; beside them the rulings, the plan's words, what is built and the measure. One
window to a sheet.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED):
  - the stills the sheet sets side by side differ, each from each (differ.py, `refuse_equal`);
  - the marks of a still: where it differs from the same moment with none handed, about each place the page
    says a rules' point lies (FACTS.json). Of each: a circle fitted to its pixels (its middle), the farthest
    of its pixels from that middle (the drawn radius) and the nearest (so the line's breadth), how far the
    middle lies from the rules' point and at what bearing against the ring's middle, the share of its pixels
    beyond the ring wall, and how far its farthest pixel from the ring's middle stops short of the wall;
  - the notch: where the still with it differs from the same marks with none: how many pixels, and the bearing
    of its middle from the mark's middle against the ring's middle (0: it faces the ring's middle);
  - THE PALE UNDER THE NOTCH: on rays from the mark's middle, a degree apart across the notched arc's middle
    half, whether a pale pixel of the mark lies on the ray, and the fewest pale pixels a ray meets. A pixel of
    a mark is pale where it is lighter than half way between the mark's darkest and lightest;
  - what a helper hides: the marks' pixels a strike's still shows, of the same marks' in the tell;
  - the stand-in's body: where the still with it differs from the same with nobody, the largest piece.
A pixel "differs" where a channel is NEAR or more levels of 255 apart: the measure's own. It writes no sheet
where two stills it sets side by side are one, where a mark is not read at each place, or where the sheet is
3,000,000 B or more. No number of the game is typed: the pixels to one L and the places on the screen are
FACTS.json's, all else is read from pictures. The plan's words are the first sheet's (entry-sheet.py, WORDS).
Reads PIL, numpy and scipy.
"""
import importlib.util
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from differ import refuse_equal  # noqa: E402

_spec = importlib.util.spec_from_file_location("entry_sheet", os.path.join(HERE, "entry-sheet.py"))
_first = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_first)

NEAR = 4
MOST_BYTES = 3_000_000
GUTTER = 12
LABEL = 36
BIG = 3
PANEL = 640
PANEL_MOST = 3800
# About a rules' point, in L: how far a mark's pixels are looked for; the cut at 100% (across, down) and the
# place at 300%, each moved so far toward the ring's middle (the drawing lies inward).
REACH_L = 1.7
CUT_L = (3.0, 2.2)
SPOT_L = 1.8
INWARD_L = 0.36
# The rays across the notched arc: so many degrees to each side of the bearing of the ring's middle.
RAYS_DEG = 17
WHOLE = 0.4
BEYOND_L = 0.75
NEAR_VIEW = 0.3
INK = (232, 232, 228)
PAPER = (26, 26, 28)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SHOTS = ("today", "nobody", "in", "inward", "inward-plain", "second", "second-plain", "near", "near-today", "live-second", "live-plain", "live-today")
CALLS = (("arms", "Call to Arms"), ("rook", "Rookery Call"))
MARKS = ("in", "inward", "inward-plain", "second", "second-plain", "live-second", "live-plain")
WORDS = [
    ("THE RULINGS (the lead, Dec 5, 2026, on sheet 7)",
     "7:30 AM MT: \"(a) YES to your pick: the notch does NOT go into the game as built; a second sheet with the entry marks line broad enough for the pale to run whole under the notch ... (b) YES: turned IN, the notch faces the rings middle, the way the helper steps; the scene hands the angle. (c) ... your band stays drawn whole, no gap under a mark.\" 7:36 AM MT: \"the RULES mark stays exactly ON the ring wall (the point the helper steps through ...). The DRAWING lies inward: the dashed circle is drawn with its middle ONE OF ITS OWN DRAWN RADII inward from the rules point along the line to the rings middle, so that it stands whole on the floor and its outer edge touches the wall at the rules point; the helper enters at the wall and crosses the circle in its first steps. Your second sheet (the broader line, no notch, the angle turned IN) shows it so ... The drawn radius is yours and the looks, named in your part, typed nowhere in the rules.\" The first mail says the notch, the second \"no notch\": BOTH are shown."),
    _first.WORDS[1],
    _first.WORDS[2],
    ("WHAT IS BUILT (src/world/marks/paint.ts, entryDrawn and entryMark; numbers.ts, ENTRY_BROAD, PICK 53; 12 tests of tests/world/marks/entry-inward.test.ts, written before the paint)",
     "ALL CODE, no picture, asked by hand alone. (1) INWARD: an entry mark's item keeps the RULES' point on the wall as its place and names the RING (its middle and wall); the painter then draws the circle one of its own drawn radii (the item's size and the line's breadth) toward the ring's middle, so its outer lip touches the wall at the rules' point and no part lies beyond the wall. The band is drawn whole. (2) TURNED IN by the painter: the first arc's middle (the notch) faces the ring's middle, so the rules' point lies in the GAP between the two other arcs: the helper steps in between two arcs. The item's angle turns it on from there (the lords' marks). (3) THE BROAD LINE: as broad as leaves, under the notch's tip, the two dark edges and one of the plan's least pale lines between them; no breadth is typed. The dark edges keep their width; the pale between them is broader. An item that names no ring is drawn as today, part for part (a test): the game's picture is not moved. The game's own row lays today's line with no notch until you say otherwise."),
    ("WHAT THE PAGE LAYS BY HAND, AND THE STAND-INS", _first.WORDS[4][1]),
    ("NOT HERE", "Motion (a mark that turns slowly, a helper stepping in), sound, the real bosses, guards and Fliers, the guards' gold rim, the standard, a prop or a pack on a mark, a mark at a gate, the other lands' floors, the giants' Warcry Rally (the same mark, in the game since MARKS 6: its item names no ring, its picture is not moved)."),
]


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def far(a, b):
    return np.any(np.abs(a.astype(np.int16) - b.astype(np.int16)) >= NEAR, axis=-1)


def bearing(v):
    """The bearing of a way on the screen in degrees: 3 o'clock is 0, clockwise (y runs down)."""
    return math.degrees(math.atan2(v[1], v[0])) % 360


def turn(d):
    """An angle in degrees brought into -180 to 180."""
    return (d + 180) % 360 - 180


def fit(xs, ys):
    """The circle nearest a mark's pixels (least squares): its middle."""
    a = np.column_stack([xs * 2.0, ys * 2.0, np.ones(len(xs))])
    cx, cy, _ = np.linalg.lstsq(a, xs.astype(float) ** 2 + ys.astype(float) ** 2, rcond=None)[0]
    return np.array([cx, cy])


def main(argv):
    folder, land, window, out = arg(argv, "--dir"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--out")
    if not (folder and land and window and out):
        raise SystemExit(__doc__)
    who = f"entry sheet 2: {land} {window}"
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}
    names = [f"{c}-{n}" for c, _ in CALLS for n in SHOTS]
    for n in names:
        if n not in facts:
            raise SystemExit(f"{who}: there is no still \"{n}\"")
    still = {n: np.array(Image.open(facts[n]["file"]).convert("RGB")) for n in names}
    h, w = still[names[0]].shape[:2]
    ppl = facts[names[0]]["pxPerL"]
    yy, xx = np.mgrid[0:h, 0:w]
    said = {}

    def note(line):
        print(f"{who}: {line}")

    for c, call in CALLS:
        f0 = facts[f"{c}-today"]
        mid = np.array([f0["middle"]["x"], f0["middle"]["y"]])
        places = [np.array([m["x"], m["y"]]) for m in f0["marks"]]
        ring_px = float(np.mean([np.hypot(*(p - mid)) for p in places]))
        for n in SHOTS:
            fn = facts[f"{c}-{n}"]
            if not n.startswith("near") and (abs(fn["middle"]["x"] - mid[0]) > 0.01 or abs(fn["middle"]["y"] - mid[1]) > 0.01 or len(fn["marks"]) != len(places)):
                raise SystemExit(f"{who}: the ring of \"{c}-{n}\" lies elsewhere")
        shown = [n for n in SHOTS if n != "nobody"]
        lines = refuse_equal([(f"{c}-{n}", still[f"{c}-{n}"]) for n in shown], who)
        for line in lines:
            print(line)
        zones = [np.hypot(xx - p[0], yy - p[1]) <= REACH_L * ppl for p in places]
        got = {"pairs": len(lines), "stills": len(shown), "marks": len(places), "ring_L": ring_px / ppl, "mid": mid, "places": places}
        for n in MARKS:
            base = "live-today" if n.startswith("live") else "today"
            m = far(still[f"{c}-{n}"], still[f"{c}-{base}"])
            per = []
            for k, (p, zone) in enumerate(zip(places, zones)):
                mk = m & zone
                px = int(mk.sum())
                if px == 0:
                    raise SystemExit(f"{who}: REFUSED: no mark is read from \"{c}-{n}\" at place {k + 1}")
                ys, xs = np.nonzero(mk)
                at = fit(xs, ys)
                d = np.hypot(xs - at[0], ys - at[1])
                from_ring = np.hypot(xs - mid[0], ys - mid[1])
                per.append({"px": px, "at": at, "r": float(d.max()) / ppl, "line": float(d.max() - d.min() + 1) / ppl, "line_px": float(d.max() - d.min() + 1),
                            "off": float(np.hypot(*(at - p))) / ppl, "turn": turn(bearing(at - p) - bearing(mid - p)),
                            "beyond": float((from_ring > ring_px).mean()), "short": (ring_px - float(from_ring.max())) / ppl, "mask": mk,
                            "cut": bool(xs.min() == 0 or ys.min() == 0 or xs.max() == w - 1 or ys.max() == h - 1)})
            got[n] = per
            if not n.startswith("live"):
                note(f"READ the marks of \"{c}-{n}\" (against \"{c}-{base}\"): " + "; ".join(
                    f"{k + 1}: {q['px']} px, drawn radius {q['r']:.2f} L, line {q['line_px']:.0f} px ({q['line']:.2f} L), its middle {q['off']:.2f} L from the rules' point at {q['turn']:+.0f} degrees of the ring's middle, "
                    f"{q['beyond']:.2f} of it beyond the wall, {q['short']:+.2f} L short of the wall" + (" (CUT BY THE WINDOW'S SIDE)" if q["cut"] else "") for k, q in enumerate(per)))
        # The notch: the broad line with it against the broad line with none.
        m = far(still[f"{c}-second"], still[f"{c}-second-plain"])
        notch = []
        for k, (p, zone) in enumerate(zip(places, zones)):
            mk = m & zone
            px = int(mk.sum())
            if px == 0:
                notch.append(None)
                continue
            ys, xs = np.nonzero(mk)
            at = got["second-plain"][k]["at"]
            notch.append({"px": px, "w": int(xs.max() - xs.min() + 1), "h": int(ys.max() - ys.min() + 1), "turn": turn(bearing(np.array([xs.mean(), ys.mean()]) - at) - bearing(mid - at))})
        got["notch"] = notch
        note(f"READ the notch of \"{c}-second\" (against \"{c}-second-plain\"): " + "; ".join("none read" if q is None else f"{k + 1}: {q['px']} px in a box {q['w']} px by {q['h']} px, {q['turn']:+.0f} degrees of the ring's middle" for k, q in enumerate(notch)))
        # The pale under the notch: rays from the mark's middle across the notched arc.
        for n in ("inward", "second"):
            pale = []
            for k, q in enumerate(got[n]):
                lum = still[f"{c}-{n}"].astype(float).mean(axis=-1)
                inside = lum[q["mask"]]
                lo, hi = np.percentile(inside, 2), np.percentile(inside, 98)
                is_pale = q["mask"] & (lum > (lo + hi) / 2)
                at = q["at"]
                facing = bearing(mid - at)
                bare, least, rays = 0, None, 0
                for deg in range(-RAYS_DEG, RAYS_DEG + 1):
                    a = math.radians(facing + deg)
                    met = set()
                    for r in np.arange(q["r"] * ppl - q["line_px"] - 2, q["r"] * ppl + 2, 0.25):
                        x, y = int(round(at[0] + math.cos(a) * r)), int(round(at[1] + math.sin(a) * r))
                        if 0 <= x < w and 0 <= y < h and is_pale[y, x]:
                            met.add((x, y))
                    rays += 1
                    if not met:
                        bare += 1
                    least = len(met) if least is None else min(least, len(met))
                pale.append({"bare": bare, "rays": rays, "least": least, "cut": q["cut"]})
            got[f"{n}-pale"] = pale
            note(f"READ the pale under the notch of \"{c}-{n}\": " + "; ".join(f"{k + 1}: {q['bare']} of {q['rays']} rays meet no pale, the fewest pale px on a ray {q['least']}" + (" (cut by the window's side)" if q["cut"] else "") for k, q in enumerate(pale)))
        hid = [got["live-second"][k]["px"] / got["second"][k]["px"] for k in range(len(places))]
        got["hid"] = hid
        note(f"READ what a helper hides, {call}: of each mark's pixels in the tell the strike's still shows " + ", ".join(f"{k + 1}: {v:.2f}" for k, v in enumerate(hid)))
        m = far(still[f"{c}-today"], still[f"{c}-nobody"])
        lab, k = ndimage.label(m, structure=np.ones((3, 3)))
        if k == 0:
            raise SystemExit(f"{who}: no stand-in is read from \"{c}-today\"")
        sizes = ndimage.sum(m, lab, range(1, k + 1))
        ys, xs = np.nonzero(lab == (int(np.argmax(sizes)) + 1))
        got["body"] = {"w": (xs.max() - xs.min() + 1) / ppl, "h": (ys.max() - ys.min() + 1) / ppl}
        note(f"READ the stand-in of {call} (\"{c}-today\" against \"{c}-nobody\"): {got['body']['w']:.2f} L by {got['body']['h']:.2f} L")
        fnr = facts[f"{c}-near"]
        reach = (got["second"][0]["r"] * 2) * ppl
        got["in_view"] = [k + 1 for k, m2 in enumerate(fnr["marks"]) if reach <= m2["x"] <= w - reach and reach <= m2["y"] <= h - reach]
        note(f"READ the window on the rider (FACTS.json, the page's word of the places), {call}: of {len(places)} rules' points {len(got['in_view'])} lie a mark's breadth inside the window ({', '.join(str(k) for k in got['in_view']) or 'none'})")
        said[c] = got

    def pick(c):
        best, at = -1.0, 0
        for k, p in enumerate(said[c]["places"]):
            d = min(p[0], p[1], w - p[0], h - p[1])
            if d > best:
                best, at = d, k
        return at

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
    a, r = said["arms"], said["rook"]

    def whole_marks(g, n):
        return [q for q in g[n] if not q["cut"]]

    def span(n, key, fmt="{:.2f}"):
        v = [q[key] for g in (a, r) for q in whole_marks(g, n)]
        return f"{fmt.format(min(v))} to {fmt.format(max(v))}"

    def worst(n, key):
        return max(abs(q[key]) for g in (a, r) for q in whole_marks(g, n))

    def pale_of(n):
        v = [q for g in (a, r) for q in g[f"{n}-pale"] if not q["cut"]]
        return f"{sum(q['bare'] for q in v)} of {sum(q['rays'] for q in v)} rays meet no pale; the fewest pale pixels on a ray {min(q['least'] for q in v)}"

    notches = [q for g in (a, r) for q in g["notch"] if q is not None]
    cut_marks = sum(1 for g in (a, r) for q in g["second"] if q["cut"])
    say("READ FROM THESE STILLS (dev/entry2-sheet.py; a tool's figures, STATED)", bold, 0)
    say(f"The stills set side by side differ, each from each ({a['pairs']} pairs of {a['stills']} and {r['pairs']} of {r['stills']}; differ.py, MEASURED). "
        f"A mark is where a still differs from the same moment with none handed; its middle is a circle fitted to its pixels. {a['marks']} and {r['marks']} marks; " + (f"{cut_marks} cut by the window's side and left out of the spans. " if cut_marks else "none cut by the window's side. ")
        + f"ON THE WALL (sheet 7's offer): the middle {span('in', 'off')} L from the rules' point, {span('in', 'beyond')} of the mark beyond the wall. "
        f"INWARD, today's line: drawn radius {span('inward', 'r')} L, the line {span('inward', 'line_px', '{:.0f}')} px ({span('inward', 'line')} L); the middle {span('inward', 'off')} L from the rules' point, at most {worst('inward', 'turn'):.0f} degrees off the ring's middle; {span('inward', 'beyond')} beyond the wall; its farthest pixel {span('inward', 'short', '{:+.2f}')} L short of the wall. "
        f"INWARD, today's line, NO notch: {span('inward-plain', 'px', '{}')} px a mark. "
        f"INWARD, THE BROAD LINE: {span('second-plain', 'px', '{}')} px a mark with no notch; drawn radius {span('second', 'r')} L, the line {span('second', 'line_px', '{:.0f}')} px ({span('second', 'line')} L); the middle {span('second', 'off')} L from the rules' point, at most {worst('second', 'turn'):.0f} degrees off; {span('second', 'beyond')} beyond the wall; {span('second', 'short', '{:+.2f}')} L short of it. "
        f"THE NOTCH (broad with it against broad with none): {min(q['px'] for q in notches)} to {max(q['px'] for q in notches)} px, a box of at most {max(q['w'] for q in notches)} px by {max(q['h'] for q in notches)} px at 100%; its bearing from the mark's middle at most {max(abs(q['turn']) for q in notches):.0f} degrees off the ring's middle. "
        f"THE PALE UNDER THE NOTCH ({RAYS_DEG * 2 + 1} rays a degree apart across the notch, each mark): TODAY'S LINE: {pale_of('inward')}. THE BROAD LINE: {pale_of('second')}. "
        f"WHAT A HELPER HIDES at the strike: of each mark's pixels the still shows {', '.join(f'{v:.2f}' for v in a['hid'])} (Call to Arms), {', '.join(f'{v:.2f}' for v in r['hid'])} (Rookery Call). "
        f"THE STAND-INS, read from the picture: {a['body']['w']:.2f} L by {a['body']['h']:.2f} L (Call to Arms), {r['body']['w']:.2f} L by {r['body']['h']:.2f} L (Rookery Call). "
        f"THE WINDOW ON THE RIDER (the page's word of the places): {len(a['in_view'])} of {a['marks']} rules' points lie a mark's breadth inside it (Call to Arms), {len(r['in_view'])} of {r['marks']} (Rookery Call). "
        f"THE LAY: {ppl:.2f} px to one L; the ring wall {a['ring_L']:.2f} L from its middle.", small, 6)
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD FAULT (the painter's own list, kinds of kit/FAULTS.md)", bold, 0)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, 3)

    cw, ch = int(CUT_L[0] * ppl), int(CUT_L[1] * ppl)
    spot = int(round(SPOT_L * ppl))
    cell = spot * BIG

    def inward(c, k):
        """The place the cuts at 100% look at: the rules' point moved toward the ring's middle."""
        g = said[c]
        p = g["places"][k]
        u = (g["mid"] - p) / np.hypot(*(g["mid"] - p))
        return p + u * INWARD_L * ppl

    def drawn(c, k):
        """The place the cuts at 300% look at: the middle of the broad mark as read from its pixels."""
        return said[c]["second-plain"][k]["at"]

    def cut_of(n, p, bw, bh):
        x0 = int(min(max(0, p[0] - bw / 2), w - bw))
        y0 = int(min(max(0, p[1] - bh / 2), h - bh))
        return Image.fromarray(still[n][y0:y0 + bh, x0:x0 + bw])

    def big(n, p):
        return cut_of(n, p, spot, spot).resize((cell, cell), Image.NEAREST)

    def whole(c, n):
        g = said[c]
        half = g["ring_L"] * ppl + BEYOND_L * ppl
        x0, y0 = int(max(0, g["mid"][0] - half)), int(max(0, g["mid"][1] - half))
        x1, y1 = int(min(w, g["mid"][0] + half)), int(min(h, g["mid"][1] + half))
        im = Image.fromarray(still[n][y0:y1, x0:x1])
        return im.resize((int(im.width * WHOLE), int(im.height * WHOLE)), Image.LANCZOS)

    def near_view(c):
        im = Image.fromarray(still[f"{c}-near"])
        return im.resize((int(w * NEAR_VIEW), int(h * NEAR_VIEW)), Image.LANCZOS)

    def cut_by(c, k):
        return " (CUT BY THE WINDOW'S SIDE)" if said[c]["second"][k]["cut"] else ""

    ka, kr = pick("arms"), pick("rook")
    pa, pr = inward("arms", ka), inward("rook", kr)
    rows = []
    rows.append([
        (cut_of("arms-today", pa, cw, ch), "CALL TO ARMS, TODAY: half the tell run; no mark is drawn"),
        (cut_of("arms-in", pa, cw, ch), f"SHEET 7's OFFER: mark {ka + 1} of {a['marks']} ON the wall, today's line, the notch turned in"),
        (cut_of("arms-inward", pa, cw, ch), "DRAWN INWARD (7:36 AM), today's line, the notch"),
        (cut_of("arms-inward-plain", pa, cw, ch), "INWARD, TODAY'S LINE, NO notch (as the game's row lays it)"),
        (cut_of("arms-second", pa, cw, ch), "INWARD, THE BROAD LINE, the notch facing the ring's middle"),
        (cut_of("arms-second-plain", pa, cw, ch), "INWARD, THE BROAD LINE, NO notch"),
    ])
    da, dr = drawn("arms", ka), drawn("rook", kr)
    # The strike's cells look midway between the drawn middle and the rules' point, so the helper on the wall is whole.
    sa, sr = (da + said["arms"]["places"][ka]) / 2, (dr + said["rook"]["places"][kr]) / 2
    rows.append([
        (big("arms-inward", da), "300%: inward, today's line, the notch (the pale parts under its tip)"),
        (big("arms-inward-plain", da), "300%: inward, today's line, NO notch"),
        (big("arms-second", da), "300%: inward, BROAD, the notch (the pale runs whole)"),
        (big("arms-second-plain", da), "300%: inward, BROAD, no notch"),
    ])
    rows.append([
        (cut_of("arms-live-second", pa, cw, ch), "THE STRIKE: a helper on the rules' point (broad, notch)"),
        (cut_of("arms-live-plain", pa, cw, ch), "THE STRIKE: the same, no notch"),
        (cut_of("rook-today", pr, cw, ch), "ROOKERY CALL, TODAY: half the tell run; no mark is drawn"),
        (cut_of("rook-second", pr, cw, ch), f"ROOKERY CALL: mark {kr + 1} of {r['marks']}, inward, BROAD, the notch"),
        (cut_of("rook-second-plain", pr, cw, ch), "ROOKERY CALL: inward, BROAD, no notch"),
    ])
    others = [k for k in range(a["marks"]) if k != ka]
    rows.append([(big("arms-live-second", sa), f"300%: the strike, a helper on the rules' point ({a['hid'][ka]:.2f} of the mark shows)")]
                + [(big("arms-second", drawn("arms", k)), f"300%: Call to Arms, mark {k + 1}, BROAD, the notch{cut_by('arms', k)}") for k in others])
    rows.append([
        (big("rook-second", dr), "300%: Rookery Call, inward, BROAD, the notch"),
        (big("rook-second-plain", dr), "300%: Rookery Call, BROAD, no notch"),
        (big("rook-inward-plain", dr), "300%: Rookery Call, today's line, no notch"),
        (big("rook-live-second", sr), f"300%: the strike, a helper on the rules' point ({r['hid'][kr]:.2f} shows)"),
    ])
    wholes = [(whole("arms", "arms-second"), f"THE LAY at {WHOLE * 100:.0f}%: CALL TO ARMS, the ring whole; every mark inward, BROAD, its notch to the ring's middle. The body is a STAND-IN."),
              (whole("rook", "rook-second-plain"), f"THE LAY at {WHOLE * 100:.0f}%: ROOKERY CALL, BROAD, no notch; the red ring is the shriek's danger mark. The body is a STAND-IN."),
              (near_view("arms"), f"THE WINDOW ON THE RIDER at {NEAR_VIEW * 100:.0f}%, as the game's camera stands: Call to Arms, broad, the notch"),
              (near_view("rook"), f"THE WINDOW ON THE RIDER at {NEAR_VIEW * 100:.0f}%: Rookery Call, broad, the notch")]

    def width_of(cells):
        return sum(im.width for im, _ in cells) + GUTTER * (len(cells) - 1)

    grid_w = max(max(width_of(cells) for cells in rows), width_of(wholes))
    top = 44
    y = top
    lay = []
    for cells in [wholes] + rows:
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
    pen.text((GUTTER, 12), arg(argv, "--title", f"The entry marks, second sheet, {land}, {window}"), fill=INK, font=head)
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
