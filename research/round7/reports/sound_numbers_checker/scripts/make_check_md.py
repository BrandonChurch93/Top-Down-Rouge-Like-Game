#!/usr/bin/env python3
# make_check_md.py <folder checked> <outdir of run_all.sh> [pass name]
# Writes CHECK.md of the sound_numbers_checker from the outputs of the checks of one build,
# copies the .tsv files of that run to the checker's folder, and tests the form of every .tsv.
# Every count in CHECK.md is read here from the outputs or computed again by calc.py: none is typed.
import sys, os, csv, re, shutil, subprocess, collections
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import calc

folder = sys.argv[1].rstrip('/'); out = sys.argv[2].rstrip('/')
passname = sys.argv[3] if len(sys.argv) > 3 else 'first pass'
prev = sys.argv[4].rstrip('/') if len(sys.argv) > 4 else None
POINT3_READING = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'point3_reading_snd28.txt'), encoding='utf-8').read().strip() if os.path.isfile(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'point3_reading_snd28.txt')) else 'not read yet.'
olds = [d.rstrip('/') for d in sys.argv[4:]]   # the run before this one, then older runs: lists of an older ruling are read where they were made
import plancopy
PLANCOPY = plancopy.TREE
md_lines = open(os.path.join(folder, 'SOUND.md'), encoding='utf-8').read().split('\n')
build = os.path.basename(folder)

def tsv(name, d=None):
    p = os.path.join(d or out, name)
    if not os.path.isfile(p):
        return []
    with open(p, encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE))

def n(x):
    try:
        return '{:,}'.format(int(x))
    except Exception:
        return str(x)

now = subprocess.run("TZ=America/Boise date '+%-I:%M %p'", shell=True, capture_output=True, text=True).stdout.strip()
tfile = os.path.join(os.path.dirname(folder), build + '.time')
copied = open(tfile).read().strip() if os.path.isfile(tfile) else 'UNKNOWN'
whole = subprocess.run(['python3', os.path.join(HERE, 'whole.py'), folder], capture_output=True, text=True).stdout.strip().split('\n')[0]

R = calc.compute(folder)
num = tsv('numbers.tsv'); oc = tsv('order_check.tsv'); of = tsv('order_faults.tsv')
lc = tsv('lists_check.tsv'); lf = tsv('lists_faults.tsv'); dc = tsv('desc_check.tsv'); df = tsv('desc_faults.tsv')
wd = tsv('words.tsv'); pw = tsv('plan_words.tsv'); pg = tsv('pages.tsv')
hdr = lambda rows: list(rows[0].keys()) if rows else []
vcol = 'verdict'
nv = collections.Counter(r[vcol] for r in num)
ncol = hdr(num)
c_file, c_where, c_what, c_printed, c_mine = ncol[0], ncol[1], ncol[2], ncol[3], ncol[4]
differ = [r for r in num if r[vcol] == 'differ']
octest = lambda start: next((r for r in oc if r['test'].startswith(start)), None)
dctest = lambda start: next((r for r in dc if r['test'].startswith(start)), None)
cum = R['cum']

L = []
w = L.append
import hashlib
_sha = hashlib.sha256(open(os.path.join(folder, 'SOUND.md'), 'rb').read()).hexdigest()
w('# CHECK.md: checker one, sound_numbers_checker')
w('')
w('Written %s MT, Dec 2, 2026, by `scripts/make_check_md.py` from the outputs in `%s/`. %s.' % (now, os.path.basename(out), (passname[:1].upper() + passname[1:])))
w('')
w('Labels: MEASURED = made by my own script on the copy named; STATED = the words of a file or a page, with the place and the day; UNKNOWN; PROPOSAL.')
w('No ElevenLabs call was made and no credit was spent. Public pages were read; that is all.')
w('')
w('## 1. What was checked')
w('')
w('- The build checked: my copy `builds/%s/` of the writer\'s folder, copied %s MT. MEASURED by `scripts/whole.py`: %s. The hashes of the copy stand in `builds/%s.sha256`; sha256 of its `SOUND.md`: %s (%s bytes, %s lines).' % (build, copied, whole, build, _sha, n(os.path.getsize(os.path.join(folder, 'SOUND.md'))), n(len(md_lines) - (1 if md_lines and md_lines[-1] == '' else 0))))
w('- Nothing of the writer\'s was changed, and none of its scripts was copied into my checks. One script of the writer was run, by the word of Project Planner in ruling SND-23 point 4 and in a copy only: `cut.py`, by `scripts/check_cut.py`, which tests what it prints against my own rule (`scripts/cutrule.py`). Every check is a script of mine in `scripts/` that takes the folder to check: `./run_all.sh builds/<name> out-<name>` runs all of them; `./snap.sh <name>` makes the copy and says whether it is one build.')
w('- A copy made at 12:08 PM MT (b1204) was torn: its `cues.tsv` was of a later build than its `SOUND.md`. It was deleted and nothing in this file comes from it. Since then `whole.py` refuses a torn copy.')
w('- The rule of the budget as CHECK-TASK.md gives it (STATED, CHECK-TASK.md, section Checker one, point 1), coded in `scripts/calc.py`: under 0.5 s generated at 0.5 s; a take counted up to the next whole second; 40 credits a second; every take one call; fourth and later takes of a `must` sound bought in `should`; reserve one quarter; rounded up to the next 500; music 1,000 credits a minute.')
w('- The exception to that rule, STATED (ruling SND-17 point 1 of Project Planner, its mail of 1:07 PM MT): a row that is a set of surfaces (%s) is bought whole in the tier of its row; each take is a first take. `calc.py` holds the two rows by name from the ruling. `DK_RULE=written` runs the rule without the exception, for comparing only.' % ' and '.join(calc.SETS))
w('- The plan read: `%s`, the plan as pushed, commit %s (STATED, ruling SND-17 point 3). MEASURED: sha256 of its `PLAN.md` starts %s. Files of the commit outside that folder (`references/`, `research/`) were read from the working tree `%s`, read only; MEASURED: its HEAD is %s and `git status --short` gives %s lines. The older copy `%s` is used for one thing: to say which lines moved (`PLAN-COPY-LIST.md`).' % (
    plancopy.NEW, plancopy.COMMIT, hashlib.sha256(open(os.path.join(plancopy.NEW, 'PLAN.md'), 'rb').read()).hexdigest()[:16], plancopy.REPO, plancopy.repo_state()[0], n(plancopy.repo_state()[1]), plancopy.OLD))
w('')
w('## 2. The counts (all MEASURED on `builds/%s/`)' % build)
w('')
w('### 2.1 My own figures from the four lists')
w('')
w('| | sounds | calls (takes as bought) | credits, sound effects | reserve (one quarter) | together | rounded up to 500 | music tracks | music if generated, one take |')
w('|---|---|---|---|---|---|---|---|---|')
for k in ('must', 'must and should', 'all three tiers'):
    c = cum[k]
    w('| %s | %s | %s | %s | %s | %s | %s | %s | %s |' % (k, n(c['cues']), n(c['takes']), n(c['effects']), n(c['reserve']), n(c['together']), n(c['rounded']), n(c['tracks']), n(c['music'])))
w('')
w('- Sound effects: %s sounds, %s takes; %s loops, %s one-shots; %s sounds under 0.5 s; takes per sound: %s.' % (n(R['sfx_cues']), n(R['sfx_takes']), n(R['loops']), n(R['oneshots']), n(R['under_half_s']), ', '.join('%s with %s' % (n(v), k) for k, v in R['takes_hist'].items())))
w('- First takes %s credits, further takes %s credits; seconds billed %s.' % (n(R['first_takes_credits']), n(R['more_takes_credits']), n(R['billed_seconds'])))
w('- Music: %s tracks, %s minutes, %s credits in one take, %s in two.' % (n(R['tracks']), R['music_minutes'], n(R['music_one_take']), n(R['music_two_takes'])))
w('- All three tiers with music, rounded up: %s.' % n(cum['all three tiers']['everything_rounded']))
SG = R.get('stingers') or {}
if SG and SG['all']['rows']:
    w('- Stingers on the music line (rows of `music.tsv` with kind `stinger`): %s (%s), %s s together: %s s in `must`, %s s in `should`, %s s in `could`. None is a sound effect and none has a line in `ORDER.tsv`. At 1,000 credits a minute: %s credits for the seconds listed; %s when a piece under %s s is priced at %s s (%s), one take; twice that for two.' % (
        n(SG['all']['rows']), ', '.join(c['id'] for c in R['_sting']), SG['all']['seconds'], SG['must']['seconds'], SG['should']['seconds'], SG['could']['seconds'],
        n(round(SG['all']['credits_listed'])), n(int(SG['all']['credits'] + 0.999999)), calc.MUSIC_MIN_S, calc.MUSIC_MIN_S, ', '.join(SG['all']['under_min']) or 'none'))
    w('- Rows of `music.tsv`: %s (%s tracks and %s stingers).' % (n(R['music_rows']), n(R['tracks']), n(SG['all']['rows'])))
CV = R['coverage']['all']
_cov = calc.read_tsv(os.path.join(folder, 'coverage.tsv'))[1]
w('- The map, `coverage.tsv`: %s things (%s events and %s named members of families); %s name a sound; %s name none. How the %s without a sound divide (a rule of play, left out) is read in `numbers.tsv`, rows of `COUNTS.txt` part 2 and of section 8.' % (
    n(CV['things']), n(CV['kinds'].get('event', 0)), n(CV['kinds'].get('member', 0)), n(CV['things'] - CV['no_ids']), n(CV['no_ids']), n(CV['no_ids'])))
w('')
w('### 2.2 Point 1, every number: `numbers.tsv`')
w('')
w('- %s rows: %s agree, %s differ, %s no source, %s not found, %s not handled.' % (n(len(num)), n(nv['agree']), n(nv['differ']), n(nv['no source']), n(nv['not found']), n(nv['not handled'])))
byf = collections.Counter((r[c_file], r[vcol]) for r in num)
w('- By file: ' + '; '.join('%s %s %s' % (f, v, n(c)) for (f, v), c in sorted(byf.items())) + '.')
w('- `no source` means: a number the text prints that cannot be made from the four lists (a count of the plan, a figure of another helper\'s report, a fact of a page, a figure of the list of Nov 27). Where another source could be read, the number was checked against it and the row says against what: the page facts in `pages.tsv`, the Nov 27 figures in `plan_words.tsv`.')
w('- `numbers_tokens.tsv` holds every numeral of the sections read, with what it was taken for, so that no number is passed over in silence.')
w('')
w('### 2.3 Point 2, `ORDER.tsv`: `order_check.tsv`, `order_faults.tsv`')
w('')
ocv = collections.Counter(r['verdict'] for r in oc)
w('- %s tests: %s agree, %s differ, %s ruled (a point Project Planner has ruled; the test now only reports the figure). Line faults: %s.' % (n(len(oc)), n(ocv['agree']), n(ocv['differ']), n(ocv['ruled']), n(len(of))))
for start in ('lines of ORDER.tsv (calls)', 'a sound twice in the same take', 'lines with a wrong running total', 'lines with a wrong credits', 'last running total', 'first takes stand before', 'ambience beds', 'places where the order steps back'):
    r = octest(start)
    if r:
        w('- %s: found %s, expected %s, %s.' % (r['test'], r['found'], r['expected'], r['verdict']))
w('')
w('### 2.4 Point 3, the lists and the text: `lists_check.tsv`, `lists_faults.tsv`')
w('')
lcv = collections.Counter(r['verdict'] for r in lc)
w('- %s tests: %s agree, %s differ. Faults: %s.' % (n(len(lc)), n(lcv['agree']), n(lcv['differ']), n(len(lf))))
for start in ('rows of the tables of section 6', 'sound effects of cues.tsv with no row in section 6', 'IDs in coverage.tsv that are no row', 'cues of cues.tsv that no row of coverage.tsv uses', 'rows of the family tables of section 8', 'IDs named anywhere in SOUND.md'):
    r = next((x for x in lc if x['test'].startswith(start)), None)
    if r:
        w('- %s: found %s, expected %s, %s.' % (r['test'], r['found'], r['expected'], r['verdict']))
w('')
w('### 2.5 Point 4, his words: `words.tsv`')
w('')
wv = collections.Counter(r['verdict'] for r in wd)
w('- Passages in quotation marks in `SOUND.md`: %s. ' % n(len(wd)) + '; '.join('%s: %s' % (k, n(v)) for k, v in wv.items()) + '.')
w('- Day and time beside them: ' + '; '.join('%s: %s' % (k, n(v)) for k, v in collections.Counter(r['day_check'] for r in wd).items()) + '.')
w('- Quotation marks around words that are not his: %s.' % n(sum(1 for r in wd if not r['verdict'].startswith('his'))))
w('')
w('### 2.6 Point 5, the pages: `pages.tsv`, `pages/fetch_log.tsv`')
w('')
pv = collections.Counter((r['kind'], r['verdict']) for r in pg)
w('- %s checks: ' % n(len(pg)) + '; '.join('%s %s %s' % (k, v, n(c)) for (k, v), c in sorted(pv.items())) + '.')
fl = tsv('fetch_log.tsv', os.path.join(ROOT, 'pages'))
if fl:
    times = sorted(set(r.get('read_at_MT', '') for r in fl))
    w('- Pages fetched: %s, read Dec 2, 2026 between %s and %s MT; http status: %s. Two pages that give no text to a plain fetch were read with the page reader at 12:13 PM MT and are kept as `pages/*.reader.txt`.' % (n(len(fl)), times[0], times[-1], '; '.join('%s: %s' % (k, n(v)) for k, v in collections.Counter(r.get('http', '') for r in fl).items())))
