#!/usr/bin/env python3
# Counts for events.tsv (rider_sound_reader). Run: python3 counts.py > COUNTS.txt
import io, collections, subprocess
rows = [l.rstrip('\n').split('\t') for l in io.open('events.tsv', encoding='utf-8')]
head, body = rows[0], [dict(zip(rows[0], r)) for r in rows[1:]]
def table(title, col, order):
    c = collections.Counter(r[col] for r in body)
    print(title)
    for k in order:
        if c.get(k): print('  %-16s %d' % (k, c[k]))
    for k in sorted(set(c) - set(order)): print('  %-16s %d (not an allowed value)' % (k, c[k]))
    print('  %-16s %d' % ('total', sum(c.values())))
    print()
print('COUNTS for events.tsv, rider_sound_reader. Made by counts.py at', subprocess.check_output("TZ=America/Boise date '+%-I:%M %p'", shell=True).decode().strip(), 'Mountain Time, Dec 2, 2026.')
print('Every number here is MEASURED by this script from events.tsv.')
print()
print('Rows (sound events): %d' % len(body))
print()
table('Rows by group', 'group', list('MWXELBDPURAS'))
table('Rows by tier', 'tier', ['must', 'should', 'could'])
table('Rows by how_often', 'how_often', ['constant', 'many per second', 'per second', 'per minute', 'per run', 'rare'])
fam = [r for r in body if r['members'].strip()]
names = sum(len([m for m in r['members'].split('; ') if m.strip()]) for r in fam)
print('Family rows (rows with a members cell): %d' % len(fam))
print('Names in all members cells: %d' % names)
print()
share = [r for r in body if r['shares_cue_with'].strip()]
own = [r for r in body if not r['shares_cue_with'].strip()]
print('Rows that share another row\'s cue (no new sound): %d' % len(share))
print('Rows that need a sound of their own: %d' % len(own))
print('Takes asked for on rows with a sound of their own (sum of variants): %d' % sum(int(r['variants']) for r in own))
for t in ['must', 'should', 'could']:
    rs = [r for r in own if r['tier'] == t]
    print('  %-6s rows %3d, takes %3d, seconds for one take of each %6.2f, seconds for all takes %6.2f' % (
        t, len(rs), sum(int(r['variants']) for r in rs), sum(float(r['length_s']) for r in rs), sum(float(r['length_s']) * int(r['variants']) for r in rs)))
print('Loops among rows with a sound of their own: %d' % len([r for r in own if r['loop'] == 'loop']))
print('Rows where the plan itself says sound (plan_says_sound starts with yes): %d' % len([r for r in body if r['plan_says_sound'].startswith('yes')]))
print('Rows with an old_cue from the Nov 27 list: %d' % len([r for r in body if r['old_cue'].strip()]))
print('Rows whose note says they are from another reader\'s ground: %d' % len([r for r in body if 'another reader' in r['note'] or 'ground I may share' in r['note']]))
