#!/usr/bin/env python3
"""AT174-3 captions (by code, horse_builder_a). Writes each moment's caption line into r6/notes/AT174.json from the AT84-3 rows of
game/research/round6/caption-times.md (the Print column, letter for letter), then reads every caption back against its row and
checks that none reads 'Time not supplied'. m15 is drawn again (AT174-3 entry 1, 'Death 4, 1.0 s fade'): that entry's phase and
time agree with the row (death, key 4/4, 1.0 s), so the row's Print line stands (caption-times.md: where the entry names none, the
row stands; here the entry names the same).
usage: python3 r6/code/AT174-3_captions.py [write|check]"""
import json, sys, re
rows = {}
for ln in open('game/research/round6/caption-times.md', encoding='utf-8'):
    c = [x.strip() for x in ln.strip().strip('|').split('|')]
    if len(c) >= 5 and c[0] == 'AT84-3' and re.fullmatch(r'm\d+', c[1]): rows[c[1]] = c[4]
N = 'r6/notes/AT174.json'; d = json.load(open(N)); t = d['tiles']['AT174-3']
if sys.argv[1:] == ['write']:
    for m in t['moments']:
        m['time'] = rows['m' + m['k']]; m['caption'] = rows['m' + m['k']]
    t['captionsLaidBy'] = 'the pipeline (painter_cd)'
    json.dump(d, open(N, 'w'), indent=1)
res = []
for m in t['moments']:
    k = 'm' + m['k']; cap = m.get('caption', '')
    res.append(dict(m=k, row=rows.get(k), caption=cap, match=cap == rows.get(k), says_not_supplied='Time not supplied' in json.dumps(m)))
ok = len(rows) == 15 and len(res) == 15 and all(r['match'] and not r['says_not_supplied'] for r in res)
print(json.dumps(dict(rows=len(rows), moments=len(res), matched=sum(r['match'] for r in res), not_supplied=sum(r['says_not_supplied'] for r in res), pass_=ok, each=res), indent=1))
