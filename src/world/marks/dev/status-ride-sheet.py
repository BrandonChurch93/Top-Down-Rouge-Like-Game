#!/usr/bin/env python3
"""
MARKS 165: THE ROW OF STATUS MARKS OVER A FOE IN A RIDE OF THE RULES, READ BACK FROM THE DRAWN PICTURES (the
lead's order of Dec 8, 2026, 8:57 AM MT: "a still of a real ride with marked foes in the four windows"; his
addition of 10:03 AM MT: "the step before the Revive prompt opens, the first step under it and the step it
closes, on a body that bears a health mark and a row ... do the rows hop?").

The stills are made by dev/status-ride-still.mjs TWICE of the same ride, tick for tick: of the build that lays
the rows (<dir>/union) and of the same build with the rows of the kind status not registered (<dir>/norow).
What differs between the two IS what the rows drew. This script
  PROVES that each pair of stills differs (ends 1 where a pair is the same or of two sizes, or where the two
  rides do not hold the same marked foes);
  reads each row back: the differing pixels, gathered into marks and the marks of one height side by side into
  rows, each row given to the marked foe it stands over (its middle across within TOL of the body's);
  lays, for each window, a sheet of cuts of the stage AT ITS OWN PIXELS (a whole stage is over the 3 MB of a
  proof), and for --revive windows the three steps of the prompt side by side, with the row's foot over the
  body's middle in each, in pixels.
Every figure of it is a tool's: STATED. A LIVE RIDE: nothing is held, each still is one picture of the game.

  python3 src/world/marks/dev/status-ride-sheet.py --dir out/work/marks/status-ride --sha <the marks' sha>
      --scene <the scene's sha> --out <folder> [--revive wide,phoneUpright] [--first]
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK = (20, 20, 24)
PAPER = (244, 242, 236)
PAD = 16
GAP = 12
WINDOWS = {"wide": "computer", "ipad": "iPad", "phoneUpright": "phone upright", "phoneSideways": "phone sideways"}
# The tool's own, of the reading alone (pixels of a picture, no number of the game):
CRUMB = 8        # what differs in a patch lower or narrower than this is a crumb of a mark, not a mark
TOL = 4          # a row is a body's where its middle across lies within this of the body's
ASIDE = 40       # the most a picture is looked for aside of the rules' places, across
SPREAD = 2       # rows whose feet move within this of the middle one move as one
REACH = 6        # a row is looked for no higher over a body's middle than this many of its radii
CUT = (620, 520)  # a cut of the stage on a window's sheet, broad and high
STEP = (440, 420)  # a cut of the stage on a sheet of the prompt's three steps
PLAIN = "regular"
STEPS = {"before": "THE STEP BEFORE THE PROMPT OPENS", "open": "THE FIRST STEP UNDER THE PROMPT", "closed": "THE STEP IT CLOSES (Rise again)"}


def stop(why):
    print(f"status ride sheet: {why}", file=sys.stderr)
    sys.exit(1)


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


def load(path):
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.int32)


def twin(folder, still):
    """The still of the build that lays no row, of the same ride and tick."""
    return os.path.join(folder, "norow", os.path.basename(still["file"]))


def read_rows(with_rows, without, still):
    """The rows read back: what differs, gathered into marks, the marks into rows, each row given to its foe."""
    if with_rows.shape != without.shape:
        stop(f"{os.path.basename(still['file'])}: the two stills are of two sizes")
    differs = np.abs(with_rows - without).sum(axis=2) > 0
    count = int(differs.sum())
    if count == 0:
        stop(f"{os.path.basename(still['file'])}: the still with the rows and the still without are the same")
    labels, _ = ndi.label(ndi.binary_dilation(differs, iterations=1), structure=np.ones((3, 3)))
    marks = []
    for part in ndi.find_objects(labels):
        ys, xs = np.nonzero(differs[part])
        marks.append([part[1].start + int(xs.min()), part[0].start + int(ys.min()), part[1].start + int(xs.max()) + 1, part[0].start + int(ys.max()) + 1, int(len(xs))])
    # Marks side by side at one height are a row: they share most of their height and stand nearer than half of it.
    # A crumb (a few pixels of a mark that is else hidden) is no mark to give a body.
    crumbs = [m for m in marks if m[3] - m[1] < CRUMB or m[2] - m[0] < CRUMB]
    marks = sorted((m for m in marks if m not in crumbs), key=lambda m: m[0])
    rows = []
    for m in marks:
        for r in rows:
            shared = min(r[3], m[3]) - max(r[1], m[1])
            least = min(r[3] - r[1], m[3] - m[1])
            if least > 0 and shared >= 0.8 * least and m[0] - r[2] <= 0.5 * max(r[3] - r[1], m[3] - m[1]) and abs((r[3] - r[1]) - (m[3] - m[1])) <= 2:
                r[2], r[1], r[3], r[4], r[5] = max(r[2], m[2]), min(r[1], m[1]), max(r[3], m[3]), r[4] + m[4], r[5] + 1
                break
        else:
            rows.append(m + [1])
    foes = [f for f in still["marked"] if f["inside"]]
    given, used = {}, set()
    # THE PICTURE MAY STAND ASIDE OF THE RULES' PLACES (a shake of the picture at a blow): how far across is
    # read first, as the offset most rows have from a body under them.
    offs = {}
    for f in foes:
        for r in rows:
            if r[3] <= f["px"]["y"] + f["radiusPx"] and f["px"]["y"] - r[3] <= REACH * f["radiusPx"]:
                o = round((r[0] + r[2]) / 2 - f["px"]["x"])
                if abs(o) <= ASIDE:
                    offs[o] = offs.get(o, 0) + 1
    aside = 0
    if offs:
        most = max(offs.values())
        # An offset and its neighbours (a half pixel either way falls in two): the one with the most about it.
        aside = min((o for o in offs), key=lambda o: (-(offs.get(o - 1, 0) + offs[o] + offs.get(o + 1, 0)), abs(o)))
    # The nearest across first; a row is one body's alone.
    pairs = []
    for f in foes:
        for i, r in enumerate(rows):
            off = abs((r[0] + r[2]) / 2 - (f["px"]["x"] + aside))
            if off <= TOL and r[3] <= f["px"]["y"] + f["radiusPx"] and f["px"]["y"] - r[3] <= REACH * f["radiusPx"]:
                pairs.append((off, f["px"]["y"] - r[3], f["id"], i))
    # A body of another form than the plain one first (its marks are the larger: the row of the most pixels
    # within reach is his, so that a crumb of a neighbour's mark is not taken for it); then the nearest across.
    form = {f["id"]: f["form"] for f in foes}
    order = sorted(pairs, key=lambda p_: (form[p_[2]] == PLAIN, -rows[p_[3]][4] if form[p_[2]] != PLAIN else p_[0], p_[1]))
    for off, _gap, fid, i in order:
        if fid in given or i in used:
            continue
        given[fid] = i
        used.add(i)
    out = []
    for f in foes:
        r = rows[given[f["id"]]] if f["id"] in given else None
        out.append({"id": f["id"], "form": f["form"], "shown": f["shown"], "px": f["px"], "radiusPx": f["radiusPx"], "apart": f.get("apart"),
                    "box": None if r is None else r[:4], "marks": None if r is None else r[5], "pixels": None if r is None else r[4],
                    "footOverMiddle": None if r is None else f["px"]["y"] - r[3]})
    others = [r for i, r in enumerate(rows) if i not in used] + [c + [1] for c in crumbs]
    return count, out, others, aside


def same_ride(a, b, what):
    """The two builds rode one ride: the same tick, the same marked foes at the same places."""
    key = lambda s: (s["tick"], s["overlay"], [(m["id"], m["form"], tuple(m["shown"]), m["px"]["x"], m["px"]["y"]) for m in s["marked"]])
    if key(a) != key(b):
        stop(f"{what}: the ride with the rows and the ride without do not hold the same marked foes at tick {a['tick']}")


def cut_box(size, middle, most):
    """A box of `most` (broad, high) about a middle, kept inside a stage of `size` (broad, high)."""
    w, h = min(most[0], size[0]), min(most[1], size[1])
    x = int(min(max(middle[0] - w / 2, 0), size[0] - w))
    y = int(min(max(middle[1] - h / 2, 0), size[1] - h))
    return (x, y, x + w, y + h)


def said_rows(rows, box):
    """One line of the rows of a cut: each as its body, its words, its marks' box and its foot over the body's middle."""
    inside = [r for r in rows if box[0] <= r["px"]["x"] < box[2] and box[1] <= r["px"]["y"] < box[3]]
    read = [r for r in inside if r["box"] is not None]
    plain = sorted({r["box"][3] - r["box"][1] for r in read if r["form"] == PLAIN})
    other = [f"{r['form']} [{' '.join(r['shown'])}] marks {r['marks']} of {r['box'][3] - r['box'][1]} px high, the row's foot {r['footOverMiddle']} px over the body's middle" for r in read if r["form"] != PLAIN]
    line = f"{len(inside)} marked foes in this cut, {len(read)} rows read back whole or in part ({len(inside) - len(read)} not read: hidden, or its marks not told from a neighbour's)."
    if plain:
        line += f" Plain foes: marks {', '.join(str(p) for p in plain)} px high as drawn (a mark's differing pixels: its box, less where it is hidden)."
    if other:
        line += " " + "; ".join(other) + "."
    return line


def lay(title, heads, cuts, notes, faults, path):
    """A sheet: its title, its head lines, the cuts side by side each under its own label, the notes and the faults."""
    ft, fb, fs = font(15, True), font(12, True), font(12)
    broad = max(sum(c["img"].width for c in cuts) + GAP * (len(cuts) - 1), 900)
    lines = [(ft, l) for l in wrap(title, ft, broad)]
    for h in heads:
        lines += [(fs, l) for l in wrap(h, fs, broad)]
    label_lines = [wrap(c["label"], fb, c["img"].width) for c in cuts]
    under_lines = [wrap(c["under"], fs, c["img"].width) for c in cuts]
    tail = []
    for n in notes:
        tail += [(fs, l) for l in wrap(n, fs, broad)]
    tail.append((fb, "WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md, the kinds), the painter's own look:"))
    tail += [(fs, l) for l in wrap(faults, fs, broad)]
    high = lambda pairs: sum(f.size + 5 for f, _ in pairs)
    top = PAD + high(lines) + GAP
    labels = max(len(l) for l in label_lines) * (fb.size + 5)
    pictures = max(c["img"].height for c in cuts)
    unders = max(len(l) for l in under_lines) * (fs.size + 5)
    total = top + labels + pictures + 6 + unders + GAP + high(tail) + PAD
    sheet = Image.new("RGB", (broad + 2 * PAD, total), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for f, l in lines:
        d.text((PAD, y), l, font=f, fill=INK)
        y += f.size + 5
    y = top
    x = PAD
    for c, ll, ul in zip(cuts, label_lines, under_lines):
        for i, l in enumerate(ll):
            d.text((x, y + i * (fb.size + 5)), l, font=fb, fill=INK)
        sheet.paste(c["img"], (x, y + labels))
        for i, l in enumerate(ul):
            d.text((x, y + labels + pictures + 6 + i * (fs.size + 5)), l, font=fs, fill=INK)
        x += c["img"].width + GAP
    y = top + labels + pictures + 6 + unders + GAP
    for f, l in tail:
        d.text((PAD, y), l, font=f, fill=INK)
        y += f.size + 5
    sheet.save(path, optimize=True)
    return sheet.size


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--sha", required=True)
    ap.add_argument("--scene", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--revive", default="")
    ap.add_argument("--first", action="store_true", help="a first laying, to be looked at: the faults are not yet written")
    a = ap.parse_args()
    faults = {}
    said = os.path.join(HERE, "status-ride-faults.txt")
    if os.path.exists(said):
        for line in open(said, encoding="utf-8"):
            if ": " in line:
                key, words = line.split(": ", 1)
                faults[key.strip()] = words.strip()
    os.makedirs(a.out, exist_ok=True)
    union = (f"A THROWAWAY UNION, NEVER PUSHED: the marks' {a.sha[:10]} with the scene's {a.scene[:10]} (the scene lists the row, the marks' painter lays it). "
             "THE MARKS ARE LAID BY CODE, A STAND-IN: the register holds no frame status-mark/<look>. A LIVE RIDE, nothing held. Drawn in software (SwiftShader); a real GPU is UNKNOWN.")
    facts = {}
    for window, words in WINDOWS.items():
        both = [json.load(open(os.path.join(a.dir, side, f"marked-{window}.json"), encoding="utf-8")) for side in ("union", "norow")]
        cuts, lines = [], []
        for still, bare in zip(both[0]["stills"], both[1]["stills"]):
            same_ride(still, bare, f"{window}")
            pic = load(still["file"])
            count, rows, others, aside = read_rows(pic, load(twin(a.dir, still)), still)
            inside = [r for r in rows]
            elites = [r for r in inside if r["form"] != PLAIN and r["apart"] is not None]
            # The cut: where one elite stands apart from the knight, about him; else about the marked foes.
            lone = [r for r in elites if r["apart"] >= 4]
            if lone and len(lone) == len(elites) and len(elites) == 1:
                # About him, his row and the knight: the middle of the box that holds the three.
                pts = [(lone[0]["px"]["x"], lone[0]["px"]["y"]), (still["riderPx"]["x"], still["riderPx"]["y"])]
                if lone[0]["box"] is not None:
                    pts += [(lone[0]["box"][0], lone[0]["box"][1]), (lone[0]["box"][2], lone[0]["box"][3])]
                mid = ((min(p[0] for p in pts) + max(p[0] for p in pts)) / 2, (min(p[1] for p in pts) + max(p[1] for p in pts)) / 2)
            else:
                # About the marked foes: the middle one across and the middle one down (a pack, not the knight far from it).
                xs, ys = sorted(r["px"]["x"] for r in inside), sorted(r["px"]["y"] for r in inside)
                mid = (xs[len(xs) // 2], ys[len(ys) // 2])
            box = cut_box((still["width"], still["height"]), mid, CUT)
            cuts.append({
                "img": Image.fromarray(pic[box[1]:box[3], box[0]:box[2]].astype(np.uint8)),
                "label": f"TICK {still['tick']}: the stage from ({box[0]}, {box[1]}) to ({box[2]}, {box[3]}) of {still['width']}x{still['height']}, at its own pixels. Weapons held: {', '.join(still['weapons'])}.",
                "under": said_rows(rows, box) + f" In the whole stage: {len(inside)} marked foes inside, {count} pixels differ from the still without rows, {len(others)} gatherings of them given to no body."
                         + (f" This picture stands {abs(aside)} px {'left' if aside < 0 else 'right'} of the rules' places (a shake of the picture)." if aside != 0 else ""),
            })
            lines.append(f"{window} tick {still['tick']}: {count} pixels differ; {len([r for r in rows if r['box'] is not None])} of {len(rows)} rows read back; {len(others)} gatherings given to no body")
            facts[f"{window}-t{still['tick']}"] = {"differ": count, "rows": rows, "others": others, "cut": box}
        first = both[0]["stills"][0]
        name = f"Dusk Knight - status rows in a ride of the rules, {words}, throwaway union"
        key = window
        if key not in faults and not a.first:
            stop(f"no faults said for {key} in status-ride-faults.txt")
        size = lay(
            f"THE ROW OF STATUS MARKS OVER A FOE, IN THE GAME ITSELF: {words.upper()} ({first['width']}x{first['height']}), a ride of the rules",
            [union,
             f"The ride: level {first['level']}, the Ride screen's own start with the starter {first['starter']} (seed {first['seed']}), the stick never touched, a card pressed where a hand asks one; "
             "THE KNIGHT IS KEPT ALIVE BY THE RULES' OWN TEST SWITCH (RunStart.keptAlive), so that a knight no one steers lives to meet an elite. Every status is laid by his weapons, by the rules.",
             "PROVED by the script that made this sheet: each still was drawn a second time of the same ride on the same build with the rows not registered, and the two differ (the counts under each cut); the rows are read back from what differs."],
            cuts, [], faults.get(key, "NOT YET SAID: a first laying, to be looked at."),
            os.path.join(a.out, "x.png"))
        final = os.path.join(a.out, f"{name} - {size[0]}x{size[1]}.png")
        os.replace(os.path.join(a.out, "x.png"), final)
        for l in lines:
            print(f"status ride sheet: MEASURED {l}")
        print(f"status ride sheet: {final} {os.path.getsize(final)} bytes")
    for window in [w for w in a.revive.split(",") if w]:
        words = WINDOWS[window]
        both = [json.load(open(os.path.join(a.dir, side, f"revive-{window}.json"), encoding="utf-8")) for side in ("union", "norow")]
        cuts, feet, told = [], {}, []
        elite = None
        for still, bare in zip(both[0]["stills"], both[1]["stills"]):
            same_ride(still, bare, f"revive {window}")
            pic = load(still["file"])
            bare_pic = load(twin(a.dir, still))
            count, rows, others, aside = read_rows(pic, bare_pic, still)
            with_mark = [r for r in rows if r["form"] != PLAIN]
            if len(with_mark) != 1:
                stop(f"revive {window} {still['label']}: {len(with_mark)} marked bodies of another form than {PLAIN} inside the stage, one was looked for")
            row = with_mark[0]
            # HIS ROW ALONE: a third drawing of the same ride, of the build that lays the rows of no plain foe
            # (<dir>/elite), so that no neighbour's mark is taken for his where the marks pile.
            lone = os.path.join(a.dir, "elite", os.path.basename(still["file"]))
            if not os.path.exists(lone):
                stop(f"revive {window} {still['label']}: no still of the build that lays his row alone ({lone})")
            alone = dict(still, marked=[m for m in still["marked"] if m["form"] != PLAIN])
            _, his, strays, _ = read_rows(load(lone), bare_pic, alone)
            if len(strays) > 0:
                stop(f"revive {window} {still['label']}: {len(strays)} gatherings beside his row in the drawing of his row alone")
            row = his[0]
            if elite is None:
                elite = row
            if row["box"] is None:
                stop(f"revive {window} {still['label']}: the row of the body with a health mark was not read back")
            box = cut_box((still["width"], still["height"]), (elite["px"]["x"], elite["px"]["y"] - elite["radiusPx"]), STEP)
            feet[still["label"]] = row["footOverMiddle"]
            plain = [r for r in rows if r["form"] == PLAIN and r["box"] is not None]
            cuts.append({
                "img": Image.fromarray(pic[box[1]:box[3], box[0]:box[2]].astype(np.uint8)),
                "label": f"{STEPS[still['label']]}: tick {still['tick']}, overlay {still['overlay'] or 'none'}",
                "under": f"The {row['form']} [{' '.join(row['shown'])}] at ({row['px']['x']}, {row['px']['y']}): its row's marks from ({row['box'][0]}, {row['box'][1]}) to ({row['box'][2]}, {row['box'][3]}), THE ROW'S FOOT {row['footOverMiddle']} px OVER THE BODY'S MIDDLE. "
                         f"{count} pixels differ from the still without rows; {len(plain)} rows of plain foes read back.",
            })
            told.append((still["label"], still["tick"], row, plain, count, aside))
            facts[f"revive-{window}-{still['label']}"] = {"differ": count, "rows": rows, "his": row, "others": others, "cut": box, "aside": aside}
        # THE PICTURE SHAKES at the blow that fells him: the whole field stands aside of the rules' places in a
        # step. So the row is told AGAINST THE ROWS OF THE PLAIN FOES, which stand over one top of their bodies
        # and have no health mark to lose: how far their feet move against their own bodies from step to step is
        # the picture's own move, and what the elite's row moves beyond that is its hop.
        def moved(one, two):
            a_, b_ = {r["id"]: r["footOverMiddle"] for r in one[3]}, {r["id"]: r["footOverMiddle"] for r in two[3]}
            both_ = sorted(a_[i] - b_[i] for i in a_ if i in b_)
            return both_
        opens, closes = moved(told[0], told[1]), moved(told[1], told[2])
        if not opens or not closes:
            stop(f"revive {window}: no row of a plain foe was read back in two steps one after the other: the picture's own move is not known")
        mid = lambda v: v[len(v) // 2]
        near = lambda v: len([x for x in v if abs(x - mid(v)) <= SPREAD])
        down = (feet["before"] - feet["open"]) - mid(opens)
        up = (feet["closed"] - feet["open"]) + mid(closes)
        asides = [t[5] for t in told]
        hop = (f"THE ROW OF THE BODY WITH A HEALTH MARK HOPS: as the prompt opens it comes {abs(down)} px {'DOWN' if down > 0 else 'UP'} against the field (the health mark is hidden and the row is laid on the body's own top), "
               f"and as it closes it goes {abs(up)} px {'UP' if up > 0 else 'DOWN'} again."
               if down != 0 or up != 0 else
               "THE ROW OF THE BODY WITH A HEALTH MARK DOES NOT HOP: against the field it stands at one height in all three steps.")
        still_plain = (f" HOW IT IS TOLD: the row's foot over the body's middle as the rules place it is {feet['before']}, {feet['open']} and {feet['closed']} px in the three steps; THE PICTURE ITSELF SHAKES at the blow "
                       f"(it stands {asides[0]}, {asides[1]} and {asides[2]} px across from the rules' places in the three), so the rows of the plain foes, which have no health mark to lose, are the measure: "
                       f"against their own bodies their feet come {mid(opens)} px down as it opens (the middle one of {len(opens)} rows read in both steps, {near(opens)} of them within {SPREAD} px of it) and go {mid(closes)} px down as it closes "
                       f"(the middle one of {len(closes)}, {near(closes)} within {SPREAD} px of it); that is taken as the picture's own move. A row further off is a mark of the pile given to a wrong body. "
                       "THE ROWS OF THE PLAIN FOES DO NOT HOP: but for those, they move as one with the picture.")
        first = both[0]["stills"][0]
        key = f"revive-{window}"
        if key not in faults and not a.first:
            stop(f"no faults said for {key} in status-ride-faults.txt")
        name = f"Dusk Knight - status row through the Revive prompt, {words}, throwaway union"
        size = lay(
            f"DO THE ROWS HOP AS THE REVIVE PROMPT OPENS AND CLOSES? {words.upper()} ({first['width']}x{first['height']}), three steps of a ride of the rules, at their own pixels",
            [union,
             f"The ride: level {first['level']}, the Ride screen's own start with the starter {first['starter']} and THE REVIVE BOUGHT (seed {first['seed']}); the knight can die (no test switch). "
             "The stick is held away from the foes until an elite stands, then at the elite (dev/status-ride-still.mjs, --steer hunt); he falls beside it by the rules and Rise again is pressed.",
             "PROVED by the script that made this sheet: each of the three stills was drawn a second time of the same ride on the same build with the rows not registered, and each pair differs (the counts under each cut); the rows' places are read back from what differs. "
             "The row of the body with the health mark is read from a third drawing of the same ride in which the rows of the plain foes are not laid, so that no neighbour's mark is taken for his."],
            cuts, ["MEASURED from the drawn pictures: " + hop + still_plain], faults.get(key, "NOT YET SAID: a first laying, to be looked at."),
            os.path.join(a.out, "x.png"))
        final = os.path.join(a.out, f"{name} - {size[0]}x{size[1]}.png")
        os.replace(os.path.join(a.out, "x.png"), final)
        print(f"status ride sheet: MEASURED revive {window}: the foot of the row of the body with a health mark over its middle: before {feet['before']} px, open {feet['open']} px, closed {feet['closed']} px; "
              f"the picture aside {asides} px; plain rows' feet moved as it opens {opens}, as it closes {closes}; THE HOP: {down} px down as it opens, {up} px up as it closes")
        print(f"status ride sheet: {final} {os.path.getsize(final)} bytes")
    with open(os.path.join(a.dir, "read-back.json"), "w", encoding="utf-8") as f:
        json.dump(facts, f, indent=1)


if __name__ == "__main__":
    main()
