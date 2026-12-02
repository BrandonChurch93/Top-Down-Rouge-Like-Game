#!/usr/bin/env python3
"""Stage 2 of the plan assembly: everything after the stage 1 state, in the order of P2C-144 (p).

    python3 stage2.py --root <worktree in the stage 1 state> --out <folder for the run's records>

It is run by apply_stage2.sh, which first brings the worktree back to the stage 1 state and proves it.
It never commits and never pushes. It writes only under --root and --out.

The steps:
  1  the rows LR478 to LR515 under the second head, the first head laid again, the long rows as files
  2  the cures: the clerk's taken cures, the checkers' row cures by their verdicts, P2C-144's own
  3  the notes on older rows, by one applier, and what P2C-144 asks of the new rows
  4  the edit lists (the shared check first)
  5  game-plan/STORES.md and the store plan writer's edits
  6  the pointers and the sentence of P2C-144 (o)
Every cure, note and edit gets one fate in <out>/ledger2.json and <out>/ledger2.md:
  laid (where), already true, refused (why), dropped or left out (by which verdict), for the lead.
An edit is laid only where the words it looks for stand exactly the wanted number of times.
Standard library only.
"""
import argparse, json, pathlib, re, shutil, subprocess, sys

R7 = pathlib.Path(__import__('os').environ.get('DK_INPUTS', '/home/user/workspace/dk_decisions/round7'))  # the inputs; apply_stage2.sh points this at its copy of them
ME = pathlib.Path(__file__).resolve().parent
CE = R7 / 'lead' / 'integrate3' / 'check_edits.py'
ASM = R7 / 'lead' / 'integrate2' / 'assemble'
LRF = 'game-plan/LEAD-RULINGS.md'
TABLE = '| No. | Point | Ruling | Why |\n|---|---|---|---|\n'
FIRST, LAST = 478, 517   # LR516 and LR517, the pack pages, by the lead's mail of 5:01 PM MT, Dec 1, 2026 (P2C-184, P2C-185)
LAYOUT = [('hud', 492), ('level_up', 493), ('chest', 494), ('evolve', 495), ('boss', 496), ('lessons', 497), ('pause', 498),
          ('results', 499), ('title', 500), ('world_map', 501), ('land_view', 502), ('loadout', 503), ('stable', 504),
          ('upgrades', 505), ('store', 506), ('codex', 507), ('settings', 508), ('saves', 509), ('ending', 510), ('packs', 517)]
if __import__('os').environ.get('DK_TRIAL'):   # a trial runs on the copy of run 2, which ends with LR515 and has nineteen layout writers
    LAST = 515; LAYOUT = LAYOUT[:-1]
ROWS_WRITERS = ['run', 'board', 'menu', 'marks_kit', 'part8']
BARRED = re.compile(r'scrap(e|es|ed|ing)\b|crawl', re.I)

ap = argparse.ArgumentParser()
ap.add_argument('--root', required=True)
ap.add_argument('--out', required=True)
A = ap.parse_args()
ROOT = pathlib.Path(A.root)
OUT = pathlib.Path(A.out)
OUT.mkdir(parents=True, exist_ok=True)
D = json.load(open(ME / 'cures2.json', encoding='utf-8'))

LEDGER, LAID, SNAP, NOTES_OUT = [], [], {}, []
STOP = []

def say(*a):
    print(*a); sys.stdout.flush()

def rd(rel):
    t = (ROOT / rel).read_text(encoding='utf-8')
    SNAP.setdefault(rel, t)
    return t

def wr(rel, t):
    (ROOT / rel).write_text(t, encoding='utf-8')

def led(step, id, fate, where='', why='', src=''):
    LEDGER.append(dict(step=step, id=id, fate=fate, where=where, why=why, src=src))

def ln(t, pos):
    return t.count('\n', 0, pos) + 1

def outside(t, old, new):
    """How often old stands in t outside the places where new stands."""
    if new and old in new and new in t:
        return t.replace(new, '\x00' * len(new)).count(old)
    return t.count(old)

def lay(step, id, rel, old, new, count=1, src='', why=''):
    """One cure on a whole file."""
    p = ROOT / rel
    if not p.is_file():
        led(step, id, 'refused', rel, 'the file is not there', src); return False
    t = rd(rel)
    n = outside(t, old, new)
    if count == 0:
        if t.count(old) == 0:
            led(step, id, 'already true', rel, 'the words looked for do not stand in the file' + (' (' + why + ')' if why else ''), src); return True
        led(step, id, 'refused', rel, 'the words stand %d times; no cure was worded for that' % t.count(old), src); return False
    if n == 0 and new and new in t:
        led(step, id, 'already true', '%s:%d' % (rel, ln(t, t.index(new))), why, src); return True
    if n != count:
        led(step, id, 'refused', rel, 'the words looked for stand %d times, wanted %d: %s' % (n, count, old[:70].replace('\n', ' ')), src); return False
    if old in new and new in t:
        # lay only the places outside the ones already cured
        mask = t.replace(new, '\x00' * len(new)); i = mask.index(old)
        out = t[:i] + new + t[i + len(old):]; lines = [ln(t, i)]
    else:
        lines, i = [], t.find(old)
        while i >= 0:
            lines.append(ln(t, i)); i = t.find(old, i + len(old))
        out = t.replace(old, new)
    wr(rel, out)
    LAID.append(dict(id=id, file=rel, old=old, new=new))
    led(step, id, 'laid', '%s:%s' % (rel, ' and '.join(str(x) for x in lines)), why, src)
    return True

# ---------- rows of LEAD-RULINGS.md
def cells_of(line):
    parts = line.split('|')
    if len(parts) < 3 or parts[0] != '' or parts[-1] != '':
        return None
    return parts[1:-1]

def num_of(line):
    m = re.match(r'\| LR(\d+) \| ', line)
    return int(m.group(1)) if m else None

def row_index(lines, row):
    hits = [i for i, l in enumerate(lines) if l.startswith('| %s | ' % row) and cells_of(l) is not None and len(cells_of(l)) == 4]
    return hits

