#!/usr/bin/env python3
"""Compare printed final tables, then independently calculate from the printed inputs. Never runs model code."""
from decimal import Decimal as D
from ast import literal_eval
from math import sqrt
from pathlib import Path
import re

OUT = Path(__file__).resolve().parents[3] / 'game-plan'
doc = (OUT / 'BALANCE.md').read_text().splitlines()
cap = (OUT / 'model/balance_model_output.txt').read_text().splitlines()


def cells(s):
    return tuple(c.strip() for c in s.strip().strip('|').split('|'))


def rows(lines, start):
    j = next(i for i, s in enumerate(lines) if s.startswith(start)) + 2
    end = next((i for i in range(j, len(lines)) if not lines[i].startswith('|')), len(lines))
    return j + 1, list(map(cells, lines[j:end]))


def integers(s):
    return [int(n.replace(',', '')) for n in re.findall(r'\d+(?:,\d{3})*', s)]


headers = {
    'campaign': '| Land | Ranks on arrival | L1',
    'asked cells': '| Land | Level | Rider | Ranks',
    'player level': '| Cell | 0:00',
    'HUD kills': '| Cell | 1:00',
    'lords': '| Land | No upgrades | Expected (ranks',
    'no Revive': '| Land | L5 | L6',
    'Revive in ranks': '| Land | +15,000',
    'end points': '| Land | Lord level: waves',
    'opening bonus': '| Land | Boss, bonus',
    'helper healing': '| Land | Rider | Boss fights',
    'defeat pay': '| Defeat at | Runs alive',
    'gold flow': '| Land end | Gold banked',
    'kind budgets': '| Kind | Per target r1 | r2',
}

tables = {}
total = 0
for name, header in headers.items():
    dl, dr = rows(doc, header)
    cl, cr = rows(cap, header)
    diffs = [(dl+i, cl+i, a, b) for i, (a, b) in enumerate(zip(dr, cr)) if a != b]
    total += len(cr)
    print(name, len(cr), 'rows', 'match' if len(cr) == len(dr) and not diffs else diffs)
    tables[name] = cr
print('Total compared',total)
sample_header = "Checked samples for the screens (fixed seeds; Borderland Keep; gold rounded down per line as the exact rules' G3 says):"
def section(lines, start, end):
    i = next(i for i,s in enumerate(lines) if s.startswith(start))
    j = next(j for j in range(i+1, len(lines)) if lines[j].startswith(end))
    return [s.strip().removeprefix('- ') for s in lines[i+1:j] if s.strip()]
# Changed by Project Planner after the audit: BALANCE.md gained one sentence of explanation in this section
# (it says the weapon names in the samples are stand-ins). It is not a modelled line, so it is left out here.
doc_samples = [s for s in section(doc,sample_header,'### The opening minute') if not s.startswith('The weapon names in these samples are model stand-ins')]
assert doc_samples == section(cap,sample_header,'Opening minute, land')
assert next(x for x in doc if x.startswith('Opening minute, land')).rstrip('.') == cap[164].rstrip('.')
assert next(x for x in doc if x.startswith('First chest, same runs')).replace(' (D45)', '').rstrip('.') == cap[165].replace(' (D45)', '').rstrip('.')

print('Shares from campaign: attempts', sum(D(r[-3]) for r in tables['campaign']),
      'hours', sum(D(r[-1]) for r in tables['campaign']))
previous = 0
for r in tables['campaign']:
    balanced = integers(r[-2])[0]
    print('Land', r[0], 'late level mean of displayed rates', sum(map(int, r[6:11])) / 5,
          'gold per attempt', round((balanced-previous)/float(r[-3])))
    previous = balanced

print('Lords: exact number of clearing seeds, normal CI, and decision')
for r in tables['lords']:
    won = round(float(r[2].split('%')[0]) * 6)
    p = won / 600
    d = 1.96 * sqrt(p * (1-p) / 600)
    ci = (f'{(p-d)*100:.1f}', f'{(p+d)*100:.1f}')
    assert f'{ci[0]} to {ci[1]}%' == r[3]
    status = 'met' if .25 <= p <= .50 else 'at edge' if p-d <= .50 and p+d >= .25 else 'not met'
    kills, target = integers(r[-1]); assert abs(kills - target) <= 15
    print(r[0], won, ci, status, f'kill time {kills-target:+} s')

