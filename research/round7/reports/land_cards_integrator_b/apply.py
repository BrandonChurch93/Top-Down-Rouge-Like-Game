#!/usr/bin/env python3
"""Land cards of lands 5 to 8: the edits that carry LR467 and LR471.

Run:  python3 apply.py --root <copy of the repo>
      python3 apply.py --root <copy of the repo> --check-only
      python3 apply.py --root <clean base copy> --dump   (writes edits.json and EDITS.md beside this script, changes nothing in the copy)

Rules (COMMON.md of the second integration):
- an edit is applied only if its `old` occurs exactly once in its file;
- all edits of a file are checked against the file as it is, then applied; no `old` overlaps another;
- if any edit of any file fails, nothing is changed anywhere, the edit is printed, exit 1;
- a second run sees every `new` in place and every `old` gone, changes nothing, says so, exit 0.
Python 3 standard library only. PROPOSAL of Project Planner (the lead's rulings LR467 and LR471 of Nov 30, 2026).
"""
import argparse
import json
import os
import sys

LA5 = "game-plan/boss-cards/LA5-frostpeak-pass.md"
LA6 = "game-plan/boss-cards/LA6-ashen-citadel.md"
LA7 = "game-plan/boss-cards/LA7-gloaming-glade.md"
LA8 = "game-plan/boss-cards/LA8-dawnreach-terrace.md"

W4_MARK_OLD = ("one clear aisle 2 L wide (the gap's path); the fill sweeps with the march over the 1.2 s tell; "
               "edge markers at the start wall (`LR105`)")
W4_MARK_NEW = ("one clear aisle 2.1 L wide (the gap's path); the fill sweeps with the march over the 1.2 s tell; "
               "edge markers at the start wall (`LR105`, `LR471 (5)`)")
W4_KIT_OLD = "with one 2 L gap, sweeping the whole ring (LR105)"
W4_KIT_NEW = "with one 2.1 L gap, sweeping the whole ring (LR105, LR471 (5))"
M4_KIT_OLD = "12 even slots with 2 empty gaps, Hit)"
M4_KIT_NEW = "12 even slots with one gap of 2 neighbouring empty slots (LR471 (4)), Hit)"
M4_MARK_OLD = "in a 120 deg fan centred on the rider (12 even slots, 2 left empty as gaps)"
M4_MARK_NEW = "in a 120 deg fan (12 even slots, 2 neighbouring slots left empty as the one gap, `LR471 (4)`)"
BO3_KIT_OLD = "at 2.5 L, centre safe, Heavy)"
BO3_KIT_NEW = "at 2.5 L; the centre is the boss's own, not the rider's way out (LR471 (6) point 3); Heavy)"

