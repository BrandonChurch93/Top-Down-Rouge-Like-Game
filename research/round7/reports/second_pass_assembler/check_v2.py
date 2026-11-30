#!/usr/bin/env python3
"""Checks on fixes_v2.json. Prints PASS or FAIL per check; exit code 1 on any FAIL."""
import json, os, re, sys, collections
HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(HERE, 'fixes_v2.json')))
L = json.load(open('/tmp/LANDED_11.json'))
LPICS = {p['pic'] for p in L['pictures']}
SHOWN = {p['pic']: p for p in L['pictures'] if p.get('shown')}
KEYS = ['pic', 'take', 'tile', 'group', 'verdict_now', 'route', 'next', 'test', 'proof', 'why', 'after', 'wave', 'flag']
ROUTES = {'by code', 'join', 'generator edit', 'generator new', 're-test', 'stands', 'compose', 'build check', 'waits'}
GROUPS = {'bodies', 'strips', 'plates and marks', 'cues', 'screens'}
fails = 0
def check(name, bad, note=''):
    global fails
    ok = not bad
    if not ok:
        fails += 1
    print('%s  %s%s' % ('PASS' if ok else 'FAIL', name, (' ' + note) if note else ''))
    for b in bad[:40]:
        print('      ', b)

print('rows:', len(R))
check('1. every row has exactly the 13 keys', [r['pic'] for r in R if list(r.keys()) != KEYS])
check('2. route is one of the nine', [(r['pic'], r['route']) for r in R if r['route'] not in ROUTES])
check('3. group is one of the five', [(r['pic'], r['group']) for r in R if r['group'] not in GROUPS])

notin = [r for r in R if r['pic'] not in LPICS]
unexplained = [r['pic'] for r in notin if 'not in LANDED_11' not in r['flag']]
check('4. every pic is in /tmp/LANDED_11.json, or its flag says why not', unexplained,
      '(%d rows are pictures to be made: %s)' % (len(notin), ', '.join(r['pic'] for r in notin)))
check('5. take and verdict_now equal the shown take in LANDED_11',
      [(r['pic'], r['take'], r['verdict_now']) for r in R if r['pic'] in SHOWN and (r['take'] != SHOWN[r['pic']]['take'] or r['verdict_now'] != SHOWN[r['pic']]['verdict'])])

pics = {r['pic'] for r in R}
wave_of = collections.defaultdict(list)
for r in R:
    wave_of[r['pic']].append(r['wave'])
bad_after, bad_wave = [], []
for r in R:
    deps = [d.strip() for d in r['after'].split(',') if d.strip()]
    for d in deps:
        if d not in pics:
            bad_after.append((r['pic'], 'waits on', d))
        elif r['wave'] != 5 and r['wave'] <= min(wave_of[d]):
            bad_wave.append((r['pic'], r['wave'], 'not after', d, min(wave_of[d])))
    if r['route'] == 'waits' and not deps:
        bad_after.append((r['pic'], 'route waits but after is empty'))
    if r['wave'] in (3, 4) and not deps:
        bad_wave.append((r['pic'], r['wave'], 'has no after'))
    if r['wave'] in (1, 2) and deps:
        bad_wave.append((r['pic'], r['wave'], 'has after', r['after']))
check('6. no row waits on a row that is not there', bad_after)
check('7. a row that waits is in a later wave than the row it waits on; waves 3 and 4 name a row', bad_wave)

GEN = ('generator edit', 'generator new')
check('8. wave 1 holds no generator route; wave 2 holds only generator routes; wave 5 is compose and only compose',
      [(r['pic'], r['route'], r['wave']) for r in R if (r['wave'] == 1 and r['route'] in GEN) or (r['wave'] == 2 and r['route'] not in GEN)
       or ((r['wave'] == 5) != (r['route'] == 'compose')) or r['wave'] not in (1, 2, 3, 4, 5)])
check('9. no empty next, test or why', [(r['pic'], k) for r in R for k in ('next', 'test', 'why') if not str(r[k]).strip()])
check('10. no empty proof', [r['pic'] for r in R if not str(r['proof']).strip()])
cnt = collections.Counter(r['pic'] for r in R)
dups = [p for p, c in cnt.items() if c > 1]
check('11. no picture has two rows unless every such row says "two faults" in flag',
      [p for p in dups if not all('two faults' in r['flag'] for r in R if r['pic'] == p)],
      '(pictures with two rows: %s)' % (', '.join(dups) or 'none'))
check('12. every why cites a ruling (LR number, LR-B, LR-S, LR-U) or a question of the decisions file',
      [r['pic'] for r in R if not re.search(r'LR\d{2,3}|LR-[BSU]\d+|[Qq]uestion \d+|Decisions file', r['why'])])
old = {r['pic'] for r in json.load(open(os.path.join(HERE, 'fixes.json')))}
check('13. all 135 rows of the first file are here', sorted(old - pics))
new = set()
for f in ('faults_strips_a', 'faults_screens_a', 'faults_screens_b'):
    for line in open(os.path.join(HERE, '..', f, 'faults_new.jsonl')):
        if line.strip():
            new.add(re.sub(r'\s+take\s+\d+$', '', json.loads(line)['pic']))
check('14. all 46 pictures diagnosed since are here', sorted(new - pics), '(%d found in the three files)' % len(new))
check('15. no screen fault goes to the generator as a whole screen',
      [(r['pic'], r['route']) for r in R if r['group'] == 'screens' and r['route'] in GEN])
check('16. a row whose verdict_now is pass says why it is here (verdict change, tie, needs ruling, re-test of a shown pass)',
      [r['pic'] for r in R if r['verdict_now'] == 'pass' and not re.search(r'verdict change|tie|needs ruling|re-test of a shown pass', r['flag'])])
check('17. the words "not to scale" are never asked for', [r['pic'] for r in R if 'not to scale' in r['next'] and 'No picture carries' not in r['next']])
print()
print('needs ruling:', [r['pic'] for r in R if 'needs ruling' in r['flag']])
print('needs check :', [r['pic'] for r in R if 'needs check' in r['flag']])
print('FAILS:', fails)
sys.exit(1 if fails else 0)