def lay_row(step, id, row, old, new, src='', why=''):
    """One cure inside one row (its line only)."""
    t = rd(LRF); lines = t.split('\n')
    hits = row_index(lines, row)
    if len(hits) != 1:
        led(step, id, 'refused', row, '%d four-cell lines start with the row number' % len(hits), src); return False
    i = hits[0]; l = lines[i]
    n = outside(l, old, new)
    if n == 0 and new in l:
        led(step, id, 'already true', '%s line %d (%s)' % (LRF, i + 1, row), why, src); return True
    if n != 1:
        led(step, id, 'refused', '%s (%s)' % (LRF, row), 'the words looked for stand %d times in the row, wanted 1: %s' % (n, old[:70]), src); return False
    if old in new and new in l:
        mask = l.replace(new, '\x00' * len(new)); k = mask.index(old)
    else:
        k = l.index(old)
    out = l[:k] + new + l[k + len(old):]
    c = cells_of(out)
    if c is None or len(c) != 4:
        led(step, id, 'refused', row, 'the row would no longer split into four cells', src); return False
    lines[i] = out
    wr(LRF, '\n'.join(lines))
    LAID.append(dict(id=id, file=LRF, old=old, new=new, row=row))
    led(step, id, 'laid', '%s line %d (%s)' % (LRF, i + 1, row), why, src)
    return True

def close_of(text, start):
    depth = 0
    for i in range(start, len(text)):
        if text[i] == '(':
            depth += 1
        elif text[i] == ')':
            depth -= 1
            if depth == 0:
                return i + 1
    return -1

def ruling_span(line):
    first = line.find(' | ')
    second = line.find(' | ', first + 3)
    third = line.find(' | ', second + 3)
    return second + 3, third

HEAD_OPENERS = ('(Read with ', '(Added to on ', '(Changed by ', '(Changed on ')
FORMS = ('(Changed by ', '(Read with ', '(Changed on ')

def head_place(line):
    start, end = ruling_span(line)
    pos, skipped = start, 0
    while line.startswith(HEAD_OPENERS, pos):
        close = close_of(line, pos)
        if close < 0 or close >= end or line[close] != ' ':
            break
        pos = close + 1; skipped += 1
    return pos, skipped

def lay_note(step, id, n, src):
    row, note, where = n['row'], n['note'], n['where']
    bad = []
    if not note.startswith(FORMS): bad.append('it opens with none of the three forms')
    if not note.endswith('.)'): bad.append('it does not close with a full stop and a bracket')
    elif close_of(note, 0) != len(note): bad.append('its brackets do not pair')
    for ch, nm in (('|', 'a | character'), ('\n', 'a line break'), ('"', 'a quotation mark'), ('\u2014', 'an em dash'), ('\u2013', 'an en dash'), ('\t', 'a tab')):
        if ch in note: bad.append(nm + ' in the note')
    if note.count('`') % 2: bad.append('an odd number of code marks')
    if BARRED.search(note): bad.append('a barred word')
    if where not in ('head', 'end'): bad.append('where is neither head nor end')
    if bad:
        led(step, id, 'refused', row, '; '.join(bad), src); return False
    t = rd(LRF); lines = t.split('\n')
    hits = row_index(lines, row)
    if len(hits) != 1:
        led(step, id, 'refused', row, '%d four-cell lines start with the row number' % len(hits), src); return False
    i = hits[0]; l = lines[i]
    if note in l:
        led(step, id, 'already true', '%s line %d (%s)' % (LRF, i + 1, row), '', src); return True
    gone = [o for o in n.get('old', []) if o not in l]
    if where == 'head':
        pos, skipped = head_place(l)
        out = l[:pos] + note + ' ' + l[pos:]
        how = 'head, after %d note(s) already there' % skipped if skipped else 'head'
    else:
        s, e = ruling_span(l)
        out = l[:e] + ' ' + note + l[e:]
        how = 'end'
    c = cells_of(out)
    if c is None or len(c) != 4:
        led(step, id, 'refused', row, 'the row would no longer split into four cells', src); return False
    lines[i] = out
    wr(LRF, '\n'.join(lines))
    why = how
    if gone:
        why += '; words the note answers no longer stand in the row as the writer quotes them: ' + ' / '.join(g[:60] for g in gone)
    led(step, id, 'laid', '%s line %d (%s)' % (LRF, i + 1, row), why, src)
    NOTES_OUT.append(dict(id=id, row=row, note=note, gone=gone))
    return True

# =====================================================================================
# Step 0. What the stage 1 state already holds: the plan record's list.
say('== step 0: the plan record integrator\'s list against the stage 1 state')
rec = json.load(open(R7 / 'plan_record_integrator' / 'edits.json', encoding='utf-8'))
rec_true = 0
P02_MARK = '`<the heading of the new section there; the lead fills this in>`'
P02_HEADING = '`Rulings of Nov 30, 2026, 10:12 AM to 4:57 PM MT: the questions about the screens, the title word, where a danger mark is painted, which attacks get one, and the way out`'
for e in rec:
    t = rd(e['file'])
    if e['new'] in t:
        rec_true += 1
        led('4 record', e['id'], 'already true', e['file'], 'it is one of the 614 edits of stage 1', 'plan_record_integrator/edits.json')
    elif e['id'] == 'P02' and e['new'].replace(P02_MARK, P02_HEADING) in t:
        rec_true += 1
        led('4 record', e['id'], 'already true', e['file'], 'it is one of the 614 edits of stage 1; its marker for the heading was filled by the cure CU10 of stage 1', 'plan_record_integrator/edits.json')
    else:
        led('4 record', e['id'], 'for the lead', e['file'], 'its new words do not stand in the stage 1 state', 'plan_record_integrator/edits.json')
say('   %d of %d already stand in the stage 1 state' % (rec_true, len(rec)))

# =====================================================================================
# Step 1. The rows.
say('== step 1: the rows LR%d to LR%d' % (FIRST, LAST))
r = subprocess.run([sys.executable, str(ME / 'build_lr514.py')], capture_output=True, text=True)
say('   ' + (r.stdout.strip() or r.stderr.strip()))
if r.returncode:
    sys.exit('STOPPED: build_lr514.py failed')

before = (ASM / 'head.before-P2C-144.md').read_text(encoding='utf-8')
head1 = (ASM / 'head.md').read_text(encoding='utf-8')
head2 = (ASM / 'head2.md').read_text(encoding='utf-8')
t = rd(LRF)
if t.count(before) == 1:
    t = t.replace(before, head1); wr(LRF, t)
    led('1 head', 'HEAD-1', 'laid', '%s:%d' % (LRF, ln(t, t.index(head1))), 'the first head (lines 421 to 453 of the stage 1 state, %d lines) replaced by head.md as mended (%d lines)' % (before.count('\n'), head1.count('\n')), 'lead/integrate2/assemble/head.md')
