#!/usr/bin/env python3
# Checks events.tsv: 16 columns, allowed values, ASCII, and that words in code marks are found in the plan files read.
import io, re, sys
PLAN = '/tmp/lead_cite/tree/game-plan/'
FILES = ['GAME-PLAN-systems.md', 'GAME-PLAN-exact-rules.md', 'BALANCE-feel.md', 'BALANCE-build.md', 'SPINE.md']
text = {f: io.open(PLAN + f, encoding='utf-8').read() for f in FILES}
other = io.open('/tmp/dk_integrate/research/round2/sound_asset_list.md', encoding='utf-8').read() + io.open(PLAN + 'BALANCE.md', encoding='utf-8').read()
rows = [l.rstrip('\n').split('\t') for l in io.open('events.tsv', encoding='utf-8')]
head, body = rows[0], rows[1:]
bad = 0
OFTEN = {'constant', 'many per second', 'per second', 'per minute', 'per run', 'rare'}
GROUPS = set('MWXELBDPURAS')
for r in body:
    if len(r) != 16: print('COLS', r[0], len(r)); bad += 1; continue
    d = dict(zip(head, r))
    if d['group'] not in GROUPS: print('GROUP', r[0]); bad += 1
    if d['how_often'] not in OFTEN: print('OFTEN', r[0], d['how_often']); bad += 1
    if d['loop'] not in ('loop', 'one-shot'): print('LOOP', r[0]); bad += 1
    if d['variants'] not in ('1', '2', '3'): print('VAR', r[0]); bad += 1
    if d['tier'] not in ('must', 'should', 'could'): print('TIER', r[0]); bad += 1
    try: float(d['length_s'])
    except ValueError: print('LEN', r[0]); bad += 1
    if not (d['plan_says_sound'] == 'no' or d['plan_says_sound'].startswith('yes `')): print('SAYS', r[0]); bad += 1
    for s in d['shares_cue_with'].split('; '):
        if s and not (s.isdigit() and 1 <= int(s) <= len(body) and s != d['row']): print('SHARE', r[0], s); bad += 1
    if any(x in d['sounds_like'] + d['note'] for x in ['\u2014', '\u2013']): print('DASH', r[0]); bad += 1
    for cell in ('plan_says_sound', 'when', 'note', 'plan_ref'):
        for q in re.findall(r'`([^`]+)`', d[cell]):
            if any(q in t for t in text.values()): continue
            where = 'other file' if q in other else 'NOT FOUND'
            print('QUOTE', r[0], cell, where, q[:70]); bad += (where == 'NOT FOUND')
    for m in re.findall(r'rows? (\d+)', d['note'] + d['when'] + d['sounds_like']):
        if not 1 <= int(m) <= len(body): print('ROWREF', r[0], m); bad += 1
print('rows', len(body), 'problems', bad)
