#!/usr/bin/env python3 -B
"""Runs the PAB98 controls on fixture/ with outputs under /dev/shm/pab98/.
Prints one line per control: name, exit code, outputs left, first message."""
import copy, hashlib, io, json, os, subprocess, sys, contextlib

HERE = os.path.dirname(os.path.abspath(__file__))
FX = os.path.join(HERE, 'fixture')
TOOL = os.path.join(HERE, 'page19_patch5.py')
OUT = '/dev/shm/pab103'
os.makedirs(OUT, exist_ok=True)


def args(table, out, tree='TREE-FX.tsv', rl='ROOT-LINES-FX.tsv', items=None,
         updated='Dec 3, 2026, 1:00 AM MT', data='page', pick='PICK-LINES-FX.tsv',
         rep=None):
    a = ['--data', os.path.join(FX, data, 'data6.js'),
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
    return a


def run(name, table, expect, **kw):
    a = args(table, name, **kw)
    p = subprocess.run([sys.executable, '-B', TOOL] + a, capture_output=True, text=True)
    left = os.path.exists(os.path.join(OUT, name))
    msg = (p.stdout + p.stderr).strip().splitlines()[0]
    good = (p.returncode == 0) == (expect == 'write') and left == (expect == 'write')
    fk = ''
    if left:
        r = json.load(open(os.path.join(OUT, name, 'CHECK-19.json')))
        fk = (f" [files key {r['files_key']['before']} -> {r['files_key']['after']},"
              f" ADD-19 rows {r['counts']['files_added']}]")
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
import page19_patch5 as P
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
sys.argv = ['page19_patch5.py'] + args('GOOD.tsv', 'C26-old-line-changed', rep='REPLACE-GOOD.tsv')
err = io.StringIO()
with contextlib.redirect_stderr(err):
    rc = P.main()
P.copy.deepcopy = real
left = os.path.exists(os.path.join(OUT, 'C26-old-line-changed'))
print(f'C26-old-line-changed\texit {rc}\toutput {"written" if left else "none"}\t'
      f'expected stop\t{"AS EXPECTED" if rc == 1 and not left else "NOT AS EXPECTED"}\t'
      f'{err.getvalue().strip().splitlines()[0]}')