else:
    sys.exit('STOPPED: the first head does not stand once in the stage 1 state as head.before-P2C-144.md has it')
if not head1.endswith(TABLE):
    sys.exit('STOPPED: head.md does not end with the table header')

rows, src_of, files_of, bad = {}, {}, {}, []
def take_rows(path, who, rulings_dir=None):
    tt = path.read_text(encoding='utf-8')
    if not tt.endswith('|\n'):
        bad.append('%s does not end with a closed row' % who)
    for l in tt.rstrip('\n').split('\n'):
        n = num_of(l); c = cells_of(l)
        if n is None:
            bad.append('%s: a line that is not a row: %r' % (who, l[:60])); continue
        if c is None or len(c) != 4:
            bad.append('%s: LR%d has %s cells' % (who, n, 'no' if c is None else len(c)))
        elif any(not x.strip() for x in c):
            bad.append('%s: LR%d has an empty cell' % (who, n))
        if n in rows:
            bad.append('LR%d stands twice in the writers\' files' % n)
        rows[n] = l; src_of[n] = who
        if rulings_dir is not None and (rulings_dir / ('LR%d.md' % n)).is_file():
            files_of[n] = rulings_dir / ('LR%d.md' % n)
for w in ROWS_WRITERS:
    d = R7 / (w + '_rows_writer') / 'close'
    take_rows(d / 'rows.md', 'reports/%s_rows_writer/close/rows.md' % w, d / 'rulings')
for w, n in LAYOUT:
    p = R7 / (w + '_layout_writer') / 'close' / 'row.md'
    k0 = set(rows)
    # P2C-132 (a) to (c): where a layout writer built both forms of a long row (the Title writer did, as the
    # writers of the long rows do), the table takes close/row_summary.md and the file is close/rulings/LR<n>.md;
    # the file is proved against close/row.md, cell by cell, no letter changed (white space apart).
    ps = p.parent / 'row_summary.md'; pf = p.parent / 'rulings' / ('LR%d.md' % n)
    if ps.is_file() and pf.is_file():
        take_rows(ps, 'reports/%s_layout_writer/close/row_summary.md' % w, p.parent / 'rulings')
        wc = cells_of(p.read_text(encoding='utf-8').rstrip('\n')); fl = pf.read_text(encoding='utf-8').split('\n')
        sq = lambda s: re.sub(r'\s+', '', s)
        try:
            i, j = fl.index('## Ruling'), fl.index('## Why')
            same = wc is not None and len(wc) == 4 and fl[0] == '# LR%d. %s' % (n, wc[1].strip()) and sq(' '.join(fl[i + 1:j])) == sq(wc[2]) and sq(' '.join(fl[j + 1:])) == sq(wc[3])
        except ValueError:
            same = False
        if not same:
            bad.append('LR%d: %s_layout_writer/close/rulings/LR%d.md is not close/row.md letter for letter' % (n, w, n))
        else:
            say('   LR%d: the layout writer built both forms; the file is close/row.md letter for letter (%d characters in the row), the table takes close/row_summary.md' % (n, len(p.read_text(encoding='utf-8').rstrip('\n'))))
    else:
        take_rows(p, 'reports/%s_layout_writer/close/row.md' % w)
    got = sorted(set(rows) - k0)
    if got != [n]:
        bad.append('%s_layout_writer/close/row.md holds %s, wanted LR%d' % (w, got, n))
take_rows(ME / 'lr514' / 'row.md', 'reports/plan_assembler/lr514/row.md', ME / 'lr514')
want = list(range(FIRST, LAST + 1))
if sorted(rows) != want:
    bad.append('rows missing %s, rows outside the range %s' % ([n for n in want if n not in rows], sorted(n for n in rows if n not in want)))
long_no_file = [n for n in sorted(rows) if len(rows[n]) > 12000 and n not in files_of]
if long_no_file and __import__('os').environ.get('DK_PREVIEW'):
    say('   PREVIEW ONLY, NOT A RUN: rows over 12,000 characters without a file are let through: %s' % ', '.join('LR%d (%d)' % (n, len(rows[n])) for n in long_no_file))
elif long_no_file:
    bad.append('rows over 12,000 characters without a file: %s' % long_no_file)
for n in sorted(rows):
    ptr = 'Whole in game-plan/rulings/LR%d.md.' % n
    has = ptr in rows[n]
    if has != (n in files_of):
        bad.append('LR%d: the pointer %s and the file %s' % (n, 'stands' if has else 'does not stand', 'is there' if n in files_of else 'is not there'))
    if n in files_of:
        ft = files_of[n].read_text(encoding='utf-8')
        c = cells_of(rows[n])
        if not ft.startswith('# LR%d. ' % n):
            bad.append('LR%d.md does not open with its number' % n)
        elif c and ft.split('\n')[0] != '# LR%d. %s' % (n, c[1].strip()):
            led('1 rows', 'LR%d title' % n, 'for the lead', 'game-plan/rulings/LR%d.md' % n, 'the first line of the file and the Point cell of the row are not the same words', src_of[n])
        if c and (not c[2].strip().endswith(ptr) or not c[3].strip().endswith(ptr)):
            bad.append('LR%d: the Ruling cell or the Why cell does not end with the pointer' % n)
        if c and len(c[2].strip()) > 1500:
            led('1 rows', 'LR%d summary' % n, 'for the lead', LRF, 'the summary is %d characters, over 1,500' % len(c[2].strip()), src_of[n])
if bad:
    for b in bad: say('   MISS ' + b)
    sys.exit('STOPPED: the rows do not hold (%d misses)' % len(bad))
if head2.endswith(TABLE):
    sec_head = head2
else:
    sec_head = head2 + ('' if head2.endswith('\n') else '\n') + '\n' + TABLE
    led('1 head', 'HEAD-2-TABLE', 'laid', LRF, 'head2.md ends without the table\'s two header lines; they are added after one empty line, as the other sections have them', 'assembler')
if '{V0-COMMIT}' not in head2:
    led('1 head', 'HEAD-2-TOKEN', 'for the lead', 'lead/integrate2/assemble/head2.md', 'the token {V0-COMMIT} does not stand in head2.md', '')
