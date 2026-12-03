#!/usr/bin/env python3 -B
"""Runs the PAB98 to PAB105 controls on fixture/ with outputs under /dev/shm/pab105/.
Prints one line per control: name, exit code, outputs left, first message."""
import copy, hashlib, io, json, os, subprocess, sys, contextlib

HERE = os.path.dirname(os.path.abspath(__file__))
FX = os.path.join(HERE, 'fixture')
TOOL = os.path.join(HERE, 'page_patch6.py')
OLD = os.path.join(HERE, '..', 'pab103', 'page19_patch5.py')  # read only, for (b)
OUT = '/dev/shm/pab105'
GOODRUNS = []
os.makedirs(OUT, exist_ok=True)


def args(table, out, tree='TREE-FX.tsv', rl='ROOT-LINES-FX.tsv', items=None,
         updated='Dec 3, 2026, 1:00 AM MT', data='page', pick='PICK-LINES-FX.tsv',
         rep=None, build='19', pw=None):
    a = (['--build', build] if build is not None else []) + ['--data', os.path.join(FX, data, 'data6.js'),
         '--tree', os.path.join(FX, tree),
         '--table', os.path.join(FX, 'tables', table),
         '--updated', updated, '--base', FX, '--out', os.path.join(OUT, out)]
    if rl:
        a += ['--root-lines', os.path.join(FX, rl)]
    if pick:
        a += ['--pick-lines', os.path.join(FX, pick)]
    if rep:
        a += ['--replace-lines', os.path.join(FX, rep)]
    if items:
        a += ['--items', os.path.join(FX, 'items', items)]
    if pw:
        a += ['--plain-words', os.path.join(FX, pw)]
    return a


def run(name, table, expect, **kw):
    a = args(table, name, **kw)
    p = subprocess.run([sys.executable, '-B', TOOL] + a, capture_output=True, text=True)
    run.last = p
    if expect == 'write' and kw.get('build', '19') == '19' and not kw.get('pw'):
        GOODRUNS.append((name, table, kw))
    left = os.path.exists(os.path.join(OUT, name))
    msg = (p.stdout + p.stderr).strip().splitlines()[0]
    good = (p.returncode == 0) == (expect == 'write') and left == (expect == 'write')
    fk = ''
    if left:
        r = json.load(open(os.path.join(OUT, name, f"CHECK-{kw.get('build', '19')}.json")))
        fk = (f" [files key {r['files_key']['before']} -> {r['files_key']['after']},"
              f" ADD-{kw.get('build', '19')} rows {r['counts']['files_added']}]")
    print(f'{name}\texit {p.returncode}\toutput {"written" if left else "none"}'
          f'\texpected {expect}\t{"AS EXPECTED" if good else "NOT AS EXPECTED"}\t{msg}{fk}')
    return p.returncode, left


run('GOOD', 'GOOD.tsv', 'write')
run('C01-header-alone', 'C01-header-alone.tsv', 'write', rl=None,
    updated='Nov 30, 2026, 7:33 PM MT', pick=None)
a = open(os.path.join(FX, 'page', 'data6.js'), 'rb').read()
b = open(os.path.join(OUT, 'C01-header-alone', 'data6.js'), 'rb').read()
print(f'C01-byte-for-byte\t{"EQUAL" if a == b else "DIFFERENT"}\t'
      f'{hashlib.sha256(a).hexdigest()} {hashlib.sha256(b).hexdigest()}')
run('C01c-header-alone-new-updated', 'C01-header-alone.tsv', 'write', rl=None,
    pick=None)
c = open(os.path.join(OUT, 'C01c-header-alone-new-updated', 'data6.js'), 'rb').read()
print(f'C01c-diff\tonly updated differs: '
      f'{c == a.replace(b"Nov 30, 2026, 7:33 PM MT", b"Dec 3, 2026, 1:00 AM MT")}')
for n in ['C02a-slot-none', 'C02b-slot-two-items', 'C03a-now-image', 'C03b-now-sha',
          'C04a-new-src-missing', 'C04b-new-src-bytes', 'C04c-new-src-sha',
          'C05a-dest-in-tree', 'C05b-dest-two-rows']:
    run(n, n + '.tsv', 'stop')
