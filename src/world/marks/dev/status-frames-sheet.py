#!/usr/bin/env python3
"""
MARKS 167: THE ROW OF STATUS MARKS OVER A FOE WITH THE PAINTED PICTURES OF THE REGISTER, AND UNDER THE REVIVE
PROMPT (the lead's row O2099; his orders of Dec 8, 2026, 10:53 AM and 11:17 AM MT: "on a union with both: the
register read in the place of the stand-in, your three steps again under the prompt (report only), the stills
again with the pictures, and one more ride showing Chill pips, Bleed, Shock and three words"; 10:53 AM: "no
row drawn under the prompt (0 pixels differ from the still without rows), and the elites row at the same foot
over his body the step before the prompt and the step it closes"; and his question of 11:41 AM: "which of
the two hides the rows of the foes at the knight, his own item or the fire").

FIVE SHEETS, from the stills of dev/status-ride-still.mjs (--twins, --hides) on a THROWAWAY UNION, never pushed
and never committed: the marks' sha with the scene's cure and the sheets' frames, built twice: as it is, and
with the hook of dev/status-size-probe.patch.txt in the marks' painter.
  1, 2  the three steps of the Revive prompt, the computer and the upright phone
  3     the four windows of MARKS 165 again, the rows now of the pictures
  4     one more ride: Chill with its pips, Bleed, Shock, rows of three and four words
  5     what hides a row at the knight
IT PROVES before it writes, from the DRAWN pictures, and ends 1 where one fails:
  every step drawn twice as it ships is one picture; the build with the hook, no word handed, draws what the
  build without it draws (the steps of the prompt); under the prompt the picture with rows is the picture
  without (0 pixels); at every other step rows are drawn, and the rows of the register's pictures differ from
  the rows by code; the lines the hook set to nothing were set back and the first picture came again.
Every figure of it is a tool's: STATED until a test holds it.

  python3 -B src/world/marks/dev/status-frames-sheet.py --data <folder> --sha <the marks'> --cure <the scene's>
      --frames <the sheets'> --out <folder> [--faults <txt>]
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK = (20, 20, 24)
PAPER = (244, 242, 236)
PAD = 16
GAP = 10
# The sheet's own, of the laying and the reading alone (pixels of a picture, no number of the game):
CUT = (400, 300)      # a cut of a still at the stage's own pixels
PROMPT = (560, 400)   # a cut of a step of the prompt
ROW = (200, 70)       # the part about one whole row of the second ride, shown enlarged
DETAIL = (100, 76)    # the part of a cut that is shown enlarged
TIMES = 3             # how many times enlarged (each pixel a square: nothing is smoothed)
AWAY = 2.5            # a row this far of the knight (the tool's `apart`) is not under his own item: such a one is shown enlarged first
ALONE = 90            # a plain foe's mark is read back where no other marked foe stands nearer than this
REACH = (36, 90)      # a foe's mark is looked for this far aside of its place and this far over its top
WHOLE = ("elite", "namedElite", "giant", "boss")
WINDOWS = {"wide": "the computer", "ipad": "the iPad", "phoneUpright": "the upright phone", "phoneSideways": "the phone on its side"}
FOUR = {"wide": (5799, 7469), "ipad": (5756, 7463), "phoneUpright": (5719, 7390), "phoneSideways": (5793, 7564)}


def stop(why):
    print(f"status frames sheet: {why}", file=sys.stderr)
    sys.exit(1)


def setting(name):
    """A setting of the data by its name (src/data/settings.json): a number."""
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "data", "settings.json")
    got = json.load(open(path, encoding="utf8")).get(name)
    if not isinstance(got, dict) or not isinstance(got.get("value"), (int, float)):
        stop(f"the name {name} is no number of src/data/settings.json")
    return got["value"]


def prose(name):
    """A number the data reads from the plan's prose, by its name (src/data/views.json, `prose`)."""
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "data", "views.json")
    got = json.load(open(path, encoding="utf8")).get("prose", {}).get(name)
    if not isinstance(got, dict) or not isinstance(got.get("value"), (int, float)):
        stop(f"the name {name} is no number of the prose of src/data/views.json")
    return got["value"]


