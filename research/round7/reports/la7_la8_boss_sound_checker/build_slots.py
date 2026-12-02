#!/usr/bin/env python3
# Builds slots.tsv and COUNTS.txt from verdicts_la7.py and verdicts_la8.py, and checks them
# against events.at-start.tsv (the copy of the reader's sheet taken at the start).
# Run: python3 build_slots.py   (in this folder). No network, no ElevenLabs call.
import csv, re, subprocess, collections, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from verdicts_la7 import LA7, F7
from verdicts_la8 import LA8, F8

CARDS = {
 'LA7': ['Briar Boggart', 'Lantern Courtier', 'Spore Duchess', "Death's-Head Moth", 'Hollow Herald',
         'Hob Horse-Thief', 'Giant Redcap Cutthroat', 'Giant Gloam Hound', 'Giant Blackthorn Knight'],
 'LA8': ['Gold-Seam Titan', 'Arbiter of Rays', 'Smoke-Chain Bearer', 'Seraph of the Long Watch',
         'Hierarch of the Host', 'Treasury Chariot', 'Giant Marble Acolyte', 'Giant Brazen Eye-Wheel', 'Giant Dawn Lancer'],
}
FRAME = ('boss warning', 'arena ring wall', 'riding into the ring wall', 'boss enters', 'boss flinch')  # fight frame: not checked
VERDICTS = {'ok', 'move', 'reword', 'length', 'gap'}

