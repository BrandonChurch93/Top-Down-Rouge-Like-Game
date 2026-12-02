#!/usr/bin/env python3
# Counts for COUNTS.txt, read from events.tsv and card_cues.json. Run: python3 counts.py > COUNTS.txt
import csv, json, os, collections, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(open(os.path.join(HERE, 'events.tsv')), delimiter='\t', quoting=csv.QUOTE_NONE))
cues = json.load(open(os.path.join(HERE, 'card_cues.json')))
now = subprocess.check_output("TZ=America/Boise date '+%-I:%M %p, %a %b %-d, %Y'", shell=True).decode().strip()
def tab(title, key):
    c = collections.Counter(key(r) for r in rows)
    print(title)
    for k in sorted(c): print('  %-18s %d' % (k, c[k]))
print('COUNTS for events.tsv (elite_boss_sound_reader). MEASURED by counts.py at %s Mountain Time.' % now)
print('rows in all: %d' % len(rows))
tab('rows by group:', lambda r: r['group'])
tab('rows by tier:', lambda r: r['tier'])
tab('rows by how_often:', lambda r: r['how_often'])
tab('rows by loop:', lambda r: r['loop'])
tab('rows by group and tier:', lambda r: r['group'] + ' ' + r['tier'])
tab('rows by plan_says_sound:', lambda r: r['plan_says_sound'].split(' ')[0])
fam = [r for r in rows if r['members'].strip()]
print('family rows (members cell not blank): %d' % len(fam))
print('  of them group L: %d, group B: %d' % (sum(r['group'] == 'L' for r in fam), sum(r['group'] == 'B' for r in fam)))
print('names in all members cells: %d' % sum(len(r['members'].split('; ')) for r in fam))
B = [r for r in rows if r['group'] == 'B']
items = [it for b in cues for it in b['base'] + b['dread']]
own_item = [r for r in B if r['note'].startswith('kind own') and '(added row' not in r['event']]
own_added = [r for r in B if r['note'].startswith('kind own') and '(added row' in r['event']]
shared = [r for r in B if r['note'].startswith('kind shared') and not r['event'].startswith('kit ')]
kit = [r for r in B if r['event'].startswith('kit ') and not r['event'].startswith('kit strike ')]
kstrike = [r for r in B if r['event'].startswith('kit strike ')]
import re
is_item = lambda m: bool(re.search(r'\(.+, LA\d\)$', m))   # item (Card, LAx); a bare card is Card (LAx)
in_fam = sum(sum(is_item(m) for m in r['members'].split('; ')) for r in shared)
frame = [r for r in B if not r['note'].startswith('kind ')]
print('group B, the 72 cards and their Sounds needed items:')
print('  cards read by script: %d' % len(cues))
print('  items on the 72 Sounds needed lines: %d' % len(items))
print('  items with a row of their own (kind own): %d' % len(own_item))
print('  items held in a members cell of a family row (kind shared): %d' % in_fam)
print('  items covered: %d of %d' % (len(own_item) + in_fam, len(items)))
print('  own rows in all: %d (%d from the lines, %d added for a moment the line leaves out)' % (len(own_item) + len(own_added), len(own_item), len(own_added)))
_d = sum(': death (added row)' in r['event'] for r in own_added); _o = sum(': opening, its own winded sound (added row)' in r['event'] for r in own_added); _c = sum('(added row, checker)' in r['event'] for r in own_added)
print('    added rows: %d deaths, %d openings (own winded sound), %d moments found by the four checkers, %d other' % (_d, _o, _c, len(own_added) - _d - _o - _c))
_f = sum(': flinch, the sound its Flinch pose names (added row)' in r['event'] for r in own_added)
print('    of the other added rows, %d are sounds a Flinch pose names (lead ruling 5 of 11:51 AM)' % _f)
_reuse = [r for r in own_added if 'no take counted' in r['note']]
print('    of the checker rows, %d make no new sound (0 takes counted): %d reuse a family row (shares_cue_with filled), %d reuse another take the checker names' % (len(_reuse), sum(bool(r['shares_cue_with'].strip()) for r in _reuse), sum(not r['shares_cue_with'].strip() for r in _reuse)))
_ck = [r for r in own_added if '(added row, checker)' in r['event'] and r not in _reuse]
print('    checker rows that make a new sound: %d (must %d, should %d; lead ruling 3 of 11:51 AM)' % (len(_ck), sum(r['tier'] == 'must' for r in _ck), sum(r['tier'] == 'should' for r in _ck)))
rep = json.load(open(os.path.join(HERE, 'build_report.json')))
print('  opening sound of its own: %d added rows, %d cards with an item of the line on the opening (72 cards in all; build_events.py stops if a card has neither)' % (_o, 72 - _o))
print('the four checkers (slots.tsv files read at build time):')
for k, v in sorted(rep['slots_files'].items()): print('  %-28s %d rows' % (k, v))
for k, v in sorted(rep['slots_applied'].items()): print('  %-55s %d' % (k, v))
print('  slots rows I could not match to a row: %d' % len(rep['slots_unmatched']))
print('  opening rows of mine removed because a checker put an item of the line on the opening: %d' % len(rep['opening_rows_dropped']))
import csv as _csv
_lands = collections.Counter()
for ck in rep['slots_files']:
    for r in _csv.DictReader(open('/home/user/workspace/dk_decisions/round7/%s/slots.tsv' % ck), delimiter='\t', quoting=_csv.QUOTE_NONE):
        _lands[r['card_file'].split('/')[-1][:3]] += 1
