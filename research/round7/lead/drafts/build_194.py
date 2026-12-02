#!/usr/bin/env python3
"""Build the whole P2C-194 body: my head line (P2C-194-head.md) and the drafter's Part 1, points (a) to (ac).
Usage: build_194.py   -> drafts/P2C-194.md.  Nothing of Part 1 is changed here: it is laid as the drafter wrote it."""
import os, re, hashlib
D = os.path.dirname(os.path.abspath(__file__))
head = open(os.path.join(D, 'P2C-194-head.md'), encoding='utf-8').read().strip()
raw = open(os.path.join(D, 'P2C-194-part1.md'), encoding='utf-8').read()
p1 = raw.rstrip('\n').split('\n')
assert '\n' not in head and head.startswith('P2C-194 ({TIME}).'), 'the head is one line and opens with the id'
assert len(p1) == 29, len(p1)
tags = [re.match(r'- \(([a-z]+)\) ', l).group(1) for l in p1]
want = [chr(97 + i) for i in range(26)] + ['aa', 'ab', 'ac']
assert tags == want, [(a, b) for a, b in zip(tags, want) if a != b][:3]
out = [head] + p1
txt = '\n'.join(out) + '\n'
assert txt.count('{TIME}') == 1
for bad in ('\u2014', '\u2013', '\u201c', '\u201d', '\u2018', '\u2019'):
    assert bad not in txt, 'bad character ' + repr(bad)
assert head.count('"') == 0, 'the head holds no quotation mark'
n = txt.count('"')
non = sorted(set(c for c in txt if ord(c) > 127))
print('lines', len(out), 'characters', len(txt), 'double quotes', n, 'not ASCII', non, 'part 1 md5', hashlib.md5(raw.encode('utf-8')).hexdigest())
for i, l in enumerate(out):
    for m in re.finditer(r'"[^"]*"', l):
        print('  in quotation marks, line', i + 1, ':', m.group(0)[:160])
    assert l.count('"') % 2 == 0, 'odd count of quotation marks in line %d' % (i + 1)
    assert l.count('`') % 2 == 0, 'odd count of code marks in line %d' % (i + 1)
open(os.path.join(D, 'P2C-194.md'), 'w', encoding='utf-8').write(txt)
print('written', os.path.join(D, 'P2C-194.md'))
