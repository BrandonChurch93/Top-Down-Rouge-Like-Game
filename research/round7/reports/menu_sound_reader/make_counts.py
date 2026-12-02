#!/usr/bin/env python3
# Makes COUNTS.txt from events.tsv. ASCII only. Run: python3 make_counts.py
import csv, os, re, subprocess
from collections import Counter, OrderedDict
HERE = os.path.dirname(os.path.abspath(__file__))
PLAN = '/tmp/lead_cite/tree/game-plan/'
rows = list(csv.DictReader(open(os.path.join(HERE, 'events.tsv'), encoding='ascii'), delimiter='\t', quoting=csv.QUOTE_NONE))
out = []
def p(s=''):
    out.append(s)
clock = subprocess.check_output("TZ=America/Boise date '+%-I:%M %p'", shell=True).decode().strip()
p('COUNTS of events.tsv (menu_sound_reader). MEASURED by make_counts.py at %s MT, Dec 2, 2026.' % clock)
p('rows: %d' % len(rows))
p()
p('rows by group:')
for k, v in sorted(Counter(r['group'] for r in rows).items()):
    p('  %s: %d' % (k, v))
p('rows by tier:')
c = Counter(r['tier'] for r in rows)
for k in ('must', 'should', 'could'):
    p('  %s: %d' % (k, c[k]))
p('rows by how_often:')
c = Counter(r['how_often'] for r in rows)
for k in ('constant', 'many per second', 'per second', 'per minute', 'per run', 'rare'):
    p('  %s: %d' % (k, c[k]))
p('rows by group and tier:')
c = Counter((r['group'], r['tier']) for r in rows)
for g in sorted(set(r['group'] for r in rows)):
    p('  %s: must %d, should %d, could %d' % (g, c[(g, 'must')], c[(g, 'should')], c[(g, 'could')]))
p()
def names(r):
    return [x.strip() for x in r['members'].split('; ') if x.strip()]
fam = [r for r in rows if 'FAMILY' in r['note']]
p('family rows (the note says FAMILY and why they share): %d' % len(fam))
p('names in the members cells of those family rows: %d' % sum(len(names(r)) for r in fam))
p('rows whose members cell holds two or more names (family rows and rows that list what they cover): %d' % sum(1 for r in rows if len(names(r)) >= 2))
p('rows with a members cell of any length: %d' % sum(1 for r in rows if names(r)))
p('names in all members cells: %d' % sum(len(names(r)) for r in rows))
p('rows whose plan_says_sound is yes: %d (rows %s)' % (sum(1 for r in rows if r['plan_says_sound'].startswith('yes')), ', '.join(r['row'] for r in rows if r['plan_says_sound'].startswith('yes'))))
p('rows with an old_cue: %d' % sum(1 for r in rows if r['old_cue']))
p()
p('what needs a new sound (a row with no shares_cue_with and a length above 0):')
own = [r for r in rows if not r['shares_cue_with'] and float(r['length_s']) > 0]
shared = [r for r in rows if r['shares_cue_with']]
p('  rows with their own sound: %d; rows that share another row or are code only: %d' % (len(own), len(rows) - len(own)))
for g in sorted(set(r['group'] for r in rows)):
    for t in ('must', 'should', 'could'):
        sel = [r for r in own if r['group'] == g and r['tier'] == t]
        if not sel:
            continue
        takes = sum(int(r['variants']) for r in sel)
        secs = sum(int(r['variants']) * float(r['length_s']) for r in sel)
        p('  %s %s: %d sounds, %d takes, %.2f s in all takes' % (g, t, len(sel), takes, secs))
p('  rows that share but would be a new sound if not shared (tier, row, event):')
for r in shared:
    if r['sounds_like'].startswith('No new sound') or r['sounds_like'].startswith('No effect'):
        continue
    if 'Uses the sound of row' in r['note']:
        continue
    p('    %s, row %s, %s, %s s' % (r['tier'], r['row'], r['event'], r['length_s']))
p()
# coverage of screen numbers in the headings of SCREENS-menus.md
heads = [ln for ln in open(PLAN + 'SCREENS-menus.md', encoding='utf-8').read().split('\n') if ln.startswith('#')]
codes = OrderedDict()
for h in heads:
    for m in re.findall(r'UI\d+-\d+', h):
        codes[m] = h.strip('# ')[:50]
blob = '\n'.join(r['event'] + ' ' + r['plan_ref'] + ' ' + r['members'] for r in rows)
p('screen numbers in the headings of SCREENS-menus.md: %d' % len(codes))
miss = [c for c in codes if c not in blob]
p('  found in a row or a members cell: %d; missing: %d %s' % (len(codes) - len(miss), len(miss), ', '.join(miss)))
views = ['Title', 'Settings', 'Remap', 'Resume panel', 'Abandon prompt', 'Abandon-and-ride', 'Discard prompt',
         'Import entry', 'Import preview', 'Delete step one', 'Delete step two', 'cannot_save', 'other_tab',
         'SAVE NOT LOADED', 'Buy confirm', 'Refund confirm', 'Mount won', 'Map opening', 'Campaign ending',
         'Credits', 'VIEW VICTORY', 'Found-weapon proofs', 'Bestiary land pages', 'UI40', 'UI38', 'UI45',
         'Land view', 'Loadout', 'Outfitter', 'Stable', 'Store', 'Codex', 'Achievements', 'Upgrades', 'World Map']
miss = [v for v in views if v not in blob]
p('views and states without a number, checked by name: %d; missing: %d %s' % (len(views), len(miss), ', '.join(miss)))
# settings covered
keys = []
on = False
for ln in open(PLAN + 'GAME-PLAN-settings.md', encoding='utf-8').read().split('\n'):
    if ln.startswith('### Master settings table'):
        on = True
        continue
    if on and ln.startswith('### '):
        break
    if on and ln.startswith('| ') and not ln.startswith('| Group'):
        c = [x.strip() for x in ln.strip().strip('|').split('|')]
        if len(c) > 5:
            keys.append(c[2].strip('`'))
miss = [k for k in keys if k not in blob]
p('settings in the master settings table: %d; found in a row or a members cell: %d; missing: %d %s' % (len(keys), len(keys) - len(miss), len(miss), ', '.join(miss)))
# text keys of the menus named in the sheet
txt = open(PLAN + 'GAME-PLAN-text.md', encoding='utf-8').read().split('\n')
mk = []
for ln in txt[319:719]:
    m = re.match(r'^\| `([a-z_.0-9]+)` \|', ln)
    if m:
        mk.append(m.group(1))
p('text keys in GAME-PLAN-text.md sections 10 and 11 (lines 320 to 719): %d; named in the sheet by their full key: %d (the rest are labels and values that are read, not pressed)' % (len(mk), sum(1 for k in mk if k in blob)))
# format checks
raw = open(os.path.join(HERE, 'events.tsv'), 'rb').read()
p()
p('format: bytes %d; non-ASCII bytes %d; double quotes outside his words %d; columns in every row %s' % (
    len(raw), sum(1 for b in raw if b > 127),
    raw.decode().count('"') - raw.decode().count('"I can use royalty, free music"') * 2,
    'yes' if all(len(l.split('\t')) == 16 for l in raw.decode().strip('\n').split('\n')) else 'NO'))
open(os.path.join(HERE, 'COUNTS.txt'), 'w', encoding='ascii').write('\n'.join(out) + '\n')
print('\n'.join(out))
