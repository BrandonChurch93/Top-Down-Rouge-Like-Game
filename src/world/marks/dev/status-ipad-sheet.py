#!/usr/bin/env python3
"""
MARKS 169: THE SIZE OF A STATUS MARK OVER A PLAIN FOE ON THE IPAD, FOR A CHOICE THAT IS BRANDON'S (the lead's
order of Dec 8, 2026, 12:35 PM MT: "WITH IT ONE SHEET, nothing more built: the iPad alone, your flail rides two
moments (steps 5756 and 7463), the row over plain foes at [the two sizes said below], each at true size with one row
enlarged, and the share of marks under anothers if your tool gives it. The iPads size goes to Brandon with
that sheet; until his word 32 stands").

The two sizes are the chip's size of the HUD by its name (the size the rule of MARKS 169 gives on the iPad)
and that size half as large again (the size the rule of MARKS 167 gave there): in the iPad's pixels the
figures of the order; this script reads them from the data and from the stills and types neither, in the
sheet's title and in its file's name alike (MARKS 174: the name held them typed).

FROM dev/status-ride-still.mjs --sizes 1,1.5 --each --bodies (a throwaway build: the union with the scene's
piece and the sheets' frames, and the hook of dev/status-size-probe.patch.txt, never committed). Of each tick
the SAME step drawn again and again: no row; every row at each size; each marked body's row alone at each
size; as it ships; no body; no row again. LIVE, NOT HELD: a ride of the rules.
IT PROVES before it writes, from the DRAWN pictures, and ends 1 where one fails:
  the step drawn twice with no row is one picture; each size differs from no row and from the other; the
  marks grow with the size; THE STEP AS IT SHIPS IS THE STEP AT THE LESSER SIZE, pixel for pixel, and differs
  from the step at the greater.
Every figure of it is a tool's: STATED until a test holds it.

  python3 -B src/world/marks/dev/status-ipad-sheet.py --ride <folder> --code <the blob of status-item.ts>
      --scene <the scene's sha> --frames <the frames' sha> --out <folder> [--faults <txt>] [--facts <json>]
"""
import argparse
import importlib.util
import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("status_size_sheet", os.path.join(HERE, "status-size-sheet.py"))
S = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(S)

WINDOW = "ipad"
# The sheet's own, of the laying and the reading alone (pixels of a picture, no number of the game):
CUT = (520, 400)      # a cut of the ride at the stage's own pixels
DETAIL = (170, 110)   # the part of a cut that is shown enlarged: one row
EDGE = 6              # how far under the top of the enlarged part the row's top stands at the greater size
SIZES = ["1", "1.5"]  # the hook's words: the chip's size of the HUD times this
FULL = 0.9            # a mark shows whole where it shows this share of the most any of its look shows
# The iPad's device pixels to one point are the game's own (px_a_point below; MARKS 170, before it a figure typed
# here). The sheet says a size in pixels by it and holds it against the DRAWN rows: no row drawn alone may be
# higher than the size said, and the highest must reach it at one of the two moments.


def stop(why):
    print(f"status ipad sheet: {why}", file=sys.stderr)
    sys.exit(1)


def chip_pt():
    """The chip's size of the HUD in points, by its name, from the data."""
    path = os.path.join(HERE, "..", "..", "..", "data", "settings.json")
    held = json.load(open(path, encoding="utf8"))
    for at in (held, held.get("settings", {}), held.get("values", {})):
        got = at.get("hud_status_chip_pt") if isinstance(at, dict) else None
        if isinstance(got, dict):
            got = got.get("value")
        if isinstance(got, (int, float)):
            return float(got)
    stop("the name hud_status_chip_pt is not in src/data/settings.json")


def px_a_point(width, height):
    """The device pixels to one point of a window of these pixels, by the game's own window rule
    (src/ui/window-rule.ts, referenceWindow): the `px_per_pt` of the shape of src/data/ui/rules.json whose
    reference window (`pt`) has the window's pixels at that scale. The app hands the scene that scale."""
    path = os.path.join(HERE, "..", "..", "..", "data", "ui", "rules.json")
    for name, shape in json.load(open(path, encoding="utf8"))["shapes"].items():
        if not isinstance(shape, dict) or "pt" not in shape or "px_per_pt" not in shape:
            continue
        scale = shape["px_per_pt"]
        if shape["pt"][0] * scale == width and shape["pt"][1] * scale == height:
            return scale
    stop(f"a window of {width}x{height} px is none of the reference shapes of src/data/ui/rules.json")


