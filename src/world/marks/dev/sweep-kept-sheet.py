"""THE STRIKE OF A SWEPT CONE THAT KEEPS THE TELL'S FILL: the sheet of the lead's look (Q6's proof; the lead's
order of Dec 6, 2026, 3:19 PM MT: "a cure on a dev lay, red first, a sheet to me first ...: the part swept
takes the live colour at full, the rest stays at the strength of the last tick of the tell, and the fill
does NOT fall back at the tick the danger begins. Nothing of it in the game before my look.").

    python3 src/world/marks/dev/sweep-kept-sheet.py --stills <folder> --land LA1 --window wide --card V1
        --tree "<words>" --out <folder> [--moments 0,50,100]

`--stills`: the stills and the FACTS.json of dev/sweep-still.mjs --set kept (HAND-SET: the dev page hands
the word and the part crossed; the lord stands at the apex). One sheet for one land, window and card, every
picture cut from its still at its own pixels, none scaled, all cut by one box about the painted fan:
  row 1  THE LOOK OF TODAY: the tell's last tick, then the strike at the moments asked;
  row 2  THE LOOK THAT KEEPS THE TELL'S FILL: the same tell's last tick, then the same moments.

PROVED before the sheet is written: every two pictures the sheet draws differ, but the one picture of the
tell's last tick that stands at the head of both rows (differ.py, refuse_equal). A picture of a strike that
is one and the same as the tell's last tick, pixel for pixel, is NOT drawn a second time: its place says so
in words (with the picture held still, the look of today ends its strike in the very picture its tell ended
in: the whole fan crossed wears the core the tell's last fill wore).

READ FROM THE STILLS (STATED by this tool; no test holds them), at two round places of the fan, each
`PATCH_L` L in radius at the share `OUT` of the fan's reach from the apex: NEAR, the share `NEAR` of the
fan's angle from the side the blade enters at, and FAR, the share `FAR` of it. For each picture the mean
colour of each place and how far it stands from the bare floor's at the same place (CIE76, the difference
in colour of two means), and for the two places of one picture how far they stand from each other. From
them the sheet says two things in words: whether the far place FELL BACK from the tell's last tick to the
strike's first, and how far the part crossed stands from the rest at the strike's half.
REFUSED where the picture moved: a strike that hits the rider shakes and rolls the picture (the scene's own),
so the stills are asked held still (pack-state.ts, `still`), and the tool holds every still against the bare
floor's, pixel for pixel: no still may differ from it anywhere but in the box the tell's last tick differs
in, `GROW` pixels more. (The painted fan is wider than the card's reach by the rider's body: the box is read
from the picture, not reckoned.)
THE FLOOR SEEN THROUGH (STATED): for each picture and place, the spread of brightness in the place (the
floor's own grain: the standard deviation of the pixels' luma) as hundredths of the bare floor's there: 100,
the floor's grain whole; 0, a slab of one colour.
Every number is read from the pictures or from FACTS.json; none is a number of the game.
Reads PIL and numpy.
"""
import argparse
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from differ import refuse_equal  # noqa: E402

WHO = "sweep-kept-sheet"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
GAP = 12
INK, DIM, BACK = (236, 236, 236), (170, 170, 170), (22, 22, 26)
# The tool's own: the places it reads, as shares of the fan's reach and angle, and their radius in L.
OUT, NEAR, FAR, PATCH_L = 0.62, 0.12, 0.88, 0.14
# The proof that the picture stood still: how many pixels beyond the box of the tell's last tick a still may
# differ from the bare floor in (a line's own width more).
GROW = 4
# How far outside the fan's reach the cut runs, in L.
MARGIN_L = 0.75


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def wrap(draw, text, f, width):
    out, line = [], ""
    for word in text.split(" "):
        t = (line + " " + word).strip()
        if draw.textlength(t, font=f) <= width:
            line = t
        else:
            if line:
                out.append(line)
            line = word
    if line:
        out.append(line)
    return out