t = rd(LRF)
if not t.endswith('|\n') or num_of(t.rstrip('\n').split('\n')[-1]) != 477:
    sys.exit('STOPPED: the last line of %s is not row LR477' % LRF)
section = '\n' + sec_head + ''.join(rows[n] + '\n' for n in want)
wr(LRF, t + section)
t = rd(LRF); lines = t.split('\n')
four = [(i, num_of(l)) for i, l in enumerate(lines) if num_of(l) is not None and cells_of(l) is not None and len(cells_of(l)) == 4]
new = [(i, n) for i, n in four if FIRST <= n <= LAST]
anyl = [num_of(l) for l in lines if num_of(l) is not None and FIRST <= num_of(l) <= LAST]
proof = []
if [n for _, n in new] != want: proof.append('the four-cell rows of the range are not complete and in order')
if len(anyl) != len(want): proof.append('%d lines start with a number of the range' % len(anyl))
if new and [i for i, _ in new] != list(range(new[0][0], new[0][0] + len(new))): proof.append('the rows are not one unbroken block')
if new and [n for i, n in four if i < new[0][0]][-1] != 477: proof.append('the row before the section is not LR477')
if [n for _, n in four if 333 <= n <= 477] != list(range(333, 478)): proof.append('the rows LR333 to LR477 are no longer complete and in order')
if proof:
    sys.exit('STOPPED: proof of step 1: ' + '; '.join(proof))
(ROOT / 'game-plan' / 'rulings').mkdir(exist_ok=True)
for n in sorted(files_of):
    shutil.copyfile(files_of[n], ROOT / 'game-plan' / 'rulings' / ('LR%d.md' % n))
for n in want:
    led('1 rows', 'LR%d' % n, 'laid', '%s line %d' % (LRF, new[n - FIRST][0] + 1),
        '%d characters%s' % (len(rows[n]), '; whole in game-plan/rulings/LR%d.md (%d characters)' % (n, len(files_of[n].read_text(encoding='utf-8'))) if n in files_of else ''), src_of[n])
say('   %d rows laid at lines %d to %d; %d long rows as files: %s; the longest line of the section %d characters'
    % (len(want), new[0][0] + 1, new[-1][0] + 1, len(files_of), ', '.join('LR%d' % n for n in sorted(files_of)), max(len(rows[n]) for n in want)))
ROWSTATE = dict(first_line=new[0][0] + 1, last_line=new[-1][0] + 1, files=sorted(files_of), lens={n: len(rows[n]) for n in want})

# =====================================================================================
# Step 2. The cures.
# The lead's mail on LR514: one sentence in the opening note of the file says where the long rows are.
# The sentence is the lead's own, as head2.md has it.
LONG = ' A long row stands whole as a file, `game-plan/rulings/LR<n>.md`, and the table keeps a summary that ends with the pointer (LR514).'
if LONG.strip() not in head2:
    led('1 head', 'NOTE-LONG', 'for the lead', LRF, 'head2.md no longer holds the sentence on the long rows; nothing is added to the opening note', 'the lead\'s mail on LR514')
else:
    lay('1 head', 'NOTE-LONG', LRF, ' do not quietly keep your own version.\n', ' do not quietly keep your own version.' + LONG + '\n',
        src='the lead\'s mail on LR514', why='the opening note gains the sentence of head2.md on the long rows, letter for letter')
say('== step 2: the cures')
taken = json.load(open(R7 / 'assembler_asks_clerk' / 'taken_cures.json', encoding='utf-8'))
for e in taken:
    src = 'assembler_asks_clerk/taken_cures.json'
    if e['row'] == 'head':
        t = rd(LRF)
        if e['old'] not in t and '`Progress cannot be saved`' in head1 and e['old'] not in head1:
            led('2 taken', e['id'], 'already true', LRF + ' (the first head)', 'the mended head carries the sentence of H7 without quotation marks (P2C-144 (h))', src)
        else:
            lay('2 taken', e['id'], LRF, e['old'], e['new'], src=src)
    else:
        lay_row('2 taken', e['id'], e['row'], e['old'], e['new'], src=src)

V = D['row_cure_verdicts']
cure_files = sorted((R7).glob('edit_checker_*/row_cures.json')) + [R7 / 'edit_checker_run_screens' / 'changed_by_notes.json']
seen = set()
for f in cure_files:
    src = '%s/%s' % (f.parent.name, f.name)
    for e in json.load(open(f, encoding='utf-8')):
        seen.add(e['id'])
        v = V.get(e['id'])
        if v is None:
            led('2 row cures', e['id'], 'for the lead', e['row'], 'no verdict of the sheet or of P2C-144 names this cure; it is not laid', src); continue
        if v['fate'] == 'drop':
            led('2 row cures', e['id'], 'dropped', e['row'], v['why'], src); continue
        new, why = e['new'], ''
        if v['fate'] == 'changed':
            why = v['why']
            try:
                if 'new' in v:
                    new = v['new']
                elif 'append_inside' in v:
                    assert new.endswith(')'); new = new[:-1] + v['append_inside'] + ')'
                elif 'swap' in v:
                    assert new.count(v['swap'][0]) == 1; new = new.replace(v['swap'][0], v['swap'][1])
                elif 'cut_from' in v:
                    new = new[:new.index(v['cut_from'])]
                elif 'new_tail' in v:
                    new = e['old'] + ' ' + v['new_tail'] + new[new.index(v['keep_from']):]
                    assert new.endswith('.)')
            except (AssertionError, ValueError):
                led('2 row cures', e['id'], 'for the lead', e['row'], 'the cure no longer has the words the changed form was made from; it is not laid', src); continue
        lay_row('2 row cures', e['id'], e['row'], e['old'], new, src=src, why=why)
for i in V:
    if i not in seen:
        led('2 row cures', i, 'refused', '', 'the cure is in no checker\'s file any more', '')
for e in D['row_cures_own']:
    lay_row('2 P2C-144', e['id'], e['row'], e['old'], e['new'], src=e['worded'], why=e.get('note', ''))
for e in D['plan_cures']:
    lay('2 P2C-144', e['id'], e['file'], e['old'], e['new'], count=e['count'], src=e['worded'], why=e.get('note', ''))
