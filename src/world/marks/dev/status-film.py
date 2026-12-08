# THE FILM OF A FOE WALKING WITH A MARK ON, at true speed and at a quarter (the lead's order of Dec 7, 2026,
# 7:03 PM MT, item 4: "ONE short film of a foe walking with a mark on, at true speed and at a quarter"), from
# the stills of dev/status-still.mjs --pictures --walk N (dev/status-lay.ts, STATUS_WALK: a plain hound with
# one mark and, behind him, an elite with a row of three over its health mark):
#   python3 -B src/world/marks/dev/status-film.py --facts <dir>/FACTS.json --window wide --floor LA1.1
#       --film <path.mp4> [--sheet-dir <folder>] [--faults <txt>]
# The film is NOT a proof of the repo (no film is committed); with --sheet-dir a sheet of chosen steps at
# true size is written, A beside B, which is one.
# HELD and HAND-SET: the window does not move, the rows are handed by hand (dev/status-hand.ts), the foes
# walk at the data's walking speed, one still a step of the rules' clock; so the film at true speed shows
# as many pictures a second as the clock has steps (src/data/settings.json, sim_step_hz), and at a quarter
# each picture stands four times as long. A, by code as built, and B, from the pictures, are both drawn by
# the game's own drawer: this script pastes no mark.
# IT PROVES before it writes, from the DRAWN pictures alone: that no two steps next to each other are one
# picture, in A and in B; that A and B differ in every step, and only about the two rows; and it READS BACK
# how each row rides with its foe: where the middle of the row's pixels stands from the foe's place, step by
# step, and how far that wanders over the walk, to the side and up and down. Else nothing is written.
# The numbers here are the film's own and none is a number of the game.
import argparse
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
INK = (20, 20, 24)
PAPER = (244, 242, 236)
# The film's own: its picture; the cut of a still in px (true size), how far over the walkers' line its top
# lies and how far before the first step's last walker its left; how many times the lower picture is
# enlarged; the gaps; how many pictures the first step stands before a run and the last after it; how many
# times the true speed is run; how many pictures a step stands at a quarter. The sheet's: which shares of
# the walk it shows, the room about the two walkers (px), and the most it may weigh (bytes). How far about a
# foe its row is looked for, in L.
FILM = (1920, 1080)
CROP = (940, 300)
OVER = 215
BEFORE = 108
ZOOM = 2
PAD = 10
HEAD = 64
HOLD = 30
REST = 20
TRUE_RUNS = 3
QUARTER = 4
SHARES = (0, 0.2, 0.4, 0.6, 0.8, 1)
ROOM = {"left": 115, "right": 60, "up": 205, "down": 45}
MOST = 3_000_000
ABOUT = {"side": 1.0, "up": 2.25, "down": 0.05}
# The view the walk's ride starts at, as the names and the heads say it.
VIEWS = {"start": "", "closest": ", the closest view", "widest": ", the widest view"}
WINDOWS = {"wide": "computer", "ipad": "iPad", "phoneUpright": "upright phone", "phoneSideways": "sideways phone"}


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