run('C05c-dest-equal-bytes-OK', 'C05c-dest-equal-bytes-OK.tsv', 'write')
run('C05d-two-rows-equal-bytes-OK', 'C05d-two-rows-equal-bytes-OK.tsv', 'write')
run('C06-file-total', 'C06-file-total.tsv', 'stop', tree='TREE-FX-4999.tsv',
    data='big')
# C09 needs a pick line for its second show row (path_row 5), or it stops on
# the pick check first; the file is made here, under OUT.
with open(os.path.join(OUT, 'PICK-LINES-C09.tsv'), 'x') as f:
    f.write('1\tA made-up pick.\n5\tA made-up pick for the second show row.\n')
run('C09-show-twice', 'C09-show-twice.tsv', 'stop',
    pick=os.path.join(OUT, 'PICK-LINES-C09.tsv'))
for n in ['C07-bin', 'C08-tab-in-cell', 'C10-counts-66',
          'C11-root-line-missing', 'C13-action-word']:
    run(n, n + '.tsv', 'stop')
run('C14-root-line-stray', 'GOOD.tsv', 'stop', rl='ROOT-LINES-FX-STRAY.tsv')
run('C16-items-good', 'GOOD.tsv', 'write', items='ITEMS-GOOD.tsv')
run('C16b-items-bad-sha', 'GOOD.tsv', 'stop', items='ITEMS-BAD-sha.tsv')
run('C16c-items-bad-dest', 'GOOD.tsv', 'stop', items='ITEMS-BAD-dest.tsv')
run('C16d-items-bad-slot', 'GOOD.tsv', 'stop', items='ITEMS-BAD-slot.tsv')
run('C16e-items-file-total', 'GOOD.tsv', 'stop', tree='TREE-FX-4999.tsv',
    items='ITEMS-GOOD.tsv', data='big')
run('C18-files-key-wrong', 'GOOD.tsv', 'stop', data='bad-files')
run('C18b-no-files-key', 'GOOD.tsv', 'stop', data='no-files')
# C17 of CONTROLS-100: its beside row now gains no not judged line (PAB101 point 2)
run('C17-no-lines', 'C17-no-lines.tsv', 'stop', rl=None)
run('C17b-no-bin-lines-OK', 'C17b-no-bin-lines-OK.tsv', 'write', rl=None)
run('C19a-empty-slot-OK', 'C19a-empty-slot-OK.tsv', 'write')
run('C19b-empty-slot-lines', 'C19b-empty-slot-lines.tsv', 'stop')
run('C19c-empty-slot-now-image', 'C19c-empty-slot-now-image.tsv', 'stop')
run('C19d-empty-slot-line', 'C19d-empty-slot-line.tsv', 'stop')
run('C20a-beside-three-bins-OK', 'C20a-beside-three-bins-OK.tsv', 'write')
run('C20b-beside-nj-from-root-OK', 'C20b-beside-nj-from-root-OK.tsv', 'write',
    rl='ROOT-LINES-FX-2.tsv')
run('C20c-beside-all-passed', 'C20c-beside-all-passed.tsv', 'stop')
run('C21a-two-shows-one-tile-OK', 'C21a-two-shows-one-tile-OK.tsv', 'write',
    pick='PICK-LINES-FX-TWO.tsv')
run('C21b-show-without-pick', 'GOOD.tsv', 'stop', pick='PICK-LINES-FX-EMPTY.tsv')
run('C21b2-no-pick-file', 'GOOD.tsv', 'stop', pick=None)
run('C21c-pick-on-lines-row', 'GOOD.tsv', 'stop', pick='PICK-LINES-FX-LINESROW.tsv')
run('C21d-pick-twice', 'GOOD.tsv', 'stop', pick='PICK-LINES-FX-TWICE.tsv')
run('C21e-pick-not-in-table', 'GOOD.tsv', 'stop', pick='PICK-LINES-FX-NOTINTABLE.tsv')
run('C21f-pick-empty-words', 'GOOD.tsv', 'stop', pick='PICK-LINES-FX-EMPTYWORDS.tsv')
run('C21g-pick-on-beside-OK', 'GOOD.tsv', 'write', pick='PICK-LINES-FX-TWO.tsv')
run('C22-show-and-none-one-slot-OK', 'C22-show-and-none-one-slot-OK.tsv', 'write')
# C15: the run names an output folder that already exists (GOOD's):
p = subprocess.run([sys.executable, '-B', TOOL] + args('GOOD.tsv', 'GOOD'),
                   capture_output=True, text=True)
