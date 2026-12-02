"""Writes READING.md beside edits.json. Run after make_edits.py and prove_close.sh:
  python3 make_reading.py <made.json> <stale.md of find_stale.py> <clock line>
The hand-written parts are in this file; the lists are read from edits.json and made.json."""
import json, os, re, sys, collections
HERE = os.path.dirname(os.path.abspath(__file__))
made = json.load(open(sys.argv[1], encoding='utf-8')); stale = open(sys.argv[2], encoding='utf-8').read().rstrip('\n'); NOW = sys.argv[3]
ed = json.load(open(os.path.join(HERE, 'edits.json'), encoding='utf-8'))
ops, hk = made['ops'], made['hunks']
n_text = sum(1 for e in ed if e['file'] == 'game-plan/GAME-PLAN-text.md')
files = collections.Counter(e['file'] for e in ed)
def ids(xs):
    ns = sorted(int(x.split('-')[1]) for x in xs); out = []; i = 0
    while i < len(ns):
        j = i
        while j + 1 < len(ns) and ns[j + 1] == ns[j] + 1: j += 1
        out.append('TX-%03d' % ns[i] if i == j else 'TX-%03d to TX-%03d' % (ns[i], ns[j])); i = j + 1
    return ', '.join(out)
by = collections.OrderedDict()
for e in ed:
    for r in e['ruling'].split('; '): by.setdefault(r, []).append(e['id'])
def keyf(r):
    m = re.search(r'P2C-(\d+)', r)
    return (0, int(m.group(1)), r) if m else (1, 0, r)
def cells(row): return [c.strip(' ') for c in row.strip().strip('|').split(' | ')]
id_of = {}
for h in hk:
    for nm in h['names']: id_of.setdefault(nm, h['id'])
o = []
o += ['# READING: the text file\'s last edits (text tools builder)', '',
      'Written %s (clock read). The list is `research/round7/reports/text_tools_builder/close/edits.json`: %d edits over %d files, ids TX-001 to TX-%03d, against v0.' % (NOW, len(ed), len(files), len(ed)), '',
      '| File | Edits |', '| --- | --- |'] + ['| `%s` | %d |' % (f, n) for f, n in files.items()] + ['',
      'The %d edits of the text file hold %d line edits (%d change, %d add, %d delete): the %d of my list as it stood after P2C-117 and %d closing ones. Lines next to each other are one edit, so that no two edits overlap.'
      % (n_text, len(ops), sum(1 for e in ops if e['old'] and e['new']), sum(1 for e in ops if not e['old']), sum(1 for e in ops if not e['new']), sum(1 for e in ops if e['kind'] != 'close'), sum(1 for e in ops if e['kind'] == 'close')), '',
      'The proof is `PROOF.txt` beside this file (the output of `prove_close.sh`, whole). The files `make_edits.py`, `prove_close.sh`, `find_stale.py` and `make_reading.py` made the list, the proof, part (c) and this file.', '']
o += ['## (a) Every ruling on words, and what became of it', '', '### In the list', '', '| Row and ruling | Edits |', '| --- | --- |']
for r in sorted(by, key=keyf): o.append('| %s | %s |' % (r, ids(by[r])))
o += ['', open(os.path.join(HERE, 'reading_a.md'), encoding='utf-8').read().rstrip('\n'), '']
o += ['## (b) Every sentence I worded myself, whole', '', open(os.path.join(HERE, 'reading_b.md'), encoding='utf-8').read().rstrip('\n'), '',
      '### B4. The cells of the rows, whole', '',
      'Every row of the text file that the list adds or changes, with the cells whose words are mine: the status cell and the last cell (a placeholder row: its meaning). The shown words of a row (its second cell) are a ruling\'s, by the citation in the row; I did not mark which phrases inside a last cell are a ruling\'s own words. A row whose status and last cell stand as in v0 is not listed (its shown words or its room changed, by the ruling named in (a)).', '']
for e in ops:
    if not e['new']: continue
    i = id_of.get(e['name'], '?')
    if not e['new'].startswith('| `'):
        o.append('- %s, a line of the rules: %s' % (i, e['new'].lstrip('- '))); continue
    cn = cells(e['new']); co = cells(e['old']) if e['old'] else None
    if len(cn) == 3:
        if co and co[2] == cn[2]: continue
        o.append('- %s, %s, meaning: %s' % (i, cn[0], cn[2] or '(empty)')); continue
    parts = []
    if not co or co[2] != cn[2]: parts.append('status: %s' % cn[2])
    if not co or co[-1] != cn[-1]: parts.append('last cell: %s' % (cn[-1] or '(empty)'))
    if parts: o.append('- %s, %s%s. %s' % (i, cn[0], '' if co else ' (new row; room %s)' % cn[3], ' // '.join(parts)))
o += ['', '## (c) Stale words inside the two screens files', '', open(os.path.join(HERE, 'reading_c.md'), encoding='utf-8').read().rstrip('\n'), '', stale, '',
      '## (d) Every UNKNOWN an edit leans on', '', open(os.path.join(HERE, 'reading_d.md'), encoding='utf-8').read().rstrip('\n'), '']
o += ['## (e) The edits from TX-111 on', '', open(os.path.join(HERE, 'reading_e.md'), encoding='utf-8').read().rstrip('\n'), '']
t = '\n'.join(o)
oth = [e for e in ed if e['file'] != 'game-plan/GAME-PLAN-text.md']
J = [e['id'] for e in oth if 'Judgement' in e['new'] and e['file'].startswith('game-plan/ENEMIES')]
H10 = [e for e in oth if '\nH10. ' in e['new']]; assert len(H10) == 1
CT = [e for e in oth if e['file'].endswith('check_text.py')]
CASE = [e['id'] for e in oth if e not in CT and e not in H10 and e['id'] not in J]
other = ['- %s, `%s`, a new line, whole: %s The two sentences are the ruling\'s (P2C-106 (d)), with "the text file\'s longest `{gold}`" turned to name the file; the label "PROPOSAL of Project Planner" is mine to say whose decision it is.'
         % (H10[0]['id'], H10[0]['file'], [l for l in H10[0]['new'].split('\n') if l.startswith('H10. ')][0])]
other.append('- %s, `game-plan/model/check_text.py`. The lines that are new (code and words), whole:' % ids([e['id'] for e in CT]))
for e in CT:
    old = set(e['old'].split('\n'))
    for l in e['new'].split('\n'):
        if l not in old and l.strip(): other.append('- %s: `%s`' % (e['id'], l.strip().replace('`', "'")))
t = t.replace('@@OTHER@@', '\n'.join(other)).replace('%OTHERCASE%', str(len(J) + len(CASE)))
t = t.replace('@@NOTED@@', ', '.join('`%s`' % k for k in made['noted']))
t = t.replace('[[@J]]', ids(J)).replace('[[@case]]', ids(CASE))
def res(m):
    n = m.group(1)
    for k in (n, n.strip('{}'), '`%s`' % n):
        if k in id_of: return id_of[k]
    raise KeyError(n)
t = re.sub(r'\[\[([^\]@]+)\]\]', res, t)
assert '[[' not in t and '@@' not in t
for bad in ('\u2014', 'scrape', 'crawl', '/home/', 'dk_compose', '!'):
    assert bad not in t, (bad, t[max(0, t.find(bad) - 80):t.find(bad) + 40])
open(os.path.join(HERE, 'READING.md'), 'w', encoding='utf-8').write(t)
print('READING.md: %d lines, %d words' % (t.count('\n') + 1, len(t.split())))
