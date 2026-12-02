#!/usr/bin/env python3
# Counts for events.tsv, and the checks that every lord and every attack card stands in the sheet.
import csv, re, collections, sys
SRC = '/tmp/lead_cite/tree/game-plan/ENEMIES-lords.md'
src = open(SRC, encoding='utf-8').read()
bosses = open('/tmp/lead_cite/tree/game-plan/ENEMIES-bosses.md', encoding='utf-8').read()
rows = list(csv.DictReader(open('events.tsv', encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE))
out = []
P = out.append
P('events.tsv: rows %d, columns %d' % (len(rows), len(rows[0])))
def tab(col, order=None):
    c = collections.Counter(r[col] for r in rows)
    keys = order if order else sorted(c)
    P('by %s: ' % col + '; '.join('%s %d' % (k, c[k]) for k in keys if c[k]))
tab('group'); tab('tier', ['must', 'should', 'could'])
tab('how_often', ['constant', 'many per second', 'per second', 'per minute', 'per run', 'rare'])
tab('loop'); tab('variants')
fam = [r for r in rows if len([m for m in r['members'].split('; ') if m]) > 1]
P('family rows (more than one name in members): %d' % len(fam))
P('names in all members cells: %d' % sum(len([m for m in r['members'].split('; ') if m]) for r in rows))
P('rows where the plan names a sound (plan_says_sound starts with yes): %d; no: %d' % (sum(r['plan_says_sound'].startswith('yes') for r in rows), sum(r['plan_says_sound'] == 'no' for r in rows)))
sh = [r for r in rows if r['shares_cue_with']]
P('rows with shares_cue_with: %d' % len(sh))
# distinct sounds if every share is taken: union-find
par = {r['row']: r['row'] for r in rows}
def find(x):
    while par[x] != x: x = par[x]
    return x
for r in rows:
    for s in [x for x in r['shares_cue_with'].split('; ') if x]:
        par[find(r['row'])] = find(s)
roots = collections.defaultdict(list)
for r in rows: roots[find(r['row'])].append(r)
P('distinct sounds after sharing inside this sheet: %d' % len(roots))
takes = sum(max(int(x['variants']) for x in g) for g in roots.values())
P('takes after sharing (largest variants of each shared set, summed): %d' % takes)
for tier in ['must', 'should', 'could']:
    gs = [g for g in roots.values() if g[0]['tier'] == tier or (tier == 'must' and any(x['tier'] == 'must' for x in g))]
    gs = [g for g in roots.values() if min(['must', 'should', 'could'].index(x['tier']) for x in g) == ['must', 'should', 'could'].index(tier)]
    P('  tier %s: sounds %d, takes %d, seconds of all takes %.1f' % (tier, len(gs), sum(max(int(x['variants']) for x in g) for g in gs),
      sum(max(int(x['variants']) for x in g) * max(float(x['length_s']) for x in g) for g in gs)))
reuse = [r for r in rows if 'make no new sound' in r['note']]
P('rows that reuse a sound of another sheet (note says make no new sound): %d (rows %s)' % (len(reuse), ', '.join(r['row'] for r in reuse)))
# coverage
ids = re.findall(r'^### ([VWBDFAGR]\d)\. (.+?), ', src, re.M)
P('attack cards in the plan file (headings): %d' % len(ids))
blob = '\n'.join(r['members'] + ' | ' + r['event'] for r in rows)
miss = [a for a, n in ids if (a + ' ' + n) not in blob]
P('attack cards with a tell row and a strike row: %d of %d' % (sum(1 for a, n in ids if sum(1 for r in rows if r['event'].startswith(a + ' ' + n + ':')) >= 2), len(ids)))
P('attack cards missing from every row and members cell: %d %s' % (len(miss), miss))
lords = ['Castellan Vane', 'The Horned Warden', 'The Drowned Baron', 'Pharaoh of Dust', 'The Winter Sovereign', 'The Ashen Monarch', 'The Gloaming Queen', 'The Dawn Archon']
for L in lords:
    n = sum(1 for r in rows if L in r['event'] or L in r['members'] or (', ' + L + '`') in r['plan_ref'])
    P('rows that name %s: %d' % (L, n))
mounts = re.findall(r'First clear: (.+?) \((MO\d+-\d+)', src)
P('mounts named in the plan file: %d; in the sheet: %d' % (len(mounts), sum(1 for n, c in mounts if c in blob)))
# every code-marked phrase in the sheet must be in the plan files (file names and setting names included)
bad = set()
for r in rows:
    for col in r:
        for ph in re.findall(r'`([^`]+)`', r[col] or ''):
            if ph not in src and ph not in bosses and ph != 'ENEMIES-lords.md':
                bad.add(ph)
P('code-marked phrases not found in ENEMIES-lords.md or ENEMIES-bosses.md: %d %s' % (len(bad), sorted(bad)))
P('cells with a non-ASCII character, a tab, a line break or a double quote: %d' % sum(1 for r in rows for c in r.values() if c and (any(ord(ch) > 127 for ch in c) or '"' in c or '\t' in c)))
P('longest sounds_like, characters: %d' % max(len(r['sounds_like']) for r in rows))
tell = [r for r in rows if r['event'].endswith(': tell')]
strike = [r for r in rows if re.match(r'[VWBDFAGR]\d ', r['event']) and not r['event'].endswith(': tell') and 'the pikes sink' not in r['event'] and 'pivot' not in r['event']]
P('tell rows: %d; strike rows (with the 3 helper entries and the F3 rim): %d' % (len(tell), len(strike)))
P('tell rows whose words are the plan\'s own: %d' % sum(r['plan_says_sound'].startswith('yes') for r in tell))
sig = [r for r in rows if 'signature' in r['when'] ]
P('signature attacks (tell rows that say signature in when): %d' % len(sig))
tonal = [r for r in rows if re.search(r'chime|bell|note|chord|choir|viola|sing', r['plan_says_sound'])]
P('rows whose plan words ask for a pitched sound (chime, bell, note, chord, choir, viola, sing): %d (rows %s)' % (len(tonal), ', '.join(r['row'] for r in tonal)))
choir = [r for r in rows if re.search(r'choir', r['plan_says_sound'])]
P('  of these, choir: %d (rows %s)' % (len(choir), ', '.join(r['row'] for r in choir)))
twice = [r for r in rows if re.search(r'[Pp]layed (once for each|twice)', r['note'])]
P('strike rows whose one sound is played more than once in a strike: %d (rows %s)' % (len(twice), ', '.join(r['row'] for r in twice)))
linger = [r for r in rows if re.search(r'stays? live', r['note'])]
P('strike rows with a floor that stays live into the next card: %d (rows %s)' % (len(linger), ', '.join(r['row'] for r in linger)))
for label, pat in [('entrance', r': entrance$'), ('march', r': march'), ('effort and flinch', r': effort'), ('gate', r' gate, Phase'), ('death', r': death$')]:
    P('rows of kind %s: %d' % (label, sum(1 for r in rows if re.search(pat, r['event']))))
tt = [float(l.split('|')[4]) for l in open('attacks.psv', encoding='utf-8') if l.strip()]
P('tell times on the cards (attacks.psv, field 5): %d cards, shortest %.2f s, longest %.2f s' % (len(tt), min(tt), max(tt)))
tl = [float(r['length_s']) for r in tell]
P('tell sound lengths in the sheet: shortest %.1f s, longest %.1f s' % (min(tl), max(tl)))
P('tell sounds longer than their tell time: %d' % sum(1 for r in tell for l in open('attacks.psv', encoding='utf-8') if l.strip() and r['event'].startswith(l.split('|')[0] + ' ') and float(r['length_s']) > float(l.split('|')[4])))
import os
for fn in ['ENEMIES-lords.md', 'BOSS-CARD-FORMAT.md'] + sorted('boss-cards/' + x for x in os.listdir('/tmp/lead_cite/tree/game-plan/boss-cards')):
    P('bytes %s: %d' % (fn, os.path.getsize('/tmp/lead_cite/tree/game-plan/' + fn)))
open('COUNTS.txt', 'w').write('\n'.join(out) + '\n')
print('\n'.join(out))
