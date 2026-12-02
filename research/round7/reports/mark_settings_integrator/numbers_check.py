#!/usr/bin/env python3
"""numbers_check.py of /root/mark_settings_integrator.

For every edit of apply.py: every number that stands in `new` must stand in the
edit's `old` or in the ruling text the edit cites (file and line span below).
It checks more than COMMON.md asks: numbers with a unit (L, s, px, pt, degrees,
%, Hz) are looked for with that unit; a number with no unit, a ratio (3.53:1)
are looked for as the bare number, and every line of the spans that holds it is printed; a count (35 of 48) is looked for as the whole phrase. Not numbers of the
plan and handled apart: LR citations (the LR number must be in COMMON.md's map
or already in the base file), names with a digit in them (LA5, FX6, R6, S4,
Board C5, hex colours: the name must stand in `old`, in the spans or in the
base file), dates and clock times (looked for in the spans; a leftover is
printed). Numbers written as words (two, three, eight) are not looked at.

Prints one line per number and a list of leftovers; each leftover needs a line
in READING.md. Exit 0 always when it ran (a leftover is not a failure of the
script; it is a thing the lead reads). Standard library only.

    python3 numbers_check.py [--base /tmp/mark_settings_integrator/base] > numbers_check.txt
"""
import argparse
import importlib.util
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
LEAD = Path("/home/user/workspace/dk_decisions/round7/lead")
G = "g23/"

# ruling file and line spans (first, last), per edit id
SPANS = {
    "E01": [(G + "RULING-PART8.md", 86, 86)],
    "E02": [(G + "RULING-PART8.md", 78, 83)],
    "E03": [(G + "RULING-PART8.md", 78, 81)],
    "E04": [(G + "RULING-MARKS-WHO.md", 5, 9), (G + "RULING-MARKS-WHO.md", 19, 31), (G + "RULING-MARKS-WHO.md", 42, 42),
            (G + "RULING-PART8.md", 9, 32), (G + "RULING-PART8.md", 193, 193), (G + "RULING-WIDTHS.md", 281, 285),
            ("integrate2/COMMON.md", 52, 71),
            ("integrate2/LEAD-ANSWERS.md", 276, 312), ("integrate2/NEW-SMALL-RULINGS.md", 37, 78)],
    "E05": [(G + "RULING.md", 28, 29), (G + "RULING.md", 50, 50),
            ("integrate2/LEAD-ANSWERS.md", 276, 312), ("integrate2/NEW-SMALL-RULINGS.md", 37, 78)],
    "E06": [(G + "RULING.md", 31, 31), (G + "MARKS-ORDER-ref-chat.md", 18, 18)],
    "E07": [(G + "RULING.md", 11, 16), (G + "RULING.md", 27, 37), (G + "RULING-BOARDS-2.md", 17, 17),
            (G + "MARKS-ORDER-ref-chat.md", 17, 18),
            ("integrate2/LEAD-ANSWERS.md", 276, 312), ("integrate2/NEW-SMALL-RULINGS.md", 37, 78)],
    "E08": [(G + "RULING.md", 29, 29)],
    "E09": [(G + "RULING-PART8.md", 82, 82),
            ("integrate2/LEAD-ANSWERS.md", 276, 312), ("integrate2/NEW-SMALL-RULINGS.md", 37, 78)],
    "E10": [(G + "RULING-PART8.md", 155, 160),
            ("integrate2/LEAD-ANSWERS.md", 276, 312), ("integrate2/NEW-SMALL-RULINGS.md", 37, 78)],
    "E11": [(G + "RULING.md", 28, 32)],
    "E12": [(G + "RULING.md", 34, 34)],
    "E13": [(G + "RULING.md", 32, 32), (G + "RULING-BOARDS-2.md", 1, 13),
            (G + "RULING-BOARDS-4.md", 30, 54), (G + "RULING-BOARDS-4.md", 61, 69),
            (G + "RULING-BOARDS-5.md", 5, 9), (G + "RULING-BOARDS-5.md", 34, 45),
            (G + "RULING-BOARDS-6.md", 5, 59), (G + "RULING-BOARDS-7.md", 1, 21),
            (G + "RULING-PART8.md", 151, 198),
            (G + "RULING-WIDTHS.md", 20, 33), (G + "RULING-WIDTHS.md", 300, 300), (G + "RULING-WIDTHS.md", 316, 325),
            ("integrate2/LEAD-ANSWERS.md", 276, 312), ("integrate2/NEW-SMALL-RULINGS.md", 37, 78)],
    "E14": [(G + "RULING.md", 34, 34)],
    "E15": [(G + "RULING-PART8.md", 75, 87)],
    "E16": [(G + "RULING.md", 37, 37), (G + "RULING-BOARDS-7.md", 19, 20), (G + "RULING-BOARDS-6.md", 57, 59),
            (G + "RULING-MARKS-WHO.md", 59, 67), (G + "RULING-BOARDS-4.md", 69, 69),
            (G + "RULING-BOARDS-5.md", 45, 45), (G + "RULING-WIDTHS.md", 309, 309), (G + "RULING-WIDTHS.md", 316, 325),
            ("integrate2/LEAD-ANSWERS.md", 276, 312), ("integrate2/NEW-SMALL-RULINGS.md", 37, 78)],
    "E17": [(G + "RULING.md", 37, 37)],
    "E18": [("integrate2/LEAD-ANSWERS.md", 276, 312), ("integrate2/NEW-SMALL-RULINGS.md", 37, 78)],
    "E19": [("integrate2/LEAD-ANSWERS.md", 316, 320), ("integrate2/NEW-SMALL-RULINGS.md", 37, 78)],
}

