# Proves: every cure's `old` stands exactly once inside its row's line, and the cured line keeps the row's form.
import json, re, sys
ROWS = '/home/user/workspace/dk_decisions/round7/menu_rows_writer/rows.md'
lines = {}
for l in open(ROWS, encoding='utf-8'):
    m = re.match(r'\| (LR\d+) \|', l)
    if m:
        lines[m.group(1)] = l.rstrip('\n')
bad = 0
for c in json.load(open('row_cures.json', encoding='utf-8')):
    line = lines[c['row']]
    n = line.count(c['old'])
    new_line = line.replace(c['old'], c['new'], 1)
    cells = new_line.split('|')
    ok = (n == 1 and len(cells) == 6 and '\u2014' not in c['new'] and '|' not in c['new']
          and new_line.rstrip().endswith('PROPOSAL of Project Planner. |') and c['old'] != c['new'])
    print(c['id'], c['row'], 'old found', n, 'time(s); cells', len(cells) - 2, '; ', 'PASS' if ok else 'FAIL')
    bad += 0 if ok else 1
# two cures on one row must not overlap
by = {}
for c in json.load(open('row_cures.json', encoding='utf-8')):
    by.setdefault(c['row'], []).append(c)
for row, cs in by.items():
    spans = sorted((lines[row].find(c['old']), lines[row].find(c['old']) + len(c['old'])) for c in cs)
    for a, b in zip(spans, spans[1:]):
        if a[1] > b[0]:
            print(row, 'OVERLAP'); bad += 1
print('ALL PASS' if bad == 0 else 'FAILS: %d' % bad)
sys.exit(1 if bad else 0)