def size_words():
    """The size of a mark over a plain foe as the rule that stands says it (the lead's ruling of Dec 8, 2026,
    12:35 PM MT; MARKS 169), its two sizes read from the data by their names and typed nowhere here (MARKS 172:
    the sheets of MARKS 167 said the plain size in points, the rule that ruling refused)."""
    return (f"over a plain foe the lesser of the mark's own and the greater of the chip's size ({setting('hud_status_chip_pt'):g} points of the screen) "
            f"and {setting('status_icon_plain_min_px'):g} pixels of the screen")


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


def differs(a, b):
    return np.abs(a - b).sum(axis=2) > 0


def box_of(mask):
    ys, xs = np.nonzero(mask)
    return None if len(xs) == 0 else [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]


def cut_at(mid, size, whole):
    size = (min(size[0], whole[0]), min(size[1], whole[1]))
    x = int(round(min(max(mid[0] - size[0] / 2, 0), whole[0] - size[0])))
    y = int(round(min(max(mid[1] - size[1] / 2, 0), whole[1] - size[1])))
    return (x, y, x + size[0], y + size[1])


def pic(arr, box):
    return Image.fromarray(arr[box[1]:box[3], box[0]:box[2]].astype(np.uint8))


def large(img):
    return img.resize((img.width * TIMES, img.height * TIMES), Image.NEAREST)


def px(n):
    return f"{n:.1f}".rstrip("0").rstrip(".")


def words_of(m):
    return " ".join(m["shown"])


def stills_of(folder, name, window):
    """The stills of one run of the tool: by label, each its twins (the picture as it ships under None)."""
    facts = json.load(open(os.path.join(folder, f"{name}-{window}.json")))
    out = {}
    for s in facts["stills"]:
        out.setdefault(s["label"], {})[s.get("twin")] = s
    return facts, out


def prove(what, twins, prompt=False):
    """The proofs of one step from its drawn twins; gives the arrays and the counts."""
    arr = {k: load(v["file"]) for k, v in twins.items()}
    ships, none, code, again = arr[None], arr["norow"], arr["code"], arr["again"]
    if differs(ships, again).any():
        stop(f"{what}: the step drawn twice as it ships is two pictures: nothing can be told from what differs")
    rows = int(differs(ships, none).sum())
    made = int(differs(ships, code).sum())
    if prompt:
        if rows != 0 or made != 0:
            stop(f"{what}: under the prompt the picture with rows differs from the picture without in {rows} px (by code: {made})")
    else:
        if rows == 0:
            stop(f"{what}: the picture with rows is the picture without: no row is drawn")
        if made == 0:
            stop(f"{what}: the rows as they ship are the rows by code: the register's pictures are not drawn")
    return arr, {"rows": rows, "pictures": made}


def row_of(arr, twins, m):
    """The box of one body's row alone, from the twin that draws it alone; none where none is drawn."""
    key = f"only-{m['id']}"
    if key not in twins:
        return None
    return box_of(differs(load(twins[key]["file"]), arr["norow"]))


def best_cut(still, size, forms=None):
    """The cut that holds the most marked foes of the still (of `forms` where given), about one of them."""
    whole = (still["width"], still["height"])
    inside = [m for m in still["marked"] if m["inside"]]
    best = None
    for m in inside:
        if forms and m["form"] not in forms:
            continue
        box = cut_at((m["px"]["x"], m["px"]["y"] - m["radiusPx"]), size, whole)
        n = sum(1 for o in inside if box[0] + 20 <= o["px"]["x"] < box[2] - 20 and box[1] + 40 <= o["px"]["y"] < box[3])
        kinds = len({w for o in inside if box[0] + 20 <= o["px"]["x"] < box[2] - 20 and box[1] + 40 <= o["px"]["y"] < box[3] for w in o["shown"]})
        if best is None or (kinds, n) > best[0]:
            best = ((kinds, n), box, m)
    if best is None:
        stop(f"tick {still['tick']}: no marked foe stands inside the stage")
    return best[1], best[2]


