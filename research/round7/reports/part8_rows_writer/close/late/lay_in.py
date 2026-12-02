#!/usr/bin/env python3
"""Lay the rulings after the close (11:13 AM MT, Dec 1, 2026) into rows LR511 and LR512.

    python3 late/lay_in.py          (run in close/, or from anywhere)

late/base/   src/ as it stood at the close: the rows with the rulings to P2C-139. Never edited.
late/steps/  one file a step, taken in the order of their names. A later ruling is one more file.
src/         written new on every run: base, then every step. build_rows.py is run on it.
late/refused.json  written new on every run: the old sentences that no longer hold; rows_check.py
             refuses a row that still carries one.

A step file is plain text. A line that starts with `== ` opens a block:

    == replace LR511.ruling      the words that follow stand exactly once in that source ...
    == with                      ... and these take their place
    == refuse                    (optional) one old sentence a line: the check refuses it in that row
    == before LR511.ruling       the words that follow stand exactly once in that source ...
    == put                       ... and this text, with a blank line after it, goes in before them
    == write LR511.sum_ruling    the whole source is these words
    == append LR511.ruling       these words go to the end of that source, after a blank line
    == end

Sources: LR<n>.point, .ruling, .why, .sum_ruling, .sum_why. The first and the last line break
of a block are not part of its words. A step that does not find its words exactly once stops
the run and nothing is written.
"""
import json
import re
import sys
from pathlib import Path

LATE = Path(__file__).resolve().parent
sys.path.insert(0, str(LATE))
CLOSE = LATE.parent
BASE, STEPS, SRC = LATE / 'base', LATE / 'steps', CLOSE / 'src'
KINDS = ('replace', 'with', 'refuse', 'before', 'put', 'write', 'append', 'end')


def blocks(path):
    out, cur = [], None
    for line in path.read_text(encoding='utf-8').split('\n'):
        m = re.match(r'== (\w+)(?: (\S+))?\s*$', line)
        if m and m.group(1) in KINDS:
            if cur:
                out.append(cur)
            cur = [m.group(1), m.group(2), []]
        elif cur is not None:
            cur[2].append(line)
    if cur:
        out.append(cur)
    return [(k, a, '\n'.join(body).strip('\n')) for k, a, body in out]


def main():
    import whole
    whole.main()
    src = {p.name[:-4]: p.read_text(encoding='utf-8') for p in sorted(BASE.glob('LR*.txt'))}
    refused, log = [], []
    for step in sorted(STEPS.glob('*.step')):
        bl = blocks(step)
        i, n = 0, 0
        while i < len(bl):
            kind, arg, body = bl[i]
            if kind == 'end':
                i += 1
                continue
            if kind in ('replace', 'before'):
                nxt = 'with' if kind == 'replace' else 'put'
                if arg not in src or i + 1 >= len(bl) or bl[i + 1][0] != nxt:
                    raise SystemExit(f'{step.name}: "== {kind} {arg}" names no source or has no "== {nxt}"')
                if src[arg].count(body) != 1 or not body:
                    raise SystemExit(f'{step.name}: these words stand {src[arg].count(body)} times in {arg}, '
                                     f'not once: {body[:90]!r}')
                new = bl[i + 1][2]
                src[arg] = src[arg].replace(body, new if kind == 'replace' else new + '\n\n' + body)
                i += 2
                if i < len(bl) and bl[i][0] == 'refuse':
                    for old in bl[i][2].split('\n'):
                        if old.strip():
                            refused.append({'row': arg.split('.')[0], 'old': old.strip(), 'step': step.name})
                    i += 1
                n += 1
            elif kind == 'append':
                if arg not in src:
                    raise SystemExit(f'{step.name}: "== append {arg}" names no source')
                src[arg] = src[arg].rstrip('\n') + '\n\n' + body + '\n'
                i += 1
                n += 1
            elif kind == 'write':
                if arg not in src:
                    raise SystemExit(f'{step.name}: "== write {arg}" names no source')
                src[arg] = body + '\n'
                i += 1
                n += 1
            else:
                raise SystemExit(f'{step.name}: "== {kind}" stands where no block opens')
        log.append(f'{step.name}: {n} changes')
    for name, text in src.items():
        (SRC / f'{name}.txt').write_text(text, encoding='utf-8')
    (LATE / 'refused.json').write_text(json.dumps(refused, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    for l in log:
        print(l)
    print(f'{len(refused)} old sentences in late/refused.json')
    sys.path.insert(0, str(CLOSE))
    import build_rows
    return build_rows.main([])


if __name__ == '__main__':
    sys.exit(main())
