# WHAT THE COUNT LOOKS LIKE: A REAL STRETCH OF ONE COUNTED FIGHT, AND THE DENSEST SPAN OF THE FIGHT WITH THE
# MOST CHANGES, a line a moment, the row under a boss's bar AS IT IS LAID NOW beside KEPT PLACES bare (MARKS
# 146; the painter's own row, the lead's yes of Dec 8, 2026, 12:23 AM MT: "one sheet, held, dev alone, in no
# round: a real stretch of one counted fight ..., the row as now above kept places bare, 24 and 16 px, the
# grass"; and his ADD: "the densest two seconds of the fight with the most changes ..., as now above kept
# places, since the worst case decides; a blink in it marked").
# THE ROWS are the count's (dev/boss-row-count.mjs --out <count.json>: for each fight every moment a mark of
# the boss begins or ends, by the rules alone); this script types no row. It says which rows it needs:
#   python3 -B src/world/marks/dev/status-bar-stretch-sheet.py --count <count.json> --rows
# and the stills of those rows are made by
#   dev/status-still.mjs --windows wide --floors LA1.1 --pictures --bar --bar-rows 0 --bar-chips plan,between
#       --bar-shown <the rows> --bar-kept --bar-pip blue --view widest
#   python3 -B src/world/marks/dev/status-bar-stretch-sheet.py --count <count.json> --facts <FACTS.json>
#       --out-dir <folder> [--faults <txt>]
# The game's own drawer drew every still; this script pastes no mark and no bar. THE TICKS over the cuts are
# the sheet's own: each stands on the paper over the middle of a mark as that cut's still drew it.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES, at each size:
#   1 every still is HELD, of the computer, from the pictures (B), in one look of the pips, with no strip and
#     the bar the layout names; the facts name the way and the words of each;
#   2 each row, in either way, is as many marks apart as the count's row holds, every pixel of it under the bar;
#   3 KEPT: each of the five has ONE place, found from the stills alone; in every still each place is, pixel
#     for pixel, the picture of that place in the row of five or the picture of the bar with no row, and no
#     pixel differs from the bar with no row outside the five places: a mark never leaves its columns;
#   4 AS NOW: the marks of every row stand about the bar's middle, a step apart, within OFF px;
#   5 THE TWO WAYS are ONE picture, pixel for pixel, where the row as now stands on kept places (the row of
#     five; a row that is the middle places alone), and TWO where it does not;
#   6 the moments the rule says move a mark that stays, counted over the whole fight, are the count's own.
# --ways close,kept,left (MARKS 147): a third way beside the two, the row GROWN FROM A KEPT LEFT END (dev/
# status-bar.ts, BAR_ROW_WAYS, `left`; stills with --bar-left): then the larger cuts are of the first size
# alone and the true-size lines bear both sizes; the script proves of it what it proves of the row as now
# (each mark at the rule's place), that any two ways are one picture exactly where the rule gives them the
# same places, and that its moving moments over each whole fight are the count's (`movesLeft`, written by
# dev/boss-row-count.mjs --recount). Left out: the two ways of MARKS 146.
# Else no sheet is written. The numbers here are the sheet's own.
import argparse
import json
import os
import re
import sys
from itertools import groupby

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK = (20, 20, 24)
RED = (190, 30, 40)
STILL = (70, 96, 70)
PAPER = (244, 242, 236)
RULE = (200, 196, 186)
PAD = 10
# How near a middle read back must stand to the rule's, in px.
OFF = 1.5
MOST = 3_000_000
SIZES = (("between", "24 px"), ("plan", "16 px"))
ALL_WAYS = (("close", "AS NOW"), ("kept", "KEPT PLACES"), ("left", "FROM A KEPT LEFT END"))
TAIL = {"close": "", "kept": "-kept", "left": "-left"}
SHORT = {"close": "AS NOW", "kept": "KEPT", "left": "FROM THE LEFT"}
FLOOR = "LA1.1"
# A cut: so far left and right of the bar's middle at each size, so far over the bar's lower edge and under the row's foot.
CUT = {"side": {"between": 84, "plan": 60}, "over": 6, "under": 4}
LARGER = 2
TICK_H = 7
LABEL = 286
# THE STRETCH: the first so many moments of this fight of this ride (the painter's row, the lead's yes).
STRETCH = {"ride": "judged/la1-1-none-seed-20261203-wide.json", "fight": 2, "moments": 12}
# THE WORST CASE: the densest span of so many seconds (the lead's word) of the fight with the most changes of the whole count.
DENSE_S = 2
NAMES = {"bleed": "Bleed", "burn": "Burn", "chill": "Chill", "rot": "Rot", "shock": "Shock"}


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


