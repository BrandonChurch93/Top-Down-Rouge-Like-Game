#!/usr/bin/env python3
"""rulings.py <build> [outdir]: the lead's rulings of 12:40 PM MT, Dec 2, 2026 (mail to sound_coverage_checker),
checked against the build. Own code. Writes rulings.tsv: ruling, test, count, ids, basis. A count is the number of
rows that do NOT follow the ruling, unless the test says otherwise."""
import sys, os, re
from lib import tsv, write_tsv
b = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else b.rstrip('/') + '_out'
cues = tsv(os.path.join(b, 'cues.tsv')); by = {r['id']: r for r in cues}
sm = open(os.path.join(b, 'SOUND.md'), encoding='utf-8').read(); L = sm.split('\n')
rows = []
def add(ruling, test, ids, basis=''):
    rows.append([ruling, test, len(ids), '; '.join(ids[:40]), basis]); print('%4d  %s: %s%s' % (len(ids), ruling, test, (' -> ' + '; '.join(ids[:14])) if ids else ''))
def fnum(x):
    try: return float(x)
    except Exception: return None
# A. tiers
MUST = ['M012', 'B001', 'U001', 'U002', 'R009', 'R021', 'R029']
add('A', 'the seven cues ruled `must` that are not `must` (or not in cues.tsv)', [i + ' (' + (by[i]['tier'] if i in by else 'no row') + ')' for i in MUST if i not in by or by[i]['tier'] != 'must'], 'the lead, 12:40 PM: M012, B001, U001, U002, R009, R021, R029')
# B. tells
fl = tsv(os.path.join(out, 'flags.tsv')) if os.path.exists(os.path.join(out, 'flags.tsv')) else []
short = [r['id'] for r in fl if r['flag'].startswith('tell sound under 0.6')]
add('B', 'tell sounds under 0.6 of their tell whose plays_when does not say the rest is silent', [i for i in short if not re.search(r'silen|quiet on purpose|no sound (after|for the rest)|plays fill the tell', by[i]['plays_when'], re.I)], 'the lead: `plays_when` says the rest is silent on purpose; short rows: ' + ', '.join(short))
b308 = by.get('B308')
add('B', 'B308 does not say three plays that fill the tell', [] if b308 and re.search(r'three times|three plays|played 3 times', b308['plays_when'], re.I) else ['B308'], b308['plays_when'][:200] if b308 else '')
# C. the Music slider
HORNS = ['S%03d' % i for i in range(9, 18)]; STING = ['S019', 'S022', 'S023', 'S025', 'S030', 'S031']
i57 = next((i for i, l in enumerate(L) if re.match(r'#+ 5\.7\b', l)), None)
sec57 = ''
if i57 is not None:
    j = next((k for k in range(i57 + 1, len(L)) if re.match(r'#+ ', L[k])), len(L)); sec57 = '\n'.join(L[i57:j])
def said(i, word):   # the sentence of 5.7 that names the id (or a range that holds it) also says `word`
    n = int(i[1:])
    for sent in re.split(r'(?<=[.])\s+', sec57):
        ids = set(re.findall(r'\b[A-Z]\d{3}\b', sent))
        for a, z in re.findall(r'\b([A-Z]\d{3}) to ([A-Z]\d{3})\b', sent):
            if a[0] == z[0] == i[0] and int(a[1:]) <= n <= int(z[1:]): ids.add(i)
        if i in ids and re.search(word, sent): return True
    return False
add('C', 'war horns and warning drum (S009 to S017) that 5.7 does not put on Effects volume', [i for i in HORNS if not said(i, r'Effects volume')], '5.7 of SOUND.md, read by sentence')
add('C', 'the six stingers that 5.7 does not put on Music volume', [i for i in STING if not said(i, r'Music volume|music line')], '5.7 of SOUND.md, read by sentence')
mus = set(r['id'] for r in tsv(os.path.join(b, 'music.tsv'))) if os.path.exists(os.path.join(b, 'music.tsv')) else set()
add('C', 'the six stingers that are not rows of music.tsv (the music line)', [i for i in STING if i not in mus], 'music.tsv of the build has %d rows' % len(mus))
add('C', 'war horns and warning drum that are rows of music.tsv', [i for i in HORNS if i in mus], '')
for i, want in (('D076', r'\btone\b'), ('D142', r'voices'), ('D149', r'voices'), ('D156', r'voices'), ('D160', r'voices')):
    r = by.get(i)
    add('C', '%s: the description does not say %s' % (i, 'a tone' if i == 'D076' else 'many voices on one held note'), [] if r and re.search(want, r['sounds_like'], re.I) and (i == 'D076' or re.search(r'held note|one (low |short |deep )?note|single note', r['sounds_like'], re.I)) else [i], (r['sounds_like'][:220] if r else 'no row'))