for e in D['new_files']:
    p = ROOT / e['file']
    if p.exists():
        led('2 P2C-144', e['id'], 'refused', e['file'], 'the file is there already', e['worded'])
    else:
        p.write_text(e['text'], encoding='utf-8')
        led('2 P2C-144', e['id'], 'laid', e['file'], 'a new file, %d lines' % e['text'].count('\n'), e['worded'])
for e in D['w89']:
    lay('2 item 89', e['id'], e['file'], e['old'], e['new'], src='P2C-144 (k) 89', why='%s: to %s (stage 1 line %d)' % (e['kind'], e['to'], e['line']))
# The cures of P2C-174 (lead/integrate3/ASSEMBLER-TASK-3.md section 2).
# (f): line 312 gives his message of about 12:30 AM MT, Nov 30 as two quoted passages, as PLAN.md holds it.
OLD312 = "These rulings were made under Brandon's words of about 12:30 AM MT, Nov 30, 2026: "
t = rd(LRF)
i = t.find(OLD312)
if i < 0 or t.count(OLD312) != 1:
    led('2 P2C-174', 'C174-312', 'refused', LRF, 'the sentence that opens the passage stands %d times' % t.count(OLD312), 'P2C-174 (f)')
else:
    j = t.index('\n', i); line = t[i:j]
    a, b = 'the highest quality. Keep working until this project is finished!"', 'the highest quality." and "Keep working until this project is finished!"'
    if b in line:
        led('2 P2C-174', 'C174-312', 'already true', '%s:%d' % (LRF, ln(t, i)), '', 'P2C-174 (f)')
    elif line.count(a) != 1:
        led('2 P2C-174', 'C174-312', 'refused', '%s:%d' % (LRF, ln(t, i)), 'the words looked for stand %d times on the line' % line.count(a), 'P2C-174 (f)')
    else:
        lay('2 P2C-174', 'C174-312', LRF, line, line.replace(a, b), src='P2C-174 (f)',
            why='the marks close after `the highest quality.` and open again before `Keep working until this project is finished!`, with the word `and` between')
# (i): the title.
lay('2 P2C-174', 'C174-title', LRF, '# Lead rulings (Project Planner), Nov 28 to 30, 2026\n', '# Lead rulings (Project Planner), Nov 28 to Dec 1, 2026\n', src='P2C-174 (i)')
say('   ' + ', '.join('%s %d' % (f, sum(1 for x in LEDGER if x['step'].startswith('2') and x['fate'] == f)) for f in ('laid', 'already true', 'refused', 'dropped', 'for the lead')))

# =====================================================================================
# Step 3. The notes on older rows.
say('== step 3: the notes on older rows')
CH = D['note_changes']
for w in ROWS_WRITERS:
    src = '%s_rows_writer/close/notes.json' % w
    notes = json.load(open(R7 / (w + '_rows_writer') / 'close' / 'notes.json', encoding='utf-8'))
    for k, n in enumerate(notes, 1):
        id = 'N-%s-%02d' % (w, k)
        n = dict(n)
        skip = False
        for c in CH:
            if c['writer'] != w or c['row'] != n['row']:
                continue
            if c['kind'] == 'leave_out' and n['by'].startswith('LR487'):
                led('3 notes', id, 'left out', n['row'], c['src'], src); skip = True
            elif c['kind'] == 'opener' and n['note'].startswith(c['old']):
                n['note'] = c['new'] + n['note'][len(c['old']):]
                led('3 note changes', id + ' opener', 'laid', n['row'], 'the note opens %s in place of %s' % (c['new'], c['old']), c['src'])
            elif c['kind'] == 'opener' and n['by'].startswith('LR487') and not n['note'].startswith(c['new']):
                led('3 note changes', id + ' opener', 'for the lead', n['row'], 'the note opens neither way', c['src'])
            elif c['kind'] == 'swap':
                if c['have'] in n['note']:
                    led('3 note changes', id + ' words', 'already true', n['row'], 'the writer\'s note holds the words', c['src'])
                elif n['note'].count(c['old']) == 1:
                    n['note'] = n['note'].replace(c['old'], c['new'])
                    led('3 note changes', id + ' words', 'laid', n['row'], 'the note gains: ' + c['new'].strip(), c['src'])
                else:
                    led('3 note changes', id + ' words', 'for the lead', n['row'], 'the place in the writer\'s note where the words go no longer stands', c['src'])
        if not skip:
            lay_note('3 notes', id, n, src)
for k, n in enumerate(D['notes_own'], 1):
    id = 'N-own-%02d' % k
    if n.get('skip_if_row_has'):
        t = rd(LRF); lines = t.split('\n'); h = row_index(lines, n['row'])
        if len(h) == 1 and n['skip_if_row_has'] in lines[h[0]]:
            led('3 notes', id, 'already true', n['row'], 'the row holds %s' % n['skip_if_row_has'], n['src']); continue
    lay_note('3 notes', id, n, n['src'])

for g in D['row_gains']:
    n = int(g['row'][2:])
    if g['where'] == 'ruling_end':
        t = rd(LRF); lines = t.split('\n'); h = row_index(lines, g['row'])
        l = lines[h[0]]
        if g['have'] in l:
            led('3 new rows', g['id'], 'already true', '%s line %d' % (LRF, h[0] + 1), 'the writer\'s row holds the words', g['src']); continue
        s, e = ruling_span(l)
        lines[h[0]] = l[:e] + ' ' + g['text'] + l[e:]
        wr(LRF, '\n'.join(lines))
        led('3 new rows', g['id'], 'laid', '%s line %d (%s), the end of the Ruling cell' % (LRF, h[0] + 1, g['row']), 'the writer\'s row does not hold the words', g['src'])
    else:
        rel = 'game-plan/rulings/%s.md' % g['row']
        ft = rd(rel)
        if g['have'] in ft:
            led('3 new rows', g['id'], 'already true', rel, 'the writer\'s file holds the words', g['src']); continue
        if ft.count('\n\n## Why\n') != 1:
            led('3 new rows', g['id'], 'refused', rel, 'the file has not one heading Why', g['src']); continue
        ft = ft.replace('\n\n## Why\n', '\n\n' + g['text'] + '\n\n## Why\n')
        wr(rel, ft)
        led('3 new rows', g['id'], 'laid', '%s:%d, the last paragraph of the Ruling' % (rel, ln(ft, ft.index(g['text']))), 'the writer\'s file does not hold the words', g['src'])
