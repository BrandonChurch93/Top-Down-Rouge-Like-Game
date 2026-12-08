# TWO OFFERS FOR A PIP ON PALE GROUND, beside the working pip, on three grounds at true size, for the lead's
# look (MARKS 136; his ruling of Dec 7, 2026, 9:35 PM MT: "at most two offers for the pip on pale ground (a
# wider pale middle; a Frost-blue middle), ONE sheet on the three grounds at true size, to me first, dev
# alone"), from the stills of dev/status-still.mjs --pictures --pip-looks --view widest:
#   python3 -B src/world/marks/dev/status-pip-looks-sheet.py --facts <FACTS.json> --window wide --view widest
#       --grounds "LA1.1=the painted grass,LA5.1=the pale ground,LA2.1=the dark ground" --out-dir <folder>
#       [--faults <txt>]
# Of each ground, each body that shows Chill and carries stacks (WRITTEN BY HAND on the dev lay), cut from
# the six stills: the pip PLAIN (the working one), WIDE and BLUE, in the way `corner`, by code (A) and from
# the pictures (B): every such body's whole row at true size, and the mark of Chill of the first with one
# stack and the first with two enlarged. The game's own drawer drew every still; this script pastes no mark.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES, on every ground:
#   1 every still is HELD, and a mark's box read back from the drawn row of five is the box of the facts;
#   2 each still with pips differs from its still with none, and EVERY pixel that differs lies in the
#     column of a mark of Chill of a body that carries stacks, over that body;
#   3 over every such body the three looks differ pairwise, in A and in B, and A differs from B in each;
#   4 the tone the pips bring that holds the most pixels (their middle's): `blue`'s is a blue (its blue the
#     greatest, its red the least) and none of `plain`'s; `wide`'s is `plain`'s and holds more pixels.
# Else no sheet is written. It SAYS, read back the same way and proved of nothing: how far each middle's
# tone stands from the ground beside the mark, as a ratio of their lights (the measure of the web's rule of
# contrast). The numbers here are the sheet's own.
import argparse
import json
import os
import sys
from collections import Counter

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK = (20, 20, 24)
PAPER = (244, 242, 236)
PAD = 10
ZOOM = 5
# About a body, in L: how far over its place its row is looked for, and how far under.
ABOUT = {"up": 2.6, "down": 0.05}
# The room of a pixel's blur about a mark's column, in px; how dark a pixel of the outline is at most (the
# greatest of its three, of 255); how near a mark's box read back must stand to the facts', in px.
BLUR = 2.0
DARK = 40
SIZE_OFF = 1.0
MOST = 3_000_000
WINDOWS = {"wide": "computer", "ipad": "iPad", "phoneUpright": "upright phone", "phoneSideways": "sideways phone"}
VIEWS = {"start": "the view of the setting", "closest": "the closest view a ride may start at", "widest": "the widest view of the field"}
LOOKS = ("plain", "wide", "blue")
SIDES = (("marks", "A, by code"), ("pictures", "B, from the pictures"))


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def wrap(words, fnt, broad):
    out, line = [], ""
    for w in words.split(" "):
        t = (line + " " + w).strip()
        if fnt.getlength(t) <= broad or not line:
            line = t
        else:
            out.append(line)
            line = w
    return out + ([line] if line else [])


def runs_of(cols, part):
    runs = []
    for x in np.nonzero(cols)[0]:
        if runs and x - runs[-1][1] - 1 <= part:
            runs[-1][1] = int(x)
        else:
            runs.append([int(x), int(x)])
    return runs


def drawn_size(part, gap):
    runs = runs_of(part.any(axis=0), 0)
    if len(runs) != 5:
        return None
    return ((runs[4][0] + runs[4][1] + 1) / 2 - (runs[0][0] + runs[0][1] + 1) / 2) / 4 / (1 + gap)


def light(c):
    """The light of a tone as the web's rule of contrast reads it (0 to 1)."""
    def lin(v):
        v = v / 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2])