def measure(still, shots, word, plain, every_id, looks):
    """Of one size: each marked body's row alone, and of the PLAIN foes' marks the share under another's row."""
    none = shots["none"]
    every = shots[f"all-{word}"]
    alone, masks = {}, {}
    for i in every_id:
        one = shots[f"only-{i}-{word}"]
        mask = S.differs(one, none)
        if mask.any():
            alone[i], masks[i] = one, mask
    mine = [i for i in masks if i in plain]
    total = sum(int(masks[i].sum()) for i in mine)
    shared_px, under, half, touched = 0, 0, 0, 0
    for i in mine:
        others = [j for j in masks if j != i]
        shared = np.zeros_like(masks[i])
        nearest = np.full(masks[i].shape, 1 << 30, dtype=np.int64)
        for j in others:
            both = masks[i] & masks[j]
            shared |= both
            far = np.abs(every - alone[j]).sum(axis=2)
            nearest = np.where(both, np.minimum(nearest, far), nearest)
        own_far = np.abs(every - alone[i]).sum(axis=2)
        hidden = shared & (own_far > 0) & (nearest < own_far)
        shared_px += int(shared.sum())
        under += int(hidden.sum())
        if shared.any():
            touched += 1
        if hidden.sum() * 2 > masks[i].sum():
            half += 1
    # The marks of the look most of the plain foes bear: those that show whole, the middle one's breadth and height.
    count = {}
    for i in mine:
        count[looks[i]] = count.get(looks[i], 0) + 1
    look = max(sorted(count), key=lambda w: count[w])
    same = [i for i in mine if looks[i] == look]
    whole = max(int(masks[i].sum()) for i in same)
    full = [S.box_of(masks[i]) for i in same if masks[i].sum() >= FULL * whole]
    heights = sorted(q[3] - q[1] for q in full)
    breadths = sorted(q[2] - q[0] for q in full)
    tallest = max(S.box_of(masks[i])[3] - S.box_of(masks[i])[1] for i in mine)
    drawn = S.differs(every, none)
    bodies = S.differs(none, shots["nobodies"])
    return {
        "word": word, "marks": len(mine), "plain": len(plain), "total": total, "shared": shared_px, "under": under,
        "half": half, "touched": touched, "look": look, "ofLook": len(same), "height": heights[len(heights) // 2],
        "breadth": breadths[len(breadths) // 2], "whole": len(full), "tallest": tallest,
        "bodies": int(bodies.sum()), "bodiesUnder": int((bodies & drawn).sum()), "drawn": int(drawn.sum()),
        "masks": masks,
    }


def tick_part(still):
    shots = {s["label"]: S.load(s["file"]) for s in still["shots"]}
    name = f"tick {still['tick']}"
    none = shots["none"]
    if S.differs(none, shots["none-again"]).any():
        stop(f"{name}: the step drawn twice with no row is two pictures: nothing can be told from what differs")
    if not S.differs(none, shots["nobodies"]).any():
        stop(f"{name}: the drawing with no body is the drawing with them")
    for word in SIZES:
        if not S.differs(shots[f"all-{word}"], none).any():
            stop(f"{name}, size {word}: the drawing with every row is the drawing with none")
    between = int(S.differs(shots["all-" + SIZES[0]], shots["all-" + SIZES[1]]).sum())
    if between == 0:
        stop(f"{name}: the two sizes are one picture")
    ships_lesser = int(S.differs(shots["ships"], shots["all-" + SIZES[0]]).sum())
    ships_greater = int(S.differs(shots["ships"], shots["all-" + SIZES[1]]).sum())
    if ships_lesser != 0:
        stop(f"{name}: the step as it ships is not the step at the lesser size: {ships_lesser} px differ")
    if ships_greater == 0:
        stop(f"{name}: the step as it ships is the step at the greater size")
    clip = still["clip"]
    inside = [m for m in still["marked"] if clip[0] <= m["px"]["x"] < clip[0] + clip[2] and clip[1] <= m["px"]["y"] < clip[1] + clip[3]]
    plain = {m["id"] for m in inside if m["form"] not in S.WHOLE}
    looks = {m["id"]: " ".join(m["shown"]) for m in inside}
    rows = [measure(still, shots, word, plain, [m["id"] for m in inside], looks) for word in SIZES]
    a, b = rows
    if not (a["height"] < b["height"] and a["breadth"] < b["breadth"] and a["tallest"] < b["tallest"]):
        stop(f"{name}: the marks do not grow from the size {a['word']} to {b['word']} ({a['breadth']}x{a['height']}, {b['breadth']}x{b['height']} px)")
    # The drawings are the part of the stage the tool was asked (its clip): every box here is in that part's pixels.
    # The cut: about the middle of what the rows drew at the greater size.
    at = S.box_of(S.differs(shots["all-" + SIZES[1]], none))
    mid = ((at[0] + at[2]) / 2, (at[1] + at[3]) / 2)
    whole = (none.shape[1], none.shape[0])
    cut = S.cut_at(mid, (min(CUT[0], whole[0]), min(CUT[1], whole[1])), whole)
    # The enlarged row: a plain foe's mark that shows whole at the lesser size, the nearest to the middle of the cut.
    least = {i: m for i, m in a["masks"].items() if i in plain}
    most = max(int(m.sum()) for m in least.values())
    full = [i for i, m in least.items() if m.sum() >= FULL * most and i in b["masks"]]
    def far(i):
        q = S.box_of(least[i])
        return ((q[0] + q[2]) / 2 - mid[0]) ** 2 + ((q[1] + q[3]) / 2 - mid[1]) ** 2
    near = S.box_of(b["masks"][min(full, key=far)])
    # Its row at the GREATER size stands whole in the part enlarged, a few pixels under the part's top, the body under it.
    spot = ((near[0] + near[2]) / 2, near[1] - EDGE + DETAIL[1] / 2)
    detail = S.cut_at(spot, DETAIL, whole)
    forms = {}
    for m in inside:
        forms[m["form"]] = forms.get(m["form"], 0) + 1
    return {"still": still, "shots": shots, "rows": rows, "cut": cut, "detail": detail, "between": between,
            "shipsGreater": ships_greater, "forms": forms, "inside": len(inside)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ride", required=True)
    ap.add_argument("--code", required=True, help="the blob of src/world/marks/status-item.ts the build was made of, without the hook")
    ap.add_argument("--scene", required=True)
    ap.add_argument("--frames", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--faults", default=os.path.join(HERE, "status-ipad-faults.txt"))
    ap.add_argument("--facts", default="")
    args = ap.parse_args()
    facts = json.load(open(os.path.join(args.ride, f"sizes-{WINDOW}.json")))
    if facts["window"] != WINDOW:
        stop(f"the stills are of the window {facts['window']}")
    chip = chip_pt()
    ticks = [tick_part(still) for still in facts["stills"]]
    os.makedirs(args.out, exist_ok=True)
    first = ticks[0]["still"]
    point = px_a_point(first["width"], first["height"])
    asked = {word: chip * point * float(word) for word in SIZES}
    for word in SIZES:
        n = SIZES.index(word)
        highest = [t["rows"][n]["tallest"] for t in ticks]
        if max(highest) > asked[word] or max(highest) < asked[word] - 1:
            stop(f"the size {word}: said as {asked[word]} px, the highest row drawn alone is {max(highest)} px: the pixels a point of this sheet are not the picture's")
    blocks, told = [], []
    for t in ticks:
        still = t["still"]
        a, b = t["rows"]
        said = []
        for r in t["rows"]:
            said.append(
                f"AT {S.px(asked[r['word']])} px (the chip's size of the HUD times {r['word']}): of the {r['ofLook']} marks of `{r['look']}` drawn alone {r['whole']} show whole, the middle one {r['breadth']} px broad and {r['height']} px high "
                f"(the highest row drawn alone: {r['tallest']} px). {r['marks']} of the {r['plain']} marked plain foes of the part drawn show a mark; of the {r['total']} px of their marks {r['under']} lie UNDER another body's row ({S.pct(r['under'], r['total'])}); "
                f"{r['touched']} of the {r['marks']} marks share a pixel with another row, {r['half']} are more than half under one; "
                f"of the {r['bodies']} px of the bodies {r['bodiesUnder']} lie under a row ({S.pct(r['bodiesUnder'], r['bodies'])})."
            )
        head = (
            f"TICK {still['tick']}: {still['foes']} foes ({', '.join(f'{k} {n}' for k, n in sorted(still['forms'].items()))}), {len(still['marked'])} bear a mark, {t['inside']} of them in the part drawn "
            f"({', '.join(f'{k} {n}' for k, n in sorted(t['forms'].items()))}); the knight holds {' '.join(still['weapons'])}; one L is {S.px(still['pxPerL'])} px here."
        )
        cap = lambda r, more: f"{S.px(asked[r['word']])} px over a plain foe{more}"
        rows = [
            [(S.pic(t["shots"][f"all-{a['word']}"], t["cut"]), cap(a, ": AS IT SHIPS since MARKS 169 (the chip's size); at the stage's own pixels")),
             (S.pic(t["shots"][f"all-{b['word']}"], t["cut"]), cap(b, ": as MARKS 167 laid it (half as large again); at the stage's own pixels"))],
            [(S.large(S.pic(t["shots"][f"all-{a['word']}"], t["detail"])), cap(a, f", one row {S.TIMES} times enlarged, each pixel a square")),
             (S.large(S.pic(t["shots"][f"all-{b['word']}"], t["detail"])), cap(b, f", the same row {S.TIMES} times enlarged"))],
        ]
        blocks.append({"head": head, "rows": rows, "under": said + [
            f"PROVED from the drawn pictures before this sheet was written: the step drawn twice with no row is one picture (0 px differ); the two sizes differ in {t['between']} px of the part drawn; "
            f"the step AS IT SHIPS is the step at {S.px(asked[a['word']])} px, pixel for pixel (0 px differ), and differs from the step at {S.px(asked[b['word']])} px in {t['shipsGreater']} px."
        ]})
        told.append({"tick": still["tick"], "pxPerL": still["pxPerL"], "foes": still["foes"], "marked": len(still["marked"]), "inside": t["inside"], "forms": t["forms"],
                     "between": t["between"], "shipsGreater": t["shipsGreater"], "shipsLesser": 0,
                     "sizes": [{k: v for k, v in r.items() if k != "masks"} for r in t["rows"]]})
    lesser, greater = S.px(asked[SIZES[0]]), S.px(asked[SIZES[1]])
    lines = [
        f"THE IPAD ALONE ({first['width']}x{first['height']} px; {point} px a point by the game's own window rule, and held against the drawn rows: the highest row drawn alone is as high as the size said, to a pixel). A ride of the rules: level {facts['level']}, the starter {facts['starter']}, seed {facts['seed']}, "
        f"the stick never touched, the knight KEPT ALIVE by the rules' own test switch; two moments of it. LIVE, NOT HELD: the game's own steps, each drawn again and again with another size.",
        f"A THROWAWAY UNION, NEVER PUSHED AND DELETED: the marks' code of MARKS 169 (src/world/marks/status-item.ts, blob {args.code[:10]}) with the scene's cure {args.scene[:10]} and the sheets' frames {args.frames[:10]}, "
        f"and a throwaway hook in the marks' painter that is in no sha. The handed sha holds neither the scene's code, nor the frames, nor the hook. Drawn in {facts['drawing']}; A REAL GPU IS UNKNOWN.",
        f"THE CHOICE: over a PLAIN foe the mark at {lesser} px of the iPad (LEFT: the chip's {S.px(chip)} points of the HUD, the rule of MARKS 169, as it ships and stands until Brandon's word) "
        f"or at {greater} px (RIGHT: as MARKS 167 laid it). Elites and giants keep the mark's own size in both. An iPad shows two of these pixels in one point: on it each cut is half as broad as on a screen of one pixel a point.",
    ]
    tail = [(True, "WHAT A FRESH EYE WOULD FAULT (by the kinds of kit/FAULTS.md; no picture gets a number):")]
    if os.path.exists(args.faults):
        for line in open(args.faults, encoding="utf8").read().splitlines():
            if line.strip():
                tail.append((False, line.strip()))
    else:
        tail.append((False, "NOT LOOKED AT YET."))
    path = S.lay_sheet(f"Dusk Knight: a status mark over a plain foe on the iPad, {lesser} px beside {greater} px (MARKS 169)", lines, blocks, tail, args.out, f"status mark on the iPad {lesser} beside {greater} - throwaway union")
    if os.path.getsize(path) >= 3_000_000:
        stop(f"{path} is {os.path.getsize(path)} bytes: over the 3 MB of a proof")
    if args.facts:
        json.dump({"sheet": os.path.basename(path), "bytes": os.path.getsize(path), "chipPt": chip, "pxAPoint": point, "asked": asked, "ticks": told}, open(args.facts, "w"), indent=1)


if __name__ == "__main__":
    main()