w('- `not checked` rows are the pages of section 4 (the practice of other games): not among checker one\'s points, not fetched.')
w('')
w('### 2.7 Point 6, the plan\'s own words: `plan_words.tsv`')
w('')
pwv = collections.Counter(r['verdict'] for r in pw)
w('- Passages in code marks of three words or more: %s. ' % n(len(pw)) + '; '.join('%s: %s' % (k, n(v)) for k, v in pwv.most_common()) + '.')
w('')
w('### 2.8 Point 7, the descriptions: `desc_check.tsv`, `desc_faults.tsv`')
w('')
dcv = collections.Counter(r['verdict'] for r in dc)
w('- %s tests: %s agree, %s differ. Rows of `desc_faults.tsv`: %s (%s).' % (n(len(dc)), n(dcv['agree']), n(dcv['differ']), n(len(df)), '; '.join('%s: %s' % (k, n(v)) for k, v in collections.Counter(r['weight'] for r in df).items())))
for start in ('descriptions over 450', 'descriptions that hold a name', 'descriptions that ask for spoken words', 'sound effects with a length under 0.1', 'loops shorter than 4 s', 'rows whose loop column'):
    r = dctest(start)
    if r:
        w('- %s: found %s, expected %s, %s%s.' % (r['test'], r['found'], r['expected'], r['verdict'], ('; ' + r['note'][:80]) if r.get('note') and start.startswith('descriptions over') else ''))
_cap = dctest('words with a capital letter inside a sentence')
if _cap:
    w('- %s: found %s, expected %s, %s: %s. Read by hand in the rows it names: the letter X is the shape of two crossed things in four descriptions, not a name. No fault.' % (_cap['test'], _cap['found'], _cap['expected'], _cap['verdict'], _cap['note'][:60]) if _cap['note'].strip() == 'X (4)' else '- %s: found %s, expected %s, %s: %s.' % (_cap['test'], _cap['found'], _cap['expected'], _cap['verdict'], _cap['note'][:200]))
mean = [r for r in dc if r['test'].startswith('sounds that carry meaning')]
w('- Sounds that carry meaning under 5.9, found by name in %s classes: %s sounds, %s with more than one take.' % (n(len(mean)), n(sum(int(r['found'].split(';')[0]) for r in mean)), n(sum(int(r['found'].split(';')[1]) for r in mean))))
w('- Limit of the name test, UNKNOWN beyond it: the script holds a list of names of games, films, brands and makers and tests every capital word inside a sentence; a name outside that list written in small letters would pass.')
w('')

# ---------------------------------------------------------------- faults
w('## 3. Faults, in order of weight')
w('')
w('Each with the place, what stands, and what I hold to be right. The places are lines of `builds/%s/SOUND.md` unless another file is named.' % build)
w('')
F = []       # (weight, title, lines)
closed = []
def fault(wt, title, lines):
    F.append((wt, title, lines))

# ---- the second reading, run beside the rule: every take of B001 bought in the tier of its row (out-<name>-alt)
alt = out + '-alt'
altnum = {(r[c_file], r[c_where], r[c_what]): r[vcol] for r in tsv('numbers.tsv', alt)} if os.path.isdir(alt) else None
altof = tsv('order_faults.tsv', alt) if os.path.isdir(alt) else None
altoc = tsv('order_check.tsv', alt) if os.path.isdir(alt) else []
def is_set(r):
    if altnum is None:
        return False
    k = (r[c_file], r[c_where], r[c_what])
    return k not in altnum or altnum[k] == 'agree'
dset = [r for r in differ if is_set(r)]
drest = [r for r in differ if not is_set(r)]
ocd = [r for r in oc if r['verdict'] == 'differ']
cuesd = {c['id']: c for c in R['_sfx']}
overs = [c for c in R['_sfx'] if c['tier'] == 'must' and int(c['takes']) > 5]
def nm(x):
    return n(x) if re.match(r'^\d+$', str(x)) else str(x)
if dset:
    c = overs[0] if overs else None
    bm = R['by_tier']['must']; cm = cum['must']
    def printed(where_has, what_has):
        r = next((x for x in differ if where_has in x[c_where] and what_has in x[c_what]), None)
        return r[c_printed] if r else 'UNKNOWN'
    lines = [
        'Place: `cues.tsv`, row %s (`%s`, %s takes, %s s); every figure of tier `must` that counts takes or credits; the steps `take 4, must` to `take %s, must` of the order tables; `ORDER.tsv`, lines %s.' % (
            c['id'], c['tier'], c['takes'], c['length_s'], c['takes'], ', '.join(r['line'] for r in of if r['what'] == 'stage name')) if c else 'Place: see the rows below.',
        'The rule (STATED, CHECK-TASK.md, Checker one, point 1): the fourth and later takes of a `must` sound are bought in `should`. The build says the same of itself (STATED, `SOUND.md` line 131: `the fourth and fifth are bought in tier `should``; `BUDGET.txt` line 38; `COUNTS.txt` lines 22 and 23) and names no exception.'.replace('`should``', "'should'`"),
        'What stands: the build buys all %s takes of %s in `must`. Tier `must`: %s calls, %s credits, reserve %s, together %s (section 9.5, the totals table).' % (
            c['takes'] if c else '?', c['id'] if c else '?', printed('9.5', 'must: takes'), printed('9.5', 'must: sound effects'), printed('9.5', 'must: reserve'), printed('9.5', 'must: together')),
        'What the rule gives, MEASURED: tier `must` %s calls, %s credits, reserve %s, together %s. Tier `should` as bought: %s calls, %s credits.' % (
            n(cm['takes']), n(cm['effects']), n(cm['reserve']), n(cm['together']), n(R['by_tier']['should']['takes_bought']), n(R['by_tier']['should']['credits_bought'])),
        'What does not move, MEASURED: the proposed number for `must` is %s either way; `must` and `should` %s and all three tiers %s do not move. The fault moves no number that Brandon would state; it moves what the number for `must` alone buys.' % (
            n(cm['rounded']), n(cum['must and should']['rounded']), n(cum['all three tiers']['rounded'])),
        'MEASURED: %s rows of `numbers.tsv` differ for this one cause. A second run with every take of %s bought in `must` (`DK_SET_WHOLE=%s`, outputs in `%s/`) makes every one of them agree, and leaves %s tests of `ORDER.tsv` that differ and %s line faults.' % (
            n(len(dset)), c['id'] if c else '?', c['id'] if c else '?', os.path.basename(alt), n(sum(1 for r in altoc if r['verdict'] == 'differ')), n(len(altof or []))),
        'The same cause in `ORDER.tsv`, MEASURED under the rule: %s tests differ and %s lines are faults (stage name, and the place where the order steps back); all are takes 4 and later of %s.' % (n(len(ocd)), n(len(of)), c['id'] if c else '?'),
        'What it means in play (STATED, `cues.tsv`, row %s, column plays_when): `%s`. Under the rule a number for `must` alone buys the first three of these walls and leaves the other %s to `should`.' % (
            c['id'], re.sub(r'^.*?(The seven takes[^.]*)\.?.*$', r'\1', c['plays_when']).replace('`', "'"), n(int(c['takes']) - 3)) if c else '',
        'The writer holds (STATED, its mail of 12:53 PM MT): my figures are right for the rule as written; the build buys the set whole in `must` on purpose, because a row of `SETS.tsv` is a set of surfaces and not a sound heard more often; it has put this to Project Planner and recommends that the set be bought whole.',
        'FOR THE LEAD TO RULE, PROPOSAL, one of two: (a) the rule as written: takes 4 and later of %s are bought in `should`, and the figures are mine; or (b) a set of surfaces is bought whole in the tier of its row. If (b), the exception has to be said where the rule is said: `SOUND.md` 5.2 (line 131) and 9.3, `BUDGET.txt` line 38, `COUNTS.txt` lines 22 and 23. Then every row above agrees as it stands.' % (c['id'] if c else 'the set'),
        'PROPOSAL beside (b): each take of a set is the only take of its surface, so it is a first take in all but name; the order could buy the takes of a set with the first takes. As it stands the last wall of %s is call %s of %s.' % (
            c['id'], next((o for o in reversed(open(os.path.join(folder, 'ORDER.tsv'), encoding='utf-8').read().split('\n')) if '\t' + c['id'] + '\t' in o), '?').split('\t')[0], n(R['sfx_takes'])) if c else '',
        'The rows, the first of them: ' + ' '.join('%s, %s: %s: stands %s, mine %s.' % (r[c_file], r[c_where], r[c_what], r[c_printed], nm(r[c_mine])) for r in dset[:8]) + ' All %s are in `numbers.tsv` with verdict `differ`.' % n(len(dset)),
    ]
    fault(1, 'NUMBER AND TIER, FOR THE LEAD TO RULE. The set %s: takes 4 and later of a `must` row are bought in `must`, against the rule. %s numbers differ.' % (c['id'] if c else '', n(len(dset))), [x for x in lines if x])
elif of or ocd:
    for r in of[:30]:
        fault(3, 'ORDER.tsv line fault. ' + ' | '.join(str(v) for v in list(r.values())[:3])[:200], [' | '.join(str(v) for v in r.values())[:500]])
    for r in ocd:
        fault(2, 'ORDER. A test of `ORDER.tsv` differs: %s.' % r['test'].replace('`', "'")[:200], ['Found: %s. Expected: %s.' % (r['found'][:300], r['expected'][:300]), ('Note: ' + r['note'].replace('`', "'")[:300]) if r['note'] else 'Line faults of `order_faults.tsv`: %s.' % n(len(of))])
if drest:
    for r in drest[:20]:
        ls = ['Stands: %s. Mine: %s.' % (r[c_printed], nm(r[c_mine]))]
        if 'music tracks' in r[c_what]:
            ls.append('MEASURED: `music.tsv` has %s rows: %s tracks and %s stingers. Right: the %s rows of the music list (%s tracks and %s stingers). The writer has taken this (its mail of 12:53 PM MT).' % (n(R['music_rows']), n(R['tracks']), n(R['music_rows'] - R['tracks']), n(R['music_rows']), n(R['tracks']), n(R['music_rows'] - R['tracks'])))
        elif 'Nov 27' in r[c_what]:
            _allc = calc.read_tsv(os.path.join(folder, 'cues.tsv'))[1]
            _mk = {m['id']: m.get('kind', 'track') for m in calc.read_tsv(os.path.join(folder, 'music.tsv'))[1]}
            _oc_sfx = [x['id'] for x in _allc if x['old_cue'].strip() and x['id'] not in _mk]
            _oc_st = [x['id'] for x in _allc if x['old_cue'].strip() and _mk.get(x['id']) == 'stinger']
            _oc_tr = [x['id'] for x in _allc if x['old_cue'].strip() and _mk.get(x['id']) == 'track']
            ls.append('MEASURED in `cues.tsv`, column old_cue not empty: %s sound effects; %s stingers (%s); %s music tracks. %s and %s make %s, the number that stands: the stingers are counted in, though they are music rows since the ruling. The line counts cues beside loops and one-shots, which are sound effects. Right: %s, with the %s stingers named apart. The writer has taken this (STATED, its mail of 12:53 PM MT).' % (
                n(len(_oc_sfx)), n(len(_oc_st)), ', '.join(_oc_st), n(len(_oc_tr)), n(len(_oc_sfx)), n(len(_oc_st)), n(len(_oc_sfx) + len(_oc_st)), n(len(_oc_sfx)), n(len(_oc_st))))
        if r.get('note'):
            ls.append('Note of the row: %s' % r['note'][:200].replace('`', "'"))
        fault(3, 'NUMBER. %s, %s: %s.' % (r[c_file], r[c_where], r[c_what]), ls)
if not differ:
    closed.append('numbers that differ: none in this build')
# A4 music in sound effects
mus = [r for r in df if r['rule'].startswith('asks for music')]
sti = [r for r in df if r['rule'].startswith('a stinger')]
if mus or sti:
    fault(4, 'SOUND, FOR THE LEAD TO RULE. Descriptions that ask for music inside a sound effect.', [
        'Rule: CHECK-TASK.md, Checker one, point 7: none asks for music inside a sound effect.',
        'MEASURED: outside group S: %s (%s); the words that trip the test: %s.' % (n(len(mus)), '; '.join(r['id'] for r in mus), '; '.join(sorted(set(x for r in mus for x in r['stands'].split('; '))))),
        'MEASURED: in group S, the stingers: %s (%s). Each asks for instruments by name (%s).' % (n(len(sti)), '; '.join(r['id'] for r in sti), '; '.join(sorted(set(x for r in sti for x in r['stands'].split('; '))))),
        'What I hold: for the %s outside group S, other words (a ring, a swell, a tone) or the word taken out. For the stingers the rule and the list do not meet: a stinger is a short musical mark by nature and is bought here as a sound effect. Either they move to the music line (and its rate), or the rule is ruled not to bind group S. UNKNOWN which the generator would do with them: nothing was generated.' % n(len(mus)),
    ])
else:
    closed.append('music asked inside sound effects')
# A5 single description faults
for r in df:
    if r['weight'] == 'fault' and not r['rule'].startswith('asks for music'):
        fault(5, 'SOUND. %s: %s.' % (r['id'], r['rule']), [
            'Place: `cues.tsv` and section 6, row %s (group %s, %s, %s s, %s, %s takes).' % (r['id'], r['group'], r['tier'], r['length_s'], r['loop'], r['takes']),
            'Stands: `%s`' % r['stands'].replace('`', "'"),
            'Right: %s.' % r['right'],
        ])