POINT_GAINS = {'LR504': ("(changes LR442 for where the upright phone's detail area stands)", 'P2C-136 (b), the words are the ruling\'s')}
for g in D['row_says']:
    n = int(g['row'][2:])
    if g['row'] in POINT_GAINS and g['want'] not in rows[n]:
        text, src = POINT_GAINS[g['row']]
        t = rd(LRF); lines = t.split('\n'); h = row_index(lines, g['row']); l = lines[h[0]]
        pre = '| %s | ' % g['row']; c0 = cells_of(l)
        if not l.startswith(pre) or c0 is None:
            led('3 new rows', 'S-' + g['row'], 'refused', g['row'], 'the row does not open as a row does', src); continue
        pos = l.index(' | ', len(pre)); out = l[:pos] + ' ' + text + l[pos:]; c1 = cells_of(out)
        if c1 is None or len(c1) != 4 or c1[1].strip() != c0[1].strip() + ' ' + text or c1[2:] != c0[2:]:
            led('3 new rows', 'S-' + g['row'], 'refused', g['row'], 'the Point cell could not be found safely', src); continue
        lines[h[0]] = out; wr(LRF, '\n'.join(lines))
        led('3 new rows', 'S-' + g['row'], 'laid', '%s line %d (%s), the end of the Point cell' % (LRF, h[0] + 1, g['row']), 'the writer\'s row does not name %s; the Point gains %s' % (g['want'], text), src)
        continue
    led('3 new rows', 'S-' + g['row'], 'already true' if g['want'] in rows[n] else 'for the lead', g['row'],
        ('the row names %s' % g['want']) if g['want'] in rows[n] else 'the row does not say %s; nothing is laid' % g['what'], 'sheet')
say('   ' + ', '.join('%s %d' % (f, sum(1 for x in LEDGER if x['step'].startswith('3') and x['fate'] == f)) for f in ('laid', 'already true', 'refused', 'left out', 'for the lead')))

# =====================================================================================
# Step 4. The edit lists.
say('== step 4: the edit lists')
lists = []
for w, n in LAYOUT:
    lists.append(('%s_layout_writer/close/edits.json' % w, json.load(open(R7 / (w + '_layout_writer') / 'close' / 'edits.json', encoding='utf-8'))))
lists.append(('text_tools_builder/close/edits.json', json.load(open(R7 / 'text_tools_builder' / 'close' / 'edits.json', encoding='utf-8'))))
store = json.load(open(R7 / 'store_plan_writer' / 'edits.json', encoding='utf-8'))
EDITS = [dict(e, _src=s) for s, es in lists for e in es]
STORE = [dict(e, _src='store_plan_writer/edits.json') for e in store]
BYID = {e['id']: e for e in EDITS + STORE}

def shared_check(es, name, apply=False):
    p = OUT / name
    p.write_text(json.dumps([{k: v for k, v in e.items() if not k.startswith('_')} for e in es], ensure_ascii=False, indent=1), encoding='utf-8')
    r = subprocess.run([sys.executable, str(CE), str(p), '--root', str(ROOT)] + (['--apply'] if apply else []), capture_output=True, text=True)
    (OUT / (name[:-5] + ('.applied.txt' if apply else '.check.txt'))).write_text(r.stdout + r.stderr, encoding='utf-8')
    return r.returncode, r.stdout

rc, out = shared_check(EDITS + STORE, 'edits_all.json')
miss = [l for l in out.split('\n') if l.startswith('MISS')]
say('   the shared check over %d edits of %d lists (the stores\' among them): exit %d, %d lines of misses' % (len(EDITS) + len(STORE), len(lists) + 1, rc, len(miss)))
failing = {}
for l in miss:
    m = re.match(r'MISS overlap in (\S+): (\S+) and (\S+)', l)
    if m:
        for i in (m.group(2), m.group(3)):
            failing.setdefault(i, []).append('overlaps in %s: %s and %s' % (m.group(1), m.group(2), m.group(3)))
        continue
    m = re.match(r'MISS (?:fields .* in )?[\'"]?([A-Za-z0-9_.-]+)[\'"]?:? ?(.*)', l)
    if m and m.group(1) in BYID:
        failing.setdefault(m.group(1), []).append(m.group(2)[:160])
    else:
        failing.setdefault('?', []).append(l[:200])

def by_hand(e):
    """An edit whose words a cure of steps 2 and 3 changed: both are laid where the edit keeps the cure's words."""
    t0 = SNAP.get(e['file'])
    if t0 is None or t0.count(e['old']) != 1:
        return None, 'its old words do not stand once in the stage 1 state either'
    a0 = t0.index(e['old']); b0 = a0 + len(e['old'])
    hit = []
    for c in LAID:
        if c['file'] != e['file']:
            continue
        i = t0.find(c['old'])
        while i >= 0:
            if i < b0 and i + len(c['old']) > a0:
                hit.append((c, i >= a0 and i + len(c['old']) <= b0))
            i = t0.find(c['old'], i + 1)
    if not hit:
        return None, 'no cure of steps 1 to 3 touches its words'
    names = ', '.join(sorted(set(c['id'] for c, _ in hit)))
    old, new = e['old'], e['new']
    for c, inside in hit:
        if not inside:
            return None, 'the cure %s reaches over the edge of its words' % c['id']
        if old.count(c['old']) != 1 or new.count(c['old']) != 1:
            return None, 'the edit rewrites the words that %s cured (%s)' % (c['id'], names)
        old = old.replace(c['old'], c['new']); new = new.replace(c['old'], c['new'])
    return (old, new), names

# Two edits whose words a cure of step 2 reaches over. The edit replaces the whole passage and its row owns
# the ruling (P2C-143 (b)), so the edit is laid whole over the cured words; the report says so for each.
HAND = {
    'LR497-11': dict(cure='C19-2',
        old_now="a mouse press counts as the keyboard's, so the caps show and no mouse icon is drawn; it changes at once when the player changes device; LR341; the mouse's part is LR490 (6)",
        tail='',
        why="laid by hand over the cure C19-2 (sheet item 19), which had put `LR341; the mouse's part is LR490 (6)` where the edit looks for the PROPOSAL of Nov 30, 2026. The edit replaces the whole passage and its rows (LR491, LR497) own the ruling, and LR490 (6) is itself changed by LR491, so the edit stands whole and the pointer to LR490 (6) leaves this line"),
    'LR506-09': dict(cure='C86-2',
        old_now="`BUY {item}?` (`menu.upgrades.buy_title`), plus coin,",
        tail=", plus coin,",
        why="laid by hand over the cure C86-2 (P2C-144 (k) 86), which had struck `keeping the exact name case`. The edit replaces the title itself and is laid whole; the struck words stand again only inside its bracket, as what stood until Nov 30, 2026"),
}
def by_hand_whole(e):
    h = HAND.get(e['id'])
    if not h:
        return None
    if not any(c['id'] == h['cure'] for c in LAID):
        return None
    if rd(e['file']).count(h['old_now']) != 1:
        return None
    return h['old_now'], e['new'] + h['tail'], h['why']

