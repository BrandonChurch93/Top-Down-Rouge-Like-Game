# DOES A STATUS MARK FROM ITS PICTURE SHIMMER AS ITS FOE WALKS? A READ-BACK AND A SHEET (MARKS 131), from
# the stills of dev/status-still.mjs --pictures --walk N --walk-bare [--view widest] (dev/status-lay.ts,
# STATUS_WALK: a plain hound with one mark and an elite with a row of three over its health mark):
#   python3 -B src/world/marks/dev/status-shimmer.py --facts <dir>/FACTS.json --window wide --floor LA1.1
#       --view widest --out-dir <folder> [--faults <txt>]
# Why: a picture drawn smaller than it was cut, with no smaller copy kept, is weighed anew by the drawer
# whenever its place moves by a part of a pixel; if its fine parts (a flake's arms, a star's points) come
# and go from step to step, the mark shimmers. A still cannot show it.
# What it reads, from the DRAWN pictures alone (each step three stills: the foes with no marks, with the
# marks by code (A), with the marks from the pictures (B); the game's own drawer drew all three, this
# script pastes no mark):
#   - a mark's own pixels in a step: those of its cut in which the still differs from the still with no
#     marks; the cut follows the mark by whole pixels;
#   - HOW MUCH A MARK'S OWN PIXELS CHANGE FROM ONE STEP TO THE NEXT: of the pixels that are the mark's in
#     either step, the mean change of the brightness, of 255, the mean over the walk and the worst step;
#   - HOW MUCH OF IT IS THERE: the count of its pixels, the least and the most over the walk.
# A, a mark by code with a hard line, is the yardstick: it is weighed anew at part pixels too. The figures
# are this probe's own (STATED: no test holds a still) and none is a number of the game. The ground under a
# mark's soft edge changes as the foe walks and is counted in both.
# IT PROVES before it writes: every cut shown differs from the still with no marks, in A and in B; A and B
# differ in every cut shown; of the neighbour steps shown no two are one picture. Else no sheet is written.
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK = (20, 20, 24)
PAPER = (244, 242, 236)
# The sheet's own: how many neighbour steps it shows and from which share of the walk; how many times a
# pixel is enlarged; the gaps; the half breadth of a mark's cut in shares of the mark's size; how far over
# a foe its row is looked for and how far under its place, in L; the most the sheet may weigh (bytes).
SHOWN = 8
FROM = 0.45
ZOOM = 4
PAD = 10
HALF = 0.62
ABOUT = {"up": 2.25, "down": 0.05}
MOST = 3_000_000
ORDER = ("bleed", "burn", "chill", "rot", "shock")
WINDOWS = {"wide": "computer", "ipad": "iPad", "phoneUpright": "upright phone", "phoneSideways": "sideways phone"}
VIEWS = {"start": ("the view a ride starts at", ""), "closest": ("the closest view a ride may start at", ", the closest view"), "widest": ("the widest view of the field", ", the widest view")}
SHOTS = ("bare", "marks", "pictures")


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def wrap(words, fnt, broad):
    out, line = [], ""
    for word in words.split():
        tried = (line + " " + word).strip()
        if line and fnt.getlength(tried) > broad:
            out.append(line)
            line = word
        else:
            line = tried
    return out + ([line] if line else [])


