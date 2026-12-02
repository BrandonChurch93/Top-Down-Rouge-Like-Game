#!/usr/bin/env python3
"""Fills PLAN-APPEND.tmpl.md with Brandon's words, taken by script from the two record files, and writes PLAN-APPEND.md.
Then tests that every string in double quotation marks in the result is inside one of his messages."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
P196 = os.path.join(HERE, '..', 'mail', 'p196')
his = open(os.path.join(P196, 'HIS-DEC2-AFTERNOON.txt'), encoding='utf-8').read().split('\n')
msgs = [l for l in his if l.startswith('"') and l.endswith('"')]
if len(msgs) != 7:
    sys.exit('expected 7 quoted lines in HIS-DEC2-AFTERNOON.txt, found %d' % len(msgs))
partner = open(os.path.join(P196, 'PARTNER-KIT-CHECK.answer.txt'), encoding='utf-8').read().split('\n')
hostline = [l for l in partner if l.startswith('C. The host.')]
if len(hostline) != 1:
    sys.exit('the line C. The host. was not found once')
m = re.search(r'"([^"]+)"', hostline[0])
if not m:
    sys.exit('no quoted words in the line C. The host.')
host = '"' + m.group(1) + '"'
t = open(os.path.join(HERE, 'PLAN-APPEND.tmpl.md'), encoding='utf-8').read()
keys = ['{M1}', '{M2}', '{M3}', '{M4}', '{M5A}', '{M5B}', '{M5C}']
for k, v in zip(keys, msgs):
    if t.count(k) != 1:
        sys.exit('slot %s stands %d times' % (k, t.count(k)))
    t = t.replace(k, v)
if t.count('{HOST}') != 1:
    sys.exit('slot {HOST}')
t = t.replace('{HOST}', host)
if re.search(r'\{[A-Z0-9]+\}', t):
    sys.exit('a slot is left')
whole = [x[1:-1] for x in msgs] + [host[1:-1]]
bad = 0
n = 0
for line in t.split('\n'):
    for q in re.findall(r'"([^"]+)"', line):
        n += 1
        if not any(q in w for w in whole):
            bad += 1
            print('NOT HIS:', q[:120])
nonascii = sorted(set(c for c in t if ord(c) > 126))
open(os.path.join(HERE, 'PLAN-APPEND.md'), 'w', encoding='utf-8').write(t)
print('PLAN-APPEND.md: %d lines, %d bytes, %d quoted strings, %d not found, characters above ASCII: %s' % (
    t.count('\n'), len(t.encode('utf-8')), n, bad, nonascii))
sys.exit(1 if bad else 0)
