#!/usr/bin/env python3
"""snd21.py <build> [outdir] [older build, default last3]
Tests of the rulings SND-21 (the Stable member) and SND-22 (5.8 rule 6 against the map's row for the store's own sheet)
of Project Planner, Dec 2, 2026. Writes <outdir>/snd21.tsv. My own script."""
import sys, os, re, hashlib
from lib import tsv, write_tsv, HERE, GP
build = sys.argv[1].rstrip('/'); out = sys.argv[2] if len(sys.argv) > 2 else 'out_' + os.path.basename(build)
older = sys.argv[3] if len(sys.argv) > 3 else os.path.join(HERE, 'last3')
S = open(os.path.join(build, 'SOUND.md'), encoding='utf-8').read().split('\n')
cov = tsv(os.path.join(build, 'coverage.tsv'))
rows = []
def add(point, test, ok, shown): rows.append([point, test, 'holds' if ok else 'DOES NOT HOLD', re.sub(r'[\t\n]+', ' ', str(shown))[:320]])
def ids(r): return r['cue_ids'].split('; ')
def num(s): return int(s.replace(',', ''))
# SND-21
st = [r for r in cov if 'U026' in ids(r) and re.search(r'pack', r['thing'], re.I)]
add('SND-21 1', 'no member of U026 is a pack thing', not st, [r['thing'] for r in st] or 'none')
hc = [r for r in cov if 'U010' in ids(r) and re.search(r'horse cloth', r['thing'], re.I) and 'Stable' in r['thing']]
add('SND-21 1', 'the horse cloth stepper in the Stable stands on the map under U010', bool(hc), ['%s (line %d)' % (r['thing'], cov.index(r) + 2) for r in hc] or 'not found')
pk = lambda c: [r['thing'] for r in cov if c in ids(r) and re.search(r'owned pack thing', r['thing'], re.I)]
add('SND-21 1', 'the owned pack thing of the Outfitter (U024) and of the Loadout (U025) stand', bool(pk('U024')) and bool(pk('U025')), pk('U024') + pk('U025'))
a = next((i for i, l in enumerate(S) if re.match(r'#+ 11\.2', l)), 0); b = next((i for i in range(a + 1, len(S)) if re.match(r'#+ 11\.3', S[i])), len(S))
p16 = next((l for l in S[a:b] if re.match(r'16\. ', l)), '')
add('SND-21 1', '11.2 point 16 names U024 and U025 and not U026', 'U024' in p16 and 'U025' in p16 and 'U026' not in p16, re.findall(r'U0\d\d', p16))
add('SND-21 1', '11.2 point 16 says: in the Stable a horse cloth is stepped to, the stepper is on the map (U010), no kind of pack thing is a mount', bool(re.search(r'horse cloth', p16) and 'U010' in p16 and re.search(r'mount', p16)), (re.search(r'[^.]*horse cloth[^.]*\.[^.]*\.', p16) or re.search(r'$', p16)).group(0))
pl = open(os.path.join(GP, 'PACKS.md'), encoding='utf-8').read().split('\n')
add('SND-21 1', 'PACKS.md line 128 names six kinds and no mount (the plan at 5cf695e2)', len(pl) > 127 and not re.search(r'mount', pl[127], re.I) and bool(re.search(r'six|6', pl[127])), pl[127][:300] if len(pl) > 127 else '')
m = re.search(r'(\d+) members are on the map with a sound', p16)
# the things of the map of the build of 12:49 PM, as short hashes of their names (no copy of the map is kept in the
# record): from my copy of that build, or from things_1249_hashes.txt where the copy is not here
def _h(t): return hashlib.md5(t.encode('utf-8')).hexdigest()[:12]
_tp = os.path.join(HERE, 'things_1249_hashes.txt')
if os.path.exists(os.path.join(HERE, 'last2', 'coverage.tsv')):
    ols = set(_h(r['thing']) for r in tsv(os.path.join(HERE, 'last2', 'coverage.tsv')))
    open(_tp, 'w', encoding='utf-8').write('\n'.join(sorted(ols)) + '\n')
