#!/usr/bin/env python3
"""plan_delta.py [build] [outdir]: the plan as pushed (commit 5cf695e2, /tmp/plan_5cf695e2 or DK_NEW) against the older
trial copy (/tmp/lead_cite/tree or DK_OLD), from the side of the sound map. Read only. Own code.
 1. my plan-side list of things, made from each copy by plan_things.py and plan_things_hand.py: gone, new, line moved;
 2. the text keys of GAME-PLAN-text.md: new at the commit, gone, words changed; for each new key whether the map
    (coverage.tsv of the build) names it;
Writes plan_delta.tsv and text_keys.tsv in the outdir."""
import sys, os, re, json, subprocess
from collections import Counter
from lib import tsv, write_tsv, HERE
b = sys.argv[1] if len(sys.argv) > 1 else 'last2'; out = sys.argv[2] if len(sys.argv) > 2 else 'out_' + os.path.basename(b.rstrip('/'))
OLD = os.environ.get('DK_OLD', '/tmp/lead_cite/tree'); NEW = os.environ.get('DK_NEW', '/tmp/plan_5cf695e2')
def things(plan):
    code = "import json, plan_things as P, plan_things_hand as H; print(json.dumps([[t['cat'], t['thing'].replace(chr(160), ' '), t['file'].replace('round7/store_plan_writer/PACKS.md (not in the plan copy)', 'game-plan/PACKS.md'), t['line']] for t in P.T + H.T]))"
    o = subprocess.check_output([sys.executable, '-c', code], cwd=HERE, env=dict(os.environ, DK_PLAN=plan), text=True)
    return json.loads(o.strip().split('\n')[-1])
A = things(OLD); B = things(NEW)
ka = {(c, t): (f, l) for c, t, f, l in A}; kb = {(c, t): (f, l) for c, t, f, l in B}
rows = []
for k in ka:
    if k not in kb: rows.append(['gone at the commit', k[0], k[1], ka[k][0], ka[k][1], ''])
for k in kb:
    if k not in ka: rows.append(['new at the commit', k[0], k[1], kb[k][0], '', kb[k][1]])
    elif ka[k][1] != kb[k][1]: rows.append(['line moved', k[0], k[1], kb[k][0], ka[k][1], kb[k][1]])
write_tsv(os.path.join(out, 'plan_delta.tsv'), ['what', 'category', 'thing', 'plan_file', 'line_old_copy', 'line_at_commit'], rows)
print('things of my list: old copy %d, at the commit %d' % (len(A), len(B)))
c = Counter((r[0], r[3]) for r in rows)
for (w, f), n in sorted(c.items()): print('  %-20s %-40s %d' % (w, f, n))
print('  same thing at the same line:', sum(1 for k in kb if k in ka and ka[k][1] == kb[k][1]))
for r in rows:
    if r[0] != 'line moved': print('  ', r[0], '|', r[1], '|', r[2][:110], '|', r[3], r[4], r[5])
# ---- text keys
def keys(plan):
    d = {}
    for i, l in enumerate(open(plan + '/game-plan/GAME-PLAN-text.md', encoding='utf-8').read().split('\n')):
        m = re.match(r'^\| `([a-z0-9_.{}]+)` \| (.*?) \| (.*)$', l)
        if m and '.' in m.group(1): d.setdefault(m.group(1), (i + 1, m.group(2).strip(), m.group(3)))
    return d
ko = keys(OLD); kn = keys(NEW)
cov = tsv(os.path.join(b, 'coverage.tsv'))
def answer(k):
    hit = [r for r in cov if k in r['thing'] or k in r['plan_ref']]
    if not hit: return '', ''
    ids = sorted(set(i for r in hit for i in re.findall(r'\b[A-Z]\d{3}\b', r['cue_ids'])))
    note = '' if ids else hit[0]['note'][:90]
    return '; '.join(ids), note
tr = []
for k in kn:
    if k not in ko:
        ids, note = answer(k)
        how = 'named on the map' if (ids or note) else 'not named on the map'
        if how.startswith('not') and len(kn[k][1]) > 6:      # the key is not named: do its words stand on the map, in code marks?
            ids, note = answer(kn[k][1].replace(chr(160), ' '))
            if ids or note: how = 'not named on the map by its key, its words stand there'
        tr.append(['new at the commit', k, '', kn[k][0], '', kn[k][1], how, ids, note])
    elif ko[k][1] != kn[k][1]:
        ids, note = answer(k)
        tr.append(['words changed' if ko[k][1] != kn[k][1].replace(chr(160), ' ') else 'a no-break space came, the words are the same', k, ko[k][0], kn[k][0], ko[k][1], kn[k][1], 'named on the map' if (ids or note) else 'not named on the map', ids, note])
for k in ko:
    if k not in kn:
        ids, note = answer(k)
        tr.append(['gone at the commit', k, ko[k][0], '', ko[k][1], '', 'named on the map' if (ids or note) else 'not named on the map', ids, note])
write_tsv(os.path.join(out, 'text_keys.tsv'), ['what', 'key', 'line_old_copy', 'line_at_commit', 'words_old_copy', 'words_at_commit', 'on_the_map', 'cue_ids', 'note'], tr)
print('text keys: old copy %d, at the commit %d, in both %d' % (len(ko), len(kn), len(set(ko) & set(kn))))
for (w, m), n in sorted(Counter((r[0], r[6]) for r in tr).items()): print('  %-20s %-22s %d' % (w, m, n))
print('  keys in both whose line moved:', sum(1 for k in kn if k in ko and ko[k][0] != kn[k][0]))
