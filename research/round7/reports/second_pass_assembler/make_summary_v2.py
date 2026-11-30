#!/usr/bin/env python3
"""Writes summary_v2.md from fixes_v2.json and fixes.json."""
import json, os, re, collections, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(HERE, 'fixes_v2.json')))
OLD = {r['pic']: r for r in json.load(open(os.path.join(HERE, 'fixes.json')))}
now = subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p'], env={'TZ': 'America/Boise', 'PATH': os.environ['PATH']}, capture_output=True, text=True).stdout.strip()
GROUPS = ['bodies', 'strips', 'plates and marks', 'cues', 'screens']
ROUTES = ['by code', 'join', 're-test', 'stands', 'waits', 'generator edit', 'generator new', 'compose', 'build check']
o = []
A = o.append
A('# Second pass, fixes file version 2: summary')
A('')
A('Written %s, Mountain Time, by the second-pass assembler. Built by `build_v2.py` under `lead/DECISIONS-SECOND-PASS.md`. Everything here is the lead\'s PROPOSAL carried into rows; nothing here is Brandon\'s approval of a picture. This is the first build with the lead\'s rulings on the reports written over it (`lead/RULINGS-ON-REPORTS.md`, R1 to R4, dated 1:35 AM MT by the lead; rows in `v2_part_rulings.py`). It is before the merge of the three drafters\' `entry_changes.json` and `verdict_changes.json`.' % now)
A('')
A('## How to read the file')
A('')
A('- `fixes_v2.json` has %d rows for %d pictures. `take` and `verdict_now` are the shown take and its verdict at the eleventh landing (`/tmp/LANDED_11.json`); a change of verdict or of shown take is said in `flag` and `next`.' % (len(R), len({r['pic'] for r in R})))
A('- A picture that is to be made has `take` null and `verdict_now` `not made`; its name is mine and is the lead\'s to give.')
A('- A row that depends on another keeps its work route (for example `by code`) with the other row in `after`. The route `waits` is used only for the bodies that LR-B9 holds back behind their plain body.')
A('- Rulings are cited by placeholder: LR231 to LR237 (the lead), `LR-B<n>`, `LR-S<n>`, `LR-U<n>` (the drafts\' own numbers). M1 to M9 are cited as what they became.')
A('- No row has the route `build check`. A test line that only the running game can show is marked `Build check (LR235)` inside the `test` of its row (%d rows).' % sum(1 for r in R if 'Build check' in r['test']))
A('')
A('## Counts')
A('')
A('By group and route (MEASURED by this script on the file):')
A('')
A('| group | ' + ' | '.join(ROUTES) + ' | all |')
A('|---|' + '---|' * (len(ROUTES) + 1))
for g in GROUPS:
    c = collections.Counter(r['route'] for r in R if r['group'] == g)
    A('| %s | ' % g + ' | '.join(str(c.get(x, 0)) for x in ROUTES) + ' | %d |' % sum(c.values()))
c = collections.Counter(r['route'] for r in R)
A('| all | ' + ' | '.join(str(c.get(x, 0)) for x in ROUTES) + ' | %d |' % len(R))
A('')
A('By wave:')
A('')
A('| wave | what it is | rows | ' + ' | '.join(GROUPS) + ' |')
A('|---|---|---|' + '---|' * len(GROUPS))
WN = {1: 'no generator, waits on nothing', 2: 'generator, waits on nothing', 3: 'waits on a row of wave 1 or 2', 4: 'waits on a row of wave 3', 5: 'screens composed next round (leaves the second pass)'}
for w in (1, 2, 3, 4, 5):
    c = collections.Counter(r['group'] for r in R if r['wave'] == w)
    A('| %d | %s | %d | ' % (w, WN[w], sum(c.values())) + ' | '.join(str(c.get(g, 0)) for g in GROUPS) + ' |')
A('')
vn = collections.Counter(r['verdict_now'] for r in R)
A('Verdict now: ' + ', '.join('%s %d' % kv for kv in sorted(vn.items())) + '. Rows flagged as a verdict change: pass to fault or to work %d; fault to pass %d.' % (
    sum(1 for r in R if 'verdict change: pass' in r['flag']), sum(1 for r in R if 'verdict change: fault to pass' in r['flag'])))
A('')
A('Where the rows come from: %d from the first file, %d diagnosed since, %d more that the decisions file changes or adds (of these %d are pictures to be made).' % (
    sum(1 for p in {r['pic'] for r in R} if p in OLD), 46, len({r['pic'] for r in R}) - 135 - 46, sum(1 for r in R if r['verdict_now'] == 'not made')))
