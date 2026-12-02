#!/usr/bin/env python3
"""tiers.py <build> [outdir]: check 4. Lists by rule the rows a player needs that are not `must`,
and the `must` rows a player might never miss. Writes tiers.tsv; the lead rules."""
import sys, os, re
from collections import Counter
from lib import tsv, write_tsv
b = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else b.rstrip('/') + '_out'
cues = tsv(os.path.join(b, 'cues.tsv')); byid = {r['id']: r for r in cues}
samp = {r['id']: r['why'] for r in tsv(os.path.join(out, 'sample.tsv'))}
T = []
def add(r, cls): T.append([r['id'], r['group'], r['tier'], cls, r['name'][:100], r['plays_when'][:110], r['length_s'], r['takes']])
for r in cues:
    nm, pw, t, g = r['name'], r['plays_when'], r['tier'], r['group']
    last = nm.split(':')[-1]
    tell = bool(re.search(r'\btell\b|wind-up|\bwarning\b', nm + ' ' + pw, re.I)) and not re.search(r'^\s*(strike|recovery|release|landing)|, strike\b', last, re.I) \
           and not re.search(r'^(strike|landing|recovery|release|the rest|opening|while|every|Dread form, strike|Dread form, recovery)', pw, re.I) and g in 'BDEL'
    if t != 'must':
        if 'first five' in samp.get(r['id'], ''): add(r, 'first five minutes, not must')
        if tell: add(r, 'a warning or tell, not must')
        if r['id'] in ('M011', 'M012', 'M013') or re.search(r'knight is hit|hurt', nm, re.I): add(r, 'hurt, not must')
        if g == 'R' and re.search(r'hand|card|reroll|banish|held|skip', nm, re.I): add(r, 'the level-up hand, not must')
        if re.search(r'chest', nm + ' ' + pw, re.I) and g in 'RP': add(r, 'the chest, not must')
        if g in 'UR' and re.search(r'\bpress(ed|es)?\b|switched|chosen|selected|equipped|slider|turns one step|opened|confirmed|rerolled|banished|skipped', nm + ' ' + pw, re.I): add(r, 'a press of a button, not must')
    else:
        if re.search(r'keys or a controller|controller', pw) and g == 'U' and not re.search(r'icon box|tap|press', pw + ' ' + r['name'], re.I): add(r, 'must, heard only with keys or a controller')
        if g == 'E' and re.search(r' falls$', nm): add(r, 'must, a fall sound of regular enemies (%s takes)' % r['takes'])
        if g == 'A' and re.search(r'land rule', nm): add(r, 'must, a land rule start (%s takes)' % r['takes'])
        if g == 'U' and re.search(r'Look equipped|Mount won|Map opening|Pack bought', nm): add(r, 'must, a menu moment outside a run')
write_tsv(os.path.join(out, 'tiers.tsv'), ['id', 'group', 'tier', 'class', 'name', 'plays_when', 'length_s', 'takes'], T)
c = Counter(t[3].split(' (')[0] for t in T)
print('tier rows listed:', len(T), ' distinct cues:', len({t[0] for t in T}))
for k, v in sorted(c.items()): print('  %4d  %s' % (v, k))
tc = Counter(r['tier'] for r in cues); print('tiers of the build:', dict(tc))
for cls in ['a warning or tell, not must']:
    print(cls, 'by group:', dict(Counter(t[1] for t in T if t[3] == cls)))