longer = [r['id'] for r in fl if r['flag'].startswith('tell sound longer')]
# and the rows whose own moment says the one file runs from the tell on into the strike (no tell time need stand in the row)
for r in cues:
    if r['id'] not in longer and re.search(r'tell|warning', r['plays_when'], re.I) and re.search(r'carries on|runs on|into (its|the) strike|rising into|over the start|and the strike,|in all$', r['plays_when'], re.I): longer.append(r['id'])
longer.sort()
add('B', 'tell sounds that run past their tell into the strike, by the flag list or by their own moment', longer, 'ruling B: `never longer than the tell`')
i112b = next((i for i, l in enumerate(L) if re.match(r'#+ 11\.2\b', l)), None)
sec112 = '\n'.join(L[i112b:i112b + 40]) if i112b is not None else ''
i54 = next((i for i, l in enumerate(L) if re.match(r'#+ 5\.4\b', l)), None)
sec54 = '\n'.join(L[i54:next((k for k in range(i54 + 1, len(L)) if re.match(r'#+ ', L[k])), len(L))]) if i54 is not None else ''
add('B', 'of them, rows that neither 5.4 nor 11.2 names', [i for i in longer if i not in sec112 and i not in sec54 and not any(by[i]['name'].split(' (')[0] in w for w in re.findall(r'.{0,120}longer than', sec112 + chr(10) + sec54))], '5.4 has the rule `never longer than its tell`; 11.2 names the rows that break it')
# the stingers: each has an effect beside it that a player with Music at 0 still hears
mrows = tsv(os.path.join(b, 'music.tsv')) if os.path.exists(os.path.join(b, 'music.tsv')) else []
bad = []
for r in mrows:
    if r.get('kind') == 'stinger':
        ids = re.findall(r'\b[A-Z]\d{3}\b', r.get('beside', ''))
        if not ids or any(i not in by or i in mus or by[i]['tier'] != 'must' for i in ids): bad.append(r['id'])
add('C', 'stingers of music.tsv with no effect beside them, or whose effect is not a `must` effect row of cues.tsv', bad, 'music.tsv, columns kind and beside; stingers: ' + ', '.join(r['id'] for r in mrows if r.get('kind') == 'stinger'))
eff = [r for r in cues if r['id'] not in mus]
have = '%s effects in %s takes, %d tracks and %d stingers' % (format(len(eff), ','), format(sum(int(r['takes']) for r in eff), ','), sum(1 for r in mrows if r.get('kind') == 'track'), sum(1 for r in mrows if r.get('kind') == 'stinger'))
m = re.search(r'MEASURED by script\): ([\d,]+) sounds in ([\d,]+) takes, and (\d+) music tracks(?: (?:and|with) (\d+) stingers)?', sm)
saidn = ('%s effects in %s takes, %s tracks and %s stingers' % (m.group(1), m.group(2), m.group(3), m.group(4) or '0')) if m else 'not found'
if mrows and 'kind' in mrows[0]: add('C', 'the count of the list in SOUND.md section 1 differs from cues.tsv and music.tsv (1 = yes)', [] if saidn == have else ['text: ' + saidn + '; files: ' + have], 'files: ' + have)
# D. W026, W027 stay as the gap of 11.2 point 3
i112 = next((i for i, l in enumerate(L) if re.match(r'#+ 11\.2\b', l)), None)
p3 = next((l for l in L[i112:] if l.startswith('3. ')), '') if i112 is not None else ''
add('D', 'W026 or W027 gone from cues.tsv, or 11.2 point 3 no longer names the gap (the lance couched, the Bulwark)', [i for i in ('W026', 'W027') if i not in by] + ([] if re.search(r'lance couched', p3) and re.search(r'Bulwark', p3) else ['11.2 point 3']), p3[:200])
# 11.2 point 12 closes
p12 = next((l for l in L[i112:] if l.startswith('12. ')), '') if i112 is not None else ''
add('B', '11.2 point 12 still puts the question to the lead (1 = yes)', ['11.2 point 12'] if re.search(r'put to Project Planner|UNKNOWN whether a tell sound must', p12) else [], p12[:260])
write_tsv(os.path.join(out, 'rulings.tsv'), ['ruling', 'test', 'count', 'ids', 'basis'], rows)
