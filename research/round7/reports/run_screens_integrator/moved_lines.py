#!/usr/bin/env python3
"""List `old line -> new line` for every line of the base that moved, read from changes.diff.

    python3 moved_lines.py [changes.diff] > moved_lines.txt

A base line that the diff shows unchanged, or changed in place (one `-` line answered by one `+`
line in the same hunk position), keeps its text or its place in the count; it has moved when its
number in the new file is another. Lines between hunks move by the shift the hunks before them
have built up. Runs of lines with the same shift are printed as one range. Stdlib only.
"""
import re
import sys


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else "changes.diff"
    lines = open(path, encoding="utf-8").read().split("\n")
    pairs = []          # (old line, new line) for every base line that is still there
    changed = set()     # base lines whose text changed in place
    added = []          # new lines with no base line
    last_old = 0
    total_old = None
    i = 0
    name = None
    while i < len(lines):
        l = lines[i]
        if l.startswith("+++ "):
            name = l[4:].split("\t")[0]
        m = re.match(r"@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@", l)
        if not m:
            i += 1
            continue
        o, n = int(m.group(1)), int(m.group(3))
        # lines between the last hunk and this one keep the running shift
        for k in range(last_old + 1, o):
            pairs.append((k, k + (n - o)))
        i += 1
        minus, plus = [], []

        def flush():
            # a run of - lines answered by + lines: pair them one to one, the rest are added lines
            for a, b in zip(minus, plus):
                pairs.append((a, b))
                changed.add(a)
            for b in plus[len(minus):]:
                added.append(b)
            if len(minus) > len(plus):
                sys.exit("a base line was removed: not expected in this work")
            del minus[:], plus[:]

        while i < len(lines) and not lines[i].startswith("@@") and not lines[i].startswith("diff "):
            c = lines[i][:1]
            if c == " ":
                flush()
                pairs.append((o, n))
                o += 1
                n += 1
            elif c == "-":
                if plus:
                    flush()
                minus.append(o)
                o += 1
            elif c == "+":
                plus.append(n)
                n += 1
            elif c == "\\":
                pass
            elif lines[i] == "" and i == len(lines) - 1:
                pass
            i += 1
        flush()
        last_old = o - 1
        shift = n - o
    total_old = int(sys.argv[2]) if len(sys.argv) > 2 else None
    if total_old:
        for k in range(last_old + 1, total_old + 1):
            pairs.append((k, k + shift))
    pairs.sort()
    print("file: %s" % name)
    print("base lines still there: %d; changed in place: %d; new lines with no base line: %d" % (len(pairs), len(changed), len(added)))
    print("new lines with no base line (numbers in the new file): %s" % ranges(added))
    print()
    print("old line -> new line, for every base line that moved:")
    run = None
    for a, b in pairs:
        d = b - a
        if d == 0:
            if run:
                out(run)
                run = None
            continue
        if run and run[2] == d and run[1] == a - 1:
            run[1] = a
        else:
            if run:
                out(run)
            run = [a, a, d]
    if run:
        out(run)
    return 0


def ranges(xs):
    xs = sorted(xs)
    out, s = [], None
    for x in xs:
        if s is None:
            s = p = x
        elif x == p + 1:
            p = x
        else:
            out.append("%d" % s if s == p else "%d to %d" % (s, p))
            s = p = x
    if s is not None:
        out.append("%d" % s if s == p else "%d to %d" % (s, p))
    return ", ".join(out)


def out(run):
    a, b, d = run
    if a == b:
        print("%d -> %d" % (a, a + d))
    else:
        print("%d to %d -> %d to %d (each line plus %d)" % (a, b, a + d, b + d, d))


if __name__ == "__main__":
    sys.exit(main())
