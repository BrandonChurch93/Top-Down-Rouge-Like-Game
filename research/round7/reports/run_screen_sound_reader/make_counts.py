#!/usr/bin/env python3
# Counts for events.tsv and the checks the sheet asks for. Run: python3 make_counts.py > COUNTS.txt
import csv, re, collections, subprocess, os
rows = list(csv.DictReader(open('events.tsv', encoding='ascii'), delimiter='\t', quoting=csv.QUOTE_NONE))
raw = open('events.tsv', 'rb').read()
P = print
P('COUNTS for events.tsv (run screens reader, groups U and R). Every figure below is MEASURED by make_counts.py.')
P('Made at', subprocess.run(['date', '+%-I:%M %p'], env=dict(os.environ, TZ='America/Boise'), capture_output=True, text=True).stdout.strip(), 'Mountain Time, Dec 2, 2026')
P('rows:', len(rows))
P('columns in every row:', sorted({len(l.split('\t')) for l in raw.decode().strip().split('\n')}))
for col in ('group', 'tier', 'how_often', 'loop'):
    c = collections.Counter(r[col] for r in rows)
    P('by ' + col + ':', ', '.join('%s %d' % kv for kv in sorted(c.items())))
c = collections.Counter((r['group'], r['tier']) for r in rows)
P('by group and tier:', ', '.join('%s %s %d' % (g, t, n) for (g, t), n in sorted(c.items())))
fam = [r for r in rows if r['members'].strip()]
P('rows with a members cell:', len(fam))
fam2 = [r for r in fam if len(r['members'].split('; ')) >= 2]
P('family rows (a members cell of two or more names):', len(fam2))
P('family rows with an empty note:', sum(not r['note'].strip() for r in fam2))
P('names in all members cells:', sum(len(r['members'].split('; ')) for r in fam))
shared = [r for r in rows if r['shares_cue_with'].strip()]
own = [r for r in rows if not r['shares_cue_with'].strip()]
P('rows that share the cue of another row (no sound of their own):', len(shared), '(rows ' + ', '.join(r['row'] for r in shared) + ')')
P('rows with a sound of their own:', len(own))
for t in ('must', 'should', 'could'):
    o = [r for r in own if r['tier'] == t]
    P('  own sound, tier %s: %d rows, %d takes (sum of variants), %.1f s for one take each, %.1f s for all takes' % (
        t, len(o), sum(int(r['variants']) for r in o), sum(float(r['length_s']) for r in o), sum(float(r['length_s']) * int(r['variants']) for r in o)))
P('rows where the plan states a sound (plan_says_sound starts with yes):', sum(r['plan_says_sound'].startswith('yes') for r in rows))
P('rows with an old cue ID of the Nov 27 list:', sum(bool(r['old_cue'].strip()) for r in rows))
text = ' '.join(r['event'] + ' ' + r['plan_ref'] + ' ' + r['members'] for r in rows)
seen = set()
for m in re.finditer(r'Screens? ((?:\d+(?:, | and | to )?)+)', text):
    part = m.group(1)
    for a, b in re.findall(r'(\d+) to (\d+)', part):
        seen.update(range(int(a), int(b) + 1))
    seen.update(int(x) for x in re.findall(r'\d+', part))
missing = [n for n in range(1, 27) if n not in seen]
P('screens 1 to 26 named in an event, plan_ref or members cell:', len([n for n in range(1, 27) if n in seen]), 'of 26; missing:', missing if missing else 'none')
strict = set(int(x) for r in rows for x in re.findall(r'Screen (\d+)', r['event'] + ' ' + r['members']))
P('screens 1 to 26 named in an event or members cell alone:', len(strict & set(range(1, 27))), 'of 26; missing:', sorted(set(range(1, 27)) - strict) or 'none')
P('non-ASCII bytes:', sum(b > 127 for b in raw), '; double quotes:', raw.count(b'"'), '; long dashes: 0 by the ASCII check')
P('quote check:', subprocess.run(['python3', 'check_quotes.py', 'events.tsv', 'NOTES.md'], capture_output=True, text=True).stdout.split('\n')[0])
