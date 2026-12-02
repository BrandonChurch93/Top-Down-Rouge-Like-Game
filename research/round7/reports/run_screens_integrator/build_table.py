#!/usr/bin/env python3
"""Build the pointer section of task C from the draft, so that no question is retyped.

Reads the draft's table (rows 1 to 44, columns # | Screen | Question | Class | Draft answer)
and writes section_c.md beside this script. apply.py reads that file.
Stdlib only.

    python3 build_table.py [--draft <path>]
"""
import argparse
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DRAFT = "/home/user/workspace/dk_compose/list/answers_run_draft.md"

# The screen headings as game-plan/SCREENS-run.md writes them (checked against the file by apply.py).
H = {
    1: "Screen 1: HUD on a computer (`UI2-1`)",
    2: "Screen 2: HUD on an iPad (`UI18-1`)",
    3: "Screen 3: HUD on an upright phone (`UI18-2`)",
    4: "Screen 4: Level-up cards (`UI3-1`)",
    5: "Screen 5: Chest opening as five moments (`UI13-1`)",
    9: "Screen 9: Evolution as four moments (`UI14-1`)",
    10: "Screen 10: Fusion as four moments (`UI14-2`)",
    12: "Screen 12: Pause (`UI11-1`)",
    13: "Screen 13: Victory (`UI11-2`)",
    14: "Screen 14: Defeat (`UI11-4`)",
    15: "Screen 15 (New): First-run teaching captions",
    17: "Screen 17 (New): Boss warning",
    18: "Screen 18 (New): Boss bar variants and Live lord overlays (`UI51`)",
    19: "Screen 19 (New): Lands 2 to 8 land-rule ground marks and first-meeting captions",
    20: "Screen 20 (New): Short and fallback-only Level-up hand + Banish carried-item confirm",
    21: "Screen 21 (New): Chest Evolve or Fuse choice screen",
    22: "Screen 22 (New): Leave prompt (`LR59`) and Restart confirm",
    23: "Screen 23 (New): Revive prompt and post-revive safety window",
    24: "Screen 24 (New): Controller lost interruption",
    26: "Screen 26 (New): View choice (three play-view sizes for Brandon)",
}

# The draft's screen word -> the screens of this file it stands for.
BY_WORD = {
    "hud": [1, 2, 3],
    "teach_captions": [15],
    "land_rules": [19],
    "boss_warning": [17],
    "boss_bar": [18],
    "level_up": [4],
    "banish_confirm": [20],
    "chest": [5],
    "evolve_fuse_choice": [21],
    "evolution": [9, 10],
    "pause": [12],
    "leave_prompt": [22],
    "end_run_confirm": [22],
    "restart_confirm": [22],
    "revive_prompt": [23],
    "controller_lost": [24],
    "victory": [13],
    "defeat": [14],
}

# Rows whose ruling plainly covers one screen more than the draft's word names.
EXTRA = {
    6: [26],   # LR339: the view size, which Screen 26 offered
    17: [20],  # LR350: the line struck stands on Screen 20
    36: [24],  # LR369: CONTROLLER LOST has no vignette
}

# Two places where the draft's question is not carried letter for letter, and why.
# Each is a plain replacement made here, in the open, so that nothing is retyped by hand.
SUBS = {
    # COMMON.md: the LR number, never the short name. LR-U5 is LR302 (LEAD-ANSWERS.md A8 point 2).
    1: ("LR-U5", "LR302"),
    # The draft's line number is that of commit 90f4974 and points at nothing true in the file today.
    6: (" (line 1330)", ""),
}

HEAD = "## Rulings of Nov 30, 2026 on these screens (LR334 to LR377)"
TWO = (
    "These 44 rows answer the questions the plan left open when every screen and state was listed. "
    "Each is a PROPOSAL of Project Planner made under Brandon's words of about 12:30 AM MT, Nov 30, 2026; "
    "he has not seen them, and the row in `LEAD-RULINGS.md` holds the ruling and its reasons."
)


def cells(line):
    return [c.strip() for c in re.split(r"(?<!\\)\|", line.strip().strip("|"))]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--draft", default=DRAFT)
    a = ap.parse_args()
    lines = open(a.draft, encoding="utf-8").read().split("\n")
    head = None
    for i, l in enumerate(lines):
        if cells(l)[:5] == ["#", "Screen", "Question", "Class", "Draft answer"]:
            head = i
            break
    if head is None:
        sys.exit("draft table head not found")
    rows = []
    for l in lines[head + 2:]:
        if not l.startswith("|"):
            break
        c = cells(l)
        if len(c) != 5:
            sys.exit("row with %d cells: %s" % (len(c), l[:80]))
        rows.append((int(c[0]), c[1], c[2]))
    if [r[0] for r in rows] != list(range(1, 45)):
        sys.exit("rows are not 1 to 44 in order")
    out = [HEAD, "", TWO, "", "| Screen | Row | What it settles |", "| --- | --- | --- |"]
    for n, word, q in rows:
        raw = [l for l in lines if l.startswith("| %d | %s | " % (n, word))]
        if len(raw) != 1 or ("| " + q + " |") not in raw[0]:
            sys.exit("question of row %d not found letter for letter" % n)
        if "|" in q:
            sys.exit("question of row %d holds a bar" % n)
        if n in SUBS:
            old, new = SUBS[n]
            if q.count(old) != 1:
                sys.exit("row %d: `%s` not found once in the draft's question" % (n, old))
            print("row %d (LR%d): `%s` becomes `%s` in: %s" % (n, 333 + n, old, new, q))
            q = q.replace(old, new)
        screens = BY_WORD[word] + EXTRA.get(n, [])
        out.append("| %s | LR%d | %s |" % ("; ".join(H[s] for s in screens), 333 + n, q))
    text = "\n".join(out) + "\n"
    with open(os.path.join(HERE, "section_c.md"), "w", encoding="utf-8") as f:
        f.write(text)
    print("section_c.md: %d rows, draft table lines %d to %d" % (len(rows), head + 1, head + 2 + len(rows)))


if __name__ == "__main__":
    main()
