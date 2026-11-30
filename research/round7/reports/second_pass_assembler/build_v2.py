#!/usr/bin/env python3
"""Build fixes_v2.json under the lead's DECISIONS-SECOND-PASS.md.
Reads only outside this folder; writes fixes_v2.json in this folder.
The rows are written in part files, run in one shared namespace:
  v2_part_bodies.py, v2_part_strips.py, v2_part_screens.py,
  then v2_part_rulings.py (the lead's RULINGS-ON-REPORTS.md, R1 to R4, written over the first build)
"""
import json, re, os

HERE = os.path.dirname(os.path.abspath(__file__))
R7 = os.path.dirname(HERE)
LANDED = json.load(open('/tmp/LANDED_11.json'))
SHOWN = {p['pic']: p for p in LANDED['pictures'] if p.get('shown')}
OLD = {r['pic']: r for r in json.load(open(os.path.join(HERE, 'fixes.json')))}
NEW = {}
for folder in ('faults_strips_a', 'faults_screens_a', 'faults_screens_b'):
    for line in open(os.path.join(R7, folder, 'faults_new.jsonl')):
        if line.strip():
            r = json.loads(line)
            r['source'] = folder
            r['pic'] = re.sub(r'\s+take\s+\d+$', '', r['pic'])
            NEW[r['pic']] = r
ENT = json.load(open('/home/user/workspace/tdr_r6/references/ROUND6-ENTRIES.json'))
FOLLOWS = {}
for e in ENT:
    FOLLOWS.setdefault(e['new'], e.get('follows') or '')

ROWS = []


def clean(s):
    return re.sub(r'\s+', ' ', str(s or '')).strip()


def rec(pic):
    """What the record says about the fault, with its source."""
    r = OLD.get(pic) or NEW.get(pic)
    if r:
        return 'Fault as recorded: %s (%s; source %s).' % (clean(r.get('fault')), clean(r.get('checked'))[:260], r.get('source'))
    if pic in SHOWN and SHOWN[pic].get('faults'):
        return 'Fault as recorded: %s (STATED, LANDED_11).' % clean('; '.join(f.get('what', '') for f in SHOWN[pic]['faults']))[:300]
    return ''


def cause(pic):
    r = OLD.get(pic) or NEW.get(pic)
    return ('Cause (helper): ' + clean(r.get('why'))[:420]) if r and r.get('why') else ''


def row(pic, group, route, next, test, proof, why, after='', wave=1, flag=''):
    p = SHOWN.get(pic)
    if p:
        take, tile, verdict = p['take'], p['tile'], p['verdict']
    else:
        take, tile, verdict = None, pic.split('_')[0], 'not made'
        note = "not in LANDED_11: a picture to be made; the name is the lead's to give"
        flag = (flag + '; ' + note) if flag else note
    why_full = ' '.join(x for x in (clean(why), rec(pic), cause(pic)) if x)
    ROWS.append(dict(pic=pic, take=take, tile=tile, group=group, verdict_now=verdict, route=route,
                     next=clean(next), test=clean(test), proof=clean(proof), why=why_full,
                     after=after, wave=wave, flag=clean(flag)))


B, S, PM, C, U = 'bodies', 'strips', 'plates and marks', 'cues', 'screens'
PROOF_RULE = "LR229 (1) and LR237: the corrected test must still fail the earlier round's picture and pass a by-code dummy."
VC = 'verdict change: pass to work under the ruling named'

NS = globals()
for part in ('v2_part_bodies.py', 'v2_part_strips.py', 'v2_part_screens.py', 'v2_part_rulings.py'):
    exec(compile(open(os.path.join(HERE, part)).read(), part, 'exec'), NS)

KEYS = ['pic', 'take', 'tile', 'group', 'verdict_now', 'route', 'next', 'test', 'proof', 'why', 'after', 'wave', 'flag']
out = [{k: r[k] for k in KEYS} for r in ROWS]
json.dump(out, open(os.path.join(HERE, 'fixes_v2.json'), 'w'), indent=1, ensure_ascii=False)
print(len(out), 'rows written')
