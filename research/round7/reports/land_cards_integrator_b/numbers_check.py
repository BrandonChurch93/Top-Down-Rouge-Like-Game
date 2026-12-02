#!/usr/bin/env python3
"""numbers_check.py: is every number of every edit's `new` in its `old` or in its ruling?

Reads edits.json beside this script (written by `apply.py --dump`).
For each edit:
  - takes every number in `new`, with its unit where it has one
    (L, s, px, pt, degrees or deg, %),
  - looks for the same number with the same unit in the edit's `old`, then in
    the lines of the ruling the edit cites (file and line span in SPANS below),
  - prints every number that is in neither, with the edit's id.

What is a number here:
  - digits, with or without a decimal part, not glued to a letter before them
    (so M4, W4, Bo3, G4, LA7 and LR471 are names, not numbers);
  - the words two to twelve (a spelled count such as "two neighbouring slots");
    a spelled count is also found when the other side writes it in digits.
    "one" is left out: it is mostly a pronoun ("the one gap").
What is not checked:
  - citations. `LR471 (9) point 3`, `LR467 (1)`, `LR105` are stripped from
    `new` before the numbers are taken, because they are addresses of rulings
    and not sizes. They are stripped from `old` and from the ruling too, so a
    citation can never vouch for a size.
  - addresses in the ruling. A list marker at the start of a line ("3. LA7
    Between the Stilts"), a plan line address ("LA7 165, 269", "B 128") and a
    checker row ("rows 2, 13") are stripped from the ruling's lines, so that
    the 1 of a list marker cannot vouch for a 1 that I wrote.
A number with a unit is only matched by the same number with the same unit
("2.1 L" is not vouched for by a bare "2.1"), and 1.5 is not 1.50. A bare
number is matched by the same bare number only.

Run:  python3 numbers_check.py            (prints, exit 0)
      python3 numbers_check.py --strict   (exit 1 if anything is left over)
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
G23 = "/home/user/workspace/dk_decisions/round7/lead/g23"
WIDTHS = os.path.join(G23, "RULING-WIDTHS.md")
MARKS = os.path.join(G23, "RULING-MARKS-WHO.md")

# ruling (number and first bracket) -> (file, first line, last line), lines counted from 1
SPANS = {
    "LR471 (4)": (WIDTHS, 51, 88),    # WD4, M4 Bolt Wall
    "LR471 (5)": (WIDTHS, 90, 121),   # WD5, W4 Muster Line
    "LR471 (6)": (WIDTHS, 123, 137),  # WD6, rings round a body
    "LR471 (8)": (WIDTHS, 158, 170),  # WD8, land signatures LA3 to LA5
    "LR471 (9)": (WIDTHS, 172, 184),  # WD9, land signatures LA6 to LA8
    "LR467 (6)": (MARKS, 19, 57),     # MW1 to MW8 (MW6 with the rule it points to and MW8's words)
}

CITATION = re.compile(r"LR\d+(?: \(\d+[a-z]?\))?(?: point \d+)?")
NUMBER = re.compile(r"(?<![\w.])(\d+(?:\.\d+)?)(?:\s?(L|s|px|pt|degrees|deg|%)(?![\w]))?(?![\w])")
LIST_MARK = re.compile(r"(?m)^\s*\d+\.\s")
ADDRESS = re.compile(r"\b(?:LA\d+|B|rows?|lines?|points?) \d+(?:(?:, | and | to )\d+)*")
WORDS = {"two": "2", "three": "3", "four": "4", "five": "5", "six": "6", "seven": "7",
         "eight": "8", "nine": "9", "ten": "10", "eleven": "11", "twelve": "12"}
WORD = re.compile(r"\b(" + "|".join(WORDS) + r")\b", re.I)


def tokens(text, ruling=False):
    """Set of (number, unit) in text; unit is '' for a bare number; spelled counts as ('two', 'word')."""
    text = CITATION.sub(" ", text)
    if ruling:
        text = LIST_MARK.sub(" ", text)
        text = ADDRESS.sub(" ", text)
    out = set()
    for m in NUMBER.finditer(text):
        unit = m.group(2) or ""
        if unit == "deg":
            unit = "degrees"
        out.add((m.group(1), unit))
    for m in WORD.finditer(text):
        out.add((m.group(1).lower(), "word"))
    return out


def found(tok, pool):
    if tok in pool:
        return True
    if tok[1] == "word":  # a spelled count is also vouched for by the bare digit
        return (WORDS[tok[0]], "") in pool
    return False


def span_key(ruling):
    m = re.match(r"(LR\d+ \(\d+[a-z]?\))", ruling)
    return m.group(1) if m else ruling


def show(tok):
    if tok[1] == "word":
        return tok[0]
    return tok[0] + ((" " + tok[1]) if tok[1] not in ("", "%") else tok[1])


def main():
    strict = "--strict" in sys.argv
    edits = json.load(open(os.path.join(HERE, "edits.json"), encoding="utf-8"))
    cache = {}
    left = []
    print("numbers_check.py: %d edits" % len(edits))
    print()
    for e in edits:
        key = span_key(e["ruling"])
        if key not in SPANS:
            print("%s  NO SPAN for ruling %r" % (e["id"], e["ruling"]))
            left.append((e["id"], "(no ruling span)"))
            continue
        path, a, b = SPANS[key]
        if path not in cache:
            cache[path] = open(path, encoding="utf-8").read().split("\n")
        ruling_text = "\n".join(cache[path][a - 1:b])
        new_t = tokens(e["new"])
        old_t = tokens(e["old"])
        rul_t = tokens(ruling_text, ruling=True)
        in_old = sorted(t for t in new_t if found(t, old_t))
        in_rul = sorted(t for t in new_t if not found(t, old_t) and found(t, rul_t))
        nowhere = sorted(t for t in new_t if not found(t, old_t) and not found(t, rul_t))
        print("%s  %-18s %s lines %d to %d" % (e["id"], e["ruling"], os.path.basename(path), a, b))
        print("      in old:    %s" % (", ".join(show(t) for t in in_old) or "none"))
        print("      in ruling: %s" % (", ".join(show(t) for t in in_rul) or "none"))
        if nowhere:
            print("      NOT FOUND: %s" % ", ".join(show(t) for t in nowhere))
            for t in nowhere:
                left.append((e["id"], show(t)))
        print()
    print("LEFT OVER: %d" % len(left))
    for i, t in left:
        print("  %s  %s" % (i, t))
    if not left:
        print("  none")
    return 1 if (strict and left) else 0


if __name__ == "__main__":
    sys.exit(main())
