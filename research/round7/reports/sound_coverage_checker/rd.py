#!/usr/bin/env python3
"""rd.py <outdir> <groups> [full]: reading aid, prints the sample rows of the groups named."""
import sys
from lib import tsv
rows = tsv(sys.argv[1] + '/sample.tsv'); full = len(sys.argv) > 3
for r in rows:
    if r['group'] in sys.argv[2]:
        head = '%s %ss %s%s %s' % (r['id'], r['length_s'], r['loop'][0], r['takes'], r['tier'][:2])
        if full: head += ' | ' + r['name'][:64] + ' | ' + r['plays_when'][:150]
        print(head, '|', r['sounds_like'])
