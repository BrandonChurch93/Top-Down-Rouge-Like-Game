"""The falling block's growing shadow: the measure and the sheet (Q6's proof; the lead's ruling of Dec 5,
2026, 3:56 AM MT, point 3: "Each sheet on land 1's floor, wide and upright phone at 100 and 300 percent, beside
the plan's words for it and the approved picture where one shows it, with your own list of faults; TO ME FIRST").

    python3 src/world/marks/dev/block-sheet.py --dir <stills> --land <LA1> --window <wide|phoneUpright>
        --title <words> --faults <file> --out <out.png> [--approved <picture> --approved-box <x0,y0,x1,y1>]

`<stills>` holds block-still.mjs's files and its FACTS.json. `<file>` is the painter's own list of faults, a
line each, written on the sheet. `--approved`: the plan's approved picture that shows the thing, and the box
of it laid on the sheet (at the share of its size the panel allows; the sheet says which).

The sheet: at the page's own size (100%), each cut to the ring and the rider's way out of it: the tell at five
shares and the strike as built; under them the tell with no word (today), the two things that are a sheet's
alone (the shadow under the wash; the offer of a deeper one), the rider who stays, the Skylord's stand-in
aloft, bodies of the pack; under them the ring's middle at 300%, each pixel three across; beside them the
order, the plan's words, the approved picture, what is built and the measure. One window to a sheet.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), a tool's
figures (STATED):
  - the stills differ, each from each (differ.py, `refuse_equal`): EVERY still of the window;
  - the shadow of a moment: where the still with the word and the same moment with none differ; how broad
    it is each way, how far its middle lies from the ring's middle (FACTS.json: where the page says it lies
    on the screen), and how well it shows: the contrast (the luminance of sRGB, as WCAG reckons it) of the
    pixels about the ring's middle against the same pixels of the moment with no word. The tool writes no
    sheet where the shadow does not grow from each share to the next it shows whole;
  - what a body hides of it: the shadow's pixels a still with a body over it still shows, as a share of the
    same moment's with no body there;
  - the stand-in's body, read from the picture: where the still with it and no word differs from the same
    moment without it, the largest piece of that, and how far its lowest middle lies from the ring's middle.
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

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal  # noqa: E402

NEAR = 4
MOST_BYTES = 3_000_000
GUTTER = 12
LABEL = 36
BIG = 3
PANEL = 640
PANEL_MOST = 3600
# The cut about the ring's middle, in L: toward the rider's way out, and every other way.
OUT, ROUND, TALL = 2.7, 1.85, 2.25
# A place at 300%: so many L across, about the ring's middle.
SPOT_L = 1.45
# The heart of a shadow: the pixels no farther from the ring's middle than this, in L (the measure's own).
HEART_L = 0.1
INK = (232, 232, 228)
PAPER = (26, 26, 28)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# Each still that wears a shadow, and the same moment with none.
BARE = {
    "t00": "today00", "t25": "today25", "t50": "today50", "t75": "today75", "t95": "today95", "live": "today-live",
    "under50": "today50", "under95": "today95", "deeper25": "today25", "deeper50": "today50", "deeper95": "today95",
    "stays50": "stays-today50", "stays95": "stays-today95", "hover50": "hover-today50", "hover95": "hover-today95",
    "deeper-hover95": "hover-today95",
}
ALL = sorted(set(BARE) | set(BARE.values()) | {"bodies75"})
GROWS = ["t25", "t50", "t75", "t95"]
WORDS = [
    ("THE ORDER (the lead, Dec 5, 2026, 3:56 AM MT, point 3)",
     "\"build each of yours red first on a dev lay that hands the word by hand, a sheet each, IN THE ORDER A PLAYER MEETS THEM: ... the falling block's growing shadow (level 4) ... Each sheet on land 1's floor, wide and upright phone at 100 and 300 percent, beside the plan's words for it and the approved picture where one shows it, with your own list of faults; TO ME FIRST, each: I look before one is wired into the game.\""),
    ("THE PLAN'S WORDS (game-plan/ENEMIES-bosses.md, card S2 Block Drop; boss-cards/LA1-borderland-keep.md; BALANCE-feel.md)",
     "l.442: \"Tell: Landing ring of radius 1.6 L at the rider's position; the block's shadow grows inside it as the fill closes, 1.0 s.\" l.443: \"Wind-up, 1.0 s: it flies to above the rider, hovers with heavy wingbeats, and lifts the block in both claws.\" l.444: \"Strike, 0.15 s: the block lands. Heavy. The block stays where it fell as a solid obstacle 1 L across for 6.0 s\". l.446: \"Also to be drawn: the block on the ground and the block crumbling away.\" LA1 card l.116: \"Landing ring FX6-6 with the block's shadow growing inside it\". BALANCE-feel l.216: \"Contact shadow: neutral sRGB `#101112`, ellipse `0.75 L x 0.24 L` ... opacity up to 35%, feathering to zero over `0.052 L`\"."),
    ("WHAT IS BUILT (src/world/marks/paint.ts, shadeOf and blockShade; numbers.ts, DROP, PICK 49 and 50; 12 tests of tests/world/marks/block.test.ts, written before the paint)",
     "On the tell of a whole round danger mark whose item says the word `block`: a ROUND SOFT SHADE about the ring's middle, in the game's contact shadow's colour, strength and feather BY THE DATA'S NAMES. It grows straight with the tell's own share from 0.3 of the block's footprint to the footprint (\"1 L across\", by the card's name) and darkens from half the contact shadow's strength to the whole of it; in the strike it lies whole. It lies ON THE WASH AND UNDER EVERY LINE of the mark: the front, both edges and the pale line above the bodies are the mark's own, part for part (tests). Discs alone (four, one in another: the soft rim): no new shape is asked of the sink as it grows. It reads no clock; no word, a ring, a lane, a wedge: the mark as today. PICKS: round, not the contact shadow's flat ellipse (the ground is not foreshortened: the ring is a circle, and at the tell's end the shade is the ground the block stands solid on); the first size 0.3, the first strength 0.5, four steps; on the wash."),
    ("WHAT THE PAGE LAYS BY HAND, AND THE STAND-IN",
     "The ring is card S2's by the names the role reads (src/sim/boss/skylord.ts, drop), laid where the rider stood at the lock; THE WORD IS WRITTEN BY HAND (no builder writes it; nothing is wired). The rider rides out to one side at his own speed by name, or stays. Land 1's pack holds no picture of the Battlement Gargoyle: THE BODY ALOFT IN STILL 11 AND IN PLACES 10 AND 11 IS A STAND-IN, the pack's Giant Gargoyle Hound with a boss's radii, laid aloft (pose `air`) on the ring's middle, where the role's goal is; the scene draws it at that place on the ground."),
    ("TWO THINGS HERE ARE A SHEET'S ALONE, nothing of the game (dev/block-under.ts)",
     "UNDER THE WASH (still 8): the same parts, the shade handed first: nothing of the mark is shaded then, and the wash hides most of it. THE OFFER (still 9 and the places marked): the shade's most strength 1.8 times the contact shadow's (63 percent in place of the plan's 35), after the approved picture's blot; all else as built."),
    ("NOT HERE", "The block itself in the air, on the ground and crumbling (l.446 \"to be drawn\"; things in flight are the effects' painter's), the Skylord's own body and its wingbeats, the sound, MOTION, a first loop's longer tell (the shade follows the tell's share), the other lands' long log and rolling drum (their footprint is not round: not built), the kegs' shadows of the Bombardier's lob (ENEMIES-bosses.md l.375: a question)."),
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


def ratio(a, b):
    la, lb = float(lum(a).mean()), float(lum(b).mean())
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def shows(s):
    """How well a shadow's heart shows, in words: its contrast, or that a body stands on it."""
    return f"{s['ratio']:.2f}:1" if s["heart"] >= 0.5 else "its heart under a body"


