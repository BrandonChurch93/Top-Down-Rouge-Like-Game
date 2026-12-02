#!/usr/bin/env python3
"""Builds events.tsv and map.tsv of the enemy sound reader from rows_a.py, rows_b.py, rows_c.py and roster.json.
Usage: build_events.py [--half 1]   (--half 1 keeps lands LA1 to LA4 only: a first, partial sheet)
Prints counts only. ASCII only."""
import json, os, re, sys, importlib
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
COLS = ['row', 'group', 'event', 'plan_ref', 'when', 'how_often', 'plan_says_sound', 'sounds_like',
        'length_s', 'loop', 'variants', 'tier', 'shares_cue_with', 'members', 'old_cue', 'note']
OFTEN = ['constant', 'many per second', 'per second', 'per minute', 'per run', 'rare']
half1 = '--half' in sys.argv and sys.argv[sys.argv.index('--half') + 1] == '1'
roster = {x['n']: x for x in json.load(open(os.path.join(HERE, 'roster.json'), encoding='utf-8'))}

def name(n):
    return re.sub(r'\s*\(Named Elite \d\)\s*$', '', roster[n]['name']).strip()

rows = []
for mod in ('rows_a', 'rows_b', 'rows_c'):
    if os.path.exists(os.path.join(HERE, mod + '.py')):
        rows += importlib.import_module(mod).ROWS

import rulings
rows = rulings.apply(rows)

def keep(n):
    return (not half1) or roster[n]['land'] in ('LA1', 'LA2', 'LA3', 'LA4')

out = []
for r in rows:
    mem = r.get('members')
    if mem is not None:
        mem = [n for n in mem if keep(n)]
        if not mem:
            continue
    out.append(dict(r, members=mem))
tagrow = {}
for i, r in enumerate(out, 1):
    r['row'] = i
    assert r['tag'] not in tagrow, r['tag']
    tagrow[r['tag']] = i

def clean(s):
    return re.sub(r'\s+', ' ', str(s).replace('\t', ' ')).strip()

faults = []
lines = ['\t'.join(COLS)]
cover = {}
for r in out:
    shares = [str(tagrow[t]) for t in r.get('shares', []) if t in tagrow]
    mem = r['members'] or []
    for n in mem:
        cover.setdefault(n, []).append(r['row'])
    cells = [r['row'], r['group'], r['event'], r['ref'], r['when'], r['often'], r['says'], r['like'],
             r['length'], r['loop'], r['variants'], r['tier'], '; '.join(shares),
             '; '.join(name(n) for n in mem), r.get('old', ''), r.get('note', '')]
    cells = [clean(c) for c in cells]
    line = '\t'.join(cells)
    try:
        line.encode('ascii')
    except UnicodeEncodeError:
        faults.append('row %d not ASCII' % r['row'])
    if '"' in line:
        faults.append('row %d has a double quote' % r['row'])
    if r['often'] not in OFTEN:
        faults.append('row %d how_often %s' % (r['row'], r['often']))
    if r['tier'] not in ('must', 'should', 'could'):
        faults.append('row %d tier' % r['row'])
    if r['loop'] not in ('loop', 'one-shot'):
        faults.append('row %d loop' % r['row'])
    if r['group'] not in ('E', 'L', 'B'):
        faults.append('row %d group' % r['row'])
    if not (r['says'] == 'no' or r['says'].startswith('yes `')):
        faults.append('row %d plan_says_sound' % r['row'])
    float(r['length'])
    # an enemy name stands in members and plan_ref only
    for col in ('event', 'when', 'like', 'note', 'says'):
        for n, x in roster.items():
            nm = name(n)
            if re.search(r'\b' + re.escape(nm) + r'\b', str(r[col])):
                faults.append('row %d: name %s in column %s' % (r['row'], nm, col))
    lines.append(line)
with open(os.path.join(HERE, 'events.tsv'), 'w', encoding='utf-8', newline='') as f:
    f.write('\n'.join(lines) + '\n')

# map.tsv: every roster entry with the rows that name it
want = [n for n in sorted(roster) if keep(n)]
with open(os.path.join(HERE, 'map.tsv'), 'w', encoding='utf-8', newline='') as f:
    f.write('\t'.join(['n', 'land', 'section', 'plan_key', 'name', 'behaviour', 'roster_line', 'rows', 'note']) + '\n')
    for n in want:
        x = roster[n]
        f.write('\t'.join([str(n), x['land'], x['section'], x['key'] or '(to be drawn, no key)', name(n),
                           x['f_behaviour'], str(x['line']), '; '.join(str(v) for v in cover.get(n, [])), rulings.MAPNOTE.get(n, '')]) + '\n')
missing = [n for n in want if n not in cover]
json.dump({'half1': half1, 'rows': len(out), 'entries_wanted': len(want), 'entries_named': len([n for n in want if n in cover]),
           'missing': missing, 'faults': faults, 'roster_total': len(roster)},
          open(os.path.join(HERE, 'build_report.json'), 'w'), indent=1)
print('rows', len(out), '| roster entries named', len([n for n in want if n in cover]), 'of', len(want),
      '| missing', len(missing), '| faults', len(faults), '| half1' if half1 else '| whole sheet')
for fl in faults[:12]:
    print('FAULT', fl)