prices = next(l for l in cap if l.startswith('Bases:'))
weights = list(map(D, ('0.2', '2.0', '3.0', '4.2', '5.6')))
bases = integers(prices)
rank_rows = [[int(b*w) for w in weights] for b in bases]
rank_prices = next(l for l in cap if l.startswith('Upgrade rank prices')).split('kind: ')[1]
assert [p for r in rank_rows for p in r] == integers(rank_prices)
md_prices = rows(doc, '| Kind | Per rank | Full')[1][:-1]
assert [integers(r[4]) for r in md_prices] == rank_rows
rank_total = sum(map(sum, rank_rows)); all_price = rank_total + 27000 + 33250
assert (rank_total, all_price, previous - all_price) == (169500, 229750, 44613)
print('Fifty price rows and gold total', rank_total, all_price, 'surplus', previous - all_price)
print('Defeat pay: strict-cheaper kinds versus actual affordable kinds')
for row in tables['defeat pay']:
    lo = integers(row[2])[0]
    strict = sum(r[0] < lo for r in rank_rows)
    assert strict == int(row[-1])
    print(row[0], lo, strict, sum(r[0] <= lo for r in rank_rows))

for r in tables['gold flow']:
    banked, ranks_spent, ranks, unallocated = (integers(e)[0] for e in r[1:])
    assert banked - ranks_spent == unallocated
    if 1 <= ranks <= 50:
        print('Gold flow', r[0], unallocated, 'gross nonrank; less Revive if owned', unallocated - (15000 if int(r[0]) >= 3 else 0))

print('XP first four costs from written curve:',[8 + 10*(n-1) + (6*(n-1)**2)//10 for n in range(1,5)])
print('Two-boss last boss, base HP:', D('2200')*D('1.5')*D('1.35'))
print('Land 8 first-clear premium removed:', 4239-200*(1+D('.25')*7))
print('Loss settlement fixture', int(D('.75') * 535) + 2 * 25 + 10)
print('First chest elapsed setbacks after encounter arrival:', 109-90, 126-90, 167-90)
print('Kills from minute 9 to 10 in first regular cell', 4374-3645)
print('Rider level gained from minute 1 to 2 in first regular cell', 7-4)
print('LA4 no-Revive means from rounded cells', [sum(integers(x)[i] for x in tables['no Revive'][0][1:6])/5 for i in range(2)])
print('LA4 extra gold after replacing Revive price', 45000-15000, 90000-15000)
print('Lord-end outcomes rounded to 100% in land 2',sum(integers(tables['end points'][1][1])))
print('LA1 opening-bonus savings boss/lord:',54-49,144-125)
print('Helper cap:', 60*(D('.25')+D('.15')), '29/24 from printed rounded damage only',29/24)
print('Sweep DPS at r1 and evolved:', 9*3, 9*D('4.5')*3*D('1.3'), 'model boss', 9*D('.9'), 9*D('4.5')*D('.9'))

print('Direct named setting values in the written owner rows compared against the frozen capture')
aliases = dict(safety_after_hit_s='SAFETY_TIME_S', topup_share_per_s='TOPUP_SHARE',
               weapon_rank_mult='RANK_MULT', weapon_evolved_mult='EVOLVED_MULT', weapon_evolved_targets='EVOLVED_TARGETS',
               gold_kept_on_death='DEFEAT_KEEP')
values = {m[1]: literal_eval(m[2]) for l in cap if (m:=re.fullmatch(r'  ([A-Z][A-Z_0-9]+) = (.+)',l))}
matched = set()
for dl in doc[doc.index('## 11. Every setting'):]:
    if not dl.startswith('| `'):
        continue
    cs = cells(dl)
    if len(cs) < 3:
        continue
    names = re.findall(r'`([a-z][a-z_0-9]+)`', cs[0])
    vals = cs[1].split(', ')
    if not names or not all(re.fullmatch(r'\d+(?:\.\d+)?', v) for v in vals):
        continue
    if len(names) == 1:
        key = aliases.get(names[0], names[0].upper())
        if key in values:
            want = tuple(map(float, vals)) if len(vals)>1 else float(vals[0])
            assert values[key] == want, (key, values[key], want)
            matched.add(key)
    elif len(names) == len(vals):
        for k,v in zip(names,vals):
            key = aliases.get(k, k.upper())
            if key in values:
                assert values[key] == float(v), (key, values[key], v)
                matched.add(key)
print(len(matched), 'numeric settings matched; grouped, embedded and renamed phrases need spot checks')