print(f'C15b-out-exists-GOOD\texit {p.returncode}\t{p.stderr.strip().splitlines()[0]}')

# C12: planted change to a tile the table does not name. A table cannot
# reach it; the run patches the tool's copy step so tile FX3 is changed.
sys.path.insert(0, HERE)
import page_patch6 as P
real = copy.deepcopy
calls = {'n': 0}


def planted(x, *r):
    y = real(x, *r)
    calls['n'] += 1
    if calls['n'] == 1 and isinstance(y, dict) and 'tiles' in y:
        y['tiles'][2]['name'] += ' (planted)'
    return y


P.copy.deepcopy = planted
sys.argv = ['page19_patch.py'] + args('GOOD.tsv', 'C12-untouched-tile')
err = io.StringIO()
with contextlib.redirect_stderr(err):
    rc = P.main()
P.copy.deepcopy = real
left = os.path.exists(os.path.join(OUT, 'C12-untouched-tile'))
print(f'C12-untouched-tile\texit {rc}\toutput {"written" if left else "none"}\t'
      f'expected stop\t{"AS EXPECTED" if rc == 1 and not left else "NOT AS EXPECTED"}\t'
      f'{err.getvalue().strip().splitlines()[0]}')

# PAB102 controls: the text of each gained line, read from the written data files.
def face(name, tid):
    raw = open(os.path.join(OUT, name, 'data6.js'), encoding='utf-8').read()
    o = json.loads(raw[len('window.RR6_DATA='):-2])
    t = [t for t in o['tiles'] + o['tellKeys']['tiles'] if t['id'] == tid][0]
    return [(f['kind'], f['text']) for f in t['faceLines']]


D = ' \u00b7 '
want = {
 ('GOOD', 'FX1'): [
  ('entry', 'Made-up entry line.'),
  ('label', 'Moment 1' + D + 'Passed (the made-up body): A made-up sentence.'),
  ('label', 'Moment 1' + D + 'Passed (the made-up check by code): A made-up line of root.'),
  ('pick', 'Rests on a working pick: The made-up first moment is named by a made-up pick.'),
  ('label', 'Moment 2' + D + 'Not judged (the made-up floor): No proved test has judged it.'),
  ('label', 'A No is an observation at one place and clears no still. Only Brandon approves a look.')],
 ('GOOD', 'FX2'): [
  ('fault', 'Shown with fault: made up.'),
  ('fault', 'Fault (the made-up edge): A made-up fault as its record has it.'),
  ('label', 'Not judged (the made-up rest): Nothing judged it.'),
  ('label', 'A No is an observation at one place and clears no still. Only Brandon approves a look.')],
}
for (name, tid), exp in want.items():
    got = face(name, tid)
    tag = 'C23a-two-moments-and-root-line' if tid == 'FX1' else 'C23b-extra-item-as-before'
    print(f'{tag}\t{name}/{tid}\t{"AS EXPECTED" if got == exp else "NOT AS EXPECTED"}\t'
          + ' || '.join(t for _, t in got))
for name in ['C20a-beside-three-bins-OK', 'C20b-beside-nj-from-root-OK',
             'C21a-two-shows-one-tile-OK', 'C17b-no-bin-lines-OK', 'C22-show-and-none-one-slot-OK']:
    print(f'TEXT\t{name}/FX1\t' + ' || '.join(t for _, t in face(name, 'FX1')))

# ---- PAB103 controls
run('C25a-replace-good', 'GOOD.tsv', 'write', rep='REPLACE-GOOD.tsv')
got = face('C25a-replace-good', 'FX1')
exp = [('entry', 'A made-up entry line, made true again.')] + want[('GOOD', 'FX1')][1:]
print(f'C25a-text\tFX1\t{"AS EXPECTED" if got == exp else "NOT AS EXPECTED"}\t'
      + ' || '.join(f'{k}: {t}' for k, t in got))
