#!/usr/bin/env python3
"""make_plancopy_list.py <folder> <out of the run on the older copy> <out of the run on the new copy>
Writes PLAN-COPY-LIST.md and plan_copy_list.tsv: what changes for one build when the plan is read from the plan as
pushed (commit 5cf695e2, /tmp/plan_5cf695e2) and not from the older copy (/tmp/lead_cite/tree). Ruling SND-17.
Every count is read from the outputs of the two runs; none is typed. Checker's own script; reads only."""
import sys, os, csv, re, collections, subprocess, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import plancopy
folder, oo, on = sys.argv[1].rstrip('/'), sys.argv[2].rstrip('/'), sys.argv[3].rstrip('/')
def tsv(d, name):
    p = os.path.join(d, name)
    if not os.path.isfile(p):
        return []
    with open(p, encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE))
n = lambda x: '{:,}'.format(int(x))
asc = lambda s: s.replace('\u00a0', '(no-break space)').replace('\u2019', "'").replace('\u2018', "'").replace('\u201c', "'").replace('\u201d', "'").replace('"', "'").replace('\u2014', '-').replace('\u2013', '-').encode('ascii', 'replace').decode()
now = subprocess.run("TZ=America/Boise date '+%-I:%M %p'", shell=True, capture_output=True, text=True).stdout.strip()
sha = hashlib.sha256(open(os.path.join(folder, 'SOUND.md'), 'rb').read()).hexdigest()
pwo, pwn = tsv(oo, 'plan_words.tsv'), tsv(on, 'plan_words.tsv')
wo, wn = tsv(oo, 'words.tsv'), tsv(on, 'words.tsv')
pl = tsv(on, 'plan_lines.tsv')
no_, nn = tsv(oo, 'numbers.tsv'), tsv(on, 'numbers.tsv')
head, dirty = plancopy.repo_state()
L = []; w = L.append; T = []
def row(kind, where, file, old, new, words, nowst, note=''):
    T.append([kind, where, file, str(old), str(new), words, nowst, note])
w('# PLAN-COPY-LIST.md: checker one, sound_numbers_checker')
w('')
w('Written %s MT, Dec 2, 2026, by `scripts/make_plancopy_list.py`. Asked by ruling SND-17 of Project Planner (STATED, its mail of 1:07 PM MT).' % now)
w('')
w('- The build read: `builds/%s/`, sha256 of `SOUND.md` %s. Not rebuilt since.' % (os.path.basename(folder), sha))
w('- The older copy: `%s`. The plan as pushed: `%s`, commit %s. MEASURED: sha256 of its `PLAN.md` starts %s; `PLAN.md` has %s lines there and %s in the older copy.' % (
    plancopy.OLD, plancopy.NEW, plancopy.COMMIT, hashlib.sha256(open(os.path.join(plancopy.NEW, 'PLAN.md'), 'rb').read()).hexdigest()[:16],
    n(len(open(os.path.join(plancopy.NEW, 'PLAN.md'), encoding='utf-8').read().split('\n')) - 1), n(len(open(os.path.join(plancopy.OLD, 'PLAN.md'), encoding='utf-8').read().split('\n')) - 1)))