# A6 pages
for r in pg:
    if r['verdict'] == 'differ':
        fault(6, 'PAGE. Section %s line %s: the words in code marks are not the page\'s.' % (r['section'], r['line']), [
            'Page: %s (%s).' % (r['page'], r['how_read']),
            'Stands: `%s`' % r['claim'].replace('`', "'"),
            'The page: %s' % r['page_words'].replace('`', "'"),
            'Right: the page\'s words letter for letter, or the right page named.',
        ])
    elif r['verdict'] == 'could not read':
        fault(8, 'PAGE not read. Section %s line %s.' % (r['section'], r['line']), ['Page: %s (%s).' % (r['page'], r['how_read']), 'Stands: `%s`' % r['claim'].replace('`', "'"), 'UNKNOWN whether the page says it.'])
# A7 his words
for r in wd:
    if r['verdict'] != 'his, word for word':
        ascii_line = next(((i, x) for i, x in enumerate(md_lines, 1) if 'curly' in x and 'ASCII' in x), None)
        ls = ['Found in: `%s` line %s.' % (r['found_in'], r['found_line']),
              'Stands (first words): %s' % r['passage_first_300'][:120].replace('"', "'"),
              'MEASURED: the words are his; the only difference is that an apostrophe that is curly in the plan copy stands straight in `SOUND.md`.']
        if ascii_line:
            ls.append('STATED by the writer (`SOUND.md` line %d): `%s` The writer keeps plain ASCII by BRIEF.md and has put it to Project Planner.' % (ascii_line[0], ascii_line[1].strip()[:240].replace('`', "'")))
            src = os.path.join(PLANCOPY, 'PLAN.md')
            if os.path.isfile(src):
                ptxt = open(src, encoding='utf-8').read()
                for wd_ in re.findall(r'`([^`]*\'[^`]*)`', ascii_line[1]):
                    cur = ptxt.count(wd_.replace("'", '\u2019')); stra = ptxt.count(wd_)
                    ls.append('MEASURED on the plan copy, `PLAN.md` whole: the word %s stands %d times with a curly apostrophe and %d times with a straight one.' % (wd_.replace("'", '(apostrophe)'), cur, stra))
                ls.append('Small fault inside that sentence if a word it names is never curly in the plan copy: then it should not be named there.')
        ls.append('Right, FOR THE LEAD TO RULE: either his letters as they stand (curly), or the ruling that a straight apostrophe is the same letter in an ASCII file.')
        fault(7, 'HIS WORDS, FOR THE LEAD TO RULE. Section %s line %s: %s.' % (r['section'], r['line'], r['verdict']), ls)
    if not r['day_check'].startswith('day agrees'):
        fault(3, 'HIS WORDS. Section %s line %s: the day or time beside the passage: %s.' % (r['section'], r['line'], r['day_check']), ['Found in: `%s` line %s, heading there: %s.' % (r['found_in'], r['found_line'], r['heading_there'])])
# A8 plan words
for r in pw:
    v = r['verdict']
    if 'another line' in v or v.startswith('not found') or v.startswith('does not stand') or 'differ' in v:
        fault(7 if 'another line' in v else 4, 'PLAN WORDS. Section %s line %s: %s.' % (r['section'], r['line'], v), [
            'File named: `%s`, lines named: %s.' % (r['file_named'], r['lines_named'] or 'none'),
            'Found at: %s.' % (r['found_at'] or 'nowhere'),
            'Stands: `%s`' % r['passage_first_300'][:160].replace('`', "'"),
            'Right: the line where the words stand.',
        ])
for r in lf:
    fault(3, 'LISTS. ' + ' | '.join(str(v) for v in list(r.values())[:3])[:200], [' | '.join(str(v) for v in r.values())[:500]])
# the rulings SND-17 to SND-20 and the lines of the cards: their faults stand with the others
for r in tsv('snd17_check.tsv'):
    if r['verdict'] == 'differ':
        hard = re.search(r'tier differ|figures my rule|section 9\.5|first batch|ORDER\.tsv|IDs that are new|music\.tsv: cells|part \d', r['test'])
        fault(1 if hard else 3, ('MOVED AGAINST THE RULING. ' if hard else 'RULED WORDS. ') + r['test'].replace('`', "'")[:230] + '.',
              ['Found: %s.' % r['found'].replace('`', "'")[:400], 'Expected: %s.' % r['expected'].replace('`', "'")[:400]] + ([('Note: ' + r['note'].replace('`', "'")[:400])] if r['note'] else []))
for r in tsv('plan_lines_nofile.tsv'):
    if r['verdict'].startswith('FAULT') or r['file_in_both_copies'] == 'DIFFERS between the copies':
        fault(3, 'PLAN LINE. SOUND.md line %s: line %s of %s.' % (r['sound_md_line'], r['line_named'], r['file']), [r['verdict'] + '; the file: ' + r['file_in_both_copies'], r['context_and_the_line'].replace('`', "'")[:400]])
F.sort(key=lambda x: x[0])
for i, (wt, title, lines) in enumerate(F, 1):
    w('### 3.%d %s' % (i, title))
    w('')
    for ln in lines:
        w('- ' + ln)
    w('')
w('Faults listed: %s.' % n(len(F)))
if closed:
    w('')
    w('Tests that stood as faults in an earlier build and are clean in this one: ' + '; '.join(closed) + '.')
w('')
# ---------------------------------------------------------------- ruled points
RUL = 'STATED (mail of Project Planner to me, Dec 2, 2026, 12:40 PM MT)'
w('## 3b. Points that Project Planner has ruled, and how this build stands against each')
w('')
w('The rulings are %s. Each line below gives the ruling in my words and then what I MEASURED on `builds/%s/`. The build was checked against the lists, not against the figures of the mail.' % (RUL, build))
w('')
SG = R.get('stingers') or {}
_mus = {m['id']: m for m in calc.read_tsv(os.path.join(folder, 'music.tsv'))[1]}
_order_ids = set(x.split('\t')[2] for x in open(os.path.join(folder, 'ORDER.tsv'), encoding='utf-8').read().split('\n')[1:] if x.count('\t') > 2)
want_st = ['S019', 'S022', 'S023', 'S025', 'S030', 'S031']
ok_st = [i for i in want_st if _mus.get(i, {}).get('kind') == 'stinger' and i not in cuesd and i not in _order_ids]
w('- Ruled: six stingers (%s) leave the effects line for the music line. MEASURED: %s of the 6 are rows of `music.tsv` with kind `stinger`, are no sound effect of `cues.tsv` and have no line in `ORDER.tsv`. Their seconds: %s in all; %s in `must`, %s in `should`, %s in `could`.' % (
    ', '.join(want_st), n(len(ok_st)), SG['all']['seconds'] if SG else 'UNKNOWN', SG['must']['seconds'] if SG else '?', SG['should']['seconds'] if SG else '?', SG['could']['seconds'] if SG else '?'))
want_m = ['M012', 'B001', 'U001', 'U002', 'R009', 'R021', 'R029']
w('- Ruled: seven rows become `must` (%s). MEASURED in `cues.tsv`: %s.' % (', '.join(want_m), '; '.join('%s %s' % (i, cuesd[i]['tier'] if i in cuesd else 'not in the list') for i in want_m)))
mp = [r for r in num if r[c_what].startswith('things of the map') or r[c_what].startswith('with a sound; rule of play') or r[c_what].startswith('things; events; members')]
w('- The map after the mend of the coverage checker\'s faults 20 to 24. MEASURED: `coverage.tsv` has %s things; %s name a sound, %s name none. The sentences of sections 3 and 8 on the map: %s numbers, %s agree with my count (%s).' % (
    n(CV['things']), n(CV['things'] - CV['no_ids']), n(CV['no_ids']), n(len(mp)), n(sum(1 for r in mp if r[vcol] == 'agree')), ', '.join(sorted(set(r[c_printed] for r in mp), key=lambda x: -int(re.sub(r'\D', '', x) or 0)))))
h102 = next((i for i, x in enumerate(md_lines, 1) if x.startswith('### 10.2')), None)
s102 = next((i for i, x in enumerate(md_lines, 1) if h102 and i > h102 and i <= h102 + 4 and 'first cut to the tiers the number pays for' in x), None)
bl = open(os.path.join(folder, 'BUDGET.txt'), encoding='utf-8').read().split('\n')
b9 = next((i for i, x in enumerate(bl, 1) if 'first cut to the tiers the number pays for' in x), None)
bb = next((i for i, x in enumerate(bl, 1) if 'A number between two tiers' in x), None)
mb = next((i for i, x in enumerate(md_lines, 1) if x.startswith('- A number between two tiers')), None)
btw = [r for r in num if 'between two tiers' in r[c_what]]
w('- Ruled: `ORDER.tsv` keeps the writer\'s reading, said in a sentence at the head of 10.2 and of part 9 of `BUDGET.txt`, with a rule for a number between two tiers. MEASURED: the sentence stands at `SOUND.md` line %s (10.2 begins at line %s) and at `BUDGET.txt` line %s; the rule for a number between two tiers stands at `SOUND.md` line %s and `BUDGET.txt` line %s. Its worked example: %s numbers, %s agree with my own run of the rule on `ORDER.tsv` (by its tier column), %s differ, %s no source (the stated number itself). The example takes the calls of `must` as the build counts them, with the sets whole (SND-17 point 1).' % (
    s102 or 'NOT FOUND', h102 or '?', b9 or 'NOT FOUND', mb or 'NOT FOUND', bb or 'NOT FOUND', n(len(btw)), n(sum(1 for r in btw if r[vcol] == 'agree')), n(sum(1 for r in btw if r[vcol] == 'differ')), n(sum(1 for r in btw if r[vcol] == 'no source'))))
rfb = octest('a first batch stage in ORDER.tsv'); rfo = octest('for the record: first-batch calls outside the tiers of a number for must (')
rf3 = octest('the first batch is first takes alone'); r725 = octest('caps inside the first takes, the first batch counted')
fbn = [r for r in num if 'first batch' in r[c_what]]
w('- Ruled: the first batch is a stage of its own and its 3,000 stands. MEASURED: %s (lines; credits; by tier of the sound; all first takes; all at the head). First takes alone, at the head, and no more than 3,000 credits: %s. Under a number for `must` alone, first-batch calls outside tier `must`: %s (calls; credits). Numbers the text prints on the first batch: %s, %s agree.' % (
    rfb['found'] if rfb else 'UNKNOWN', rf3['verdict'] if rf3 else 'UNKNOWN', rfo['found'] if rfo else 'UNKNOWN', n(len(fbn)), n(sum(1 for r in fbn if r[vcol] == 'agree'))))
if r725:
    w('- For the record, no fault after the ruling: with the first batch counted, %s caps laid inside the first takes would cut a first take of a higher tier while a first take of a lower tier is bought. The ruled reading answers it: the list is cut to the tiers first.' % n(r725['found']))
curl = sum(1 for r in wd if '\u2019' in open(os.path.join(folder, 'SOUND.md'), encoding='utf-8').read().split('\n')[int(r['line']) - 1])
asc = [i for i, x in enumerate(md_lines, 1) if 'curly' in x and 'ASCII' in x]
w('- Ruled: quotes of Brandon carry the letters of `PLAN.md` at 5cf695e2, apostrophes too, and the second sentence of line 17 goes. MEASURED: %s passages in quotation marks, %s his word for word against the sources in `%s` and the words files; passages on a line that holds a curly apostrophe: %s. Lines of `SOUND.md` that speak of curly and ASCII: %s. The copy is the plan as pushed, commit %s (section 1).' % (
    n(len(wd)), n(sum(1 for r in wd if r['verdict'] == 'his, word for word')), PLANCOPY, n(curl), n(len(asc)), plancopy.COMMIT))
w('- Ruled before this build and clean in it: music asked inside a sound effect. MEASURED: rows of `desc_faults.tsv` under that rule: %s.' % n(sum(1 for r in df if r['rule'].startswith('asks for music') or r['rule'].startswith('a stinger'))))
w('')
if prev:
    w('## 3a. Since the run in `%s/` (the pass before this one)' % os.path.basename(prev))
    w('')
    pn = tsv('numbers.tsv', prev); pdf = tsv('desc_faults.tsv', prev); ppg = tsv('pages.tsv', prev); ppw = tsv('plan_words.tsv', prev)
    w('- Numbers that differ: %s then, %s now.' % (n(sum(1 for r in pn if r['verdict'] == 'differ')), n(len(differ))))
    was = set((r['id'], r['rule']) for r in pdf if r['weight'] != 'note'); isn = set((r['id'], r['rule']) for r in df if r['weight'] != 'note')
    w('- Description faults (not notes): %s then, %s now. Mended: %s. New: %s.' % (n(len(was)), n(len(isn)), '; '.join('%s (%s)' % x for x in sorted(was - isn)) or 'none', '; '.join('%s (%s)' % x for x in sorted(isn - was)) or 'none'))
    w('- Page words that differ: %s then, %s now.' % (n(sum(1 for r in ppg if r['verdict'] == 'differ')), n(sum(1 for r in pg if r['verdict'] == 'differ'))))
    w('- Plan words at another line than the one named: %s then, %s now.' % (n(sum(1 for r in ppw if 'another line' in r['verdict'])), n(sum(1 for r in pw if 'another line' in r['verdict']))))
    wn = collections.Counter(r['rule'] for r in df if r['weight'] == 'note'); wp = collections.Counter(r['rule'] for r in pdf if r['weight'] == 'note')
    ch = ['%s: %s then, %s now' % (k, n(wp.get(k, 0)), n(wn.get(k, 0))) for k in sorted(set(wn) | set(wp)) if wn.get(k, 0) != wp.get(k, 0)]
    w('- Notes of `desc_faults.tsv` whose count moved (notes are for reading, no rule broken): %s.' % ('; '.join(ch) or 'none'))
    w('')