def most_seen(arr, still, cut, fallback):
    """The marked foe whose row shows the most (by the pixels that differ from no row over its top): one away of the knight first, one inside the cut first."""
    drawn = differs(arr[None], arr["norow"])
    best = None
    for m in still["marked"]:
        if not m["inside"]:
            continue
        within = cut[0] + 20 <= m["px"]["x"] < cut[2] - 20 and cut[1] + 40 <= m["px"]["y"] < cut[3]
        top = int(m["px"]["y"] - m["radiusPx"])
        x0, x1 = max(int(m["px"]["x"]) - REACH[0], 0), min(int(m["px"]["x"]) + REACH[0], still["width"])
        y0, y1 = max(top - REACH[1], 0), min(top + 10, still["height"])
        n = int(drawn[y0:y1, x0:x1].sum()) if x1 > x0 and y1 > y0 else 0
        key = (m.get("apart", AWAY) >= AWAY, within, len(m["shown"]), n)
        if best is None or key > best[0]:
            best = (key, m)
    return fallback if best is None or best[0][3] == 0 else best[1]


def detail_at(arr, still, m):
    """The part about one foe's row: the box of what differs from no row over its top, widened to the detail."""
    whole = (still["width"], still["height"])
    top = m["px"]["y"] - m["radiusPx"]
    wide = (2, 3) if m["form"] in WHOLE else (1, 1)
    x0, x1 = max(m["px"]["x"] - REACH[0] * wide[0], 0), min(m["px"]["x"] + REACH[0] * wide[0], whole[0])
    y0, y1 = max(top - REACH[1] * wide[1], 0), min(m["px"]["y"] if m["form"] in WHOLE else top + 10, whole[1])
    box = box_of(differs(arr[None], arr["norow"])[y0:y1, x0:x1])
    mid = (m["px"]["x"], top - 20) if box is None else (x0 + (box[0] + box[2]) / 2, y0 + (box[1] + box[3]) / 2)
    return cut_at(mid, DETAIL, whole)


def plain_sizes(arr, still):
    """The marks of plain foes of one word that stand alone, read back from what differs from no row: their boxes."""
    drawn = differs(arr[None], arr["norow"])
    labels, count = ndimage.label(ndimage.binary_dilation(drawn, iterations=2))
    inside = [m for m in still["marked"] if m["inside"]]
    out = []
    for m in inside:
        if m["form"] in WHOLE or len(m["shown"]) != 1:
            continue
        if any(o is not m and abs(o["px"]["x"] - m["px"]["x"]) < ALONE and abs(o["px"]["y"] - m["px"]["y"]) < ALONE for o in inside):
            continue
        top = m["px"]["y"] - m["radiusPx"]
        x0, x1 = max(m["px"]["x"] - REACH[0], 0), min(m["px"]["x"] + REACH[0], still["width"])
        y0, y1 = max(top - REACH[1], 0), min(top + 10, still["height"])
        ids = set(np.unique(labels[y0:y1, x0:x1])) - {0}
        if len(ids) != 1:
            continue
        box = box_of((labels == ids.pop()) & drawn)
        if box is None or box[2] - box[0] > REACH[0] * 2 or box[3] - box[1] > REACH[1]:
            continue
        out.append({"id": m["id"], "word": m["shown"][0], "form": m["form"], "drawn": [box[2] - box[0], box[3] - box[1]]})
    return out