def runs_of(cols):
    runs = []
    for x in np.nonzero(cols)[0]:
        if runs and x - runs[-1][1] - 1 <= 0:
            runs[-1][1] = int(x)
        else:
            runs.append([int(x), int(x)])
    return runs


def stop(why):
    sys.exit(f"bar stretch sheet: {why}: no sheet is written")


def key_of(row):
    """A row's word in a still's name: its marks joined by a plus, in the count's order of a row."""
    return "+".join(sorted(row))


def moments_of(fight):
    """Every moment of a fight: its tick, the row after it and what began and ended at it; and the row before the first."""
    row, out = set(), []
    for tick, cs in groupby(fight["changes"], key=lambda c: c["tick"]):
        cs = list(cs)
        before = frozenset(row)
        for c in cs:
            if c["kind"] == "begins":
                row.add(c["look"])
            else:
                row.discard(c["look"])
        out.append({"tick": tick, "before": before, "row": frozenset(row), "changes": [(c["look"], c["kind"]) for c in cs]})
    return out


def offs_of(fight):
    """Each time a mark that had ended began again: the tick it came back at, the mark, and how many ticks it was off."""
    ended, out = {}, {}
    for c in fight["changes"]:
        if c["kind"] == "ends":
            ended[c["look"]] = c["tick"]
        elif c["look"] in ended:
            out[(c["tick"], c["look"])] = c["tick"] - ended[c["look"]]
    return out


