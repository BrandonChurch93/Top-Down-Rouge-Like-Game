#!/usr/bin/env python3
"""attack_rows.py: for each of the 192 attack rows of the 48 boss cards that the coverage checker's matcher
(its plan_side.py and boss_attacks.py, run on this build into /tmp/spw_cov) does not class `tell and strike`,
the rows of the elite and boss reader that name the tell and the strike, and the cues or the rule that
coverage.tsv gives those rows. Writes ATTACK-ROWS.tsv and prints the counts."""
import csv, re, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = sys.argv[1] if len(sys.argv) > 1 else '/tmp/spw_cov/boss_attacks.tsv'
rd = lambda p: list(csv.DictReader(open(p, encoding='utf-8'), delimiter='\t'))
rows = rd(os.path.join(HERE, 'snap', 'ELB.tsv'))
cov = {}
for r in rd(os.path.join(HERE, 'coverage.tsv')):
    if r['kind'] == 'event':
        cov[r['reader_row']] = r['cue_ids'] or ('rule: ' + r['note'][:60])
TELL = re.compile(r'\btell\b|warning|wind-up|helpers are called', re.I)
STRK = re.compile(r'\bstrike\b|landing|release|travel|\bhit\b|impact|dive|gust|ground effect|lands', re.I)
out, n = [], {'tell': 0, 'strike': 0, 'no tell row': 0, 'no strike row': 0, 'attacks': 0}
for b in rd(src):
    if b['class'] == 'tell and strike':
        continue
    card, la, an, kit = re.match(r'(.*) \((LA\d)\): attack (.*) \(kit (\w+)\)$', b['attack']).groups()
    an0 = re.sub(r'\s*\(.*?\)', '', an).strip().lower()
    n['attacks'] += 1
    for kind, pat, missing in (('tell', TELL, b['tell_found'] == 'nothing'), ('strike', STRK, b['strike_found'] == 'nothing')):
        if not missing:
            continue
        hit = []
        for r in rows:
            if not (r['event'].startswith(card) or (card + ' (' + la + ')') in r['members']):
                continue
            x = r['when'] + ' | ' + r['event']
            if (re.search(r'\b%s\b' % kit, x) or an0 in x.lower()) and pat.search(r['when']):
                k = 'ELB:' + r['row']
                hit.append((k, cov.get(k, 'NOT IN coverage.tsv'), r['when'][:90]))
        n[kind] += 1
        if not hit:
            n['no %s row' % kind] += 1
            out.append([b['attack'], kind, '', '', ''])
        for k, c, w in hit[:3]:
            out.append([b['attack'], kind, k, c, w])
with open(os.path.join(HERE, 'ATTACK-ROWS.tsv'), 'w', encoding='utf-8', newline='') as f:
    wr = csv.writer(f, delimiter='\t', lineterminator='\n')
    wr.writerow(['attack', 'tell or strike', 'reader_row', 'cues or rule in coverage.tsv', 'the moment in the reader row'])
    wr.writerows(out)
print('attacks not classed tell and strike by the checker matcher: %d' % n['attacks'])
print('  tells it did not find: %d; of these with no reader row that names the tell: %d' % (n['tell'], n['no tell row']))
print('  strikes it did not find: %d; of these with no reader row that names the strike: %d' % (n['strike'], n['no strike row']))
