# Builds events.tsv from rows.txt and checks it. Run: python3 gen.py
import sys, re
COLS = ['row','group','event','plan_ref','when','how_often','plan_says_sound','sounds_like','length_s','loop','variants','tier','shares_cue_with','members','old_cue','note']
OFTEN = ['constant','many per second','per second','per minute','per run','rare']
HIS = ['"They' + chr(39) + 're a choice"']
rows = []
cur = None
for line in open('rows.txt', encoding='utf-8'):
    line = line.rstrip('\n')
    if line.startswith('#') or not line.strip():
        continue
    if line == '==':
        cur = {'group': 'U'}
        rows.append(cur)
        continue
    k, _, v = line.partition(':')
    cur[k.strip()] = v.strip()
bad = []
for i, r in enumerate(rows, 1):
    r['row'] = str(i)
    for c in COLS:
        if c not in r:
            bad.append('row %d lacks %s' % (i, c))
            r[c] = ''
        v = r[c]
        if '\t' in v or '\n' in v:
            bad.append('row %d %s has a tab or line break' % (i, c))
        if any(ord(ch) > 126 or ord(ch) < 32 for ch in v):
            bad.append('row %d %s is not plain ASCII' % (i, c))
        w = v
        for h in HIS:
            w = w.replace(h, '')
        if chr(34) in w:
            bad.append('row %d %s has a double quote that is not his words' % (i, c))
    if r['how_often'] not in OFTEN: bad.append('row %d how_often' % i)
    if r['loop'] not in ('loop', 'one-shot'): bad.append('row %d loop' % i)
    if r['tier'] not in ('must', 'should', 'could'): bad.append('row %d tier' % i)
    if r['variants'] not in ('1', '2', '3'): bad.append('row %d variants' % i)
    try: float(r['length_s'])
    except ValueError: bad.append('row %d length_s' % i)
    if not (r['plan_says_sound'] == 'no' or r['plan_says_sound'].startswith('yes `')): bad.append('row %d plan_says_sound' % i)
    if not r['note'].startswith('Version: '): bad.append('row %d note has no version' % i)
n = len(rows)
for r in rows:
    for s in [x.strip() for x in r['shares_cue_with'].split(';') if x.strip()]:
        if not s.isdigit() or not 1 <= int(s) <= n or s == r['row']:
            bad.append('row %s shares with %s' % (r['row'], s))
        elif r['row'] not in [x.strip() for x in rows[int(s) - 1]['shares_cue_with'].split(';')]:
            bad.append('row %s shares with %s but not back' % (r['row'], s))
with open('events.tsv', 'w', encoding='utf-8', newline='\n') as f:
    f.write('\t'.join(COLS) + '\n')
    for r in rows:
        f.write('\t'.join(r[c] for c in COLS) + '\n')
print('rows written:', n)
print('faults:', len(bad))
for b in bad[:40]:
    print(' ', b[:200])
sys.exit(1 if bad else 0)