def parts_of(count):
    """The two parts of the sheet from the count: the stretch, and the densest span of the fight with the most changes."""
    hz = count["stepHz"]
    fights = [(r["ride"], f) for r in count["rides"] for f in r["fights"]]
    a = [(ride, f) for ride, f in fights if ride == STRETCH["ride"] and f["fight"] == STRETCH["fight"]]
    if len(a) != 1:
        stop(f"the count holds no fight {STRETCH['fight']} of {STRETCH['ride']}")
    ride_a, fa = a[0]
    ma = moments_of(fa)
    if len(ma) < STRETCH["moments"]:
        stop("the stretch's fight has fewer moments than asked")
    part_a = {"ride": ride_a, "fight": fa, "all": ma, "first": fa["firstTick"], "start": frozenset(), "lines": ma[:STRETCH["moments"]], "from": fa["firstTick"]}
    ride_b, fb = max(fights, key=lambda rf: rf[1]["begins"] + rf[1]["ends"])
    mb = moments_of(fb)
    span = DENSE_S * hz
    within = lambda t0: [m for m in mb if t0 <= m["tick"] < t0 + span]
    t0 = max((m["tick"] for m in mb), key=lambda t: (len(within(t)), sum(len(m["changes"]) for m in within(t)), -t))
    lines = within(t0)
    part_b = {"ride": ride_b, "fight": fb, "all": mb, "first": fb["firstTick"], "start": lines[0]["before"], "lines": lines, "from": t0}
    return hz, [part_a, part_b]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--count", required=True)
    ap.add_argument("--facts")
    ap.add_argument("--out-dir")
    ap.add_argument("--faults")
    ap.add_argument("--rows", action="store_true")
    ap.add_argument("--ways", default="close,kept")
    a = ap.parse_args()
    count = json.load(open(a.count, encoding="utf-8"))
    WAYS = tuple((w, n) for w, n in ALL_WAYS if w in a.ways.split(","))
    if [w for w, _ in WAYS][:2] != ["close", "kept"] or len(WAYS) != len(a.ways.split(",")):
        stop("--ways is close,kept or close,kept,left")
    third = len(WAYS) > 2
    hz, parts = parts_of(count)
    needed = sorted({key_of(r) for p in parts for r in [p["start"]] + [m["row"] for m in p["lines"]] if r}, key=lambda k: (k.count("+"), k))
    if a.rows:
        print(",".join(needed))
        return
    if not a.facts or not a.out_dir:
        stop("--facts and --out-dir are asked")
    here = os.path.dirname(os.path.abspath(__file__))
    said = re.search(r"^const BLINK_S = ([0-9.]+);", open(os.path.join(here, "boss-row-count.mjs"), encoding="utf-8").read(), re.M)
    if not said:
        stop("dev/boss-row-count.mjs names no BLINK_S")
    blink_s = float(said.group(1))
    facts = json.load(open(a.facts, encoding="utf-8"))
    stills = {s["shot"]: s for s in facts["stills"] if s["window"] == "wide" and s.get("view") == "widest" and s["floor"] == FLOOR}

    def shot(row, c, way):
        if not row:
            return "pictures-bar-0"
        return f"pictures-shown-{key_of(row)}-bar-{len(row)}-chip-{c}{TAIL[way]}"

    rows = [frozenset(k.split("+")) for k in needed]
    keys = ["pictures-bar-0"] + [shot(r, c, w) for r in rows for c, _ in SIZES for w, _ in WAYS]
    if not set(keys) <= set(stills):
        stop(f"the stills asked are not all there (--windows wide --floors {FLOOR} --pictures --bar --bar-rows 0 --bar-chips plan,between --bar-shown {','.join(needed)} --bar-kept{' --bar-left' if third else ''} --view widest); missing {sorted(set(keys) - set(stills))[:3]}")
    # 1
    if not all(stills[k].get("held") is True for k in keys):
        stop("a still is not HELD")
    if any(stills[k].get("barStrip") or stills[k].get("barLow") or stills[k].get("barFoes") for k in keys):
        stop("a still bears a strip, a low bar or looks at the foes")
    for r in rows:
        for c, _ in SIZES:
            for w, _ in WAYS:
                s = stills[shot(r, c, w)]
                if s.get("barWay") != (None if w == "close" else w) or s.get("barChip") != c or frozenset(s.get("barShown") or []) != r or s.get("barRow") != len(r):
                    stop(f"{shot(r, c, w)}: the facts say the way {s.get('barWay')}, the chip {s.get('barChip')}, the words {s.get('barShown')}")
    looks = {stills[k].get("pipLook") for k in keys}
    if len(looks) != 1:
        stop(f"the stills are of more pips' looks than one: {sorted(str(l) for l in looks)}")
    pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in keys}
    f0 = stills[keys[0]]
    bar, px, pt, gap = f0["bar"], f0["pxPerL"], f0["pxPerPt"], f0["lay"]["gap"]
    if not bar or any(stills[k]["bar"] != bar for k in keys):
        stop("the stand-in of the bar is not one in every still")
    b = bar["bar"]
    mid, bottom = b["x"] + b["w"] / 2, b["y"] + b["h"]
    p0 = pics["pictures-bar-0"]

    def changed(p, q):
        return np.abs(p - q).max(axis=2) > 0

    all_five = [r for r in rows if len(r) == len(NAMES)]
    if len(all_five) != 1:
        stop("no row of the count's spans shows all five: the five places cannot be read back")
    five = all_five[0]
    got = {}
    for c, _ in SIZES:
        chip = stills[shot(five, c, "kept")]["chipSizeL"] * px
        step = chip * (1 + gap)
        drawn = {}
        for r in rows:
            for w, _ in WAYS:
                # 2
                d = changed(pics[shot(r, c, w)], p0)
                if not d.any():
                    stop(f"{shot(r, c, w)}: no row is drawn")
                if d[:int(bottom), :].any():
                    stop(f"{shot(r, c, w)}: a pixel on or over the bar differs from the still of no row")
                runs = runs_of(d.any(axis=0))
                if len(runs) != len(r):
                    stop(f"{shot(r, c, w)}: the drawn row is {len(runs)} runs of columns, not {len(r)} marks apart")
                ys = np.nonzero(d.any(axis=1))[0]
                drawn[(r, w)] = {"runs": runs, "mids": [(x0 + x1 + 1) / 2 for x0, x1 in runs], "y": (int(ys.min()), int(ys.max()) + 1), "d": d}
        # 3: the five places, and which mark has which, from the stills alone.
        places = drawn[(five, "kept")]["runs"]
        full = pics[shot(five, c, "kept")]
        held = {r: [bool(drawn[(r, "kept")]["d"][:, x0:x1 + 1].any()) for x0, x1 in places] for r in rows}
        place = {}
        for look in sorted(five):
            fits = [i for i in range(len(places)) if all((look in r) == held[r][i] for r in rows)]
            if len(fits) != 1:
                stop(f"{c}: kept, the place of {look} is not one in the stills ({fits})")
            place[look] = fits[0]
        if sorted(place.values()) != list(range(len(places))):
            stop(f"{c}: kept, two marks share a place")
        outside = np.ones(p0.shape[1], dtype=bool)
        for x0, x1 in places:
            outside[x0:x1 + 1] = False
        for r in rows:
            p = pics[shot(r, c, "kept")]
            if changed(p, p0)[:, outside].any():
                stop(f"{shot(r, c, 'kept')}: a pixel outside the five places differs from the bar with no row")
            for look, i in place.items():
                x0, x1 = places[i]
                if changed(p[:, x0:x1 + 1], (full if look in r else p0)[:, x0:x1 + 1]).any():
                    stop(f"{shot(r, c, 'kept')}: the place of {look} is neither the row of five's nor bare, pixel for pixel")
        order = sorted(five, key=lambda look: place[look])
        kept_mid = {look: drawn[(five, "kept")]["mids"][place[look]] for look in five}
        # The rule's place of a mark of a row in a way, in steps of the row from the bar's middle.
        def rule_of(w, r, look, order=order, place=place, n5=len(places)):
            inrow = [l for l in order if l in r]
            if w == "kept":
                return place[look] - (n5 - 1) / 2
            return inrow.index(look) - ((n5 if w == "left" else len(inrow)) - 1) / 2

        # 4: as now (and from a kept left end), each mark at the rule's place; the marks of a row in the order of the places.
        way_mid = {}
        for w, _ in WAYS:
            for r in rows:
                mids = drawn[(r, w)]["mids"]
                for i, look in enumerate([l for l in order if l in r]):
                    if w != "kept" and abs(mids[i] - (mid + rule_of(w, r, look) * step)) > OFF:
                        stop(f"{shot(r, c, w)}: a mark stands {mids[i] - (mid + rule_of(w, r, look) * step):+.1f} px from the rule's place")
                    way_mid[(w, r, look)] = kept_mid[look] if w == "kept" else mids[i]
        # 5: any two ways are one picture where the rule gives every mark of the row the same place, two where not.
        same = {}
        for i, (w1, _) in enumerate(WAYS):
            for w2, _ in WAYS[i + 1:]:
                same[(w1, w2)] = 0
                for r in rows:
                    on_one = all(rule_of(w1, r, look) == rule_of(w2, r, look) for look in r)
                    one = not changed(pics[shot(r, c, w1)], pics[shot(r, c, w2)]).any()
                    if on_one != one:
                        stop(f"{c} {key_of(r)}: {w1} and {w2} are {'ONE picture' if one else 'two pictures'} where the rule says {'one' if on_one else 'two'}")
                    same[(w1, w2)] += one
        ends = drawn[(five, "kept")]["runs"]
        got[c] = {"off_mid": (ends[0][0] + ends[-1][1] + 1) / 2 - mid, "chip": chip, "step": step, "drawn": drawn, "place": place, "order": order, "kept_mid": kept_mid, "way_mid": way_mid, "same": same, "foot": max(v["y"][1] for v in drawn.values())}
    if got[SIZES[0][0]]["order"] != got[SIZES[1][0]]["order"]:
        stop("the two sizes give the marks other places")
    order = got[SIZES[0][0]]["order"]

    def slot(look, row, way):
        inrow = [l for l in order if l in row]
        if way == "kept":
            return order.index(look)
        return inrow.index(look) - (0 if way == "left" else (len(inrow) - 1) / 2)

    def movers(m, way="close"):
        return [l for l in order if l in m["before"] and l in m["row"] and slot(l, m["before"], way) != slot(l, m["row"], way)]

    # 6: the rule's moments that move a staying mark, over the whole fight, are the count's.
    for p in parts:
        mine = sum(1 for m in p["all"] if movers(m))
        if mine != p["fight"]["moves"]:
            stop(f"{p['ride']} fight {p['fight']['fight']}: the rule moves a staying mark at {mine} moments, the count says {p['fight']['moves']}")
        p["offs"] = offs_of(p["fight"])
        if third:
            if "movesLeft" not in p["fight"]:
                stop("the count's file holds no movesLeft: make it with dev/boss-row-count.mjs --recount")
            if sum(1 for m in p["all"] if movers(m, "left")) != p["fight"]["movesLeft"]:
                stop(f"{p['ride']} fight {p['fight']['fight']}: from a kept left end the rule moves a staying mark at other moments than the count's {p['fight']['movesLeft']}")
        p["moved"] = sum(1 for m in p["lines"] if movers(m))
        p["moved_left"] = sum(1 for m in p["lines"] if movers(m, "left"))
        p["blinks"] = [(m["tick"], l, p["offs"][(m["tick"], l)]) for m in p["lines"] for l, k in m["changes"] if k == "begins" and (m["tick"], l) in p["offs"] and p["offs"][(m["tick"], l)] <= blink_s * hz]

    fb_, fs, ft, fl = font(13, True), font(12), font(16, True), font(12, True)
    one, two = got[SIZES[0][0]], got[SIZES[1][0]]
    box = {c: (int(mid - CUT["side"][c]), int(bottom - CUT["over"]), int(mid + CUT["side"][c]), int(max(one["foot"], two["foot"]) + CUT["under"])) for c, _ in SIZES}
    cols_true = [(c, w) for c, _ in SIZES for w, _ in WAYS]
    cols = [(SIZES[0][0], w) for w, _ in WAYS] if third else cols_true
    tile_h = box[SIZES[0][0]][3] - box[SIZES[0][0]][1]
    broad = PAD + LABEL + sum((box[c][2] - box[c][0]) * LARGER + PAD for c, _ in cols) + PAD
    pa, pb = parts
    secs = lambda p, tick: (tick - p["first"]) / hz
    name_of = lambda p: p["fight"]["card"]
    head = [
        f"WHAT THE COUNT LOOKS LIKE: A REAL STRETCH OF ONE COUNTED FIGHT AND THE DENSEST {DENSE_S} SECONDS OF THE FIGHT WITH THE MOST CHANGES, A LINE A MOMENT: THE ROW AS IT IS LAID NOW BESIDE KEPT PLACES BARE" + (" AND BESIDE A THIRD WAY, THE ROW GROWN FROM A KEPT LEFT END" if third else "") + ", THE COMPUTER, LOOK B, THE GRASS, 24 PX" + (" MADE LARGER, 24 AND 16 PX AT TRUE SIZE" if third else " FIRST AND 16 PX BESIDE IT") + ", A STAND-IN OF THE BAR, HELD",
        "WHY: the count of MARKS 145 (STATED: a tool's run of the stored rides, no test holds a ride's figure) says a boss's row changes about every few seconds and that most changes move a mark that stays. This sheet shows what that looks like in two real spans, row for row as the rules laid them in those rides.",
        f"THE STRETCH: {name_of(pa)}, fight {pa['fight']['fight']} of {pa['ride']}: its first {len(pa['lines'])} moments, {secs(pa, pa['lines'][-1]['tick']):.2f} s from the body's first tick. THE WORST CASE: {name_of(pb)}, fight {pb['fight']['fight']} of {pb['ride']} ({pb['fight']['begins'] + pb['fight']['ends']} changes, the most of any fight counted): the {DENSE_S} s from {secs(pb, pb['from']):.2f} s on, the span of that length with the most moments ({len(pb['lines'])}; of equal spans the one with the most changes, then the earliest). That ride is an iPad's; the stills are the computer's window.",
        "HOW TO READ: a line a moment, in the order of the ride, with the time since the body's first tick, the tick, and what began and ended. Left the row AS NOW (about the bar's middle, no place kept), " + ("then" if third else "right") + " KEPT PLACES (each of the five has its own; an offer, dev alone, bare: no strip)" + (", then FROM A KEPT LEFT END (a third offer, dev alone: the first mark of the row stands where the first of the five stands, the others follow a step apart with no hole; a coming or going moves only the marks to its right, by a whole step)" if third else ", at each size") + ". The ticks over a cut are the sheet's own, over the middle of each mark as the still drew it: RED over a mark that stayed and MOVED since the line above, dark over a mark that stands where it stood or that began.",
        f"A BLINK (red words): a mark that ended and began again within {blink_s} s, the count's own span (dev/boss-row-count.mjs, BLINK_S; no number of the game), with the ticks it was off.",
        f"THE SIZES: the middle one ({one['chip'] / pt:.0f} points; the lead's recommendation to Brandon, no number of the plan) and the plan's chip ({two['chip'] / pt:.0f} points: game-plan/BALANCE-feel.md l.162). KEPT, the places from left to right, read back from the stills: {', '.join(NAMES[l] for l in order)}.",
        "A STAND-IN: the bar is plain boxes at the pixels of the UI's own layout of a giant's bar. The body named the fight's is a body of the dev lay, not that boss; the words it shows are the count's rows WRITTEN BY HAND on the dev page: no fight of the rules ran here. The count holds no stacks, so Chill bears no pip here; in the ride it may have. Stills, not motion: what the eye does with a jump is not shown.",
        f"PROVED by this script from the drawn stills before it wrote, at each size: every still is HELD, with no strip and the layout's bar, and the facts name its way and its words; each row in either way is as many marks apart as the count's row holds, under the bar; KEPT, each of the five has one place and in every still each place is, pixel for pixel, that place of the row of five or the bar with no row, and no pixel else differs from the bar with no row; AS NOW, every mark stands within {OFF} px of the rule's place about the bar's middle; the two ways are ONE picture in {one['same'][('close', 'kept')]} of the {len(rows)} rows (where the row as now stands on kept places) and two in the others; the moments the rule says move a mark that stays, over each whole fight, are the count's ({pa['fight']['moves']} of {pa['fight']['moments']} and {pb['fight']['moves']} of {pb['fight']['moments']})." + (f" THE THIRD WAY: every mark within {OFF} px of its rule's place from the left end of the five; it is one picture with the row as now in {one['same'][('close', 'left')]} of the {len(rows)} rows and with kept places in {one['same'][('kept', 'left')]} (exactly where the rule gives the same places), two in the others; its moving moments over each whole fight are the count's ({pa['fight']['movesLeft']} of {pa['fight']['moments']} and {pb['fight']['movesLeft']} of {pb['fight']['moments']})." if third else ""),
        f"READ BACK, the sheet's own: in the stretch {pa['moved']} of {len(pa['lines'])} moments move a mark that stays as now, in the worst span {pb['moved']} of {len(pb['lines'])}; kept, none" + (f"; from a kept left end {pa['moved_left']} of {len(pa['lines'])} and {pb['moved_left']} of {len(pb['lines'])}" if third else "") + f". Half a step is {one['step'] / 2:.1f} px at 24 px and {two['step'] / 2:.1f} px at 16 px. With all five standing the middle place ({NAMES[order[len(order) // 2]]}'s) lies {one['kept_mid'][order[len(order) // 2]] - mid:+.1f} px and {two['kept_mid'][order[len(order) // 2]] - mid:+.1f} px from the bar's middle; the pixels drawn, from the first mark's leftmost to the last mark's rightmost, have their middle at {one['off_mid']:+.1f} px and {two['off_mid']:+.1f} px (the marks are not equally broad). Blinks in these lines: {len(pa['blinks'])} and {len(pb['blinks'])}.",
        "The widest view of the field. Software drawing; the GPU is not shown here.",
    ]
    lines = [(l, ft) for l in wrap(head[0], ft, broad - PAD * 2)] + [(l, fs) for h in head[1:] for l in wrap(h, fs, broad - PAD * 2)]
    faults = []
    if a.faults:
        for para in open(a.faults, encoding="utf-8").read().strip().split("\n"):
            faults += wrap(para, fs, broad - PAD * 2) + [""]

    def said_of(p, m):
        """The label of a line: the time and the tick; what began and ended; the marks that moved; a blink."""
        if m is None:
            return [(f"BEFORE  (tick {p['from']}, {secs(p, p['from']):.2f} s)", fl, INK), ("the row: " + (", ".join(NAMES[l] for l in order if l in p["start"]) or "no mark"), fs, INK)]
        out = [(f"{secs(p, m['tick']):.2f} s  (tick {m['tick']})", fl, INK)]
        out.append((", ".join(f"{NAMES[l]} {k}" for l, k in m["changes"]), fs, INK))
        mv = movers(m)
        out.append((("as now " + ", ".join(NAMES[l] for l in mv) + (" moves" if len(mv) == 1 else " move")) if mv else "as now no mark that stays moves", fs, RED if mv else INK))
        if third:
            ml = movers(m, "left")
            out.append((("from the left " + ", ".join(NAMES[l] for l in ml) + (" moves" if len(ml) == 1 else " move")) if ml else "from the left no mark that stays moves", fs, RED if ml else INK))
        for tick, l, off in p["blinks"]:
            if tick == m["tick"]:
                out.append((f"BLINK: {NAMES[l]} was off {off} tick{'s' if off != 1 else ''} ({off / hz:.2f} s)", fl, RED))
        return out

    def label_lines(p, m):
        out = []
        for words, f_, ink in said_of(p, m):
            out += [(l, f_, ink) for l in wrap(words, f_, LABEL - PAD)]
        return out

    line_h = lambda by: TICK_H + tile_h * by + 6
    part_lines = [[None] + p["lines"] for p in parts]
    for p, ls in zip(parts, part_lines):
        for m in ls:
            if len(label_lines(p, m)) * 15 > line_h(LARGER):
                stop("a line's words are taller than its cut")
    titles = [
        f"THE STRETCH, MADE {LARGER} TIMES LARGER (each pixel a square; the sheet's own, not the game's size): {name_of(pa)}, the first {len(pa['lines'])} moments",
        f"THE WORST CASE, MADE {LARGER} TIMES LARGER: {name_of(pb)}, the densest {DENSE_S} s ({len(pb['lines'])} moments, {sum(len(m['changes']) for m in pb['lines'])} changes)",
    ]
    true_title = "AT TRUE SIZE (nothing made larger): the same lines, the stretch " + ("first and the worst case under it" if third else "left and the worst case right") + "; in each " + ", ".join(f"{SHORT[w]} {dict(SIZES)[c]}" for c, w in cols_true)
    true_w = 58 + sum(box[c][2] - box[c][0] + 6 for c, _ in cols_true)
    stacked = true_w * len(parts) + PAD * 4 * (len(parts) - 1) > broad - PAD * 2
    true_h = (sum(len(ls) for ls in part_lines) * line_h(1) + PAD * (len(parts) - 1)) if stacked else max(len(ls) for ls in part_lines) * line_h(1)
    y = PAD + sum(22 if f_ is ft else 16 for _, f_ in lines) + PAD
    for ls, title in zip(part_lines, titles):
        y += len(wrap(title, fb_, broad - PAD * 2)) * 18 + 18 + len(ls) * line_h(LARGER) + PAD * 2
    y += len(wrap(true_title, fb_, broad - PAD * 2)) * 18 + true_h + PAD * 2
    y += (20 + len(faults) * 16 + PAD) if faults else 0
    sheet = Image.new("RGB", (broad, y), PAPER)
    d = ImageDraw.Draw(sheet)

    def lay_line(p, m, cols, x, yy, by, with_words):
        """One line: its words (or its time alone), then the four cuts with their ticks. Gives the x after the last cut."""
        if with_words:
            ty = yy
            for words, f_, ink in label_lines(p, m):
                d.text((x, ty), words, font=f_, fill=ink)
                ty += 15
            if m is not None and any(t == m["tick"] for t, _, _ in p["blinks"]):
                d.rectangle([x - 6, yy, x - 3, yy + line_h(by) - 6], fill=RED)
            x += LABEL
        else:
            d.text((x, yy + TICK_H + 2), "before" if m is None else f"{secs(p, m['tick']):.2f} s", font=fs, fill=RED if m is not None and any(t == m["tick"] for t, _, _ in p["blinks"]) else INK)
            x += 58
        row = p["start"] if m is None else m["row"]
        for c, w in cols:
            mv = [] if m is None else movers(m, w)
            bx = box[c]
            t = Image.fromarray(pics[shot(row, c, w)][bx[1]:bx[3], bx[0]:bx[2]].astype(np.uint8))
            if by != 1:
                t = t.resize((t.width * by, t.height * by), Image.NEAREST)
            for look in [l for l in order if l in row]:
                at = got[c]["way_mid"][(w, row, look)]
                tx = x + round((at - bx[0]) * by)
                d.line([(tx, yy), (tx, yy + TICK_H - 2)], fill=RED if look in mv else STILL, width=1 if by == 1 else 3 if look in mv else 2)
            sheet.paste(t, (x, yy + TICK_H))
            x += t.width + (PAD if by != 1 else 6)
        return x

    y = PAD
    for l, f_ in lines:
        d.text((PAD, y), l, font=f_, fill=INK)
        y += 22 if f_ is ft else 16
    y += PAD
    for p, ls, title in zip(parts, part_lines, titles):
        for l in wrap(title, fb_, broad - PAD * 2):
            d.text((PAD, y), l, font=fb_, fill=INK)
            y += 18
        x = PAD + LABEL
        for c, w in cols:
            d.text((x, y), f"{dict(ALL_WAYS)[w]}, {dict(SIZES)[c]}", font=fl, fill=INK)
            x += (box[c][2] - box[c][0]) * LARGER + PAD
        y += 18
        for i, m in enumerate(ls):
            lay_line(p, m, cols, PAD + 6, y, LARGER, True)
            y += line_h(LARGER)
            d.line([(PAD, y - 4), (broad - PAD, y - 4)], fill=RULE, width=1)
        y += PAD * 2
    for l in wrap(true_title, fb_, broad - PAD * 2):
        d.text((PAD, y), l, font=fb_, fill=INK)
        y += 18
    x, top = PAD, y
    for p, ls in zip(parts, part_lines):
        yy, end = top, x
        for m in ls:
            end = lay_line(p, m, cols_true, x, yy, 1, False)
            yy += line_h(1)
        if stacked:
            top = yy + PAD
        else:
            x = end + PAD * 4
        if end > broad - PAD:
            stop("the lines at true size run off the paper")
    y += true_h + PAD * 2
    if faults:
        d.text((PAD, y), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb_, fill=INK)
        y += 20
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - a real stretch of a counted fight and the densest {DENSE_S} seconds of the fight with the most changes, the row as now beside kept places bare, the computer, look B, the grass, 24 and 16 px, a stand-in of the bar, HELD - {sheet.width}x{sheet.height}.png"
    if third:
        name = f"Dusk Knight - a stretch of a counted fight and the densest {DENSE_S} seconds of the fight with the most changes in three ways, as now, kept places bare, from a kept left end, the computer, look B, the grass, a stand-in of the bar, HELD - {sheet.width}x{sheet.height}.png"
    if len(name.encode("utf-8")) > 250:
        stop("the sheet's name is too long for a file")
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {MOST} or more")
    print(f"bar stretch sheet: PROVED by this script before it wrote, read back from the drawn pictures of the computer on the grass, at the middle chip and at the plan's: {len(keys)} stills, every one HELD, no strip, the layout's bar, the way and the words of each in the facts; each of the {len(rows)} rows in either way as many marks apart as the count's row holds, under the bar; KEPT, each of the five one place ({', '.join(order)}), every place in every still pixel for pixel the row of five's or the bar with no row, no pixel else differing from the bar with no row; AS NOW, every mark within {OFF} px of the rule's place; the two ways ONE picture in {one['same'][('close', 'kept')]} of {len(rows)} rows at 24 px and {two['same'][('close', 'kept')]} at 16 px, two in the others; the rule's moments that move a staying mark over each whole fight are the count's ({pa['fight']['moves']} of {pa['fight']['moments']}; {pb['fight']['moves']} of {pb['fight']['moments']}).")
    if third:
        print(f"bar stretch sheet: THE THIRD WAY, from a kept left end, PROVED from the drawn stills: every mark within {OFF} px of its rule's place; one picture with the row as now in {one['same'][('close', 'left')]} of {len(rows)} rows at 24 px and {two['same'][('close', 'left')]} at 16 px, with kept places in {one['same'][('kept', 'left')]} and {two['same'][('kept', 'left')]}, exactly where the rule gives the same places, two in the others; its moving moments over each whole fight are the count's ({pa['fight']['movesLeft']} of {pa['fight']['moments']}; {pb['fight']['movesLeft']} of {pb['fight']['moments']}).")
    for p, what in zip(parts, ("the stretch", "the worst case")):
        print(f"bar stretch sheet: {what}: {name_of(p)}, fight {p['fight']['fight']} of {p['ride']}, from tick {p['from']} ({secs(p, p['from']):.2f} s) to tick {p['lines'][-1]['tick']} ({secs(p, p['lines'][-1]['tick']):.2f} s): {len(p['lines'])} moments, {sum(len(m['changes']) for m in p['lines'])} changes, {p['moved']} moments move a mark that stays as now, kept none" + (f", from a kept left end {p['moved_left']}" if third else "") + f"; blinks within {blink_s} s: " + (", ".join(f"{l} off {off} ticks back at {t}" for t, l, off in p["blinks"]) or "none"))
    print(f"bar stretch sheet: half a step {one['step'] / 2:.1f} px at {one['chip']:.0f} px and {two['step'] / 2:.1f} px at {two['chip']:.0f} px; the middle of the pixels drawn of the row of five (first mark's leftmost to last mark's rightmost) against the bar's middle {one['off_mid']:+.1f} px and {two['off_mid']:+.1f} px; the middles of the five places at {one['chip']:.0f} px against the bar's middle " + ", ".join(f"{l} {one['kept_mid'][l] - mid:+.1f}" for l in order) + f" and at {two['chip']:.0f} px " + ", ".join(f"{l} {two['kept_mid'][l] - mid:+.1f}" for l in order) + "; the rows that are one picture in both ways at 24 px: " + ", ".join(key_of(r) for r in rows if not changed(pics[shot(r, SIZES[0][0], 'close')], pics[shot(r, SIZES[0][0], 'kept')]).any()))
    print(f"bar stretch sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
