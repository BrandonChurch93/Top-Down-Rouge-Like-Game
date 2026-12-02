#!/usr/bin/env python3
"""Writes COUNTS.txt from events.tsv, map.tsv and build_report.json. Prints counts only."""
import csv, json, os, subprocess
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(open(os.path.join(HERE, 'events.tsv'), encoding='utf-8', newline=''), delimiter='\t', quoting=csv.QUOTE_NONE))
mp = list(csv.DictReader(open(os.path.join(HERE, 'map.tsv'), encoding='utf-8', newline=''), delimiter='\t', quoting=csv.QUOTE_NONE))
rep = json.load(open(os.path.join(HERE, 'build_report.json')))
now = subprocess.run(['date', '+%-I:%M %p'], env={'TZ': 'America/Boise', 'PATH': os.environ['PATH']}, capture_output=True, text=True).stdout.strip()
def mem(r):
    return [m.strip() for m in r['members'].split(';') if m.strip()]
L = []
L.append('COUNTS for events.tsv of enemy_sound_reader. MEASURED by count_events.py at %s Mountain Time, Dec 2, 2026.' % now)
L.append('state: %s' % ('FIRST HALF ONLY, lands LA1 to LA4; the second half is not in yet' if rep['half1'] else 'whole sheet, lands LA1 to LA8'))
L.append('rows: %d' % len(rows))
def block(title, key, order=None):
    c = Counter(r[key] for r in rows)
    L.append(title)
    for k in (order or sorted(c)):
        if k in c:
            L.append('  %s: %d' % (k, c[k]))
block('rows by group:', 'group', ['E', 'L', 'B'])
block('rows by tier:', 'tier', ['must', 'should', 'could'])
block('rows by how_often:', 'how_often', ['constant', 'many per second', 'per second', 'per minute', 'per run', 'rare'])
block('rows by loop:', 'loop', ['loop', 'one-shot'])
block('rows by variants:', 'variants')
L.append('takes if every row were its own sound (sum of variants): %d' % sum(int(r['variants']) for r in rows))
L.append('rows that name another row in shares_cue_with: %d' % sum(1 for r in rows if r['shares_cue_with'].strip()))
L.append('rows where the plan gives the sound in words (plan_says_sound yes): %d' % sum(1 for r in rows if r['plan_says_sound'].startswith('yes')))
L.append('rows with an old cue of the Nov 27 list: %d' % sum(1 for r in rows if r['old_cue'].strip()))
L.append('family rows (more than one name in members): %d' % sum(1 for r in rows if len(mem(r)) > 1))
L.append('rows with exactly one name in members: %d' % sum(1 for r in rows if len(mem(r)) == 1))
L.append('rows with an empty members cell (a sound for all bodies, or a card of an elite or giant form): %d' % sum(1 for r in rows if not mem(r)))
L.append('names in all members cells (each cell counted, repeats across rows included): %d' % sum(len(mem(r)) for r in rows))
named = [m for m in mp if m['rows'].strip()]
L.append('roster entries in roster.json (ENEMIES-rosters.md, numbered headings under the eight lands): %d' % rep['roster_total'])
L.append('roster entries this state of the sheet must name: %d' % len(mp))
L.append('roster entries named in at least one members cell: %d of %d' % (len(named), len(mp)))
L.append('  of them regular enemies: %d of %d' % (sum(1 for m in named if m['section'] == 'regular'), sum(1 for m in mp if m['section'] == 'regular')))
L.append('  of them named elites (body sounds only): %d of %d' % (sum(1 for m in named if m['section'] == 'elite'), sum(1 for m in mp if m['section'] == 'elite')))
L.append('roster entries not named anywhere: %d' % (len(mp) - len(named)))
c = Counter(m['land'] for m in named)
L.append('named entries by land: ' + ', '.join('%s %d' % (k, c[k]) for k in sorted(c)))
few = [m for m in mp if m['section'] == 'regular' and len([x for x in m['rows'].split(';') if x.strip()]) < 3]
L.append('regular enemies named in fewer than 3 rows (struck, falls and at least one attack row expected): %d' % len(few))
L.append('rows per regular enemy: least %d, most %d' % (min(len(m['rows'].split(';')) for m in mp if m['section'] == 'regular'), max(len(m['rows'].split(';')) for m in mp if m['section'] == 'regular')))
L.append('build faults (format checks of build_events.py): %d' % len(rep['faults']))
open(os.path.join(HERE, 'COUNTS.txt'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print('\n'.join(L))