A('')

def first_sentences(s, n=230):
    s = s.strip()
    return s if len(s) <= n else s[:n].rsplit(' ', 1)[0] + ' ...'

A('## The rows that go to the generator')
A('')
gen = [r for r in R if r['route'] in ('generator edit', 'generator new') or 'on the generator list' in r['flag']]
A('%d rows. None is a whole screen. No row asks the generator for a size in L, px or percent: code scales and places.' % len(gen))
A('')
for i, r in enumerate(sorted(gen, key=lambda r: (r['wave'], GROUPS.index(r['group']), r['pic'])), 1):
    A('%d. **%s** (%s, %s, wave %d%s). %s' % (i, r['pic'], r['group'], r['route'], r['wave'], ', after ' + r['after'] if r['after'] else '', r['next']))
A('')
fb = [r for r in R if re.search(r'fallback is one|may need one masked|moves to the generator list|joins the generator list', r['flag'] + ' ' + r['next']) and r not in gen]
A('Rows that are not on the list now but may join it (%d): a by-code step or a re-test comes first, and the generator is asked only if that fails.' % len(fb))
A('')
for r in fb:
    cond = [x for x in r['flag'].split('; ') if re.search(r'fallback|may need|generator list', x)]
    A('- %s (%s, wave %d): %s' % (r['pic'], r['route'], r['wave'], cond[0] if cond else 'if the part cannot be lifted cleanly from take 2, the part alone is painted'))
A('')
A('## Rows whose proof is owed')
A('')
def pclass(r):
    t = r['proof']
    if t.startswith('proved') and 'owed' not in t and 'in part' not in t:
        return 'proved'
    if t.startswith('proved') or 'in part' in t[:20]:
        return 'part'
    return 'owed'
pr = [r for r in R if pclass(r) == 'proved']
pp = [r for r in R if pclass(r) == 'part']
ow = [r for r in R if pclass(r) == 'owed']
A('%d of %d rows have the whole proof owed; %d are proved in part (the tool or a reading is proved, a dummy, a tick or a run is still owed); %d are proved (by a helper\'s run or by a ruling that names the case).' % (len(ow), len(R), len(pp), len(pr)))
A('')
A('- Screens to be composed (%d rows): owed for every one. The method is proved on the Pause pilot only (STATED by the pilot\'s notes).' % sum(1 for r in ow if r['route'] == 'compose'))
A('- Proof being run again (1 row): EN101-1. The line is now 36 px in the largest single enclosed region after a 5 by 5 closing, tie band 30 to 42 (R2, R4). What is read so far is all enclosed px: Round 5 EN36-4 reads 0, take 2 reads 92 to 110 (MEASURED, `rulings_drafter_bodies/proof/ring_scan.json`); the reading on the largest region is owed (the bodies drafter runs it).')
A('- Size to be confirmed (3 rows): EN145-2, EN145-4, EN146-3. The proved head sizes are not adopted (R2); the dummies with a lengthened staff are owed.')
A('- The other rows, by group:')
for g in GROUPS:
    xs = [r['pic'] for r in ow if r['group'] == g and r['route'] != 'compose' and r['pic'] not in ('EN101-1', 'EN145-2', 'EN145-4', 'EN146-3')]
    if xs:
        A('  %s (%d): %s' % (g, len(xs), ', '.join(xs)))
A('')
A('Proved rows: ' + ', '.join(r['pic'] + (' (' + r['route'] + ')' if r['route'] != 'by code' else '') for r in pr) + '.')
A('')
A('Proved in part (what is still owed is said in each row\'s `proof`): ' + ', '.join(r['pic'] for r in pp) + '.')
A('')
A('## What changed against the first file')
A('')
MAP = {'code': 'by code', 'draw': 'generator', 'rescore': 're-score', 'entry': 'entry change', 'compose': 'compose', 'brandon': 'for Brandon'}
ct = collections.Counter()
ex = collections.defaultdict(list)
seen = set()
for r in R:
    if r['pic'] in OLD and r['pic'] not in seen:
        seen.add(r['pic'])
        k = (MAP.get(OLD[r['pic']]['route'], OLD[r['pic']]['route']), r['route'])
        ct[k] += 1
        ex[k].append(r['pic'])