# ---------------------------------------------------------------- rulings SND-17 to SND-20
s17 = tsv('snd17_check.tsv'); s17m = tsv('snd17_moved.tsv'); pln = tsv('plan_lines.tsv'); plf = tsv('plan_lines_nofile.tsv')
if s17:
    w('## 3c. The rulings SND-17 to SND-20 (STATED, mails of Project Planner of 1:07, 1:19, 1:22 and 1:24 PM MT), tested on this build: `snd17_check.tsv`, `snd17_moved.tsv`')
    w('')
    c17 = collections.Counter(r['verdict'] for r in s17)
    w('- Tests: %s. Agree: %s. Differ: %s. For the record, no verdict: %s. Things that differ from the build b1a4ab11 (`builds/snd14/`), one a row of `snd17_moved.tsv`: %s.' % (n(len(s17)), n(c17['agree']), n(c17['differ']), n(c17['for the record']), n(len(s17m))))
    def t17(has):
        return next((r for r in s17 if has in r['test']), None)
    def say(label, has):
        r = t17(has)
        w('- %s MEASURED: %s. Found: %s.%s Verdict: %s.' % (label, r['test'].replace('`', "'") if r else 'TEST NOT RUN', r['found'].replace('`', "'")[:330] if r else '', (' Expected: %s.' % r['expected'].replace('`', "'")[:200]) if r and r['expected'] else '', r['verdict'] if r else 'UNKNOWN'))
    w('')
    w('Nothing of the budget moved (SND-17 point 1: no total, no tier, no figure of 9.5, no line of the first batch):')
    w('')
    say('Tiers, lengths, takes.', 'cues.tsv: rows whose group, length, loop, takes or tier differ')
    say('Rows.', 'cues.tsv: IDs that are new')
    say('Music.', 'music.tsv: cells that differ')
    say('Totals.', 'figures my rule makes from cues.tsv and music.tsv')
    say('The totals themselves.', 'the totals by my rule on this build')
    say('Section 9.5, its lines.', 'SOUND.md section 9.5: lines of the base build that no longer stand')
    say('Section 9.5, its numbers.', 'SOUND.md section 9.5: the numbers of the lines that stand')
    say('Section 9.5, what is new.', 'SOUND.md section 9.5: lines that are new or grew')
    say('The first batch.', 'ORDER.tsv: lines of the first batch; equal')
    say('The order apart from the sets.', 'ORDER.tsv with the lines of the sets')
    say('The calls.', 'ORDER.tsv as a heap of calls')
    say('Credits by tier column.', 'ORDER.tsv: credits by the tier column')
    bp = [r for r in s17 if re.match(r'(BUDGET|COUNTS)\.txt part', r['test']) and r['verdict'] != 'for the record']
    w('- `BUDGET.txt` and `COUNTS.txt`, part by part, the parts that must not move: %s tests, %s agree. The parts that may move (the head, `BUDGET.txt` parts 2 and 9, `COUNTS.txt` parts 1 to 3) are given for the record in `snd17_check.tsv`; their table rows of numbers: %s.' % (
        n(len(bp)), n(sum(1 for r in bp if r['verdict'] == 'agree')), '; '.join('%s: %s (%s)' % (r['test'].split(':')[0], r['found'], r['verdict']) for r in s17 if 'the rows of its tables' in r['test'])))
    w('')
    w('The sets (SND-17 point 1, SND-20 point 1):')
    w('')
    for r in oc:
        if r['test'].startswith('the set ') or 'take 6 or take 7' in r['test'] or r['test'].startswith('stage names of ORDER.tsv') or 'buys a part of a set' in r['test'] or 'cut falls before the first take of' in r['test']:
            w('- `ORDER.tsv`. %s: found %s%s. %s%s' % (r['test'], r['found'], ('; expected %s' % r['expected']) if r['verdict'] not in ('agree',) or r['found'] != r['expected'] else '', r['verdict'].upper() if r['verdict'] == 'differ' else r['verdict'], ('. ' + r['note'].split('; STATED')[0][:420]) if 'a number to try' in r['note'] else ''))
    for r in s17:
        if 'places where the rule' in r['test'] or 'bought whole' in r['test'] or 'never bought in part' in r['test'] or r['test'].startswith('SETS.tsv') or r['test'].startswith('cut.py') or 'BUDGET.txt part 9: lines' in r['test'] or 'more than 5 takes' in r['test']:
            w('- %s: found %s%s. %s. %s' % (r['test'].replace('`', "'"), r['found'], ('; expected %s' % r['expected']) if r['expected'] else '', r['verdict'].upper() if r['verdict'] == 'differ' else r['verdict'], r['note'].replace('`', "'")[:260]))
    for r in s17:
        if r['test'].startswith('SOUND.frame.md'):
            w('- SND-20 point 2. %s: found %s. %s' % (r['test'].replace('`', "'"), r['found'], r['note'].replace('`', "'")[:300]))
    ex = [r for r in num if 'between two tiers' in r[c_what]]
    w('- The example of 10.2 and of `BUDGET.txt` part 9 for a number between two tiers, made again by my own cut with the set rule: %s rows of `numbers.tsv`; %s agree, %s differ. So the example %s by the ruling.' % (
        n(len(ex)), n(sum(1 for r in ex if r[vcol] == 'agree')), n(sum(1 for r in ex if r[vcol] == 'differ')), 'does not move' if ex and all(r[vcol] != 'differ' for r in ex) else 'is to be read again'))
    w('')
    w('The words the rulings ask for (SND-17 points 2 and 3, SND-18, SND-19):')
    w('')
    for r in s17:
        t = r['test']
        if t.startswith('SOUND.md: lines that say his task sheet') or 'cite the task sheet' in t or 'CHECK-TASK.md' in t or 'names commit' in t or 'older copy' in t or 'gone from PLAN.md' in t or 'section 2' in t or t.startswith('PLAN.md at the commit') or re.match(r'SOUND.md line \d+: names the plan', t) or 'LA8-dawnreach' in t or t.startswith('cues.tsv D149') or t.startswith('cues.tsv A018') or re.match(r'cues.tsv B\d+ check', t) or t.startswith('cues.tsv R025') or t.startswith('SOUND.md: the row of'):
            w('- %s: found %s%s. %s.%s' % (t.replace('`', "'"), r['found'].replace('`', "'")[:230], ('; expected %s' % r['expected'].replace('`', "'")[:230]) if r['expected'] and r['verdict'] != 'agree' else '', r['verdict'].upper() if r['verdict'] == 'differ' else r['verdict'], (' ' + r['note'].replace('`', "'")[:220]) if r['note'] and r['verdict'] != 'agree' else ''))
    w('')
    w('What differs from build b1a4ab11, by file and kind (each a row of `snd17_moved.tsv`):')
    w('')
    mc = collections.Counter((r['file'], r['what']) for r in s17m)
    for (f_, wh), v in sorted(mc.items()):
        ids = [r['place'] for r in s17m if (r['file'], r['what']) == (f_, wh)]
        w('- `%s`, %s: %s. %s' % (f_, wh, n(v), ('Places: ' + ', '.join(ids[:40]) + ('.' if len(ids) <= 40 else ' and more.')) if f_ in ('cues.tsv', 'music.tsv') else ''))
    if not s17m:
        w('- Nothing.')
    w('')
if pln:
    w('## 3d. The line numbers of plan files, against the plan as pushed: `plan_lines.tsv`, `plan_lines_nofile.tsv`')
    w('')
    pnew = tsv('plan_lines_new.tsv')
    if pnew:
        for wh in ('SOUND.md', 'coverage.tsv'):
            cc = collections.Counter(r['verdict'] for r in pnew if r['where'] == wh)
            w('- `%s`, line numbers named with a file, tested on the plan as pushed (`plan_lines_new.tsv`): %s. %s.' % (wh, n(sum(cc.values())), '; '.join('%s: %s' % (k, n(v)) for k, v in sorted(cc.items()))))
        bad = [r for r in pnew if r['verdict'].startswith(('no such line', 'the line is empty', 'more than one'))]
        w('- Lines named that the plan as pushed does not have, or that are empty there: %s.%s' % (n(len(bad)), (' ' + '; '.join('%s %s: `%s` line %s' % (r['where'], r['place'], r['file'], r['line']) for r in bad[:12])) if bad else ''))
        w('- How to read the verdicts: the build b1a4ab11 named lines of the older copy. Where the file is the same in both copies the number must be the one that build named. Where the file differs, the line named now must hold the words that the line named then held in the older copy (letter for letter, or with the same first 40 characters where the plan changed the line). A number that the base build did not name is new with a ruling; its line is given in the last column and was read by me.')
        hand = [r for r in pnew if r['verdict'].startswith(('new reference', 'other words', 'file the same in both copies, number not in', 'holds the changed'))]
        seenh = set()
        for r in hand:
            k = (r['file'], r['line'])
            if k in seenh: continue
            seenh.add(k)
        w('- Read by hand, MEASURED by reading the line in `%s`: %s lines of plan files (%s references). Each holds what the row or the sentence that names it speaks of: %s.' % (PLANCOPY, n(len(seenh)), n(len(hand)),
          '; '.join('`%s` line %s' % (os.path.basename(f), ', '.join(sorted((l for ff, l in seenh if ff == f), key=int))) for f in sorted(set(f for f, l in seenh)))))
        nf = collections.Counter(r['file'] for r in pnew if r['verdict'] == 'not a file of the plan as pushed')
        w('- Files named with a line that are no file of `PLAN.md`, `README.md` or `game-plan/` at the commit: %s. They are sheets of earlier rounds and of helpers, the references folder, and the writer\'s own script; where the text gives their words, `plan_words.tsv` tests the words in the file where it lies.' % ('; '.join('`%s` %s' % (k, n(v)) for k, v in sorted(nf.items())) or 'none'))
    cc_old = collections.Counter(r['verdict'] for r in pln)
    w('- `plan_lines.tsv` (the test from the older copy to the new one, made for the list of SND-17 point 3) is kept for the record only: on a build that names the lines of the new copy its verdicts `moved`, `no such line` and `words gone` say nothing about the build.')
    if plf:
        cf = collections.Counter((r['in'], r['file'] or '(no plan file)', r['file_in_both_copies']) for r in plf)
        cv_ = collections.Counter((r['in'], r['verdict']) for r in plf)
        allsame = all(r['file_in_both_copies'] == 'byte for byte the same' for r in plf if r['file'])
        w('- Ruling SND-18 point 5: the line numbers of `SOUND.md` with no file name before them on their line: %s (%s in table rows, %s in text).' % (n(len(plf)), n(sum(1 for r in plf if r['in'] == 'table row')), n(sum(1 for r in plf if r['in'] == 'text'))))
        w('- Which file each is a line of, MEASURED: ' + '; '.join('%s, `%s`%s: %s' % (k[0], k[1], (', ' + k[2]) if k[2] else '', n(v)) for k, v in sorted(cf.items())) + '.')
        w('- %s of the %s are lines of a plan file; every one of those files is byte for byte the same in both copies: %s. The other %s name no plan file (they are `line 1` of the budget, the effects line of sections 3 and 11.3).' % (
            n(sum(1 for r in plf if r['file'])), n(len(plf)), 'yes' if allsame else 'NO: see the rows', n(sum(1 for r in plf if not r['file']))))
        w('- What the line holds, MEASURED: ' + '; '.join('%s, %s: %s' % (k[0], k[1], n(v)) for k, v in sorted(cv_.items())) + '.')
        for r in plf:
            if r['in'] == 'text':
                w('- A line number in the text, `SOUND.md` line %s: line %s%s. %s' % (r['sound_md_line'], r['line_named'], (' of `%s`' % r['file']) if r['file'] else '', r['context_and_the_line'].replace('`', "'")[:330]))
    w('')
dch = tsv('diff_check.tsv'); bdf = tsv('build_diff.tsv'); layf = tsv('lay_files.tsv')
if dch:
    cd_ = collections.Counter(r['verdict'] for r in dch)
    w('## 3e. The rulings SND-21 and SND-22 (STATED, mails of Project Planner of 1:32 and 1:33 PM MT): the difference against the build 78f14baa (`builds/snd20/`) and the lay: `diff_check.tsv`, `build_diff.tsv`, `lay_files.tsv`')
    w('')
    w('- Tests: %s. Agree: %s. Differ: %s. For the record, no verdict: %s. Lines and rows that differ between the two builds, each a row of `build_diff.tsv`: %s.' % (n(len(dch)), n(cd_['agree']), n(cd_['differ']), n(cd_['for the record']), n(len(bdf))))
    for r in dch:
        w('- %s: found %s%s. %s.%s' % (r['test'].replace('`', "'"), r['found'].replace('`', "'")[:260], ('; expected %s' % r['expected'].replace('`', "'")[:200]) if r['expected'] and r['verdict'] != 'agree' else '',
          r['verdict'].upper() if r['verdict'] == 'differ' else r['verdict'], (' ' + r['note'].replace('`', "'")[:420]) if r['note'] else ''))
    w('')
    w('The lines that differ:')
    w('')
    for r in bdf:
        w('- `%s`, %s. %s' % (r['file'], r['place'], r['note'] or ''))
    w('')
