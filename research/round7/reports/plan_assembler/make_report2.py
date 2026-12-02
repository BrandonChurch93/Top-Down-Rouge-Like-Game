#!/usr/bin/env python3
"""Writes REPORT-2.md from the records of the last run of apply_stage2.sh (run2/). Run after the script:
   python3 make_report2.py --root <worktree> --time "<the clock, read now>" [--final]
It reads the worktree and changes nothing in it."""
import argparse, collections, json, pathlib, re, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--time', required=True); ap.add_argument('--final', action='store_true')
a = ap.parse_args()
ROOT = pathlib.Path(a.root); ME = pathlib.Path(__file__).resolve().parent; RUN = ME / 'run2'
L = json.load(open(RUN / 'ledger2.json', encoding='utf-8')); D = json.load(open(ME / 'cures2.json', encoding='utf-8'))
LED = L['ledger']; BY = collections.defaultdict(list)
for e in LED: BY[e['step']].append(e)
log = (RUN / 'last_run.txt').read_text(); first = (RUN / 'run_first.txt').read_text()
def g(pat, t=log):
    m = re.search(pat, t); return m.group(1) if m else '?'
hashes = [l.split() for l in (RUN / 'hashes.txt').read_text().strip().split('\n')][-2:]
stat = subprocess.run(['git', 'diff', '--shortstat'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
newf = subprocess.run(['git', 'ls-files', '--others', '--exclude-standard'], cwd=ROOT, capture_output=True, text=True).stdout.split()
changed = subprocess.run(['git', 'diff', '--name-only'], cwd=ROOT, capture_output=True, text=True).stdout.split()
P = 'research/round7/reports/'
PM = P + 'plan_assembler/'
def cap(t):
    return t if not t or re.match(r'\S*\.\w', t) else t[0].upper() + t[1:]
def cell(s): return str(s).replace('|', '/').replace('\n', ' ')
def fates(step): return ', '.join('%s %d' % (f, n) for f, n in sorted(collections.Counter(e['fate'] for e in BY[step]).items()))
def squeeze(ids):
    """LR492-01, LR492-02, LR492-03 becomes LR492-01 to LR492-03."""
    out, run = [], []
    def flush():
        if not run: return
        out.append(run[0] if len(run) == 1 else '%s to %s' % (run[0], run[-1]) if len(run) > 2 else '%s, %s' % (run[0], run[1]))
    for i in ids:
        m = re.match(r'(.*?)(\d+)$', i)
        if run and m:
            m0 = re.match(r'(.*?)(\d+)$', run[-1])
            if m0 and m0.group(1) == m.group(1) and int(m.group(2)) == int(m0.group(2)) + 1:
                run.append(i); continue
        flush(); run = [i]
    flush(); return ', '.join(out)

# ---- the quote check
qt = (RUN / 'quotes.txt').read_text()
qfiles = [(m.group(1), int(m.group(2)), int(m.group(3))) for m in re.finditer(r'== (\S+): (\d+) quoted strings, (\d+) not found', qt)]
def norm(t):
    t = t.replace('\u201c', '"').replace('\u201d', '"').replace('\u2018', "'").replace('\u2019', "'"); return re.sub(r'\s+', ' ', t)
pq = []
for line in (ROOT / 'PLAN.md').read_text(encoding='utf-8').split('\n'): pq += re.findall(r'"([^"]+)"', norm(line))
qrows = collections.OrderedDict()
for i, l in enumerate((ROOT / 'game-plan/LEAD-RULINGS.md').read_text(encoding='utf-8').split('\n'), 1):
    bad = [q for q in (x.strip() for x in re.findall(r'"([^"]+)"', norm(l))) if q and not any(q in p for p in pq)]
    if bad:
        m = re.match(r'\| (LR\d+) ', l); qrows[m.group(1) if m else 'line %d' % i] = len(bad)
qnew = sum(n for k, n in qrows.items() if k.startswith('LR') and int(k[2:]) >= 478)
qold = {k: n for k, n in qrows.items() if not (k.startswith('LR') and int(k[2:]) >= 478)}
qf = {f: nf for f, q, nf in qfiles}
c89 = (RUN / 'count89.txt').read_text().strip().split('\n')
lr = (ROOT / 'game-plan/LEAD-RULINGS.md').read_text(encoding='utf-8').split('\n')
def lr_line(pat):
    return next((i for i, l in enumerate(lr, 1) if re.search(pat, l)), 0)
n_inputs = int(g(r'== the inputs: (\d+) files')) - 4
edits_n = g(r'the shared check over (\d+) edits'); lists_n = g(r'edits of (\d+) lists')

o = []
w = o.append
kind = 'the final run' if a.final else 'the first run, on the inputs as they stood (they are not final)'
w('# Stage 2 of the plan assembly: the report of the plan assembler')
w('')
w('Written %s. This is %s. The script ran from %s to %s and once more on the same copy of the inputs, to %s. Nothing is committed and nothing is pushed. The worktree stands at 502a30bf with stage 1 and stage 2 laid.' % (
    a.time, kind, g(r'== start: ([^,]+ MT)', first), g(r'== end: ([^,]+ MT)', first), g(r'== end: ([^,]+ MT)')))
w('')
w('The script is `%sapply_stage2.sh`. The two diffs have one hash: `git diff` against HEAD with the new files added, kept as `%sstage2.patch`, is %s bytes with sha256 `%s` after each of the two runs (the inputs of both have the hash `%s`).' % (PM, PM, g(r'stage2.patch: (\d+) bytes'), hashes[-1][-1], hashes[-1][-3]))
w('')
w('## 1. What went wrong first')
w('')
HIST = open(ME / 'report2_section1.md', encoding='utf-8').read()
HIST = HIST.replace('{QNEW}', str(qnew)).replace('{QROWS}', ', '.join('%s %d' % (k, n) for k, n in qrows.items() if k.startswith('LR') and int(k[2:]) >= 478))
HIST = HIST.replace('{QLR}', str(qf.get('game-plan/LEAD-RULINGS.md', 0))).replace('{QOLD}', ', '.join('%s (%d)' % (k, n) for k, n in qold.items()))
HIST = HIST.replace('{QFILES}', ', '.join('`%s` %d' % (f, nf) for f, q, nf in qfiles if nf and f.startswith('game-plan/rulings/')))
HIST = HIST.replace('{QSTORES}', str(qf.get('game-plan/STORES.md', 0))).replace('{QTEXT}', str(qf.get('game-plan/GAME-PLAN-text.md', 0)))
HIST = HIST.replace('{QSUM}', str(qnew + sum(nf for f, q, nf in qfiles if f.startswith('game-plan/rulings/')))).replace('{QNROWS}', str(sum(1 for k in qrows if k.startswith('LR') and int(k[2:]) >= 478))).replace('{QNFILES}', str(sum(1 for f, q, nf in qfiles if nf and f.startswith('game-plan/rulings/'))))
HIST = HIST.replace('{EDITS}', edits_n).replace('{LISTS}', lists_n).replace('{NINPUTS}', str(n_inputs))
HIST = HIST.replace('{L606}', str(lr_line(r'8:35 PM MT, Nov 30, 2026'))).replace('{L425}', str(lr_line(r'^They stand under the same words of Brandon')))
HIST = HIST.replace('{LV0}', str(lr_line(r'\{V0-COMMIT\}'))).replace('{C89}', c89[-1])
for e in LED:
    if e['id'] in ('LR497-11', 'LR506-09', 'C71', 'NOTE-LONG'): HIST = HIST.replace('{W:%s}' % e['id'], e['where'])
w(HIST.strip())
w('')
w('## 2. The counts')
w('')
w('| Step of P2C-144 (p) | What | Fates |')
w('|---|---|---|')
NAMES = [('1 head', 'the two heads and the sentence in the opening note'), ('1 rows', 'the rows LR478 to LR515'), ('2 taken', 'the taken cures Q01 to Q27 and X01 to X06'),
         ('2 row cures', "the seven checkers' row cures and Changed by notes"), ('2 P2C-144', 'the cures of P2C-144 and of the sheet, on plan lines and on two rows'), ('2 item 89', 'item 89, the barred sound word'),
         ('3 notes', "the closing notes of the five rows writers, and P2C-144's own"), ('3 note changes', "what P2C-144 changes in a writer's note"), ('3 new rows', 'what a new row must hold or say'),
         ('4 lists', "the nineteen layout writers' lists and the text tools builder's"), ('4 record', "the plan record integrator's list"), ('5 stores', '`game-plan/STORES.md` and the store plan writer\'s edits'), ('6 pointers', 'the pointers of P2C-144 (o), and item 71')]
for s, nm in NAMES:
    w('| %s | %s | %s |' % (s.split()[0], nm, fates(s)))
w('')
w('In all %d fates: %s.' % (len(LED), ', '.join('%s %d' % (f, n) for f, n in sorted(collections.Counter(e['fate'] for e in LED).items()))))
w('')
w('Against HEAD (502a30bf) the worktree now has %s, and %d new files: %s.' % (stat.replace(' files changed', ' files changed').strip(), len(newf), ', '.join('`%s`' % f for f in sorted(newf))))
s1 = set(l[6:] for l in subprocess.run(['git', 'apply', '--numstat', str(ME / 'stage1.patch')], cwd='/', capture_output=True, text=True).stdout.split('\n') if l)
s1 = set(x.split('\t')[-1] for x in subprocess.run(['git', 'apply', '--numstat', str(ME / 'stage1.patch')], cwd='/', capture_output=True, text=True).stdout.strip().split('\n'))
more = sorted(set(changed) - s1)
w('Stage 1 changed %d files; stage 2 changes %d more: %s.' % (len(s1), len(more), ', '.join('`%s`' % f for f in more)))
w('')
w('## 3. The start and step 1')
w('')
w('- The start. The script takes the changed files back to HEAD, removes `game-plan/rulings/`, `game-plan/STORES.md` and `references/ROUND6-ENTRIES.NOTE.md`, lays `%sstage1.patch` and stops unless `git diff` has the hash of that patch, `%s`. It held on every run (34 files).' % (PM, g(r'hash of stage1.patch \((\w+)\)')))
w('- The inputs. %d files of the other helpers and the lead are copied to `%srun2/inputs/` at the start and stage 2 reads only the copy; `%srun2/inputs.txt` has the hash of each. A run with the word `same` after the worktree uses the copy again.' % (n_inputs, PM, PM))
h1 = [e for e in BY['1 head']]
for e in h1:
    w('- %s: %s, `%s`. %s' % (e['id'], e['fate'], e['where'], cap(e['why']) + '.'))
R = L['rows']
w('- The rows. %d rows, LR478 to LR515, stand at lines %d to %d of `game-plan/LEAD-RULINGS.md`, each from its writer\'s file, each with four cells, in order, none twice. The longest line of the section is LR%s with %s characters (the limit of P2C-132 is 12,000).' % (
    len(BY['1 rows']), R['first_line'], R['last_line'], max(R['lens'], key=lambda k: R['lens'][k]), '{:,}'.format(max(R['lens'].values()))))
sizes = ', '.join('LR%d %s' % (n, '{:,}'.format(len((ROOT / ('game-plan/rulings/LR%d.md' % n)).read_text(encoding='utf-8')))) for n in R['files'])
w('- The long rows. %d rows stand whole as files in `game-plan/rulings/` (characters: %s). For each the script proved: the file opens with its number and the row\'s Point, the Ruling cell and the Why cell end with the pointer, the Ruling cell is at most 1,500 characters.' % (len(R['files']), sizes))
w('- LR514: %s. The row and the file are made by `%sbuild_lr514.py` from `research/round7/lead/integrate3/rulings_out/P2C-132.md` and `P2C-144.md`.' % (g(r'LR514: ([^\n]+)').replace('3 + 16 points proved letter for letter', 'the 3 points of P2C-132 and the 16 of P2C-144 proved letter for letter against the ruling files'), PM))
w('- `{V0-COMMIT}` stands as it is at line %d of `game-plan/LEAD-RULINGS.md` (yours to fill at the push).' % lr_line(r'\{V0-COMMIT\}'))
w('')
w('## 4. Every cure, note and edit, with its fate')
w('')
w('The whole list, one line for each of the %d, is `%srun2/ledger2.json` (step, id, fate, where, why, source). A line number is the line at the moment the thing was laid; a later step can move it.' % (len(LED), PM))
w('')
w('### 4.1 The taken cures (`%sassembler_asks_clerk/taken_cures.json`)' % P)
w('')
for f in ('laid', 'already true', 'refused', 'for the lead'):
    es = [e for e in BY['2 taken'] if e['fate'] == f]
    if not es: continue
    rows = collections.OrderedDict()
    for e in es: rows.setdefault(re.search(r'\((LR\d+)\)', e['where']).group(1) if re.search(r'\((LR\d+)\)', e['where']) else e['where'], []).append(e['id'])
    w('- %s, %d: %s.%s' % (f[0].upper() + f[1:], len(es), '; '.join('%s in %s' % (squeeze(v), k) for k, v in rows.items()), (' ' + cap(es[0]['why']) + '.') if f != 'laid' and es[0]['why'] else ''))
w('')
w('### 4.2 The checkers\' row cures (47) and Changed by notes (4)')
w('')
w('| Cure | Row | Fate | Why |')
w('|---|---|---|---|')
V = D['row_cure_verdicts']
for e in BY['2 row cures']:
    v = V.get(e['id'], {})
    fate = e['fate'] if e['fate'] != 'laid' or v.get('fate') != 'changed' else 'laid, changed'
    row = re.search(r'LR\d+', e['where']).group(0)
    w('| %s | %s | %s | %s |' % (e['id'], row, fate, cell(e['why'] or 'as the checker wrote it')))
w('')
w('### 4.3 The cures of P2C-144 and of the sheet')
w('')
w('| Cure | Where | Fate | By |')
w('|---|---|---|---|')
for e in BY['2 P2C-144']:
    over = {'C19-2': '; then overtaken by the edit LR497-11, laid by hand over it (section 1, item 2)', 'C86-2': '; then the edit LR506-09 is laid whole over it (section 1, item 2)'}.get(e['id'], '') if any(x['id'] in ('LR497-11', 'LR506-09') and x['fate'] == 'laid' for x in BY['4 lists']) else ''
    w('| %s | `%s` | %s | %s%s%s |' % (e['id'], e['where'], e['fate'], cell(e['src']) if e['src'] != 'assembler' else 'worded by the assembler (section 5)', ('; ' + cell(e['why'])) if e['why'] and e['src'] != 'assembler' else '', over))
w('')
w('### 4.4 Item 89, the barred sound word')
w('')
w89 = collections.OrderedDict()
for e in BY['2 item 89']:
    f, n = e['where'].rsplit(':', 1); k = e['why'].split(':')[0]
    w89.setdefault(f, {'sound': [], 'mark': []})[k].append(n if e['fate'] == 'laid' else n + ' (' + e['fate'] + ')')
ns = sum(len(v['sound']) for v in w89.values()); nm = sum(len(v['mark']) for v in w89.values())
w('%d places, %s: %d where a sound is meant (the forms of `rasp`) and %d where a visible mark is meant (the forms of `scuff`). Lines as laid:' % (len(BY['2 item 89']), fates('2 item 89'), ns, nm))
w('')
for f, v in w89.items():
    w('- `%s`: %s' % (f, '; '.join(x for x in ('sound at ' + ', '.join(v['sound']) if v['sound'] else '', 'mark at ' + ', '.join(v['mark']) if v['mark'] else '') if x) + '.'))
w('')
w('After the run: %s (files: `game-plan/*.md`, `game-plan/boss-cards/*.md`, `game-plan/rulings/*.md`, `PLAN.md`, `README.md`). The 8 inside code marks are names of sound files (For the lead 5).' % c89[-1])
w('')
w('### 4.5 The notes on older rows')
w('')
bysrc = collections.OrderedDict()
for e in BY['3 notes']: bysrc.setdefault(e['src'], []).append(e)
for src, es in bysrc.items():
    if src.endswith('notes.json'):
        w('- `%s%s`, %d notes, %s: %s.' % (P, src, len(es), ', '.join('%s %d' % (f, n) for f, n in sorted(collections.Counter(e['fate'] for e in es).items())),
            ', '.join('%s %s%s' % (e['id'].split('-')[-1], re.search(r'LR\d+', e['where']).group(0), '' if e['fate'] == 'laid' else ' (%s: %s)' % (e['fate'], e['why'])) for e in es)))
own = [e for e in BY['3 notes'] if not e['src'].endswith('notes.json')]
w('- P2C-144\'s own notes, %d: %s.' % (len(own), '; '.join('%s %s, %s (%s)' % (e['id'], re.search(r'LR\d+', e['where']).group(0) if re.search(r'LR\d+', e['where']) else e['where'], e['fate'] + ((': ' + e['why']) if e['fate'] != 'laid' else ''), e['src']) for e in own)))
gone = [n for n in L['notes'] if n.get('gone')]
w('- Words a note answers that no longer stand in its row as the writer quotes them: %s.' % ('none' if not gone else '; '.join('%s (%s)' % (n['id'], n['row']) for n in gone)))
w('- Every note went through one applier and opens `(Changed by`, `(Read with` or `(Changed on`; a note at the head of a cell stands after the notes already there.')
w('')
w('What P2C-144 changes in a writer\'s note:')
w('')
for e in BY['3 note changes']:
    w('- %s, %s: %s, %s (%s).' % (e['id'], e['where'], e['fate'], e['why'], e['src']))
w('')
w('What a new row must hold or say:')
w('')
for e in BY['3 new rows']:
    w('- %s: %s, `%s`. %s (%s).' % (e['id'], e['fate'], e['where'], cap(e['why']), e['src']))
w('')
w('### 4.6 The edit lists')
w('')
w('The shared check (`research/round7/lead/integrate3/check_edits.py`) ran over all %s edits of the %s lists at once, on the worktree as steps 1 to 3 left it. It named 2 clashes and no overlap between two lists. The edits that passed were laid by the check itself.' % (edits_n, lists_n))
w('')
w('| List | Edits | Fates | Ids |')
w('|---|---|---|---|')
bl = collections.OrderedDict()
for e in BY['4 lists']: bl.setdefault(e['src'], []).append(e)
for src, es in bl.items():
    w('| `%s%s` | %d | %s | %s |' % (P, src, len(es), ', '.join('%s %d' % (f, n) for f, n in sorted(collections.Counter(e['fate'] for e in es).items())), squeeze([e['id'] for e in es])))
es = BY['5 stores']
w('| `%sstore_plan_writer/edits.json` and `STORES.md` | %d | %s | %s |' % (P, len(es), fates('5 stores'), squeeze([e['id'] for e in es])))
es = BY['4 record']
w('| `%splan_record_integrator/edits.json` | %d | %s | %s |' % (P, len(es), fates('4 record'), squeeze([e['id'] for e in es])))
w('')
w('The clashes and what was not plainly laid:')
w('')
odd = [e for e in BY['4 lists'] + BY['5 stores'] + BY['4 record'] if e['why'] and not (e['fate'] == 'already true' and e['why'].startswith('it is one of the 614 edits of stage 1') and 'marker' not in e['why']) and e['id'] != 'STORES.md']
for e in odd:
    w('- %s (`%s%s`): %s, `%s`. %s.' % (e['id'], P, e['src'], e['fate'], e['where'], cap(e['why'])))
w('- `game-plan/STORES.md`: laid, %s, a copy of `%sstore_plan_writer/STORES.md`.' % (BY['5 stores'][0]['why'], P))
w('- The plan record\'s 39 edits are part of stage 1; step 0 of the script proves that the new words of each stand in the stage 1 state.')
w('')
w('### 4.7 The pointers of P2C-144 (o), and item 71')
w('')
for e in BY['6 pointers']:
    w('- %s: %s, `%s`. %s (%s).' % (e['id'], e['fate'], e['where'], cap(e['why']), e['src']))
w('')
TAIL = (ME / 'report2_tail.md').read_text(encoding='utf-8')
TAIL = TAIL.replace('{QSUM}', str(qnew + sum(nf for f, q, nf in qfiles if f.startswith('game-plan/rulings/')))).replace('{QNROWS}', str(sum(1 for k in qrows if k.startswith('LR') and int(k[2:]) >= 478))).replace('{QNFILES}', str(sum(1 for f, q, nf in qfiles if nf and f.startswith('game-plan/rulings/'))))
TAIL = TAIL.replace('{NMD}', g(r'style_check.py exit \d+ on (\d+) Markdown')).replace('{EDITS}', edits_n)
TAIL = TAIL.replace('{QALL}', ', '.join('`%s` %d' % (f, nf) for f, q, nf in qfiles if nf and f != 'references/SHEETS-PLAN.md'))
w(TAIL.strip())
w('')
out = '\n'.join(o)
bad = re.findall(r'\u2014|\u2013|scrap(?:e|es|ed|ing)\b|crawl|/tmp/|/home/', out, re.I)
if bad: raise SystemExit('the report holds barred words or machine paths: %s' % sorted(set(bad)))
(ME / 'REPORT-2.md').write_text(out, encoding='utf-8')
print('REPORT-2.md: %d lines, %d words' % (out.count('\n') + 1, len(out.split())))
