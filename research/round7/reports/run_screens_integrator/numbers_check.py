#!/usr/bin/env python3
"""Check that no edit of apply.py brings in a number of its own.

    python3 numbers_check.py [--base <unchanged copy of the repo>] > numbers_check.txt

For each edit, every number in `new` (with its unit where it has one: L, L^2, s, px, pt, degrees, %)
must stand in the edit's `old` or in the text of the ruling the edit cites. The ruling file and line
span of each edit are in SOURCES below. Every number that does not is printed with the edit's id;
READING.md has a line for each. The edits that the lead's answer A17 gave or changed
(lead/integrate2/LEAD-ANSWERS.md) are checked against the one point of that answer they come from,
and against N5 or N6 of NEW-SMALL-RULINGS.md where the point names one.

What counts as a number:
- a figure with an optional unit: `0.47 L`, `4.0 s`, `18 pt`, `1,310`, `60`, `2026`;
- a clock time: `12:24`, `07:42`;
- a line pointer: `:895`, `:156` (the figure after a colon).
What does not, and is only counted:
- a figure inside a name: `LR374`, `UI86`, `D3`, `1920x1080`, `MU6-6`;
- the citation itself, which COMMON.md's map fixes: `LR349 (4)`, `LR467 (1) point 4`,
  `LR333 (3) and (8)`, `LR334 to LR377`.
A figure with a unit must be found with the same unit; a bare figure is found if the figure stands
in the source at all. Backticks are dropped on both sides before comparing. Stdlib only.
"""
import argparse
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import apply as A  # noqa: E402

LEAD = "/home/user/workspace/dk_decisions/round7/lead"
DRAFT = "/home/user/workspace/dk_compose/list/answers_run_draft.md"
R6 = LEAD + "/RULINGS-6.md"
G23 = LEAD + "/g23/RULING.md"
MW = LEAD + "/g23/RULING-MARKS-WHO.md"
P8 = LEAD + "/g23/RULING-PART8.md"
TASK = LEAD + "/integrate2/TASK-run_screens_integrator.md"

ANSWERS = LEAD + "/integrate2/LEAD-ANSWERS.md"
SMALL = LEAD + "/integrate2/NEW-SMALL-RULINGS.md"

PN = (R6, 29, 29)
DR = (R6, 30, 30)


def R(n):
    """The line of ruling R<n> in RULINGS-6.md, found by its opening words and checked."""
    want = "- R%d (LR%d)." % (n, 333 + n)
    for i, l in enumerate(open(R6, encoding="utf-8").read().split("\n"), 1):
        if l.startswith(want):
            return (R6, i, i)
    sys.exit("ruling line not found: " + want)


def D(n):
    """Row n of the draft, which a ruling that says `As drafted` stands on."""
    want = "| %d |" % n
    for i, l in enumerate(open(DRAFT, encoding="utf-8").read().split("\n"), 1):
        if l.startswith(want):
            return (DRAFT, i, i)
    sys.exit("draft row not found: %d" % n)


def block(path, head):
    """The block of a lead file that opens with the heading `head`, up to the next `## ` heading."""
    ls = open(path, encoding="utf-8").read().split("\n")
    for i, l in enumerate(ls, 1):
        if l.startswith(head):
            j = i
            while j < len(ls) and not ls[j].startswith("## "):
                j += 1
            return (path, i, j)
    sys.exit("block not found: " + head)


A17 = block(ANSWERS, "## A17. To run_screens_integrator")   # the lead's answer to this integrator


def P(k):
    """Point k of the lead's answer A17: the one line of that block that opens with `k. `."""
    f, a, b = A17
    ls = open(f, encoding="utf-8").read().split("\n")
    for i in range(a, b + 1):
        if ls[i - 1].startswith("%d. " % k):
            return (f, i, i)
    sys.exit("A17 has no point %d" % k)


N5 = block(SMALL, "## N5.")
N6 = block(SMALL, "## N6.")