EDITS = [
    # ---------------- LA5 Frostpeak Pass ----------------
    {"id": "LB01", "ruling": "LR471 (8) point 4", "file": LA5,
     "old": "three falling ice-chunks also mark 1.2 L Landing rings (1.0 s tell, Hit) on the far side of the rider, leaving the 70 deg gap clear.",
     "new": "three falling ice-chunks also mark Landing rings of radius 1.2 L (1.0 s tell, Hit). The rings show when the stomp lands, after its wave has passed, on the floor away from the rider's gap: at 90, 180 and 270 degrees round the Ettin from the gap's centre line, each centre `ettin.chunk.dist_L` = 3.5 L from the Ettin. A ring that would touch the ring wall or the gap's sector is not dropped (LR471 (8) point 4).",
     "note": "Avalanche Ettin, Sees: where the three ice chunks fall, the ruling's words letter for letter (RULING-WIDTHS.md WD8 point 4, 'LA5 28')."},
    {"id": "LB02", "ruling": "LR471 (4)", "file": LA5,
     "old": M4_KIT_OLD, "new": M4_KIT_NEW,
     "note": "Glacier Volley (M4), kit-card cell: '2 empty gaps' becomes 'one gap of 2 neighbouring empty slots' (WD4, land cards, 'LA5 51')."},
    {"id": "LB03", "ruling": "LR471 (4)", "file": LA5,
     "old": "cyan eyes sweeping the two gaps", "new": "cyan eyes sweeping the gap",
     "note": "Glacier Volley (M4), tell pose 3: 'the two gaps' becomes 'the gap' (WD4, land cards)."},
    {"id": "LB04", "ruling": "LR471 (4)", "file": LA5,
     "old": "with two clear gaps", "new": "with one clear gap",
     "note": "Glacier Volley (M4), strike pose: 'two clear gaps' becomes 'one clear gap' (WD4, land cards)."},
    {"id": "LB05", "ruling": "LR471 (4)", "file": LA5,
     "old": M4_MARK_OLD, "new": M4_MARK_NEW,
     "note": "Glacier Volley (M4), Mark cell: 'left empty as gaps' becomes 'neighbouring slots left empty as the one gap' (WD4, land cards); 'centred on the rider' is struck, as the lead answered for LA4 67 (LEAD-ANSWERS.md A1 point 1: the line in slot 6 is aimed at the rider, so the fan sits half a slot off him)."},
    {"id": "LB06", "ruling": "LR471 (6) point 3", "file": LA5,
     "old": BO3_KIT_OLD, "new": BO3_KIT_NEW,
     "note": "Rime-Mine Ring (Bo3), kit-card cell: 'centre safe' speaks of the floor for the rider (WD6 point 3, 'LA5 76 centre safe, twice')."},
    {"id": "LB07", "ruling": "LR471 (6) point 3", "file": LA5,
     "old": "at 2.5 L, centre safe. |",
     "new": "at 2.5 L; the centre is the boss's own, not the rider's way out (`LR471 (6) point 3`). |",
     "note": "Rime-Mine Ring (Bo3), Mark cell: the second 'centre safe' of LA5 76 (WD6 point 3)."},
    {"id": "LB08", "ruling": "LR471 (8) point 5", "file": LA5,
     "old": "leaves a solid 1.0 L cluster of jagged",
     "new": "leaves a solid cluster 1.0 L across (LR471 (8) point 5) of jagged",
     "note": "Ice-Spike Box-In, Sees: the solid sized the kit's way, 'a solid cluster 1.0 L across' (WD8 point 5, 'LA5 80')."},
    {"id": "LB09", "ruling": "LR471 (8) point 5", "file": LA5,
     "old": "never triggers Shatter Shards when a spike cluster melts.",
     "new": "never triggers Shatter Shards when a spike cluster melts; never raises a cluster where it would leave the knight no counted way out (LR29); that blast then leaves none (LR471 (8) point 5).",
     "note": "Ice-Spike Box-In, Never: the added clause, the ruling's words (WD8 point 5, 'Add to LA5 82 (Never)'; the Never line is line 83 of the base copy)."},
    {"id": "LB10", "ruling": "LR471 (5)", "file": LA5,
     "old": W4_KIT_OLD, "new": W4_KIT_NEW,
     "note": "Shieldwall March (W4), kit-card cell: the gap is 2.1 L (WD5, 'LA5 129 with one 2 L gap')."},
    {"id": "LB11", "ruling": "LR471 (5)", "file": LA5,
     "old": "with a clear 2 L gap", "new": "with a clear 2.1 L gap",
     "note": "Shieldwall March (W4), strike pose: 'with a clear 2 L gap' with 2.1 L (WD5, 'LA5 129')."},
    {"id": "LB12", "ruling": "LR471 (5)", "file": LA5,
     "old": W4_MARK_OLD, "new": W4_MARK_NEW,
     "note": "Shieldwall March (W4), Mark cell: the aisle is 2.1 L wide (WD5, 'LA5 129')."},

    # ---------------- LA6 Ashen Citadel ----------------
    {"id": "LB13", "ruling": "LR471 (4)", "file": LA6,
     "old": M4_KIT_OLD, "new": M4_KIT_NEW,
     "note": "Furnace Fan (M4), kit-card cell: '2 empty gaps' becomes 'one gap of 2 neighbouring empty slots' (WD4, land cards, 'LA6 51')."},
    {"id": "LB14", "ruling": "LR471 (4)", "file": LA6,
     "old": M4_MARK_OLD, "new": M4_MARK_NEW,
     "note": "Furnace Fan (M4), Mark cell: 'left empty as gaps' becomes 'neighbouring slots left empty as the one gap' (WD4, land cards); 'centred on the rider' is struck, as the lead answered for LA4 67 (LEAD-ANSWERS.md A1 point 1: the line in slot 6 is aimed at the rider, so the fan sits half a slot off him)."},
    {"id": "LB15", "ruling": "LR471 (6) point 3", "file": LA6,
     "old": BO3_KIT_OLD, "new": BO3_KIT_NEW,
     "note": "Slag-Vent Slam (Bo3), kit-card cell: 'centre safe' speaks of the floor for the rider (WD6 point 3, 'LA6 76 centre safe')."},
    {"id": "LB16", "ruling": "LR471 (6) point 3", "file": LA6,
     "old": "around Hammer Warden, centre safe. |",
     "new": "around Hammer Warden; the centre is the boss's own, not the rider's way out (`LR471 (6) point 3`). |",
     "note": "Slag-Vent Slam (Bo3), Mark cell: the same two words stand a second time in LA6 76; the ruling names them once (WD6 point 3)."},
    {"id": "LB17", "ruling": "LR471 (6) point 3", "file": LA6,
     "old": "while the centre stays safe, visor blazing",
     "new": "while the centre stays safe for him, visor blazing",
     "note": "Slag-Vent Slam (Bo3), tell pose 6: two words added so the pose speaks of the boss, as the ruling's kept pose words do; not named by the ruling (READING.md b and c)."},
    {"id": "LB18", "ruling": "LR471 (5)", "file": LA6,
     "old": W4_KIT_OLD, "new": W4_KIT_NEW,
     "note": "Ash-Guard Line (W4), kit-card cell: the gap is 2.1 L (WD5, 'LA6 129 with one 2 L gap')."},
    {"id": "LB19", "ruling": "LR471 (5)", "file": LA6,
     "old": "along the wall with a 2 L gap", "new": "along the wall with a 2.1 L gap",
     "note": "Ash-Guard Line (W4), tell pose 2: 'with a 2 L gap' with 2.1 L (WD5, 'LA6 129')."},
    {"id": "LB20", "ruling": "LR471 (5)", "file": LA6,
     "old": "with a clear 2 L gap", "new": "with a clear 2.1 L gap",
     "note": "Ash-Guard Line (W4), strike pose: 'with a clear 2 L gap' with 2.1 L (WD5, 'LA6 129')."},
    {"id": "LB21", "ruling": "LR471 (5)", "file": LA6,
     "old": W4_MARK_OLD, "new": W4_MARK_NEW,
     "note": "Ash-Guard Line (W4), Mark cell: the aisle is 2.1 L wide (WD5, 'LA6 129')."},

    # ---------------- LA7 Gloaming Glade ----------------
    {"id": "LB22", "ruling": "LR471 (9) point 1", "file": LA7,
     "old": "solid, 1.5 L across (as wide as the strip it shelters)",
     "new": "solid, 1.5 L across",
     "note": "Standing Stone, Sees: the stone stays 1.5 L across and is no longer as wide as its strip (WD9 point 1, 'LA7 53')."},
    {"id": "LB23", "ruling": "LR471 (9) point 1", "file": LA7,
     "old": "it is clipped at the stone (the shared clipping rule), so an unfilled strip `boggart.lee_width_L` = 1.5 L wide (never narrower than `boss_safe_gap_L`) runs from",
     "new": "it is clipped at the stone (the shared clipping rule) and left unfilled behind it, in a strip `boggart.lee_width_L` = 2.1 L wide (never narrower than `boss_safe_gap_L`), 0.3 L wider than the stone on each side, so the clear floor the player sees, 1.16 L, lies inside the stone's own outline (LR471 (9) point 1); the strip runs from",
     "note": "Standing Stone, Sees: the lee strip is 2.1 L wide, the ruling's words; '; the strip' joins them to the rest of the old sentence (WD9 point 1, 'LA7 53'; READING.md b)."},
    {"id": "LB24", "ruling": "LR471 (9) point 1", "file": LA7,
     "old": "where the full 1.5 L width is clear to the ring wall",
     "new": "where the full 2.1 L width is clear to the ring wall",
     "note": "Standing Stone, Sees: the width that must be clear to the ring wall (WD9 point 1, 'LA7 53')."},
    {"id": "LB25", "ruling": "LR471 (9) point 1", "file": LA7,
     "old": "or the strip would be narrower than 1.5 L or cut by the ring wall, there is no strip and only the kit's gap is shown.",
     "new": "or the strip would be narrower than 2.1 L or cut by the ring wall, there is no strip and only the kit's gap is shown (LR471 (9) point 1).",
     "note": "Standing Stone, Never: 'narrower than 1.5 L' becomes 'narrower than 2.1 L' (WD9 point 1, 'LA7 56')."},
    {"id": "LB26", "ruling": "LR471 (4)", "file": LA7,
     "old": "(12 slots over 120 degrees, two left empty)",
     "new": "(12 slots over 120 degrees, two neighbouring slots left empty as the one gap, `LR471 (4)`)",
     "note": "Lantern Courtier, Bolt Wall (M4), Mark cell: the two empty slots are neighbours and make one gap (WD4, land cards, 'LA7 78')."},
    {"id": "LB27", "ruling": "LR471 (5)", "file": LA7,
     "old": W4_MARK_OLD, "new": W4_MARK_NEW,
     "note": "Hollow Herald, Muster Line (W4), Mark cell: the aisle is 2.1 L wide (WD5, 'LA7 162')."},
    {"id": "LB28", "ruling": "LR471 (9) point 3", "file": LA7,
     "old": "feet `herald.stilt_gap_L` = 1.2 L apart, and a faint ivory arch",
     "new": "with `herald.stilt_gap_L` = 1.2 L of clear floor between its feet (LR471 (9) point 3), and a faint ivory arch",
     "note": "Between the Stilts, Sees: the size said one way, clear floor between the feet (WD9 point 3, 'LA7 165')."},
    {"id": "LB29", "ruling": "LR471 (9) point 3", "file": LA7,
     "old": "A call or roar whose mark is not yet live is cleared (the shared interrupt rule). Once per loop.",
     "new": "A call or roar whose mark is not yet live is cleared (the shared interrupt rule). Once per loop. While the stilts are planted wide the Herald's body gives no shove (the soft shove of the bosses file's section 1, No instant kills, is off for that time) and the stilts are thin posts that do not block the knight. The crossing counts when his ground pivot passes over the 1.2 L line between the feet (LR471 (9) point 3).",
     "note": "Between the Stilts, Happens: the two added sentences; the ruling's shorthand 'B 128' is written out as the place in the bosses file (WD9 point 3, 'Add to LA7 166'; READING.md b)."},
    {"id": "LB30", "ruling": "LR467 (6)", "file": LA7,
     "old": "When the hound's marked attack comes due while the copy stands, the hound takes a 0.22 s step to the copy's place and gives its full tell from there, the mark drawn from that true place; the step",
     "new": "When the hound's authored attack comes due while the copy stands, the hound takes a 0.22 s step to the copy's place and gives its full tell from there, its full wind-up shown from that true place, with a mark only where LR467 (1) gives one (the hound is a regular body that acts on its own plain card and follows the regular rule, LR467 (6)); the step",
     "note": "Hob Horse-Thief, helpers: the 2 Gloam Hounds are regular Pack Flankers, so the sentence may not give their attack a ground mark; words of MW6 and of MW8's Fae Glamour line (READING.md b)."},
    {"id": "LB31", "ruling": "LR471 (6) point 2", "file": LA7,
     "old": "with the kit's 90 degree gap behind it; safe inside 1 L and beyond 4 L. What the rider does",
     "new": "with the kit's 90 degree gap behind it; the ground inside 1 L and beyond 4 L is not struck, and inside 1 L there is no room against the giant for a rider to stand clear of the band (LR471 (6) point 2). What the rider does",
     "note": "Giant Blackthorn Knight, Bulwark Slam (G4): the strip against the giant may not be called safe; the kit's new G4 words. The ruling does not name this line (READING.md b and c)."},
    {"id": "LB32", "ruling": "LR471 (9) point 1", "file": LA7,
     "old": "Planted spiral stone and its ivory-edged lee strip;",
     "new": "Planted spiral stone and its ivory-edged lee strip (the strip laid 2.1 L wide, LR471 (9) point 1);",
     "note": "Pictures this land still needs: the lee strip's picture is laid at the new width (WD9 point 1, 'LA7 257'; READING.md b)."},
    {"id": "LB33", "ruling": "LR471 (9) point 1", "file": LA7,
     "old": "`boggart.lee_width_L` = 1.5,",
     "new": "`boggart.lee_width_L` = 2.1 (LR471 (9) point 1),",
     "note": "Decision record GG1: `boggart.lee_width_L` 1.5 -> 2.1 (WD9 point 1, 'LA7 265')."},

    # ---------------- LA8 Dawnreach Terrace ----------------
    {"id": "LB34", "ruling": "LR471 (9) point 5", "file": LA8,
     "old": "four gaps of 40 degrees, one on each compass point from its feet, lined up",
     "new": "four gaps of 40 degrees, one on each compass point from its feet (a gap is 2.1 L wide from 3.07 L from its feet, `LR471 (9) point 5`), lined up",
     "note": "Gold-Seam Titan, Quake Stomp (Four Gaps), Mark cell: from where a gap counts, the ruling's words (WD9 point 5, 'LA8 52')."},
    {"id": "LB35", "ruling": "LR471 (4)", "file": LA8,
     "old": "(12 slots over 120 degrees, two empty)",
     "new": "(12 slots over 120 degrees, two neighbouring slots left empty as the one gap, `LR471 (4)`)",
     "note": "Arbiter of Rays, Bolt Wall (M4), Mark cell: the two empty slots are neighbours and make one gap (WD4, land cards, 'LA8 81')."},
    {"id": "LB36", "ruling": "LR471 (5)", "file": LA8,
     "old": W4_MARK_OLD, "new": W4_MARK_NEW,
     "note": "Hierarch of the Host, Muster Line (W4), Mark cell: the aisle is 2.1 L wide (WD5, 'LA8 167')."},
    {"id": "LB37", "ruling": "LR471 (9) point 4", "file": LA8,
     "old": "two posts on each of three sides, front sides first",
     "new": "two posts on each of three sides, each `hierarch.post_offset_L` = 0.75 L to either side of its side's middle (LR471 (9) point 4), front sides first",
     "note": "Break the Square, Sees: where the posts stand, the ruling's words (WD9 point 4, 'LA8 170')."},
    {"id": "LB38", "ruling": "LR467 (6)", "file": LA8,
     "old": "use their own marked attacks only outward.",
     "new": "use their own attacks only outward; each acts on its own plain card and follows the regular rule, with a ground mark only where LR467 (1) gives one (LR467 (6)).",
     "note": "Break the Square, Happens: the called guards are regular bodies, so 'marked attacks' may not give them a ground mark; MW6's words (READING.md b)."},
    {"id": "LB39", "ruling": "LR471 (9) point 2", "file": LA8,
     "old": "with a reachable 1.25 L gap and lanes started",
     "new": "with a reachable way out, beside the pair or between the lanes where they stand 2.1 L apart (`EscapeGap`: 2.1 L between two danger marks, 1.63 L between a mark and a solid; LR471 (9) point 2), and lanes started",
     "note": "Giant Dawn Lancer, two parallel Rams: the 1.25 L gap gives way to the counted way out, the ruling's words (WD9 point 2, 'LA8 246')."},
]