else: ols = set(open(_tp, encoding='utf-8').read().split('\n'))
newm = [r for r in cov if _h(r['thing']) not in ols and r['kind'] == 'member' and r['cue_ids'].strip()]
add('SND-21 1', 'the count of members in 11.2 point 16 is the count of members with a sound that the map gained since the build of 12:49 PM', bool(m) and int(m.group(1)) == len(newm), 'the text: %s; by script: %d' % (m.group(1) if m else 'no number', len(newm)))
ev = sum(1 for r in cov if r['kind'] == 'event'); me = len(cov) - ev
snd = sum(1 for r in cov if r['cue_ids'].strip()); lo = sum(1 for r in cov if not r['cue_ids'].strip() and r['note'].startswith('left out'))
rp = sum(1 for r in cov if not r['cue_ids'].strip() and not r['note'].startswith('left out') and 'rule of play' in r['note']); na = len(cov) - snd - lo - rp
mine = (len(cov), ev, me, snd, rp, lo, na)
for i, l in enumerate(S):
    mm = re.search(r'([\d,]+) things \(([\d,]+) events and ([\d,]+) named members of families\); ([\d,]+) use a sound, ([\d,]+) are answered by a rule of play with no sound file, ([\d,]+) are left out on purpose and ([\d,]+) have no answer', l)
    if mm:
        add('SND-21 2', 'the counts of the map in SOUND.md line %d are the counts of coverage.tsv by my script (things, events, members, sound, rule, left out, no answer)' % (i + 1), tuple(num(x) for x in mm.groups()) == mine, 'the text: %s; by script: %s' % (mm.groups(), mine))
    else:
        mm = re.search(r'([\d,]+) things; ([\d,]+) use a sound, ([\d,]+) are answered by a rule of play with no sound file, ([\d,]+) are left out on purpose and ([\d,]+) have no answer', l)
        if mm: add('SND-21 2', 'the counts of the map in SOUND.md line %d are the counts of coverage.tsv by my script (things, sound, rule, left out, no answer)' % (i + 1), tuple(num(x) for x in mm.groups()) == (len(cov), snd, rp, lo, na), 'the text: %s; by script: %s' % (mm.groups(), (len(cov), snd, rp, lo, na)))
u26 = next((l for l in S if l.startswith('| U026 ') and re.search(r'\| \d+ \|\s*$', l)), '')
cells = [c.strip() for c in u26.strip().strip('|').split('|')]
nm = sum(1 for r in cov if r['kind'] == 'member' and 'U026' in ids(r))
add('SND-21 2', 'the row of U026 in the table of section 8 gives the count of its members on the map', bool(cells) and cells[-1].isdigit() and int(cells[-1]) == nm, 'the table: %s; by script: %d' % (cells[-1] if cells else '', nm))
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest() if os.path.exists(p) else 'no file'
for f in ('BUDGET.txt', 'ORDER.tsv', 'cues.tsv', 'music.tsv'):
    add('SND-21', f + ' is byte-equal to the build 78f14baa (my copy last3)', sha(os.path.join(build, f)) == sha(os.path.join(older, f)), sha(os.path.join(build, f))[:16] + ' | ' + sha(os.path.join(older, f))[:16])
# SND-22
a = next((i for i, l in enumerate(S) if re.match(r'#+ 5\.8', l)), 0); b = next((i for i in range(a + 1, len(S)) if re.match(r'#+ 5\.9', S[i])), len(S))
r6 = next((l for l in S[a:b] if re.match(r'6\. ', l)), '')
first = r6.split('. ')[1] if '. ' in r6 else ''
add('SND-22 4', '5.8 rule 6: the first sentence names the ad and not the purchase sheet', 'ad' in first and 'sheet' not in first, first)
add('SND-22 1', '5.8 rule 6 cites STORES.md line 176 and the words stand on that line of the plan', 'line 176' in r6 and 'covers the whole screen' in r6 and 'covers the whole screen' in open(os.path.join(GP, 'STORES.md'), encoding='utf-8').read().split('\n')[175], re.findall(r'STATED \(`STORES.md`[^.]*\.', r6))
sheet = next((r for r in cov if r['thing'] == "The store's own sheet lies over the game"), None)
words = ["music and air carry on", 'unchanged', 'if the phone takes the sound away they fade out in about 0.2 seconds and come back the same way when the sheet is gone']
add('SND-22 2', "5.8 rule 6 says of the store's purchase sheet what the rule row of the map says (STO:7)", sheet is not None and all(w in r6 and w in sheet['note'] for w in words) and 'adds no sound of its own' in r6, [w for w in words if not (w in r6 and sheet and w in sheet['note'])] or 'the three passages stand in both')
add('SND-22 3', '5.8 rule 6 says UNKNOWN: whether the sheet takes the sound on an iPhone or an Android phone', bool(re.search(r'UNKNOWN: whether[^.]*purchase sheet[^.]*iPhone[^.]*Android', r6)), (re.search(r'UNKNOWN:[^.]*\.', r6) or re.search(r'$', r6)).group(0))
old6 = ''
if os.path.exists(os.path.join(older, 'SOUND.md')):
    So = open(os.path.join(older, 'SOUND.md'), encoding='utf-8').read().split('\n')
    old6 = next((l for l in So if l.startswith('6. Under a full-screen ad')), '')
keep = [s for s in re.split(r'(?<=\.) ', old6)[1:] if s and 'purchase sheet' not in s]
add('SND-22 4', 'nothing else of rule 6 changes: every other sentence of the rule as it stood in 78f14baa stands in it', bool(keep) and all(s in r6 for s in keep), '%d sentences of the older rule, %d not found' % (len(keep), sum(1 for s in keep if s not in r6)))
write_tsv(os.path.join(out, 'snd21.tsv'), ['ruling_point', 'test', 'result', 'shown'], rows)
bad = [r for r in rows if r[2] != 'holds']
print('tests of SND-21 and SND-22: %d | hold %d | do not hold %d' % (len(rows), len(rows) - len(bad), len(bad)))
for r in rows: print('  %-14s %-9s %s | %s' % (r[2], r[0], r[1][:110], r[3][:150]))
