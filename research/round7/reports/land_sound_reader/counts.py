#!/usr/bin/env python3
# Counts for events.tsv of land_sound_reader, and the form checks of READER-SHEET.md.
# Run: python3 counts.py > COUNTS.txt
import os, subprocess, collections
HERE = os.path.dirname(os.path.abspath(__file__))
COLS = ['row', 'group', 'event', 'plan_ref', 'when', 'how_often', 'plan_says_sound',
        'sounds_like', 'length_s', 'loop', 'variants', 'tier', 'shares_cue_with',
        'members', 'old_cue', 'note']
OFTEN = ['constant', 'many per second', 'per second', 'per minute', 'per run', 'rare']
raw = open(os.path.join(HERE, 'events.tsv'), 'rb').read()
text = raw.decode('utf-8')
lines = text.split('\n')
assert lines[-1] == ''
lines = lines[:-1]
head = lines[0].split('\t')
rows = [dict(zip(head, l.split('\t'))) for l in lines[1:]]
now = subprocess.run(['date', '+%-I:%M %p'], env={'TZ': 'America/Boise', 'PATH': os.environ['PATH']},
                     capture_output=True, text=True).stdout.strip()
print('COUNTS for events.tsv, land_sound_reader. MEASURED by counts.py at', now, 'Mountain Time, Dec 2, 2026.')
print()
print('Form checks')
print('  header is the 16 columns in order:', head == COLS)
print('  every row has 16 cells:', all(len(l.split('\t')) == 16 for l in lines))
print('  all bytes ASCII:', all(b < 128 for b in raw))
print('  double quote marks in file:', text.count('"'), '(2 allowed per row that quotes Brandon)')
print('  rows quoting Brandon:', sum(1 for r in rows if '"' in r['note']))
print('  em or en dash:', sum(text.count(c) for c in ['\u2014', '\u2013']))
print('  row numbers run 1 to N with no gap:', [r['row'] for r in rows] == [str(i) for i in range(1, len(rows) + 1)])
print('  group is A or S in every row:', all(r['group'] in ('A', 'S') for r in rows))
print('  how_often is one of the six in every row:', all(r['how_often'] in OFTEN for r in rows))
print('  loop is loop or one-shot in every row:', all(r['loop'] in ('loop', 'one-shot') for r in rows))
print('  variants is 1 to 3 in every row:', all(r['variants'] in ('1', '2', '3') for r in rows))
print('  tier is must, should or could in every row:', all(r['tier'] in ('must', 'should', 'could') for r in rows))
print('  length_s is a number in every row:', all(float(r['length_s']) > 0 for r in rows))
print('  plan_says_sound starts yes or is no:', all(r['plan_says_sound'] == 'no' or r['plan_says_sound'].startswith('yes `') for r in rows))
ids = {r['row'] for r in rows}
print('  shares_cue_with points only at my rows:', all(all(x.strip() in ids for x in r['shares_cue_with'].split(',')) for r in rows if r['shares_cue_with']))
print('  no empty event, plan_ref, when or sounds_like:', all(r['event'] and r['plan_ref'] and r['when'] and r['sounds_like'] for r in rows))
print()
print('Rows:', len(rows))
def tab(title, key, order=None):
    c = collections.Counter(r[key] for r in rows)
    print(title)
    for k in (order or sorted(c)):
        print('  %-16s %d' % (k, c.get(k, 0)))
tab('Rows by group', 'group')
tab('Rows by tier', 'tier', ['must', 'should', 'could'])
tab('Rows by how_often', 'how_often', OFTEN)
tab('Rows by loop', 'loop')
print('Rows by group and tier')
c = collections.Counter((r['group'], r['tier']) for r in rows)
for g in ('A', 'S'):
    print('  %s  must %d  should %d  could %d' % (g, c[(g, 'must')], c[(g, 'should')], c[(g, 'could')]))
fam = [r for r in rows if r['members']]
print('Family rows (members cell filled):', len(fam))
print('Names in all members cells:', sum(len(r['members'].split('; ')) for r in fam))
print('Rows where the plan says sound (yes):', sum(1 for r in rows if r['plan_says_sound'] != 'no'))
print('Rows with an old Nov 27 cue:', sum(1 for r in rows if r['old_cue']))
code = [r for r in rows if r['sounds_like'].startswith('No new sound.')]
print('Rows that need no new audio (a change made in code):', len(code))
shared = [r for r in rows if r['shares_cue_with'] and r not in code]
print('Rows that reuse the audio of another of my rows (not a code row):', len(shared))
rows_all = rows
make = [r for r in rows if r not in code and r not in shared]
print('Rows that need audio made:', len(make))
takes = sum(int(r['variants']) for r in make)
print('Takes to make if every row is made with all its variants:', takes)
mus = [r for r in make if r['group'] == 'S' and r['loop'] == 'loop']
mt = [r for r in make if r['group'] == 'S' and float(r['length_s']) >= 60]
print('Music tracks of 60 s or more (group S), loop or one-shot:', len(mt), 'total seconds', '%g' % sum(float(r['length_s']) for r in mt))
for t in ('must', 'should', 'could'):
    x = [r for r in mt if r['tier'] == t]
    print('  music tracks tier %s: %d, total seconds %g' % (t, len(x), sum(float(r['length_s']) for r in x)))
print('Music loops needing audio (group S, loop):', len(mus), 'total seconds', '%g' % sum(float(r['length_s']) for r in mus))
bed = [r for r in make if r['group'] == 'A' and r['loop'] == 'loop']
print('Ambience loops needing audio (group A, loop):', len(bed), 'total seconds', '%g' % sum(float(r['length_s']) for r in bed))
one = [r for r in make if r['loop'] == 'one-shot' and r not in mt]
print('Short one-shots that need audio (music tracks left out):', len(one), 'seconds of one take each', '%g' % sum(float(r['length_s']) for r in one),
      'seconds with all variants', '%g' % sum(float(r['length_s']) * int(r['variants']) for r in one))