def count_outside(text, needle, mask):
    """Occurrences of needle in text that do not lie inside an occurrence of mask."""
    if mask and mask in text:
        text = text.replace(mask, "\x00" * 3)
    return text.count(needle)


def find_all(text, needle):
    out, i = [], text.find(needle)
    while i != -1:
        out.append(i)
        i = text.find(needle, i + 1)
    return out


def show(e, why):
    print("FAILED edit %s (%s) in %s: %s" % (e["id"], e["ruling"], e["file"], why))
    print("  old: %r" % e["old"])
    print("  new: %r" % e["new"])
    print("  note: %s" % e["note"])


def plan(root):
    """Return (files, failures). files: {path: {"text", "state", "edits", "spans"}}."""
    by_file = {}
    for e in EDITS:
        by_file.setdefault(e["file"], []).append(e)
    files, failures = {}, []
    for rel, edits in by_file.items():
        path = os.path.join(root, rel)
        if not os.path.isfile(path):
            for e in edits:
                failures.append((e, "file not found: %s" % path))
            continue
        with open(path, encoding="utf-8", newline="") as fh:
            text = fh.read()
        fresh, done, bad = [], [], []
        spans = []
        for e in edits:
            n_old = text.count(e["old"])
            n_new = text.count(e["new"])
            # an insertion repeats old inside new; a cut leaves new as a part of old:
            # count each only where it does not lie inside the other.
            n_old_left = count_outside(text, e["old"], e["new"]) if e["old"] in e["new"] else n_old
            n_new_left = count_outside(text, e["new"], e["old"]) if e["new"] in e["old"] else n_new
            if n_old == 1 and n_old_left == 1 and n_new_left == 0:
                fresh.append(e)
                start = text.find(e["old"])
                spans.append((start, start + len(e["old"]), e))
            elif n_new == 1 and n_new_left == 1 and n_old_left == 0:
                done.append(e)
            else:
                bad.append((e, "old found %d times (%d outside new), new found %d times (%d outside old); "
                               "wanted old once and no new, or new once and no old" % (n_old, n_old_left, n_new, n_new_left)))
        if bad:
            failures.extend(bad)
        elif fresh and done:
            for e in fresh:
                failures.append((e, "file is half edited: %d edits in place, %d not" % (len(done), len(fresh))))
        else:
            spans.sort()
            for a, b in zip(spans, spans[1:]):
                if a[1] > b[0]:
                    failures.append((b[2], "its old overlaps the old of %s" % a[2]["id"]))
        files[rel] = {"path": path, "text": text, "edits": edits, "spans": spans,
                      "state": "fresh" if fresh else "done"}
    return files, failures


