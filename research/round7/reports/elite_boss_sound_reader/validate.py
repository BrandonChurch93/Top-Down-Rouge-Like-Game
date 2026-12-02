#!/usr/bin/env python3
# Checks events.tsv against READER-SHEET.md. Prints problems; prints OK lines with counts.
import csv, re, json, os, glob
HERE = os.path.dirname(os.path.abspath(__file__))
PLAN = '/tmp/lead_cite/tree/game-plan/'
raw = open(os.path.join(HERE, 'events.tsv'), 'rb').read()
bad = 0
def prob(*a):
    global bad; bad += 1
    if bad <= 40: print('PROBLEM', *a)
if any(b > 127 for b in raw): prob('non-ASCII byte')
if b'"' in raw: prob('double quote in file')
lines = raw.decode().rstrip('\n').split('\n')
hdr = lines[0].split('\t')
want = ['row','group','event','plan_ref','when','how_often','plan_says_sound','sounds_like','length_s','loop','variants','tier','shares_cue_with','members','old_cue','note']
if hdr != want: prob('header', hdr)
rows = []
for i, l in enumerate(lines[1:], 2):
    f = l.split('\t')
    if len(f) != 16: prob('line', i, 'has', len(f), 'cells'); continue
    rows.append(dict(zip(hdr, f)))
plan = open(PLAN + 'ENEMIES-elites.md').read() + open(PLAN + 'ENEMIES-bosses.md').read() + open(PLAN + 'ENEMIES-behaviours.md').read()
for fn in glob.glob(PLAN + 'boss-cards/*.md'): plan += open(fn).read()
nums = set(r['row'] for r in rows)
marks = 0
for r in rows:
    n = r['row']
    if r['group'] not in ('L', 'B'): prob(n, 'group')
    if r['how_often'] not in ('constant', 'many per second', 'per second', 'per minute', 'per run', 'rare'): prob(n, 'how_often', r['how_often'])
    if r['loop'] not in ('loop', 'one-shot'): prob(n, 'loop')
    if r['variants'] not in ('1', '2', '3'): prob(n, 'variants')
    if r['tier'] not in ('must', 'should', 'could'): prob(n, 'tier')
    try: float(r['length_s'])
    except ValueError: prob(n, 'length')
    if not (r['plan_says_sound'] == 'no' or r['plan_says_sound'].startswith('yes `')): prob(n, 'plan_says_sound', r['plan_says_sound'][:40])
    for m in re.findall(r'`([^`]+)`', r['plan_says_sound']):
        marks += 1
        if m not in plan: prob(n, 'words in code marks not found in the plan:', m[:70])
    for x in r['shares_cue_with'].split():
        if x not in nums or x == n: prob(n, 'shares_cue_with', x)
    for c in ('event', 'plan_ref', 'when', 'sounds_like', 'note'):
        if not r[c].strip(): prob(n, 'empty', c)
    if not re.search(r'No (voice|words), no music\.$', r['sounds_like']): prob(n, 'no leave-out sentence')
# coverage: 72 cards, 545 items, 16 elites
cues = json.load(open(os.path.join(HERE, 'card_cues.json')))
text = '\n'.join(r['event'] + '\t' + r['members'] + '\t' + r['plan_says_sound'] for r in rows)
lord = list(csv.DictReader(open('/home/user/workspace/dk_decisions/round7/lord_sound_reader/boss_cards_sounds_needed.tsv'), delimiter='\t'))
missing_cards = [r['card_name'] for r in lord if r['card_name'] not in text]
if missing_cards: prob('cards not in a row or members cell:', missing_cards)
it_total = 0; it_found = 0
for b in cues:
    for it in b['base'] + b['dread']:
        it_total += 1
        if it in text: it_found += 1
        else: prob('item not found:', it)
elites = ['Ironclad Captain', 'Houndmaster', 'Alpha Dire Wolf', 'Elder Briar Witch', 'Bile-Belly Troll', 'Coven Mire-Witch', 'Obsidian Scarab-Guard', 'Sun-Priestess', 'Frost Giant Jarl', 'Blizzard Caller', 'Dread Champion', 'Brimstone Warlock', 'Huntsman of the Glade', 'Armillary Countess', 'Judicator of the Gate', 'Chime Caller']
for e in elites:
    if e not in text: prob('elite missing', e)
print('rows checked:', len(rows))
print('plan words in code marks checked against the plan text:', marks)
print('cards found in a row or a members cell: %d of %d' % (len(lord) - len(missing_cards), len(lord)))
print('Sounds needed items found in a row or a members cell: %d of %d' % (it_found, it_total))
print('named elites found: %d of 16' % sum(e in text for e in elites))
print('problems:', bad)