def hz():
    with open(os.path.join(ROOT, "src", "data", "settings.json")) as f:
        return int(json.load(f)["sim_step_hz"]["value"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts", required=True)
    ap.add_argument("--window", default="wide")
    ap.add_argument("--floor", default="LA1.1")
    ap.add_argument("--film", required=True)
    ap.add_argument("--sheet-dir")
    ap.add_argument("--faults")
    ap.add_argument("--view", default="start", choices=sorted(VIEWS), help="the view the walk's ride starts at (dev/status-still.mjs --view)")
    q = ap.parse_args()
    facts = json.load(open(q.facts))
    mine = [s for s in facts["stills"] if s["window"] == q.window and s["floor"] == q.floor and s.get("step") is not None and s.get("view", "start") == q.view and s["shot"] in ("marks", "pictures")]
    steps = sorted({s["step"] for s in mine})
    by = {(s["step"], s["shot"]): s for s in mine}
    if len(steps) < 2 or any((t, shot) not in by for t in steps for shot in ("marks", "pictures")) or steps != list(range(steps[0], steps[0] + len(steps))):
        sys.exit("status film: the facts hold no unbroken walk with the stills `marks` and `pictures` of every step")
    if not all(s.get("held") is True for s in mine):
        sys.exit("status film: a still is not HELD")
    first = by[(steps[0], "marks")]
    px = first["pxPerL"]
    lay = first["lay"]
    size = lay["sizeL"] * px
    W, H = first["width"], first["height"]
    xs0 = [b["x"] for b in first["bodies"]]
    line = first["bodies"][0]["y"]
    x0 = max(0, min(W - CROP[0], int(min(xs0) - BEFORE)))
    y0 = max(0, min(H - CROP[1], int(line - OVER)))
    box = (x0, y0, x0 + CROP[0], y0 + CROP[1])
    last = by[(steps[-1], "marks")]
    if max(b["x"] for b in last["bodies"]) + size > box[2] or min(xs0) - size < box[0]:
        sys.exit("status film: the walk does not stay inside the film's cut of the still")

    cut = {}
    for t in steps:
        for shot in ("marks", "pictures"):
            cut[(t, shot)] = np.asarray(Image.open(by[(t, shot)]["file"]).convert("RGB").crop(box))
    # THE PROOF: neighbours differ; A and B differ in every step, about the rows alone; each row rides with its foe.
    for shot in ("marks", "pictures"):
        for a, b in zip(steps, steps[1:]):
            if np.array_equal(cut[(a, shot)], cut[(b, shot)]):
                sys.exit(f"status film: the steps {a} and {b} are ONE PICTURE in `{shot}`: nothing is written")
    rides = [[] for _ in lay["bodies"]]
    least = None
    for t in steps:
        d = np.abs(cut[(t, "marks")].astype(np.int16) - cut[(t, "pictures")].astype(np.int16)).max(axis=2) > 0
        rest = d.copy()
        for k, at in enumerate(by[(t, "marks")]["bodies"]):
            n = len(lay["bodies"][k]["shown"])
            half = (size * (1 + lay["gap"]) * (n - 1) + size) / 2 + size * 0.5
            bx = (max(0, int(at["x"] - half) - box[0]), max(0, int(at["y"] - ABOUT["up"] * px) - box[1]), min(CROP[0], int(at["x"] + half) + 1 - box[0]), min(CROP[1], int(at["y"] + ABOUT["down"] * px) + 1 - box[1]))
            part = d[bx[1]:bx[3], bx[0]:bx[2]]
            if not part.any():
                sys.exit(f"status film: at the step {t} A and B are ONE PICTURE over the foe {k + 1}: nothing is written")
            ys, xs = np.nonzero(part)
            rides[k].append(((xs.min() + xs.max() + 1) / 2 + bx[0] + box[0] - at["x"], (ys.min() + ys.max() + 1) / 2 + bx[1] + box[1] - at["y"]))
            least = int(part.sum()) if least is None else min(least, int(part.sum()))
            rest[bx[1]:bx[3], bx[0]:bx[2]] = False
        if rest.any():
            sys.exit(f"status film: at the step {t} A and B differ in {int(rest.sum())} px AWAY from the rows: not the same walk; nothing is written")
    wander = []
    for k, r in enumerate(rides):
        a = np.array(r)
        wander.append((float(a[:, 0].max() - a[:, 0].min()), float(a[:, 1].max() - a[:, 1].min()), float(np.abs(np.diff(a[:, 1])).max())))
    rate = hz()
    name = WINDOWS.get(q.window, q.window)
    kinds = [f"{b['kind']} with {' '.join(b['shown'])}" for b in lay["bodies"]]
    proved = (
        f"PROVED from the drawn pictures before this was written: of the {len(steps)} steps no two next to each other are one picture, in A and in B; A and B differ in every step (the least {least} px about a row) and nowhere away from the two rows. "
        "READ BACK, how each row rides with its foe (the middle of the pixels in which A and B differ, from the foe's place, over the walk): "
        + "; ".join(f"the {kinds[k]}: it wanders {w[0]:.1f} px to the side and {w[1]:.1f} px up and down, the most from one step to the next {w[2]:.1f} px" for k, w in enumerate(wander)) + "."
    )
    print("status film: " + proved)

    f_head, f_small, f_tag, f_foot = font(24, True), font(15), font(16, True), font(22, True)
    head1 = f"Dusk Knight: a foe walking with a status mark on, B (from the pictures) beside A (by code), {name} {W}x{H}{VIEWS[q.view]}, HELD, DEV ALONE"
    head2 = (f"Both drawn by the game's own drawer on the marks' dev page; the rows handed by hand; working pictures, not approved. A mark's box {size:.1f} px. "
             f"Drawn in {facts.get('drawing', 'UNKNOWN')}: the GPU is UNKNOWN. One picture a step of the rules' clock ({rate} a second).")

    def frame(t, word):
        im = Image.new("RGB", FILM, PAPER)
        d = ImageDraw.Draw(im)
        d.text((PAD, 6), head1, font=f_head, fill=INK)
        d.text((PAD, 38), head2, font=f_small, fill=INK)
        for j, (shot, tag) in enumerate((("marks", "A  by code, true size"), ("pictures", "B  from the pictures, true size"))):
            x = PAD + j * (CROP[0] + PAD * 2)
            im.paste(Image.fromarray(cut[(t, shot)]), (x, HEAD))
            d.rectangle((x, HEAD, x + f_tag.getlength(tag) + 12, HEAD + 24), fill=PAPER)
            d.text((x + 6, HEAD + 2), tag, font=f_tag, fill=INK)
        y = HEAD + CROP[1] + PAD
        x = (FILM[0] - CROP[0] * ZOOM) // 2
        im.paste(Image.fromarray(cut[(t, "pictures")]).resize((CROP[0] * ZOOM, CROP[1] * ZOOM), Image.NEAREST), (x, y))
        tag = f"B  from the pictures, each pixel {ZOOM} by {ZOOM}, nothing smoothed"
        d.rectangle((x, y, x + f_tag.getlength(tag) + 12, y + 24), fill=PAPER)
        d.text((x + 6, y + 2), tag, font=f_tag, fill=INK)
        y += CROP[1] * ZOOM + PAD
        d.text((PAD, y + 4), f"{word}   step {t - steps[0] + 1} of {len(steps)}", font=f_foot, fill=INK)
        return np.asarray(im)

    os.makedirs(os.path.dirname(os.path.abspath(q.film)), exist_ok=True)
    enc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{FILM[0]}x{FILM[1]}", "-r", str(rate), "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-pix_fmt", "yuv420p", "-movflags", "+faststart", q.film], stdin=subprocess.PIPE)
    shown = 0

    def put(pic, times=1):
        nonlocal shown
        raw = pic.tobytes()
        for _ in range(times):
            enc.stdin.write(raw)
            shown += 1

    true = [frame(t, "TRUE SPEED") for t in steps]
    for _ in range(TRUE_RUNS):
        put(true[0], HOLD)
        for pic in true:
            put(pic)
        put(true[-1], REST)
    del true
    slow = [frame(t, "A QUARTER OF THE SPEED") for t in steps]
    put(slow[0], HOLD)
    for pic in slow:
        put(pic, QUARTER)
    put(slow[-1], REST)
    enc.stdin.close()
    if enc.wait() != 0:
        sys.exit("status film: ffmpeg failed")
    print(f"status film: {q.film} {FILM[0]}x{FILM[1]}, {shown} pictures at {rate} a second ({shown / rate:.1f} s), {os.path.getsize(q.film)} bytes; the true speed {TRUE_RUNS} times, then a quarter once")

    if q.sheet_dir:
        chosen = sorted({steps[round(s * (len(steps) - 1))] for s in SHARES})
        cells = []
        for t in chosen:
            b = by[(t, "marks")]["bodies"]
            cb = (int(min(a["x"] for a in b)) - ROOM["left"], int(line) - ROOM["up"], int(max(a["x"] for a in b)) + ROOM["right"], int(line) + ROOM["down"])
            cells.append((t, [Image.open(by[(t, shot)]["file"]).convert("RGB").crop(cb) for shot in ("marks", "pictures")]))
        cw, ch = cells[0][1][0].size
        width = PAD * 2 + 20 + cw * 2 + PAD + 20
        fb, fs, fl = font(22, True), font(15), font(14, True)
        faults = [ln.strip() for ln in open(q.faults).read().splitlines() if ln.strip()] if q.faults else []
        said = [
            "STEPS OF THE FILM AT TRUE SIZE, each cut following the two foes: from the left A (by code as built), B (from the pictures). HELD. DEV ALONE: nothing of the game draws a status mark; the rows are handed by hand. "
            "Both drawn by the game's own drawer; this script pastes no mark. Working pictures, not approved. "
            f"A mark's box {size:.1f} px. Drawn in {facts.get('drawing', 'UNKNOWN')}: the GPU is UNKNOWN. The foes walk at the data's walking speed; one step is one tick of the rules' clock. "
            "The row's foot stands over the ONE top of its body, the highest it is drawn as it walks and as it stands (MARKS 129), and over the elite's health mark.",
            proved,
        ]
        lines = [(ln, fb, 30) for ln in wrap(f"Dusk Knight: a foe walking with a status mark on, steps of the film, on grass, {name} {W}x{H}{VIEWS[q.view]}, HELD", fb, width - PAD * 4)]
        lines += [(ln, fs, 20) for words in said for ln in wrap(words, fs, width - PAD * 4)]
        fault_lines = [ln for words in (["WHAT A FRESH EYE WOULD FAULT (the painter's own list, by the kinds of kit/FAULTS.md; no picture gets a number):"] + faults) for ln in wrap(words, fs, width - PAD * 4)] if faults else []
        height = PAD * 2 + sum(s for _, _, s in lines) + 8 + len(cells) * (ch + 22 + PAD) + len(fault_lines) * 20 + PAD
        sheet = Image.new("RGB", (width, height), PAPER)
        d = ImageDraw.Draw(sheet)
        y = PAD * 2
        for ln, fnt, s in lines:
            d.text((PAD * 2, y), ln, font=fnt, fill=INK)
            y += s
        y += 8
        for t, (a, b) in cells:
            d.text((PAD * 2, y), f"step {t - steps[0] + 1} of {len(steps)}:  A", font=fl, fill=INK)
            d.text((PAD * 2 + cw + PAD, y), "B", font=fl, fill=INK)
            sheet.paste(a, (PAD * 2, y + 20))
            sheet.paste(b, (PAD * 2 + cw + PAD, y + 20))
            y += ch + 22 + PAD
        for ln in fault_lines:
            d.text((PAD * 2, y), ln, font=fs, fill=INK)
            y += 20
        os.makedirs(q.sheet_dir, exist_ok=True)
        out = os.path.join(q.sheet_dir, f"Dusk Knight - a foe walking with a status mark on, steps of the film, grass, {name}{VIEWS[q.view]}, HELD - {sheet.size[0]}x{sheet.size[1]}.png")
        sheet.save(out, optimize=True)
        weight = os.path.getsize(out)
        if weight >= MOST:
            os.remove(out)
            sys.exit(f"status film: the sheet weighs {weight} bytes, {MOST} or more: not written")
        print(f"status film: {out} {sheet.size[0]}x{sheet.size[1]}, {weight} bytes")


main()
