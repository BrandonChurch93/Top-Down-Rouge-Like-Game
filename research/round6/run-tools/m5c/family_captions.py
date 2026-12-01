#!/usr/bin/env python3
"""PAB36 2b proposal (painter_ab): one caption line per danger-mark family tile on the review page
saying who gets the mark in the game. Applies to a copy in /dev/shm only and proves nothing else changed."""
import json, csv
W = '/home/user/workspace/'
WHO = ("In the game this mark is shown for elites, giants, bosses and lords; a regular gets it only for "
       "Ram, Crow Sweep, Dive, Erupt, Lit Fuse, the Fairy-ring Raise and the lands' own ground effects "
       "(RULING-MARKS-WHO MW1, MW7). Shown on a bare floor until a version on an elite or a giant exists.")
# family, and the regular cards that use it (game/game-plan/ENEMIES-behaviours.md lines 47, 48, 53; SHEETS-PLAN FX12-1 change text)
TILES = [
 ("FX11-1", "bolt line", "A regular's Single Bolt has none before release."),
 ("FX11-2", "lane", "A regular's Quick Cut-in has none; Crow Sweep and Ram keep it."),
 ("FX11-3", "lane", "A regular's Quick Cut-in has none; Crow Sweep and Ram keep it."),
 ("FX11-4", "lane", "A regular's Quick Cut-in has none; Crow Sweep and Ram keep it."),
 ("FX11-5", "lane", "A regular's Quick Cut-in has none; Crow Sweep and Ram keep it."),
 ("FX12-1", "cone", "A regular's Hook has none."),
 ("FX12-2", "box", "A regular's Shell Snap has none."),
 ("FX12-3", "lane", "A regular's Erupt keeps it."),
 ("FX12-5", "bolt line", "A regular's Single Bolt, Acid Glob and the LA8 Cantor's bolt have none before release."),
 ("FX12-6", "bolt line", "A regular's Single Bolt has none before release."),
]
S = open(W + 'rr6-deploy/data6.js').read()
pre, body, post = S[:S.index('=') + 1], S[S.index('=') + 1:S.rstrip().rindex(';')], S[S.rstrip().rindex(';'):]
D = json.loads(body); D0 = json.loads(body); assert json.dumps(D0, ensure_ascii=False) == body
want = {t: (fam, note) for t, fam, note in TILES}
out = []
for t in D['tiles']:
    if t['id'] in want:
        fam, note = want[t['id']]
        line = note + ' ' + WHO
        before = {'captionExtra': t.get('captionExtra'), 'faceLines_last': t['faceLines'][-1]}
        t['captionExtra'] = line
        t['faceLines'].append({"kind": "label", "text": line})
        out.append((t['id'], t['name'], fam, json.dumps(before, ensure_ascii=False), line))
for x, y in zip(D0['tiles'], D['tiles']):
    if x['id'] in want: assert sorted(k for k in x if x[k] != y[k]) == ['captionExtra', 'faceLines']
    else: assert x == y
assert {k: v for k, v in D0.items() if k != 'tiles'} == {k: v for k, v in D.items() if k != 'tiles'}
open('/dev/shm/pab36/data6.family.proposed.js', 'w').write(pre + json.dumps(D, ensure_ascii=False) + post)
with open(W + 'r6/kit/out/pab36/FAMILY-CAPTIONS-proposal.tsv', 'w', newline='') as f:
    w = csv.writer(f, delimiter='\t', lineterminator='\n', quoting=csv.QUOTE_NONE, escapechar='\\', quotechar=None); w.writerow(['tile', 'name', 'family', 'before (captionExtra, last face line)', 'after: captionExtra, and the same text as a new last face line (kind label)'])
    for r in out: w.writerow(r)
print(len(out), 'tiles; nothing else changed')