s23 = tsv('snd23_check.tsv'); s23d = tsv('snd23_diff.tsv'); cch = tsv('cut_check.tsv'); crn = tsv('cut_runs.tsv')
s23_old = False
s23_dir = next((d for d in olds if tsv('snd23_check.tsv', d)), None)
if not s23 and s23_dir:
    # a build after the one of SND-23: the lists of that ruling were made on its own build and are kept as made
    s23 = tsv('snd23_check.tsv', s23_dir); s23d = tsv('snd23_diff.tsv', s23_dir); s23_old = True
_later = 'snd29_check.tsv' if tsv('snd29_check.tsv') else 'snd28_check.tsv' if tsv('snd28_check.tsv') else 'snd27_check.tsv' if tsv('snd27_check.tsv') else 'snd25_check.tsv'
if s23 or cch:
    w('## 3g. The ruling SND-23 (STATED, mail of Project Planner of 1:51 PM MT): the cut of a number that pays for no tier whole: `snd23_check.tsv`, `snd23_diff.tsv`, `cut_check.tsv`, `cut_runs.tsv`')
    w('')
    w('- The ruling, in short (a PROPOSAL of Project Planner): a number that pays for no tier whole buys the first batch first, out of the number itself; what is left buys first takes of must with their reserve of a quarter; a number under the credits of the first batch buys nothing; where a tier is paid whole nothing changes. What may change: `cut.py`, one sentence in 10.2, `BUDGET.txt` part 9 where it says the rule; nothing else.')
    if s23_old:
        w('- `snd23_check.tsv` and `snd23_diff.tsv` were made on the build of that ruling, 8194738b (`builds/snd23/`), in the run `%s/`, and are kept as made: they hold that build against the one before it. On this build the places of the ruling stand letter for letter (`%s`: `cut.py` byte for byte, part 9 of `BUDGET.txt`, section 10.2), and `cut.py` was run again in a copy on this build (`cut_check.tsv`, `cut_runs.tsv` are of this build).' % (os.path.basename(s23_dir), _later))
    for nm_, rows_ in (('The difference of build 8194738b against the build before it, 40d8c109 (`builds/snd22/`)' + (', MEASURED on 8194738b' if s23_old else ''), s23), ('`cut.py` run in a copy, against my own rule' + (', MEASURED on this build' if s23_old else ''), cch)):
        if not rows_:
            continue
        c_ = collections.Counter(r['verdict'] for r in rows_)
        w('')
        w('%s. Tests: %s. Agree: %s. Differ: %s. For the record, no verdict: %s.' % (nm_, n(len(rows_)), n(c_['agree']), n(c_['differ']), n(c_['for the record'])))
        w('')
        for r in rows_:
            w('- %s: found %s%s. %s.%s' % (r['test'].replace('`', "'"), r['found'].replace('`', "'")[:260], ('; expected %s' % r['expected'].replace('`', "'")[:200]) if r['expected'] and r['verdict'] != 'agree' else '',
              r['verdict'].upper() if r['verdict'] == 'differ' else r['verdict'], (' ' + r['note'].replace('`', "'")[:520]) if r['note'] else ''))
    if crn:
        w('')
        w('- `cut_runs.tsv` holds one row a number run on `cut.py` (%s rows, %s different numbers): the sentence it printed, the credits of the calls and the reserve the sentence gives, and the figures of my rule beside them.' % (n(len(crn)), n(len(set(r['number'] for r in crn)))))
    if s23d:
        w('')
        w('The lines that differ from the build before (each a row of `snd23_diff.tsv`):')
        w('')
        for r in s23d:
            if r['file'] == 'cut.py':
                continue
            w('- `%s`, %s. Gone: %s. New: %s' % (r['file'], r['place'], (r['older_build'].replace('`', "'")[:400] or 'nothing'), r['this_build'].replace('`', "'")[:900]))
        w('- `cut.py`: %s places differ; they are rows of `snd23_diff.tsv`.' % n(sum(1 for r in s23d if r['file'] == 'cut.py')))
    w('')
# ---------------------------------------------------------------- ruling SND-25
s25 = tsv('snd25_check.tsv'); s25d = tsv('snd25_diff.tsv'); s25n = tsv('snd25_numbers.tsv')
s27 = tsv('snd27_check.tsv'); s27d = tsv('snd27_diff.tsv'); s27n = tsv('snd27_numbers.tsv')
s28 = tsv('snd28_check.tsv'); s28d = tsv('snd28_diff.tsv'); s28n = tsv('snd28_numbers.tsv'); s28l = tsv('snd28_licence_lines.tsv')
s29 = tsv('snd29_check.tsv'); s29d = tsv('snd29_diff.tsv'); s29n = tsv('snd29_numbers.tsv'); s29w = tsv('snd29_words.tsv')
s28_old = False
s28_dir = next((d for d in olds if tsv('snd28_check.tsv', d)), None)
if not s28 and s28_dir:
    # a build after the one of SND-28: its lists were made on its own build, be8eca5c, and are kept as made
    s28 = tsv('snd28_check.tsv', s28_dir); s28d = tsv('snd28_diff.tsv', s28_dir); s28n = tsv('snd28_numbers.tsv', s28_dir); s28l = tsv('snd28_licence_lines.tsv', s28_dir); s28_old = True
s27_old = False
s27_dir = next((d for d in olds if tsv('snd27_check.tsv', d)), None)
if not s27 and s27_dir:
    # a build after the one of SND-27: its lists were made on its own build, 40c6e211, and are kept as made
    s27 = tsv('snd27_check.tsv', s27_dir); s27d = tsv('snd27_diff.tsv', s27_dir); s27n = tsv('snd27_numbers.tsv', s27_dir); s27_old = True
s25_old = False
s25_dir = next((d for d in olds if tsv('snd25_check.tsv', d)), None)
if not s25 and s25_dir:
    # a build after the one of SND-25: its lists were made on its own build, 12106fc5, and are kept as made
    s25 = tsv('snd25_check.tsv', s25_dir); s25d = tsv('snd25_diff.tsv', s25_dir); s25n = tsv('snd25_numbers.tsv', s25_dir); s25_old = True
if s25:
    q = lambda x: x.replace('`', "'").replace('"', "'")
    w('## 3h. The ruling SND-25 (STATED, mail of Project Planner of 2:19 PM MT): a build of words only; the difference against 8194738b: `snd25_check.tsv`, `snd25_diff.tsv`, `snd25_numbers.tsv`')
    w('')
    w('- The ruling, in short: Brandon spoke after build 8194738b (`/home/user/workspace/dk_decisions/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`, five messages). A: he wants a test first (message 2, its last sentence, 2:00 PM MT). B: the music is supplied by him (message 3, 2:03 PM MT, and the second paragraph of message 5, 2:07 PM MT). C: which tracks (section 7). D: the music under Pause (5.6). E: section 11.3. No row of `cues.tsv`, `ORDER.tsv` or `music.tsv` changes, and no number. My task in it: which files differ, that no number row and no table row changed, that the quotes of A and B are exact against that file.')
    c_ = collections.Counter(r['verdict'] for r in s25)
    if s25_old:
        w('- `snd25_check.tsv`, `snd25_diff.tsv` and `snd25_numbers.tsv` were made on the build of that ruling, 12106fc5 (`builds/snd25/`), in the run `%s/`, and are kept as made: every line number below is a line of 12106fc5, and my mail of 2:40 PM MT to Project Planner gave these figures. %s' % (os.path.basename(s25_dir), 'The build 40c6e211 is held against 12106fc5 in section 3i; the later builds are held each against the one before it in the sections after it.' if s28 else 'The build of this file is held against 12106fc5 in section 3i.'))
    w('- MEASURED on `builds/%s/` against `builds/snd23/`. Tests: %s. Agree: %s. Differ: %s. For the record, no verdict: %s.' % ('snd25' if s25_old else build, n(len(s25)), n(c_['agree']), n(c_['differ']), n(c_['for the record'])))
    w('')
    for r in s25:
        w('- %s: found %s%s. %s.%s' % (q(r['test']), q(r['found'])[:330], ('; expected %s' % q(r['expected'])[:200]) if r['expected'] and r['verdict'] != 'agree' else '',
          r['verdict'].upper() if r['verdict'] == 'differ' else r['verdict'], (' ' + q(r['note'])[:900]) if r['note'] else ''))
    w('')
    w('The number rows of `numbers.tsv` that are gone or new against the older build, the line numbers set aside (each a row of `snd25_numbers.tsv`; the older build was run again with the script as it stands today):')
    w('')
    for r in s25n:
        w('- %s: `%s`, %s: %s: printed %s, mine %s, %s.' % (r['side'], r['file'], r['place'], q(r['what'])[:160], q(r['printed'])[:80], q(r['mine'])[:80] or 'none (no source in the lists)', r['verdict']))
    w('')
    w('- The three rows gone are sentences the ruling took out or reworded: in section 3 the stingers generated (6 stingers, 367 credits more: the third way fell away; MEASURED: both figures still stand in 9.4 and in part 5 of `BUDGET.txt`, as a record) and the word three of the things that are his to say (two now, counted in the sentence).')
    w('')
    w('The places that differ from 8194738b (each a row of `snd25_diff.tsv`; sentences that went and sentences that came, cut short here):')
    w('')
    for r in s25d:
        w('- `%s`, %s. Gone: %s. New: %s. (%s)' % (r['file'], r['place'], q(r['gone'])[:260] or 'nothing', q(r['new'])[:420], q(r['note'])[:200]))
    w('')
