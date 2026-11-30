#!/usr/bin/env python3
"""openwhy6.py: why is each entry still open in r6/state/landed.json?
Root's tool. Reads only. Classes:
 A  every picture of the entry is shown, but the desk filed no record under this entry number
 B  a record is filed, but a required picture is not shown (name mismatch, or a retake not landed)
 C  no record and a required picture not shown (still to make, or made under another name)
 D  shown and filed, yet not done (result not pass/fault, or the record lacks what land6 needs)
Usage: python3 -B r6/tools/openwhy6.py [--desk painter_ef] [--md out.md]
"""
import json, collections, os, sys
from common6 import RUN
R = str(RUN) + '/'
L = json.load(open(R + 'state/landed.json'))['tiles']
A = json.load(open(R + 'spec/assign.json'))['tileOwner']
desk = sys.argv[sys.argv.index('--desk') + 1] if '--desk' in sys.argv else None
md = sys.argv[sys.argv.index('--md') + 1] if '--md' in sys.argv else None
names = {'A': 'A: pictures shown, no record under this entry number',
         'B': 'B: record filed, required picture not shown',
         'C': 'C: no record, required picture not shown',
         'D': 'D: shown and filed, not done'}
cat = collections.defaultdict(list)
for tid, t in L.items():
    P = t.get('pictures', {})
    tf = R + f'review/{tid}.tests.json'
    by, ns = None, []
    if os.path.exists(tf):
        d = json.load(open(tf)); by = d.get('by'); ns = [e.get('n') for e in d.get('entries', [])]
    en = [int(e['n']) for e in t['entries']]
    have = sorted(k for k, v in P.items() if v.get('shown'))
    for e in t['entries']:
        if e.get('done'):
            continue
        pics = e.get('pics') or []
        shown = [bool(P.get(p, {}).get('shown')) for p in pics]
        rec = bool(e.get('test'))
        c = 'A' if (all(shown) and not rec) else 'B' if (rec and not all(shown)) else 'D' if (all(shown) and rec) else 'C'
        if desk and by != desk:
            continue
        cat[c].append(dict(e=f"{tid}/{e['n']}", way=e['way'], owner=A.get(tid), desk=by, recs=ns, entries=en,
                           need=pics, missing=[p for p, s in zip(pics, shown) if not s], shown=have,
                           result=e.get('result')))
out = []
tot = sum(len(v) for v in cat.values())
out.append(f"Open entries in landed.json: {tot}" + (f" (desk {desk})" if desk else ''))
for c in 'ABCD':
    rows = cat.get(c, [])
    out.append(f"\n## {names[c]} ({len(rows)})")
    for r in rows:
        out.append(f"- {r['e']} ({r['way']}; owner {r['owner']}; desk {r['desk']}): record numbers filed {r['recs']}, entry numbers {r['entries']}; needs {r['need']}; not shown {r['missing']}; shown on the tile {r['shown']}; result {r['result']}")
s = '\n'.join(out)
if md:
    open(md, 'w').write(s + '\n')
    print(out[0]); [print(f"{c} {len(cat.get(c, []))}") for c in 'ABCD']
else:
    print(s)