def main(argv):
    folder, land, window, out = arg(argv, "--dir"), arg(argv, "--land"), arg(argv, "--window"), arg(argv, "--out")
    if not (folder and land and window and out):
        raise SystemExit(__doc__)
    who = f"block sheet: {land} {window}"
    facts = {s["shot"]: s for s in json.load(open(os.path.join(folder, "FACTS.json")))["stills"] if s["land"] == land and s["window"] == window}
    for n in ALL:
        if n not in facts:
            raise SystemExit(f"{who}: there is no still \"{n}\"")
    still = {n: np.array(Image.open(facts[n]["file"]).convert("RGB")) for n in ALL}
    h, w = still["t50"].shape[:2]
    ppl = facts["t50"]["pxPerL"]
    mid = np.array([facts["t50"]["middle"]["x"], facts["t50"]["middle"]["y"]])
    for n in ALL:
        if abs(facts[n]["middle"]["x"] - mid[0]) > 0.01 or abs(facts[n]["middle"]["y"] - mid[1]) > 0.01:
            raise SystemExit(f"{who}: the ring of \"{n}\" lies elsewhere")
    lines = refuse_equal([(n, still[n]) for n in ALL], who)
    for line in lines:
        print(line)
    wide = w >= h
    yy, xx = np.mgrid[0:h, 0:w]
    from_mid = np.hypot(xx - mid[0], yy - mid[1]) / ppl
    heart = from_mid <= HEART_L

    # The shadow of each moment: what differs from the same moment with no word.
    said = {}
    for n, b in BARE.items():
        m = far(still[n], still[b])
        px = int(m.sum())
        if px == 0:
            raise SystemExit(f"{who}: REFUSED: no shadow is read from \"{n}\" against \"{b}\"")
        ys, xs = np.nonzero(m)
        seen = heart & m
        said[n] = {
            "mask": m, "px": px, "wide": (xs.max() - xs.min() + 1) / ppl, "high": (ys.max() - ys.min() + 1) / ppl,
            "off": float(np.hypot(xs.mean() - mid[0], ys.mean() - mid[1])) / ppl, "reach": float(from_mid[m].max()),
            # The heart: the pixels about the ring's middle that the shadow shows on (a body may hide some).
            "ratio": ratio(still[b][seen], still[n][seen]) if seen.any() else 0.0, "heart": float(seen.sum()) / float(heart.sum()),
        }
        s = said[n]
        print(f"{who}: READ the shadow of \"{n}\" (against \"{b}\"): {px} px, {s['wide']:.2f} L by {s['high']:.2f} L, its middle {s['off']:.2f} L from the ring's middle, its farthest pixel {s['reach']:.2f} L from it; "
              f"about the ring's middle ({HEART_L} L, {s['heart']:.2f} of it showing) {s['ratio']:.2f}:1 against the same pixels with no word")
    for a, b in zip(GROWS, GROWS[1:]):
        darker = said[b]["ratio"] > said[a]["ratio"] or said[a]["heart"] < 0.5 or said[b]["heart"] < 0.5
        if not (said[b]["wide"] > said[a]["wide"] and said[b]["px"] > said[a]["px"] and darker):
            raise SystemExit(f"{who}: REFUSED: the shadow does not grow and darken from \"{a}\" to \"{b}\"")
    if said["live"]["px"] < said["t95"]["px"]:
        raise SystemExit(f"{who}: REFUSED: the strike's shadow is smaller than the tell's last")
    print(f"{who}: READ the growth: {', '.join(f'{n} {said[n]['wide']:.2f} L across, {shows(said[n])}' for n in GROWS + ['live'])}; no pixel of any shadow farther than {max(s['reach'] for s in said.values()):.2f} L from the ring's middle")

    # What a body hides: the shadow's pixels a still with a body over it shows, of the same moment's with none there.
    hidden = {}
    for n, whole in (("t00", None), ("stays50", "t50"), ("stays95", "t95"), ("hover50", "t50"), ("hover95", "t95"), ("deeper-hover95", "deeper95")):
        if whole is None:
            continue
        hidden[n] = said[n]["px"] / said[whole]["px"]
        print(f"{who}: READ what a body hides: \"{n}\" shows {said[n]['px']} px of shadow, {hidden[n]:.2f} of the {said[whole]['px']} px of \"{whole}\"")

    # The stand-in's body, read from the picture.
    body = {}
    for n, b in (("hover-today50", "today50"), ("hover-today95", "today95")):
        m = far(still[n], still[b])
        lab, k = ndimage.label(m, structure=np.ones((3, 3)))
        if k == 0:
            raise SystemExit(f"{who}: no stand-in is read from \"{n}\"")
        sizes = ndimage.sum(m, lab, range(1, k + 1))
        big = lab == (int(np.argmax(sizes)) + 1)
        ys, xs = np.nonzero(big)
        low = ys.max()
        foot = np.array([xs[ys >= low - 2].mean(), float(low)])
        body[n] = {"px": int(big.sum()), "w": (xs.max() - xs.min() + 1) / ppl, "h": (ys.max() - ys.min() + 1) / ppl, "from": (foot - mid) / ppl, "top": (ys.min() - mid[1]) / ppl}
        print(f"{who}: READ the stand-in's body in \"{n}\": {body[n]['px']} px, {body[n]['w']:.2f} L by {body[n]['h']:.2f} L; its lowest middle {body[n]['from'][0]:+.2f} L, {body[n]['from'][1]:+.2f} L from the ring's middle, its top {body[n]['top']:+.2f} L")
    rider = (np.array([facts["t50"]["rider"]["x"], facts["t50"]["rider"]["y"]]) - mid) / ppl
    print(f"{who}: READ the lay (FACTS.json): {ppl:.2f} px to one L; at t50 the rider's place lies {rider[0]:+.2f} L, {rider[1]:+.2f} L from the ring's middle")

    # The approved picture, a rough read: its darkest pixels in the box's middle against the middle's median.
    approved = arg(argv, "--approved")
    appr = None
    if approved:
        box = tuple(int(v) for v in arg(argv, "--approved-box").split(","))
        appr = Image.open(approved).convert("RGB").crop(box)
        inner = tuple(int(v) for v in arg(argv, "--approved-ring").split(","))
        reg = np.array(Image.open(approved).convert("RGB").crop(inner))
        ll = lum(reg)
        dark = ll < np.percentile(ll, 6)
        a_ratio = (float(np.median(ll)) + 0.05) / (float(ll[dark].mean()) + 0.05)
        print(f"{who}: READ the approved picture, roughly ({os.path.basename(approved)}, the box {inner} inside its ring): its darkest 6 in 100 pixels {a_ratio:.2f}:1 against the median of the box")

    # The cuts: about the ring, longer toward the rider's way out.
    s = ppl
    if wide:
        cut = (int(max(0, mid[0] - ROUND * s)), int(max(0, mid[1] - ROUND * s)), int(min(w, mid[0] + OUT * s)), int(min(h, mid[1] + ROUND * s)))
    else:
        # The upright phone draws more pixels to one L: its cut reaches less far below, to stay under the weight a proof may have.
        cut = (int(max(0, mid[0] - ROUND * s)), int(max(0, mid[1] - ROUND * s)), int(min(w, mid[0] + ROUND * s)), int(min(h, mid[1] + TALL * s)))
    way = "to the right" if wide else "down the screen"
    rows = [[
        ("t00", "THE LOCK: the tell's first frame, the ring about the rider"),
        ("t25", f"a quarter of the tell run: the rider rides out {way}"),
        ("t50", "half run"),
        ("t75", "three quarters run"),
        ("t95", "the tell's last frames"),
        ("live", "THE STRIKE's first tick: the block lands (its picture is not here)"),
    ], [
        ("today50", "TODAY, half run: no word on the ring"),
        ("under50", "A SHEET'S ALONE: the shade UNDER the wash, half run"),
        ("deeper50", "A SHEET'S ALONE, THE OFFER: a deeper shade, half run"),
        ("stays50", "the rider STAYS where the ring locked on him, half run"),
        ("hover95", "the Skylord's STAND-IN aloft on the ring's middle, the tell's last frames"),
        ("bodies75", "three bodies of the pack, three quarters run"),
    ]]
    spot = int(round(SPOT_L * ppl))
    spots = [
        ("t25", f"300%: a quarter run ({shows(said['t25'])})"),
        ("t50", f"300%: half run ({shows(said['t50'])})"),
        ("t95", f"300%: the last frames ({shows(said['t95'])})"),
        ("live", f"300%: the strike ({shows(said['live'])})"),
        ("today50", "300%: TODAY, half run: no shade"),
        ("under95", f"300%: UNDER THE WASH, the last frames ({shows(said['under95'])})"),
        ("deeper25", f"300%: THE OFFER, a quarter run ({shows(said['deeper25'])})"),
        ("deeper95", f"300%: THE OFFER, the last frames ({shows(said['deeper95'])})"),
        ("stays95", f"300%: the rider stays, the last frames ({hidden['stays95']:.2f} of the shade shows)"),
        ("hover95", f"300%: the STAND-IN over it ({hidden['hover95']:.2f} of the shade shows)"),
        ("deeper-hover95", f"300%: THE OFFER under the STAND-IN ({hidden['deeper-hover95']:.2f} shows)"),
        ("t00", "300%: the lock: the shade under the rider"),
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

    for where, words in WORDS[:2]:
        say(where, bold, 0)
        say(words, small, 6)
    if appr is not None:
        share = min(1.0, PANEL / appr.width, 300 / appr.height)
        shown = appr.resize((int(appr.width * share), int(appr.height * share)), Image.LANCZOS)
        say(f"THE APPROVED PICTURE (references/approved, {arg(argv, '--approved-name', 'FX6-6_m2')}, \"Danger mark, airdrop ring\"; a cut of it at {share * 100:.0f} percent)", bold, 0)
        panel.paste(shown, (0, ty + 2))
        ty += shown.height + 8
        say(f"It shows the ring, a DARK BLOT ON THE WASH at its middle with every line of the ring whole over it, and the Skylord drawn LIFTED above the ring, clear of the blot. The picture's ground is foreshortened (its ring is an ellipse); the game's is not. A rough read of it: the blot {a_ratio:.2f}:1 against the wash about it. FX6-6_m3 and FX6-7_m2 show the same blot (read by me, not laid here).", small, 6)
    for where, words in WORDS[2:]:
        say(where, bold, 0)
        say(words, small, 6)
    say("READ FROM THESE STILLS (dev/block-sheet.py; a tool's figures, STATED)", bold, 0)
    say(f"The stills differ, each from each ({len(lines)} pairs of {len(ALL)} stills, whole). THE SHADE, where a still and the same moment with no word differ: "
        + "; ".join(f"{name} {said[n]['wide']:.2f} L across, {shows(said[n])}" for n, name in (("t25", "a quarter run"), ("t50", "half"), ("t75", "three quarters"), ("t95", "the last frames"), ("live", "the strike")))
        + f" (its heart against the same pixels with no word); round to {abs(said['t95']['wide'] - said['t95']['high']):.2f} L, its middle {said['t95']['off']:.2f} L from the ring's middle; no pixel of it farther than {max(said[n]['reach'] for n in ('t25', 't50', 't75', 't95')):.2f} L from that middle in the tell: all else of the mark is one picture with and without the word. In the strike's two stills the shade lies {said['live']['off']:.2f} L aside of the place the page names, as broad as said: the whole picture of a strike's first tick lies aside (the scene shakes the picture at a boss's strike: src/scenes/level/model.ts l.851, read in the code, not measured by turning it off). "
        f"UNDER THE WASH: {shows(said['under50'])} half run, {shows(said['under95'])} at the last. THE OFFER: {shows(said['deeper25'])} a quarter run, {shows(said['deeper50'])} half, {shows(said['deeper95'])} at the last. "
        f"WHAT A BODY HIDES: the rider who stays shows {hidden['stays50']:.2f} of the shade half run and {hidden['stays95']:.2f} at the last; the stand-in aloft {hidden['hover50']:.2f} and {hidden['hover95']:.2f}. "
        f"THE STAND-IN, read from the picture: {body['hover-today50']['w']:.2f} L by {body['hover-today50']['h']:.2f} L, its lowest middle {body['hover-today50']['from'][0]:+.2f} L, {body['hover-today50']['from'][1]:+.2f} L from the ring's middle. "
        f"THE RIDER half run: {np.hypot(*rider):.2f} L from the ring's middle (the page's word).", small, 6)
    faults = arg(argv, "--faults")
    if faults:
        say("WHAT A FRESH EYE WOULD FAULT (the painter's own list, kinds of kit/FAULTS.md)", bold, 0)
        for line in open(faults).read().splitlines():
            if line.strip():
                say(line.strip(), small, 3)

    cw, ch = cut[2] - cut[0], cut[3] - cut[1]
    per_row = max(len(r) for r in rows)
    grid_w = per_row * cw + GUTTER * (per_row - 1)
    grid_h = (ch + LABEL + GUTTER) * len(rows)
    per = max(1, min(len(spots), (grid_w + GUTTER) // (spot * BIG + GUTTER)))
    big_h = (spot * BIG + LABEL + GUTTER) * -(-len(spots) // per)
    top = 44
    width_px = GUTTER * 3 + grid_w + PANEL
    height = top + max(grid_h + big_h, ty + GUTTER)
    sheet = Image.new("RGB", (width_px, height), PAPER)
    pen = ImageDraw.Draw(sheet)
    pen.text((GUTTER, 12), arg(argv, "--title", f"The falling block's shadow, {land}, {window}"), fill=INK, font=head)
    sheet.paste(panel.crop((0, 0, PANEL, ty)), (GUTTER * 2 + grid_w, top))
    k = 0
    for j, row in enumerate(rows):
        for i, (n, words) in enumerate(row):
            k += 1
            x = GUTTER + i * (cw + GUTTER)
            y = top + j * (ch + LABEL + GUTTER)
            for q, part in enumerate(wrap(f"{k}. {words}", small, cw)[:2]):
                pen.text((x, y + q * 16), part, fill=INK, font=small)
            sheet.paste(Image.fromarray(still[n][cut[1]:cut[3], cut[0]:cut[2]]), (x, y + LABEL))
    px0, py0 = int(mid[0] - spot / 2), int(mid[1] - spot / 2)
    for i, (n, words) in enumerate(spots):
        x = GUTTER + (i % per) * (spot * BIG + GUTTER)
        y = top + grid_h + (i // per) * (spot * BIG + LABEL + GUTTER)
        for q, part in enumerate(wrap(f"Place {i + 1}, {words}", small, spot * BIG)[:2]):
            pen.text((x, y + q * 16), part, fill=INK, font=small)
        sheet.paste(Image.fromarray(still[n][py0:py0 + spot, px0:px0 + spot]).resize((spot * BIG, spot * BIG), Image.NEAREST), (x, y + LABEL))
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    print(f"{who}: wrote {out}, {width_px} x {height}, {size} B")
    if size >= MOST_BYTES:
        os.remove(out)
        raise SystemExit(f"{who}: the sheet is {size} B, {MOST_BYTES} B or more: not kept")


if __name__ == "__main__":
    main(sys.argv[1:])
