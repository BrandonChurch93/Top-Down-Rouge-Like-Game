#!/usr/bin/env python3
"""Writes REPORT-3.md from the records of the last two runs of apply_stage2.sh (run3/). Run after the script:
   python3 make_report3.py --root <worktree> --time "<the clock, read now>" [--final] [--first <log>] [--last <log>] [--out <file>]
It reads the worktree and changes nothing in it."""
import argparse, collections, json, pathlib, re, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--time', required=True); ap.add_argument('--final', action='store_true'); ap.add_argument('--first', default='run_first.txt'); ap.add_argument('--last', default='last_run.txt'); ap.add_argument('--out', default='')
a = ap.parse_args()
ROOT = pathlib.Path(a.root); ME = pathlib.Path(__file__).resolve().parent; RUN = ME / 'run3'
L = json.load(open(RUN / 'ledger2.json', encoding='utf-8')); D = json.load(open(ME / 'cures2.json', encoding='utf-8'))
LED = L['ledger']; BY = collections.defaultdict(list)
for e in LED: BY[e['step']].append(e)
log = (RUN / a.last).read_text(); first = (RUN / a.first).read_text()
QP = json.load(open(RUN / 'quote_pass.json', encoding='utf-8'))
def g(pat, t=log):
    m = re.search(pat, t); return m.group(1) if m else '?'