LR_MAP = {333, 458, 464, 465, 466, 467, 471, 473, 474, 475, 476, 477}

UNIT = r"(?:px per L|px/L|percentage points|degrees|px|pt|Hz|L\b|s\b|%)"
NUM = r"\d+(?:,\d{3})*(?:\.\d+)?"
RE_LR = re.compile(r"LR(\d+)((?:\s*\((?:\d+a?)\))?(?:(?:,| and| to)?\s*\((?:\d+a?)\))*(?:\s+points?\s+\d+(?:(?:,| and| to)\s+\d+)*)?)")
RE_HEX = re.compile(r"#[0-9A-Fa-f]{6}\b")
RE_NAME = re.compile(r"\b(?:LA|FX|EN|KN|MO|AT|PR|UI|[A-Z])\d+(?:-\d+)?\b")
RE_TICK = re.compile(r"`[^`]*`")
RE_DATE = re.compile(r"\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2}, \d{4}\b")
RE_TIME = re.compile(r"\b\d{1,2}:\d\d (?:AM|PM)(?: MT)?")
RE_COUNT = re.compile(r"\b\d+ of \d+\b")
RE_NUM = re.compile(r"(?<![\w.#:])(" + NUM + r")(?:\s?(" + UNIT + r"))?")


def span_text(spans):
    out = []
    for f, a, b in spans:
        lines = (LEAD / f).read_text(encoding="utf-8").split("\n")
        for i in range(a, b + 1):
            out.append((f, i, lines[i - 1]))
    return out


def norm_unit(u):
    if u in ("px per L", "px/L"):
        return "px"          # `96.4 px per L` is looked for as 96.4 px
    return u


def has_number(text, num, unit):
    """Is `num` (with `unit`, if any) in text as a whole number token?"""
    n = re.escape(num)
    if unit is None:
        return re.search(r"(?<![\d.])" + n + r"(?![\d]|\.\d)", text) is not None
    u = {"L": r"\s?L\b", "s": r"\s?s\b", "px": r"\s?px", "pt": r"\s?pt", "%": r"\s?%", "Hz": r"\s?Hz",
         "degrees": r"\s?degrees", "percentage points": r"\s?percentage points"}[unit]
    return re.search(r"(?<![\d.])" + n + u, text) is not None


