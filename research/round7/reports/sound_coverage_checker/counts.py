#!/usr/bin/env python3
"""counts.py <outdir> [<outdir> ...]: every count of CHECK.md, made from the .tsv files of the checks.
Prints a markdown table, one column for each outdir. Used by check_md.py."""
import sys, os, re
from collections import Counter, OrderedDict
from lib import tsv
def counts(o, b):
    c = OrderedDict()
    cues = tsv(os.path.join(b, 'cues.tsv')); cov = tsv(os.path.join(b, 'coverage.tsv'))
    c['cue rows of the build'] = len(cues)
    t = Counter(r['tier'] for r in cues)
    for k in ('must', 'should', 'could'): c['  tier ' + k] = t[k]
    c['coverage rows of the build'] = len(cov)
    mp = os.path.join(b, 'music.tsv')
    if os.path.exists(mp):
        mrows = tsv(mp); mus = set(r['id'] for r in mrows)
        e = Counter(r['tier'] for r in cues if r['id'] not in mus)
        c['effects (cue rows that are not rows of music.tsv)'] = sum(e.values())
        c['  effects of tier must'] = e['must']; c['  effects of tier must or should'] = e['must'] + e['should']
        c['  takes of the effects'] = sum(int(r['takes']) for r in cues if r['id'] not in mus)
        c['rows of music.tsv'] = len(mrows)
        if mrows and 'kind' in mrows[0]:
            c['  tracks'] = sum(1 for r in mrows if r['kind'] == 'track'); c['  stingers'] = sum(1 for r in mrows if r['kind'] == 'stinger')
    ps = tsv(os.path.join(o, 'plan_side.tsv'))
    c['check 1: things on my plan-side list'] = len(ps)
    f = Counter(r['found'] for r in ps)
    for k, v in f.most_common(): c['  found: ' + k] = v
    ba = tsv(os.path.join(o, 'boss_attacks.tsv'))
    c['check 1: boss attacks (48 cards x 4)'] = len(ba)
    f = Counter(r['class'] for r in ba)
    for k in ('tell and strike', 'tell, and no strike by a rule of play', 'tell only', 'strike only, no tell', 'no sound at all'): c['  ' + k] = f[k]
    c['  with no tell sound'] = f['strike only, no tell'] + f['no sound at all']
    kd = tsv(os.path.join(o, 'kinds.tsv'))
    c['check 2: kinds'] = len(kd)
    f = Counter(r['verdict'] for r in kd)
    c['  the plan has the event and the list has the sound'] = f['the plan has the event and the list has the sound']
    c['  the plan has the event and the list has no sound (fault)'] = sum(v for k, v in f.items() if k.startswith('FAULT'))
    c['  the plan has no such event (gap for Brandon)'] = sum(v for k, v in f.items() if k.startswith('gap'))
    rd = tsv(os.path.join(o, 'read.tsv'))
    c['check 3: rows in read.tsv'] = len(rd)
    c['  of them in the fixed sample'] = sum(1 for r in rd if r['why'] != 'read by the flag list')
    c['  first five minutes'] = sum(1 for r in rd if 'first five minutes' in r['why'])
    c['  section 5.9'] = sum(1 for r in rd if 'section 5.9' in r['why'])
    f = Counter(p for r in rd for p in r['verdict'].split('; '))
    for k in ('ok', 'reword', 'length', 'tier', 'wrong moment', 'to read'): c['  verdict ' + k] = f[k]
    g = Counter(r['group'] for r in rd if r['why'] != 'read by the flag list')
    c['  sample rows by group'] = ' '.join('%s %d' % (k, g[k]) for k in sorted(g))
    fl = tsv(os.path.join(o, 'flags.tsv'))
    c['check 3: pattern flags over every cue row'] = len(fl)
    kcol = [k for k in fl[0].keys() if k in ('flag', 'kind')][0] if fl else 'flag'
    for k, v in Counter(r[kcol] for r in fl).most_common(): c['  flag: ' + k] = v
    ti = tsv(os.path.join(o, 'tiers.tsv'))
    c['check 4: rows in tiers.tsv'] = len(ti); c['  distinct cues'] = len(set(r['id'] for r in ti))
    for k, v in sorted(Counter(r['class'] for r in ti).items()): c['  ' + k] = v
    st = tsv(os.path.join(o, 'stated.tsv'))
    c['check 5: code-marked passages in STATED sentences of 4.1 and 5'] = len(st)
    for k, v in sorted(Counter(r['result'] for r in st).items()): c['  ' + k] = v
    pr = tsv(os.path.join(o, 'proposals.tsv'))
    for r in pr: c['check 5: ' + r['test']] = int(r['count'])
    rp = os.path.join(o, 'rulings.tsv')
    if os.path.exists(rp):
        for r in tsv(rp): c['ruling ' + r['ruling'] + ': ' + r['test']] = int(r['count'])
    return c
if __name__ == '__main__':
    pairs = [a.split('=') for a in sys.argv[1:]]   # outdir=build
    cs = [counts(o, b) for o, b in pairs]
    keys = []
    for c in cs:
        for k in c:
            if k not in keys: keys.append(k)
    print('| Count | ' + ' | '.join(o for o, b in pairs) + ' |'); print('|---|' + '---:|' * len(pairs))
    for k in keys: print('| ' + k.replace('  ', '- ', 1) + ' | ' + ' | '.join(str(c.get(k, '-')) for c in cs) + ' |')