print('C25a-changes\t' + [l for l in open(os.path.join(OUT, 'C25a-replace-good',
      'CHANGES-19.md'), encoding='utf-8') if l.startswith('- replaced')][0].strip())
r = json.load(open(os.path.join(OUT, 'C25a-replace-good', 'CHECK-19.json')))
print(f"C25a-check\tlines_replaced {r['counts']['lines_replaced']}\treplace_lines input "
      f"{os.path.basename(r['inputs']['replace_lines'])}")
run('C25b-no-show-row', 'GOOD.tsv', 'stop', rep='REPLACE-NO-SHOW-ROW.tsv')
run('C25c-old-missing', 'GOOD.tsv', 'stop', rep='REPLACE-OLD-MISSING.tsv')
run('C25d-old-twice-on-tile', 'C25-fill-show.tsv', 'stop', pick='PICK-LINES-FX-FILL.tsv',
    rep='REPLACE-OLD-TWICE-ON-TILE.tsv')
run('C25d0-fill-show-without-replace-OK', 'C25-fill-show.tsv', 'write',
    pick='PICK-LINES-FX-FILL.tsv')
run('C25e-new-equals-old', 'GOOD.tsv', 'stop', rep='REPLACE-NEW-EQUALS-OLD.tsv')
run('C25e2-new-empty', 'GOOD.tsv', 'stop', rep='REPLACE-NEW-EMPTY.tsv')
run('C25f-same-twice', 'GOOD.tsv', 'stop', rep='REPLACE-SAME-TWICE.tsv')
run('C25g-two-cells', 'GOOD.tsv', 'stop', rep='REPLACE-TWO-CELLS.tsv')
run('C25h-no-tile', 'GOOD.tsv', 'stop', rep='REPLACE-NO-TILE.tsv')
run('C25i-display-line', 'C25-kx1-show.tsv', 'stop', pick='PICK-LINES-FX-KX1.tsv',
    rep='REPLACE-DISPLAY.tsv')
run('C25i0-kx1-show-without-replace-OK', 'C25-kx1-show.tsv', 'write',
    pick='PICK-LINES-FX-KX1.tsv')

# C26: planted change to an old line of a named tile (FX1 line 1 kind), inside
# the run as C12 is; no input file can reach this check.
calls2 = {'n': 0}


def planted2(x, *r):
    y = real(x, *r)
    calls2['n'] += 1
    if calls2['n'] == 1 and isinstance(y, dict) and 'tiles' in y:
        y['tiles'][0]['faceLines'][0]['kind'] = 'label'
    return y


P.copy.deepcopy = planted2
sys.argv = ['page_patch6.py'] + args('GOOD.tsv', 'C26-old-line-changed', rep='REPLACE-GOOD.tsv')
err = io.StringIO()
with contextlib.redirect_stderr(err):
    rc = P.main()
P.copy.deepcopy = real
left = os.path.exists(os.path.join(OUT, 'C26-old-line-changed'))
print(f'C26-old-line-changed\texit {rc}\toutput {"written" if left else "none"}\t'
      f'expected stop\t{"AS EXPECTED" if rc == 1 and not left else "NOT AS EXPECTED"}\t'
      f'{err.getvalue().strip().splitlines()[0]}')

# ---- PAB105 controls
# (b) identity with page19_patch5.py on every good run with --build 19.
os.mkdir(os.path.join(OUT, 'old'))
for name, table, kw in GOODRUNS:
    kw2 = dict(kw)
    a = [x for x in args(table, os.path.join('old', name), build=None, **kw2)]
    if name == 'C09-show-twice':
        continue
    p = subprocess.run([sys.executable, '-B', OLD] + a, capture_output=True, text=True)
    nd, od = os.path.join(OUT, name), os.path.join(OUT, 'old', name)
    nf, of = sorted(os.listdir(nd)), sorted(os.listdir(od))
    res = []
    for f in of:
        x = open(os.path.join(od, f), 'rb').read()
        y = open(os.path.join(nd, f), 'rb').read() if f in nf else None
        if f == 'CHECK-19.json' and y is not None:
            x = x.replace(b'"tool": "page19_patch5.py (PAB98 with PAB99 to PAB103)"',
                          b'"tool": "page_patch6.py (PAB98 with PAB99 to PAB105)"')
        res.append(x == y)
    good = p.returncode == 0 and nf == of and all(res)
    print(f'C27b-identity-{name}\t{"AS EXPECTED" if good else "NOT AS EXPECTED"}\t'
          f'{len(of)} files ({", ".join(of)}), each equal to page19_patch5.py output '
          f'but for the tool name in CHECK-19.json: {all(res) and nf == of}')