def grey(a):
    return a[:, :, 0] * 0.299 + a[:, :, 1] * 0.587 + a[:, :, 2] * 0.114


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts", required=True)
    ap.add_argument("--window", default="wide")
    ap.add_argument("--floor", default="LA1.1")
    ap.add_argument("--view", default="start", choices=sorted(VIEWS))
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    q = ap.parse_args()
    facts = json.load(open(q.facts))
    mine = [s for s in facts["stills"] if s["window"] == q.window and s["floor"] == q.floor and s.get("step") is not None and s.get("view", "start") == q.view]
    steps = sorted({s["step"] for s in mine})
    by = {(s["step"], s["shot"]): s for s in mine}
    if len(steps) < SHOWN + 1 or any((t, shot) not in by for t in steps for shot in SHOTS) or steps != list(range(steps[0], steps[0] + len(steps))):
        sys.exit("status shimmer: the facts hold no unbroken walk with the stills `bare`, `marks` and `pictures` of every step")
    if not all(s.get("held") is True for s in mine):
        sys.exit("status shimmer: a still is not HELD")
    first = by[(steps[0], "marks")]
    px = first["pxPerL"]
    lay = first["lay"]
    size = lay["sizeL"] * px
    W, H = first["width"], first["height"]
    half = int(round(size * HALF))

    # The marks of the walk: each walker's row in the row's order, each mark's middle from its foe's place.
    marks = []
    for k, body in enumerate(lay["bodies"]):
        row = [look for look in ORDER if look in body["shown"]]
        for j, look in enumerate(row):
            marks.append({"walker": k, "look": look, "kind": body["kind"], "off": (j - (len(row) - 1) / 2) * size * (1 + lay["gap"])})

    # Each walker's band of the picture, up and down: where its row's pixels lie over the walk (A or B).
    def band(t, k):
        at = by[(t, "marks")]["bodies"][k]
        return max(0, int(at["y"] - ABOUT["up"] * px)), min(H, int(at["y"] + ABOUT["down"] * px) + 1)

    # Of each still the strip of the walkers' rows alone is kept, as bytes (a whole walk of whole stills is
    # more than this machine holds): from the highest band's top to the lowest band's foot, over all steps.
    tops, feet = zip(*(band(t, k) for t in steps for k in range(len(lay["bodies"]))))
    Y0, Y1 = min(tops), max(feet)
    pics = {}

    def pic(t, shot):
        if (t, shot) not in pics:
            pics[(t, shot)] = np.asarray(Image.open(by[(t, shot)]["file"]).convert("RGB").crop((0, Y0, W, Y1)))
        return pics[(t, shot)]

    def differs(a, b):
        return np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=2) > 0

    rows = {}
    for k in range(len(lay["bodies"])):
        y0, y1 = band(steps[0], k)
        top, foot = None, None
        for t in (steps[0], steps[len(steps) // 2], steps[-1]):
            at = by[(t, "marks")]["bodies"][k]
            reach = int(size * (1 + lay["gap"]) * len(lay["bodies"][k]["shown"]) / 2 + size)
            x0, x1 = max(0, int(at["x"]) - reach), min(W, int(at["x"]) + reach)
            for shot in ("marks", "pictures"):
                d = differs(pic(t, shot)[y0 - Y0:y1 - Y0, x0:x1], pic(t, "bare")[y0 - Y0:y1 - Y0, x0:x1])
                ys = np.nonzero(d.any(axis=1))[0]
                if len(ys) == 0:
                    sys.exit(f"status shimmer: at the step {t} the still `{shot}` is the still with no marks over the walker {k + 1}: no sheet is written")
                top = ys.min() if top is None else min(top, ys.min())
                foot = ys.max() if foot is None else max(foot, ys.max())
        rows[k] = (y0 + int(top) - 2, y0 + int(foot) + 3)

    def cut(t, m, shot):
        at = by[(t, "marks")]["bodies"][m["walker"]]
        cx = int(round(at["x"] + m["off"]))
        y0, y1 = rows[m["walker"]]
        return pic(t, shot)[y0 - Y0:y1 - Y0, cx - half:cx + half + 1]

    # THE READ-BACK, over the whole walk.
    said = []
    for m in marks:
        m["figures"] = {}
        for shot in ("marks", "pictures"):
            change, count = [], []
            before = None
            for t in steps:
                own = cut(t, m, shot)
                is_mark = differs(own, cut(t, m, "bare"))
                if not is_mark.any():
                    sys.exit(f"status shimmer: at the step {t} the mark {m['look']} is not in the still `{shot}`: no sheet is written")
                count.append(int(is_mark.sum()))
                now = (grey(own.astype(np.float32)), is_mark)
                if before is not None:
                    either = before[1] | now[1]
                    change.append(float(np.abs(now[0] - before[0])[either].mean()))
                before = now
            m["figures"][shot] = (float(np.mean(change)), float(np.max(change)), min(count), max(count))
        a, b = m["figures"]["marks"], m["figures"]["pictures"]
        said.append(f"{m['look']} over the {m['kind']}: A {a[0]:.1f} (the worst step {a[1]:.1f}), its pixels {a[2]} to {a[3]}; B {b[0]:.1f} (the worst step {b[1]:.1f}), its pixels {b[2]} to {b[3]}")
    xs = [by[(t, "marks")]["bodies"][0]["x"] for t in steps]
    pace = float(np.mean(np.diff(xs)))

    # THE PROOF of what is shown.
    start = steps[int(round(FROM * (len(steps) - SHOWN)))]
    shown = list(range(start, start + SHOWN))
    for m in marks:
        for t in shown:
            a, b, bare = cut(t, m, "marks"), cut(t, m, "pictures"), cut(t, m, "bare")
            if np.array_equal(a, bare) or np.array_equal(b, bare):
                sys.exit(f"status shimmer: at the step {t} a cut of {m['look']} is the still with no marks: no sheet is written")
            if np.array_equal(a, b):
                sys.exit(f"status shimmer: at the step {t} A and B are ONE PICTURE at {m['look']}: no sheet is written")
        for shot in ("marks", "pictures"):
            for t, u in zip(shown, shown[1:]):
                if np.array_equal(cut(t, m, shot), cut(u, m, shot)):
                    sys.exit(f"status shimmer: the steps {t} and {u} are ONE PICTURE at {m['look']} in `{shot}`: no sheet is written")
    proved = (
        f"PROVED by this script before it wrote: each of the {len(marks) * SHOWN * 2} cuts shown differs from the still of the same step with no marks; A and B differ in every cut shown; "
        "of the neighbour steps shown no two are one picture, in A and in B."
    )
    read = (
        f"READ BACK over the {len(steps)} steps of the walk (the foe moves {pace:.2f} px a step): how much a mark's own pixels change from one step to the next, following the mark by whole pixels, "
        "the mean change of the brightness of a pixel, of 255, and how many pixels are the mark's, the least to the most: " + "; ".join(said) + ". "
        "A, by code with a hard line, is the yardstick; the ground under a soft edge changes as the foe walks and is counted in both. The probe's own figures: STATED, no test holds a still."
    )
    print("status shimmer: " + proved)
    print("status shimmer: " + read)

    name = WINDOWS.get(q.window, q.window)
    cw, ch = (2 * half + 1) * ZOOM, (rows[0][1] - rows[0][0]) * ZOOM
    width = PAD * 4 + 30 + SHOWN * (cw + 6)
    fb, fs, fl = font(22, True), font(15), font(14, True)
    faults = [ln.strip() for ln in open(q.faults).read().splitlines() if ln.strip()] if q.faults else []
    words = [
        f"EIGHT STEPS NEXT TO EACH OTHER, each mark cut following it by whole pixels, each pixel {ZOOM} by {ZOOM}, nothing smoothed: above A (by code as built), below B (from its picture). HELD. "
        "DEV ALONE: nothing of the game draws a status mark; the rows are handed by hand. All drawn by the game's own drawer; this script pastes no mark. Working pictures, not approved. "
        f"A mark's box {size:.1f} px here, {VIEWS[q.view][0]}. Drawn in {facts.get('drawing', 'UNKNOWN')}: the GPU is UNKNOWN. One step is one tick of the rules' clock.",
        proved,
        read,
    ]
    lines = [(ln, fb, 30) for ln in wrap(f"Dusk Knight: does a status mark from its picture shimmer as its foe walks? Steps next to each other, enlarged, on grass, {name} {W}x{H}, {VIEWS[q.view][0]}, HELD", fb, width - PAD * 4)]
    lines += [(ln, fs, 20) for w in words for ln in wrap(w, fs, width - PAD * 4)]
    fault_lines = [ln for w in (["WHAT A FRESH EYE WOULD FAULT (the painter's own list, by the kinds of kit/FAULTS.md; no picture gets a number):"] + faults) for ln in wrap(w, fs, width - PAD * 4)] if faults else []
    heights = [(rows[m["walker"]][1] - rows[m["walker"]][0]) * ZOOM for m in marks]
    height = PAD * 2 + sum(s for _, _, s in lines) + 8 + sum(22 + 2 * (h + 6) + PAD for h in heights) + len(fault_lines) * 20 + PAD
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD * 2
    for ln, fnt, s in lines:
        d.text((PAD * 2, y), ln, font=fnt, fill=INK)
        y += s
    y += 8
    for m, h in zip(marks, heights):
        d.text((PAD * 2, y), f"{m['look']} over the {m['kind']}: the steps {shown[0] - steps[0] + 1} to {shown[-1] - steps[0] + 1} of {len(steps)}", font=fl, fill=INK)
        y += 22
        for shot, tag in (("marks", "A"), ("pictures", "B")):
            d.text((PAD * 2, y + h // 2 - 10), tag, font=fb, fill=INK)
            for i, t in enumerate(shown):
                c = Image.fromarray(np.ascontiguousarray(cut(t, m, shot)))
                sheet.paste(c.resize((c.size[0] * ZOOM, c.size[1] * ZOOM), Image.NEAREST), (PAD * 2 + 30 + i * (cw + 6), y))
            y += h + 6
        y += PAD
    for ln in fault_lines:
        d.text((PAD * 2, y), ln, font=fs, fill=INK)
        y += 20
    os.makedirs(q.out_dir, exist_ok=True)
    out = os.path.join(q.out_dir, f"Dusk Knight - does a status mark from its picture shimmer as its foe walks, steps enlarged, grass, {name}{VIEWS[q.view][1]}, HELD - {sheet.size[0]}x{sheet.size[1]}.png")
    sheet.save(out, optimize=True)
    weight = os.path.getsize(out)
    if weight >= MOST:
        os.remove(out)
        sys.exit(f"status shimmer: the sheet weighs {weight} bytes, {MOST} or more: not written")
    print(f"status shimmer: {out} {sheet.size[0]}x{sheet.size[1]}, {weight} bytes")


main()
