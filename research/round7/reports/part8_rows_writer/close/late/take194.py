#!/usr/bin/env python3
"""Take P2C-194 whole once more: write its entry of late/whole.json anew from the ruling's file.

    python3 late/take194.py && python3 late/lay_in.py

The entry's changes of form are worked out here from the file as it stands (upright bars, the one
bare address, the folder dk_compose by its repo path), the words kept as the ruling has them are
listed by script, and Brandon's strings in quotation marks are read off the file. What a later step
changed where it stands ('changed', 'completed') is kept as it is. It stops if the file holds a
form this script does not know, so that nothing is laid by guess.
"""
import hashlib
import json
import re
from pathlib import Path

LATE = Path(__file__).resolve().parent
SRC = LATE.parent.parent.parent / 'lead' / 'integrate3' / 'rulings_out' / 'P2C-194.md'
TABLE = LATE / 'whole.json'
BAR = 'a cell holds no upright bar'

d = json.loads(TABLE.read_text(encoding='utf-8'))
src = SRC.read_text(encoding='utf-8')
form = [
    ["`dk_compose/", "`research/round7/compose/", "the folder by its repo path, as in (17)"],
    ["`dk_compose`", "`research/round7/compose`", "the folder by its repo path, as in (17)"],
]
for m in sorted(set(re.findall(r'`- KNOWN \|[^`]*`', src)), key=len, reverse=True):
    cells = [c.strip() for c in m.strip('`').split('|')]
    form.append([m, ', '.join(f'`{c}`' for c in cells[:-1]) + f' and `{cells[-1]}`, with an upright bar between each two', BAR])
if "no `|` inside a field" in src:
    form.append(["Five fields after `- KNOWN`, no `|` inside a field.", "Five fields after `- KNOWN`, no upright bar inside a field.", BAR])
seen = set()
for m in re.finditer(r'\((\d+) \| (\d+) \| (\d+)\)', src):
    if m.group(0) not in seen:
        seen.add(m.group(0))
        form.append([m.group(0), f'({m.group(1)}, {m.group(2)} and {m.group(3)}, an upright bar between them)', BAR])
bare = "`, https://developer.apple.com/app-store/marketing/guidelines/ , fetched by me"
if bare in src:
    form.append([bare, "`, [Apple's App Store marketing guidelines](https://developer.apple.com/app-store/marketing/guidelines/), fetched by me",
                 "a row holds no bare address"])
t = src
for o, n, _ in form:
    if o not in t:
        raise SystemExit(f'a change of form finds nothing: {o[:60]}')
    t = t.replace(o, n)
left = [x for x in ('|', '\t', '\u2014', '\u2013', '!') if x in t]
if left or re.search(r'(?<!\()https?://', t):
    raise SystemExit(f'P2C-194.md holds a form this script does not know: {left or "a bare address"}')
kept = sorted({m.group(0) for m in re.finditer(r'`[^`]*`', t) if re.search(r'(/home/|/tmp/|dk_decisions|dk_compose\b)', m.group(0))})
quotes = sorted(set(re.findall(r'"[^"]*"', t)))
old = next((w for w in d['wholes'] if w['ruling'] == 194), {})
new = {"ruling": 194, "row": "LR511", "point": 18, "step": "b10-LR511-P2C-194-whole.step",
       "before": "What is live since the kit switch, on Dec 1, 2026.", "form": form, "kept": kept, "quotes": quotes,
       "changed": old.get('changed', {}), "completed": old.get('completed', {}),
       "md5": hashlib.md5(src.encode('utf-8')).hexdigest()}
d['wholes'] = [w for w in d['wholes'] if w['ruling'] != 194] + [new]
TABLE.write_text(json.dumps(d, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'P2C-194 md5 {new["md5"]}: {len(src)} characters, {len(form)} changes of form, {len(kept)} kept, {len(quotes)} strings in quotation marks')
if old and (old.get('form') != form or old.get('kept') != kept or old.get('quotes') != quotes):
    print('  the forms, the kept words or the strings differ from the entry before: read them')
