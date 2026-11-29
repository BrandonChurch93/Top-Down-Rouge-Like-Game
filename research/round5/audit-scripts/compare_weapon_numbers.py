#!/usr/bin/env python3
"""Compare authored rank rows and DPS output columns without running weapon model."""
import ast
from pathlib import Path
import re

out = Path(__file__).resolve().parents[3] / 'game-plan'
docs = (out / 'BALANCE-weapons.md').read_text().splitlines()
model = ast.parse((out / 'model/check_weapons.py').read_text())
output = (out / 'model/check_weapons_output.txt').read_text().splitlines()
rows = {}
for node in model.body:
    if isinstance(node, ast.Assign) and isinstance(t := node.targets[0], ast.Subscript) and isinstance(t.value, ast.Name) and t.value.id == 'R':
        rows[t.slice.value] = [(x.lineno, {y.arg: ast.literal_eval(y.value) for y in x.keywords}) for x in node.value.elts]

keys = [
 'd cd arc rad bleed_s circle', 'dj dc cd couch_s jab_len couch_len smite burst burst_r',
 'd period chain balls rot_s', 'd cd n pierce speed chill freeze boss_bonus', 'd cd rb push burn cluster',
 'd cd n fan pierce burn burst', 'd cd rmax push rings', 'd cd lc ang chill freeze',
 'd cd throw speed chill n throw2', 'd cd rw push recharge charges bleed', 'd cd n rs root bleed_s bites',
 'd cd n shock chain', 'd cd n b speed shock', 'd cd n shock bolt', 'd tick rc smite heal',
 'd cd sweep lb smite beams', 'd cd j rot_s pest', 'd cd n rp life spread',
]


def cells(line):
    return [x.strip() for x in line.strip('|').split('|')]


def scalar(s):
    return {'yes': True, 'no': False, 'none': None}[s] if s in ('yes','no','none') else float(s)


gross = {'base': 0, 'results': 0, 'fusions': 0, 'screen': 0}
dps = {}
final_columns = any('Boss in the model' in l for l in output)
for i, line in enumerate(output, 1):
    if line.startswith('|') and len(c := cells(line)) == (13 if final_columns else 11) and c[0] in rows:
        dps[(c[0], c[1])] = (i, c[2:])

for idx, (title, py_rows) in enumerate(rows.items(), 1):
    start = docs.index(f'## Weapon {idx}. {title}')
    end = next(i for i in range(start+1, len(docs)) if docs[i].startswith('## '))
    data = [(line, cells(docs[line-1])) for line in range(start+1, end+1) if re.match(r'^\| (?:Rank [1-5]|Evolved) \|', docs[line-1])]
    assert len(data) == 12
    for (m_line, m), (p_line, p) in zip(data[:6], py_rows):
        for name, mark in zip(keys[idx-1].split(), m[1:]):
            gross['base'] += 1
            if scalar(mark) != p.get(name):
                print(f'base md:{m_line} py:{p_line} {title} {m[0]} {name}: {mark} vs {p.get(name)}')
    for (m_line, m), rank in zip(data[6:], ('r1','r2','r3','r4','r5','evolved')):
        p_line, p = dps[title,rank]
        for j, (a,b) in enumerate(zip(m[1:], p), 1):
            gross['results'] += 1
            if a.replace(' %','').replace('`','') != b.replace('`',''):
                print(f'result md:{m_line} output:{p_line} {title} {rank} column {j}: {a} vs {b}')

for category, label, widths in [('fusions','| Fusion | One target',12 if final_columns else 10), ('screen','| Weapon | What counts',5)]:
    subseq = lambda ls, i: [(j+1,cells(ls[j])) for j in range(i+2,len(ls)) if ls[j].startswith('| ') and len(cells(ls[j]))==widths]
    mi = next(i for i,l in enumerate(docs) if l.startswith(label))
    pi = next(i for i,l in enumerate(output) if l.startswith(label))
    expected_count = 6 if category == 'fusions' else 18
    for (ml,m),(pl,p) in zip(subseq(docs,mi)[:expected_count],subseq(output,pi)[:expected_count]):
        gross[category] += len(m)-1
        if [v.replace('`','').replace(' %','') for v in m] != [v.replace('`','').replace(' %','') for v in p]:
            print(f'{category} md:{ml} output:{pl}: {m} vs {p}')
print(gross)
