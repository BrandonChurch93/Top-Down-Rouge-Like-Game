#!/usr/bin/env python3
"""snd19.py <build> [outdir]
Tests of the rulings SND-17 (point 3), SND-18 (point 4) and SND-19 of Project Planner, Dec 2, 2026,
on SOUND.md, cues.tsv and coverage.tsv of the build. Writes <outdir>/snd19.tsv. My own script."""
import sys, os, re
from lib import tsv
build = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else 'out_' + os.path.basename(build.rstrip('/'))
S = open(os.path.join(build, 'SOUND.md'), encoding='utf-8').read().split('\n')
cues = {r['id']: r for r in tsv(os.path.join(build, 'cues.tsv'))}
cov = tsv(os.path.join(build, 'coverage.tsv'))
def sec(start, stop):
    a = next((i for i, l in enumerate(S) if re.match(start, l)), None)
    if a is None: return []
    b = next((i for i in range(a + 1, len(S)) if re.match(stop, S[i])), len(S))
    return S[a:b]
s54 = ' '.join(sec(r'#+ 5\.4', r'#+ 5\.5'))
s112 = sec(r'#+ 11\.2', r'#+ 11\.3')
s1 = ' '.join(sec(r'#+ 1\.', r'#+ 2\.'))
def has(r, ids): return any(i in r['cue_ids'].split('; ') for i in ids)
def members(pat, ids, flags=0): return [r for r in cov if re.search(pat, r['thing'] + ' | ' + r['plan_ref'], flags) and has(r, ids)]
rows = []
def add(point, test, ok, shown): rows.append([point, test, 'holds' if ok else 'DOES NOT HOLD', str(shown)[:300].replace('\t', ' ').replace('\n', ' ')])
four = ['B142', 'B185', 'B409', 'B589']
add('SND-19 1', '5.4 names the four rows that are one file for tell and strike', all(i in s54 for i in four), [i for i in four if i not in s54] or 'all four named')
for i in ['B142', 'B409', 'B589']:
    c = cues.get(i, {}).get('check', '')
    add('SND-19 1', i + ': the check says the hardest point falls at the end of the tell, 0.9 s, within 0.05 s', bool(re.search(r'0\.9', c) and re.search(r'0\.05', c)), c[-200:])
