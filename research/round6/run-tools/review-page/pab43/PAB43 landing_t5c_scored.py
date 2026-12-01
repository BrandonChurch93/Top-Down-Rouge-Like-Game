#!/usr/bin/env python3
"""PAB43 (d): landing rows for the T5c forms, score files, keys, scorer, its proof and the six masks.
Targets beside the packets: research/round6/run-tools/packets/t5-order/for-planner/. House rule 12: every target file
name unique, letter case ignored, against the name list I hold (/dev/shm/pab35/tree_paths.txt, the game working tree
at cea1daf, read 2:27 PM MT Nov 30, outside .git and references/approved) and against each other. Names added to the
tree after cea1daf (landings 22 and 23) are not in that list: UNKNOWN for those."""
import csv, glob, hashlib, os
WS = '/home/user/workspace'; os.chdir(WS)
BASE = 'research/round6/run-tools/packets/t5-order/for-planner'
P = 'r6/packets/t5c'
rows = []
def add(kind, present, target):
    b = open(present, 'rb').read()
    rows.append({'kind': kind, 'repo_target': target, 'sha256': hashlib.sha256(b).hexdigest(), 'bytes': len(b), 'present_path': present})
for c in ('CC', 'DZ', 'GC', 'MY'):
    pk = 'Blind Line Packet ' + c
    for f in sorted(glob.glob(f'{P}/forms/{pk}/*.txt')):
        add('form', f, f'{BASE}/{pk}/forms/{os.path.basename(f)}')
    add('score (painter_ab run)', f'r6/kit/out/pab43/T5c_Blind_Line_Packet_{c}_score_pab.json', f'{BASE}/{pk}/scoring/T5c_Blind_Line_Packet_{c}_score_painter_ab.json')
    add('score (root run)', f'{P}/scores/T5c_Blind_Line_Packet_{c}_score_root.json', f'{BASE}/{pk}/scoring/T5c_Blind_Line_Packet_{c}_score_root.json')
    add('key', f'r6/state/keys/T5c_Blind_Line_Packet_{c}_key.json', f'{BASE}/{pk}/scoring/T5c_Blind_Line_Packet_{c}_key.json')
add('scorer', f'{P}/tools/score_t5c.py', f'{BASE}/T5c-tools/score_t5c.py')
for f in sorted(glob.glob(f'{P}/proof/*.json')):
    add('scorer proof', f, f'{BASE}/T5c-tools/proof/T5c proof - {os.path.basename(f)}')
for f in sorted(glob.glob(f'{P}/proof/*/*.txt')):
    d = os.path.basename(os.path.dirname(f))
    add('scorer proof', f, f'{BASE}/T5c-tools/proof/{d}/T5c proof - {d} - {os.path.basename(f)}')
for f in sorted(glob.glob(f'{P}/masks/*.png')):
    add('mask', f, f'{BASE}/T5c-tools/masks/{os.path.basename(f)}')
tree = set(os.path.basename(l.rstrip('\n')).lower() for l in open('/dev/shm/pab35/tree_paths.txt', encoding='utf-8'))
names = [os.path.basename(r['repo_target']).lower() for r in rows]
for r, n in zip(rows, names):
    r['clash_in_tree_cea1daf'] = n in tree
    r['clash_among_targets'] = names.count(n) > 1
with open('r6/kit/out/pab43/LANDING-AFTER-22-T5c-SCORED-rows.tsv', 'w', newline='') as fh:
    w = csv.DictWriter(fh, fieldnames=list(rows[0]), delimiter='\t', lineterminator='\n'); w.writeheader(); w.writerows(rows)
print(len(rows), 'rows', sum(r['bytes'] for r in rows), 'bytes; tree clashes', sum(r['clash_in_tree_cea1daf'] for r in rows),
      '; among targets', sum(r['clash_among_targets'] for r in rows))
from collections import Counter; print(Counter(r['kind'] for r in rows))