# (c) --build 20
run('C27c-build-20-GOOD', 'GOOD.tsv', 'write', build='20')
d19, d20 = os.path.join(OUT, 'GOOD'), os.path.join(OUT, 'C27c-build-20-GOOD')
names = sorted(os.listdir(d20))
ok = names == ['ADD-20.tsv', 'CHANGES-20.md', 'CHECK-20.json', 'data6.js']
eq = []
for f19, f20 in (('data6.js', 'data6.js'), ('ADD-19.tsv', 'ADD-20.tsv'),
                 ('CHANGES-19.md', 'CHANGES-20.md'), ('CHECK-19.json', 'CHECK-20.json')):
    x = open(os.path.join(d19, f19), encoding='utf-8').read()
    y = open(os.path.join(d20, f20), encoding='utf-8').read()
    x = (x.replace('build-18', 'build-19').replace('# CHANGES-19', '# CHANGES-20')
          .replace('ADD-19.tsv', 'ADD-20.tsv'))
    x = x.replace(os.path.join(OUT, 'GOOD'), os.path.join(OUT, 'C27c-build-20-GOOD'))
    eq.append(x == y)
said = [l for l in open(os.path.join(d20, 'CHECK-20.json'), encoding='utf-8') if 'build-1' in l]
head = open(os.path.join(d20, 'CHANGES-20.md'), encoding='utf-8').readline().strip()
print(f'C27c-build-20-records\t{"AS EXPECTED" if ok and all(eq) else "NOT AS EXPECTED"}\t'
      f'files {names}; each equals the --build 19 file with build-18 -> build-19, '
      f'CHANGES-19 -> CHANGES-20, ADD-19 -> ADD-20: {eq}; CHANGES head {head!r}; '
      f'CHECK says: {said[0].strip() if said else None}')
# the stop message of C26 under --build 20 says build 19
P.copy.deepcopy = planted2
calls2['n'] = 0
sys.argv = ['page_patch6.py'] + args('GOOD.tsv', 'C27c2-old-line-build-20', rep='REPLACE-GOOD.tsv',
                                     build='20')
err = io.StringIO()
with contextlib.redirect_stderr(err):
    rc = P.main()
P.copy.deepcopy = real
m = err.getvalue().strip().splitlines()[0]
left = os.path.exists(os.path.join(OUT, 'C27c2-old-line-build-20'))
print(f'C27c2-old-line-build-20\texit {rc}\toutput {"written" if left else "none"}\t'
      f'expected stop\t{"AS EXPECTED" if rc == 1 and not left and m.endswith("build 19") else "NOT AS EXPECTED"}\t{m}')

# (d) planted errors for --build
for n, b in (('C27d-build-left-out', None), ('C27d2-build-not-whole-x', 'x'),
             ('C27d3-build-not-whole-19.5', '19.5'), ('C27d4-build-1', '1'),
             ('C27d5-build-0', '0'), ('C27d6-build-leading-zero', '019')):
    run(n, 'GOOD.tsv', 'stop', build=b)

# (e) plain words, on GOOD with items and a replacement, so every kind of text is read
base = dict(items='ITEMS-GOOD.tsv', rep='REPLACE-GOOD.tsv')
run('C28a-plain-words-none-found', 'GOOD.tsv', 'write', pw='PW-NONE.tsv', **base)
r = json.load(open(os.path.join(OUT, 'C28a-plain-words-none-found', 'CHECK-19.json')))
c = [x for x in r['checks'] if x['check'] == 'plain words']
pwi = r['inputs'].get('plain_words', {})
print(f"C28a-check\t{c[0]['detail'] if c else None}\tinput {os.path.basename(pwi.get('path', ''))} "
      f"{pwi.get('bytes')} B {pwi.get('sha256')}")
