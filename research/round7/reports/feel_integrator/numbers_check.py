#!/usr/bin/env python3
"""numbers_check.py of /root/feel_integrator.

For every edit in edits.json: every number in `new`, with its unit where it has one (L, L/s, s,
px, pt, degrees, %), must stand in `old` or in the cited ruling text. The cited ruling text is
the line span each edit carries in `src` (ruling file under the lead's folder, first and last
line). Leftovers are printed with the edit id; each needs a line in READING.md.

Run:  python3 numbers_check.py [--lead /home/user/workspace/dk_decisions/round7/lead] > numbers_check.txt

What is and is not a number here:
- Citations are taken out first: `LR471 (10) point 7`, `LR333 point 4`, `LR458`, and the date in
  the pointer form `of Nov 30, 2026`.
- Digits glued to a name are not numbers: S1, UI2-1, PR7-3, LA7, #101112, a format such as .3f.
- `2x0.51` is read as 2 and 0.51.
- A number with a unit must be found with the same unit. A number without a unit (a table cell,
  a count, a share) must be found as a number, with any unit or none.
- 2.10 and 2.1 are the same number. Numbers written as words (two, four, five) are not checked.
Standard library only. Exit 0 when it ran; the count of leftovers is on the last line.
"""
import argparse
import json
import os
import re
import sys

CITE = re.compile(r"LR\d+(?: \(\d+[a-z]?\))?(?:,? points? \d+(?: (?:and|to) \d+)?)?|of Nov 30, 2026")
NUM = re.compile(
    r"(?<![A-Za-z0-9_#.])(?<![A-Za-z0-9]-)"          # not glued to a name before it
    r"(\d+(?:,\d{3})*(?:\.\d+)?)"                    # the number
    r"(?![A-Za-z_]*\d)(?![a-rt-zA-KM-Z_])"           # not glued to a name after it (s and L may be units)
    r"(?:[ -]?(L/s|px\b|pt\b|degrees\b|degree\b|deg\b|%|L\b|s\b))?")
UNIT = {"degrees": "deg", "degree": "deg"}


def tokens(text):
    t = CITE.sub(" ", text).replace("`", "")
    t = re.sub(r"(\d)x(\d)", r"\1 x \2", t)
    out = []
    for m in NUM.finditer(t):
        num, unit = m.group(1), m.group(2)
        try:
            val = float(num.replace(",", ""))
        except ValueError:
            continue
        unit = UNIT.get(unit, unit) if unit else None
        out.append((val, unit, m.group(0).strip()))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lead", default="/home/user/workspace/dk_decisions/round7/lead")
    a = ap.parse_args()
    here = os.path.dirname(os.path.abspath(__file__))
    edits = json.load(open(os.path.join(here, "edits.json"), encoding="utf-8"))
    cache, leftovers, total = {}, [], 0
    for e in edits:
        ruling_text, spans = "", []
        for s in e["src"]:
            if s["file"] not in cache:
                cache[s["file"]] = open(os.path.join(a.lead, s["file"]), encoding="utf-8").read().split("\n")
            lines = cache[s["file"]]
            ruling_text += "\n".join(lines[s["first"] - 1:s["last"]]) + "\n"
            spans.append(f"{s['file']} {s['first']}-{s['last']}" if s["first"] != s["last"]
                         else f"{s['file']} {s['first']}")
        old_t, rul_t = tokens(e["old"]), tokens(ruling_text)
        old_exact = {(v, u) for v, u, _ in old_t}
        old_vals = {v for v, u, _ in old_t}
        rul_exact = {(v, u) for v, u, _ in rul_t}
        rul_vals = {v for v, u, _ in rul_t}
        seen, in_old, in_rul, left = set(), [], [], []
        for v, u, raw in tokens(e["new"]):
            if (v, u) in seen:
                continue
            seen.add((v, u))
            total += 1
            if (v, u) in old_exact or (u is None and v in old_vals):
                in_old.append(raw)
            elif (v, u) in rul_exact or (u is None and v in rul_vals):
                in_rul.append(raw)
            else:
                left.append(raw)
        print(f"{e['id']} [{e['ruling']}] {e['file']}")
        print(f"   ruling text read: {'; '.join(spans)}")
        print(f"   in old ({len(in_old)}): {', '.join(in_old) if in_old else 'none'}")
        print(f"   in the ruling ({len(in_rul)}): {', '.join(in_rul) if in_rul else 'none'}")
        print(f"   LEFTOVER ({len(left)}): {', '.join(left) if left else 'none'}")
        for raw in left:
            leftovers.append((e["id"], raw))
    print()
    print(f"{len(edits)} edits, {total} different numbers in their new text.")
    if leftovers:
        print(f"LEFTOVERS: {len(leftovers)} (each has a line in READING.md)")
        for i, raw in leftovers:
            print(f"   {i}: {raw}")
    else:
        print("LEFTOVERS: 0")
    return 0


if __name__ == "__main__":
    sys.exit(main())
