#!/usr/bin/env python3
"""Write the step files that lay a ruling whole into its row, letter for letter.

    python3 late/whole.py        (late/lay_in.py runs it first)

late/whole.json names each ruling a row writes whole: its row, the number of its point, the
words of the row before which it goes, and the changes of form a table's cell asks. For each
this writes late/steps/<step>: the ruling's head line as `(k) ` and the head, then every line
of integrate3/rulings_out/P2C-<n>.md with its list mark dropped. No word is chosen here.
A later ruling is one more entry in whole.json.
"""
import json
import sys
from pathlib import Path

LATE = Path(__file__).resolve().parent
RULINGS_OUT = LATE.parent.parent.parent / 'lead' / 'integrate3' / 'rulings_out'
TABLE = LATE / 'whole.json'


def table():
    return json.loads(TABLE.read_text(encoding='utf-8'))['wholes']


def lines_of(w):
    """(letter or None, the line as the ruling has it, the line as the row has it) for each line."""
    out = []
    text = (RULINGS_OUT / f'P2C-{w["ruling"]}.md').read_text(encoding='utf-8')
    for i, s in enumerate(x for x in text.split('\n') if x.strip()):
        s = s.strip()
        if i == 0:
            if not s.startswith(f'P2C-{w["ruling"]} ('):
                raise SystemExit(f'P2C-{w["ruling"]}.md does not open with its name')
            raw, let = s, None
        else:
            if not s.startswith('- (') or ') ' not in s[:8]:
                raise SystemExit(f'P2C-{w["ruling"]}.md: a line that is no lettered point: {s[:60]}')
            raw, let = s[2:], s[3:s.index(')')]
        row = raw
        for old, new, _ in w['form']:
            row = row.replace(old, new)
        out.append((let, raw, row))
    for old, new, _ in w['form']:
        if not any(old in raw for _, raw, _ in out):
            raise SystemExit(f'P2C-{w["ruling"]}: a change of form finds nothing: {old[:60]}')
    return out


def main():
    for w in table():
        ls = lines_of(w)
        head = (f'{w["row"]}: P2C-{w["ruling"]} written whole as point ({w["point"]}). MADE by late/whole.py from\n'
                f'integrate3/rulings_out/P2C-{w["ruling"]}.md: {len(ls)} lines, each letter for letter with its list mark\n'
                f'dropped, {len(w["form"])} changes of form (late/whole.json). Do not edit; change whole.json.\n')
        body = [f'({w["point"]}) ' + ls[0][2]] + [r for _, _, r in ls[1:]]
        step = (head + f'\n== before {w["row"]}.ruling\n{w["before"]}\n== put\n' + '\n'.join(body) + '\n== end\n')
        (LATE / 'steps' / w['step']).write_text(step, encoding='utf-8')
        print(f'{w["step"]}: {len(ls)} lines, {sum(len(r) for _, _, r in ls)} characters')
    return 0


if __name__ == '__main__':
    sys.exit(main())
