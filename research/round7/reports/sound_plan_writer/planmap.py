#!/usr/bin/env python3
"""planmap.py OLD NEW: which lines of the plan moved between two copies of it. Kept for the record.
The readers and the writer read the plan in a trial copy (OLD); the plan as pushed is commit 5cf695e2 (NEW)
(Project Planner, ruling SND-17, Dec 2, 2026). Writes src/plan_lines.tsv: one row for every line of a file
that differs which is not at the same place with the same words. build.py uses it to mend the line numbers
that the map (coverage.tsv, column plan_ref) carries from the readers' sheets. Reads only; makes no call."""
import difflib, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
OLD = sys.argv[1] if len(sys.argv) > 1 else '/tmp/lead_cite/tree'
NEW = sys.argv[2] if len(sys.argv) > 2 else '/tmp/plan_5cf695e2'
def files(root):
    out = {}
    for d, _, fs in os.walk(root):
        for f in fs:
            out[os.path.relpath(os.path.join(d, f), root)] = os.path.join(d, f)
    return out
fo, fn = files(OLD), files(NEW)
rows, summ = [], []
for rel in sorted(fn):
    if rel not in fo:
        summ.append((rel, 'not in the old copy', 0, 0, 0))
        continue
    a = open(fo[rel], encoding='utf-8', errors='replace').read().split('\n')
    b = open(fn[rel], encoding='utf-8', errors='replace').read().split('\n')
    if a == b:
        continue
    moved = changed = gone = 0
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == 'equal':
            if i1 != j1:
                for k in range(i2 - i1):
                    rows.append({'file': rel, 'old_line': i1 + k + 1, 'new_line': j1 + k + 1, 'what': 'moved'})
                    moved += 1
        elif tag == 'replace' and i2 - i1 == j2 - j1:
            for k in range(i2 - i1):
                rows.append({'file': rel, 'old_line': i1 + k + 1, 'new_line': j1 + k + 1, 'what': 'words changed'})
                changed += 1
        elif tag in ('replace', 'delete'):
            for k in range(i2 - i1):
                rows.append({'file': rel, 'old_line': i1 + k + 1, 'new_line': j1 + 1, 'what': 'gone or rewritten'})
                gone += 1
    summ.append((rel, 'differs', moved, changed, gone))
with open(os.path.join(HERE, 'src', 'plan_lines.tsv'), 'w', encoding='utf-8') as f:
    f.write('file\told_line\tnew_line\twhat\n')
    for r in rows:
        f.write('%s\t%d\t%d\t%s\n' % (r['file'], r['old_line'], r['new_line'], r['what']))
print('src/plan_lines.tsv: %d rows; files of the new copy that differ from the old: %d; not in the old copy: %d' % (
    len(rows), len([s for s in summ if s[1] == 'differs']), len([s for s in summ if s[1] != 'differs'])))
for s in summ:
    if s[1] == 'differs':
        print('  %-45s moved %4d, words changed %3d, gone or rewritten %3d' % (s[0], s[2], s[3], s[4]))