def ratio(a, b):
    la, lb = light(a), light(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def hexa(c):
    return "#%02x%02x%02x" % tuple(int(v) for v in c)


def ground_of(q, facts, window, view, floor, name):
    """One ground: its stills, its proofs, its tiles. Exits where a proof fails."""
    stills = {s["shot"]: s for s in facts["stills"] if s["window"] == window and s["floor"] == floor and s.get("view", "start") == view and s.get("step") is None}
    shots = ["bare", "marks", "pictures"] + [f"{side}-pips-corner-look-{look}" for side, _ in SIDES for look in LOOKS]
    if not set(shots) <= set(stills):
        sys.exit(f"pip looks sheet: no nine stills of {floor}, {window}, at the view {view} (asked: --pictures --pip-looks)")
    if not all(stills[k].get("held") is True for k in shots):
        sys.exit(f"pip looks sheet: {floor}: a still is not HELD")
    f = stills["marks"]
    lay, px = f["lay"], f["pxPerL"]
    size, gap = lay["sizeL"] * px, lay["gap"]
    pitch = size * (1 + gap)
    pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in shots}
    H, W = pics["bare"].shape[:2]

    def changed(a, b):
        return np.abs(pics[a] - pics[b]).max(axis=2) > 0

    # 1: a mark's box read back from the drawn row of five.
    k5 = next((i for i, body in enumerate(lay["bodies"]) if len(body["shown"]) == 5), None)
    if k5 is None:
        sys.exit("pip looks sheet: the lay holds no body with all five")
    at5 = f["bodies"][k5]
    half5 = (pitch * 4 + size) / 2 + 0.3 * px
    region = changed("marks", "bare")[max(0, int(at5["y"] - 2.25 * px)):int(at5["y"] + ABOUT["down"] * px) + 1, max(0, int(at5["x"] - half5)):int(at5["x"] + half5) + 1]
    drawn = drawn_size(region, gap)
    if drawn is None or abs(drawn - size) > SIZE_OFF:
        sys.exit(f"pip looks sheet: {floor}: the facts say a mark's box of {size:.1f} px; read back from the drawn row of five it is {'not five marks apart' if drawn is None else f'{drawn:.1f} px'}: no sheet is written")

    carriers = []
    for k, body in enumerate(lay["bodies"]):
        n = int(body.get("stacks", {}).get("chill", 0))
        if n < 1 or "chill" not in body["shown"]:
            continue
        # The row's order is the marks' own (bleed, burn, chill, rot, shock): status.ts, STATUS_MARK_LOOKS.
        order = [w for w in ("bleed", "burn", "chill", "rot", "shock") if w in body["shown"]]
        at = f["bodies"][k]
        cx = at["x"] + (order.index("chill") - (len(order) - 1) / 2) * pitch
        carriers.append({"k": k, "stacks": n, "row": order, "kind": body["kind"], "at": at, "cx": cx,
                         "x0": cx - size / 2 - BLUR, "x1": cx + size / 2 + BLUR, "y0": at["y"] - ABOUT["up"] * px, "y1": at["y"] + ABOUT["down"] * px})
    if not carriers:
        sys.exit("pip looks sheet: no body of the lay carries a stack of Chill")
    for c in carriers:
        c["box"] = (slice(max(0, int(np.floor(c["y0"]))), min(H, int(np.ceil(c["y1"])) + 1)), slice(max(0, int(np.floor(c["x0"]))), min(W, int(np.ceil(c["x1"])) + 1)))
    allowed = np.zeros((H, W), bool)
    for c in carriers:
        allowed[c["box"]] = True

    # 2: each still with pips differs from its still with none, and only in those columns.
    counts, tones = {}, {}
    for side, _ in SIDES:
        for look in LOOKS:
            shot = f"{side}-pips-corner-look-{look}"
            d = changed(shot, side)
            if not d.any():
                sys.exit(f"pip looks sheet: {floor}: `{shot}` is the still with no pips: no sheet is written")
            stray = int((d & ~allowed).sum())
            if stray:
                ys, xs = np.nonzero(d & ~allowed)
                sys.exit(f"pip looks sheet: {floor}: `{shot}`: {stray} px differ from the still with no pips outside the columns of the marks of Chill that carry stacks (first at {int(xs[0])}, {int(ys[0])}): no sheet is written")
            counts[(side, look)] = int(d.sum())
            # 4: the tone the pips bring that holds the most pixels, the outline's dark left out.
            new = pics[shot][d]
            new = new[new.max(axis=1) > DARK]
            if len(new) == 0:
                sys.exit(f"pip looks sheet: {floor}: `{shot}`: the pips bring no tone but the outline's: no sheet is written")
            tone, held = Counter(map(tuple, new.tolist())).most_common(1)[0]
            tones[(side, look)] = (tone, held)
            for c in carriers:
                if not d[c["box"]].any():
                    sys.exit(f"pip looks sheet: {floor}: `{shot}`: the body {c['k']} carries {c['stacks']} stacks and no pixel of its mark of Chill differs: no sheet is written")
    # 3: the looks differ pairwise over every carrier, and A from B in each.
    for c in carriers:
        for side, _ in SIDES:
            for i, a in enumerate(LOOKS):
                for b in LOOKS[i + 1:]:
                    if not changed(f"{side}-pips-corner-look-{a}", f"{side}-pips-corner-look-{b}")[c["box"]].any():
                        sys.exit(f"pip looks sheet: {floor}: over the body {c['k']} the looks {a} and {b} of `{side}` are ONE PICTURE: no sheet is written")
        for look in LOOKS:
            if not changed(f"marks-pips-corner-look-{look}", f"pictures-pips-corner-look-{look}")[c["box"]].any():
                sys.exit(f"pip looks sheet: {floor}: over the body {c['k']} A and B are ONE PICTURE in the look {look}: no sheet is written")
    # 4, held: blue's tone is a blue and none of plain's; wide's is plain's and holds more pixels.
    for side, _ in SIDES:
        (pt, pn), (wt, wn), (bt, _) = tones[(side, "plain")], tones[(side, "wide")], tones[(side, "blue")]
        if not (bt[2] > bt[1] > bt[0]) or bt == pt:
            sys.exit(f"pip looks sheet: {floor}: `{side}`: the tone `blue` brings is {hexa(bt)}, no blue or the plain pip's {hexa(pt)}: no sheet is written")
        if wt != pt or wn <= pn:
            sys.exit(f"pip looks sheet: {floor}: `{side}`: `wide` brings {hexa(wt)} in {wn} px, `plain` {hexa(pt)} in {pn} px: not the same tone in more pixels: no sheet is written")

    tiles = []
    for c in carriers:
        half = (pitch * (len(c["row"]) - 1) + size) / 2 + 10
        cols = slice(max(0, int(c["at"]["x"] - half)), min(W, int(c["at"]["x"] + half) + 1))
        top = c["box"][0].start
        own = changed("marks", "bare")[c["box"]]
        # The mark of Chill's own rows: the last run of rows (the nearest over the body).
        runs = runs_of(own.any(axis=1), 2)
        ry0, ry1 = top + runs[-1][0], top + runs[-1][1] + 1
        whole = (cols.start, max(0, ry0 - 12), cols.stop, min(H, ry1 + int(1.1 * px)))
        near = (max(0, int(c["cx"] - size * 1.1)), max(0, ry0 - 6), min(W, int(c["cx"] + size * 1.1) + 1), min(H, ry1 + 8))
        tiles.append({"c": c, "whole": whole, "near": near, "rows": (ry0, ry1)})
    # The ground beside the marks, read from the bare still: the row's band about each carrier's mark, where no mark stands.
    beside = []
    for t in tiles:
        x0, _, x1, _ = t["near"]
        ry0, ry1 = t["rows"]
        free = ~changed("marks", "bare")[ry0:ry1, x0:x1]
        beside.append(pics["bare"][ry0:ry1, x0:x1][free])
    ground = tuple(int(v) for v in np.median(np.concatenate(beside), axis=0))
    return {"floor": floor, "name": name, "pics": pics, "tiles": tiles, "size": size, "drawn": drawn, "counts": counts, "tones": tones, "ground": ground,
            "point": f.get("pxPerPt", 1), "W": W, "H": H}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts", required=True)
    ap.add_argument("--window", default="wide")
    ap.add_argument("--view", default="widest")
    ap.add_argument("--grounds", required=True, help="<floor>=<the ground in words>, comma between")
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    q = ap.parse_args()
    if q.window not in WINDOWS or q.view not in VIEWS:
        sys.exit("pip looks sheet: no such window or view")
    facts = json.load(open(q.facts))
    drawing = facts.get("drawing", "UNKNOWN")
    grounds = [ground_of(q, facts, q.window, q.view, *g.split("=", 1)) for g in q.grounds.split(",")]

    def cut(g, shot, box, k):
        im = Image.fromarray(g["pics"][shot][box[1]:box[3], box[0]:box[2]].astype(np.uint8))
        return im.resize((im.width * k, im.height * k), Image.NEAREST) if k > 1 else im

    # A cell: every carrier's whole row at true size side by side; under it the first carrier of one stack and of two, enlarged.
    def nears(g):
        out = []
        for n in sorted({t["c"]["stacks"] for t in g["tiles"]}):
            out.append(next(t for t in g["tiles"] if t["c"]["stacks"] == n))
        return out

    cellw = 0
    for g in grounds:
        cellw = max(cellw, sum(t["whole"][2] - t["whole"][0] + PAD for t in g["tiles"]), sum((t["near"][2] - t["near"][0]) * ZOOM + PAD for t in nears(g)))
    cellw += PAD
    width = max(PAD * 4 + cellw * len(LOOKS), 1300)
    proved = ("PROVED by this script before it wrote, read back from the drawn pictures, on each ground: every still HELD; a mark's box read back from the drawn row of five ("
              + ", ".join(f"{g['name']} {g['drawn']:.1f} px" for g in grounds) + f"; the facts: {grounds[0]['size']:.1f} px); each still with pips differs from its still with none, and every pixel that differs "
              "lies in the column of a mark of Chill of a body that carries stacks, over that body; over each such body the three looks differ pairwise in A and in B, and A from B in each; the tone the pips "
              "bring in the most pixels is in BLUE a blue and none of PLAIN's, and in WIDE PLAIN's own in more pixels (A, " + grounds[0]["name"] + ": plain " + hexa(grounds[0]["tones"][("marks", "plain")][0])
              + f" in {grounds[0]['tones'][('marks', 'plain')][1]} px, wide in {grounds[0]['tones'][('marks', 'wide')][1]} px, blue " + hexa(grounds[0]["tones"][("marks", "blue")][0]) + ").")
    said = ("READ BACK the same way and proved of nothing, the ratio of the lights of a pip's middle and of the ground beside the mark (the web's measure of contrast; 1 is no difference): "
            + "; ".join(f"{g['name']} (ground {hexa(g['ground'])}): plain and wide {ratio(g['tones'][('marks', 'plain')][0], g['ground']):.2f}, blue {ratio(g['tones'][('marks', 'blue')][0], g['ground']):.2f}" for g in grounds)
            + ". The outline about every pip is the marks' own dark one in all three.")
    print("pip looks sheet: " + proved)
    print("pip looks sheet: " + said)
    faults = [ln.strip() for ln in open(q.faults).read().splitlines() if ln.strip()] if q.faults else []
    fb, fs, fl = font(22, True), font(15), font(14, True)
    g0 = grounds[0]
    words = [
        f"{WINDOWS[q.window]} {g0['W']}x{g0['H']}, {VIEWS[q.view]}: a mark's box {g0['size']:.1f} px ({g0['point']:g} px a point), the smallest a mark is drawn in the game's judged windows. Each body of the dev lay that shows Chill, "
        "its stacks WRITTEN BY HAND (no word of the rules says a body's stacks). The way is CORNER, the working way since the lead's look of Dec 7, 2026, 9:35 PM MT.",
        "From the left: PLAIN (the working pip: its middle of the flake's own pale tone), then the two offers for the pale ground: WIDE (a wider pale middle, the same tone) and BLUE (the plain pip's size, its middle a Frost blue, "
        "a PICK of the painter: no name of the plan or the data says one). Over each: every such body's row at TRUE SIZE; under it the mark of Chill of the first body with one stack and with two, "
        f"each pixel {ZOOM} by {ZOOM}, nothing smoothed.",
        "THE PALE AND THE DARK FLOOR ARE NOT THE GAME'S PAINTED ONES: this dev page enters the painted pack of land 1 alone and draws the other floors as the scene codes them (flat). They stand for grounds of that light, no more.",
        "HELD: every still is the held picture of the lay. DEV ALONE: nothing of the game draws a status mark; the rows, the stacks and the look are handed by hand on the dev page. "
        f"The game's own drawer drew every still; this script pastes no mark. Working pictures, not approved. Drawn in {drawing}: the GPU is UNKNOWN.",
        proved,
        said,
    ]
    lines = [(ln, fb, 30) for ln in wrap("Dusk Knight: Chill's stack pips in the corner way, the working pip beside two offers for the pale ground, on three grounds, A (by code) and B (from the pictures), HELD", fb, width - PAD * 4)]
    lines += [(ln, fs, 20) for w in words for ln in wrap(w, fs, width - PAD * 4)]
    fault_lines = [ln for w in (["WHAT THE PAINTER SAYS, and what a fresh eye would fault (by the kinds of kit/FAULTS.md; no picture gets a number):"] + faults) for ln in wrap(w, fs, width - PAD * 4)] if faults else []
    height = PAD * 2 + sum(s for _, _, s in lines) + 8 + len(fault_lines) * 20 + PAD + 24
    for g in grounds:
        hw = max(t["whole"][3] - t["whole"][1] for t in g["tiles"])
        hn = max((t["near"][3] - t["near"][1]) * ZOOM for t in nears(g))
        height += 34 + 2 * (22 + hw + 4 + hn + PAD) + PAD
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD * 2
    for ln, fnt, s in lines:
        d.text((PAD * 2, y), ln, font=fnt, fill=INK)
        y += s
    y += 8
    for j, tag in enumerate(("PLAIN (the working pip)", "WIDE (offer: a wider pale middle)", "BLUE (offer: a Frost-blue middle)")):
        d.text((PAD * 2 + j * cellw, y), tag, font=fl, fill=INK)
    y += 24
    for g in grounds:
        d.text((PAD * 2, y), f"ON {g['name'].upper()} ({g['floor']}): bodies with " + ", ".join(f"{t['c']['stacks']}" for t in g["tiles"]) + " stacks of Chill, written by hand", font=fb, fill=INK)
        y += 34
        hw = max(t["whole"][3] - t["whole"][1] for t in g["tiles"])
        hn = max((t["near"][3] - t["near"][1]) * ZOOM for t in nears(g))
        for side, name in SIDES:
            d.text((PAD * 2, y), f"{name}: the rows at true size; under them the mark of Chill with one stack and with two, enlarged", font=fl, fill=INK)
            y += 22
            for j, look in enumerate(LOOKS):
                shot = f"{side}-pips-corner-look-{look}"
                x = PAD * 2 + j * cellw
                for t in g["tiles"]:
                    a = cut(g, shot, t["whole"], 1)
                    sheet.paste(a, (x, y))
                    d.rectangle((x - 1, y - 1, x + a.width, y + a.height), outline=(150, 150, 150))
                    x += a.width + PAD
                x = PAD * 2 + j * cellw
                for t in nears(g):
                    b = cut(g, shot, t["near"], ZOOM)
                    sheet.paste(b, (x, y + hw + 4))
                    d.rectangle((x - 1, y + hw + 3, x + b.width, y + hw + 4 + b.height), outline=(150, 150, 150))
                    x += b.width + PAD
            y += hw + 4 + hn + PAD
        y += PAD
    for ln in fault_lines:
        d.text((PAD * 2, y), ln, font=fs, fill=INK)
        y += 20
    sheet = sheet.crop((0, 0, width, min(height, y + PAD)))
    os.makedirs(q.out_dir, exist_ok=True)
    out = os.path.join(q.out_dir, f"Dusk Knight - Chill's stack pips in the corner way, the working pip beside two offers for the pale ground, three grounds, {WINDOWS[q.window]}, {VIEWS[q.view]}, HELD - {sheet.size[0]}x{sheet.size[1]}.png")
    sheet.save(out, optimize=True)
    weight = os.path.getsize(out)
    if weight >= MOST:
        os.remove(out)
        sys.exit(f"pip looks sheet: the sheet weighs {weight} bytes, {MOST} or more: not written")
    print(f"pip looks sheet: {out} {sheet.size[0]}x{sheet.size[1]}, {weight} bytes")


main()