def find(num, unit, old, spans):
    if has_number(old, num, unit):
        return "old"
    hits = [f"{f}:{i}" for f, i, line in spans if has_number(line, num, unit)]
    if hits:
        return ", ".join(hits[:6]) + (f" and {len(hits) - 6} more lines" if len(hits) > 6 else "")
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="/tmp/mark_settings_integrator/base")
    a = ap.parse_args()
    spec = importlib.util.spec_from_file_location("apply", HERE / "apply.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    base_file = {}
    leftovers, total, found = [], 0, 0

    for e in mod.EDITS:
        spans = span_text(SPANS[e["id"]])
        joined = "\n".join(l for _, _, l in spans)
        if e["file"] not in base_file:
            base_file[e["file"]] = (Path(a.base) / e["file"]).read_text(encoding="utf-8")
        base = base_file[e["file"]]
        new, old = e["new"], e["old"]
        print(f"== {e['id']}  {e['ruling']}")
        print("   spans: " + "; ".join(f"{f} {x} to {y}" for f, x, y in SPANS[e["id"]]))

        def report(kind, tok, where):
            nonlocal total, found
            total += 1
            if where:
                found += 1
                print(f"   ok    {kind:9} {tok:28} {where}")
            else:
                print(f"   LEFT  {kind:9} {tok:28} not in old, not in the spans")
                leftovers.append((e["id"], kind, tok))

        # the part of `new` that is new: take away `old` where new keeps it whole
        work = new
        # 1. LR citations
        seen = set()
        for m in RE_LR.finditer(work):
            n = int(m.group(1))
            tok = m.group(0).strip()
            if tok in seen:
                continue
            seen.add(tok)
            where = "COMMON.md map" if n in LR_MAP else ("base file" if f"LR{n}" in base else None)
            report("citation", tok, where)
        work = RE_LR.sub(" ", work)
        # 2. dates and times
        for rx, kind in ((RE_DATE, "date"), (RE_TIME, "time")):
            for tok in sorted(set(m.group(0) for m in rx.finditer(work))):
                where = "old" if tok in old else next((f"{f}:{i}" for f, i, l in spans if tok in l), None)
                report(kind, tok, where)
            work = rx.sub(" ", work)
        # 3. hex colours and names with a digit (also inside backticks)
        for rx, kind in ((RE_HEX, "colour"), (RE_NAME, "name")):
            for tok in sorted(set(m.group(0) for m in rx.finditer(work))):
                where = "old" if tok in old else next((f"{f}:{i}" for f, i, l in spans if tok in l), None)
                if not where and tok in base:
                    where = "base file (a name the file already uses)"
                report(kind, tok, where)
            work = rx.sub(" ", work)
        # 4. numbers; backticked names are kept out (`mark_overlap_wash_cap = 2` is checked: the value stands after `=`)
        def tick(m):
            s = m.group(0)
            return " " + s.split("=", 1)[1].strip("` ") + " " if "=" in s else " "
        work = RE_TICK.sub(tick, work)
        seen = set()
        # counts (`35 of 48`) are looked for as the whole phrase
        for tok in sorted(set(m.group(0) for m in RE_COUNT.finditer(work))):
            where = "old" if tok in old else ", ".join(f"{f}:{i}" for f, i, l in spans if tok in l) or None
            report("count", tok, where)
        work = RE_COUNT.sub(" ", work)
        for m in RE_NUM.finditer(work):
            num, unit = m.group(1), m.group(2)
            unit = norm_unit(unit) if unit else None
            tail = work[m.end():m.end() + 6]
            if unit is None and tail.startswith(":1"):
                kind = "ratio"
            elif unit is None:
                kind = "bare"
            else:
                kind = "with unit"
            tok = num + (" " + unit if unit else (":1" if kind == "ratio" else ""))
            if tok in seen:
                continue
            seen.add(tok)
            report(kind, tok, find(num, unit, old, spans))

    print()
    print(f"TOTAL: {total} tokens in {len(mod.EDITS)} edits; {found} found in `old` or in the cited ruling lines; {len(leftovers)} left over.")
    for i, k, t in leftovers:
        print(f"LEFTOVER {i} {k}: {t}   (see READING.md, part d)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