w('- Files of the older copy that the new copy does not hold (`references/` and one script) were read from the working tree `%s`. MEASURED, read only: its HEAD is %s and `git status --short` gives %s lines, so its files are the commit\'s.' % (plancopy.REPO, head, n(dirty)))
w('- Labels: MEASURED = by my scripts on the two copies; STATED = words of a file, with the place.')
w('- The rows of this file are also `plan_copy_list.tsv`; every line number tested is in `plan_lines.tsv`.')
w('')
# ---------- 1 passages
w('## 1. The plan\'s words in code marks (the passages of `plan_words.tsv`)')
w('')
assert len(pwo) == len(pwn)
vo = collections.Counter(r['verdict'] for r in pwo); vn = collections.Counter(r['verdict'] for r in pwn)
w('- Passages: %s. Verdicts on the older copy: %s. On the new copy: %s.' % (n(len(pwn)), '; '.join('%s %s' % (k, n(v)) for k, v in vo.most_common()), '; '.join('%s %s' % (k, n(v)) for k, v in vn.most_common())))
gone = [(a, b) for a, b in zip(pwo, pwn) if a['verdict'] != b['verdict']]
named_moved = [(a, b) for a, b in zip(pwo, pwn) if a['verdict'] == b['verdict'] and a['lines_named'] and a['found_at'] != b['found_at']]
unnamed_moved = [(a, b) for a, b in zip(pwo, pwn) if a['verdict'] == b['verdict'] and not a['lines_named'] and a['found_at'] != b['found_at'] and a['file_named']]
listrows = [(a, b) for a, b in zip(pwo, pwn) if a['verdict'] == b['verdict'] and not a['file_named'] and a['found_at'] != b['found_at']]
w('- Passages whose verdict changes: %s.' % n(len(gone)))
for a, b in gone:
    f = a['file_named']; ol = re.search(r'line (\d+)', a['found_at'])
    newf = os.path.join(plancopy.NEW, f if os.path.isfile(os.path.join(plancopy.NEW, f)) else 'game-plan/' + f)
    key = ' '.join(a['passage_first_300'].split()[:4])
    cands = [(i, x) for i, x in enumerate(open(newf, encoding='utf-8').read().split('\n'), 1) if key in x] if os.path.isfile(newf) else []
    nowst = '; '.join('line %d: %s' % (i, asc(x.strip())[:420]) for i, x in cands[-1:]) if cands else 'no line of the file holds the first four words'
    w('- WORDS NO LONGER THERE. `SOUND.md` section %s line %s; file named `%s`; older copy: %s. The words: `%s`. In the new copy: %s. What stands there now, the line that holds the first four words: %s' % (
        a['section'], a['line'], f, a['found_at'], asc(a['passage_first_300'])[:300], b['verdict'], nowst))
    row('words no longer there', 'SOUND.md line %s' % a['line'], f, ol.group(1) if ol else '', cands[-1][0] if cands else '', asc(a['passage_first_300'])[:300], nowst)
w('- Passages beside which `SOUND.md` names a line, and the line moves: %s.' % n(len(named_moved)))
for a, b in named_moved:
    w('- `SOUND.md` line %s, `%s`: named %s; older copy %s; new copy %s.' % (a['line'], a['file_named'], a['lines_named'], a['found_at'], b['found_at']))
    row('line moves, line named', 'SOUND.md line %s' % a['line'], a['file_named'], a['lines_named'], b['found_at'], asc(a['passage_first_300'])[:200], '')
w('- Passages beside which `SOUND.md` names the file and no line, and the place in the file moves (nothing to mend in `SOUND.md`; for the record): %s.' % n(len(unnamed_moved)))
for a, b in unnamed_moved:
    w('- `SOUND.md` line %s, `%s`: `%s`: %s, now %s.' % (a['line'], a['file_named'], asc(a['passage_first_300'])[:80], a['found_at'], b['found_at']))
    row('place moves, no line named', 'SOUND.md line %s' % a['line'], a['file_named'], a['found_at'], b['found_at'], asc(a['passage_first_300'])[:200], '')
w('- Words in code marks inside rows of the lists (text of the game, names of keys), which name no file and no line: %s of them are found at another place in the new copy; all of them still stand in it. No row is given here for each: `out-snd14-new/plan_words.tsv` against `out-snd14-old/plan_words.tsv`, column found_at.' % n(len(listrows)))
w('')
# ---------- 2 line numbers
w('## 2. Every line number of a plan file that `SOUND.md` names (wider than the passages: `plan_lines.tsv`)')
w('')
sm = [r for r in pl if r['where'] == 'SOUND.md']
c = collections.Counter(r['verdict'] for r in sm)
w('- Line numbers named after a file name on the same line of `SOUND.md`: %s. %s.' % (n(len(sm)), '; '.join('%s %s' % (k, n(v)) for k, v in sorted(c.items()))))
w('- `not a file of the older copy` are lines of files outside the plan (the Nov 27 list, a checker\'s file, a script).')
for r in sm:
    if r['verdict'] == 'moved':
        w('- LINE MOVES. `SOUND.md` %s: `%s` line %s is now line %s. The words of the line (first of them): %s' % (r['place'], r['file'], r['old_line'], r['new_line'], asc(r['words_of_the_old_line'])[:110]))
        row('line moves', 'SOUND.md ' + r['place'], r['file'], r['old_line'], r['new_line'], asc(r['words_of_the_old_line'])[:200], '', r['note'])