hashes = [l.split() for l in (RUN / 'hashes.txt').read_text().strip().split('\n')][-2:]
stat = subprocess.run(['git', 'diff', '--shortstat'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
newf = [f for f in subprocess.run(['git', 'ls-files', '--others', '--exclude-standard'], cwd=ROOT, capture_output=True, text=True).stdout.split() if not f.startswith('research/round7/')]
HEAD = subprocess.run(['git', 'rev-parse', '--short=8', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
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
qf = {f: nf for f, q, nf in qfiles}
qsum = sum(q for f, q, nf in qfiles if f != 'PLAN.md'); qmiss = sum(nf for f, q, nf in qfiles)
c89 = (RUN / 'count89.txt').read_text().strip().split('\n')
lr = (ROOT / 'game-plan/LEAD-RULINGS.md').read_text(encoding='utf-8').split('\n')
def lr_line(pat):
    return next((i for i, l in enumerate(lr, 1) if re.search(pat, l)), 0)
n_inputs = int(g(r'== the inputs: (\d+) files')) - int(g(r'== the inputs: \d+ files \((\d+) of them'))
edits_n = g(r'the shared check over (\d+) edits'); lists_n = g(r'edits of (\d+) lists')

o = []
w = o.append
# What the script accepted by the lead's answer of 8:19 AM MT, Dec 2, 2026 (point 2), as the last run printed it.
ACCEPTED = ''
acc = [l[len('== accepted: '):].strip() for l in log.split('\n') if l.startswith('== accepted: ')]
if acc:
    ACCEPTED = ' Accepted by the script, by your answer of 8:19 AM MT, Dec 2 (point 2): ' + ' '.join(x.rstrip('.') + '.' for x in acc)
kind = 'the final run' if a.final else 'NOT the final run: a trial of the report on the records of a trial run'
w('# Stage 2 of the plan assembly, the final run: the report of the plan assembler')
w('')
w('Written %s. This is %s. The script ran from %s to %s on a new copy of the inputs and once more on the same copy, to %s. Nothing is committed and nothing is pushed. The worktree stands at %s with stage 1 and stage 2 laid.%s' % (
    a.time, kind, g(r'== start: ([^,]+ MT)', first), g(r'== end: ([^,]+ MT)', first), g(r'== end: ([^,]+ MT)'), HEAD, ACCEPTED))
w('')
w('The script is `%sapply_stage2.sh`. The two diffs have one hash: `git diff` against HEAD with the new files added, kept as `%sstage2.patch`, is %s bytes with sha256 `%s` after each of the two runs (the inputs of both have the hash `%s`). The report of the first run of stage 2 stays as `%sREPORT-2.md`, with its records in `%srun2/`; its patch (sha256 `208ff5e3a58fe0a0c478234a0b9c9d9c78c57e9d17457b6ec0c01d46ef58f16e`) is kept as `%srun2/stage2.run2.patch`. The trial of the quote pass that you read stays in `%srun3/trial1/`.' % (PM, PM, g(r'(?:stage2|trial).patch: (\d+) bytes'), hashes[-1][-1], hashes[-1][-3], PM, PM, PM, PM))
if hashes[-1][-1] != hashes[-2][-1] or hashes[-1][-3] != hashes[-2][-3]:
    if a.final: raise SystemExit('the two runs do not have one hash: %s' % hashes)
    w(''); w('NOT ONE HASH in this trial of the report: %s' % hashes)
w('')
w('## 1. What went wrong first')
w('')
HIST = open(ME / 'report3_section1.md', encoding='utf-8').read()
def fill(T):
    T = T.replace('{EDITS}', edits_n).replace('{LISTS}', lists_n).replace('{NINPUTS}', str(n_inputs)).replace('{C89}', c89[-1])
    T = T.replace('{LV0}', str(lr_line(r'\{V0-COMMIT\}'))).replace('{NMD}', g(r'style_check.py exit \d+ on (\d+) Markdown')).replace('{NQMD}', g(r'verify_quotes.py exit \d+ on (\d+) Markdown'))
    T = T.replace('{QEXIT}', g(r'verify_quotes.py exit (\d+)')).replace('{QSUM}', str(qsum)).replace('{QMISS}', str(qmiss)).replace('{QPLAN}', str(dict((f, q) for f, q, nf in qfiles).get('PLAN.md', '?')))
    T = T.replace('{QPFILES}', str(QP['files'])).replace('{QPCHANGED}', str(QP['changed_files'])).replace('{QPHIS}', str(QP['his_passages'])).replace('{QPALL}', str(sum(QP['counts'].values())))
    for c in ('text', 'settings', 'feel', 'build', 'catalogue', 'weapons'): T = T.replace('{X:%s}' % c, g(r'check_%s.py exit (\d+)' % c))
    T = T.replace('{STYLEEXIT}', g(r'style_check.py exit (\d+)'))
    for e in LED:
        T = T.replace('{W:%s}' % e['id'], e['where']).replace('{F:%s}' % e['id'], e['fate'])
    left = re.findall(r'\{[A-Z][A-Za-z0-9:-]*\}', T.replace('{V0-COMMIT}', ''))
    if left: raise SystemExit('not filled: %s' % sorted(set(left)))
    return T
HIST = fill(HIST)
w(HIST.strip())
w('')
w('## 2. The counts')
w('')
w('| Step of P2C-144 (p) | What | Fates |')
w('|---|---|---|')
NAMES = [('1 head', 'the two heads and the sentence in the opening note'), ('1 rows', 'the rows LR478 to LR%s' % g(r'== step 1: the rows LR\d+ to LR(\d+)')), ('2 taken', 'the taken cures Q01 to Q27 and X01 to X06'),
         ('2 row cures', "the seven checkers' row cures and Changed by notes"), ('2 P2C-144', 'the cures of P2C-144 and of the sheet, on plan lines and on two rows'), ('2 P2C-174', 'the two cures of P2C-174: line 312 and the title'), ('2 item 89', 'item 89, the barred sound word'),
         ('3 notes', "the closing notes of the five rows writers, and P2C-144's own"), ('3 note changes', "what P2C-144 changes in a writer's note"), ('3 new rows', 'what a new row must hold or say'),
         ('4 lists', "the layout writers' lists (%d) and the text tools builder's" % (int(g(r'edits of (\d+) lists')) - 2)), ('4 record', "the plan record integrator's list"), ('5 stores', '`game-plan/STORES.md`, `game-plan/PACKS.md` and the store plan writer\'s edits'), ('6 pointers', 'the pointers of P2C-144 (o), and item 71'), ('7 record 2', "the plan record integrator's second list, last of all the lists")]
for s, nm in NAMES:
    w('| %s | %s | %s |' % (s.split()[0], nm, fates(s) or 'nothing to lay'))
w('')
w('The quote pass stands after step 7 and has its own list (section 5).')
w('')
w('In all %d fates: %s.' % (len(LED), ', '.join('%s %d' % (f, n) for f, n in sorted(collections.Counter(e['fate'] for e in LED).items()))))
w('')
w('Against HEAD (%s) the worktree now has' % HEAD + ' %s, and %d new files: %s.' % (stat.replace(' files changed', ' files changed').strip(), len(newf), ', '.join('`%s`' % f for f in sorted(newf))))
s1 = set(l[6:] for l in subprocess.run(['git', 'apply', '--numstat', str(ME / 'stage1.patch')], cwd='/', capture_output=True, text=True).stdout.split('\n') if l)
s1 = set(x.split('\t')[-1] for x in subprocess.run(['git', 'apply', '--numstat', str(ME / 'stage1.patch')], cwd='/', capture_output=True, text=True).stdout.strip().split('\n'))
more = sorted(set(changed) - s1)
w('Stage 1 changed %d files; stage 2 changes %d more: %s.' % (len(s1), len(more), ', '.join('`%s`' % f for f in more)))
w('')
w('## 3. The start and step 1')
w('')
w('- The start. The script takes the changed files back to HEAD, removes `game-plan/rulings/`, `game-plan/STORES.md`, `game-plan/PACKS.md` and `references/ROUND6-ENTRIES.NOTE.md`, lays `%sstage1.patch` and stops unless `git diff` has the hash of that patch, `%s`. It held on every run (34 files).' % (PM, g(r'hash of stage1.patch \((\w+)\)')))
w('- The inputs. %d files of the other helpers and the lead are copied to `%srun3/inputs/` at the start and stage 2 reads only the copy; `%srun3/inputs.txt` has the hash of each. A run with the word `same` after the worktree uses the copy again.' % (n_inputs, PM, PM))
h1 = [e for e in BY['1 head']]
for e in h1:
    w('- %s: %s, `%s`. %s' % (e['id'], e['fate'], e['where'], cap(e['why']) + '.'))
R = L['rows']
w(('- The rows. %d rows, LR478 to LR' + g(r'== step 1: the rows LR\d+ to LR(\d+)') + ', stand at lines %d to %d of `game-plan/LEAD-RULINGS.md`, each from its writer\'s file, each with four cells, in order, none twice. The longest line of the section is LR%s with %s characters (the limit of P2C-132 is 12,000).') % (
    len(BY['1 rows']), R['first_line'], R['last_line'], max(R['lens'], key=lambda k: R['lens'][k]), '{:,}'.format(max(R['lens'].values()))))
sizes = ', '.join('LR%d %s' % (n, '{:,}'.format(len((ROOT / ('game-plan/rulings/LR%d.md' % n)).read_text(encoding='utf-8')))) for n in R['files'])
w('- The long rows. %d rows stand whole as files in `game-plan/rulings/` (characters: %s). For each the script proved: the file opens with its number and the row\'s Point, the Ruling cell and the Why cell end with the pointer, the Ruling cell is at most 1,500 characters.' % (len(R['files']), sizes))
_both = re.findall(r'   LR(\d+): the layout writer built both forms', log)
if _both:
    w('- The long rows of the layout writers (P2C-132 (a) to (c); your answer of 11:53 AM MT, Dec 2, 2026, point 1): %s. Each writer built both forms in his `close/` folder; the table takes `close/row_summary.md`, the file is `close/rulings/LR<n>.md`, and the script proved the file against `close/row.md` cell by cell, no letter changed (white space apart).' % ', '.join('LR' + n for n in _both))
w('- LR514: %s. The row and the file are made by `%sbuild_lr514.py` from `research/round7/lead/integrate3/rulings_out/P2C-132.md` and `P2C-144.md`.' % (g(r'LR514: ([^\n]+)').replace('3 + 16 points proved letter for letter', 'the 3 points of P2C-132 and the 16 of P2C-144 proved letter for letter against the ruling files'), PM))
w('- `{V0-COMMIT}` stands as it is at line %d of `game-plan/LEAD-RULINGS.md`, the head (yours to fill at the push), and in `game-plan/rulings/LR514.md` point (2)(h), where it is the ruling\'s own word and stays (P2C-174).' % lr_line(r'\{V0-COMMIT\}'))
w('')
w('## 4. Every cure, note and edit, with its fate')
w('')
w('The whole list, one line for each of the %d, is `%srun3/ledger2.json` (step, id, fate, where, why, source). A line number is the line at the moment the thing was laid; a later step can move it.' % (len(LED), PM))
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
    over = {'C19-2': '; then overtaken by the edit LR497-11, laid by hand over it (section 4.6)', 'C86-2': '; then the edit LR506-09 is laid whole over it (section 4.6)'}.get(e['id'], '') if any(x['id'] in ('LR497-11', 'LR506-09') and x['fate'] == 'laid' for x in BY['4 lists']) else ''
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
w('After the run: %s (files: `game-plan/*.md`, `game-plan/boss-cards/*.md`, `game-plan/rulings/*.md`, `PLAN.md`, `README.md`). The 8 inside code marks are names of sound files; they stay (P2C-174).' % c89[-1])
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
_chk = (RUN / 'edits_all.check.txt').read_text(encoding='utf-8')
_ov = re.findall(r'MISS overlap in (\S+): (\S+) and (\S+)', _chk)
OVL = (', among them ' + '; '.join('the overlap of %s and %s in `%s`' % (b, c, a) for a, b, c in _ov) + ' (both laid, by your answer of 11:53 AM MT, Dec 2, 2026, point 2)') if _ov else ' and no overlap between two lists'
w('')
w('The shared check (`research/round7/lead/integrate3/check_edits.py`) ran over all %s edits of the %s lists at once, on the worktree as steps 1 to 3 left it. It named %s%s. The edits that passed were laid by the check itself.' % (edits_n, lists_n, g(r'exit \d+, (\d+ lines? of misses)') if 'lines of misses' in log or 'line of misses' in log else 'no miss', OVL))
w('')
w('| List | Edits | Fates | Ids |')
w('|---|---|---|---|')
bl = collections.OrderedDict()
for e in BY['4 lists']: bl.setdefault(e['src'], []).append(e)
for src, es in bl.items():
    w('| `%s%s` | %d | %s | %s |' % (P, src, len(es), ', '.join('%s %d' % (f, n) for f, n in sorted(collections.Counter(e['fate'] for e in es).items())), squeeze([e['id'] for e in es])))
es = BY['5 stores']
w('| `%sstore_plan_writer/edits.json`, `STORES.md` and `PACKS.md` | %d | %s | %s |' % (P, len(es), fates('5 stores'), squeeze([e['id'] for e in es])))
es = BY['4 record']
w('| `%splan_record_integrator/edits.json` | %d | %s | %s |' % (P, len(es), fates('4 record'), squeeze([e['id'] for e in es])))
es = BY['7 record 2']
w('| `%splan_record_integrator/close/edits.json` (step 7) | %d | %s | %s |' % (P, len(es), fates('7 record 2'), squeeze([e['id'] for e in es])))
w('')
w('The clashes and what was not plainly laid:')
w('')
odd = [e for e in BY['4 lists'] + BY['5 stores'] + BY['4 record'] + BY['7 record 2'] if e['why'] and not (e['fate'] == 'already true' and e['why'].startswith('it is one of the 614 edits of stage 1') and 'marker' not in e['why']) and e['id'] != 'STORES.md']
for e in odd:
    w('- %s (`%s%s`): %s, `%s`. %s.' % (e['id'], P, e['src'], e['fate'], e['where'], cap(e['why'])))
w('- `game-plan/STORES.md`: laid, %s, a copy of `%sstore_plan_writer/STORES.md`.' % (BY['5 stores'][0]['why'], P))
w('- The plan record\'s 39 edits are part of stage 1; step 0 of the script proves that the new words of each stand in the stage 1 state.')
w('')
w('- The plan record\'s second list is built on the assembled copy; it is checked and laid by the same shared check on the worktree as steps 1 to 6 left it, before the quote pass reads `PLAN.md`.')
w('')
w('### 4.7 The pointers of P2C-144 (o), and item 71')
w('')
for e in BY['6 pointers']:
    w('- %s: %s, `%s`. %s (%s).' % (e['id'], e['fate'], e['where'], cap(e['why']), e['src']))
w('')
w('### 4.8 The cures of P2C-174')
w('')
for e in BY['2 P2C-174']:
    w('- %s: %s, `%s`%s (%s).' % (e['id'], e['fate'], e['where'], ('. ' + cap(e['why'])) if e['why'] else '', e['src']))
w('- The first head is laid from `research/round7/lead/integrate2/assemble/head.md` as you laid it again with the two passages (HEAD-1, section 3).')
w('')
w('## 5. The quote pass')
w('')
w(fill((ME / 'report3_quote.md').read_text(encoding='utf-8')).strip())
w('')
qc = (RUN / 'quote_counts.md').read_text(encoding='utf-8').split('\n')
for l in qc[1:]:
    w(('#' + l) if l.startswith('## ') else l)
w('')
w('### The cure of the quote check, whole')
w('')
w('`research/round5/audit-scripts/verify_quotes.py`, as `%sverify_quotes.diff` (the two sentences of the head are yours, the code is mine):' % PM)
w('')
w('```diff')
w((ME / 'verify_quotes.diff').read_text(encoding='utf-8').rstrip('\n'))
w('```')
w('')
for nm in ('report3_worded.md', 'report3_forlead.md', 'report3_checks.md', 'report3_files.md'):
    w(fill((ME / nm).read_text(encoding='utf-8')).strip())
    w('')
out = '\n'.join(o)
bad = re.findall(r'\u2014|\u2013|scrap(?:e|es|ed|ing)\b|crawl|/tmp/|/home/', out, re.I)
if bad: raise SystemExit('the report holds barred words or machine paths: %s' % sorted(set(bad)))
pathlib.Path(a.out or ME / 'REPORT-3.md').write_text(out, encoding='utf-8')
print('REPORT-3.md: %d lines, %d words' % (out.count('\n') + 1, len(out.split())))