# Two edits that fill one cell: the note cell of `run.ctrl.lost_body` in game-plan/GAME-PLAN-text.md, TX-175 of the
# text tools builder and ST-019 of the store plan writer. The lead's answer of 11:53 AM MT, Dec 2, 2026 (point 2):
# "both notes, TX-175's first". TX-175 is laid whole as its list has it; ST-019's note is set after TX-175's note
# in the same cell, with a full stop and a blank between them (the join is the assembler's; the notes are the writers').
RULED_PAIR = ('TX-175', 'ST-019')
def ruled_pair():
    a, b = BYID.get(RULED_PAIR[0]), BYID.get(RULED_PAIR[1])
    want = ['overlaps in game-plan/GAME-PLAN-text.md: TX-175 and ST-019']
    if not a or not b or failing.get(RULED_PAIR[0]) != want or failing.get(RULED_PAIR[1]) != want:
        return None
    if not (a['old'].endswith(b['old']) and b['old'].endswith(' | |') and b['new'].startswith(b['old'][:-1]) and b['new'].endswith(' |') and a['new'].endswith(' |')):
        return None
    note_b = b['new'][len(b['old']) - 1:-2].strip(); note_a_row = a['new'][:-2].rstrip()
    if not note_b or note_a_row.endswith('.'):
        return None
    return a['new'], note_a_row + '. ' + note_b + ' |'
good = [e for e in EDITS if e['id'] not in failing]
good_store = [e for e in STORE if e['id'] not in failing]
rc2, out2 = shared_check(good, 'edits_step4.json', apply=True)
if rc2:
    say(out2[-2000:]); sys.exit('STOPPED: the edits that passed the shared check did not apply')
for l in out2.split('\n'):
    m = re.match(r'NOTE (\S+): counted as already in place', l)
    if m: BYID[m.group(1)]['_already'] = True
for e in good:
    led('4 lists', e['id'], 'already true' if e.get('_already') else 'laid', e['file'], '', e['_src'])
for e in EDITS:
    if e['id'] == RULED_PAIR[0] and ruled_pair():
        lay('4 lists', e['id'], e['file'], e['old'], e['new'], src=e['_src'], why="laid whole as its list has it, by the lead's answer of 11:53 AM MT, Dec 2, 2026 (point 2): both notes stand in the note cell of `run.ctrl.lost_body`, TX-175's first; the shared check had named it for its overlap with ST-019")
    elif e['id'] in failing:
        got, why = by_hand(e)
        if got:
            ok = lay('4 lists', e['id'], e['file'], got[0], got[1], src=e['_src'], why='laid by hand: the cure %s had changed the words it looks for, and both stand now' % why)
        elif by_hand_whole(e):
            o, n, w = by_hand_whole(e)
            lay('4 lists', e['id'], e['file'], o, n, src=e['_src'], why=w)
        else:
            led('4 lists', e['id'], 'for the lead', e['file'], 'the shared check: %s; %s' % (' / '.join(failing[e['id']])[:200], why), e['_src'])
say('   ' + ', '.join('%s %d' % (f, sum(1 for x in LEDGER if x['step'] == '4 lists' and x['fate'] == f)) for f in ('laid', 'already true', 'refused', 'for the lead')))

# =====================================================================================
# Step 5. The stores.
say('== step 5: the stores')
dst = ROOT / 'game-plan' / 'STORES.md'
shutil.copyfile(R7 / 'store_plan_writer' / 'STORES.md', dst)
st = dst.read_text(encoding='utf-8')
led('5 stores', 'STORES.md', 'laid', 'game-plan/STORES.md', 'a new file, %d lines, %d characters' % (st.count('\n'), len(st)), 'store_plan_writer/STORES.md')
# The pack pages' plan file, by the same writer (P2C-184 (o)); laid with the store plan.
PACKS_SRC = R7 / 'store_plan_writer' / 'PACKS.md'
if PACKS_SRC.is_file():
    shutil.copyfile(PACKS_SRC, ROOT / 'game-plan' / 'PACKS.md')
    pk = (ROOT / 'game-plan' / 'PACKS.md').read_text(encoding='utf-8')
    led('5 stores', 'PACKS.md', 'laid', 'game-plan/PACKS.md', 'a new file, %d lines, %d characters' % (pk.count('\n'), len(pk)), 'store_plan_writer/PACKS.md')
elif not __import__('os').environ.get('DK_TRIAL'):
    say('   MISS game-plan/PACKS.md: store_plan_writer/PACKS.md is not among the inputs; nothing is laid')
    led('5 stores', 'PACKS.md', 'for the lead', 'game-plan/PACKS.md', 'store_plan_writer/PACKS.md is not among the inputs; nothing is laid', 'store_plan_writer/PACKS.md')
rc3, out3 = shared_check(good_store, 'edits_step5.json', apply=True)
if rc3:
    say(out3[-2000:]); sys.exit('STOPPED: the store edits that passed the shared check did not apply')
for l in out3.split('\n'):
    m = re.match(r'NOTE (\S+): counted as already in place', l)
    if m: BYID[m.group(1)]['_already'] = True
for e in STORE:
    if e['id'] == RULED_PAIR[1] and ruled_pair():
        o, n = ruled_pair()
        lay('5 stores', e['id'], e['file'], o, n, src=e['_src'], why="laid by hand after TX-175, by the lead's answer of 11:53 AM MT, Dec 2, 2026 (point 2): its note stands in the same cell after TX-175's note, a full stop and a blank between them (the join is the assembler's)")
    elif e['id'] in failing:
        got, why = by_hand(e)
        if got:
            lay('5 stores', e['id'], e['file'], got[0], got[1], src=e['_src'], why='laid by hand: the cure %s had changed the words it looks for, and both stand now' % why)
        else:
            led('5 stores', e['id'], 'for the lead', e['file'], 'the shared check: %s; %s' % (' / '.join(failing[e['id']])[:200], why), e['_src'])
    else:
        led('5 stores', e['id'], 'already true' if e.get('_already') else 'laid', e['file'], '', e['_src'])