A('The 135 pictures of the first file, first-file route against the route now (a picture with two rows is counted on its first row):')
A('')
A('| first file | now | pictures | which |')
A('|---|---|---|---|')
for k, n in sorted(ct.items(), key=lambda kv: (kv[0][0], -kv[1])):
    names = ex[k]
    A('| %s | %s | %d | %s |' % (k[0], k[1], n, ', '.join(names[:12]) + (' and %d more' % (len(names) - 12) if len(names) > 12 else '')))
A('')
A('In words:')
A('')
A('- Screens: no screen goes back to the generator or is patched by code as a picture. All screen faults are `compose` and leave the second pass (LR231). The five UI66 pictures stand (LR223 (4), LR-U9). The six size-only pictures I had as re-score are `compose` (question 10).')
A('- Veterans: all are made by code on the untouched Round 5 veteran, or have the new head painted alone (EN145-2, EN145-4, EN146-3). Three pictures shown as pass become faults under the v2 tool (EN144-1, EN144-4, EN145-6); two are ties for three blind readers (EN146-1, EN146-2).')
A('- The Boggart\'s slab is one new prop; EN99-1, its plate, EN126-1 and AT136-1 m1 to m4 are placed by code behind it. In the first file these were generator draws.')
A('- EN109-1 and the cue boards were generator draws; they are by code now (EN109-1 with one fallback edit; the boards after six cut-outs painted alone).')
A('- The entry-change route is gone: Round 6 entries are not edited (LR237). A corrected Change or Test is written on the row.')
A('- MO16-1 is no longer a question for Brandon in this file: LR233 names MO15-1 as the White Hart.')
A('- Strips: the border-line rows are re-tests under LR226 (6) with the two added lines; the place rows are re-tests under LR-S17 at 0.5 L; AT132-2 m1a and m1b were generator edits and are re-tests first. No row asks for the words "not to scale".')
A('- New keys: `take`, `verdict_now`, `proof`, `wave`. Old keys (fault, saw, checked, entry, device and others) are folded into `why` or left in `fixes.json`.')
A('')
A('## What the lead\'s rulings on the reports changed (R1 to R4)')
A('')
A('The first build was reported at 1:25 AM MT with eight rows needing a ruling. The lead ruled on all eight (`lead/RULINGS-ON-REPORTS.md`, dated 1:35 AM MT). Rows changed, %d in all:' % 23)
A('')
A('- EN146-4 (R2, R4): the second bell is 0.30 L across (dummy reads 0.058, MEASURED). Still by code, wave 1.')
A('- EN101-1 (R2, R4): 5 by 5 closing; line 36 px in the largest single enclosed region; tie band 30 to 42. Still a re-test, wave 1; the proof is being run again.')
A('- EN106-2 (R2, R4): was by code (gamma 0.9), now `generator edit`, wave 2: the dark feather bars painted as pale silver-grey barring, outline held by a mask. Only the log is left out of the camouflage measure; the outer 2 px is not. It joins the generator list.')
A('- EN145-2, EN145-4, EN146-3 (R2): still `generator new`, wave 2, but flagged `size to be confirmed`. The proved head sizes (0.65 to 0.80 L across) are not adopted; a lengthened staff with heads of 0.30 to 0.50 L is tried first. What the generator paints does not depend on the size.')
A('- PR15-4, PR17-5, PR19-4 (R1): the forms are the lead\'s. PR15-4 is a loose spiral of flying sand with no ring edge and no dark eye. PR19-4 is a soft plum-charcoal shadow whose last 1.00 L is the Hob\'s head and ears, with separated silver glints. PR17-5 is drawn in two states (amber segments with a guard inside; ash grey when empty): two cut-outs on one row. The boards PL-PR15, PL-PR17, PL-PR19 and their plates say the same (6 rows).')
A('- AT132-1_m3 (R3): the caption is printed again by code as `Recovery 0.6 s`. Which picture name carries it is still UNKNOWN to me.')
A('- UI85-2_m2, UI86-2_m2, UI86-2_m6, UI86-3_m2, UI86-4_m2 (R4): verdict change fault to pass under LR236, as look references. Each tile prints `The HUD here is not the reference (LR236)`. Their compose rows stay (wave 5).')
A('- UI56-1 (R4): this is the row on the HUD\'s own tile. It existed in the first build; it now carries the Pause fault of the five moments and names each with its size: UI85-2_m2 37.5 by 38.9 pt, UI86-2_m2 and UI86-2_m6 48.1 by 46.0 pt, UI86-3_m2 44.3 by 42.0 pt, UI86-4_m2 33.2 by 36.5 pt (STATED by README and LANDED at the eleventh landing). It is the upright phone\'s tile; three of the five moments are iPad and one is the sideways phone, and LANDED_11 holds no HUD tile for those shapes.')
A('- UI68-3_m1_c (R4): was `compose` with a question, now `re-test`, wave 1: take 4 is measured under LR-U1 and LR-U5; it stays pass if every control and word is whole and inside the safe box, else it is a fault of shape and becomes a compose row.')
A('')
A('Counts moved by these rulings: by code 115 to 114; compose 81 to 80; re-test 35 to 36; generator edit 11 to 12; wave 1 stays 145; wave 2 19 to 20; wave 5 81 to 80; the generator list 22 to 23; fault to pass 8 to 13.')
A('')
A('Record steps that ride on wave 5 rows (they are by code and can be done now, but the picture has one fault and so one row): the five HUD-only moments (verdict to pass, the LR236 line on the tile) and every compose row flagged `verdict change: pass to fault` (the fault is written now, the screen is composed next round).')
A('')
A('## Rows that need a ruling (%d)' % sum(1 for r in R if 'needs ruling' in r['flag']))
A('')
if not any('needs ruling' in r['flag'] for r in R):
    A('None now. The eight of the first build are ruled (section above).')