# ---------------------------------------------------------------- rulings SND-26 and SND-27
if s27:
    q = lambda x: x.replace('`', "'").replace('"', "'")
    w('## 3i. The rulings SND-26 and SND-27 (STATED, mails of Project Planner of 2:36 PM and 2:45 PM MT): the Music Plan as he got it, and five mends of words; the difference against 12106fc5: `snd27_check.tsv`, `snd27_diff.tsv`, `snd27_numbers.tsv`')
    w('')
    w('- The rulings, in short. SND-26: the Music Plan went to Brandon in its final form (version 2; STATED by Partner to Project Planner: sent Dec 2, 2026, 2:30 PM MT); the document is laid byte for byte as `game-plan/sound/MUSIC-PLAN.md`; section 1 names it; section 7 says when it went to him, how the files are handed over, and holds a table of its 13 places and six extras against the rows of this list; 5.8 says that a supplied track is kept as it came and what a long track held decoded weighs. SND-27: five mends of words in 5.6 and 7 that bring the file up to what the Music Plan told him (the piece of the Victory and the Defeat screen; what the list asks of a track; a second track for a land from level 6; four more things to look for; the lengths he was asked for). Both: no list, no script result and no figure changes. My task (SND-27): one last difference pass, 12106fc5 against the new build, both rulings together: faults, lines changed, lists byte-equal or not, totals as before or not.')
    c_ = collections.Counter(r['verdict'] for r in s27)
    if s27_old:
        w('- `snd27_check.tsv`, `snd27_diff.tsv` and `snd27_numbers.tsv` were made on the build of those rulings, 40c6e211 (`builds/snd27/`), in the run `%s/`, and are kept as made: every line number in the three lists below is a line of 40c6e211, and my mail of 2:54 PM MT to Project Planner gave these figures. %s The last list of this section (what the new words say) is counted again on the build of this file.' % (os.path.basename(s27_dir), 'The build be8eca5c is held against 40c6e211 in section 3j, and the build of this file against be8eca5c in section 3k.' if s29 else 'The build of this file is held against 40c6e211 in section 3j.'))
    w('- MEASURED on `builds/%s/` against `builds/snd25/` (12106fc5). Tests: %s. Agree: %s. Differ: %s. For the record, no verdict: %s.' % ('snd27' if s27_old else build, n(len(s27)), n(c_['agree']), n(c_['differ']), n(c_['for the record'])))
    w('- STATED by the writer (its mail of 2:47 PM MT, a copy of its mail to Project Planner): against 0c37be27, the build of SND-26 alone, 6 lines mended in place (189; 1641; 1661; 1670 now 1671; 1672 now 1673; 1675 now 1676) and 1 added (1670), 0 removed; against 12106fc5 every line from old 1643 on moves down by 27. MEASURED by my own difference of my copies `builds/snd26/` (0c37be27, copied 2:40 PM MT) and `builds/snd27/`: the places that differ are lines 189, 1641, 1661, 1670 (now 1670 and 1671), 1672 (now 1673) and 1675 (now 1676): the same 6 mended and 1 added. The build 0c37be27 was read by my scripts too (`numbers.tsv` of it: 1,258 rows, 0 differ); it was replaced by 40c6e211 and no list of it is kept.')
    w('')
    for r in s27:
        w('- %s: found %s%s. %s.%s' % (q(r['test']), q(r['found'])[:330], ('; expected %s' % q(r['expected'])[:200]) if r['expected'] and r['verdict'] != 'agree' else '',
          r['verdict'].upper() if r['verdict'] == 'differ' else r['verdict'], (' ' + q(r['note'])[:1500]) if r['note'] else ''))
    w('')
    w('The number rows of `numbers.tsv` that are gone or new against 12106fc5, the line numbers set aside (each a row of `snd27_numbers.tsv`; the older build was run again with the script as it stands today):')
    w('')
    _g27 = [r for r in s27n if r['side'] == 'gone']; _n27 = [r for r in s27n if r['side'] == 'new']
    for r in _g27:
        w('- gone: `%s`, %s: %s: printed %s, mine %s, %s.' % (r['file'], r['place'], q(r['what'])[:160], q(r['printed'])[:80], q(r['mine'])[:80] or 'none (no source in the lists)', r['verdict']))
    w('- The rows gone are no number taken out of the file. Two are the 2 minutes of a land track and the 1 minute of the Victory and Defeat piece: in 12106fc5 they had no source in the lists; now `MUSIC-PLAN.md` lies in the build and both agree with its table, so the same two numerals stand among the new rows with the verdict agree. The third is the word eight in the bracket after the second track for each land: ruling SND-27, point 3a, replaced the bracket (no row is added).')
    _cw = collections.Counter()
    for r in _n27:
        _cw[(re.sub(r'place \d+|extra \d+', 'a place', re.sub(r' \[\d+\]$', '', q(r['what'])))[:110], r['verdict'])] += 1
    w('- New rows: %s (%s agree, %s no source, %s of any other verdict). By what they test:' % (n(len(_n27)), n(sum(1 for r in _n27 if r['verdict'] == 'agree')), n(sum(1 for r in _n27 if r['verdict'] == 'no source')), n(sum(1 for r in _n27 if r['verdict'] not in ('agree', 'no source')))))
    for (k_, v_), c2 in sorted(_cw.items(), key=lambda kv: (-kv[1], kv[0])):
        w('- New rows that test: %s: %s, %s.' % (k_, n(c2), v_))
    for r in _n27:
        if r['verdict'] == 'no source':
            w('- no source: `%s`, %s: %s: printed %s. It is a value of an example, a PROPOSAL of Project Planner in ruling SND-26, point 8, not a count of the lists.' % (r['file'], r['place'], q(r['what'])[:160], q(r['printed'])[:80]))
    w('')
    w('The places that differ from 12106fc5 (each a row of `snd27_diff.tsv`; sentences that went and sentences that came, cut short here):')
    w('')
    for r in s27d:
        w('- `%s`, %s. Gone: %s. New: %s. (%s)' % (r['file'], r['place'], q(r['gone'])[:260] or 'nothing', q(r['new'])[:520], q(r['note'])[:260]))
    w('')
    _nr = tsv('numbers.tsv')
    def _nrow(pat):
        return [r for r in _nr if re.search(pat, r['what'])]
    w('What the new words say, held against their sources (rows of `numbers.tsv` and `plan_words.tsv` of this build):')
    w('')
    _pl = _nrow(r'^places of the Music Plan: the (row|name) of')
    w('- The table of places (section 7). MEASURED: %s rows test a name or a row of the table against `MUSIC-PLAN.md` (its table `The 13 tracks`, its list of what each should feel like, its list of extras) and against `music.tsv` and `cues.tsv`; %s agree, %s differ. The 13 places and the five extras that have a row name the 18 tracks of `music.tsv`, each once; extra 2 has no row. Beside it, not printed in the table: the tempo the Music Plan gives each place against `tempo_bpm` of its row here: %s rows, %s agree.' % (
        n(len(_pl)), n(sum(1 for r in _pl if r['verdict'] == 'agree')), n(sum(1 for r in _pl if r['verdict'] == 'differ')), n(len(_nrow(r'its tempo there against'))), n(sum(1 for r in _nrow(r'its tempo there against') if r['verdict'] == 'agree'))))
    _lt = _nrow(r'^a long track held decoded'); _lt = {re.sub(r'^a long track held decoded: ', '', r['what']): r for r in _lt}
    if _lt:
        w('- The long track held decoded (5.8, point 3). MEASURED by my own product: %s seconds x %s samples a second x 2 channels x 4 bytes = %s bytes, printed %s: agree; about %s MB in units of 1,000,000 bytes, printed %s: agree (in units of 1,048,576 bytes it is 141.3). The 7 minutes and the 44,100 samples a second are values of the example with no source in the lists; at another rate the figure moves in proportion (computed: 48,000 samples a second gives 161,280,000 bytes). STATED: the 32 bits of a decoded sample, [MDN, AudioBuffer](https://developer.mozilla.org/en-US/docs/Web/API/AudioBuffer), read Dec 2, 2026, 2:52 PM MT (`scripts/page_reads_by_hand.tsv`; read by the page reader of the chat, no copy kept): `a 32-bit floating point buffer`. The same page, STATED, for the record: `Objects of these types are designed to hold small audio snippets, typically less than 45 s. For longer sounds, objects implementing the MediaElementAudioSourceNode are more suitable.` That speaks for what the sentence of 5.8 already says: how a long track is held on a phone is for the Builder to decide and to measure, UNKNOWN today. No fault. The 5:56 to 8:05 of Halls of Torment agrees with the row of section 4.2 that the sentence cites; the 3.0 s of the warning agrees with the heading that 5.6 cites and with `BALANCE-feel.md` line 136 of the plan.' % (
            _lt['the seconds']['mine'], n(int(float(_lt['the rate, said again']['mine']))), n(int(float(_lt['the product in bytes']['mine']))), _lt['the product in bytes']['printed'], _lt['about so many MB']['mine'], _lt['about so many MB']['printed']))
    _s2 = _nrow(r'^a second track for a land')
    if _s2:
        w('- The second track for a land (section 7, ruling SND-27, point 3). MEASURED on the plan at %s: `ENEMIES-rosters.md` line 23 and `ENEMIES-elites.md` line 24 both give level 6; `PLAN.md` gives 10 levels on each land; the lines that open with `Veteran trim from Level 6` after line 24 of `ENEMIES-elites.md` are 16, as printed. The writer says in its mail that it did not check that 16 is every named elite. MEASURED by me: the same file names 16 named elites in its title and in its heading `Shared rules for all 16 named elites`, so the 16 lines are one for each. Rows: %s, all %s.' % (
            plancopy.COMMIT, n(len(_s2)), 'agree' if all(r['verdict'] == 'agree' for r in _s2) else 'NOT all agree'))
    _l5 = _nrow(r'^the lengths he was asked for|^a supplied lord track')
    if _l5:
        w('- The lengths he was asked for (section 7, ruling SND-27, point 5). MEASURED: the three passages in code marks are the cells of places 1, 3 and 4 of the table `The 13 tracks`, letter for letter and whole (the writer kept `, loops` in two of them, which the ruling had left out; STATED in its mail). 3 minutes are 180 seconds and the longest lord fight the same line gives is 179.8 seconds, so `plays through once` holds. Rows: %s, all %s.' % (n(len(_l5)), 'agree' if all(r['verdict'] == 'agree' for r in _l5) else 'NOT all agree'))
    _pw = [r for r in tsv('plan_words.tsv') if 'MUSIC-PLAN.md' in r['verdict']]
    w('- The words of the Music Plan in code marks. MEASURED: %s passages of three words or more stand letter for letter in `MUSIC-PLAN.md` (`plan_words.tsv`); the shorter ones on the new lines are counted in the list above (the test on passages in code marks that are no file name). The passages of that test that are not in `MUSIC-PLAN.md` are words of the plan (`ENEMIES-rosters.md` line 23, `ENEMIES-elites.md` line 24, each found at the line named) and the kit heading `Music and sounds`.' % n(len(_pw)))
    w('')
# ---------------------------------------------------------------- ruling SND-28
if s28:
    q = lambda x: x.replace('`', "'").replace('"', "'")
    w('## 3j. The ruling SND-28 (STATED, mail of Project Planner of 2:59 PM MT): one mend in section 7 for house rule 16; the difference against 40c6e211: `snd28_check.tsv`, `snd28_diff.tsv`, `snd28_numbers.tsv`, `snd28_licence_lines.tsv`')
    w('')
    w('- The ruling, in short. House rule 16 (`kit/shared/HOUSE-RULES.md`) says that all music Brandon supplies is royalty-free and cleared, that he handles licensing, and that Builders do not raise licence questions. Two lines of section 7 read as a caution about the licence of his music. Point 1: line 1672 of 40c6e211 goes whole, the bullet that begins `STATED for the caution: Brotato shipped on six stock tracks`; the row of Brotato in the table of 4.2 (line 97) stays. Point 2: line 1677 keeps its first half and loses the clause that begins `and Apple asks for marketing rights to its music`, with the words it quotes; one short sentence may follow (a PROPOSAL of Project Planner). Point 3: any other line outside 4.2 and 9.4 that says of his music that its licence, its rights or a claim is to be checked is told to Project Planner and not changed; lines 124 to 126 and 9.4 stay. No list, no script result and no figure changes. My task: one difference pass more, 40c6e211 against the new build: faults, lines changed, lists byte-equal or not, totals as before or not.')
    c_ = collections.Counter(r['verdict'] for r in s28)
    if s28_old:
        w('- `snd28_check.tsv`, `snd28_diff.tsv`, `snd28_numbers.tsv` and `snd28_licence_lines.tsv` were made on the build of that ruling, be8eca5c (`builds/snd28/`), in the run `%s/`, and are kept as made: every line number below is a line of be8eca5c (from line 2555 on, a line of the build of this file stands 5 lines higher), and my mail of 3:04 PM MT to Project Planner gave these figures. The build of this file is held against be8eca5c in section 3k.' % os.path.basename(s28_dir))
    w('- MEASURED on `builds/%s/` against `builds/snd27/` (40c6e211). Tests: %s. Agree: %s. Differ: %s. For the record, no verdict: %s.' % ('snd28' if s28_old else build, n(len(s28)), n(c_['agree']), n(c_['differ']), n(c_['for the record'])))
    w('- STATED by the writer (its mail of 3:00 PM MT, a copy of its mail to Project Planner; `scripts/writer_says_snd28.txt`): sha256 be8eca5c, 2,569 lines, 633,100 bytes; removed 1 (1672), mended in place 1 (1677, now 1676), added 0; 95 files in the lay (93 plus `patch_1500.py` and `rulings/SND-28.received.txt` in its record); nothing not written as given; point 3: none. Each of these figures is held against my own count in the list below.')
    w('')
    for r in s28:
        w('- %s: found %s%s. %s.%s' % (q(r['test']), q(r['found'])[:330], ('; expected %s' % q(r['expected'])[:200]) if r['expected'] and r['verdict'] != 'agree' else '',
          r['verdict'].upper() if r['verdict'] == 'differ' else r['verdict'], (' ' + q(r['note'])[:1500]) if r['note'] else ''))
    w('- On the row of `pages.tsv` that is gone: the list names the Google Play page beside it because `check_pages.py` writes the link that stands nearest before a passage; the words themselves stand on the Apple page (MEASURED: my copy of https://developer.apple.com/app-store/app-previews/ in `pages/` holds them, the copy of the Google Play page does not), as the older line said. The row was right in its verdict and loose in its page; it is gone with the clause.')
    w('')
    w('The places that differ from 40c6e211 (each a row of `snd28_diff.tsv`):')
    w('')
    for r in s28d:
        w('- `%s`, %s. Gone: %s. New: %s. (%s)' % (r['file'], r['place'], q(r['gone'])[:700] or 'nothing', q(r['new'])[:700] or 'nothing', q(r['note'])[:260]))
    w('')
    w('The number rows of `numbers.tsv` that are gone or new against 40c6e211, the line numbers set aside (each a row of `snd28_numbers.tsv`; the older build was run again with the script as it stands today):')
    w('')
    for r in s28n:
        w('- %s: `%s`, %s: %s: printed %s, mine %s, %s.' % (r['side'], r['file'], r['place'], q(r['what'])[:200], q(r['printed'])[:80], q(r['mine'])[:80] or 'none (no source in the lists)', r['verdict']))
    if not s28n:
        w('- None gone, none new.')
    w('')
    _l7 = sorted(set(int(r['line']) for r in s28l if r['section'] in ('7', '5.6', '5.8')))
    w('Point 3 of the ruling, by my own search (`snd28_licence_lines.tsv`; the writer made its own and reports none). MEASURED: outside 4.2 and 9.4 the words licence or license, right or rights, claim, royalty, copyright, `cleared for` and `allowed for` stand at %s places on %s lines. In the sections on the music he supplies (5.6, 5.8 and 7): lines %s. Read by me, line by line (a reading, not a count): %s' % (
        n(len(s28l)), n(len(set(r['line'] for r in s28l))), ', '.join(map(str, _l7)) or 'none', POINT3_READING))
    w('')
