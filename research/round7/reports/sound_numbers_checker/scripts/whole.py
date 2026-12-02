#!/usr/bin/env python3
"""whole.py <folder>: is the copy of one build? The writer rebuilds while the checker copies; a copy taken in the
middle of a build has lists and text of two builds. Exit 0 if whole, 1 if torn. Checker's own script."""
import sys, os, re, csv
f = sys.argv[1]
rd = lambda n: list(csv.DictReader(open(os.path.join(f, n), encoding='utf-8'), delimiter='\t'))
cues = rd('cues.tsv'); order = rd('ORDER.tsv')
music = {r['id'] for r in rd('music.tsv')}
sfx = [c for c in cues if c['id'] not in music]
takes = sum(int(c['takes']) for c in sfx)
md = open(os.path.join(f, 'SOUND.md'), encoding='utf-8').read()
m = re.search(r'MEASURED: ([\d,]+) sounds, ([\d,]+) takes; ', md)
said = (int(m.group(1).replace(',', '')), int(m.group(2).replace(',', ''))) if m else None
ok = len(order) == takes and said == (len(sfx), takes)
print('one build' if ok else 'TORN', '| cues.tsv: %d sound effects, %d takes | ORDER.tsv: %d lines | head of section 6 of SOUND.md: %s' % (len(sfx), takes, len(order), said))
sys.exit(0 if ok else 1)