run('C28a0-same-run-without-list-OK', 'GOOD.tsv', 'write', **base)
x = json.load(open(os.path.join(OUT, 'C28a0-same-run-without-list-OK', 'CHECK-19.json')))
same = open(os.path.join(OUT, 'C28a0-same-run-without-list-OK', 'data6.js'), 'rb').read() == \
    open(os.path.join(OUT, 'C28a-plain-words-none-found', 'data6.js'), 'rb').read()
print(f"C28a0-check\t{'AS EXPECTED' if same and 'plain_words' not in x['inputs'] and not any(k['check'] == 'plain words' for k in x['checks']) else 'NOT AS EXPECTED'}\t"
      f"data6.js equal to C28a: {same}; plain_words among inputs: {'plain_words' in x['inputs']}; "
      f"plain words check: {any(k['check'] == 'plain words' for k in x['checks'])}")


def pwrun(name, pw, finds, expect='stop'):
    run(name, 'GOOD.tsv', expect, pw=pw, **base)
    err = run.last.stderr
    lines = [l.strip() for l in err.splitlines() if l.startswith('  ')]
    hit = all(any(f in l for l in lines) for f in finds) and len(lines) == len(finds)
    print(f'{name}-finds\t{"AS EXPECTED" if hit else "NOT AS EXPECTED"}\t{len(lines)} listed: '
          + ' || '.join(lines))


for n, pw, f in [
    ('C28b-find-new-name', 'PW-NEW-NAME.tsv', "table line 2 (path_row '1') | new_name | 'kept for comparison'"),
    ('C28c-find-stamp', 'PW-STAMP.tsv', "table line 3 (path_row '2') | stamp | 'take 9'"),
    ('C28d-find-line-scope', 'PW-SCOPE.tsv', "table line 2 (path_row '1') line 1 | scope | 'body'"),
    ('C28e-find-line-words', 'PW-WORDS.tsv', "table line 2 (path_row '1') line 1 | words | 'sentence'"),
    ('C28f-find-root-scope', 'PW-ROOT-SCOPE.tsv', "root lines line 1 | scope | 'check by code'"),
    ('C28g-find-root-words', 'PW-ROOT-WORDS.tsv', "root lines line 1 | words | 'line of root'"),
    ('C28h-find-pick-words', 'PW-PICK.tsv', "pick lines line 1 | words | 'first moment'"),
    ('C28i-find-replacement', 'PW-REPLACE.tsv', "replace lines line 1 | new text | 'made true'"),

    ('C28j2-find-item-dest', 'PW-ITEM-DEST.tsv', "items line 2 | new_dest | 'item_a.png'"),
    ('C28j3-find-item-name', 'PW-ITEM-NAME.tsv', "items line 4 | new_name | 'B again'"),
    ('C28j4-find-item-stamp', 'PW-ITEM-STAMP.tsv', "items line 2 | stamp | 'm1, item A'"),
    ('C28j5-find-item-caption', 'PW-ITEM-CAPTION.tsv', "items line 2 | caption | 'caption'"),
    ('C28k-find-updated', 'PW-UPDATED.tsv', "--updated | updated | 'AM MT'"),
    ('C28n-other-case-is-a-find', 'PW-CASE.tsv', "table line 2 (path_row '1') line 1 | words | 'SENTENCE'")]:
    pwrun(n, pw, [f])
# the code FX3_m1 is on two lines of the items file: two finds, both listed
pwrun('C28j-find-item-code', 'PW-ITEM-CODE.tsv',
      ["items line 2 | code | 'FX3_m1'", "items line 3 | code | 'FX3_m1'"])
pwrun('C28l-three-finds-one-stop', 'PW-THREE.tsv',
      ["new_name | 'kept for comparison'", "words | 'first moment'", "stamp | 'take 9'"])
pwrun('C28m-part-of-a-word-not-a-find', 'PW-PART.tsv', [], expect='write')
for n, pw in (('C28o-list-empty-line', 'PW-BAD-EMPTY.tsv'), ('C28p-list-tab', 'PW-BAD-TAB.tsv'),
              ('C28q-list-twice-other-case', 'PW-BAD-TWICE.tsv')):
    run(n, 'GOOD.tsv', 'stop', pw=pw, **base)
