"""The Fox's dust trail, THE SECOND LOOK: the measure and the sheet (Q6's proof; the lead's ruling of Dec 5,
2026, 8:54 AM MT, (B): "THE HAND-IN: a second sheet first, wide and upright phone at 100 and 300 percent on the
palest and the darkest place").

    python3 src/world/marks/dev/trail2-sheet.py --dir <stills> --first <the first look's stills> --land <LA1>
        --window <wide|phoneUpright> --title <words> --faults <file> --out <out.png> [--spot <w,h>]

`<stills>` and `<the first look's stills>` hold trail-still.mjs's files and its FACTS.json (the first look's as
they were made for the first sheet: the same page, the same moments). `<file>` is the painter's own list of
faults, a line each, written on the sheet.

The sheet: at the page's own size (100%), each cut to the trail: the first look, the same moment with no trail
handed (today), the second look, the same a few strides later, the Runner on the wall; under them at 300%, each
pixel three across: THE PALEST PLACE and THE DARKEST PLACE of the floor that wears a puff (first look, second
look, no trail), and the trail's far end (first look, second look); beside them the ruling, the plan's words,
what is built and the measure. One window to a sheet.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED):
  - the stills differ, each from each (differ.py, `refuse_equal`): EVERY still of the window and the first
    look's still of the trail;
  - the dust: where a still with the trail and the same moment without it differ; its pieces (pixels that
    touch); the middle tone of its pixels; how far its farthest pixel lies from the path's places;
  - the shape: for each piece of a puff's size, its long way against its broad way (the two main axes of its
    pixels), and how far its long way is turned off the path's way at its place;
  - the path under it: the share of the path's places under dust, and the longest stretch that lies bare;
  - how well the floor shows it: for each puff, the contrast (the luminance of sRGB, as WCAG reckons it) of
    its pixels against the same pixels of the moment without it; THE PALEST and THE DARKEST PLACE are the
    puffs whose own floor (the moment without the trail) is the lightest and the darkest, clear of the body
    and of the trail's ends;
  - the far end: the same contrast of the puffs by how far along the path they lie;
  - THE DUST LIES STILL: about the places of the trail from its middle to three quarters of it, away from
    both bodies' pictures, the trail's still and the still a few strides later are one picture, pixel for
    pixel. The tool writes no sheet where they are not.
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
PIECE = 6
PUFF = 60
MARGIN = (1.1, 1.7, 0.9, 0.7)
INK = (232, 232, 228)
PAPER = (26, 26, 28)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
ALL = ["floor", "today", "open", "later", "later-today", "wall", "wall-today", "on", "on-today"]
BARE = {"open": "today", "later": "later-today", "wall": "wall-today"}
WORDS = [
    ("THE RULING (the lead, Dec 5, 2026, 8:54 AM MT, (B), on the first sheet)",
     "\"AS BUILT IT IS NOT TAKEN: at 100 percent the grey-white round puffs read as cotton or popcorn laid in a row ..., paler than anything else on the floor. RULED: (1) THE TONE: the lands dust tan as the gusts. (2) THE SHAPE: each puff low and broad and DRAWN OUT ALONG THE PATHS WAY (dust lying on the ground seen from above and in front: longer along the path than across it, uneven soft lobes, a weak heart, no stepped rim), so that the row reads as a way to ride and not as stones ... (3) YOUR D3 CURE: YES, the last half L at the far end thinner by its distance from the end, and the same at the near end if a puff pops under the Runner. (4) YOUR D1: YES to your pick, still first; motion is judged in a ride once the scene lists the trail. (5) YOUR D9: YES to your pick, no edge. (6) D5 and D7: left as they are and named. THE HAND-IN: a second sheet first, wide and upright phone at 100 and 300 percent on the palest and the darkest place, red first for what a test can hold (the tone from the lands one figure; a puff longer along the way than across; no pixel farther from the path than your bound). Nothing is wired\""),
    ("THE PLAN'S WORDS (game-plan/boss-cards/LA1-borderland-keep.md, the Fox Plunder-Rider, Head Off)",
     "l.175: \"Sees: a faint dust trail (neutral, not the danger colour) shows the path the Runner will take for the next `fox.path_preview_s` = 1.5 s, curving along the inside of the ring wall.\" l.177: \"Can do: cut across the ring's chord to the trail's end instead of chasing from behind. Plant the horse on the trail and wait.\" l.178: \"the trail is never a lie\". No approved picture and no fixture draws the trail (the card lists it \"To be drawn\", l.233)."),
    ("WHAT IS BUILT (src/world/marks/trail.ts; numbers.ts, TRAIL, PICK 47 rewritten, and LAND_DUST; tests/world/marks/trail.test.ts and dust.test.ts, red before the paint)",
     "(1) THE TONE: the land's ONE dust, named once (numbers.ts, LAND_DUST: land 1's road a fifth toward white, and that lit for the heart), the gust's own; the trail's three tones of its own and PICK 48 are gone. (2) THE SHAPE: a puff is two or three lobes strung ALONG the path, each a filled round half again as long as broad at the least, its long way the path's at its own place (a puff bends with the path; a lobe is laid smaller where the path bends under it), of unlike lengths, lapping unevenly, with one weak paler heart; no lobe lies in another about one middle (no stepped rim), no cast shade (dust on the ground casts none), no edge. (3) THE ENDS THIN: a puff comes at nothing where it first can lie and reaches its full strength half an L farther from the far end; a loose fleck from nothing at the end itself. At the near end the same from where a puff goes to the Runner's body's rim: only what lies under the body thins. (4) Still: it reads no clock. (6) D5 and D7 as they were. THE BOUND: no place of the dust farther from the path's line than the rider's body reaches (a test rounds every part's rim)."),
    ("THE STAND-IN, AND WHAT THE PAGE LAYS BY HAND",
     "Land 1's pack holds no picture of the Fox: THE BODY IN EVERY STILL IS A STAND-IN, the pack's Giant Boar Raider with a boss's radii. The trail is the rules' own places, handed to the painter by the dev page: NOTHING IS WIRED, the scene lists no trail yet. The first look's stills are the first sheet's own, kept."),
    ("NOT HERE", "The Fox's own body, the shy and the coins, MOTION (judged in a ride once the scene lists the trail), props in the ring, a slowed or bursting Runner, lands 2 to 8 (their floors are not built: they wear land 1's dust until then)."),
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


def load(folder, land, window, who):
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}
    for n in ALL:
        if n not in facts:
            raise SystemExit(f"{who}: there is no still \"{n}\" in {folder}")
    still = {n: np.array(Image.open(os.path.join(folder, os.path.basename(facts[n]["file"]))).convert("RGB")) for n in ALL}
    return facts, still


def main(argv):
    folder, first_dir, land, window, out = arg(argv, "--dir"), arg(argv, "--first"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--out")
    if not (folder and first_dir and land and window and out):
        raise SystemExit(__doc__)
    who = f"trail second sheet: {land} {window}"
    SPOT_W, SPOT_H = (int(v) for v in arg(argv, "--spot", "150,100").split(","))
    facts, still = load(folder, land, window, who)
    facts1, still1 = load(first_dir, land, window, who)
    h, w = still["open"].shape[:2]
    ppl = facts["open"]["pxPerL"]
    lines = refuse_equal([(n, still[n]) for n in ALL] + [("the first look's open", still1["open"])], who)
    for line in lines:
        print(line)
    path = {n: np.array([[p["x"], p["y"]] for p in facts[n]["path"]]) for n in ALL}
    runner = {n: np.array([facts[n]["runner"]["x"], facts[n]["runner"]["y"]]) for n in ALL}
    # The two looks are of one moment: the same places on the screen, the same floor and body without the trail.
    if not np.allclose(path["open"], np.array([[p["x"], p["y"]] for p in facts1["open"]["path"]])):
        raise SystemExit(f"{who}: REFUSED: the first look's path is not this one's")
    same_bare = int(far(still["today"], still1["today"]).sum())
    most = int(np.abs(still["today"].astype(np.int16) - still1["today"].astype(np.int16)).max())
    any_px = int(np.any(still["today"] != still1["today"], axis=-1).sum())
    print(f"{who}: READ the two looks are of one moment: the path's places are the same; the stills with no trail handed (\"today\") differ in {same_bare} px by {NEAR} levels or more ({any_px} px by any, the most {most} of 255)")
    if same_bare != 0:
        raise SystemExit(f"{who}: REFUSED: the first look's floor is not this one's")
    stride = float(np.mean(np.hypot(*np.diff(path["open"], axis=0).T))) / ppl
    n_open = len(path["open"])
    print(f"{who}: READ the path (FACTS.json): {n_open} places, {stride:.4f} L apart, {stride * (n_open - 1):.2f} L from the first to the last; {ppl:.2f} px to one L")

    yy, xx = np.mgrid[0:h, 0:w]

    # The stand-in's body: where the moment without the trail differs from the floor alone.
    def body_of(n):
        m = far(still[n], still["floor"])
        lab, k = ndimage.label(m, structure=np.ones((3, 3)))
        if k == 0:
            raise SystemExit(f"{who}: no body is read from \"{n}\"")
        sizes = ndimage.sum(m, lab, range(1, k + 1))
        return lab == (int(np.argmax(sizes)) + 1)

    body = {n: body_of(n) for n in ("today", "later-today", "wall-today")}
    clear = ~ndimage.binary_dilation(body["today"], iterations=6)

    def read(stills, n):
        """The dust of a moment: its pieces, each with its shape and how well its floor shows it."""
        bare = stills[BARE[n]]
        dust = far(stills[n], bare)
        lab, k = ndimage.label(dust, structure=np.ones((3, 3)))
        tree = cKDTree(path[n])
        got = []
        for i, sl in enumerate(ndimage.find_objects(lab), start=1):
            m = lab[sl] == i
            px = int(m.sum())
            if px < PIECE:
                continue
            a, b = stills[n][sl][m], bare[sl][m]
            la, lb = float(lum(a).mean()), float(lum(b).mean())
            ys, xs = np.nonzero(m)
            cx, cy = sl[1].start + xs.mean(), sl[0].start + ys.mean()
            piece = {"px": px, "x": cx, "y": cy, "ratio": (max(la, lb) + 0.05) / (min(la, lb) + 0.05), "floor": lb, "paler": la > lb}
            _, at = tree.query([cx, cy])
            piece["at"] = int(at)
            if px >= PUFF:
                # The two main axes of its pixels, and its long way against the path's at its place.
                cov = np.cov(np.vstack([xs - xs.mean(), ys - ys.mean()]))
                vals, vecs = np.linalg.eigh(cov)
                piece["long"] = float(np.sqrt(vals[1] / max(vals[0], 1e-9)))
                piece["len"] = float(4 * np.sqrt(vals[1])) / ppl
                j0, j1 = max(0, at - 2), min(len(path[n]) - 1, at + 2)
                way = path[n][j1] - path[n][j0]
                cos = abs(float(vecs[:, 1] @ way)) / max(1e-9, float(np.hypot(*way)))
                piece["off"] = float(np.degrees(np.arccos(min(1.0, cos))))
            got.append(piece)
        ys, xs = np.nonzero(dust)
        off = float(cKDTree(np.vstack([path[n], runner[n][None, :]])).query(np.column_stack([xs, ys]))[0].max()) / ppl if len(xs) else 0.0
        under = np.array([bool(dust[max(0, int(round(y)) - 1):int(round(y)) + 2, max(0, int(round(x)) - 1):int(round(x)) + 2].any()) if 0 <= x < w and 0 <= y < h else False for x, y in path[n]])
        bare_run, run = 0, 0
        for u in under:
            run = 0 if u else run + 1
            bare_run = max(bare_run, run)
        tone = np.median(stills[n][dust], axis=0) if dust.any() else np.zeros(3)
        floor_tone = np.median(bare[dust], axis=0) if dust.any() else np.zeros(3)
        return {"dust": dust, "pieces": got, "puffs": [p for p in got if p["px"] >= PUFF], "off": off, "under": float(under.mean()), "bare": bare_run * stride, "tone": tone, "floor": floor_tone}

    def mid3(vals):
        v = sorted(vals)
        return (v[0], v[len(v) // 2], v[-1]) if v else (float("nan"),) * 3

    one = {"first": read(still1, "open"), "second": read(still, "open")}
    later, wall = read(still, "later"), read(still, "wall")
    for tag, r in one.items():
        lo, md, hi = mid3([p["long"] for p in r["puffs"]])
        ro, rm, rh = mid3([p["ratio"] for p in r["puffs"]])
        oo, om, oh = mid3([p["off"] for p in r["puffs"] if p["long"] >= 1.3])
        print(f"{who}: READ the {tag} look's dust (\"open\" against \"today\"): {int(r['dust'].sum())} px in {len(r['pieces'])} pieces of {PIECE} px or more, {len(r['puffs'])} of them of {PUFF} px or more (puffs); "
              f"the middle tone of its pixels ({int(r['tone'][0])}, {int(r['tone'][1])}, {int(r['tone'][2])}) on a floor of ({int(r['floor'][0])}, {int(r['floor'][1])}, {int(r['floor'][2])}); "
              f"a puff's long way against its broad way {lo:.2f} the least, {md:.2f} the middle one, {hi:.2f} the most; of those longer than broad by 1.3 or more, the long way off the path's by {oo:.0f}, {om:.0f}, {oh:.0f} degrees; "
              f"its farthest pixel {r['off']:.2f} L from a place of the path; {r['under']:.2f} of the path's places under dust, the longest bare stretch {r['bare']:.2f} L; "
              f"the puffs against their own floor {ro:.2f}:1, {rm:.2f}:1, {rh:.2f}:1; {sum(1 for p in r['puffs'] if p['paler'])} of {len(r['puffs'])} paler than their floor")
    sec = one["second"]
    if len(sec["puffs"]) < 3:
        raise SystemExit(f"{who}: fewer than three puffs are read from the second look")
    warm = sec["tone"][0] > sec["tone"][1] > sec["tone"][2]
    print(f"{who}: READ the second look's tone is warm (red over green over blue): {'yes' if warm else 'NO'}; the first look's: {'yes' if one['first']['tone'][0] > one['first']['tone'][1] > one['first']['tone'][2] else 'no'}")

    # The far end: the pieces by how far along the path they lie.
    by_quarter = []
    for q in range(4):
        got = [p["ratio"] for p in sec["pieces"] if q * n_open / 4 <= p["at"] < (q + 1) * n_open / 4 and clear[int(p["y"]), int(p["x"])]]
        by_quarter.append(float(np.mean(got)) if got else float("nan"))
    last = [p for p in sec["pieces"] if p["at"] >= n_open * 7 // 8]
    last_ratio = float(np.mean([p["ratio"] for p in last])) if last else float("nan")
    print(f"{who}: READ the ends thin: the pieces of dust against their own floor, by the quarter of the path they lie on, from the Runner to the far end: " + ", ".join(("none read" if v != v else f"{v:.2f}:1") for v in by_quarter)
          + f"; the last eighth {last_ratio:.2f}:1 ({len(last)} pieces)")

    # THE DUST LIES STILL.
    mid = path["open"][n_open // 2:n_open * 3 // 4]
    reach = float(np.sqrt(sec["dust"].sum() / max(1, len(sec["puffs"])) / np.pi)) * 2
    about = (cKDTree(mid).query(np.column_stack([xx.ravel(), yy.ravel()]), distance_upper_bound=reach)[0] < np.inf).reshape(h, w)
    for n in ("today", "later-today"):
        about &= ~ndimage.binary_dilation(body[n], iterations=3)
    moved_px = int((np.any(still["open"] != still["later"], axis=-1) & about).sum())
    dust_px = int((sec["dust"] & about).sum())
    print(f"{who}: READ the dust lies still: about {len(mid)} places from the trail's middle to three quarters of it ({int(about.sum())} px, no nearer the bodies' pictures than 3 px), \"open\" and \"later\" differ in {moved_px} px; {dust_px} px of dust lie there")
    if dust_px == 0:
        raise SystemExit(f"{who}: REFUSED: no dust lies about those places: the still proves nothing")
    if moved_px != 0:
        raise SystemExit(f"{who}: REFUSED: the dust does not lie still: {moved_px} px differ")

    # THE PALEST AND THE DARKEST PLACE: the second look's puffs by their own floor, clear of the body and the ends.
    inner = [p for p in sec["puffs"] if clear[int(p["y"]), int(p["x"])] and n_open // 8 <= p["at"] < n_open * 3 // 4] or sec["puffs"]
    pale = max(inner, key=lambda p: p["floor"])
    dark = min(inner, key=lambda p: p["floor"])
    print(f"{who}: READ the palest place: the puff at ({pale['x']:.0f}, {pale['y']:.0f}), its floor's luminance {pale['floor']:.3f}, the puff against it {pale['ratio']:.2f}:1; "
          f"the darkest place: the puff at ({dark['x']:.0f}, {dark['y']:.0f}), its floor's luminance {dark['floor']:.3f}, the puff against it {dark['ratio']:.2f}:1")
    if pale is dark:
        raise SystemExit(f"{who}: REFUSED: the palest and the darkest place are one")

    def ratio_at(stills, p):
        """The first look at a place: the pixels about it that differ from the bare still, against the bare."""
        x0, y0 = int(p["x"] - SPOT_W / 2), int(p["y"] - SPOT_H / 2)
        sl = (slice(max(0, y0), y0 + SPOT_H), slice(max(0, x0), x0 + SPOT_W))
        m = far(stills["open"][sl], stills["today"][sl])
        if not m.any():
            return float("nan")
        la, lb = float(lum(stills["open"][sl][m]).mean()), float(lum(stills["today"][sl][m]).mean())
        return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)

    def cut(points, bodies=()):
        s = ppl
        x0, y0 = points[:, 0].min() - MARGIN[0] * s, points[:, 1].min() - MARGIN[1] * s
        x1, y1 = points[:, 0].max() + MARGIN[2] * s, points[:, 1].max() + MARGIN[3] * s
        for m in bodies:
            ys, xs = np.nonzero(m)
            x0, y0, x1, y1 = min(x0, xs.min() - 8), min(y0, ys.min() - 8), max(x1, xs.max() + 8), max(y1, ys.max() + 8)
        return int(max(0, x0)), int(max(0, y0)), int(min(w, x1)), int(min(h, y1))

    box_a = cut(np.vstack([path["open"], path["later"], runner["open"][None, :]]), [body["today"], body["later-today"]])
    box_w = cut(np.vstack([path["wall"], runner["wall"][None, :]]), [body["wall-today"]])
    shown = [
        (still1, "open", box_a, "THE FIRST LOOK (not taken): grey-white round puffs"),
        (still, "today", box_a, "TODAY: no trail is handed: the ring, the Runner's stand-in"),
        (still, "open", box_a, "THE SECOND LOOK: the land's dust, drawn out along the path, thin at its far end"),
        (still, "later", box_a, f"THE SAME, {facts['later']['ridden']} strides of its Run later: the dust lies where it lay; the far end's puffs have thickened, new ones come faint"),
        (still, "wall", box_w, f"{facts['wall']['ridden']} strides in: the Runner on the wall, the trail along it"),
    ]

    end = path["open"][-8]
    spots = [
        (still1, "open", (pale["x"], pale["y"]), f"300%, THE PALEST PLACE, the first look ({ratio_at(still1, pale):.2f}:1)"),
        (still, "open", (pale["x"], pale["y"]), f"300%, THE PALEST PLACE, the second look ({pale['ratio']:.2f}:1)"),
        (still, "today", (pale["x"], pale["y"]), "300%, THE PALEST PLACE, no trail"),
        (still1, "open", end, "300%, THE FAR END, the first look: a puff comes whole"),
        (still1, "open", (dark["x"], dark["y"]), f"300%, THE DARKEST PLACE, the first look ({ratio_at(still1, dark):.2f}:1)"),
        (still, "open", (dark["x"], dark["y"]), f"300%, THE DARKEST PLACE, the second look ({dark['ratio']:.2f}:1)"),
        (still, "today", (dark["x"], dark["y"]), "300%, THE DARKEST PLACE, no trail"),
        (still, "open", end, "300%, THE FAR END, the second look: it thins to nothing"),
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
    f1 = one["first"]
    l1, m1, h1 = mid3([p["long"] for p in f1["puffs"]])
    l2, m2, h2 = mid3([p["long"] for p in sec["puffs"]])
    r1 = mid3([p["ratio"] for p in f1["puffs"]])
    r2 = mid3([p["ratio"] for p in sec["puffs"]])
    o2 = mid3([p["off"] for p in sec["puffs"] if p["long"] >= 1.3])
    say("READ FROM THESE STILLS (dev/trail2-sheet.py; a tool's figures, STATED)", bold, 0)
    say(f"The stills differ, each from each ({len(lines)} pairs of {len(ALL) + 1} stills, whole: the second look's {len(ALL)} and the first look's trail); the two looks are of one moment (the same places; their stills with no trail differ in no pixel by {NEAR} levels or more, in {any_px} by {most} of 255 at the most). "
        f"THE TONE, the middle one of the dust's pixels: the first look ({int(f1['tone'][0])}, {int(f1['tone'][1])}, {int(f1['tone'][2])}), the second ({int(sec['tone'][0])}, {int(sec['tone'][1])}, {int(sec['tone'][2])}), on a floor of ({int(sec['floor'][0])}, {int(sec['floor'][1])}, {int(sec['floor'][2])}). "
        f"THE SHAPE, a puff's long way against its broad way (the two main axes of a piece's pixels): the first look {l1:.2f} the least, {m1:.2f} the middle one, {h1:.2f} the most; the second {l2:.2f}, {m2:.2f}, {h2:.2f}; its long way off the path's at its place by {o2[0]:.0f}, {o2[1]:.0f}, {o2[2]:.0f} degrees. "
        f"NO PIXEL of it farther than {max(sec['off'], later['off'], wall['off']):.2f} L from a place of the path (the first look {f1['off']:.2f} L). UNDER DUST: {sec['under']:.2f} of the path's {n_open} places (the first look {f1['under']:.2f}); the longest bare stretch {max(sec['bare'], later['bare'], wall['bare']):.2f} L (the first look {f1['bare']:.2f} L). "
        f"HOW WELL THE FLOOR SHOWS A PUFF, its pixels against the same pixels with no trail: the first look {r1[0]:.2f}:1 the least, {r1[1]:.2f}:1 the middle one, {r1[2]:.2f}:1 the most; the second {r2[0]:.2f}:1, {r2[1]:.2f}:1, {r2[2]:.2f}:1. THE PALEST PLACE {pale['ratio']:.2f}:1 (the first look {ratio_at(still1, pale):.2f}:1), THE DARKEST {dark['ratio']:.2f}:1 (the first look {ratio_at(still1, dark):.2f}:1). "
        f"THE ENDS THIN: the pieces against their floor by the quarter of the path they lie on, from the Runner to the far end: " + ", ".join(("none read" if v != v else f"{v:.2f}:1") for v in by_quarter) + f"; the last eighth {last_ratio:.2f}:1. "
        f"THE DUST LIES STILL: about {len(mid)} places of the trail's middle, away from the bodies' pictures, the still and the still {facts['later']['ridden']} strides later differ in {moved_px} px ({dust_px} px of dust lie there).", small, 6)
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD FAULT (the painter's own list, kinds of kit/FAULTS.md)", bold, 0)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, 3)

    widths = [b[2] - b[0] for _, _, b, _ in shown]
    grid_w = sum(widths) + GUTTER * (len(shown) - 1)
    grid_h = max(b[3] - b[1] for _, _, b, _ in shown) + LABEL + GUTTER
    per = 4
    big_w = (SPOT_W * BIG + GUTTER) * per - GUTTER
    big_h = (SPOT_H * BIG + LABEL + GUTTER) * -(-len(spots) // per)
    left_w = max(grid_w, big_w)
    top = 44
    width_px = GUTTER * 3 + left_w + PANEL
    height = top + max(grid_h + big_h, ty + GUTTER)
    sheet = Image.new("RGB", (width_px, height), PAPER)
    pen = ImageDraw.Draw(sheet)
    pen.text((GUTTER, 12), arg(argv, "--title", f"The Fox's dust trail, the second look, {land}, {window}"), fill=INK, font=head)
    sheet.paste(panel.crop((0, 0, PANEL, ty)), (GUTTER * 2 + left_w, top))
    x = GUTTER
    for i, (src, n, b, words) in enumerate(shown):
        for k, part in enumerate(wrap(f"{i + 1}. {words}", small, b[2] - b[0])[:2]):
            pen.text((x, top + k * 16), part, fill=INK, font=small)
        sheet.paste(Image.fromarray(src[n][b[1]:b[3], b[0]:b[2]]), (x, top + LABEL))
        x += b[2] - b[0] + GUTTER
    for i, (src, n, p, words) in enumerate(spots):
        px, py = int(min(max(0, p[0] - SPOT_W / 2), w - SPOT_W)), int(min(max(0, p[1] - SPOT_H / 2), h - SPOT_H))
        x = GUTTER + (i % per) * (SPOT_W * BIG + GUTTER)
        y = top + grid_h + (i // per) * (SPOT_H * BIG + LABEL + GUTTER)
        for k, part in enumerate(wrap(words, small, SPOT_W * BIG)[:2]):
            pen.text((x, y + k * 16), part, fill=INK, font=small)
        sheet.paste(Image.fromarray(src[n][py:py + SPOT_H, px:px + SPOT_W]).resize((SPOT_W * BIG, SPOT_H * BIG), Image.NEAREST), (x, y + LABEL))
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    print(f"{who}: wrote {out}, {width_px} x {height}, {size} B")
    if size >= MOST_BYTES:
        os.remove(out)
        raise SystemExit(f"{who}: the sheet is {size} B, {MOST_BYTES} B or more: not kept")


if __name__ == "__main__":
    main(sys.argv[1:])