p13 = next((l for l in s112 if 'Great Roc' in l or 'B185' in l), '')
add('SND-19 1', '11.2: the Great Roc point says ruled, under the exception of 5.4', bool(re.search(r'ruled', p13, re.I) and '5.4' in p13) and not re.search(r'against the tell rule', p13), p13[:300])
d = cues.get('D149', {}).get('sounds_like', '')
add('SND-19 2', 'D149: one held note, no stepping up', 'hold one note' in d and not re.search(r'step', d), d)
a = cues.get('A018', {}).get('sounds_like', '')
add('SND-19 3', 'A018: `Three pebbles`, not `A few pebbles`', 'Three pebbles' in a and 'A few pebbles' not in a, a[:160])
p14 = [l for l in s112 if 'CHECK.md' in l]
add('SND-19 4', '11.2 cites my sheet by its path in the repo and section 4, with no line number', bool(p14) and all('research/round7/reports/sound_coverage_checker/CHECK.md' in l and 'section 4' in l and not re.search(r'CHECK\.md`?,? lines? \d', l) for l in p14), (p14[0][:300] if p14 else 'no line of 11.2 names the checker'))
r25 = cues.get('R025', {}).get('plays_when', '')
add('SND-19 5', 'R025: plays_when says it plays when Skip lands on the card at rest', 'Skip' in r25, r25[:300])
m = members(r'Screen (9|10)\b.*Skip.*(rest|lands)|Skip.*(rest|lands).*Screen (9|10)\b', ['R025'])
add('SND-19 5', 'map: Screen 9 and Screen 10, Skip lands on the card at rest, members of R025 (2)', len(m) >= 2, [r['thing'][:70] for r in m])
m = members(r'run\.teach\.ride_point|Point to ride', ['U003'])
add('SND-19 6', 'map: run.teach.ride_point under U003', bool(m), [r['thing'][:70] for r in m])
m = members(r'tool_dim_skip|dimmed `?Skip', ['U017'])
add('SND-19 6', 'map: the press on a dimmed Skip of Screen 4 under U017', bool(m), [r['thing'][:70] for r in m])
sc = [r for r in cov if re.search(r'(?i)pack', r['thing']) and re.search(r'(?i)scroll', r['thing'] + r['plan_ref'] + r['reader_row'].replace('MNU:10', 'scroll').replace('RUN:9', 'scroll'))]
add('SND-19 6', 'map: the list of pack cards and the tiles of a pack page scroll (2 members, with the answer of the scroll rows)', len(sc) >= 2 and all(r['cue_ids'] for r in sc), [(r['thing'][:60], r['cue_ids']) for r in sc])
for cid, place in (('U024', 'Outfitter'), ('U025', 'Loadout'), ('U026', 'Stable')):
    m = [r for r in cov if re.search(r'(?i)pack', r['thing']) and has(r, [cid])]
    if cid == 'U026':   # withdrawn by SND-21 (1:32 PM): no kind of pack thing is a mount; the horse cloth is the stepper under U010
        add('SND-19 6', 'map: no pack thing is a member of U026 (the Stable); this part of point 6 was withdrawn by SND-21', not m, [r['thing'][:80] for r in m] or 'none')
    else:
        add('SND-19 6', 'map: an owned pack thing worn or chosen, member of %s (%s)' % (cid, place), bool(m), [r['thing'][:80] for r in m])
rule = [r for r in cov if 'PACKS.md' in r['plan_ref'] and not r['cue_ids'].strip() and 'rule of play' in r['note']]
txt = ' | '.join(r['thing'] + ' ' + r['plan_ref'] + ' ' + r['note'] for r in rule)
need = {'state 2': r'state[s]? [0-9, and]*\b2\b', 'state 9': r'\b9\b', 'state 11': r'\b11\b', 'state 12': r'\b12\b', 'state 10 fall back': r'fall(s)? back|state 10', 'sign-in sheet': r'sign-in'}
miss = [k for k, p in need.items() if not re.search(p, txt)]
add('SND-19 7', 'map: rule of play rows of PACKS.md name the six silent things (states 2, 9, 11, 12, the fall back of state 10, the sign-in sheet)', not miss, 'not found: ' + ', '.join(miss) if miss else '%d rule rows cite PACKS.md' % len(rule))
p8 = [l for l in s112 if re.search(r'(?i)pack', l) and 'WEAPON' in l]
add('SND-19 8', '11.2 has the point on a pack thing heard in a run (WEAPON), with PACKS.md section 14', bool(p8) and 'section 14' in p8[0], (p8[0][:300] if p8 else 'no such point'))
n = sum(l.count('5cf695e2') for l in S)
add('SND-18 4', 'SOUND.md names commit 5cf695e2 in section 1', '5cf695e2' in s1, 'in section 1: %d; in the whole file: %d' % (s1.count('5cf695e2'), n))
old = [i + 1 for i, l in enumerate(S) if '/tmp/lead_cite' in l]
add('SND-17 3', 'SOUND.md names the old trial copy nowhere', not old, old[:10] or 'no line')
os.makedirs(out, exist_ok=True)
with open(os.path.join(out, 'snd19.tsv'), 'w', encoding='utf-8') as f:
    f.write('ruling_point\ttest\tresult\tshown\n')
    for r in rows: f.write('\t'.join(r) + '\n')
bad = [r for r in rows if r[2] != 'holds']
print('tests of SND-17 to SND-19:', len(rows), '| hold', len(rows) - len(bad), '| do not hold', len(bad))
for r in rows: print('  %-14s %-9s %s' % (r[2], r[0], r[1][:120]))
