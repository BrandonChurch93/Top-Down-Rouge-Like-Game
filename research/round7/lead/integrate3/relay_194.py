#!/usr/bin/env python3
"""Lay P2C-194 again in its three places after a mend of Part 1, REPLACING the text laid at 9:36 AM MT (never appending).
Usage: relay_194.py [--dry]
Reads lead/drafts/P2C-194.md (made by drafts/build_194.py; its head holds {TIME} once and {MEND} once).
{TIME} stays the time of the lay, 9:36 AM (the rows and the map name the ruling by it); {MEND} is read from the clock here.
The text as it was laid at 9:36 AM is kept as lead/drafts/P2C-194.laid-0936AM.md."""
import os, sys, subprocess, hashlib
dry = '--dry' in sys.argv
base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
md5 = lambda s: hashlib.md5(s.encode('utf-8')).hexdigest()
outp = os.path.join(base, 'integrate3', 'rulings_out', 'P2C-194.md')
old = open(outp, encoding='utf-8').read()
new = open(os.path.join(base, 'drafts', 'P2C-194.md'), encoding='utf-8').read().rstrip('\n') + '\n'
assert old.startswith('P2C-194 (9:36 AM).'), old[:40]
assert new.count('{TIME}') == 1 and new.count('{MEND}') == 1
assert new.startswith('P2C-194 ({TIME}).')
now = subprocess.check_output(['date', '+%-I:%M %p'], env=dict(os.environ, TZ='America/Boise')).decode().strip()
new = new.replace('{TIME}', '9:36 AM').replace('{MEND}', now)
for bad in ('\u2014', '\u2013', '\u201c', '\u201d', '\u2018', '\u2019', '{', ):
    if bad == '{':
        continue
    assert bad not in new, 'bad character ' + repr(bad)
ol, nl = old.rstrip('\n').split('\n'), new.rstrip('\n').split('\n')
assert len(ol) == len(nl) == 30, (len(ol), len(nl))
diff = [i for i, (a, b) in enumerate(zip(ol, nl)) if a != b]
print('lines that differ (0 is the head):', diff)
assert diff == [0, 1], diff
assert nl[0].startswith(ol[0]), 'the head keeps its words and gains the mend'
print('head gains:', nl[0][len(ol[0]):])
places = ['g2/RULINGS-G2.md', 'g2/part2/PART2-CORRECTIONS-2.md']
texts = {}
for f in places:
    p = os.path.join(base, f)
    s = open(p, encoding='utf-8').read()
    assert s.count(old) == 1, (f, s.count(old))
    assert s.count('\nP2C-194 (') == 1, (f, s.count('\nP2C-194 ('))
    s2 = s.replace(old, new)
    assert s2.count(new) == 1 and s2.count(old) == 0
    assert len(s2) - len(s) == len(new) - len(old)
    texts[p] = (s, s2)
    print(f, 'was', len(s), md5(s), 'is', len(s2), md5(s2))
print('rulings_out/P2C-194.md was', len(old), md5(old), 'is', len(new), md5(new), 'lines', len(nl))
if dry:
    print('DRY: nothing written; the clock read was', now)
    sys.exit(0)
keep = os.path.join(base, 'drafts', 'P2C-194.laid-0936AM.md')
if not os.path.exists(keep):
    open(keep, 'w', encoding='utf-8').write(old)
for p, (s, s2) in texts.items():
    open(p, 'w', encoding='utf-8').write(s2)
open(outp, 'w', encoding='utf-8').write(new)
print('LAID AGAIN', now, 'md5', md5(new), 'characters', len(new))
