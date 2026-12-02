#!/usr/bin/env python3
# Counts for events.tsv. Writes COUNTS.txt. Run: python3 count_events.py
import csv, re, collections, subprocess, os
here = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(open(os.path.join(here, 'events.tsv'), encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE))
out = []
clock = subprocess.check_output("TZ=America/Boise date '+%-I:%M %p'", shell=True).decode().strip()
out.append('COUNTS for events.tsv (group W reader). MEASURED by count_events.py at %s Mountain Time.' % clock)
out.append('rows: %d' % len(rows))
def by(col, order=None):
    c = collections.Counter(x[col] for x in rows)
    keys = order if order else sorted(c)
    out.append('rows by %s:' % col)
    for k in keys:
        if c.get(k): out.append('  %s: %d' % (k, c[k]))
    assert sum(c.values()) == len(rows)
by('group')
by('tier', ['must', 'should', 'could'])
by('how_often', ['constant', 'many per second', 'per second', 'per minute', 'per run', 'rare'])
by('loop')
by('variants')
mem = {x['row']: [m for m in x['members'].split('; ') if m] for x in rows}
fam = [x for x in rows if len(mem[x['row']]) > 1]
out.append('family rows (rows with more than one name in members): %d' % len(fam))
out.append('rows with exactly one name in members: %d' % sum(1 for x in rows if len(mem[x['row']]) == 1))
out.append('rows with an empty members cell: %d' % sum(1 for x in rows if len(mem[x['row']]) == 0))
tot = sum(len(v) for v in mem.values())
out.append('names in all members cells (each cell counted, repeats across rows included): %d' % tot)
for g in sorted(set(x['group'] for x in rows)):
    out.append('  in group %s rows: %d' % (g, sum(len(mem[x['row']]) for x in rows if x['group'] == g)))
allnames = set(n for v in mem.values() for n in v)
out.append('different names in all members cells: %d' % len(allnames))
out.append('rows where plan_says_sound starts with yes: %d' % sum(1 for x in rows if x['plan_says_sound'].startswith('yes')))
out.append('rows with an old_cue: %d' % sum(1 for x in rows if x['old_cue']))
out.append('rows with shares_cue_with filled: %d' % sum(1 for x in rows if x['shares_cue_with']))
# takes and seconds, for the budget (PROPOSAL figures: variants and length_s are mine)
takes = sum(int(x['variants']) for x in rows)
secs = sum(int(x['variants']) * float(x['length_s']) for x in rows)
out.append('takes if every row is made (sum of variants): %d' % takes)
out.append('seconds if every row is made (sum of variants x length_s): %.2f' % secs)
for t in ['must', 'should', 'could']:
    rr = [x for x in rows if x['tier'] == t]
    out.append('  tier %s: rows %d, takes %d, seconds %.2f' % (t, len(rr), sum(int(x['variants']) for x in rr), sum(int(x['variants']) * float(x['length_s']) for x in rr)))
# coverage of the weapon keys, read from the catalogue
cat = open('/tmp/lead_cite/tree/game-plan/GAME-PLAN-catalogue.md', encoding='utf-8').read()
bw = open('/tmp/lead_cite/tree/game-plan/BALANCE-weapons.md', encoding='utf-8').read()
evo = sorted(set(re.findall(r'\| (evolved_[a-z_]+) \|', cat)))
fus = ['unbroken_charge', 'stormward_snares', 'frostfire_maelstrom', 'the_wild_hunt', 'cathedral_of_dawn', 'comet_flail']
base = ['greatsword', 'knight_lance', 'spiked_flail', 'longbow', 'fireball', 'cinder_hatchets', 'pyre_nova', 'frost_horn', 'rime_glaive',
        'iron_bulwark', 'iron_snares', 'thunder_bell', 'rune_stones', 'storm_falcons', 'censer', 'saints_ray', 'blight_curse', 'plague_mire']
wnames = set(n for x in rows if x['group'] == 'W' for n in mem[x['row']])
for label, ids in (('base weapon keys', base), ('evolved keys', evo), ('fusion keys', fus)):
    incat = [i for i in ids if re.search(r'\| %s \|' % i, cat)]
    miss = [i for i in ids if i not in allnames]
    missw = [i for i in ids if i not in wnames]
    out.append('%s: %d listed, %d found as a table cell in the catalogue, %d missing from all members cells, %d missing from the members cells of group W rows' % (label, len(ids), len(incat), len(miss), len(missw)))
    if miss: out.append('  MISSING: ' + ', '.join(miss))
    if missw: out.append('  missing in W rows: ' + ', '.join(missw))
# rows per weapon key (group W rows whose members hold the key)
out.append('group W rows per key (rows whose members cell holds the key):')
for i in base + evo + fus:
    out.append('  %s: %d' % (i, sum(1 for x in rows if x['group'] == 'W' and i in mem[x['row']])))
# cell checks
bad_ascii = sum(1 for x in rows for v in x.values() if any(ord(ch) > 126 for ch in v))
dq = sum(1 for x in rows for v in x.values() if '"' in v)
noout = sum(1 for x in rows if not x['sounds_like'].rstrip().endswith('No voice, no music.'))
out.append('cells with a non-ASCII character: %d' % bad_ascii)
out.append('cells with a double quote: %d' % dq)
out.append('rows whose sounds_like does not end with `No voice, no music.`: %d' % noout)
out.append('rows with a loop: %d; rows with tier must and plan_says_sound no: %d' % (sum(1 for x in rows if x['loop'] == 'loop'), sum(1 for x in rows if x['tier'] == 'must' and x['plan_says_sound'] == 'no')))
open(os.path.join(here, 'COUNTS.txt'), 'w', encoding='ascii').write('\n'.join(out) + '\n')
print('\n'.join(out)[:6000])
