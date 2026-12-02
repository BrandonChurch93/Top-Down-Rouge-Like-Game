#!/usr/bin/env python3
"""sample.py <build> [outdir]: the fixed sample of cues that checker two reads (check 3).
Three parts: (a) first five minutes of a run in land 1, level 1; (b) the cues of SOUND.md 5.9
(meaning-carrying: warnings, hurt, save failed, Collect); (c) every n-th row of each group, n fixed
at the first pass so that the same ids come back on every build (groups under 30 rows are read whole).
Writes sample.tsv. No verdict is made here."""
import sys, os, re, hashlib
from lib import tsv, write_tsv
b = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else b.rstrip('/') + '_out'
os.makedirs(out, exist_ok=True)
cues = tsv(os.path.join(b, 'cues.tsv')); cov = tsv(os.path.join(b, 'coverage.tsv'))
byid = {r['id']: r for r in cues}
N = {'B': 30, 'D': 8, 'E': 5, 'L': 4, 'W': 3, 'A': 3, 'U': 1, 'S': 1, 'R': 1, 'X': 1, 'M': 1, 'P': 1}
why = {}
def add(i, w):
    if i in byid: why.setdefault(i, []).append(w)
# (a) first five minutes, land 1 level 1. STATED: ENEMIES-behaviours.md lines 656-662 (minute pattern),
# ENEMIES-bosses.md line 911 (level 1: 5:00 Giant S; elites 1:30, 3:00), ENEMIES-rosters.md line 22
# (level 1 opens with Swarmer, Pack Flanker and Named Elite 1), GAME-PLAN-catalogue.md lines 13-20 (starters).
FIRST5 = ['S001','A001','A009','A010','A011','U007','M001','M004','M005','M006','M007','M008','M009','M010',
 'M011','M012','M013','M014','W001','W003','W004','W005','W007','W008','W010','W061','W062','W063','W064','W065',
 'P001','P002','P003','P004','P005','P007','P008','P009','P010','P011','P012','P013','P014',
 'R002','R007','R008','R009','R010','R011','R012','R013','R014','R015','R016','R017','R018','R021','R022','R004',
 'L003','L005','L006','L008','L009','L010','L011','U001','U002','U003','U006','R027','R028','S025',
 'S009','S017','A030','B001','E027']
for i in FIRST5: add(i, 'first five minutes')
# the land 1 Swarmer, Pack Flanker and Named Elite 1, by the map (coverage.tsv), not by hand
for r in cov:
    if re.search(r'Boar Raider|Gargoyle Hound|Ironclad Captain', r['thing']) and not re.search(r'Giant', r['thing']):
        for i in re.findall(r'\b[A-Z]\d{3}\b', r['cue_ids'] + ' ' + r['note']):
            if byid.get(i, {}).get('group') in ('E', 'L'): add(i, 'first five minutes')
# (b) section 5.9: boss warning, hurt, a save that failed, Collect (GAME-PLAN-systems.md section 13)
for i in ['S009','S010','S011','S012','S013','S014','S015','S016','S017','M011','M012','U018','R022','U003','U006','L003','E039']:
    add(i, 'section 5.9')
# (c) every n-th row of the group, in the order of cues.tsv ids
for g, n in N.items():
    ids = sorted(r['id'] for r in cues if r['group'] == g)
    for k, i in enumerate(ids):
        if int(i[1:]) % n == 0 if n > 1 else True: add(i, 'every %d of group %s' % (n, g) if n > 1 else 'group %s whole' % g)
def h(r): return hashlib.md5('|'.join(r[k] for k in ('name','plays_when','sounds_like','length_s','loop','takes','tier')).encode()).hexdigest()[:8]
rows = [[i, '; '.join(why[i]), byid[i]['group'], byid[i]['name'], byid[i]['plays_when'], byid[i]['sounds_like'],
         byid[i]['length_s'], byid[i]['loop'], byid[i]['takes'], byid[i]['tier'], h(byid[i])] for i in sorted(why)]
write_tsv(os.path.join(out, 'sample.tsv'), ['id','why','group','name','plays_when','sounds_like','length_s','loop','takes','tier','hash'], rows)
from collections import Counter
c = Counter(r[2] for r in rows)
print('sample rows:', len(rows), ' by group:', ' '.join('%s %d' % kv for kv in sorted(c.items())))
print('first five minutes:', sum('first five' in r[1] for r in rows), ' section 5.9:', sum('5.9' in r[1] for r in rows))