def lab(rgb):
    """The CIE L*a*b* of an sRGB colour (D65), for the difference in colour of two means."""
    c = np.asarray(rgb, dtype=np.float64) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    m = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = m @ c / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.array([116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])])


def apart(a, b):
    return float(np.linalg.norm(lab(a) - lab(b)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stills", required=True)
    ap.add_argument("--land", required=True)
    ap.add_argument("--window", required=True)
    ap.add_argument("--card", required=True)
    ap.add_argument("--tree", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--moments", default="0,50,100")
    ap.add_argument("--live", default="at the plan's strength of a filled front", help="the words for the strength of the part crossed in the kept look, as the tree lays it")
    ap.add_argument("--name", default="", help="words set into the file's name after the window")
    a = ap.parse_args()
    facts = json.load(open(os.path.join(a.stills, "FACTS.json")))
    if facts.get("set") != "kept":
        raise SystemExit(f"{WHO}: the stills are of the set \"{facts.get('set')}\", not `kept`")
    mine = {s["shot"]: s for s in facts["stills"] if s["land"] == a.land and s["window"] == a.window and s["card"] == a.card}
    moments = [int(v) for v in a.moments.split(",")]
    shots = ["floor", "filled-100"] + [f"{look}-{m:02d}" for look in ("crossed", "kept") for m in moments]
    for shot in shots:
        if shot not in mine:
            raise SystemExit(f"{WHO}: no still \"{shot}\" of {a.land} {a.window} {a.card} in {a.stills}")
    one = mine["floor"]
    px = one["pxPerL"]
    apex = (one["apex"]["x"], one["apex"]["y"])
    ang = lambda p: math.atan2(p["y"] - apex[1], p["x"] - apex[0])  # noqa: E731
    reach = math.hypot(one["mid"]["x"] - apex[0], one["mid"]["y"] - apex[1])
    a_in, a_out, a_mid = ang(one["enters"]), ang(one["leaves"]), ang(one["mid"])
    wrapped = lambda v: (v + math.pi) % (2 * math.pi) - math.pi  # noqa: E731
    # The fan's angle on the screen, from the side the blade enters at, through its middle line.
    span = wrapped(a_mid - a_in) * 2
    if abs(wrapped(a_in + span - a_out)) > 0.05:
        raise SystemExit(f"{WHO}: the fan's two sides and its middle line do not agree in FACTS.json")
    pics = {shot: np.array(Image.open(os.path.join(a.stills, os.path.basename(mine[shot]["file"]))).convert("RGB")) for shot in shots}
    h, w = pics["floor"].shape[:2]
    # One box for every picture: the fan's reach about the apex, its sides' ends and the apex, and a margin.
    xs, ys = [apex[0]], [apex[1]]
    for k in range(33):
        t = a_in + span * k / 32
        xs.append(apex[0] + math.cos(t) * reach)
        ys.append(apex[1] + math.sin(t) * reach)
    m = MARGIN_L * px
    box = (max(0, int(min(xs) - m)), max(0, int(min(ys) - m)), min(w, int(max(xs) + m) + 1), min(h, int(max(ys) + m) + 1))
    cut = lambda shot: pics[shot][box[1]:box[3], box[0]:box[2]]  # noqa: E731

    def place(share):
        t = a_in + span * share
        return apex[0] + math.cos(t) * reach * OUT, apex[1] + math.sin(t) * reach * OUT

    yy, xx = np.mgrid[0:h, 0:w]
    masks = {}
    for name, share in (("near", NEAR), ("far", FAR)):
        cx, cy = place(share)
        for body in (one["rider"], one["apex"]):
            if math.hypot(cx - body["x"], cy - body["y"]) < (PATCH_L + 0.45) * px:
                print(f"{WHO}: NOTE: the place {name} lies within {PATCH_L + 0.45:.2f} L of a body's foot: its colour may be the body's")
        masks[name] = (xx - cx) ** 2 + (yy - cy) ** 2 <= (PATCH_L * px) ** 2
    def differs(shot):
        ys_, xs_ = np.nonzero(np.any(pics[shot] != pics["floor"], axis=-1))
        return (int(xs_.min()), int(ys_.min()), int(xs_.max()) + 1, int(ys_.max()) + 1)

    told = differs("filled-100")
    for shot in shots[2:]:
        got = differs(shot)
        if got[0] < told[0] - GROW or got[1] < told[1] - GROW or got[2] > told[2] + GROW or got[3] > told[3] + GROW:
            raise SystemExit(f"{WHO}: REFUSED: the picture moved: the still \"{shot}\" differs from the bare floor in the box {got}, the tell's last tick in {told}")
    print(f"{WHO}: the picture stood still: no still differs from the bare floor beyond the box of the tell's last tick {told}, {GROW} px more")
    if told[0] < box[0] or told[1] < box[1] or told[2] > box[2] or told[3] > box[3]:
        raise SystemExit(f"{WHO}: the cut {box} does not hold the painted fan {told}")
    mean = {shot: {name: pics[shot][mk].mean(axis=0) for name, mk in masks.items()} for shot in shots}
    luma = lambda px_: px_ @ np.array([0.2126, 0.7152, 0.0722])  # noqa: E731
    grain = {shot: {name: 100.0 * float(luma(pics[shot][mk].astype(np.float64)).std()) / max(float(luma(pics["floor"][mk].astype(np.float64)).std()), 1e-9) for name, mk in masks.items()} for shot in shots}
    off = {shot: {name: apart(mean[shot][name], mean["floor"][name]) for name in masks} for shot in shots}
    two = {shot: apart(mean[shot]["near"], mean[shot]["far"]) for shot in shots}

    # The proof: every two pictures of the sheet differ.
    named = [("the tell's last tick", cut("filled-100"))]
    same = set()
    for look, said in (("crossed", "today"), ("kept", "kept")):
        for mo in moments:
            shot = f"{look}-{mo:02d}"
            if np.array_equal(pics[shot], pics["filled-100"]):
                same.add(shot)
                print(f"{WHO}: one and the same: {said}, the strike at {mo} and the tell's last tick, pixel for pixel over the whole still: not drawn twice")
            else:
                named.append((f"{said}, the strike at {mo}", cut(shot)))
    proofs = refuse_equal(named, WHO)
    for line in proofs:
        print(line)
    least = min(proofs, key=lambda t: int(t.split(": ")[-1].split(" of ")[0]))

    first, half = f"{moments[0]:02d}", f"{moments[len(moments) // 2]:02d}"
    fell = {look: apart(mean["filled-100"]["far"], mean[f"{look}-{first}"]["far"]) for look in ("crossed", "kept")}
    said_of = {"crossed": "THE LOOK OF TODAY (the core on the part crossed alone)", "kept": f"THE LOOK THAT KEEPS THE TELL'S FILL (the tell's last fill on the whole fan, the part crossed {a.live})"}
    head = [
        f"A SWEPT CONE'S STRIKE THAT KEEPS THE TELL'S FILL: {one['name']} ({a.card}), {a.land}, window {a.window} {w} x {h}",
        f"Tree: {a.tree}. HAND-SET on the marks' dev page: no builder writes the word of this look and the game wears the look of today. "
        f"Drawn in {facts['drawing']}, browser {facts['browser']}. Every picture at its own pixels, cut by one box; the dev page's {px:.1f} px to one L (NOT the game's scale).",
        f"MEASURED by the tool that made this sheet (differ.py, refuse_equal): {len(proofs)} pairs of the pictures it draws differ, each from each; the least: {least.split(': differ: ')[-1]}."
        + ("" if not same else f" {len(same)} of the strike's pictures {'is' if len(same) == 1 else 'are'} one and the same as the tell's last tick and not drawn twice."),
        f"STATED by this tool, read from the stills at two round places {PATCH_L} L in radius, {OUT:.2f} of the reach out: NEAR ({NEAR:.2f} of the angle from the entering side) and FAR ({FAR:.2f}); "
        "the figures are differences in colour (CIE76) of the places' mean colours.",
        f"THE PICTURE STOOD STILL (the stills are asked held still: a strike that hits the rider shakes the picture): held against the bare floor pixel for pixel, no still differs from it beyond the box of the tell's last tick, {GROW} px more.",
        f"DOES THE FILL FALL BACK? The FAR place from the tell's last tick to the strike at {int(first)}: today {fell['crossed']:.1f}, kept {fell['kept']:.1f} (0 is no change).",
        f"HOW FAR THE PART CROSSED STANDS FROM THE REST, the strike at {int(half)}, NEAR against FAR in one picture: today {two['crossed-' + half]:.1f}, kept {two['kept-' + half]:.1f}; "
        f"on the bare floor the two places stand {two['floor']:.1f} apart, at the tell's last tick {two['filled-100']:.1f}.",
        f"THE FLOOR SEEN THROUGH (the floor's grain kept in a place, hundredths of the bare floor's): at the tell's last tick {grain['filled-100']['near']:.0f}; "
        f"the strike at {int(half)}, the part crossed: today {grain['crossed-' + half]['near']:.0f}, kept {grain['kept-' + half]['near']:.0f}; the rest: today {grain['crossed-' + half]['far']:.0f}, kept {grain['kept-' + half]['far']:.0f}.",
    ]
    for line in head[5:]:
        print(f"{WHO}: {line}")
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    f_h, f_t, f_s = font(19, True), font(14), font(12)
    cw, ch = box[2] - box[0], box[3] - box[1]
    width = max(GAP + (cw + GAP) * (1 + len(moments)), 1000)
    blocks, pastes, y = [], [], GAP
    for i, ln in enumerate(head):
        f = f_h if i == 0 else f_t
        for part in wrap(probe, ln, f, width - 2 * GAP):
            blocks.append((GAP, y, part, f, INK))
            y += f.size + 6
    y += GAP
    for look in ("crossed", "kept"):
        blocks.append((GAP, y, said_of[look], font(15, True), INK))
        y += 24
        x, deepest = GAP, 0
        for shot, cap in [("filled-100", "the tell's last tick")] + [(f"{look}-{mo:02d}", f"the strike {mo} hundredths run") for mo in moments]:
            if shot in same:
                blocks.append((x + GAP, y + ch // 2 - 30, "ONE AND THE SAME PICTURE", font(15, True), INK))
                for j, part in enumerate(wrap(probe, "as the tell's last tick at the head of this row, pixel for pixel over the whole still (MEASURED by this tool): not drawn a second time.", f_t, cw - 2 * GAP)):
                    blocks.append((x + GAP, y + ch // 2 + j * 20, part, f_t, DIM))
            else:
                pastes.append((Image.fromarray(cut(shot)), x, y))
            cy = y + ch + 4
            for j, c in enumerate([cap, f"from the floor: NEAR {off[shot]['near']:.1f}, FAR {off[shot]['far']:.1f}; NEAR from FAR {two[shot]:.1f}; floor's grain kept: NEAR {grain[shot]['near']:.0f}, FAR {grain[shot]['far']:.0f}"]):
                for part in wrap(probe, c, f_s, cw):
                    blocks.append((x, cy, part, f_s, INK if j == 0 else DIM))
                    cy += f_s.size + 4
            deepest = max(deepest, cy)
            x += cw + GAP
        y = deepest + GAP
    sheet = Image.new("RGB", (width, y), BACK)
    d = ImageDraw.Draw(sheet)
    for im, x, yy_ in pastes:
        sheet.paste(im, (x, yy_))
    for x, yy_, text, f, ink in blocks:
        d.text((x, yy_), text, font=f, fill=ink)
    os.makedirs(a.out, exist_ok=True)
    window = {"wide": "computer", "phoneUpright": "upright phone"}.get(a.window, a.window)
    out = os.path.join(a.out, f"Dusk Knight - swept cone strike that keeps the fill {a.card} {a.land} {window}{' ' + a.name if a.name else ''} hand-set - {sheet.width}x{sheet.height}.png")
    sheet.save(out, optimize=True)
    print(f"{WHO}: wrote {out} ({os.path.getsize(out)} B)")


if __name__ == "__main__":
    main()
