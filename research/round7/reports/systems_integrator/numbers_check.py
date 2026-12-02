#!/usr/bin/env python3
"""For each edit of edits.json: every number in `new` must stand in `old` or in the cited ruling text.

A number is a run of digits (with inner . or , as in 1,300 or 0.4), taken with its unit when one
follows: L, s, px, pt, degrees, %. A number with a unit must stand with the same unit in `old`
or in the ruling lines; a bare number must stand there as a number (with or without a unit).
Digits inside a name count too (LR349, C6, UI12-2), so a citation is checked like any other number.

Run:  python3 numbers_check.py            (prints, and exits 1 if a number is left over)
The ruling lines per edit are in SPANS: (file, first line, last line). A file is read from the
rulings folder; `main:<path>` is read from origin/main of the lead's worktree with `git show`.
Python 3 standard library only.
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
RULINGS = "/home/user/workspace/dk_decisions/round7/lead"
WORKTREE = "/home/user/workspace/tdr_r6"

R6 = "RULINGS-6.md"
ANS = "integrate2/LEAD-ANSWERS.md"   # the lead's answers of 6:11 PM MT, block A5
SPANS = {
    "SY01": [(R6, 86, 86)],                      # R41 = LR374
    "SY02": [(R6, 52, 52)],                      # R16 = LR349, point (4)
    "SY03": [(R6, 86, 86)],
    "SY04": [(R6, 192, 193)],                    # M64 = LR441, M65 = LR442
    "SY05": [("RULINGS-7.md", 11, 11),           # TX5
             ("integrate2/COMMON.md", 52, 52),   # the map: LR460, TX1 to TX6 are points (1) to (6)
             (R6, 156, 156)],                    # M37 = LR414
    "SY06": [(R6, 52, 52)],
    "SY07": [("main:game-plan/LEAD-RULINGS.md", 330, 330),   # LR243
             (R6, 156, 156), (R6, 159, 159), (R6, 168, 168), (R6, 192, 192)],
    "SY08": [(R6, 86, 86)],
    "SY09": [(R6, 207, 207), (R6, 210, 210), (ANS, 69, 69)],   # M76 = LR453, M79 = LR456, A5 point 4
    "SY10": [(R6, 108, 108), (R6, 147, 147)],    # rule BN; M31 = LR408
    "SY11": [(R6, 52, 52)],
    "SY12": [(ANS, 66, 66), (R6, 108, 108), (R6, 147, 147)],   # A5 point 1; rule BN; M31 = LR408
    "SY13": [(ANS, 69, 69), (R6, 86, 86)],       # A5 point 4; R41 = LR374
    "SY14": [(ANS, 70, 70)],                     # A5 point 5
    "SY15": [(ANS, 70, 70)],
    "SY16": [(ANS, 156, 156), ("main:game-plan/LEAD-RULINGS.md", 303, 303), ("main:game-plan/LEAD-RULINGS.md", 320, 320)],   # A13; LR225; LR233
    "SY17": [(ANS, 157, 157), ("main:game-plan/LEAD-RULINGS.md", 303, 303), ("main:game-plan/LEAD-RULINGS.md", 320, 320)],
}

NUM = re.compile(r"(?<![\d.,])(\d+(?:[.,]\d+)*)(?:\s?(L|s|px|pt|degrees|%)(?![A-Za-z]))?")


def numbers(text):
    out = set()
    for m in NUM.finditer(text):
        out.add((m.group(1), m.group(2) or ""))
    return out


def read_span(name, a, b):
    if name.startswith("main:"):
        text = subprocess.run(["git", "-C", WORKTREE, "show", "origin/" + name],
                              capture_output=True, text=True, check=True).stdout
    else:
        with open(os.path.join(RULINGS, name), encoding="utf-8") as f:
            text = f.read()
    lines = text.split("\n")
    return "\n".join(lines[a - 1:b])


def main():
    with open(os.path.join(HERE, "edits.json"), encoding="utf-8") as f:
        edits = json.load(f)
    left = 0
    for e in edits:
        if e["id"] not in SPANS:
            print("%s: NO RULING LINES GIVEN" % e["id"])
            left += 1
            continue
        ruling = "\n".join(read_span(*s) for s in SPANS[e["id"]])
        have = numbers(e["old"]) | numbers(ruling)
        bare = {n for n, u in have}
        missing = []
        for n, u in sorted(numbers(e["new"])):
            ok = (n, u) in have if u else n in bare
            if not ok:
                missing.append(n + (" " + u if u else ""))
        spans = ", ".join("%s:%d-%d" % s for s in SPANS[e["id"]])
        if missing:
            left += len(missing)
            for m in missing:
                print("%s: LEFT OVER %s (not in old, not in %s)" % (e["id"], m, spans))
        else:
            found = ", ".join(sorted(n + (" " + u if u else "") for n, u in numbers(e["new"]))) or "none"
            print("%s: ok, numbers in new: %s (old or %s)" % (e["id"], found, spans))
    print("%d edits read, %d numbers left over." % (len(edits), left))
    return 1 if left else 0


if __name__ == "__main__":
    sys.exit(main())
