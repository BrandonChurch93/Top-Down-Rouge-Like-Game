#!/usr/bin/env python3
# Checks that every string in code marks in events.tsv (and NOTES.md if present)
# is found, letter for letter, in the plan copy. Prints the ones not found.
import os, re, sys, glob
HERE = os.path.dirname(os.path.abspath(__file__))
TREE = '/tmp/lead_cite/tree'
texts = {}
for p in glob.glob(TREE + '/**/*.md', recursive=True):
    if p.endswith('LEAD-RULINGS.md'):
        continue
    try:
        texts[p] = open(p, encoding='utf-8', errors='replace').read()
    except Exception as e:
        pass
big = '\n'.join(texts.values())
for fn in ['events.tsv', 'NOTES.md']:
    fp = os.path.join(HERE, fn)
    if not os.path.exists(fp):
        continue
    qs = sorted(set(re.findall(r'`([^`]+)`', open(fp, encoding='utf-8').read())))
    miss = [q for q in qs if q not in big]
    print(fn, 'code-marked strings:', len(qs), 'not found in plan copy:', len(miss))
    for q in miss[:60]:
        print('  MISSING:', q[:150])