def line_of(text, pos):
    return text.count("\n", 0, pos) + 1


def dump(files, here):
    with open(os.path.join(here, "edits.json"), "w", encoding="utf-8") as fh:
        json.dump(EDITS, fh, indent=1, ensure_ascii=False)
        fh.write("\n")

    def cell(s, n):
        s = s[:n] + (" ..." if len(s) > n else "")
        return s.replace("|", "\\|").replace("\n", " ")

    rows = ["# The edits of land_cards_integrator_b (lands 5 to 8)",
            "",
            "Written by `apply.py --dump` from its own list. %d edits in %d files. Line numbers are those of the base copy "
            "(origin/main as COMMON.md gives it). Old is cut at 160 letters, new at 240. PROPOSAL of Project Planner." % (
                len(EDITS), len(files)),
            "",
            "| id | ruling | file and base line | old (first 160 letters) | new (first 240 letters) |",
            "|---|---|---|---|---|"]
    for e in EDITS:
        f = files[e["file"]]
        pos = f["text"].find(e["old"])
        ln = line_of(f["text"], pos) if pos != -1 else "?"
        rows.append("| %s | %s | `%s` line %s | %s | %s |" % (
            e["id"], e["ruling"], os.path.basename(e["file"]), ln, cell(e["old"], 160), cell(e["new"], 240)))
    with open(os.path.join(here, "EDITS.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(rows) + "\n")
    print("wrote edits.json and EDITS.md beside the script (%d edits)" % len(EDITS))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", required=True, help="root of a copy of the repo")
    ap.add_argument("--check-only", action="store_true", help="change nothing, print what would be done")
    ap.add_argument("--dump", action="store_true", help="write edits.json and EDITS.md beside this script; changes nothing in the copy")
    args = ap.parse_args()

    ids = [e["id"] for e in EDITS]
    if len(ids) != len(set(ids)):
        print("FAILED: an edit id is used twice")
        return 1

    files, failures = plan(args.root)
    if failures:
        for e, why in failures:
            show(e, why)
        print("NOTHING CHANGED: %d edit(s) failed the check. No file was written." % len(failures))
        return 1

    if args.dump:
        if any(f["state"] != "fresh" for f in files.values()):
            print("FAILED: --dump needs a copy with no edit applied (for the base line numbers)")
            return 1
        dump(files, os.path.dirname(os.path.abspath(__file__)))
        return 0

    changed = 0
    for rel, f in files.items():
        before = f["text"].count("\n")
        if f["state"] == "done":
            print("%s: 0 edits applied, all %d already in place (every new found once, every old gone), lines before %d, after %d" % (
                rel, len(f["edits"]), before, before))
            continue
        text = f["text"]
        for start, end, e in sorted(f["spans"], reverse=True):
            text = text[:start] + e["new"] + text[end:]
        after = text.count("\n")
        if args.check_only:
            print("%s: would apply %d edits, lines before %d, after %d" % (rel, len(f["spans"]), before, after))
        else:
            with open(f["path"], "w", encoding="utf-8", newline="") as fh:
                fh.write(text)
            print("%s: %d edits applied, lines before %d, after %d" % (rel, len(f["spans"]), before, after))
            changed += 1
    if args.check_only:
        print("CHECK ONLY: nothing was changed. %d edits in %d files pass the check." % (len(EDITS), len(files)))
    elif changed == 0:
        print("NOTHING TO DO: all %d edits are already in place in %d files. Nothing was changed." % (len(EDITS), len(files)))
    else:
        print("DONE: %d edits in %d files." % (sum(len(f["spans"]) for f in files.values()), changed))
    return 0


if __name__ == "__main__":
    sys.exit(main())