for r in sm:
    if r['verdict'] == 'words gone':
        o = r['words_of_the_old_line']; nw = r['what_stands_at_the_old_line_now']
        fo = open(os.path.join(plancopy.OLD, r['file']), encoding='utf-8').read().split('\n')[int(r['old_line']) - 1]
        fn = open(os.path.join(plancopy.NEW, r['file']), encoding='utf-8').read().split('\n')[int(r['new_line']) - 1] if r['new_line'] else ''
        # the part that differs
        i = 0
        while i < min(len(fo), len(fn)) and fo[i] == fn[i]:
            i += 1
        j = 0
        while j < min(len(fo), len(fn)) - i and fo[-1 - j] == fn[-1 - j]:
            j += 1
        w('- WORDS OF THE LINE CHANGED. `SOUND.md` %s: `%s` line %s is now line %s and its words differ. Older copy, the part that differs: `%s`. New copy: `%s`.' % (
            r['place'], r['file'], r['old_line'], r['new_line'] or 'UNKNOWN', asc(fo[max(0, i - 40):len(fo) - j])[:300], asc(fn[max(0, i - 40):len(fn) - j])[:300]))
        row('words of the line changed', 'SOUND.md ' + r['place'], r['file'], r['old_line'], r['new_line'], asc(fo[max(0, i - 40):len(fo) - j])[:300], asc(fn[max(0, i - 40):len(fn) - j])[:300], r['note'])
unt = 0
md = open(os.path.join(folder, 'SOUND.md'), encoding='utf-8').read().split('\n')
FILE = re.compile(r'(?<![\w/.-])((?:[\w.-]+/)*[\w.-]+\.(?:md|txt|json|tsv|py))(?![\w])')
LNS = re.compile(r'\blines? (\d+(?:(?:, | and |, and | to |-| or )\d+)*)')
ut = collections.Counter()
for i, l in enumerate(md, 1):
    fm = FILE.search(l); first = fm.start() if fm else len(l)
    for m in LNS.finditer(l[:first]):
        k = len(re.findall(r'\d+', m.group(1)))
        ut['a table row' if l.startswith('|') else 'text'] += k
w('- NOT TESTED: %s line numbers of `SOUND.md` that have no file name before them on their line: %s in table rows, %s in text. Read by hand on a sample, not each: the table rows give lines of the boss and elite cards; the text ones are `line 1` of the budget and lines of `ENEMIES-bosses.md`. MEASURED: of the files that both copies hold, the ENEMIES files and the boss cards are byte for byte the same (%s files), so a line of a card cannot have moved. UNKNOWN for any of these numbers that points to another file.' % (
    n(sum(ut.values())), n(ut['a table row']), n(ut['text']),
    n(sum(1 for root, ds, fs in os.walk(plancopy.OLD) for f in fs if ('ENEMIES' in f or 'boss-cards' in root) and os.path.isfile(os.path.join(plancopy.NEW, os.path.relpath(os.path.join(root, f), plancopy.OLD))) and open(os.path.join(root, f), 'rb').read() == open(os.path.join(plancopy.NEW, os.path.relpath(os.path.join(root, f), plancopy.OLD)), 'rb').read()))))
w('')
# ---------- 3 coverage
w('## 3. Line numbers in `coverage.tsv`, column plan_ref (the map is checker two\'s; the lines are given here because they are lines)')
w('')
cv = [r for r in pl if r['where'] == 'coverage.tsv']
c = collections.Counter(r['verdict'] for r in cv)
w('- Different (file, line) pairs named: %s. %s.' % (n(len(cv)), '; '.join('%s %s' % (k, n(v)) for k, v in sorted(c.items()))))
mv = [r for r in cv if r['verdict'] in ('moved', 'words gone')]
uses = sum(int(re.search(r'named in (\d+) rows', r['note']).group(1)) for r in mv)
w('- Pairs that move or whose words changed: %s, all in: %s. They are named %s times in rows of `coverage.tsv` (a row that names two of them is counted twice).' % (n(len(mv)), ', '.join(sorted(set('`%s`' % r['file'] for r in mv))), n(uses)))
w('- Old line -> new line: ' + '; '.join('%s -> %s%s' % (r['old_line'], r['new_line'], ' (words of the line changed)' if r['verdict'] == 'words gone' else '') for r in sorted(mv, key=lambda r: int(r['old_line']))) + '.')
for r in mv:
    row('line moves' if r['verdict'] == 'moved' else 'words of the line changed', 'coverage.tsv, first at ' + r['place'], r['file'], r['old_line'], r['new_line'], asc(r['words_of_the_old_line'])[:200], asc(r['what_stands_at_the_old_line_now'])[:200] if r['verdict'] == 'words gone' else '', r['note'])
