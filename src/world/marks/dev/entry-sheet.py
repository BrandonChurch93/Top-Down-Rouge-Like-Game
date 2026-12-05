"""The entry marks of Call to Arms and Rookery Call: the measure and the sheet (Q6's proof; the lead's ruling of
Dec 5, 2026, 3:56 AM MT, point 3: "Each sheet on land 1's floor, wide and upright phone at 100 and 300 percent,
beside the plan's words for it and the approved picture where one shows it, with your own list of faults; TO ME
FIRST").

    python3 src/world/marks/dev/entry-sheet.py --dir <stills> --land <LA1> --window <wide|phoneUpright>
        --title <words> --faults <file> --out <out.png>

`<stills>` holds entry-still.mjs's files and its FACTS.json. `<file>` is the painter's own list of faults, a
line each, written on the sheet.

The sheet: each call's ring whole at two fifths of its size (for the lay alone: where the marks stand); at the page's own
size (100%) one mark of the Call to Arms as the game draws the call today, by hand plain, with the notch, the
notch turned in and out, and at the strike under a helper; the same mark at 300%, each pixel three across;
every mark of the ring at 300% with the notch not turned and turned in; the Rookery Call's the same way;
the whole window standing on the rider, as the game's camera does, at three tenths;
beside them the order, the plan's words, what is built and the measure. One window to a sheet.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED):
  - TODAY: whether the still with the marks in the role's bag and the still with none are one picture (then
    the game draws nothing of them);
  - the stills the sheet sets side by side differ, each from each (differ.py, `refuse_equal`);
  - the marks of a still: where it differs from the same moment with none handed, about each place the page
    says a mark lies (FACTS.json): how many are drawn, how broad each is, how far its middle lies from that
    place, and the share of its pixels beyond the ring wall (on the arena's band);
  - the notch: where a still with it differs from the same marks, turned alike, with none, about each mark:
    how many pixels, how broad, and the bearing of its middle from the mark's middle against the bearing of
    the ring's middle from there (0: it faces the ring's middle; 180: out through the wall); a notch that
    lies beyond the window's side is said to;
  - what a helper hides: the marks' pixels a strike's still shows under the bodies, of the same marks' in the
    tell;
  - the stand-in's body: where the still with it differs from the same with nobody, the largest piece.
A pixel "differs" where a channel is NEAR or more levels of 255 apart: the measure's own. It writes no sheet
where two stills it sets side by side are one, where a mark is not read at each place, or where the sheet is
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
# About a mark, in L: how far a mark's pixels are looked for; the cut at 100% (across, down); the place at 300%.
REACH_L = 0.75
CUT_L = (3.0, 2.2)
SPOT_L = 1.3
# The ring whole: at this share of the page's size, so far beyond the ring wall, in L. The window on the rider:
# the whole window at this share.
WHOLE = 0.4
BEYOND_L = 0.75
NEAR_VIEW = 0.3
INK = (232, 232, 228)
PAPER = (26, 26, 28)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
CALLS = (("arms", "Call to Arms", ("today", "bare", "nobody", "plain", "notch", "in", "in-plain", "out", "out-plain", "near", "live-in", "live-today")),
         ("rook", "Rookery Call", ("today", "bare", "nobody", "plain", "notch", "in", "in-plain", "near", "live-in", "live-today")))
# A notched still and the same marks with no notch: what differs between the two is the notch.
NOTCHED = (("notch", "plain"), ("in", "in-plain"), ("out", "out-plain"))
WORDS = [
    ("THE ORDER (the lead, Dec 5, 2026, 3:56 AM MT, point 3)",
     "\"build each of yours red first on a dev lay that hands the word by hand, a sheet each, IN THE ORDER A PLAYER MEETS THEM: ... the entry marks of Call to Arms and Rookery Call ... Each sheet on land 1's floor, wide and upright phone at 100 and 300 percent, beside the plan's words for it and the approved picture where one shows it, with your own list of faults; TO ME FIRST, each: I look before one is wired into the game.\""),
    ("THE PLAN'S WORDS (game-plan/ENEMIES-bosses.md; boss-cards/LA1-borderland-keep.md; LEAD-RULINGS.md; GAME-PLAN-settings.md; ENEMIES-lords.md)",
     "ENEMIES-bosses l.108: \"Helpers enter at least 2 L from the rider through the ring wall or on an entry mark: a dashed grey circle, not the danger colour, because it does not hurt\". l.490 (W1 Call to Arms, Tell): \"entry marks (dashed grey circles, not the danger colour) at four points of the ring, at least 2 L from the rider, for 1.0 s.\" l.492: \"Strike: up to four guards step in through the ring wall at the marks. No damage.\" l.453 (S3 Rookery Call, Tell): \"Shockwave ring from the Skylord, 0 to 3 L ... Edge markers show where the helpers will enter.\" l.455: \"Up to three Fliers enter at the edges\". LA1 card l.142: \"Dashed grey entry marks at four points of the ring\"; l.117: \"dashed grey entry marks for the Rookery Gargoyles\". LEAD-RULINGS l.219, LR162: \"The spawn mark has three separated arcs and a hollow lip notch.\" l.415, LR328 (10): the dashed entry mark and the neutral spawn mark name one mark, drawn as LR162 words it. Settings l.186: \"`FX9-4` spawn uses exactly three broad, separated arcs with a hollow arrival notch around the 0.70 L spawn circle\". ENEMIES-lords l.119: \"The arcs turn slowly in place.\""),
    ("NO APPROVED PICTURE SHOWS IT",
     "references/approved holds the danger marks (FX6) alone. A round-5 DRAFT (FX9-2, eight dashes) lies under references/drafts and is older than LR162 and LR328 (10): not laid here. The notch's shape is the round-6 fixture's (research/round6/tools/mark_paint.py l.375, l.376: \"Cut an arrival notch into the outer lip of one arc, not a fourth arc\")."),
    ("WHAT IS BUILT (src/world/marks/paint.ts, entryMark and entryNotched; numbers.ts, NOTCH, PICK 51; 9 tests of tests/world/marks/entry.test.ts, written before the paint)",
     "The entry mark is in the game since MARKS 6 as three whole arcs (graphite, a pale line inside), no fill, no countdown. NEW, asked by hand alone: (1) THE NOTCH: a V cut into the OUTER lip of ONE arc at its middle, a fifth of the arc's turn broad, 0.455 of the line's width deep (the fixture's polygon as shares of the mark's own line); the graphite runs whole under it (\"not a fourth arc\"); the pale line keeps the dark edge's width from its sides, dips under them and parts at the tip. Boxes alone: no new shape is asked of the sink. (2) THE TURN: the mark is turned about its middle by the item's angle; the scene hands nought today, so nothing of today turns. NOTHING IS WIRED: the game's own row wears the notch only on NOTCH.inGame, which is false until you have looked (a test holds that the game's picture is the three whole arcs till then)."),
    ("WHAT THE PAGE LAYS BY HAND, AND THE STAND-INS",
     "The scene lists the entry marks of a GIANT's Warcry Rally alone (src/scenes/level/model.ts, wallMarks: the keys marks, attack 'warcry', hazard of the boss module's bag). The Warlord's and the Skylord's lie in their roles' bags (own.warlord.marks, own.skylord.marks), which the scene does not read: TODAY THE GAME DRAWS NO ENTRY MARK OF EITHER CALL (the measure below). The page lays each call as its role lays it (the ring, the marks evenly round the wall from the role's aim, a mark nearer the rider than 2 L left out; the Rookery Call's Shockwave ring a danger mark in its tell) and hands each mark as the scene's wallMarks hands a giant's: a warning, the look entry, the rider's body radius by name. THE BOSS IN EVERY STILL IS A STAND-IN (land 1's pack holds no picture of the Skull-Banner Warchief nor of the Battlement Gargoyle): the pack's Giant Boar Raider and Giant Gargoyle Hound with a boss's radii. THE HELPERS at the strike are bodies of the pack laid by hand on the marks, not the roles' guards. The window looks at the ring's middle; in the game it follows the knight."),
    ("THE OFFER, a sheet's alone (dev/entry-hand.ts)",
     "The fixture's notch stands at one fixed bearing (down and to the right), the same on every mark of the ring. IN: each mark turned by hand so that its notch faces the ring's middle, the way the helper will step. OUT: so that it faces out through the wall, where the helper comes from. Either asks one thing of the scene: the mark's angle."),
    ("NOT HERE", "The guards' own bodies and their gold rim, the standard and its foot, the Fliers, the Skylord's and the Warlord's own bodies and poses, sound, MOTION (a mark that turns slowly: no clock is read), the LA4 V-fork sand ripples that run to the marks (LA4 l.157), the lords' spawn marks (ENEMIES-lords l.119: the same mark by LR328 (10); how they are handed is the scene's), a mark between the jambs of a gate (R115)."),
]


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def far(a, b):
    return np.any(np.abs(a.astype(np.int16) - b.astype(np.int16)) >= NEAR, axis=-1)


def main(argv):
    folder, land, window, out = arg(argv, "--dir"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--out")
    if not (folder and land and window and out):
        raise SystemExit(__doc__)
    who = f"entry sheet: {land} {window}"
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}
    names = [f"{c}-{n}" for c, _, shots in CALLS for n in shots]
    for n in names:
        if n not in facts:
            raise SystemExit(f"{who}: there is no still \"{n}\"")
    still = {n: np.array(Image.open(facts[n]["file"]).convert("RGB")) for n in names}
    h, w = still[names[0]].shape[:2]
    ppl = facts[names[0]]["pxPerL"]
    yy, xx = np.mgrid[0:h, 0:w]
    said = {}
    panel_lines = []

    def note(line):
        print(f"{who}: {line}")

    for c, call, shots in CALLS:
        f0 = facts[f"{c}-today"]
        mid = np.array([f0["middle"]["x"], f0["middle"]["y"]])
        places = [np.array([m["x"], m["y"]]) for m in f0["marks"]]
        ring_px = float(np.mean([np.hypot(*(p - mid)) for p in places]))
        for n in shots:
            fn = facts[f"{c}-{n}"]
            if n != "near" and (abs(fn["middle"]["x"] - mid[0]) > 0.01 or abs(fn["middle"]["y"] - mid[1]) > 0.01 or len(fn["marks"]) != len(places)):
                raise SystemExit(f"{who}: the ring of \"{c}-{n}\" lies elsewhere")
        # TODAY: the bag's marks against none.
        today_px = int(far(still[f"{c}-today"], still[f"{c}-bare"]).sum())
        same = np.array_equal(still[f"{c}-today"], still[f"{c}-bare"])
        note(f"READ today, {call}: the still with {len(places)} marks in the role's bag and the still with none " + ("are ONE PICTURE, pixel for pixel: the game draws nothing of them" if same else f"differ in {today_px} px"))
        # The stills set side by side differ.
        shown = [n for n in shots if n not in ("bare", "nobody", "in-plain", "out-plain")]
        lines = refuse_equal([(f"{c}-{n}", still[f"{c}-{n}"]) for n in shown], who)
        for line in lines:
            print(line)
        near = [np.hypot(xx - p[0], yy - p[1]) <= REACH_L * ppl for p in places]
        got = {"same": same, "today_px": today_px, "pairs": len(lines), "stills": len(shown), "marks": len(places), "ring_L": ring_px / ppl, "mid": mid, "places": places}
        # The marks of each still, read where it differs from the same moment with none handed.
        for n in shots:
            if n in ("today", "bare", "nobody", "live-today", "near"):
                continue
            base = "live-today" if n.startswith("live") else "today"
            m = far(still[f"{c}-{n}"], still[f"{c}-{base}"])
            rest = m.copy()
            per = []
            for k, (p, zone) in enumerate(zip(places, near)):
                mk = m & zone
                rest &= ~zone
                px = int(mk.sum())
                if px == 0:
                    raise SystemExit(f"{who}: REFUSED: no mark is read from \"{c}-{n}\" at place {k + 1}")
                ys, xs = np.nonzero(mk)
                beyond = float((np.hypot(xs - mid[0], ys - mid[1]) > ring_px).mean())
                per.append({"px": px, "w": (xs.max() - xs.min() + 1) / ppl, "h": (ys.max() - ys.min() + 1) / ppl,
                            "off": float(np.hypot((xs.max() + xs.min()) / 2 - p[0], (ys.max() + ys.min()) / 2 - p[1])) / ppl, "beyond": beyond, "mask": mk})
            got[n] = {"per": per, "stray": int(rest.sum())}
            note(f"READ the marks of \"{c}-{n}\" (against \"{c}-{base}\"): {len(per)} drawn; " + "; ".join(f"{k + 1}: {q['px']} px, {q['w']:.2f} L by {q['h']:.2f} L, its middle {q['off']:.2f} L from the page's place, {q['beyond']:.2f} of it beyond the ring wall" for k, q in enumerate(per)) + f"; {got[n]['stray']} px differ elsewhere")
        # The notch: where a notched still differs from the same marks, turned alike, with no notch.
        for n, plain in NOTCHED:
            if n not in shots:
                continue
            m = far(still[f"{c}-{n}"], still[f"{c}-{plain}"])
            per = []
            for k, (p, zone) in enumerate(zip(places, near)):
                mk = m & zone
                px = int(mk.sum())
                cut = min(p[0], p[1], w - 1 - p[0], h - 1 - p[1]) < REACH_L * ppl
                if px == 0 and not cut:
                    raise SystemExit(f"{who}: REFUSED: no notch is read from \"{c}-{n}\" at place {k + 1}")
                if px == 0:
                    per.append(None)
                    continue
                ys, xs = np.nonzero(mk)
                at = np.array([xs.mean(), ys.mean()])
                per.append({"px": px, "w": int(xs.max() - xs.min() + 1), "h": int(ys.max() - ys.min() + 1), "turn": turn(bearing(at - p) - bearing(mid - p)), "bearing": bearing(at - p)})
            got[f"{n}-read"] = per
            note(f"READ the notch of \"{c}-{n}\" (against \"{c}-{plain}\"): " + "; ".join(f"{k + 1}: BEYOND THE WINDOW'S SIDE, not drawn" if q is None else f"{k + 1}: {q['px']} px in a box {q['w']} px by {q['h']} px, at {q['bearing']:.0f} degrees from the mark's middle, {q['turn']:+.0f} from the bearing of the ring's middle" for k, q in enumerate(per)))
        # What a helper hides at the strike.
        hid = [got["live-in"]["per"][k]["px"] / got["in"]["per"][k]["px"] for k in range(len(places))]
        got["hid"] = hid
        note(f"READ what a helper hides, {call}: of each mark's pixels in the tell the strike's still shows " + ", ".join(f"{k + 1}: {v:.2f}" for k, v in enumerate(hid)))
        # The stand-in's body.
        m = far(still[f"{c}-today"], still[f"{c}-nobody"])
        lab, k = ndimage.label(m, structure=np.ones((3, 3)))
        if k == 0:
            raise SystemExit(f"{who}: no stand-in is read from \"{c}-today\"")
        sizes = ndimage.sum(m, lab, range(1, k + 1))
        big = lab == (int(np.argmax(sizes)) + 1)
        ys, xs = np.nonzero(big)
        got["body"] = {"w": (xs.max() - xs.min() + 1) / ppl, "h": (ys.max() - ys.min() + 1) / ppl, "low": (ys.max() - mid[1]) / ppl, "x": ((xs.max() + xs.min()) / 2 - mid[0]) / ppl}
        note(f"READ the stand-in of {call} (\"{c}-today\" against \"{c}-nobody\"): {got['body']['w']:.2f} L by {got['body']['h']:.2f} L, its lowest row {got['body']['low']:+.2f} L below the ring's middle, its middle {got['body']['x']:+.2f} L aside of it")
        # The window on the rider: which of the marks' places lie in it (the page's word of the places).
        fnr = facts[f"{c}-near"]
        got["in_view"] = [k + 1 for k, m in enumerate(fnr["marks"]) if REACH_L * ppl <= m["x"] <= w - REACH_L * ppl and REACH_L * ppl <= m["y"] <= h - REACH_L * ppl]
        note(f"READ the window on the rider (FACTS.json, the page's word of the places), {call}: of {len(places)} marks {len(got['in_view'])} lie whole in the window ({', '.join(str(k) for k in got['in_view']) or 'none'})")
        rider = (np.array([f0["rider"]["x"], f0["rider"]["y"]]) - mid) / ppl
        got["rider"] = rider
        got["nearest"] = min(float(np.hypot(*(p - mid) / ppl - rider)) for p in places)
        note(f"READ the lay (FACTS.json), {call}: {ppl:.2f} px to one L; the ring wall {got['ring_L']:.2f} L from its middle; the rider {np.hypot(*rider):.2f} L from it; the nearest mark {got['nearest']:.2f} L from the rider")
        said[c] = got

    # The mark the cuts look at: the one farthest from the window's sides (the same of every still of a call).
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
    say("READ FROM THESE STILLS (dev/entry-sheet.py; a tool's figures, STATED)", bold, 0)

    def today(g, call):
        return f"{call}: the still with {g['marks']} marks in the role's bag and the still with none " + ("are ONE PICTURE, pixel for pixel" if g["same"] else f"differ in {g['today_px']} px")

    def seen(per):
        return [q for q in per if q is not None]

    def span_n(a, r, key):
        v = [q[key] for g in (a, r) for n in ("notch-read", "in-read") for q in seen(g[n])]
        return f"{min(v)} to {max(v)}"

    def most_n(a, r, key):
        return max(q[key] for g in (a, r) for n in ("notch-read", "in-read") for q in seen(g[n]))

    def turns(per):
        return ", ".join("off the window" if q is None else f"{q['turn']:+.0f}" for q in per)

    def off(g, n):
        k = [str(i + 1) for i, q in enumerate(g[n]) if q is None]
        return "" if not k else f"; on mark {' and '.join(k)} it lies BEYOND THE WINDOW'S SIDE and is not drawn"

    def span(g, n, key):
        v = [q[key] for q in g[n]["per"]]
        return f"{min(v):.2f} to {max(v):.2f}"

    say(f"TODAY, {today(a, 'Call to Arms')}; {today(r, 'Rookery Call')}: the game draws nothing of them. The stills set side by side differ, each from each ({a['pairs']} pairs of {a['stills']} and {r['pairs']} of {r['stills']}, whole). "
        f"THE MARKS, where a still differs from the same moment with none handed: {a['marks']} and {r['marks']} drawn, each {span(a, 'plain', 'w')} L across (Call to Arms, plain), its middle no farther than {max(q['off'] for g in (a, r) for n in ('plain', 'notch', 'in') for q in g[n]['per']):.2f} L from the place the page names; {span(a, 'plain', 'beyond')} of a mark's pixels lie beyond the ring wall, on the arena's band and outside it. "
        f"THE NOTCH (a still with it against the same marks with none): {span_n(a, r, 'px')} px differ, in a box of at most {most_n(a, r, 'w')} px by {most_n(a, r, 'h')} px at 100%. NOT TURNED it lies at {min(q['bearing'] for q in seen(a['notch-read'])):.0f} to {max(q['bearing'] for q in seen(a['notch-read'])):.0f} degrees from the mark's middle on every mark (3 o'clock is 0, clockwise){off(a, 'notch-read')}. "
        f"THE TURN: the notch's bearing less the bearing of the ring's middle from the mark, IN: {turns(a['in-read'])} degrees (Call to Arms), {turns(r['in-read'])} (Rookery Call); OUT: {turns(a['out-read'])}. "
        f"WHAT A HELPER HIDES at the strike: of each mark's pixels the still shows {', '.join(f'{v:.2f}' for v in a['hid'])} (Call to Arms), {', '.join(f'{v:.2f}' for v in r['hid'])} (Rookery Call). "
        f"THE STAND-INS, read from the picture: {a['body']['w']:.2f} L by {a['body']['h']:.2f} L (Call to Arms), {r['body']['w']:.2f} L by {r['body']['h']:.2f} L (Rookery Call), each on the ring's middle. "
        f"THE WINDOW ON THE RIDER (the page's word of the places): {len(a['in_view'])} of {a['marks']} marks lie whole in it (Call to Arms), {len(r['in_view'])} of {r['marks']} (Rookery Call). "
        f"THE LAY (the page's word): the ring wall {a['ring_L']:.2f} L from its middle; the rider {np.hypot(*a['rider']):.2f} L from it, the nearest mark {a['nearest']:.2f} L from him.", small, 6)
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD FAULT (the painter's own list, kinds of kit/FAULTS.md)", bold, 0)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, 3)

    cw, ch = int(CUT_L[0] * ppl), int(CUT_L[1] * ppl)
    spot = int(round(SPOT_L * ppl))
    cell = spot * BIG

    def cut_of(n, p, bw, bh):
        x0 = int(min(max(0, p[0] - bw / 2), w - bw))
        y0 = int(min(max(0, p[1] - bh / 2), h - bh))
        return Image.fromarray(still[n][y0:y0 + bh, x0:x0 + bw])

    def whole(c, n):
        g = said[c]
        half = g["ring_L"] * ppl + BEYOND_L * ppl
        x0, y0 = int(max(0, g["mid"][0] - half)), int(max(0, g["mid"][1] - half))
        x1, y1 = int(min(w, g["mid"][0] + half)), int(min(h, g["mid"][1] + half))
        im = Image.fromarray(still[n][y0:y1, x0:x1])
        return im.resize((int(im.width * WHOLE), int(im.height * WHOLE)), Image.LANCZOS)

    ka, kr = pick("arms"), pick("rook")
    pa, pr = a["places"][ka], r["places"][kr]
    # The rows: (kind, cells); a cell is (picture, words).
    rows = []
    rows.append(("100", [
        (cut_of("arms-today", pa, cw, ch), "CALL TO ARMS, TODAY: half the tell run; no mark is drawn"),
        (cut_of("arms-plain", pa, cw, ch), f"BY HAND, plain: mark {ka + 1} of {a['marks']}, the three whole arcs"),
        (cut_of("arms-notch", pa, cw, ch), "BY HAND, the NOTCH, not turned (as the scene would hand it)"),
        (cut_of("arms-in", pa, cw, ch), "THE OFFER: the notch turned IN, to the ring's middle"),
        (cut_of("arms-out", pa, cw, ch), "THE OFFER: turned OUT, through the wall"),
        (cut_of("arms-live-in", pa, cw, ch), "THE STRIKE: a helper of the pack on the mark (IN)"),
    ]))
    rows.append(("300", [
        (cut_of("arms-today", pa, spot, spot).resize((cell, cell), Image.NEAREST), "300%: today, no mark"),
        (cut_of("arms-plain", pa, spot, spot).resize((cell, cell), Image.NEAREST), "300%: plain"),
        (cut_of("arms-notch", pa, spot, spot).resize((cell, cell), Image.NEAREST), "300%: the notch, not turned"),
        (cut_of("arms-in", pa, spot, spot).resize((cell, cell), Image.NEAREST), "300%: THE OFFER, turned IN"),
        (cut_of("arms-out", pa, spot, spot).resize((cell, cell), Image.NEAREST), "300%: THE OFFER, turned OUT"),
        (cut_of("arms-live-in", pa, spot, spot).resize((cell, cell), Image.NEAREST), f"300%: the strike, a helper on it ({a['hid'][ka]:.2f} of the mark shows)"),
    ]))
    others = [k for k in range(a["marks"]) if k != ka]

    def cut_by(p):
        """Said of a mark the window's side cuts: the place at 300% is then moved into the window."""
        return " (CUT BY THE WINDOW'S SIDE)" if min(p[0], p[1], w - 1 - p[0], h - 1 - p[1]) < spot / 2 else ""

    rows.append(("300", [(cut_of("arms-notch", a["places"][k], spot, spot).resize((cell, cell), Image.NEAREST), f"300%: mark {k + 1}, the notch not turned{cut_by(a['places'][k])}") for k in others]
                 + [(cut_of("arms-in", a["places"][k], spot, spot).resize((cell, cell), Image.NEAREST), f"300%: mark {k + 1}, THE OFFER, turned IN{cut_by(a['places'][k])}") for k in others]))
    rows.append(("100", [
        (cut_of("rook-today", pr, cw, ch), "ROOKERY CALL, TODAY: half the tell run; no mark is drawn"),
        (cut_of("rook-plain", pr, cw, ch), f"BY HAND, plain: mark {kr + 1} of {r['marks']}"),
        (cut_of("rook-notch", pr, cw, ch), "BY HAND, the NOTCH, not turned"),
        (cut_of("rook-in", pr, cw, ch), "THE OFFER: turned IN"),
        (cut_of("rook-live-in", pr, cw, ch), "THE STRIKE: a helper of the pack on the mark (IN)"),
    ]))
    rows.append(("300", [
        (cut_of("rook-plain", pr, spot, spot).resize((cell, cell), Image.NEAREST), "300%: Rookery Call, plain"),
        (cut_of("rook-notch", pr, spot, spot).resize((cell, cell), Image.NEAREST), "300%: the notch, not turned"),
        (cut_of("rook-in", pr, spot, spot).resize((cell, cell), Image.NEAREST), "300%: THE OFFER, turned IN"),
        (cut_of("rook-live-in", pr, spot, spot).resize((cell, cell), Image.NEAREST), f"300%: the strike, a helper on it ({r['hid'][kr]:.2f} shows)"),
    ]))
    def near_view(c):
        im = Image.fromarray(still[f"{c}-near"])
        return im.resize((int(w * NEAR_VIEW), int(h * NEAR_VIEW)), Image.LANCZOS)

    wholes = [(whole("arms", "arms-in"), f"THE LAY at {WHOLE * 100:.0f}%: CALL TO ARMS, the ring whole, the notches turned IN. The body at its middle is a STAND-IN."),
              (whole("rook", "rook-notch"), f"THE LAY at {WHOLE * 100:.0f}%: ROOKERY CALL, the notches not turned; the red ring is the shriek's danger mark. The body is a STAND-IN."),
              (near_view("arms"), f"THE WINDOW ON THE RIDER at {NEAR_VIEW * 100:.0f}%, as the game's camera stands: Call to Arms, {len(a['in_view'])} of {a['marks']} marks whole in it"),
              (near_view("rook"), f"THE WINDOW ON THE RIDER at {NEAR_VIEW * 100:.0f}%: Rookery Call, {len(r['in_view'])} of {r['marks']} marks whole in it")]

    def width_of(cells):
        return sum(im.width for im, _ in cells) + GUTTER * (len(cells) - 1)

    grid_w = max(max(width_of(cells) for _, cells in rows), width_of(wholes))
    top = 44
    y = top
    lay = []
    for cells in [wholes] + [cells for _, cells in rows]:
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
    pen.text((GUTTER, 12), arg(argv, "--title", f"The entry marks, {land}, {window}"), fill=INK, font=head)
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


def bearing(v):
    """The bearing of a way on the screen in degrees: 3 o'clock is 0, clockwise (y runs down)."""
    return math.degrees(math.atan2(v[1], v[0])) % 360


def turn(d):
    """An angle in degrees brought into -180 to 180."""
    return (d + 180) % 360 - 180


if __name__ == "__main__":
    main(sys.argv[1:])