# edit id -> the ruling text it must draw its numbers from: (file, first line, last line)
SOURCES = {
    "A01": [R(7)],
    "A02": [R(41)],
    "A62": [R(41), P(8)],
    "A64": [R(6), P(10)],
    "A03": [R(41)],
    "A04": [R(27)],
    "A05": [R(16)],
    "D01": [(G23, 29, 29), (G23, 36, 36)],
    "B01": [PN, DR, R(13), R(34), R(17), R(22), P(1)],
    "A06": [R(1), D(1)],
    "A07": [R(1), D(1)],
    "A08": [R(16)],
    "A09": [R(22), DR],
    "A10": [R(25)],
    "A11": [R(23)],
    "A12": [R(29), D(29)],
    "A13": [R(30), D(30)],
    "A14": [R(29), D(29)],
    "A15": [R(41)],
    "A16": [R(41)],
    "A63": [R(41), P(9)],
    "A17": [R(41)],
    "A18": [R(40), D(40)],
    "A19": [R(41)],
    "A20": [R(38), R(39)],
    "A21": [R(41)],
    "A22": [R(38), R(41)],
    "A23": [R(41)],
    "A61": [R(38), P(7)],
    "A66": [R(7), P(2)],
    "A24": [R(8), P(2), N6],
    "A25": [R(7)],
    "A55": [P(3), N6],
    "A26": [R(12)],
    "A27": [R(12)],
    "A28": [R(13), PN],
    "A29": [R(14), D(14)],
    "A30": [(P8, 36, 48), (MW, 19, 29)],
    "A31": [(P8, 36, 48)],
    "D02": [(MW, 3, 7), (MW, 19, 31)],
    "A32": [R(17), DR],
    "A33": [R(21)],
    "A58": [R(21), P(5), N5],
    "A34": [R(27)],
    "A35": [R(27)],
    "A36": [R(26)],
    "A37": [R(27)],
    "A56": [R(27), P(4)],
    "A38": [R(27)],
    "A57": [R(27), P(4)],
    "A39": [R(34), PN],
    "A40": [R(33)],
    "A41": [R(33)],
    "A42": [R(36)],
    "A43": [R(36)],
    "A44": [R(37), R(36)],
    "A59": [R(37), P(6)],
    "A60": [R(37), P(6)],
    "D03": [(G23, 29, 29), (G23, 34, 34)],
    "A45": [R(6)],
    "D04": [(G23, 29, 29)],
    "A46": [R(41)],
    "A47": [R(22)],
    "A48": [R(41)],
    "A49": [R(38)],
    "A50": [R(41)],
    "A51": [R(12)],
    "D05": [(G23, 29, 29)],
    "A65": [R(6), P(10)],
    "A52": [R(6)],
    "A53": [R(6)],
    "A54": [R(41)],
    # the table: the draft's rows, the task's own words for the heading and the two sentences,
    # and this file's screen headings (the task: `Screen` is the heading as the file writes it)
    "C01": [(DRAFT, 9, 54), (TASK, 26, 38), "HEADINGS"],
}

CITE = re.compile(
    r"LR\d+(?: to LR\d+)?(?: \(\d+[a-z]?\))?(?:,? points? \d+(?: and \d+)?)?(?: and \(\d+[a-z]?\))?")
TOKEN = re.compile(
    r"(?P<time>(?<![\w.:])\d{1,2}:\d{2}(?![\w:]))"
    r"|(?P<ptr>:\d+(?![\w.]))"
    r"|(?<![\w.:#/^-])(?P<num>\d[\d,]*(?:\.\d+)?)(?:\s?(?P<unit>L\^2|L|s|px|pt|degrees|%)(?![\w^]))?(?![\w])")


def tokens(text):
    text = text.replace("`", "")
    n_cite = len(CITE.findall(text))
    text = CITE.sub(" ", text)
    out = []
    for m in TOKEN.finditer(text):
        if m.group("time"):
            out.append((m.group("time"), "time"))
        elif m.group("ptr"):
            out.append((m.group("ptr"), "pointer"))
        else:
            out.append((m.group("num").rstrip(","), m.group("unit") or ""))
    return out, n_cite


def read_span(spec, base):
    if spec == "HEADINGS":
        p = os.path.join(base, A.F)
        return "\n".join(l for l in open(p, encoding="utf-8").read().split("\n") if l.startswith("## Screen "))
    f, a, b = spec
    return "\n".join(open(f, encoding="utf-8").read().split("\n")[a - 1:b])


def name(spec):
    if spec == "HEADINGS":
        return "the `## Screen` headings of %s" % A.F
    f, a, b = spec
    f = f.replace(LEAD + "/", "lead/").replace("/home/user/workspace/", "")
    return "%s:%d" % (f, a) if a == b else "%s:%d-%d" % (f, a, b)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="/tmp/run_screens_integrator/base")
    a = ap.parse_args()
    missing = [e["id"] for e in A.EDITS if e["id"] not in SOURCES]
    if missing:
        sys.exit("no ruling span given for: " + ", ".join(missing))
    left = 0
    total = 0
    cites = 0
    print("numbers_check.py: every number of every `new` against its `old` and its ruling text")
    print("edits: %d" % len(A.EDITS))
    print()
    for e in A.EDITS:
        src = e["old"] + "\n" + "\n".join(read_span(s, a.base) for s in SOURCES[e["id"]])
        have, _ = tokens(src)
        have_exact = set(have)
        have_num = {n for n, u in have}
        new, nc = tokens(e["new"])
        cites += nc
        miss = []
        for n, u in new:
            total += 1
            ok = (n, u) in have_exact if u else n in have_num
            if not ok and (n, u) not in miss:
                miss.append((n, u))
        where = "; ".join(name(s) for s in SOURCES[e["id"]])
        if miss:
            left += len(miss)
            shown = ", ".join(("%s %s" % (n, u)) if u not in ("", "time", "pointer") else n for n, u in miss)
            print("%s (%s): %d numbers, LEFT OVER: %s   [ruling text: %s]" % (e["id"], e["ruling"], len(new), shown, where))
        else:
            print("%s (%s): %d numbers, all found   [ruling text: %s]" % (e["id"], e["ruling"], len(new), where))
    print()
    print("numbers looked at: %d; citations set aside (LR numbers and their points): %d; left over: %d" % (total, cites, left))
    return 0


if __name__ == "__main__":
    sys.exit(main())