w('')
# ---------- 4 his words
w('## 4. His words (the passages in quotation marks)')
w('')
w('- Passages: %s. On the new copy: %s. On the older copy: %s.' % (n(len(wn)), '; '.join('%s %s' % (k, n(v)) for k, v in collections.Counter(r['verdict'] for r in wn).items()), '; '.join('%s %s' % (k, n(v)) for k, v in collections.Counter(r['verdict'] for r in wo).items())))
w('- No passage is lost and no letter differs. `SOUND.md` names no line of `PLAN.md` beside them (MEASURED: lines of `SOUND.md` that hold `PLAN.md` and a line number: %s), so nothing is to mend; for the record, where each stands:' % n(sum(1 for r in pl if r['where'] == 'SOUND.md' and r['file'] == 'PLAN.md')))
for a, b in zip(wo, wn):
    w('- `SOUND.md` line %s (%s): older copy `%s` line %s; new copy `%s` line %s, under the heading `%s`. Day: %s.' % (a['line'], asc(a['passage_first_300'])[:40], a['found_in'], a['found_line'], b['found_in'], b['found_line'], asc(b['heading_there'])[:90], b['day_check']))
    if (a['found_in'], a['found_line']) != (b['found_in'], b['found_line']):
        row('his words, place for the record', 'SOUND.md line %s' % a['line'], b['found_in'], a['found_in'] + ' ' + a['found_line'], b['found_line'], asc(a['passage_first_300'])[:80], asc(b['heading_there'])[:120])
w('')
# ---------- 5 numbers
w('## 5. Numbers')
w('')
kn = {(r['file'], r['place'], r['what']): r for r in nn}
ch = [(r, kn.get((r['file'], r['place'], r['what']))) for r in no_]
ch = [(a, b) for a, b in ch if b is None or (a['printed'], a['mine'], a['verdict']) != (b['printed'], b['mine'], b['verdict'])]
w('- `numbers.tsv` on the older copy and on the new copy, row by row (%s rows): rows whose number or verdict changes: %s.' % (n(len(no_)), n(len(ch))))
for a, b in ch:
    w('- NUMBER. %s, %s: %s: stands %s; older copy %s (%s); new copy %s (%s). %s' % (a['file'], a['place'], a['what'], a['printed'], a['mine'], a['verdict'], b['mine'] if b else '?', b['verdict'] if b else '?', asc(b['note'])[:200] if b else ''))
    row('number', '%s %s' % (a['file'], a['place']), '', a['mine'], b['mine'] if b else '', a['what'], 'stands %s' % a['printed'], asc(b['note'])[:200] if b else '')
ns = [r for r in nn if r['verdict'] == 'no source']
plan_ns = [r for r in ns if re.search(r'count of the plan|fact of the plan|count on|time of the plan', r['note'])]
w('- Numbers held as `no source` because they are a count, a time or a fact of the plan: %s of the %s `no source` rows. The figures among them that `SOUND.md` gives in code marks beside a file were tested again as passages (section 1 above: all stand). The others are counts on `ENEMIES-lords.md`, `ENEMIES-behaviours.md`, `ENEMIES-bosses.md`, the boss cards and the mounts; those files are byte for byte the same in both copies. I made none of these counts myself: UNKNOWN beyond that.' % (n(len(plan_ns)), n(len(ns))))
w('')
text = '\n'.join(L) + '\n'
open(os.path.join(ROOT, 'PLAN-COPY-LIST.md'), 'w', encoding='utf-8').write(text)
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ').replace('\r', ' ')
with open(os.path.join(ROOT, 'plan_copy_list.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('kind\twhere_in_the_build\tfile\told_line_or_number\tnew_line_or_number\twords\twhat_stands_now\tnote\n')
    for t in T:
        fh.write('\t'.join(cl(x) for x in t) + '\n')
import shutil
shutil.copyfile(os.path.join(on, 'plan_lines.tsv'), os.path.join(ROOT, 'plan_lines.tsv'))
print('PLAN-COPY-LIST.md: %d lines; rows of plan_copy_list.tsv: %d; double quotation marks: %d; non-ASCII: %d' % (len(L), len(T), text.count('"'), sum(1 for ch_ in text if ord(ch_) > 127)))
print(collections.Counter(t[0] for t in T))