def lay_sheet(title, lines, blocks, tail, out, name):
    """A sheet: the title, lines of words, blocks (each a list of rows of (picture, caption) and words under it), and the tail."""
    f_title, f_head, f_text, f_small = font(22, True), font(14, True), font(13), font(11)
    broad = max([sum(im.width for im, _ in row) + GAP * (len(row) - 1) for block in blocks for row in block["rows"]] + [1100])
    laid = []
    y = PAD
    laid.append(("t", title, f_title, y)); y += 34
    for line in lines:
        for part in wrap(line, f_text, broad):
            laid.append(("t", part, f_text, y)); y += 18
        y += 4
    for block in blocks:
        y += 8
        for part in wrap(block["head"], f_head, broad):
            laid.append(("t", part, f_head, y)); y += 20
        for row in block["rows"]:
            x = PAD
            high = max(im.height for im, _ in row)
            deep = 0
            for im, cap in row:
                laid.append(("p", im, (x, y)))
                parts = wrap(cap, f_small, im.width) if cap else []
                for n, part in enumerate(parts):
                    laid.append(("s", part, f_small, (x, y + high + 2 + n * 14)))
                deep = max(deep, len(parts) * 14)
                x += im.width + GAP
            y += high + 4 + deep + 6
        for line in block.get("under", []):
            for part in wrap(line, f_text, broad):
                laid.append(("t", part, f_text, y)); y += 18
            y += 4
    y += 6
    for bold, line in tail:
        fnt = f_head if bold else f_text
        for part in wrap(line, fnt, broad):
            laid.append(("t", part, fnt, y)); y += 20 if bold else 18
        y += 4
    w, h = broad + 2 * PAD, y + PAD
    sheet = Image.new("RGB", (w, h), PAPER)
    d = ImageDraw.Draw(sheet)
    for item in laid:
        if item[0] == "t":
            d.text((PAD, item[3]), item[1], font=item[2], fill=INK)
        elif item[0] == "s":
            d.text(item[3], item[1], font=item[2], fill=INK)
        else:
            sheet.paste(item[1], item[2])
    path = os.path.join(out, f"Dusk Knight - {name} - {w}x{h}.png")
    sheet.save(path, optimize=True)
    print(f"status frames sheet: {path} {os.path.getsize(path)} bytes")
    return path


