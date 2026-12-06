"""The Fox's dust trail: the measure and the sheet (Q6's proof; the lead's rulings of Dec 5, 2026, 3:56 AM MT,
point 3: "Each sheet on land 1's floor, wide and upright phone at 100 and 300 percent, beside the plan's words
for it and the approved picture where one shows it, with your own list of faults; TO ME FIRST", and 5:37 AM MT:
"NEXT, YES: the Fox's dust trail, red first, a sheet to me").

    python3 src/world/marks/dev/trail-sheet.py --dir <stills> --land <LA1> --window <wide|phoneUpright>
        --title <words> --faults <file> --out <out.png> [--spot <w,h>]

`<stills>` holds trail-still.mjs's files and its FACTS.json. `<file>` is the painter's own list of faults, a
line each, written on the sheet. `--spot`: the size of a place shown at 300%, in the still's pixels.

The sheet: at the page's own size (100%), each cut to the trail: the moment with no trail handed (today), the
trail, the same a few strides later, the Runner on the wall, the rider planted on the trail; under them eight
places at 300%, each pixel three across; beside them the order, the plan's words, what is built and the
measure. One window to a sheet.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED):
  - the stills differ, each from each (differ.py, `refuse_equal`): EVERY still of the window;
  - the dust: where a still with the trail and the same moment without it differ; its pieces (pixels that
    touch), how many and how broad; how far its farthest pixel lies from the path's places;
  - the path under it: the share of the path's places (FACTS.json: where the page says each lies on the
    screen) that lie under dust, and the longest stretch of them that lies bare;
  - how well the floor shows it: for each piece, the contrast (the luminance of sRGB, as WCAG reckons it) of
    its pixels against the same pixels of the moment without it;
  - THE DUST LIES STILL: about the places of the trail from its middle to seven eighths of it (nearer the
    Runner the later moment's body kicks flecks; the last eighth is where new puffs come), away from both
    bodies' pictures, the trail's still and the still a few strides later are one picture, pixel for
    pixel. The tool writes no sheet where they are not;
  - the stand-in's body, read from the picture: where a moment's still without the trail differs from the
    still of the floor alone (the stand-in gone), the largest piece of that, and how far its lowest middle
    lies from the place the page says the Runner stands on.
A pixel "differs" where a channel is NEAR or more levels of 255 apart: the measure's own. It writes no sheet
where two stills are one or where the sheet is 3,000,000 B or more. No number of the game is typed: the
pixels to one L and the places on the screen are FACTS.json's, all else is read from pictures. Reads PIL,
numpy and scipy.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from scipy.spatial import cKDTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal  # noqa: E402

NEAR = 6
MOST_BYTES = 3_000_000
GUTTER = 14
LABEL = 36
BIG = 3
PANEL = 640
PANEL_MOST = 3400
# A piece of dust is counted from so many pixels; a puff from so many.
PIECE = 6
PUFF = 60
# The margins of a cut about the trail's places, in L: left, up, right, down (a body stands taller than its feet).
MARGIN = (1.1, 1.7, 0.9, 0.7)
INK = (232, 232, 228)
PAPER = (26, 26, 28)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
ALL = ["floor", "today", "open", "later", "later-today", "wall", "wall-today", "on", "on-today"]
BARE = {"open": "today", "later": "later-today", "wall": "wall-today", "on": "on-today"}
WORDS = [
    ("THE ORDER (the lead, Dec 5, 2026, 3:56 AM MT, point 3, and 5:37 AM MT)",
     "\"build each of yours red first on a dev lay that hands the word by hand, a sheet each, IN THE ORDER A PLAYER MEETS THEM: ... the Fox's dust trail (level 3) ... Each sheet on land 1's floor, wide and upright phone at 100 and 300 percent, beside the plan's words for it and the approved picture where one shows it, with your own list of faults; TO ME FIRST, each: I look before one is wired into the game.\" \"NEXT, YES: the Fox's dust trail, red first, a sheet to me.\" NOTHING IS WIRED: the scene lists no trail; this page hands it by hand."),
    ("THE PLAN'S WORDS (game-plan/boss-cards/LA1-borderland-keep.md, the Fox Plunder-Rider, Head Off)",
     "l.175: \"Sees: a faint dust trail (neutral, not the danger colour) shows the path the Runner will take for the next `fox.path_preview_s` = 1.5 s, curving along the inside of the ring wall.\" l.177: \"Can do: cut across the ring's chord to the trail's end instead of chasing from behind. Plant the horse on the trail and wait.\" l.178: \"Never: heading it off never hurts the rider, and the trail is never a lie: the Runner follows it unless it shies.\" l.233: \"neutral dust trail ... To be drawn\"."),
    ("THE RULINGS OF A HARMLESS CUE (game-plan/LEAD-RULINGS.md)",
     "LR290 (2): \"A harmless cue is drawn as a thing or the trace of a thing: rope, dust, shimmer ... It has no closed outline, no point at its origin, no glow and no flat fill, and it touches the body or floor feature that makes it.\" (3): \"A harmless cue stays visible; fading a cue is not a fix. Its contrast against its own floor is meant to sit between 1.5:1 and 2.5:1 ... but this band is not used to judge until it is proved on a pilot\". LR328 (2): \"A harmless effect that spreads is things in motion (puffs, flecks), never a line or band that travels.\" (7): a moving front is \"any line, band or edge that travels over the floor\". (8) names LA1's litter: \"road dust and straw\"."),
    ("NO APPROVED PICTURE AND NO FIXTURE DRAWS THE TRAIL",
     "The card lists it \"To be drawn\" (l.233). STATED, from my reading of references/approved earlier in this job: EN5 and EN10 show the Fox's body alone. So nothing stands beside these stills but the words."),
    ("WHAT IS BUILT (src/world/marks/trail.ts; numbers.ts, TRAIL, PICK 47 and 48; 13 tests of tests/world/marks/trail.test.ts, written before the paint)",
     "PUFFS OF DUST AND LOOSE FLECKS on the places the Runner will ride, from under its body to the path's end: discs alone, no line, no outline, no fill, no glow, nothing of the danger palette. A puff is three soft lobes broader than tall, 0.44 L across, a darker cast shade a little down the screen under it, a paler heart; a small one is two lobes, two thirds as broad. About one whole puff and one small one lie in each 0.5 L of path, the two rows not asking after each other (so a small one may lie on a whole one); a fleck at about a fifth of the places and at every place under the Runner's body. THE DUST LIES STILL ON THE GROUND: what a place wears is read from that place alone, at any tick, so the Runner rides the dust off its near end and new puffs come at the far end; nothing slides, no edge travels. THE TONES are the game's own dust, measured on the pack's frame fx-steel/dust-2: its mean; for the heart its lightest tenth half way to the neutral cue's off-white (with the frame's own lightest the first stills read 1.15 to 1.38:1); for the shade its darkest tenth half way to black. It reads no clock and no chance; a path that is no list of places lays nothing and throws nothing."),
    ("THE STAND-IN, AND WHAT THE PAGE LAYS BY HAND",
     "Land 1's pack holds no picture of the Fox: THE BODY IN EVERY STILL IS A STAND-IN, the pack's Giant Boar Raider with a boss's radii. The ring is the fight's, listed by the scene's own model. The trail is the rules' own: 90 places, each from the one before by the role's rule of flight (src/sim/boss/role.ts, fleeStep) against a rider who stands, as src/sim/boss/runner-la1.ts grows it; kept in the state where the fight keeps it. The page hands it to the painter right after the arena: over the floor and the band, under every body."),
    ("NOT HERE", "The Fox's own body, the shy and the coins, the sound, MOTION (a still cannot show dust that lies still while the Runner rides), props in the ring, a slowed or bursting Runner, other lands."),
]


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def far(a, b):
    return np.any(np.abs(a.astype(np.int16) - b.astype(np.int16)) >= NEAR, axis=-1)


def lum(px):
    """The luminance of sRGB pixels, as WCAG reckons it."""
    c = px.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin @ np.array([0.2126, 0.7152, 0.0722])


def main(argv):
    folder, land, window, out = arg(argv, "--dir"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--out")
    if not (folder and land and window and out):
        raise SystemExit(__doc__)
    who = f"trail sheet: {land} {window}"
    SPOT_W, SPOT_H = (int(v) for v in arg(argv, "--spot", "150,100").split(","))
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}
    for n in ALL:
        if n not in facts:
            raise SystemExit(f"{who}: there is no still \"{n}\"")
    still = {n: np.array(Image.open(facts[n]["file"]).convert("RGB")) for n in ALL}
    h, w = still["open"].shape[:2]
    ppl = facts["open"]["pxPerL"]
    lines = refuse_equal([(n, still[n]) for n in ALL], who)
    for line in lines:
        print(line)
    path = {n: np.array([[p["x"], p["y"]] for p in facts[n]["path"]]) for n in ALL}
    runner = {n: np.array([facts[n]["runner"]["x"], facts[n]["runner"]["y"]]) for n in ALL}
    stride = float(np.mean(np.hypot(*np.diff(path["open"], axis=0).T))) / ppl
    print(f"{who}: READ the path (FACTS.json): {len(path['open'])} places, {stride:.4f} L apart, {stride * (len(path['open']) - 1):.2f} L from the first to the last; {ppl:.2f} px to one L")

    # The dust of each moment, and its pieces.
    dust = {n: far(still[n], still[b]) for n, b in BARE.items()}
    yy, xx = np.mgrid[0:h, 0:w]

    def pieces(n):
        lab, k = ndimage.label(dust[n], structure=np.ones((3, 3)))
        got = []
        for i, sl in enumerate(ndimage.find_objects(lab), start=1):
            m = lab[sl] == i
            px = int(m.sum())
            if px < PIECE:
                continue
            a = still[n][sl][m]
            b = still[BARE[n]][sl][m]
            la, lb = float(lum(a).mean()), float(lum(b).mean())
            ys, xs = np.nonzero(m)
            got.append({"px": px, "across": max(sl[0].stop - sl[0].start, sl[1].stop - sl[1].start) / ppl, "x": sl[1].start + xs.mean(), "y": sl[0].start + ys.mean(),
                        "ratio": (max(la, lb) + 0.05) / (min(la, lb) + 0.05), "paler": la > lb})
        return got

    said = {}
    for n in BARE:
        got = pieces(n)
        puffs = [p for p in got if p["px"] >= PUFF]
        tree = cKDTree(np.vstack([path[n], runner[n][None, :]]))
        ys, xs = np.nonzero(dust[n])
        off = float(tree.query(np.column_stack([xs, ys]))[0].max()) / ppl if len(xs) else 0.0
        under = np.array([bool(dust[n][max(0, int(round(y)) - 1):int(round(y)) + 2, max(0, int(round(x)) - 1):int(round(x)) + 2].any()) if 0 <= x < w and 0 <= y < h else False for x, y in path[n]])
        bare, run = 0, 0
        for u in under:
            run = 0 if u else run + 1
            bare = max(bare, run)
        ratios = sorted(p["ratio"] for p in puffs)
        said[n] = {"pieces": got, "puffs": puffs, "off": off, "under": float(under.mean()), "bare": bare * stride, "ratios": ratios}
        print(f"{who}: READ the dust of \"{n}\" (against \"{BARE[n]}\"): {int(dust[n].sum())} px in {len(got)} pieces of {PIECE} px or more, {len(puffs)} of them of {PUFF} px or more (puffs), the broadest {max((p['across'] for p in got), default=0):.2f} L across; "
              f"its farthest pixel {off:.2f} L from a place of the path; {under.mean():.2f} of the path's places under dust, the longest bare stretch {bare * stride:.2f} L; "
              + (f"the puffs against their own floor {ratios[0]:.2f}:1 the least, {ratios[len(ratios) // 2]:.2f}:1 the middle one, {ratios[-1]:.2f}:1 the most; {sum(1 for p in puffs if p['paler'])} of {len(puffs)} paler than their floor" if ratios else "no puff"))

    # The stand-in's body, read from the picture: where a moment without the trail differs from the floor alone.
    moments = ["today", "later-today", "wall-today"]
    body = {}
    for n in moments:
        m = far(still[n], still["floor"])
        lab, k = ndimage.label(m, structure=np.ones((3, 3)))
        if k == 0:
            raise SystemExit(f"{who}: no body is read from \"{n}\"")
        sizes = ndimage.sum(m, lab, range(1, k + 1))
        big = lab == (int(np.argmax(sizes)) + 1)
        ys, xs = np.nonzero(big)
        low = ys.max()
        foot = np.array([xs[ys >= low - 2].mean(), float(low)])
        body[n] = {"mask": big, "foot": foot, "w": (xs.max() - xs.min() + 1) / ppl, "h": (ys.max() - ys.min() + 1) / ppl, "from": (foot - runner[n]) / ppl}
        print(f"{who}: READ the stand-in's body in \"{n}\": {int(big.sum())} px, {body[n]['w']:.2f} L by {body[n]['h']:.2f} L; its lowest middle lies {body[n]['from'][0]:+.2f} L, {body[n]['from'][1]:+.2f} L from the place the page says the Runner stands on")
    moved = (body["later-today"]["foot"] - body["today"]["foot"]) / ppl
    told = (runner["later"] - runner["open"]) / ppl
    print(f"{who}: READ the ride: the body's picture moved {moved[0]:+.2f} L, {moved[1]:+.2f} L from \"today\" to \"later-today\"; the page says the Runner's place moved {told[0]:+.2f} L, {told[1]:+.2f} L")

    # The dust touches the body that makes it: the nearest dust to the body's picture.
    grown = ndimage.binary_dilation(body["today"]["mask"], iterations=2)
    touches = bool((dust["open"] & grown).any())
    ys, xs = np.nonzero(dust["open"])
    nearest = float(np.hypot(xs - runner["open"][0], ys - runner["open"][1]).min()) / ppl
    print(f"{who}: READ the trail's near end: the nearest dust lies {nearest:.2f} L from the Runner's place; dust within 2 px of the body's picture: {'yes' if touches else 'NO'}")

    # THE DUST LIES STILL: about the places from the trail's middle to seven eighths of it, away from both bodies.
    n_open = len(path["open"])
    mid = path["open"][n_open // 2:n_open * 7 // 8]
    reach = float(np.sqrt(dust["open"].sum() / max(1, len(said["open"]["puffs"])) / np.pi)) * 2
    tree = cKDTree(mid)
    about = (tree.query(np.column_stack([xx.ravel(), yy.ravel()]), distance_upper_bound=reach)[0] < np.inf).reshape(h, w)
    for n in ("today", "later-today"):
        about &= ~ndimage.binary_dilation(body[n]["mask"], iterations=3)
    moved_px = int((np.any(still["open"] != still["later"], axis=-1) & about).sum())
    dust_px = int((dust["open"] & about).sum())
    print(f"{who}: READ the dust lies still: about {len(mid)} places from the trail's middle to seven eighths of it ({int(about.sum())} px, no nearer the bodies' pictures than 3 px), \"open\" and \"later\" differ in {moved_px} px; {dust_px} px of that are dust")
    if dust_px == 0:
        raise SystemExit(f"{who}: REFUSED: no dust lies about those places: the still proves nothing")
    if moved_px != 0:
        raise SystemExit(f"{who}: REFUSED: the dust does not lie still: {moved_px} px differ")

    # The cuts.
    def cut(points, bodies=()):
        s = ppl
        x0, y0 = points[:, 0].min() - MARGIN[0] * s, points[:, 1].min() - MARGIN[1] * s
        x1, y1 = points[:, 0].max() + MARGIN[2] * s, points[:, 1].max() + MARGIN[3] * s
        for m in bodies:
            ys, xs = np.nonzero(m)
            x0, y0, x1, y1 = min(x0, xs.min() - 8), min(y0, ys.min() - 8), max(x1, xs.max() + 8), max(y1, ys.max() + 8)
        return int(max(0, x0)), int(max(0, y0)), int(min(w, x1)), int(min(h, y1))

    box_a = cut(np.vstack([path["open"], path["later"], runner["open"][None, :]]), [body["today"]["mask"], body["later-today"]["mask"]])
    box_w = cut(np.vstack([path["wall"], runner["wall"][None, :]]), [body["wall-today"]["mask"]])
    box_o = cut(np.vstack([path["on"], runner["on"][None, :]]))
    shown = [
        ("today", box_a, "TODAY: no trail is handed: the ring, the Runner's stand-in, the rider (off the cut, to the left)" if w >= h else "TODAY: no trail is handed: the ring, the Runner's stand-in (the rider is off the cut, above)"),
        ("open", box_a, "THE TRAIL: from under the Runner straight away from the rider, then along the wall" if w >= h else "THE TRAIL: from under the Runner straight away from the rider (down the screen), then along the wall"),
        ("later", box_a, f"THE SAME, {facts['later']['ridden']} strides of its Run later: the dust lies where it lay; new puffs at the far end"),
        ("wall", box_w, f"{facts['wall']['ridden']} strides in: the Runner on the wall, the trail along it"),
        ("on", box_o, "The rider planted on the trail (l.177); the view is his"),
    ]

    # The places at 300%.
    def at(p):
        return int(min(max(0, p[0] - SPOT_W / 2), w - SPOT_W)), int(min(max(0, p[1] - SPOT_H / 2), h - SPOT_H))

    puffs = said["open"]["puffs"]
    if len(puffs) < 2:
        raise SystemExit(f"{who}: fewer than two puffs are read from \"open\"")
    in_mid = [p for p in puffs if about[int(p["y"]), int(p["x"])]]
    best = max(in_mid or puffs, key=lambda p: p["ratio"])
    # The worst is looked for clear of the body's picture: under its cast shade the dust is fainter yet, and
    # a place at 300% there shows boots.
    clear = ~ndimage.binary_dilation(body["today"]["mask"], iterations=6)
    worst = min([p for p in puffs if clear[int(p["y"]), int(p["x"])]] or puffs, key=lambda p: p["ratio"])
    spots = [
        ("open", (best["x"], best["y"]), f"300%: the puff of the middle its floor shows best ({best['ratio']:.2f}:1)"),
        ("later", (best["x"], best["y"]), "300%: the same place, strides later: one picture"),
        ("open", (worst["x"], worst["y"]), f"300%: the puff its floor shows worst, clear of the body ({worst['ratio']:.2f}:1)"),
        ("today", (worst["x"], worst["y"]), "300%: TODAY, the same place: no dust"),
        ("open", (runner["open"] + path["open"][8]) / 2, "300%: the near end: flecks under the stand-in's feet"),
        ("open", path["open"][-6], "300%: the far end"),
        ("on", path["on"][int(round((len(path["on"]) - 1) * 2 / 3))], "300%: the rider planted on the trail"),
        ("wall", path["wall"][len(path["wall"]) // 2], "300%: along the wall: the dust beside the band"),
    ]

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
    o, lt, wl, on = said["open"], said["later"], said["wall"], said["on"]
    say("READ FROM THESE STILLS (dev/trail-sheet.py; a tool's figures, STATED)", bold, 0)
    say(f"The stills differ, each from each ({len(lines)} pairs of {len(ALL)} stills, whole). THE DUST, where the trail's still and the same moment without it differ: {len(o['pieces'])} pieces, {len(o['puffs'])} of them puffs, the broadest {max(p['across'] for p in o['pieces']):.2f} L across; "
        f"no pixel of it farther than {max(o['off'], lt['off'], wl['off']):.2f} L from a place of the path. UNDER DUST: {o['under']:.2f} of the path's {n_open} places (later {lt['under']:.2f}, on the wall {wl['under']:.2f}); the longest bare stretch {o['bare']:.2f} L (later {lt['bare']:.2f}, on the wall {wl['bare']:.2f}). "
        f"HOW WELL THE FLOOR SHOWS A PUFF, its pixels against the same pixels with no trail: {o['ratios'][0]:.2f}:1 the least, {o['ratios'][len(o['ratios']) // 2]:.2f}:1 the middle one, {o['ratios'][-1]:.2f}:1 the most (on the wall {wl['ratios'][0]:.2f} to {wl['ratios'][-1]:.2f}); {sum(1 for p in o['puffs'] if p['paler'])} of {len(o['puffs'])} paler than their floor. LR290 (3)'s band of 1.5 to 2.5 is not yet a judge (no pilot). "
        f"THE DUST LIES STILL: about {len(mid)} places, from the trail's middle to seven eighths of it and away from the bodies' pictures, the trail's still and the still {facts['later']['ridden']} strides later differ in {moved_px} px ({dust_px} px of that are dust). "
        f"THE NEAR END: the nearest dust {nearest:.2f} L from the Runner's place, {'touching' if touches else 'NOT touching'} the body's picture. "
        f"THE STAND-IN, read from the picture: {body['today']['w']:.2f} L by {body['today']['h']:.2f} L; its lowest middle {body['today']['from'][0]:+.2f} L, {body['today']['from'][1]:+.2f} L from the place the page says; from the first moment to the second its picture moved {moved[0]:+.2f} L, {moved[1]:+.2f} L, the page's place {told[0]:+.2f} L, {told[1]:+.2f} L. "
        f"THE RIDER ON THE TRAIL: {int(dust['on'].sum())} px of dust in that still, {on['under']:.2f} of the places under dust the picture shows (a body over a puff hides it).", small, 6)
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD FAULT (the painter's own list, kinds of kit/FAULTS.md)", bold, 0)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, 3)

    widths = [b[2] - b[0] for _, b, _ in shown]
    grid_w = sum(widths) + GUTTER * (len(shown) - 1)
    grid_h = max(b[3] - b[1] for _, b, _ in shown) + LABEL + GUTTER
    per = 4
    big_w = (SPOT_W * BIG + GUTTER) * per - GUTTER
    big_h = (SPOT_H * BIG + LABEL + GUTTER) * -(-len(spots) // per)
    left_w = max(grid_w, big_w)
    top = 44
    width_px = GUTTER * 3 + left_w + PANEL
    height = top + max(grid_h + big_h, ty + GUTTER)
    sheet = Image.new("RGB", (width_px, height), PAPER)
    pen = ImageDraw.Draw(sheet)
    pen.text((GUTTER, 12), arg(argv, "--title", f"The Fox's dust trail, {land}, {window}"), fill=INK, font=head)
    sheet.paste(panel.crop((0, 0, PANEL, ty)), (GUTTER * 2 + left_w, top))
    x = GUTTER
    for i, (n, b, words) in enumerate(shown):
        for k, part in enumerate(wrap(f"{i + 1}. {words}", small, b[2] - b[0])[:2]):
            pen.text((x, top + k * 16), part, fill=INK, font=small)
        sheet.paste(Image.fromarray(still[n][b[1]:b[3], b[0]:b[2]]), (x, top + LABEL))
        x += b[2] - b[0] + GUTTER
    for i, (n, p, words) in enumerate(spots):
        px, py = at(p)
        x = GUTTER + (i % per) * (SPOT_W * BIG + GUTTER)
        y = top + grid_h + (i // per) * (SPOT_H * BIG + LABEL + GUTTER)
        for k, part in enumerate(wrap(words, small, SPOT_W * BIG)[:2]):
            pen.text((x, y + k * 16), part, fill=INK, font=small)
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
