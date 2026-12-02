#!/usr/bin/env python3
"""Every number with a unit (L, s, px, pt, degrees, %) in an edit's `new` must stand
in that edit's `old` or in the cited ruling text (file and line span given per edit).
Also shows, for the edits that move a mark text, that no number of `old` was lost.

Usage: python3 numbers_check.py [--lead <rulings folder>]   (reads edits.json beside it)
Standard library only. Exit 1 if a number is found in neither place.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = "/home/user/workspace/dk_decisions/round7/lead"
if sys.argv[1:2] == ["--lead"]:
    LEAD = sys.argv[2]

UNIT = r"(?:L|s|px|pt|degrees|degree|deg|%)"
# "1.50 x 0.52 L" and "1.90 × 0.65 L": the first number shares the unit of the second
PAIR = re.compile(r"(?<![\w.])(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(" + UNIT + r")(?![\w])")
ONE = re.compile(r"(?<![\w.])(\d+(?:\.\d+)?)[ -]?(" + UNIT + r")(?![\w])")
# numbers that are names, not sizes: LR citations, keys, ids, dates, clock times
NAMES = re.compile(r"LR\d+(?: \(\d+[a-z]?\))?(?: points? \d+(?:(?:,| and| to) \d+)*)?|\b[WSRP]\d\b|\bLA\d\b|\bFX\d+-\d+\b|\bD\d+\b"
                   r"|Nov \d+, \d{4}|\d+:\d\d [AP]M|levels? \d+(?: (?:and|to) \d+)?|lands \d+ to \d+|Lines \d+, \d+ and \d+|line \d+"
                   r"|\bpoint \d+\b")


def norm_unit(u):
    return "degrees" if u in ("degree", "deg") else u


def units(text):
    out = []
    for a, b, u in PAIR.findall(text):
        out.append((a, norm_unit(u)))
    for a, u in ONE.findall(text):
        out.append((a, norm_unit(u)))
    return out


def bare(text):
    t = NAMES.sub(" ", text)
    t = PAIR.sub(" ", t)
    t = ONE.sub(" ", t)
    return re.findall(r"(?<![\w.])\d+(?:\.\d+)?(?![\w])", t)


def ruling_text(spans):
    parts = []
    for f, a, b in spans:
        with open(os.path.join(LEAD, f), encoding="utf-8") as fh:
            lines = fh.read().split("\n")
        parts.append("\n".join(lines[a - 1:b]))
    return "\n".join(parts)


def main():
    with open(os.path.join(HERE, "edits.json"), encoding="utf-8") as fh:
        edits = json.load(fh)
    bad = 0
    print("numbers_check: %d edits, rulings read from %s" % (len(edits), LEAD))
    print()
    print("Part 1. Every number with a unit in `new` stands in `old` or in the cited ruling lines.")
    for e in edits:
        rt = ruling_text(e["spans"])
        in_old = set(units(e["old"]))
        in_rul = set(units(rt))
        rul_bare = set(re.findall(r"(?<![\w.])\d+(?:\.\d+)?(?![\w])", rt))
        rows, left = [], []
        for n in sorted(set(units(e["new"]))):
            if n in in_old:
                rows.append("%s %s: old" % n)
            elif n in in_rul:
                rows.append("%s %s: ruling" % n)
            elif n[0] in rul_bare:
                rows.append("%s %s: ruling gives the number without the unit" % n)
                left.append(n)
            else:
                rows.append("%s %s: NOT FOUND" % n)
                left.append(n)
                bad += 1
        spans = "; ".join("%s %d-%d" % tuple(s) for s in e["spans"])
        print("%-4s %-34s base line %-4s [%s]" % (e["id"], e["file"].split("/")[-1], e.get("base_line", "?"), spans))
        print("     " + ("; ".join(rows) if rows else "no number with a unit in new"))
        ob = [b for b in bare(e["new"]) if b not in set(bare(e["old"]))]
        if ob:
            print("     numbers without a unit, new to the line: %s (%s)" % (
                ", ".join(ob), "; ".join("%s %s" % (b, "in ruling" if b in rul_bare else "NOT in ruling") for b in sorted(set(ob)))))
        if left:
            print("     LEFTOVER, see READING.md: " + ", ".join("%s %s" % n for n in left))
    print()
    print("Part 2. LR467 (3): numbers of `old` that are no longer in `new` (a tell length, a size or a cooldown must never be here).")
    lost_any = False
    for e in edits:
        lost = sorted(set(units(e["old"])) - set(units(e["new"])))
        if lost:
            lost_any = True
            print("%-4s base line %-4s drops: %s" % (e["id"], e.get("base_line", "?"), ", ".join("%s %s" % n for n in lost)))
    if not lost_any:
        print("none")
    print()
    print("RESULT: %s" % ("FAIL, %d number(s) found in neither place" % bad if bad else "PASS, every number with a unit in new stands in old or in the cited ruling lines"))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.dont_write_bytecode = True
    sys.exit(main())