rows = list(csv.reader(open('events.at-start.tsv', encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE))
head, body = rows[0], rows[1:]
B = [r for r in body if r[1] == 'B']
by_event = {r[2]: r for r in B}

# what the reader has for my cards: (event cell, member or '') -> card name
expected = {}
for land, names in CARDS.items():
    for name in names:
        tag = '%s (%s)' % (name, land)
        for r in B:
            if r[2].startswith(tag + ':'):
                expected[(r[2], '', land)] = name
            elif r[13].strip() and not r[2].startswith(FRAME):
                for m in [x.strip() for x in r[13].split(';')]:
                    if m.endswith('(%s, %s)' % (name, land)):
                        expected[(r[2], m[:m.rfind('(')].strip(), land)] = name

def resolve(key, land):
    # returns (event cell, card name)
    if key.startswith('GAP: '):
        return key, key[5:]
    if key.startswith('family '):
        hits = [e for e in by_event if e.startswith(key + ':')]
        assert len(hits) == 1, (key, hits)
        return hits[0], None
    name, cue = key.split(': ', 1)
    ev = '%s (%s): %s' % (name, land, cue)
    assert ev in by_event, ev
    return ev, name

out, seen, problems = [], set(), []
for land, lst, cf in (('LA7', LA7, F7), ('LA8', LA8, F8)):
    for (key, line, verdict, rwhen, rlike, rlen, reason, member) in lst:
        ev, name = resolve(key, land)
        parts = verdict.split('+')
        assert all(p in VERDICTS for p in parts), verdict
        if not key.startswith('GAP: '):
            k = (ev, member, land)
            if k not in expected: problems.append('not a reader row of my cards: %r' % (k,))
            if k in seen: problems.append('twice: %r' % (k,))
            seen.add(k)
            name = expected.get(k, name)
        if 'move' in parts and not rwhen: problems.append('move without right_when: ' + key)
        if 'reword' in parts and not rlike: problems.append('reword without right_sounds_like: ' + key)
        if 'length' in parts and not rlen: problems.append('length without right_length_s: ' + key)
        if 'gap' in parts and not (rwhen and rlike and rlen): problems.append('gap not complete: ' + key)
        if rlike and not re.search(r'No (voice|words|footfall)', rlike): problems.append('no leave-out words: ' + key)
        cells = [ev, cf, line, verdict, rwhen, rlike, rlen, reason, member]
        for c in cells:
            if '\t' in c or '\n' in c or '"' in c: problems.append('bad character in: ' + key)
            if any(ord(ch) > 127 for ch in c): problems.append('not ASCII in: ' + key)
        out.append((land, name, cells))

done_lands = ['LA7'] + (['LA8'] if LA8 else [])
missing = sorted(k for k in expected if k not in seen and k[2] in done_lands)

with open('slots.tsv', 'w', encoding='ascii', newline='') as f:
    f.write('\t'.join(['event', 'card_file', 'card_line', 'verdict', 'right_when', 'right_sounds_like', 'right_length_s', 'reason', 'member']) + '\n')
    for land, name, cells in out:
        f.write('\t'.join(cells) + '\n')

now = subprocess.run("TZ=America/Boise date '+%-I:%M %p MT, %a %b %-d, %Y'", shell=True, capture_output=True, text=True).stdout.strip()
L = []
L.append('COUNTS of slots.tsv, made by build_slots.py at %s (MEASURED: every number below is counted by the script)' % now)
L.append('Checked against events.at-start.tsv: %d rows, %d of group B.' % (len(body), len(B)))
L.append('')
for land in done_lands:
    cf = F7 if land == 'LA7' else F8
    L.append('%s  card file %s: %d cards read whole' % (land, cf, len(CARDS[land])))
    tot_r = tot_g = 0
    for name in CARDS[land]:
        own = sum(1 for (l, n, c) in out if n == name and not c[0].startswith('GAP: ') and not c[8])
        fam = sum(1 for (l, n, c) in out if n == name and c[8])
        gap = sum(1 for (l, n, c) in out if n == name and c[0].startswith('GAP: '))
        exp = sum(1 for k, v in expected.items() if v == name)
        tot_r += own + fam; tot_g += gap
        L.append('  %-26s reader rows checked %2d (own %2d, family items %d) of %2d the reader has; gap rows %d' % (name, own + fam, own, fam, exp, gap))
    L.append('  %-26s reader rows checked %2d; gap rows %d' % ('land total', tot_r, tot_g))
    L.append('')
def tally(sel):
    whole = collections.Counter(c[3] for (l, n, c) in out if sel(l))
    kinds = collections.Counter(p for (l, n, c) in out if sel(l) for p in c[3].split('+'))
    return whole, kinds
for label, sel in [(l, (lambda x, l=l: x == l)) for l in done_lands] + [('both lands', lambda x: True)]:
    whole, kinds = tally(sel)
    n = sum(whole.values())
    L.append('Verdicts, %s (%d rows of slots.tsv: %d reader rows and %d gap rows)' % (label, n, n - whole['gap'], whole['gap']))
    L.append('  by cell as written: ' + ', '.join('%s %d' % (k, v) for k, v in sorted(whole.items(), key=lambda kv: (-kv[1], kv[0]))))
    L.append('  by kind (a joined verdict counts once for each kind): ' + ', '.join('%s %d' % (k, kinds[k]) for k in ('ok', 'move', 'reword', 'length', 'gap')))
    okw = sum(1 for (l, n2, c) in out if sel(l) and c[3] == 'ok' and c[4])
    L.append('  ok rows that also carry an exact or added moment in right_when: %d' % okw)
    dl = sum(1 for (l, n2, c) in out if sel(l) and 'length' in c[3].split('+') and c[0] in by_event and by_event[c[0]][4].startswith('the body dies'))
    L.append('  of the length verdicts, death rows (one ruling settles them all): %d' % dl)
    L.append('')
L.append('Reader rows of my cards that are missing from slots.tsv (must be 0): %d' % len(missing))
for k in missing[:40]: L.append('  MISSING: %s | %s | %s' % k)
L.append('Problems found by the checks of the script (must be 0): %d' % len(problems))
for p in problems[:40]: L.append('  PROBLEM: ' + p)
L.append('')
L.append('Notes: slots.tsv has the eight columns of the task and a ninth, `member`, which names the cue of a family row (blank for an own row and for a gap row).')
L.append('The fight frame rows (warning horn, ring wall, wall rasp, entry, flinch) were not checked, as the task says. No ElevenLabs call was made.')
open('COUNTS.txt', 'w', encoding='ascii').write('\n'.join(L) + '\n')
print('\n'.join(L))
