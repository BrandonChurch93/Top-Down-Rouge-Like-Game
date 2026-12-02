#!/usr/bin/env python3
# For each of the 192 kit attack rows of the 48 boss cards (the list of sound_coverage_checker), is there a tell sound
# and a strike sound in events.tsv? Matching words are the checker's (mail of sound_plan_writer, 12:03 PM).
import csv, re, os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(open(os.path.join(HERE, 'events.tsv')), delimiter='\t', quoting=csv.QUOTE_NONE))
att = list(csv.DictReader(open('/home/user/workspace/dk_decisions/round7/sound_coverage_checker/out_snap/boss_attacks.tsv'), delimiter='\t', quoting=csv.QUOTE_NONE))
TELL = re.compile(r'warning|tell of|helpers are called', re.I)
STRIKE = re.compile(r'strike|landing|release|travel|hit of|ground effect', re.I)
def serves(r, card, land, code, name):
    w = r['when']
    if not (re.search(r'\b%s\b' % re.escape(code), w) or (name and name in w)): return False
    if r['event'].startswith('%s (%s): ' % (card, land)): return True
    return any(m.endswith('(%s, %s)' % (card, land)) or m.startswith('%s (%s)' % (card, land)) for m in r['members'].split('; '))
out = []; no_tell = []; no_sound = []
for a in att:
    m = re.match(r'(.+) \((LA\d)\): attack (.+) \(kit (\w+)\)', a['attack'])
    card, land, name, code = m.groups()
    t = [r['row'] for r in rows if serves(r, card, land, code, name) and TELL.search(re.sub(r'not the tell', '', r['when']))]
    s = [r['row'] for r in rows if serves(r, card, land, code, name) and STRIKE.search(r['when'])]
    out.append((a['attack'], len(t), len(s)))
    if not t: no_tell.append(a['attack'])
    if not t and not s: no_sound.append(a['attack'])
print('attack rows: %d; with no tell row: %d; with no row at all: %d; with no strike row: %d' % (len(att), len(no_tell), len(no_sound), sum(1 for o in out if not o[2])))
json.dump({'no_tell': no_tell, 'no_sound': no_sound, 'no_strike': [o[0] for o in out if not o[2]]}, open(os.path.join(HERE, 'attack_cover.json'), 'w'), indent=1)
if '-v' in sys.argv:
    for x in no_tell: print('  no tell:', x)
