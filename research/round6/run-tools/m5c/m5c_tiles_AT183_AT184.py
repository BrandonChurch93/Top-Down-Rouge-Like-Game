#!/usr/bin/env python3
"""PAB36 2a proposal (painter_ab). Writes nothing under game/ or rr6-deploy/.
Builds the proposed LANDED.json "m5c" block and the review-page tile change for AT183-1 and AT184-1,
applies both to copies in /dev/shm, and proves that nothing else changed.
Usage: python3 m5c_tiles_AT183_AT184.py  (prints the exact before and after lines)."""
import json, csv, hashlib, os, glob, sys
W = '/home/user/workspace/'
G = W + 'game/references/drafts/round-6/'
M = G + 'extra/M5c/'
CAP = 'no ground mark in the game'
def h(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
hand = list(csv.DictReader(open(M + 'Rouge lite Game - Round 6 M5c No Ground Mark Hand-in painter_ef - Data.tsv', newline=''), delimiter='\t'))
relays = {h(p): p for p in glob.glob(G + 'extra/tell-keys/relays/*.png')}
rows = []
for r in hand:
    i = r['id'].strip()
    f = glob.glob(M + 'Rouge lite Game - Round 6 %s M5c no ground mark - By Code - *.webp' % i)[0]
    old = r['old_file'].strip(); so = h(W + old)
    rows.append({"tile": i.split('_')[0], "pic": i, "kind": "b", "file": os.path.relpath(f, G), "sha256": h(f),
                 "old": os.path.relpath(relays[so], G) if so in relays else None, "old_sha256": so,
                 "made_by": "painter_ef", "checked_by": ["horse_builder_a", "root"], "class_from": "MW-CLASS-painter_ef",
                 "caption_add": CAP, "landed_in": "0edb751"})
# LANDED.json: one new top-level key after "retained"; the 1565 picture entries are not touched
L = open(G + 'LANDED.json').read()
TAIL = ',"retained":{"MO16-1":["MO15-1"]}}'
NL = L[len(L.rstrip('\n')):]; L = L.rstrip('\n')  # the file ends with one newline; it is kept
assert L.endswith(TAIL) and L.count(TAIL) == 1
L2 = L[:-1] + ',"m5c":' + json.dumps(rows, separators=(',', ':')) + '}' + NL
a, b = json.loads(L), json.loads(L2)
assert NL == '\n'
assert a == {k: v for k, v in b.items() if k != 'm5c'} and len(b['m5c']) == 14
open('/dev/shm/pab36/LANDED.proposed.json', 'w').write(L2)
# review page (rr6-deploy/data6.js): tellKeys tiles AT183-1 and AT184-1
S = open(W + 'rr6-deploy/data6.js').read()
pre, body = S[:S.index('=') + 1], S[S.index('=') + 1:S.rstrip().rindex(';')]
D = json.loads(body)
by_old = {r['old_sha256']: r for r in rows}
asset_sha = {p: h(W + 'rr6-deploy/' + p) for p in []}
changes = []
for t in D['tellKeys']['tiles']:
    if t['id'] not in ('AT183-1', 'AT184-1'): continue
    for k, e in enumerate(t['extra']):
        if not e.get('image', '').startswith('assets6/tell/relays/'): continue
        s = h(W + 'rr6-deploy/' + e['image'])
        r = by_old.get(s)
        if not r: changes.append((t['id'], 'extra[%d]' % k, json.dumps(e), 'UNCHANGED: not one of the 14 (old sha %s)' % s[:12])); continue
        new = {"code": r['pic'] + "_M0", "image": "assets6/tell/m5c/%s_M0.webp" % r['pic'],
               "name": e['name'].replace('marks laid on take 2', 'take 2, its mark left out by code (M5 c)'),
               "captionExtra": CAP, "comparisonOnly": True}
        changes.append((t['id'], 'extra[%d]' % k, json.dumps(e), json.dumps(new), r['file'], r['sha256']))
        t['extra'][k] = new
    t['captionExtra'] = CAP
    t['faceLines'].append({"kind": "label", "text": "No ground mark in the game: a regular's %s (RULING-MARKS-WHO MW7). The marks once laid on these keys are left out by code (M5 c, landing 22, commit 0edb751)." % ('Hook' if t['id'] == 'AT183-1' else 'Single Bolt before release')})
S2 = pre + json.dumps(D, ensure_ascii=False) + S[S.rstrip().rindex(';'):]
# prove: only the named fields of the two tiles changed
D0 = json.loads(body); assert json.dumps(D0, ensure_ascii=False) == body  # the page's own form, byte for byte
for x, y in zip(D0['tellKeys']['tiles'], D['tellKeys']['tiles']):
    if x['id'] in ('AT183-1', 'AT184-1'):
        diff = sorted(k for k in set(x) | set(y) if x.get(k) != y.get(k)); assert diff in (['captionExtra', 'extra', 'faceLines'],), diff
    else: assert x == y
assert {k: v for k, v in D0.items() if k != 'tellKeys'} == {k: v for k, v in D.items() if k != 'tellKeys'}
open('/dev/shm/pab36/data6.proposed.js', 'w').write(S2)
json.dump(dict(rows=rows, changes=changes), open('/dev/shm/pab36/m5c_tiles_proposal.json', 'w'), indent=1)
print('LANDED before tail:', TAIL); print('LANDED after tail : ,"retained":{"MO16-1":["MO15-1"]},"m5c":[ ...14 rows... ]}')
for c in changes: print(c)
print('data6 equal outside the two tiles: True; LANDED pictures unchanged: True')
