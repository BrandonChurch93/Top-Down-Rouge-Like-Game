#!/usr/bin/env python3
"""kinds.py <build> [outdir]: check 2. For each kind of sound a high-quality mobile game of this kind has:
does the plan have the event (file and line by search), and does the list have the sound (cue ids by search)?
Writes kinds.tsv."""
import sys, os, re
from lib import tsv, write_tsv, GP, STORE
from kinds_hand import K
b = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else b.rstrip('/') + '_out'
cues = tsv(os.path.join(b, 'cues.tsv'))
def plan_line(f, rx):
    p = os.path.join(STORE, f[6:]) if f.startswith('STORE:') else os.path.join(GP, f)
    try: L = open(p, encoding='utf-8').read().split('\n')
    except OSError: return 0
    r = re.compile(rx)
    for i, l in enumerate(L, 1):
        if r.search(l): return i
    return 0
rows = []; n = {}
for area, kind, claim, plan, crx, groups, note in K:
    where = []
    for f, rx in plan:
        ln = plan_line(f, rx)
        if ln: where.append('%s line %d' % (f.replace('STORE:', '' if STORE == GP else 'store_plan_writer/'), ln))
    r = re.compile(crx, re.I)
    ids = [c['id'] for c in cues if c['group'] in groups and r.search(c['name'])]
    if where and ids: v = 'the plan has the event and the list has the sound'
    elif where: v = 'FAULT: the plan has the event and the list has no sound'
    elif ids: v = 'the list has a sound and no plan line was found by this search'
    else: v = 'gap for Brandon: the plan has no such event'
    n[v] = n.get(v, 0) + 1
    shown = '; '.join(ids[:8]) + (' ... (%d in all)' % len(ids) if len(ids) > 8 else '')
    rows.append([area, kind, v, '; '.join(where), shown, len(ids), claim, note])
write_tsv(os.path.join(out, 'kinds.tsv'), ['area', 'kind', 'verdict', 'plan_event', 'cue_ids', 'cue_count', 'practice', 'note'], rows)
print('kinds:', len(rows))
for k, v in sorted(n.items()): print(' ', v, k)
for r in rows:
    if not r[2].startswith('the plan has the event and'): print('   ', r[1], '|', r[2][:40], '|', r[3], '|', r[4])
