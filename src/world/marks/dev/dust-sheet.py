"""The land's one dust at three lifts toward white: the measure and the sheet (Q6's proof; the lead's order of
Dec 5, 2026, 9:22 AM MT: "THE LANDS ONE DUST AT THREE LIFTS toward white and lit (the fifth of today, two
fifths, three fifths), each as the Foxs trail on the bare earth by the paving, on the palest and on the darkest
place, AND the gusts puff beside it at the same lift, wide and upright phone at 100 percent, with 300 percent
of the bare earth alone ... I pick the lift by eye").

    python3 src/world/marks/dev/dust-sheet.py --dir <stills> --lifts <0.2,0.4,0.6> --land <LA1>
        --window <wide|phoneUpright> --title <words> --faults <file> --out <out.png>

`<stills>` holds, for each lift, `trail-<lift>/` (trail-still.mjs --toward <lift>) and `gust-<lift>/`
(gust-still.mjs --toward <lift>), each with its FACTS.json, which says the lift it was served at.

The sheet: a row with no dust (the places alone), then a row for each lift; in each row, at the page's own
size (100%): the trail whole at the moment it lies on the barest earth; that place; the gust's puffs on their
barest earth; the palest place; the darkest place; and the bare earth's place at 300%, each pixel three across. Beside them
the order, what is shown, the measure and the painter's list. One window to a sheet.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED):
  - the stills differ, each from each (differ.py, `refuse_equal`): the trail's and the gust's still of every
    lift and the stills with no dust;
  - ONLY THE DUST MOVED: the stills with no dust handed are one picture at the three lifts (no pixel differs
    by NEAR levels or more);
  - the places: a puff is a piece of the pixels that differ, at the palest lift, between a still with dust
    and the same moment without; THE BAREST EARTH is the puff whose own floor is the most earth (red over
    green and over blue, the least of the two), THE PALEST and THE DARKEST PLACE the puffs whose floor is
    the lightest and the darkest (the luminance of sRGB, as WCAG reckons it), clear of the body and of the
    trail's ends; the same pixels are then read at every lift;
  - how well the floor shows the dust at each lift, at each place: the contrast of those pixels against the
    same pixels with no dust; and the middle tone of the dust's pixels;
  - how pale the dust is beside its floor: the share of the cut's floor (the still with no dust) that is as
    light as the dust's lightest tenth, or lighter.
A pixel "differs" where a channel is NEAR or more levels of 255 apart: the measure's own. It writes no sheet
where two stills are one, where the stills with no dust are not one, or where the sheet is 3,000,000 B or
more. No number of the game is typed: the lifts are the stills' own (FACTS.json), the pixels to one L and the
places on the screen too; all else is read from pictures. Reads PIL, numpy and scipy.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal  # noqa: E402

NEAR = 6
MOST_BYTES = 3_000_000
GUTTER = 12
LABEL = 34
BIG = 3
PANEL = 600
PANEL_MOST = 3400
PUFF = 60
# The cuts, in the still's pixels: a place at 100%, the gust's puffs at 100%, a place at 300%.
PLACE = (240, 160)
SPOT = (132, 88)
MARGIN = (0.7, 1.5, 0.6, 0.5)
INK = (232, 232, 228)
PAPER = (26, 26, 28)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
TRAIL = ["floor", "today", "open", "later", "later-today", "wall", "wall-today"]
BARE = {"open": "today", "later": "later-today", "wall": "wall-today"}
GUST = ["bare-55", "bare-today-55"]
WORDS = [
    ("THE ORDER (the lead, Dec 5, 2026, 9:22 AM MT, on the trail's second sheet)",
     "\"E1 IS MY FAULT AND IT IS NOT LEFT: I ruled the tone to the lands road at 8:54 AM, and on bare earth a dust of the earths own tone is not seen ... The trail is what the player READS to play the Foxs signature; a trail he cannot see is a signature he cannot play ... ORDER, a sheet first, nothing wired: THE LANDS ONE DUST AT THREE LIFTS toward white and lit (the fifth of today, two fifths, three fifths), each as the Foxs trail on the bare earth by the paving, on the palest and on the darkest place, AND the gusts puff beside it at the same lift, wide and upright phone at 100 percent, with 300 percent of the bare earth alone; the shape as built, no edge, no cast shade, no stronger round heart. I pick the lift by eye; it is the lands ONE tone for the gust and the trail both (my ruling (b) stands, only its figure moves) ... Say on the sheet at which lift it begins to read as chalk or flour rather than dust.\""),
    ("WHAT IS SHOWN",
     "The game's own painters as built at f9652302 (src/world/marks/trail.ts, gust.ts), with ONE figure served otherwise for these stills: numbers.ts, DUST_TONE.pale, how far the land's dust is the road's tan toward white (dev/toward.mjs hands it to the page's server; the file is untouched: the game's figure is a fifth until the lead picks). The dust's heart is that tone lit, by the same factor at every lift (DUST_TONE.lift). Shape, strengths, places: the same in every row. NOTHING IS WIRED: the page hands the rules' trail and the gust by hand; the body by the trail is a STAND-IN (the pack's Giant Boar Raider); the gust is its strike a little over half its way with no guards and no Warlord's body moved."),
]


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def far(a, b):
    return np.any(np.abs(a.astype(np.int16) - b.astype(np.int16)) >= NEAR, axis=-1)


def lum(px):
    c = px.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin @ np.array([0.2126, 0.7152, 0.0722])


def ratio(a, b):
    la, lb = float(lum(a).mean()), float(lum(b).mean())
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def load(folder, land, window, shots, who):
    doc = json.load(open(os.path.join(folder, "FACTS.json")))
    facts = {s["shot"]: s for s in doc["stills"] if s.get("land") == land and s.get("window") == window and "shot" in s}
    for n in shots:
        if n not in facts:
            raise SystemExit(f"{who}: there is no still \"{n}\" in {folder}")
    still = {n: np.array(Image.open(os.path.join(folder, os.path.basename(facts[n]["file"]))).convert("RGB")) for n in shots}
    return doc.get("toward"), facts, still


def main(argv):
    folder, land, window, out = arg(argv, "--dir"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--out")
    lifts = arg(argv, "--lifts", "").split(",")
    if not (folder and land and window and out and len(lifts) >= 2):
        raise SystemExit(__doc__)
    who = f"dust sheet: {land} {window}"
    trail, gust, tf, gf = {}, {}, None, None
    for t in lifts:
        served, f, s = load(os.path.join(folder, f"trail-{t}"), land, window, TRAIL, who)
        if served is None or abs(float(served) - float(t)) > 1e-9:
            raise SystemExit(f"{who}: the trail's stills of the lift {t} say they were served at {served}")
        trail[t], tf = s, tf or f
        served, f, s = load(os.path.join(folder, f"gust-{t}"), land, window, GUST, who)
        if served is None or abs(float(served) - float(t)) > 1e-9:
            raise SystemExit(f"{who}: the gust's stills of the lift {t} say they were served at {served}")
        gust[t], gf = s, gf or f
    top = lifts[-1]
    first = lifts[0]
    h, w = trail[top]["open"].shape[:2]
    ppl = tf["open"]["pxPerL"]

    # The stills differ; only the dust moved.
    named = [(f"the trail at the lift {t}, \"{n}\"", trail[t][n]) for t in lifts for n in ("open", "wall")] + [(f"the gust at the lift {t}", gust[t]["bare-55"]) for t in lifts]
    named += [("no trail, \"today\"", trail[first]["today"]), ("no trail, \"wall-today\"", trail[first]["wall-today"]), ("no gust", gust[first]["bare-today-55"])]
    lines = refuse_equal(named, who)
    for line in lines:
        print(line)
    for t in lifts[1:]:
        for n in ("floor", "today", "later-today", "wall-today"):
            d = int(far(trail[t][n], trail[first][n]).sum())
            if d:
                raise SystemExit(f"{who}: REFUSED: the stills with no trail (\"{n}\") of the lifts {first} and {t} differ in {d} px: more than the dust moved")
        d = int(far(gust[t]["bare-today-55"], gust[first]["bare-today-55"]).sum())
        if d:
            raise SystemExit(f"{who}: REFUSED: the stills with no gust of the lifts {first} and {t} differ in {d} px")
    print(f"{who}: READ only the dust moved: the stills with no dust handed (4 of the trail's, 1 of the gust's) differ in no pixel by {NEAR} levels or more between the lifts {', '.join(lifts)}")

    path = {n: np.array([[p["x"], p["y"]] for p in tf[n]["path"]]) for n in TRAIL}
    runner = {n: np.array([tf[n]["runner"]["x"], tf[n]["runner"]["y"]]) for n in TRAIL}

    def body_of(n):
        m = far(trail[first][n], trail[first]["floor"])
        lab, k = ndimage.label(m, structure=np.ones((3, 3)))
        if k == 0:
            raise SystemExit(f"{who}: no body is read from \"{n}\"")
        sizes = ndimage.sum(m, lab, range(1, k + 1))
        return lab == (int(np.argmax(sizes)) + 1)

    body = {n: body_of(b) for n, b in BARE.items()}

    def puffs(with_dust, bare, clear=None, where=None, other=None):
        """The puffs of the palest lift: each with its pixels, its middle, and what its own floor is.
        `other`: the same still at another lift: only what differs from it too is dust (a straw of the gust
        wears no dust tone and is the same at every lift)."""
        dust = far(with_dust, bare)
        if other is not None:
            dust &= far(with_dust, other)
        lab, k = ndimage.label(dust, structure=np.ones((3, 3)))
        got = []
        for i, sl in enumerate(ndimage.find_objects(lab), start=1):
            m = lab[sl] == i
            if int(m.sum()) < PUFF:
                continue
            ys, xs = np.nonzero(m)
            cx, cy = sl[1].start + xs.mean(), sl[0].start + ys.mean()
            if clear is not None and not clear[int(cy), int(cx)]:
                continue
            if where is not None and not where(cx, cy):
                continue
            fl = bare[sl][m].astype(np.float64)
            got.append({"sl": sl, "m": m, "x": cx, "y": cy, "floor": float(lum(bare[sl][m]).mean()),
                        "earth": float(np.minimum(fl[:, 0] - fl[:, 1], fl[:, 0] - fl[:, 2]).mean())})
        return dust, got

    def inner(n):
        # Clear of the trail's two ends: from an eighth to three quarters of the path's places.
        pts = path[n]
        lo, hi = len(pts) // 8, len(pts) * 3 // 4

        def ok(x, y):
            at = int(np.argmin(np.hypot(pts[:, 0] - x, pts[:, 1] - y)))
            return lo <= at < hi
        return ok

    cand = {}
    for n in BARE:
        clear = ~ndimage.binary_dilation(body[n], iterations=6)
        _, cand[n] = puffs(trail[top][n], trail[top][BARE[n]], clear, inner(n))
    every = [(n, p) for n in BARE for p in cand[n]]
    if len(cand["open"]) < 2 or not every:
        raise SystemExit(f"{who}: too few puffs are read from the trail's stills")
    e_shot, earth = max(every, key=lambda q: q[1]["earth"])
    pale = max(cand["open"], key=lambda p: p["floor"])
    dark = min(cand["open"], key=lambda p: p["floor"])
    if pale is dark:
        raise SystemExit(f"{who}: REFUSED: the palest and the darkest place are one")
    g_dust, g_puffs = puffs(gust[top]["bare-55"], gust[top]["bare-today-55"], other=gust[first]["bare-55"])
    if len(g_puffs) < 3:
        raise SystemExit(f"{who}: fewer than three puffs are read from the gust's still")
    g_earth = max(g_puffs, key=lambda p: p["earth"])
    print(f"{who}: READ the places (the puffs of the lift {top}): THE BAREST EARTH in \"{e_shot}\" at ({earth['x']:.0f}, {earth['y']:.0f}), its floor's red over green and blue {earth['earth']:.0f} of 255, luminance {earth['floor']:.3f}; "
          f"THE PALEST in \"open\" at ({pale['x']:.0f}, {pale['y']:.0f}), luminance {pale['floor']:.3f}; THE DARKEST in \"open\" at ({dark['x']:.0f}, {dark['y']:.0f}), luminance {dark['floor']:.3f}; "
          f"THE GUST'S on its barest earth at ({g_earth['x']:.0f}, {g_earth['y']:.0f}), red over green and blue {g_earth['earth']:.0f}, luminance {g_earth['floor']:.3f} ({len(g_puffs)} puffs in the still)")

    def box_about(x, y, size):
        return int(min(max(0, x - size[0] / 2), w - size[0])), int(min(max(0, y - size[1] / 2), h - size[1]))

    def cut(points, bodies=()):
        s = ppl
        x0, y0 = points[:, 0].min() - MARGIN[0] * s, points[:, 1].min() - MARGIN[1] * s
        x1, y1 = points[:, 0].max() + MARGIN[2] * s, points[:, 1].max() + MARGIN[3] * s
        for m in bodies:
            ys, xs = np.nonzero(m)
            x0, y0, x1, y1 = min(x0, xs.min() - 8), min(y0, ys.min() - 8), max(x1, xs.max() + 8), max(y1, ys.max() + 8)
        return int(max(0, x0)), int(max(0, y0)), int(min(w, x1)), int(min(h, y1))

    whole = cut(np.vstack([path[e_shot], runner[e_shot][None, :]]), [body[e_shot]])

    # The figures of each lift.
    said = {}
    for t in lifts:
        row = {}
        for name, shot, p, stills, bare_name, dust_name in (("earth", e_shot, earth, trail[t], BARE[e_shot], e_shot), ("pale", "open", pale, trail[t], "today", "open"),
                                                              ("dark", "open", dark, trail[t], "today", "open"), ("gust", None, g_earth, gust[t], "bare-today-55", "bare-55")):
            a, b = stills[dust_name][p["sl"]][p["m"]], stills[bare_name][p["sl"]][p["m"]]
            row[name] = ratio(a, b)
        # The trail's dust at this lift, over the pixels of the palest lift's dust in the earth's shot.
        d, _ = puffs(trail[top][e_shot], trail[top][BARE[e_shot]])
        px = trail[t][e_shot][d]
        row["tone"] = np.median(px, axis=0)
        light = np.quantile(lum(px), 0.9)
        floor = trail[t][BARE[e_shot]][whole[1]:whole[3], whole[0]:whole[2]]
        row["lighter"] = float((lum(floor.reshape(-1, 3)) >= light).mean())
        gp = np.array([ratio(gust[t]["bare-55"][p["sl"]][p["m"]], gust[t]["bare-today-55"][p["sl"]][p["m"]]) for p in g_puffs])
        row["gust_mid"] = float(np.median(gp))
        row["gust_least"] = float(gp.min())
        tp = np.array([ratio(trail[t]["open"][p["sl"]][p["m"]], trail[t]["today"][p["sl"]][p["m"]]) for p in cand["open"]])
        row["trail_mid"] = float(np.median(tp))
        row["trail_least"] = float(tp.min())
        said[t] = row
        print(f"{who}: READ the lift {t}: the trail's dust, the middle tone of its pixels ({int(row['tone'][0])}, {int(row['tone'][1])}, {int(row['tone'][2])}); against its own floor on THE BAREST EARTH {row['earth']:.2f}:1, THE PALEST PLACE {row['pale']:.2f}:1, THE DARKEST {row['dark']:.2f}:1; "
              f"the trail's puffs clear of its ends {row['trail_least']:.2f}:1 the least, {row['trail_mid']:.2f}:1 the middle one; THE GUST'S puff on its barest earth {row['gust']:.2f}:1, its puffs {row['gust_least']:.2f}:1 the least, {row['gust_mid']:.2f}:1 the middle one; "
              f"{row['lighter'] * 100:.2f} in 100 of the cut's floor is as light as the dust's lightest tenth or lighter")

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
    say("READ FROM THESE STILLS (dev/dust-sheet.py; a tool's figures, STATED)", bold, 0)
    say(f"The stills differ, each from each ({len(lines)} pairs of {len(named)} stills, whole: the trail's two moments and the gust at each lift, and the three with no dust). ONLY THE DUST MOVED: the stills with no dust handed are one picture at the three lifts (no pixel by {NEAR} levels or more). "
        f"THE PLACES are puffs of the lift {top}, the same pixels read at every lift: the barest earth (the floor's red over its green and blue {earth['earth']:.0f} of 255), the palest place (its floor's luminance {pale['floor']:.3f}), the darkest ({dark['floor']:.3f}).", small, 4)
    for t in lifts:
        r = said[t]
        say(f"THE LIFT {t}: the dust's middle tone ({int(r['tone'][0])}, {int(r['tone'][1])}, {int(r['tone'][2])}). The trail against its own floor: the barest earth {r['earth']:.2f}:1, the palest place {r['pale']:.2f}:1, the darkest {r['dark']:.2f}:1; its puffs clear of its ends {r['trail_least']:.2f}:1 the least, {r['trail_mid']:.2f}:1 the middle one. "
            f"The gust's puff on its barest earth {r['gust']:.2f}:1; its puffs {r['gust_least']:.2f}:1 the least, {r['gust_mid']:.2f}:1 the middle one. Of the cut's floor {r['lighter'] * 100:.2f} in 100 is as light as the dust's lightest tenth or lighter.", small, 4)
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD SAY (the painter's own list, kinds of kit/FAULTS.md)", bold, 0)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, 3)

    # The grid: a row with no dust, a row a lift. In a row: the trail whole, the four places two by two, the earth at 300%.
    ex, ey = box_about(earth["x"], earth["y"], PLACE)
    px_, py_ = box_about(pale["x"], pale["y"], PLACE)
    dx, dy = box_about(dark["x"], dark["y"], PLACE)
    gx, gy = box_about(g_earth["x"], g_earth["y"], PLACE)
    sx, sy = box_about(earth["x"], earth["y"], SPOT)
    whole_w, whole_h = whole[2] - whole[0], whole[3] - whole[1]
    block_h = 2 * (PLACE[1] + LABEL) + GUTTER
    x_whole = GUTTER
    x_places = x_whole + whole_w + GUTTER
    x_spot = x_places + 2 * (PLACE[0] + GUTTER)
    grid_w = x_spot + SPOT[0] * BIG - GUTTER
    rows = [(None, "NO DUST HANDED", block_h)] + [(t, f"THE LIFT {t}" + (" (today's)" if t == first else ""), max(block_h, whole_h + LABEL, SPOT[1] * BIG + LABEL)) for t in lifts]
    top_y = 44
    width_px = GUTTER * 3 + grid_w + PANEL
    height = top_y + max(sum(r[2] + GUTTER * 2 for r in rows), ty + GUTTER)
    sheet = Image.new("RGB", (width_px, height), PAPER)
    pen = ImageDraw.Draw(sheet)
    pen.text((GUTTER, 12), arg(argv, "--title", f"The land's one dust at three lifts, {land}, {window}"), fill=INK, font=head)
    sheet.paste(panel.crop((0, 0, PANEL, ty)), (GUTTER * 2 + grid_w, top_y))

    def cell(x, y, words, picture, width):
        for k, part in enumerate(wrap(words, small, width)[:2]):
            pen.text((x, y + k * 16), part, fill=INK, font=small)
        sheet.paste(picture, (x, y + LABEL))

    y = top_y
    for t, name, row_h in rows:
        ts = trail[t or first]
        gs = gust[t or first]
        e_n = e_shot if t else BARE[e_shot]
        o_n = "open" if t else "today"
        g_n = "bare-55" if t else "bare-today-55"
        if t:
            cell(x_whole, y, f"{name}: the trail whole, 100%", Image.fromarray(ts[e_n][whole[1]:whole[3], whole[0]:whole[2]]), whole_w)
        else:
            for k, part in enumerate(wrap(f"{name}: the four places and the earth at 300%, as the floor is", bold, whole_w)):
                pen.text((x_whole, y + k * 17), part, fill=INK, font=bold)
        places = [
            ("TRAIL, BAREST EARTH, 100%", ts[e_n][ey:ey + PLACE[1], ex:ex + PLACE[0]], "earth"),
            ("GUST, its barest earth, 100%", gs[g_n][gy:gy + PLACE[1], gx:gx + PLACE[0]], "gust"),
            ("TRAIL, PALEST PLACE, 100%", ts[o_n][py_:py_ + PLACE[1], px_:px_ + PLACE[0]], "pale"),
            ("TRAIL, DARKEST PLACE, 100%", ts[o_n][dy:dy + PLACE[1], dx:dx + PLACE[0]], "dark"),
        ]
        for i, (label, picture, key_) in enumerate(places):
            words = f"{name}: {label}" + (f" ({said[t][key_]:.2f}:1)" if t else "")
            cell(x_places + (i % 2) * (PLACE[0] + GUTTER), y + (i // 2) * (PLACE[1] + LABEL + GUTTER), words, Image.fromarray(picture), PLACE[0])
        cell(x_spot, y, f"{name}: THE BAREST EARTH at 300%" + (f" ({said[t]['earth']:.2f}:1)" if t else ""),
             Image.fromarray(ts[e_n][sy:sy + SPOT[1], sx:sx + SPOT[0]]).resize((SPOT[0] * BIG, SPOT[1] * BIG), Image.NEAREST), SPOT[0] * BIG)
        y += row_h + GUTTER * 2
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    print(f"{who}: wrote {out}, {width_px} x {height}, {size} B")
    if size >= MOST_BYTES:
        os.remove(out)
        raise SystemExit(f"{who}: the sheet is {size} B, {MOST_BYTES} B or more: not kept")


if __name__ == "__main__":
    main(sys.argv[1:])