for r in R:
    if 'needs ruling' in r['flag']:
        A('- %s: %s' % (r['pic'], r['flag'][r['flag'].index('needs ruling'):]))
A('')
A('## Anything I could not route, or routed on a guess')
A('')
nc = [r for r in R if 'needs check' in r['flag']]
A('Rows flagged `needs check` (%d): the route is given, but a fact is UNKNOWN to me and the drafters\' files should confirm it.' % len(nc))
A('')
A('- Gate at the top (LR-S10), 14 plates of AT151, AT152, AT153, AT157, AT158, AT159: which of them draw a gate-relative mark at the bottom is UNKNOWN. Each row says: mirror if the gate is at the bottom, else no change.')
A('- AT108-3_plate1 and _plate2 (LR-S8): which plate holds which tell is UNKNOWN.')
A('- AT135-1_m2b and AT140-1_m2b: which moment shows the third lunge (3.3 L painted against 2.25 L) is UNKNOWN; m2b is my reading.')
A('- AT132-1_m3 caption (LR-S4, R3): the words are ruled (`Recovery 0.6 s`), but no AT132-1 picture is in LANDED_11, so the picture that carries this caption is UNKNOWN.')
A('- UI56-1 is the only HUD tile in LANDED_11 (upright phone). It carries the Pause fault of all five HUD-only moments (R4), though three are iPad and one is the sideways phone. If the drafters\' files name a HUD tile for those shapes, the fault moves there at the merge.')
A('')
A('Not routed (no row):')
A('')
A('- Other pictures that say Dawnreach (a fault of words under L6): not swept. Only UI70-3 is known.')
A('- Other upright pictures with a control or word above y 60 or outside the safe box (LR-U5 with no exception for the HUD): not swept. Only UI56-1 and UI67-3_m3_c have rows.')
A('- AT93-3 m5 to m8 (LR-S11): no row, because the entry calls the ring a harmless root ring and nothing is laid again.')
A('- AT102-3_plate1 and AT115-1_plate1 (LR-S6): no row; they exist and pass.')
A('- Rulings LR-S3, LR-S21, LR-S22, LR-S26, LR-S27 and LR-B2, LR-B3, LR-B13, LR-U2, LR-U12, LR-U14, LR-U15: I found no picture whose verdict they change beyond the rows above. The drafters\' `verdict_changes.json` will add or confirm at the merge.')
A('- R3 adopts a re-test for AT135-2 and a minimum-area rectangle for AT117-3. Neither picture has a row yet; they come with the strips drafter\'s merge files. The same holds for R2\'s LR-B13 (plus or minus 1.3 points) and the six wingspan entries of LR-B5.')
A('- The three cards and BALANCE-feel section 6 whose words R1 changes are the lead\'s to edit; no row here edits them.')
A('- EN100-2: if whole-figure scale does not bring crown and brooch within 4 px, no second way is ruled; the row comes back to the lead.')
A('')
A('## Checks')
A('')
A('`check_v2.py` output is in `check_v2_output.txt`:')
A('')
A('```')
A(open(os.path.join(HERE, 'check_v2_output.txt')).read().rstrip())
A('```')
open(os.path.join(HERE, 'summary_v2.md'), 'w').write('\n'.join(o) + '\n')
print('summary written,', len(o), 'lines; generator rows', len(gen), '; may join', len(fb), '; owed', len(ow), '; proved', len(pr))
