# THE ROW OF ALL FIVE STATUS MARKS IN GREY, A (by code) AND B (from the pictures): are they told apart by
# SHAPE ALONE? (the lead's order of Dec 7, 2026, 8:26 PM MT: "the row of all five at the computers widest
# view and on the upright phone, A and B, in GREY (no colour), at true size and enlarged"; the plan,
# game-plan/GAME-PLAN-systems.md l.182: "Each is told apart by its shape, never by colour alone"), from the
# stills of dev/status-still.mjs --pictures [--view widest]:
#   python3 -B src/world/marks/dev/status-grey-sheet.py --row <FACTS.json>:<window>:<view> [--row ...]
#       --out-dir <folder> [--faults <txt>]
# Of each row asked: the body that shows all five, cut from the two stills, the colour taken out (each
# pixel its brightness), at true size and enlarged; and under it the marks' OUTLINES ALONE, enlarged: every
# pixel in which the still differs from the still of the same body with no marks, in one ink on paper, so
# that nothing but the outer shape is left. The game's own drawer drew every still; this script pastes no
# mark, it takes colour out.
# IT PROVES before it writes: in each cut A and B each differ from the still with no marks, and A differs
# from B, in colour and in grey. Else no sheet is written. The numbers here are the sheet's own.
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
# The sheet's own: the gaps; how many times a pixel is enlarged; the room about a row in px; how far about a
# body its row is looked for, in L; the most the sheet may weigh (bytes).
PAD = 10
ZOOM = 4
ROOM = 6
ABOUT = {"side": 0.3, "up": 2.25, "down": 0.05}
MOST = 3_000_000
# How far the box read back from the drawn row may stand from the box the still's facts say, in px.
SIZE_OFF = 1.0
WINDOWS = {"wide": "computer", "ipad": "iPad", "phoneUpright": "upright phone", "phoneSideways": "sideways phone"}
VIEWS = {"start": "the view a ride starts at", "closest": "the closest view a ride may start at", "widest": "the widest view of the field"}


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
    g = np.rint(a[:, :, 0] * 0.299 + a[:, :, 1] * 0.587 + a[:, :, 2] * 0.114).astype(np.uint8)
    return np.stack([g, g, g], axis=2)