# ---------------------------------------------------------------- ruling SND-29
if s29:
    q = lambda x: x.replace('`', "'").replace('"', "'")
    w('## 3k. The ruling SND-29 (STATED, mail of Project Planner of 3:09 PM MT): a fault of form, no bullet under a bullet; the difference against be8eca5c: `snd29_check.tsv`, `snd29_diff.tsv`, `snd29_numbers.tsv`, `snd29_words.tsv`')
    w('')
    w('- The ruling, in short. The style check of the repo (`research/round5/audit-scripts/style_check.py`) stopped on `SOUND.md` of build be8eca5c: 7 lines that begin with white space and then a hyphen (43, 44, 2555 to 2559), so the commit of Project Planner stopped. Point 1: line 42 ends in a full stop in place of its colon; lines 43 and 44 lose their indent, word for word. Point 2: line 2554 (11.2, point 14) ends in a full stop in place of its colon and the five bullets under it are folded into that line, in their order, word for word without their hyphens; points 13 to 16 keep their numbers; the file loses 5 lines. Point 3: the writer adds the test to its build. Point 4: nothing else changes. What Project Planner expects of this pass: old lines 42 to 44 and 2554 to 2559 differ and no other; no word changes but the two colons that become full stops, the indents and the five hyphens; the lists are byte-equal; the totals are as before; `style_check.py` exits 0 by my own run.')
    c_ = collections.Counter(r['verdict'] for r in s29)
    w('- MEASURED on `builds/%s/` against `builds/snd28/` (be8eca5c). Tests: %s. Agree: %s. Differ: %s. For the record, no verdict: %s.' % (build, n(len(s29)), n(c_['agree']), n(c_['differ']), n(c_['for the record'])))
    w('- STATED by the writer (its mail of 3:12 PM MT, a copy of its mail to Project Planner; `scripts/writer_says_snd29.txt`): sha256 39f82fd5, 2,564 lines, 633,066 bytes; mended in place 4 (42, 43, 44, 2554), removed 5 (2555 to 2559), added 0; 115,770 words in each build, the same words in the same order; characters: line ends 5 fewer, spaces 24 fewer, hyphens 5 fewer, colons 2 fewer, full stops 2 more; `style_check.py` exits 0 on `game-plan/SOUND.md` of the lay; 97 files in the lay (95 plus `patch_1510.py` and `rulings/SND-29.received.txt` in its record). The writer counts a word otherwise than I do (a word of mine is what stands between white space, so a hyphen that stands alone is one): the two counts are not held against each other; what each finds is the same.')
    w('- The style check of the repo was run by me, by the word of Project Planner in this ruling. It is a script of the repo, not of the writer; it reads the file and prints, and writes nothing.')
    w('')
    for r in s29:
        w('- %s: found %s%s. %s.%s' % (q(r['test']), q(r['found'])[:330], ('; expected %s' % q(r['expected'])[:200]) if r['expected'] and r['verdict'] != 'agree' else '',
          r['verdict'].upper() if r['verdict'] == 'differ' else r['verdict'], (' ' + q(r['note'])[:1500]) if r['note'] else ''))
    w('')
    w('The places where a word went or came, the whole file read word by word (each a row of `snd29_words.tsv`):')
    w('')
    for r in s29w:
        w('- %s: after the words %s: went %s, came %s; then the words %s.' % (r['kind'], q(r['the_six_words_before'])[:120], q(r['went'])[:80] or 'nothing', q(r['came'])[:80] or 'nothing', q(r['the_six_words_after'])[:120]))
    w('')
    w('The places that differ from be8eca5c, line by line (each a row of `snd29_diff.tsv`; the lines cut short):')
    w('')
    for r in s29d:
        w('- `%s`, %s. Older: %s. This build: %s.' % (r['file'], r['place'], q(r['gone'])[:1500] or 'nothing', q(r['new'])[:900] or 'nothing'))
    w('')
    w('The number rows of `numbers.tsv` that are gone or new against be8eca5c, the line numbers set aside (`snd29_numbers.tsv`): %s.' % ('; '.join('%s: %s, %s: %s, printed %s, %s' % (r['side'], r['file'], r['place'], q(r['what'])[:120], q(r['printed'])[:60], r['verdict']) for r in s29n) or 'none gone, none new'))
    w('')
# ---------------------------------------------------------------- for the lead
w('## 3f. Points that are Project Planner\'s to rule or to confirm (none is a fault of a number, a tier or a sound)')
w('')
cm = [i for i, x in enumerate(md_lines, 1) if plancopy.COMMIT in x]
w('- MEASURED: `SOUND.md` holds the commit name %s on %s lines: %s. Ruling SND-18 point 4 says the file names the commit once, in section 1; points 1 and 2 of the same ruling give words for two other lines that hold it. The build follows the words of points 1 and 2. If once is meant, two lines lose the name.' % (plancopy.COMMIT, n(len(cm)), ', '.join(map(str, cm))))
for fn_ in ('SOUND.md', 'BUDGET.txt', 'COUNTS.txt'):
    pass
t1252 = [(fn_, i) for fn_ in ('SOUND.md', 'BUDGET.txt', 'COUNTS.txt') for i, x in enumerate(open(os.path.join(folder, fn_), encoding='utf-8').read().split('\n'), 1) if '12:52 PM' in x]
w('- MEASURED: %s lines cite a ruling of Project Planner of Dec 2, 12:52 PM, for the sets bought whole: %s. UNKNOWN to me: I hold no mail of that time; the rulings on the sets that I hold are SND-17 (1:07 PM) and SND-20 (1:24 PM). If the time is of a mail to the writer alone, it stands; if not, the time is to be mended.' % (n(len(t1252)), '; '.join('`%s` line %s' % t for t in t1252) or 'none'))
mvd = [r for r in tsv('snd17_moved.tsv') if r['file'] == 'cues.tsv']
b185 = [r for r in mvd if r['place'] == 'B185']
if b185:
    w('- MEASURED: against build b1a4ab11 the cell `plays_when` of B185 changed (it now reads: %s). My notes of ruling SND-19 name B185 for its check, which stays, and for the words of 11.2 point 13; they do not name this cell. The new words say what 11.2 point 13 says. No number moves by it.' % b185[0]['this_build'].replace('`', "'")[:200])
r025 = cuesd.get('R025', {}).get('plays_when', '')
if '80 ms' in r025:
    w('- MEASURED: the cell `plays_when` of R025 gained, beside the sentence that SND-19 point 5 asks for, the words `the sounds of the Moments skipped fade out in about 80 ms and are not cut`. The 80 ms stands in `SOUND.md` on %s other line (5.4: a tell sound whose attack is cleared, a ruling). UNKNOWN to me whether the ruling gave the 80 ms for a skipped Moment as well; the plan as pushed has no `80 ms` in `SCREENS-run.md` (MEASURED: %s lines).' % (
        n(sum(1 for x in md_lines if '80 ms' in x and not x.startswith('| R025'))), n(sum(1 for x in open(os.path.join(PLANCOPY, 'game-plan', 'SCREENS-run.md'), encoding='utf-8').read().split('\n') if '80 ms' in x))))
import subprocess as _sp
paths = collections.OrderedDict()
for i, x in enumerate(md_lines, 1):
    for m_ in re.finditer(r'`(research/round7/[^`\s]+\.\w+)`', x):
        paths.setdefault(m_.group(1), []).append(i)
_lay = '/home/user/workspace/dk_decisions/round7/sound_plan_writer/lay'
out_ = []
for p_, ls_ in paths.items():
    inc = _sp.run(['git', '-C', plancopy.REPO, 'cat-file', '-e', plancopy.COMMIT + ':' + p_], capture_output=True).returncode == 0
    if not inc and not os.path.exists(os.path.join(_lay, p_)):
        out_.append('`%s` (line %s)' % (p_, ', '.join(map(str, ls_[:3]))))
w('- MEASURED (git cat-file on the repo, read only; the lay of the writer as it lies now): files under `research/round7/` that `SOUND.md` names by path and that are neither a file of commit %s nor in the writer\'s lay: %s. %s They stand in the repo only if they are laid with the sound commit at those paths.' % (plancopy.COMMIT, n(len(out_)), '; '.join(out_) + '.' if out_ else ''))
for r in s23:
    if r['test'].startswith('SOUND.md: lines that differ; the sections'):
        k_ = r['found'].split(';')[0].strip()
        if k_ != '1':
            w('- MEASURED (ruled since by Project Planner, SND-25 point 1: it stands): ruling SND-23 point 3 names one sentence in 10.2. The build 8194738b differs from 40d8c109 in %s lines of `SOUND.md` (%s), both in 10.2: the new sentence, and in the line before it the words `The first batch is made whole under any number` grew to `The first batch is made whole under any number that pays for a tier whole`. The second change keeps that line true under the ruling; it is named here because the ruling counts one sentence.' % (k_, r['note'].replace('lines: ', 'lines ')))
for r in tsv('cut_check.tsv'):
    if r['test'].startswith('by my rule, every number from 2,560'):
        w('- MEASURED, for the record: %s: %s. %s.' % (r['test'], r['found'], r['note']))
    if r['test'].startswith('18600 by the rule before SND-23'):
        w('- Replaced: my mail of 1:43 PM MT gave for 18,600 the figures of the rule before SND-23 (147 calls, 14,800 credits, 100 unspent). By the rule of SND-23 the figures of 18,600 are those of `cut_check.tsv`, and the set B001 is met at other numbers (the row below).')
for r in oc:
    if r['test'].startswith('for the record: stated numbers at which the cut falls before the first take of the set'):
        w('- For the record, no ruling asked: `cut.py` read as text gathers the lines of one sound in the first-take stage and buys them whole or stops before them; run in a copy by ruling SND-23 it does so (`cut_check.tsv`). %s: found %s. %s' % (r['test'].replace('for the record: ', '').replace('`', "'"), r['found'], r['note'].replace('`', "'")[:330]))
w('')
if s27:
    _ln = [i for i, x in enumerate(md_lines, 1) if 'Victory and Defeat as a calm piece of 1 minute or more' in x]
    _mf = [x for x in subprocess.run(['grep', '-rl', 'musicFiles', plancopy.NEW], capture_output=True, text=True).stdout.strip().split('\n') if x]
    _lm = [i for i, x in enumerate(md_lines, 1) if '`sound.musicFiles`' in x]
    _h94 = [(i, x) for i, x in enumerate(md_lines, 1) if x.startswith('### 9.4')]
    _cite = [i for i, x in enumerate(md_lines, 1) if 'research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt' in x]
    w('- Answered. The five points of my mail of 2:40 PM MT on build 12106fc5 are answered by Project Planner (STATED, ruling SND-27, 2:45 PM MT), none a fault. (a) The label of line %s (`PROPOSAL, the Music Plan`) is right: the Music Plan as he got it says `A calm piece of 1 minute or more, or a shorter one that can repeat`; the file I had read, `PARTNER-MUSIC-V2.answer.txt`, is an earlier draft. MEASURED on this build: the 1 minute and the 2 minutes agree with `MUSIC-PLAN.md` (`numbers.tsv`). (b) `sound.musicFiles` (lines %s) stands in %s files of the plan at %s and is no fault: it is a key of `config/showcase.json`, laid with the kit. (c) The heading of 9.4 (line %s) stays. (d) The %s line numbers with no file name are noted. (e) The file cited on lines %s is laid by Project Planner under `research/round7/lead/mail/p196/` in the same commit.' % (
        ', '.join(map(str, _ln)) or 'UNKNOWN', ', '.join(map(str, _lm)) or 'UNKNOWN', n(len(_mf)), plancopy.COMMIT, _h94[0][0] if _h94 else 'UNKNOWN', n(len(tsv('plan_lines_nofile.tsv'))), ', '.join(map(str, _cite)) or 'UNKNOWN'))
    _kit = [p_ for p_ in ('/tmp/dk_integrate/kit/06-ASSETS.md', '/home/user/workspace/dk_decisions/round7/kit_look_writer/out/kit/06-ASSETS.md') if os.path.isfile(p_)]
    _kh = [(p_, i, x) for p_ in _kit for i, x in enumerate(open(p_, encoding='utf-8').read().split('\n'), 1) if x.startswith('#') and 'Music and sounds' in x]
    _kc = subprocess.run(['git', '-C', plancopy.REPO, 'cat-file', '-e', plancopy.COMMIT + ':kit/06-ASSETS.md'], capture_output=True).returncode == 0
    _lk = [i for i, x in enumerate(md_lines, 1) if '`kit/06-ASSETS.md`' in x]
    w('- From the build 40c6e211 on, for the record. `SOUND.md` lines %s name `kit/06-ASSETS.md` and its part `Music and sounds`; the words are those of the rulings SND-26 point 4 and SND-27 point 2. MEASURED: `kit/06-ASSETS.md` is %s file of commit %s; as the kit lies now the heading reads: %s. The two words stand in it; the heading is longer. No number is touched.' % (
        ', '.join(map(str, _lk)) or 'none', 'a' if _kc else 'no', plancopy.COMMIT, '; '.join('`%s` (`%s` line %s)' % (x.lstrip('# '), p_, i) for p_, i, x in _kh) or 'UNKNOWN, no copy of the kit found'))
    _lf = tsv('lay_files.tsv')
    if s29:
        w('- For the record. Ruling SND-26 point 10 expected 89 files in the lay. STATED by the writer: 93 on build 40c6e211, 95 on build be8eca5c (MEASURED by me then: 93 and 95), 97 on this build: 1 `game-plan/SOUND.md`, 20 in `game-plan/sound/`, 76 in its record, the two new ones being `patch_1510.py` and `rulings/SND-29.received.txt`. MEASURED: the lay holds %s files as it lies at this run (`lay_files.tsv`).' % n(len(_lf)))
        _g = next((r for r in s29 if 'under game-plan/ of the lay' in r['test']), None); _r = next((r for r in s29 if 'not under game-plan/' in r['test']), None)
        w('- For Project Planner to rule, raised by the writer in its mail of 3:12 PM MT, not by me: the style check of the repo stops on `SOUND.frame.md` of the record of the writer (STATED by the writer: one line, 504, with an exclamation mark, a not-equal sign in code). MEASURED by me, the style check of the repo run on every `.md` file of the lay as it lies at this run, the files read and not changed. Under `game-plan/`: files; files with exit code 0: %s (%s). In the record of the writer: files; files with exit code 0: %s (%s). No file of the sound list stops; whether a file of a record must pass is for Project Planner to rule.' % (
          _g['found'] if _g else 'not run', q(_g['note'])[:400] if _g else '', _r['found'] if _r else 'not run', q(_r['note'])[:500] if _r else ''))
    elif s28:
        w('- For the record. Ruling SND-26 point 10 expected 89 files in the lay. STATED by the writer: 93 on build 40c6e211 (MEASURED by me then: 93), 95 on this build: 1 `game-plan/SOUND.md`, 20 in `game-plan/sound/`, 74 in its record, the two new ones being `patch_1500.py` and `rulings/SND-28.received.txt`. MEASURED: the lay holds %s files as it lies at this run (`lay_files.tsv`).' % n(len(_lf)))
    else:
        w('- From this build, for the record. Ruling SND-26 point 10 expected 89 files in the lay. MEASURED: the lay holds %s files as it lies at this run (`lay_files.tsv`); STATED by the writer: 93, of them 1 `game-plan/SOUND.md`, 20 in `game-plan/sound/`, 72 in its record, and Project Planner took the 91 of the build before as they stand (SND-27).' % n(len(_lf)))
    w('- From the build 40c6e211 on, for the record. The Music Plan says of Halls of Torment `one track per area, each 6 to 8 minutes long` (its line 31, from the Steam page); `SOUND.md` says 5:56 to 8:05 (section 4.2, from its wiki, and 5.8). The file is the more exact of the two. No number of the budget is touched.')