_dr = [r for r in B if r['note'].startswith('kind own') and (': death (added row)' in r['event'] or r['when'].lower().startswith('the body dies'))]
print('  death rows of bodies: %d; at 1.0 s: %d; at another length: %d (lead ruling 1 of 11:51 AM; ENEMIES-bosses.md line 231)' % (len(_dr), sum(float(r['length_s']) == 1.0 for r in _dr), sum(float(r['length_s']) != 1.0 for r in _dr)))
print('  slots rows by land: ' + ', '.join('%s %d' % kv for kv in sorted(_lands.items())))
print('the checkers by land (their slots.tsv, counted by build_events.py into build_report.json):')
for land, d in sorted(rep['checkers_by_land'].items()):
    print('  %s: slots rows %d = reader rows checked %d (ok %d, not ok %d: move %d, reword %d, length %d) + gap rows %d' % (land, d['slots rows'], d['reader rows checked'], d['ok'], d['not ok'], d['move'], d['reword'], d['length'], d['gap']))
d = rep['checkers_total']
print('  all eight lands: slots rows %d = reader rows checked %d (ok %d, not ok %d: move %d, reword %d, length %d) + gap rows %d; cards read whole %d' % (d['slots rows'], d['reader rows checked'], d['ok'], d['not ok'], d['move'], d['reword'], d['length'], d['gap'], d['cards read whole']))
print('  (one row can carry two or three of move, reword, length, so they add up to more than not ok)')
print('lead rulings of 11:51 AM and 11:59 AM:')
ec = rep['entry_classes']
print('  the way in, 72 Entry lines classed by eye (src/entry_class.txt): through the wall %d, from above %d, out of the ground %d, its own %d' % (len(ec.get('wall', [])), len(ec.get('above', [])), len(ec.get('ground', [])), len(ec.get('own', []))))
print('    cards of class its own with no entry prop among their items: %d: %s; each now has an entry row of its own (lead ruling 4 of 12:08 PM): %d rows' % (len(rep['entry_own_class_with_no_prop']), '; '.join(rep['entry_own_class_with_no_prop']), sum(': entry, its own sound (added row)' in r['event'] for r in B)))
print('    takes of the entry cue out of the ground: %d (the second is for land 3, lead ruling 3 of 12:08 PM)' % sum(r['event'].startswith(('boss enters out of the ground', 'boss enters out of the mire')) for r in B))
print('  entry props (an item of the card that its Entry line draws): %d, all in the entry rows; %d of them are also a tell later' % (rep['entry_props_matched'], len(rep['entry_props_that_are_also_tells'])))
print('  flinch: cards whose Flinch pose names a sound, outside land 4: %d; layered from an item of the card %d; rows of their own %d' % (len(rep['flinch_named']['layered']) + len(rep['flinch_named']['new_rows']), len(rep['flinch_named']['layered']), len(rep['flinch_named']['new_rows'])))
print('  kit family rows (an inherited attack sounds as the kit says): %d rows, %d member names; %d of the 32 kit and inherited tells have no card left without a tell' % (len(kit), sum(len(r['members'].split('; ')) for r in kit), sum(1 for v in rep['kit_members'].values() if not v)))
print('    cards whose own row plays over the kit sound: %d: %s' % (len(rep['kit_layered']), '; '.join(rep['kit_layered'])))
print('  points of the la1_la2 checker ruled at 11:59 AM and applied: %d' % len(rep['lead_1159_applied']))
st = rep['strikes']
print('lead ruling 1 of 12:08 PM, strikes (the 192 kit attack rows of the 48 boss cards, list of sound_coverage_checker):')
print('  attack rows with no strike row before: %d' % st['attack rows with no strike row before'])
print('  kinds of blow named from the kit Strike lines (src/kit_strikes.txt): %d; kind rows added: %d; kinds with no member and so no row: %s' % (st['kinds named from the kit'], st['kind rows added'], ', '.join(st['kinds with no member (no row)']) or 'none'))
print('  takes added: %d; seconds added: %.1f' % (st['takes added'], st['seconds added']))
print('  of the %d: served by a kind row %d; B4 and S4 served by the B1 or S1 strike at 0 takes %d; helper calls (W1, W4, S3) with no strike sound %d; left %d' % (st['attack rows with no strike row before'], st['served by a kind row'], st['served by the B1 or S1 strike (B4, S4)'], st['helper calls (W1, W4, S3)'], len(st['left'])))
print('  kit strike rows in the sheet: %d (%d make a sound, %d make none and count 0 takes)' % (len(kstrike), sum('no take counted' not in r['note'] for r in kstrike), sum('no take counted' in r['note'] for r in kstrike)))
print('  when cells given the words tell of and the kit code at their end, for the coverage checker: %d' % rep['when_cells_given_tell_of_key'])
_ac = subprocess.check_output(['python3', os.path.join(HERE, 'attack_cover.py')]).decode().strip()
print('  the 192 kit attack rows of the 48 boss cards (list of sound_coverage_checker, matched by attack_cover.py): ' + _ac)
print('  family rows of shared items: %d' % len(shared))
print('  shared fight frame rows (no card item): %d' % len(frame))
print('  own rows by tier: ' + ', '.join('%s %d' % kv for kv in sorted(collections.Counter(r['tier'] for r in own_item + own_added).items())))
print('group L:')
L = [r for r in rows if r['group'] == 'L']
print('  elite move tell rows: %d; elite move strike rows: %d; other L rows: %d' % (sum(r['event'].endswith(', tell') for r in L), sum(r['event'].endswith(', strike') for r in L), sum(not r['event'].endswith((', tell', ', strike')) for r in L)))
print('rows that reuse another row (shares_cue_with not blank): %d' % sum(bool(r['shares_cue_with'].strip()) for r in rows))
def takes(r):
    m = re.search(r'Takes in this row: (\d+)', r['note'])
    if 'no take counted' in r['note']: return 0
    return int(m.group(1)) if m else int(r['variants'])
print('takes asked for (sum of variants; a row whose note says Takes in this row: N counts N; a row that reuses another take counts 0): %d' % sum(takes(r) for r in rows))
print('  rows with a stated number of takes: ' + '; '.join('row %s %s' % (r['row'], takes(r)) for r in rows if 'Takes in this row' in r['note']))
print('seconds of sound if every take is made (sum of length_s times takes): %.1f' % sum(float(r['length_s']) * takes(r) for r in rows))
for t in ('must', 'should', 'could'):
    rr = [r for r in rows if r['tier'] == t]
    print('  tier %-6s rows %d, takes %d, seconds %.1f' % (t, len(rr), sum(takes(r) for r in rr), sum(float(r['length_s']) * takes(r) for r in rr)))