if '?' in failing:
    for x in failing['?']:
        led('4 lists', 'shared check', 'for the lead', '', x, 'lead/integrate3/check_edits.py')
say('   ' + ', '.join('%s %d' % (f, sum(1 for x in LEDGER if x['step'] == '5 stores' and x['fate'] == f)) for f in ('laid', 'already true', 'refused', 'for the lead')))

# =====================================================================================
# Step 6. The pointers and the sentence of P2C-144 (o).
say('== step 6: the pointers of P2C-144 (o)')
for p in D['pointers']:
    if 'after_edit' in p:
        e = BYID.get(p['after_edit'])
        if e is None:
            led('6 pointers', p['id'], 'refused', p['file'], 'the edit %s is in no list any more' % p['after_edit'], p['src']); continue
        base = e['new']
        if 'before_end' in p:
            if not base.endswith(p['before_end']):
                led('6 pointers', p['id'], 'refused', p['file'], 'the new words of %s do not end as a table row does' % p['after_edit'], p['src']); continue
            body = base[:-len(p['before_end'])]
            new = body + ('' if body.rstrip().endswith('.') else '.') + p['add'] + p['before_end']
        else:
            tail = base[len(base.rstrip('\n')):]
            new = base.rstrip('\n') + p['add'] + tail
        lay('6 pointers', p['id'], p['file'], base, new, src=p['src'], why='after the words of ' + p['after_edit'])
    else:
        old = '| Computer | 300 | 450 |\n\n'
        lay('6 pointers', p['id'], p['file'], old, old + p['add'] + '\n\n', src=p['src'], why='one paragraph under the caps table')

# Item 71 (P2C-144 (g)): the two action names in the settings file. LR504 (P2C-85 (e)) rules that the line
# changes with the two keys; no edit list holds it, so it is laid here, after the lists, if it still stands.
lay('6 pointers', 'C71', 'game-plan/GAME-PLAN-settings.md', 'Turn Plinth Left, Turn Plinth Right, Open Settings.', 'Turn Knight Left, Turn Knight Right, Open Settings.',
    src='P2C-144 71; LR504 (P2C-85 (e))', why='the line of the remappable actions (line 234 at the commit of the rows) wrote `Turn Plinth Left, Turn Plinth Right`; LR504 rules that it changes with the two keys, and no edit list holds the change')
# What the sheet asks the assembler to look at (item 71).
st = rd('game-plan/GAME-PLAN-settings.md')
look = []
for i, l in enumerate(st.split('\n'), 1):
    for nm in ('Turn Plinth Left', 'Turn Plinth Right', 'Turn Knight Left', 'Turn Knight Right'):
        if nm in l: look.append((i, nm))

# =====================================================================================
# Step 7. The plan record integrator's second list, last of all the lists (P2C-174 (f)). It is built on the
# assembled copy, so it is checked and laid on the worktree as the steps before it left it.
say('== step 7: the plan record integrator\'s second list')
rec2p = R7 / 'plan_record_integrator' / 'close' / 'edits.json'
REC2 = []
if not rec2p.is_file():
    say('   the list is not there yet (plan_record_integrator/close/edits.json); nothing is laid')
else:
    REC2 = [dict(e, _src='plan_record_integrator/close/edits.json') for e in json.load(open(rec2p, encoding='utf-8'))]
    rc7, out7 = shared_check(REC2, 'edits_step7.json')
    bad7 = {}
    for l in out7.split('\n'):
        if l.startswith('MISS'):
            m = re.match(r'MISS (?:fields .* in )?[\'"]?([A-Za-z0-9_.-]+)[\'"]?:? ?(.*)', l)
            bad7.setdefault(m.group(1) if m and any(e['id'] == m.group(1) for e in REC2) else '?', []).append(l[:200])
            if re.match(r'MISS overlap in (\S+): (\S+) and (\S+)', l):
                mm = re.match(r'MISS overlap in (\S+): (\S+) and (\S+)', l)
                bad7.setdefault(mm.group(2), []).append(l[:200]); bad7.setdefault(mm.group(3), []).append(l[:200])
    good7 = [e for e in REC2 if e['id'] not in bad7]
    rc8, out8 = shared_check(good7, 'edits_step7.json', apply=True)
    if rc8:
        say(out8[-2000:]); sys.exit('STOPPED: the plan record\'s second list did not apply')
    already7 = set(re.findall(r'NOTE (\S+): counted as already in place', out8))
    for e in REC2:
        if e['id'] in bad7:
            led('7 record 2', e['id'], 'for the lead', e['file'], 'the shared check: ' + ' / '.join(bad7[e['id']])[:300], e['_src'])
        else:
            led('7 record 2', e['id'], 'already true' if e['id'] in already7 else 'laid', e['file'], '', e['_src'])
    for x in bad7.get('?', []):
        led('7 record 2', 'shared check', 'for the lead', '', x, 'lead/integrate3/check_edits.py')
    say('   ' + ', '.join('%s %d' % (f, sum(1 for x in LEDGER if x['step'] == '7 record 2' and x['fate'] == f)) for f in ('laid', 'already true', 'refused', 'for the lead')))

# ---------- the records of the run
counts = {}
for x in LEDGER:
    counts.setdefault(x['step'], {}).setdefault(x['fate'], 0)
    counts[x['step']][x['fate']] += 1
json.dump(dict(ledger=LEDGER, counts=counts, rows=ROWSTATE, settings_names=look, notes=NOTES_OUT,
               lists={s: len(es) for s, es in lists}, store=len(STORE), record=len(rec), record2=len(REC2)),
          open(OUT / 'ledger2.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
say('== fates by step')
for s in sorted(counts):
    say('   %-16s %s' % (s, ', '.join('%s %d' % (f, n) for f, n in sorted(counts[s].items()))))
ugly = [x for x in LEDGER if x['fate'] in ('refused', 'for the lead')]
say('== refused or for the lead: %d' % len(ugly))
for x in ugly:
    say('   [%s] %s %s: %s | %s' % (x['step'], x['id'], x['fate'], x['where'], x['why'][:230]))