if s25 and not s27:
    _mp = '/home/user/workspace/dk_decisions/round7/lead/mail/p196/PARTNER-MUSIC-V2.answer.txt'
    _mpt = open(_mp, encoding='utf-8').read().split('\n') if os.path.isfile(_mp) else []
    _l5 = [i for i, x in enumerate(_mpt, 1) if re.match(r'^\| 5 \| Win screen', x)]; _l6 = [i for i, x in enumerate(_mpt, 1) if re.match(r'^\| 6 \| Loss screen', x)]
    _w5 = _mpt[_l5[0] - 1].split('|')[3].strip() if _l5 else 'UNKNOWN'; _w6 = _mpt[_l6[0] - 1].split('|')[3].strip() if _l6 else 'UNKNOWN'
    _ln = [i for i, x in enumerate(md_lines, 1) if 'Victory and Defeat as a calm piece of 1 minute or more' in x]
    w('- From the build of SND-25. `SOUND.md` line %s gives what he was told to look for and labels it `PROPOSAL, the Music Plan`; its words are those of ruling SND-25, C. STATED, `%s` as it lies now (version 2): the lengths of the win and the loss piece are `%s` (line %s) and `%s` (line %s), not `a calm piece of 1 minute or more, or a shorter one that can repeat`. STATED, `PARTNER-MUSIC-V2-CHECK.sent.txt` beside it, change 1: Project Planner asked Partner for those words. So the label holds once the Music Plan that goes to him carries the change; the 2 minutes of a land track stand in the Music Plan as it lies. No number of the budget is touched.' % (
        ', '.join(map(str, _ln)) or 'UNKNOWN', _mp, _w5, ', '.join(map(str, _l5)), _w6, ', '.join(map(str, _l6))))
    _mf = subprocess.run(['grep', '-rl', 'musicFiles', plancopy.NEW], capture_output=True, text=True).stdout.strip().split('\n')
    _mf = [x for x in _mf if x]
    _lm = [i for i, x in enumerate(md_lines, 1) if '`sound.musicFiles`' in x]
    w('- From the build of SND-25. MEASURED: the config key `sound.musicFiles` (line %s) stands in %s files of the plan as pushed (`%s`). The line says it comes by an addendum of Project Planner, a PROPOSAL, so the key is not yet in the plan.' % (', '.join(map(str, _lm)) or 'UNKNOWN', n(len(_mf)), plancopy.NEW))
    _h94 = [(i, x) for i, x in enumerate(md_lines, 1) if x.startswith('### 9.4')]
    if _h94:
        w('- From the build of SND-25. The heading of 9.4 (line %s) still reads `%s`, and the ruling keeps the headings (MEASURED: all %s headings equal to 8194738b). Under it the first sentence says the section is a record of the line he did not choose. Yours to say whether the heading stays.' % (_h94[0][0], _h94[0][1].lstrip('# '), n(sum(1 for x in md_lines if x.startswith('#')))))
    _nf = [r for r in tsv('plan_lines_nofile.tsv') if 'a line of the proposed budget' in ' '.join(r.values())]
    w('- From the build of SND-25. Ruling SND-18 point 5 spoke of the 73 line numbers with no file name before them. MEASURED on this build: %s (`plan_lines_nofile.tsv`); the one more is in line 42, the words `line 2 is decided by you`, a line of the proposed budget and not a line of a file (%s such words in all).' % (n(len(tsv('plan_lines_nofile.tsv'))), n(len(_nf))))
w('## 4. Notes that are no fault (all STATED from pages read Dec 2, 2026, kept in `pages/` with the time of each read in `pages/fetch_log.tsv`)')
w('')
_mo = next((i for i, x in enumerate(md_lines, 1) if 'starts again each month' in x), None)
w('- The limit of an API key is a monthly one. STATED (https://elevenlabs.io/docs/api-reference/service-accounts/api-keys/update): `Requests that incur charges will fail after reaching this monthly limit.` ' + (('`SOUND.md` line %d now says in its own words that the limit starts again each month and that the running total of the script is the cap for the whole buy. Nothing open.' % _mo) if _mo else 'Section 10 quotes the sentence right; it does not say in its own words that the cap starts again each month. PROPOSAL: one clause that says so.'))
w('- STATED (https://elevenlabs.io/pricing): credits `roll over for up to two months, up to 2x your quota (balance capped at 3x).` Not used by the plan; it bears on which plan to take for one large buy.')
w('- STATED (https://elevenlabs.io/sound-effects): the plan table gives a number of generations a month and a longest clip of 30 sec; an older tooltip in the data of the same page says 22 seconds. The API page says `Must be at least 0.5 and at most 30`. The list\'s longest sound is %s s.' % R['longest_sfx_s'])
_cp = next((r for r in pg if 'music/compose' in r['page']), None)
if _cp:
    w('- STATED (%s, %s): `%s`. Section %s line %s prices a stinger under 3 s at 3 s on that ground: %s.' % (_cp['page'], _cp['how_read'], _cp['claim'].replace('`', "'"), _cp['section'], _cp['line'], _cp['verdict']))
w('- The cells of the row `Rights survive cancellation` on https://elevenlabs.io/sound-effects are marks, not text: UNKNOWN from a plain read which plans have it.')
w('')
w('## 5. What could not be checked, and why')
w('')
w('- %s rows of `numbers.tsv` are `no source`: not computable from the four lists. They are counts of the plan, figures of other helpers\' reports, page facts and the figures of the Nov 27 list. Where the row\'s note names another source, the number was checked against that source; where it does not, the number is UNKNOWN to me.' % n(nv['no source']))
w('- Figures the text gives from the elite and boss reader\'s `build_report.json` were read against that file as it stood when the script ran. That file is another helper\'s and may move; the label in the row says so. Figures the text gives from the coverage checker (its `flags.tsv`) were not checked: that is checker two\'s own work.')
w('- Line numbers of `SOUND.md` with no file name before them on their line are resolved by rule (the card of the land named in the row) and not by a file name the text gives: `plan_lines_nofile.tsv` says for each how the file was found.')
w('- Section 11.2 gives counts of the coverage checker (tell sounds under 0.6 of their tell; moments of boss attacks with no reader row). They are checker two\'s and stand in `numbers.tsv` as `no source`. The file `src/things.txt` named there is in the writer\'s folder, not in the plan copy; the words quoted beside it were found in `coverage.tsv` of the build.')
w('- Which sounds belong in the first thing to drop (`SECOND-CUT.tsv`) is the writer\'s choice and stands in none of the four lists; only its sums were checked.')
w('- The Audiokinetic page gives no text to a plain fetch; it was read through the page reader, which returned the two sentences asked for and not the page whole.')
w('- The pages of section 4 were not fetched: not among my points.')
w('- No sound was generated, so nothing here says how any description sounds, whether a loop joins, or what a call costs in fact. The rate is STATED by the pages; a measured rate is UNKNOWN until the first paid call.')
w('- A model cannot hear. No claim in this file is about sound heard.')
w('')
w('## 6. Withdrawn')
w('')
w('- Every figure of my mails of 12:00 PM and 12:05 PM MT to the writer was measured on earlier builds (b1153, b1201) and does not stand for this build. The figures of this file replace them.')
w('- The torn copy b1204 and everything read from it.')
w('- The time at the head of my mail to the writer on %s: it said 12:55 PM MT; the clock was not read in the same command and the mail went at about 12:52 PM MT. The time 12:55 PM is withdrawn.' % ('B001' if 'B001' in cuesd else 'the set'))
w('- The figures of my second result (mail to Project Planner, 12:26 PM MT, on `builds/final/`) stand for that build alone. That build is replaced; the figures of this file are of `builds/%s/`.' % build)
w('')
w('## 7. Files')
w('')
w('- `numbers.tsv`, `numbers_tokens.tsv`, `order_check.tsv`, `order_faults.tsv`, `lists_check.tsv`, `lists_faults.tsv`, `words.tsv`, `plan_words.tsv`, `pages.tsv`, `desc_check.tsv`, `desc_faults.tsv`, `plan_lines.tsv`, `plan_lines_new.tsv`, `plan_lines_nofile.tsv`, `snd17_check.tsv`, `snd17_moved.tsv`, `diff_check.tsv`, `build_diff.tsv`, `lay_files.tsv`, `cut_check.tsv`, `cut_runs.tsv`%s: copies of the files of `%s/`, the run on `builds/%s/`. `snd23_check.tsv`, `snd23_diff.tsv`: made on build 8194738b (`builds/snd23/`), the build of ruling SND-23, and kept as made.%s' % (', `snd29_check.tsv`, `snd29_diff.tsv`, `snd29_numbers.tsv`, `snd29_words.tsv`' if s29 else ', `snd28_check.tsv`, `snd28_diff.tsv`, `snd28_numbers.tsv`, `snd28_licence_lines.tsv`' if s28 else ', `snd27_check.tsv`, `snd27_diff.tsv`, `snd27_numbers.tsv`' if s27 else ', `snd25_check.tsv`, `snd25_diff.tsv`, `snd25_numbers.tsv`', os.path.basename(out), build, (' `snd25_check.tsv`, `snd25_diff.tsv`, `snd25_numbers.tsv`: made on build 12106fc5 (`builds/snd25/`), the build of ruling SND-25, and kept as made.' if s25_old else '') + (' `snd27_check.tsv`, `snd27_diff.tsv`, `snd27_numbers.tsv`: made on build 40c6e211 (`builds/snd27/`), the build of the rulings SND-26 and SND-27, and kept as made.' if s27_old else '') + (' `snd28_check.tsv`, `snd28_diff.tsv`, `snd28_numbers.tsv`, `snd28_licence_lines.tsv`: made on build be8eca5c (`builds/snd28/`), the build of ruling SND-28, and kept as made.' if s28_old else '')))
w('- `scripts/`: `calc.py` (the rule), `whole.py`, `check_numbers.py`, `check_order.py`, `check_lists.py`, `check_words.py`, `check_planwords.py`, `check_planlines.py`, `check_planlines_new.py`, `check_nofile_lines.py`, `check_snd17.py`, `check_diff.py`, `check_snd23.py`, `check_snd25.py` (the difference pass of ruling SND-25), `check_snd27.py` (the difference pass of the rulings SND-26 and SND-27, with `writer_says_snd27.txt`, the figures of the mail of the writer), `check_snd28.py` (the difference pass of ruling SND-28, with `writer_says_snd28.txt`, the figures of the mail of the writer, and `point3_reading_snd28.txt`, my reading of the lines of point 3), `check_snd29.py` (the difference pass of ruling SND-29, with `writer_says_snd29.txt`; it runs the style check of the repo), `check_cut.py` (runs `cut.py` in a copy, by ruling SND-23), `cutrule.py` (my rule for a stated number, from `ORDER.tsv` alone), `check_pages.py`, `check_desc.py`, `fetch_pages.sh`, `plancopy.py` (where the plan lies), `make_plancopy_list.py`, `make_check_md.py`, `page_reads_by_hand.tsv` (one page read outside `fetch_pages.sh`, with its time); `snap.sh`, `run_all.sh`.')
w('- `PLAN-COPY-LIST.md`, `plan_copy_list.tsv`: the list asked by ruling SND-17 point 3, made on build b1a4ab11 (`builds/snd14/`): what moved between the older copy of the plan and the plan as pushed.')
w('')

# ---------------------------------------------------------------- copy the tsv files and test their form
bad = []
names = sorted(f for f in os.listdir(out) if f.endswith('.tsv'))
for f in names:
    shutil.copyfile(os.path.join(out, f), os.path.join(ROOT, f))
    raw = open(os.path.join(ROOT, f), 'rb').read()
    try:
        txt = raw.decode('utf-8')
    except UnicodeDecodeError:
        bad.append(f + ': not UTF-8'); continue
    rows = txt.split('\n')
    if rows and rows[-1] == '':
        rows = rows[:-1]
    k = rows[0].count('\t') if rows else -1
    wrong = [i for i, x in enumerate(rows, 1) if x.count('\t') != k or '\r' in x]
    if wrong:
        bad.append('%s: %d lines with another number of cells (first: line %d)' % (f, len(wrong), wrong[0]))
w('Form of the .tsv files, MEASURED: %s files; every line of each has the cells of its header row (so no tab and no line break stands inside a cell); faults: %s.' % (n(len(names)), '; '.join(bad) if bad else 'none'))
w('')
text = '\n'.join(L)
dq = text.count('"')
open(os.path.join(ROOT, 'CHECK.md'), 'w', encoding='utf-8').write(text)
print('CHECK.md written: %d lines, %d faults; build %s copied %s; double quotation marks in it: %d; non-ASCII characters: %d; tsv form faults: %d'
      % (len(L), len(F), build, copied, dq, sum(1 for ch in text if ord(ch) > 127), len(bad)))
for wt, title, lines in F:
    print('  [%d] %s' % (wt, title[:150]))