def drawn_size(part, gap):
    """A mark's box READ BACK FROM THE DRAWN ROW OF FIVE (A, by code): the columns in which a pixel changed form
    five runs; the way from the middle of the first to the middle of the last, over four, is the row's pitch,
    and the pitch over (1 + gap) is the box. None where the row is not five runs apart."""
    runs, start = [], None
    for x, on in enumerate(list(part.any(axis=0)) + [False]):
        if on and start is None:
            start = x
        elif not on and start is not None:
            runs.append((start, x))
            start = None
    if len(runs) != 5:
        return None
    return ((runs[4][0] + runs[4][1]) / 2 - (runs[0][0] + runs[0][1]) / 2) / 4 / (1 + gap)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--row", action="append", required=True, help="<FACTS.json>:<window>:<view>")
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    q = ap.parse_args()
    blocks, drawing = [], "UNKNOWN"
    for asked in q.row:
        path, window, view = asked.rsplit(":", 2)
        if window not in WINDOWS or view not in VIEWS:
            sys.exit(f"grey sheet: {asked} names no window or no view")
        facts = json.load(open(path))
        drawing = facts.get("drawing", drawing)
        stills = {s["shot"]: s for s in facts["stills"] if s["window"] == window and s["floor"] == "LA1.1" and s.get("view", "start") == view and s.get("step") is None}
        if not {"bare", "marks", "pictures"} <= set(stills):
            sys.exit(f"grey sheet: {path} holds no three stills (bare, marks, pictures) of {window} at the view {view}")
        if not all(stills[k].get("held") is True for k in ("bare", "marks", "pictures")):
            sys.exit("grey sheet: a still is not HELD")
        f = stills["marks"]
        lay, px = f["lay"], f["pxPerL"]
        size = lay["sizeL"] * px
        k5 = next((i for i, body in enumerate(lay["bodies"]) if len(body["shown"]) == 5), None)
        if k5 is None:
            sys.exit("grey sheet: the lay holds no body with all five")
        at = f["bodies"][k5]
        pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")) for k in ("bare", "marks", "pictures")}
        H, W = pics["bare"].shape[:2]
        half = (size * (1 + lay["gap"]) * 4 + size) / 2 + ABOUT["side"] * px
        sx0, sy0, sx1, sy1 = max(0, int(at["x"] - half)), max(0, int(at["y"] - ABOUT["up"] * px)), min(W, int(at["x"] + half) + 1), min(H, int(at["y"] + ABOUT["down"] * px) + 1)

        def own(way):
            return np.abs(pics[way][sy0:sy1, sx0:sx1].astype(np.int16) - pics["bare"][sy0:sy1, sx0:sx1].astype(np.int16)).max(axis=2) > 0

        masks = {way: own(way) for way in ("marks", "pictures")}
        if not masks["marks"].any() or not masks["pictures"].any():
            sys.exit(f"grey sheet: {window}, {view}: a still is the still with no marks over the body with all five: no sheet is written")
        drawn = drawn_size(masks["marks"], lay["gap"])
        if drawn is None or abs(drawn - size) > SIZE_OFF:
            sys.exit(f"grey sheet: {window}, {view}: the still's facts say a mark's box of {size:.1f} px; read back from the drawn row of five it is {'not five marks apart' if drawn is None else f'{drawn:.1f} px'}: no sheet is written")
        ys, xs = np.nonzero(masks["marks"] | masks["pictures"])
        box = (sx0 + int(xs.min()) - ROOM, sy0 + int(ys.min()) - ROOM, sx0 + int(xs.max()) + 1 + ROOM, sy0 + int(ys.max()) + 1 + ROOM)
        cuts = {way: pics[way][box[1]:box[3], box[0]:box[2]] for way in pics}
        greys = {way: grey(c.astype(np.float32)) for way, c in cuts.items()}
        for way in ("marks", "pictures"):
            if np.array_equal(cuts[way], cuts["bare"]) or np.array_equal(greys[way], greys["bare"]):
                sys.exit(f"grey sheet: {window}, {view}: `{way}` is the still with no marks: no sheet is written")
        if np.array_equal(cuts["marks"], cuts["pictures"]) or np.array_equal(greys["marks"], greys["pictures"]):
            sys.exit(f"grey sheet: {window}, {view}: A and B are ONE PICTURE: no sheet is written")
        shapes = {}
        for way in ("marks", "pictures"):
            m = np.abs(cuts[way].astype(np.int16) - cuts["bare"].astype(np.int16)).max(axis=2) > 0
            s = np.empty(cuts[way].shape, np.uint8)
            s[:] = PAPER
            s[m] = INK
            shapes[way] = s
        differ = int((np.abs(greys["marks"].astype(np.int16) - greys["pictures"].astype(np.int16)).max(axis=2) > 0).sum())
        blocks.append({"window": window, "view": view, "size": size, "drawn": drawn, "point": f.get("pxPerPt", 1), "W": W, "H": H, "greys": greys, "shapes": shapes, "differ": differ})

    proved = "PROVED by this script before it wrote: in each cut A and B each differ from the still of the same body with no marks, and A differs from B, in colour and in grey (in grey, " + "; ".join(
        f"{WINDOWS[b['window']]}, {VIEWS[b['view']]}: {b['differ']} px" for b in blocks) + ")."
    print("grey sheet: " + proved)
    fb, fs, fl = font(22, True), font(15), font(14, True)
    width = max(PAD * 4 + 30 + b["greys"]["marks"].shape[1] * ZOOM * 2 + PAD * 2 for b in blocks)
    width = max(width, 1100)
    faults = [ln.strip() for ln in open(q.faults).read().splitlines() if ln.strip()] if q.faults else []
    words = [
        "The body that shows all five (from the left: bleed, burn, chill, rot, shock), cut from the stills, THE COLOUR TAKEN OUT: each pixel its brightness. Under it THE OUTLINES ALONE: every pixel that a mark changed, in one ink, so that only the outer shape is left. "
        "The plan (game-plan/GAME-PLAN-systems.md l.182): \"Each is told apart by its shape, never by colour alone.\" HELD. DEV ALONE: nothing of the game draws a status mark; the rows are handed by hand. "
        f"The game's own drawer drew every still; this script pastes no mark, it takes colour out. Working pictures, not approved. Drawn in {drawing}: the GPU is UNKNOWN.",
        proved,
    ]
    lines = [(ln, fb, 30) for ln in wrap("Dusk Knight: the row of all five status marks IN GREY, A (by code) and B (from the pictures): told apart by shape alone? HELD", fb, width - PAD * 4)]
    lines += [(ln, fs, 20) for w in words for ln in wrap(w, fs, width - PAD * 4)]
    fault_lines = [ln for w in (["WHAT THE PAINTER SAYS, pair by pair, and what a fresh eye would fault (by the kinds of kit/FAULTS.md; no picture gets a number):"] + faults) for ln in wrap(w, fs, width - PAD * 4)] if faults else []
    height = PAD * 2 + sum(s for _, _, s in lines) + 8 + len(fault_lines) * 20 + PAD
    for b in blocks:
        h = b["greys"]["marks"].shape[0]
        height += 24 + (h + 22) + 2 * (h * ZOOM + 22) + PAD * 2
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD * 2
    for ln, fnt, s in lines:
        d.text((PAD * 2, y), ln, font=fnt, fill=INK)
        y += s
    y += 8
    for b in blocks:
        h, w = b["greys"]["marks"].shape[:2]
        d.text((PAD * 2, y), f"{WINDOWS[b['window']]} {b['W']}x{b['H']}, {VIEWS[b['view']]}: a mark's box {b['size']:.1f} px ({b['point']:g} px a point; read back from the drawn row {b['drawn']:.1f} px)", font=fb, fill=INK)
        y += 30
        for tag, pics, k in (("AT TRUE SIZE, in grey", b["greys"], 1), (f"IN GREY, each pixel {ZOOM} by {ZOOM}, nothing smoothed", b["greys"], ZOOM), (f"THE OUTLINES ALONE, each pixel {ZOOM} by {ZOOM}", b["shapes"], ZOOM)):
            d.text((PAD * 2, y), tag + ": from the left A, B", font=fl, fill=INK)
            y += 20
            for j, way in enumerate(("marks", "pictures")):
                im = Image.fromarray(np.ascontiguousarray(pics[way]))
                if k > 1:
                    im = im.resize((w * k, h * k), Image.NEAREST)
                x = PAD * 2 + j * (w * k + PAD * 2)
                sheet.paste(im, (x, y))
                d.rectangle((x - 1, y - 1, x + w * k, y + h * k), outline=(150, 150, 150))
            y += h * k + (2 if k == 1 else PAD)
        y += PAD
    for ln in fault_lines:
        d.text((PAD * 2, y), ln, font=fs, fill=INK)
        y += 20
    sheet = sheet.crop((0, 0, width, min(height, y + PAD)))
    os.makedirs(q.out_dir, exist_ok=True)
    out = os.path.join(q.out_dir, f"Dusk Knight - the row of all five status marks in grey, by code beside from pictures, told apart by shape, HELD - {sheet.size[0]}x{sheet.size[1]}.png")
    sheet.save(out, optimize=True)
    weight = os.path.getsize(out)
    if weight >= MOST:
        os.remove(out)
        sys.exit(f"grey sheet: the sheet weighs {weight} bytes, {MOST} or more: not written")
    print(f"grey sheet: {out} {sheet.size[0]}x{sheet.size[1]}, {weight} bytes")


main()