def ride_words(still):
    kept = "the knight kept alive by the rules' own test switch (RunStart.keptAlive)" if still["keptAlive"] else "the knight dies by the rules"
    return f"level {still['level']}, starter {still['starter']}, seed {still['seed']}, {kept}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", required=True)
    ap.add_argument("--sha", required=True)
    ap.add_argument("--cure", required=True)
    ap.add_argument("--frames", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--faults")
    q = ap.parse_args()
    os.makedirs(q.out, exist_ok=True)
    said = {}
    if q.faults and os.path.exists(q.faults):
        for line in open(q.faults):
            if ":" in line:
                key, words = line.split(":", 1)
                said[key.strip()] = words.strip()
    unsaid = "NOT YET LOOKED AT."
    union = (f"A THROWAWAY UNION, NEVER PUSHED AND NEVER COMMITTED: the marks' {q.sha[:10]} with the scene's cure {q.cure[:8]} and the sheets' frames {q.frames[:8]} "
             "(the five pictures in the pack every land loads), built twice: as it is, and with a hook in the marks' painter (dev/status-size-probe.patch.txt) that can leave the rows out, "
             "lay them by code, or lay one body's row alone. THE HANDED SHA HOLDS NEITHER THE SCENE'S CODE, NOR THE FRAMES, NOR THE HOOK.")
    live = "A REAL RIDE OF THE RULES, LIVE, NOT HELD: nothing of a mark is set by hand; the knight's weapons lay the statuses, the scene lists the row, the marks' painter lays it."
    soft = "Drawn in software (SwiftShader); a real GPU is UNKNOWN."
    fault_head = "WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md, the kinds), the painter's own look:"
    read = {}

    # 1, 2: THE THREE STEPS OF THE PROMPT.
    for window in ("wide", "phoneUpright"):
        facts, steps = stills_of(os.path.join(q.data, "revive"), "revive", window)
        blocks, measured = [], {}
        elite = None
        rows_pic, rows_none = [], []
        feet = {}
        for label, name in (("before", "THE STEP BEFORE THE PROMPT"), ("open", "THE FIRST STEP UNDER THE PROMPT"), ("closed", "THE STEP THE PROMPT CLOSES (Rise again pressed)")):
            twins = steps[label]
            still = twins[None]
            what = f"{WINDOWS[window]}, {name.lower()}, tick {still['tick']}"
            if (still["overlay"] == "revive") != (label == "open"):
                stop(f"{what}: the overlay is {still['overlay']}")
            arr, counts = prove(what, twins, prompt=label == "open")
            plain = os.path.join(q.data, "revive", f"union-{window}-{label}-t{still['tick']}.png")
            hook = int(differs(arr[None], load(plain)).sum())
            if hook != 0:
                stop(f"{what}: the build with the hook, no word handed, differs from the build without it in {hook} px")
            whole = [m for m in still["marked"] if m["form"] in WHOLE and m["inside"]]
            if len(whole) != 1:
                stop(f"{what}: {len(whole)} marked elites stand inside the stage, not one")
            m = whole[0]
            if elite is None:
                elite = m
            box = row_of(arr, twins, m)
            if label == "open":
                if box is not None:
                    stop(f"{what}: the elite's row alone is drawn under the prompt")
            else:
                if box is None:
                    stop(f"{what}: the elite's row alone is not drawn")
                feet[label] = {"box": box, "body": m["at"], "foot": box[3], "mid": (box[0] + box[2]) / 2}
            cut = cut_at((m["px"]["x"], m["px"]["y"] - 90), PROMPT, (still["width"], still["height"]))
            rows_pic.append((pic(arr[None], cut), f"{name}, tick {still['tick']}: AS IT SHIPS. {len(still['marked'])} foes show a status; of the stage's pixels {counts['rows']} differ from the still without rows."))
            rows_none.append((pic(arr["norow"], cut), f"the same step WITHOUT ROWS (the hook's word): the same cut"))
            measured[label] = {"tick": still["tick"], "marked": len(still["marked"]), **counts, "hookAgainstPlain": hook, "eliteRow": box, "elite": m["at"]}
        b, c = feet["before"], feet["closed"]
        moved = (round(c["body"]["x"] - b["body"]["x"], 2), round(c["body"]["y"] - b["body"]["y"], 2))
        over = {k: round(v["body"]["y"] - v["foot"], 2) for k, v in feet.items()}
        aside = {k: round(v["mid"] - v["body"]["x"], 2) for k, v in feet.items()}
        measured["foot"] = {"before": b, "closed": c, "bodyMoved": moved, "footOverBody": over, "midAsideOfBody": aside}
        blocks.append({"head": f"THE ELITE AND WHAT STANDS ABOUT IT, a cut of {PROMPT[0]}x{PROMPT[1]} px at the stage's own pixels ({still['width']}x{still['height']}): across, the three steps; above as it ships, below the same step without rows",
                       "rows": [rows_pic, rows_none],
                       "under": [
                           f"MEASURED, the whole stage: the step before, {measured['before']['rows']} px differ between the picture with rows and without; UNDER THE PROMPT 0 PX DIFFER (and 0 from the rows by code): "
                           f"no row is drawn; the step it closes, {measured['closed']['rows']} px differ: every row is back.",
                           f"THE ELITE'S ROW ALONE (namedElite#{elite['id']}, {words_of(elite)}; the hook draws it alone and the box is what differs from no row): the step before, x {b['box'][0]} to {b['box'][2]}, y {b['box'][1]} to {b['box'][3]}; "
                           f"under the prompt none; the step it closes, x {c['box'][0]} to {c['box'][2]}, y {c['box'][1]} to {c['box'][3]}. "
                           f"His place by the rules: ({px(b['body']['x'])}, {px(b['body']['y'])}) and ({px(c['body']['x'])}, {px(c['body']['y'])}): moved {px(moved[0])} px across and {px(moved[1])} px down between the two. "
                           f"THE ROW'S FOOT OVER HIS PLACE: {px(over['before'])} px before, {px(over['closed'])} px at the closing; its middle aside of his place: {px(aside['before'])} and {px(aside['closed'])} px.",
                       ]})
        first = steps["before"][None]
        lines = [
            f"SHEET OF THE PROMPT, {WINDOWS[window].upper()} ({first['width']}x{first['height']}, {px(first['pxPerL'])} px to one L). The lead's ruling of Dec 8, 2026, 10:53 AM MT: \"NO STATUS ROW OVER ANY BODY WHILE THE REVIVE PROMPT IS UP ... every row is back at the step the prompt closes\"; "
            "built by the scene builder (his cure lists no status row while the prompt is up). A REPORT ONLY: nothing of this is the marks' code.",
            f"{live} {ride_words(first)[0].upper()}{ride_words(first)[1:]}, the revive bought, the stick held at the elite once it stands (the tool's `hunt`).",
            union + " " + soft,
            "PROVED by this script before the sheet was written, from the DRAWN pictures: each of the three steps drawn twice as it ships is one picture (0 px differ); the build with the hook, no word handed, draws what the build without it draws (0 px, each step); "
            "under the prompt the picture as it ships IS the picture without rows (0 px) and the elite's row alone is not drawn; before and at the closing rows are drawn and differ from the rows by code.",
        ]
        tail = [(True, fault_head), (False, said.get(f"prompt-{window}", unsaid))]
        lay_sheet(f"NO STATUS ROW UNDER THE REVIVE PROMPT: {WINDOWS[window].upper()}", lines, blocks, tail, q.out, f"no status row under the Revive prompt, {WINDOWS[window]}, live, throwaway union")
        read[f"prompt-{window}"] = measured

    # 3: THE FOUR WINDOWS AGAIN.
    blocks, measured = [], {}
    first = None
    for window, ticks in FOUR.items():
        facts, steps = stills_of(os.path.join(q.data, "four"), "four", window)
        row = []
        notes = []
        for tick in ticks:
            twins = steps[f"t{tick}"]
            still = twins[None]
            first = first or still
            what = f"{WINDOWS[window]}, tick {tick}"
            arr, counts = prove(what, twins)
            cut, about = best_cut(still, CUT)
            about = most_seen(arr, still, cut, about)
            near = detail_at(arr, still, about)
            sizes = plain_sizes(arr, still)
            row.append((pic(arr[None], cut), f"tick {tick}, AS IT SHIPS: {len(still['marked'])} foes show a status ({px(still['pxPerL'])} px to one L)"))
            row.append((large(pic(arr[None], near)), f"{about['form']}#{about['id']} ({words_of(about)}), {TIMES} times enlarged, each pixel a square"))
            got = "; ".join(f"{s['form']}#{s['id']} {s['word']} {s['drawn'][0]}x{s['drawn'][1]} px" for s in sizes[:4]) or "none stands alone"
            notes.append(f"tick {tick}: {counts['rows']} px differ from the still without rows, {counts['pictures']} px from the rows by code; plain foes' marks of one word that stand alone, the box of the pixels that differ from no row (the least the mark can be): {got}")
            measured[f"{window}-{tick}"] = {**counts, "marked": len(still["marked"]), "pxPerL": still["pxPerL"], "plain": sizes}
        blocks.append({"head": f"{WINDOWS[window].upper()} ({still['width']}x{still['height']}): a cut of {CUT[0]}x{CUT[1]} px at the stage's own pixels and one row of the same still enlarged, for each of the two ticks",
                       "rows": [row], "under": ["MEASURED, the whole stage: " + ". ".join(notes) + "."]})
    lines = [
        "THE STILLS OF MARKS 165 AGAIN, THE ROWS NOW OF THE PAINTED PICTURES (the lead's order of Dec 8, 2026, 11:17 AM MT: \"the register read in the place of the stand-in ... the stills again with the pictures\"). "
        "The marks' painter asks the register for the frame of each word (status-mark/<word>) and lays the picture where it holds all of a row's; the sheets' builder put the five into the pack every land loads.",
        f"{live} {ride_words(first)[0].upper()}{ride_words(first)[1:]}, the stick untouched: every status of this ride is the flail's Rot.",
        f"THE SIZE: {size_words()}; over an elite the mark's own, the plan's {prose('status_icon_L'):.2f} L with its floor.",
        union + " " + soft,
        "PROVED by this script before the sheet was written, from the DRAWN pictures: each of the eight steps drawn twice as it ships is one picture (0 px differ); in each, rows are drawn (the picture differs from the picture without rows) "
        "and the rows as they ship differ from the rows by code, the stand-in: the register's pictures are what is drawn.",
    ]
    tail = [(True, fault_head), (False, said.get("four", unsaid))]
    lay_sheet("THE ROW OF STATUS MARKS OVER A FOE, OF THE PAINTED PICTURES: THE FOUR WINDOWS", lines, blocks, tail, q.out, "status rows of the painted pictures, the four windows, live, throwaway union")
    read["four"] = measured

    # 4: ONE MORE RIDE.
    blocks, measured = [], {}
    first = None
    for window in ("wide", "phoneUpright"):
        facts, steps = stills_of(os.path.join(q.data, "ride3"), "ride3", window)
        for label, twins in steps.items():
            still = twins[None]
            first = first or still
            what = f"the second ride, {WINDOWS[window]}, tick {still['tick']}"
            arr, counts = prove(what, twins)
            most = max((m for m in still["marked"] if m["inside"]), key=lambda m: (len(m["shown"]), m["form"] not in WHOLE))
            whole = (still["width"], still["height"])
            lone = row_of(arr, twins, most)
            if lone is None:
                top = int(most["px"]["y"] - most["radiusPx"])
                x0, y0 = max(int(most["px"]["x"]) - REACH[0] * 2, 0), max(top - REACH[1], 0)
                part = box_of(differs(arr[None], arr["norow"])[y0:min(top + 10, whole[1]), x0:min(int(most["px"]["x"]) + REACH[0] * 2, whole[0])])
                lone = None if part is None else (x0 + part[0], y0 + part[1], x0 + part[2], y0 + part[3])
            if lone is None:
                stop(f"{what}: no row is drawn over {most['form']}#{most['id']}")
            cut = cut_at(((lone[0] + lone[2]) / 2, (lone[1] + most["px"]["y"]) / 2), CUT, whole)
            near = cut_at(((lone[0] + lone[2]) / 2, (lone[1] + lone[3]) / 2), ROW, whole)
            inside = [m for m in still["marked"] if m["inside"]]
            told = "; ".join(f"{m['form']}#{m['id']} {words_of(m)}" for m in inside)
            sizes = plain_sizes(arr, still)
            got = "; ".join(f"{s['form']}#{s['id']} {s['word']} {s['drawn'][0]}x{s['drawn'][1]} px" for s in sizes[:4]) or "none stands alone"
            box = row_of(arr, twins, most)
            row = [
                (pic(arr[None], cut), f"AS IT SHIPS: the rows of the register's pictures"),
                (pic(arr["code"], cut), f"the same step, the rows BY CODE (the stand-in; the hook's word)"),
            ]
            closer = [
                (large(pic(arr[None], near)), f"the row of {most['form']}#{most['id']} ({words_of(most)}), the pictures, {TIMES} times enlarged, each pixel a square"),
                (large(pic(arr["code"], near)), f"the same row by code, {TIMES} times enlarged"),
            ]
            blocks.append({"head": f"{WINDOWS[window].upper()}, TICK {still['tick']} ({still['width']}x{still['height']}, {px(still['pxPerL'])} px to one L; weapons held: {' '.join(still['weapons'])}): a cut of {CUT[0]}x{CUT[1]} px at the stage's own pixels",
                           "rows": [row, closer],
                           "under": [f"The foes that show a status, inside the stage: {told}. MEASURED, the whole stage: {counts['rows']} px differ from the still without rows, {counts['pictures']} px between the pictures and the rows by code; "
                                     f"plain foes' marks of one word that stand alone, the box of the pixels that differ from no row (the least the mark can be): {got}." + (f" The row of {most['form']}#{most['id']} alone: {box[2] - box[0]}x{box[3] - box[1]} px." if box else "")]})
            measured[f"{window}-{still['tick']}"] = {**counts, "marked": [{"id": m["id"], "form": m["form"], "shown": m["shown"]} for m in inside], "pxPerL": still["pxPerL"], "plain": sizes, "weapons": still["weapons"]}
    lines = [
        "ONE MORE RIDE, CHOSEN SO THAT CHILL WITH ITS PIPS, BLEED, SHOCK AND ROWS OF THREE AND FOUR WORDS SHOW (the lead's order of Dec 8, 2026, 10:53 AM MT, (5): \"the starter and the level yours to pick and to name\").",
        f"{live} {ride_words(first)[0].upper()}{ride_words(first)[1:]}, the stick untouched. THE STARTER is the Greatsword (its Bleed); AT THE LEVEL UP HANDS the tool pressed the card of the Thunder Bell (Shock), the Frost Horn (Chill) "
        "and the Fireball (Burn) where a hand held one, else the first card (the Blight Curse, Rot, came so): choices a player has, the tool's `--want`. The ticks are those the tool's probe told for each window.",
        f"THE SIZE: {size_words()}; over an elite the mark's own. Chill's pips: the working way C and look, blue.",
        union + " " + soft,
        "PROVED by this script before the sheet was written, from the DRAWN pictures: each step drawn twice as it ships is one picture (0 px differ); rows are drawn; AS IT SHIPS DIFFERS FROM BY CODE in each of the stills set side by side here.",
    ]
    tail = [(True, fault_head), (False, said.get("ride", unsaid))]
    lay_sheet("THE ROW OF STATUS MARKS OVER A FOE, OF THE PAINTED PICTURES: CHILL WITH ITS PIPS, BLEED, SHOCK, THREE AND FOUR WORDS", lines, blocks, tail, q.out, "status rows of the painted pictures, Chill Bleed Shock and three words, live, throwaway union")
    read["ride"] = measured

    # 5: WHAT HIDES A ROW AT THE KNIGHT.
    blocks, measured = [], {}
    for name, title in (("old", "THE RIDE OF MARKS 165 (the flail's ride)"), ("new", "THE SECOND RIDE (the Greatsword's)")):
        facts = json.load(open(os.path.join(q.data, "hides", f"{name}-wide.json")))
        for still in facts["stills"]:
            if still["sameAgain"] != 0:
                stop(f"what hides, {name}, tick {still['tick']}: the lines set back, the picture differs from the first in {still['sameAgain']} px")
            row, table = [], []
            for h in still["hides"]:
                if len(h["off"]) != h["on"]:
                    stop(f"what hides, {name}, tick {still['tick']}, {h['state']}: {len(h['off'])} lines set to nothing and {h['on']} set back")
                seen = "; ".join(f"#{s['id']} {s['n']} px" for s in h["seen"])
                row.append((Image.open(h["file"]).convert("RGB"), f"{h['state'].upper()}: of each row at the knight, seen: {seen}"))
                table.append(f"{h['state']} ({len(h['off'])} lines of the register set to nothing: {' '.join(h['off']) or 'none'}): " + "; ".join(f"{s['form']}#{s['id']} ({' '.join(s['shown'])}), {s['apart']} of its radii from the knight: {s['n']} px of its row seen" for s in h["seen"]))
            blocks.append({"head": f"{title}, THE COMPUTER, TICK {still['tick']} (weapons held: {' '.join(still['weapons'])}): a cut about the knight at the stage's own pixels, every row drawn, four times",
                           "rows": [row], "under": ([] if name == "old" else ["The elite's row stands over its health mark, above this cut: it is on the sheet of the second ride."]) + ["MEASURED, each body's row drawn alone against the same step with no row, the pixels that differ: " + ". ".join(table) + "."]})
            measured[f"{name}-{still['tick']}"] = [{"state": h["state"], "off": h["off"], "seen": h["seen"]} for h in still["hides"]]
    lines = [
        "WHAT HIDES THE ROWS OF THE FOES AT THE KNIGHT (the lead's question of Dec 8, 2026, 11:41 AM MT: \"which of the two hides the rows of the foes at the knight, his own item or the fire\").",
        "THE WAY: for each marked body within 2.5 of its own radii of the knight, the same step is drawn with that body's row alone and with no row; the pixels that differ are the pixels of the row that are SEEN. "
        "This four times: the picture as it is; the knight's own item not drawn (the register's line `rider` set to nothing, then set back); the shapes of his weapons not drawn (the lines `shape` of the weapons he holds, "
        "and of mutation_fire, mutation_holy, mutation_blight and censer where the register holds one); neither drawn. What a thing hides of a row is what more of the row is seen without it.",
        f"{live} Level LA1.1, seed 1, the knight kept alive. " + union + " " + soft,
        "PROVED by this script before the sheet was written: every line set to nothing was set back, and the picture drawn at the end is the first picture (0 px differ). A row's pixel that has the colour of what lies under it is not counted. "
        "NOT MEASURED: what of a row a spark, a burst, a ring, a damage number, a shot or a health mark hides (the kinds the scene lists over a row beside the knight and the shapes): none of those was set to nothing.",
    ]
    tail = [(True, "THE ANSWER, the painter's read of the figures above:"), (False, said.get("hides", unsaid))]
    lay_sheet("WHAT HIDES A STATUS ROW AT THE KNIGHT: HIS OWN ITEM OR HIS WEAPONS", lines, blocks, tail, q.out, "what hides a status row at the knight, computer, live, throwaway union")
    read["hides"] = measured

    json.dump(read, open(os.path.join(q.data, "read-back.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
