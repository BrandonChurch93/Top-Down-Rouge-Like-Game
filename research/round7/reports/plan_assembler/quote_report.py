#!/usr/bin/env python3
"""The counts of the quote pass and the lists the lead asked for, as Markdown on standard output.
Reads <run>/quote_pass.json; names a row's writer from the copy of the inputs (which helper's close/ folder
holds the row)."""
import argparse, json, pathlib, re, subprocess

ap = argparse.ArgumentParser()
ap.add_argument('--run', required=True); ap.add_argument('--inputs', required=True); ap.add_argument('--root', required=True)
A = ap.parse_args()
d = json.load(open(pathlib.Path(A.run) / 'quote_pass.json', encoding='utf-8'))
inp = pathlib.Path(A.inputs)
writer = {}
for f in sorted(inp.glob('*/close/row.md')) + sorted(inp.glob('*/close/rows.md')):
    for m in re.finditer(r'^\| (LR\d+) \|', f.read_text(encoding='utf-8'), re.M):
        writer[m.group(1)] = f.parts[-3]
for f in sorted(inp.glob('*/close/rulings/LR*.md')):
    writer.setdefault(f.stem, f.parts[-4])
writer['LR514'] = 'plan_assembler'

def who(r):
    if r['row'] in writer:
        return writer[r['row']]
    if r['file'] in ('game-plan/STORES.md', 'game-plan/PACKS.md'):
        return 'store_plan_writer'
    head = subprocess.run(['git', '-C', A.root, 'show', 'HEAD:' + r['file']], capture_output=True, text=True).stdout
    now = (pathlib.Path(A.root) / r['file']).read_text(encoding='utf-8').split('\n')
    line = now[r['line'] - 1] if 0 < r['line'] <= len(now) else ''
    if line[:60] and line[:60] in head:
        return 'as on main (502a30bf)'
    if r['file'] == 'game-plan/LEAD-RULINGS.md' and not r['row']:
        return 'the lead (a head of a section)'
    return 'not known from the inputs'

kinds = sorted(d['counts'])
print('# The quote pass: counts and lists\n')
print('%d files read (every file the quote check reads but `PLAN.md`), %d changed. %d quoted passages of his were read.\n' % (d['files'], d['changed_files'], d['his_passages']))
print('## By kind\n')
print('| What was done | Strings |\n|---|---|')
for k in kinds:
    print('| %s | %d |' % (k, d['counts'][k]))
print('| all | %d |' % sum(d['counts'].values()))
print('\n## By file\n')
print('| File | ' + ' | '.join(kinds) + ' |\n|---|' + '---|' * len(kinds))
for f, c in d['byfile'].items():
    if c:
        print('| `%s` | ' % f + ' | '.join(str(c.get(k, 0)) for k in kinds) + ' |')
for title, test in (('Named his, not found', lambda r: r['done'].startswith('named his')), ('Odd', lambda r: r['done'].startswith('odd')),
                    ('Not his (read by the assembler)', lambda r: r['done'].startswith('not his (read by the assembler)')),
                    ("Not his (the lead's list)", lambda r: r['done'].startswith("not his (the lead's list)"))):
    rs = [r for r in d['rows'] if test(r)]
    print('\n## %s: %d\n' % (title, len(rs)))
    if rs:
        print('| File | Line | Row | Writer | What was done | The string |\n|---|---|---|---|---|---|')
        for r in rs:
            print('| `%s` | %s | %s | %s | %s | %s |' % (r['file'], r['line'], r['row'] or '', who(r), r['done'].replace('|', '\\|'), r['string'][:300].replace('|', '\\|').replace('`', "'") + (' (and on)' if len(r['string']) > 300 else '')))
sf = [l.split('\t') for l in (pathlib.Path(A.run) / 'quote_short_found.tsv').read_text(encoding='utf-8').split('\n')[1:] if l]
print('\n## Short, found, left as his: %d\n' % len(sf))
if sf:
    print('| File | Line | The string | The sentence it stands in |\n|---|---|---|---|')
    for f, no, s, sen in sf:
        print('| `%s` | %s | %s | %s |' % (f, no, s.replace('|', '\\|'), sen[:260].replace('|', '\\|').replace('"', "'") + (' (and on)' if len(sen) > 260 else '')))
if d.get('not_his_unused'):
    print("\n## Rows of the lead's list that met no short found string: %d\n" % len(d['not_his_unused']))
    for u in d['not_his_unused']:
        print('- `%s` line %s: %s' % tuple(u))
if d.get('not_his_by_string'):
    print("\n## Rows of the lead's list taken by file and string, the line having moved: %d\n" % len(d['not_his_by_string']))
    for u in d['not_his_by_string']:
        print('- `%s`: the list says line %s, the string stands at line %s: %s' % tuple(u))
