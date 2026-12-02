"""Writes list/text_file_edits_r6.md: the exact lines to add to game-plan/GAME-PLAN-text.md for the keys that
RULINGS-6 created, as ruled on in RULINGS-7 Part A, TX1 to TX6 (lead, Nov 30, 2026). The keys, words, rooms and
rows are read from strings.ruled_new(), the retired keys from strings.retired(); nothing is typed here a second time.

    python3 -B -m dk.tests.text_file_edits_r6            write the list
    python3 -B -m dk.tests.text_file_edits_r6 --prove    also add the lines to a copy of the text file in a temporary
                                                         folder, run the plan's check_text.py and check_text_real.py
                                                         on the copy, write what they say into the list, delete the copy

It never writes in the plan. Exit 1 if a key to go after is not in the file, or (with --prove) if a check fails
on the copy that holds the rows with a room.
"""
import os, re, shutil, subprocess, sys, tempfile
from dk import strings, measure

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REPO = strings.REPO
REL = 'game-plan/GAME-PLAN-text.md'
F = os.path.join(REPO, REL)
OUTFILE = os.path.join(ROOT, 'list', 'text_file_edits_r6.md')
OWED = 'ROOM OWED'
COV_OLD = '| SCREENS-menus Copy: Settings | `menu.settings.`, `menu.glyph.` |'
COV_NEW = '| SCREENS-menus Copy: Settings | `menu.settings.`, `menu.remap.`, `menu.glyph.` |'


def now():
    return subprocess.run(['date', '+%-I:%M %p MT, %b %-d, %Y'], env=dict(os.environ, TZ='America/Boise'), capture_output=True, text=True).stdout.strip()


def commit():
    r = subprocess.run(['git', '-C', REPO, 'rev-parse', '--short=8', 'HEAD'], capture_output=True, text=True)
    return r.stdout.strip() or 'UNKNOWN'


def status_and_note(row):
    """'M24 (LR401); the key's last part ...' -> ('PROPOSAL (RULINGS-6 M24, LR401)', 'the key's last part ...')"""
    if row.startswith('RULINGS-'): return 'PROPOSAL (%s)' % row, ''
    m = re.match(r'(\w+) \((in )?(LR\d+)\)(.*)$', row)
    if not m: return 'PROPOSAL (RULINGS-6 %s)' % row, ''
    return 'PROPOSAL (RULINGS-6 %s, %s%s)' % (m.group(1), 'in ' if m.group(2) else '', m.group(3)), m.group(4).lstrip('; ').strip()


def line_for(r, room_text=None):
    st, note = status_and_note(r['row'])
    what = re.sub(r'[;.]? ?[Tt]he row gives no room\.?', '', r['what'] or '').strip()
    if note: what = (what.rstrip('.') + '. ' if what else '') + note[0].upper() + note[1:]
    room = '%d/%d/%d' % r['room'] if r['room'] else (room_text if room_text is not None else OWED)
    return noted_old('| `%s` | `%s` | %s | %s | %s |' % (r['key'], r['text'], st, room, what.replace('|', '/')))


# RULINGS-G2 P2C-94 (a) (6:41 AM MT, Dec 1, 2026): a string's fit is judged by the real measure (check_text_real).
# Where the old length model of check_text.py refuses a string that the real measure passes, the row's last cell
# says so with the real widths, as the text file's line 528 does, and the proof stands on the gate, with the old
# model's refusals on a line of their own.
OLD_NOTES = {}          # key -> the sentence for the last cell of its row; filled by note_refusals() from a run of the gate
OLD_MARK = 'old length model'
FIT_ERR = re.compile(r': \d+ lines at \d+ chars a line, room ')          # a fit refusal among the old check's errors


def old_refusals(outdir):
    """The rows the old length model refuses and the real measure passes, read from the gate's own list of its run
    (check_text_diff.md in outdir). -> [dict], or None where the list is not there."""
    try: t = open(os.path.join(outdir, 'check_text_diff.md'), encoding='utf-8').read()
    except OSError: return None
    m = re.search(r'^## Old says it does not fit, the real measure says it does: (\d+)\n(.*?)(?=^## |\Z)', t, re.M | re.S)
    if not m: return None
    out = []
    for l in m.group(2).split('\n'):
        c = re.match(r'^\| (.*?) \| `(.+?)` \| ([\d.]+)/([\d.]+)/(\d+) \| `(.*)` \| (\d+) at (\d+) \((\d+)\) \| (\d+), ([\d.]+), (\w+) \|$', l)
        if c: out.append(dict(where=c.group(1), key=c.group(2), room=(float(c.group(3)), float(c.group(4)), int(c.group(5))), words=c.group(6), old_n=int(c.group(7)), cpl=int(c.group(8)),
                              longest=int(c.group(9)), new_n=int(c.group(10)), wide=float(c.group(11)), style=c.group(12)))
    assert len(out) == int(m.group(1)), 'check_text_diff.md: %s rows said, %d read' % (m.group(1), len(out))
    return out


def old_note(d):
    """The sentence for a row's last cell."""
    pl = lambda n: '' if n == 1 else 's'
    return ('The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds %d characters at %g pt; it makes %d line%s of these words, the longest of %d characters, for a room of %d line%s), '
            'the real measure passes it (%d line%s, the widest %.1f pt in %s), and the fit is judged by `dk/tests/check_text_real.py` (RULINGS-G2 P2C-94 (a)).'
            % (d['cpl'], d['room'][1], d['old_n'], pl(d['old_n']), d['longest'], d['room'][2], pl(d['room'][2]), d['new_n'], pl(d['new_n']), d['wide'], measure.face_of(d['style'])))


def old_said(d):
    """One refusal, for the proof's own line."""
    return ('`%s` in %g/%g/%d (`%s`): the old model makes %d line%s at %d characters a line, the longest of %d; the real measure %d line%s, the widest %.1f pt in `%s`'
            % (d['key'], d['room'][0], d['room'][1], d['room'][2], d['words'], d['old_n'], '' if d['old_n'] == 1 else 's', d['cpl'], d['longest'], d['new_n'], '' if d['new_n'] == 1 else 's', d['wide'], d['style']))


def noted_old(row):
    """A table row with the sentence of P2C-94 (a) at the end of its last cell, where the old model refuses its key
    (OLD_NOTES) and the cell does not say so yet."""
    m = re.match(r'^\| `([^`]+)` \|', row or '')
    if not m or m.group(1) not in OLD_NOTES or OLD_MARK in row: return row
    body = row.rstrip(); body = body[:-1].rstrip() if body.endswith('|') else body
    return body + ('' if body.endswith(('|', '.')) else '.') + ' ' + OLD_NOTES[m.group(1)] + ' |'


def gate_refusals(newtext):
    """Run the gate (check_text_real) on a copy of the plan that holds newtext. -> the rows the old model refuses
    and the real measure passes (old_refusals), or None."""
    tmp = tempfile.mkdtemp(prefix='dk_edits_')
    try:
        gp = os.path.join(tmp, 'game-plan'); os.makedirs(os.path.join(gp, 'model')); os.makedirs(os.path.join(tmp, 'out'))
        for f in os.listdir(REPO):
            if f not in ('game-plan', '.git'): os.symlink(os.path.join(REPO, f), os.path.join(tmp, f))
        for f in os.listdir(os.path.join(REPO, 'game-plan')):
            if f not in ('model', 'GAME-PLAN-text.md'): os.symlink(os.path.join(REPO, 'game-plan', f), os.path.join(gp, f))
        with open(os.path.join(gp, 'GAME-PLAN-text.md'), 'w', encoding='utf-8') as fh: fh.write(newtext)
        for f in ('check_text.py', 'check_catalogue.py'): shutil.copy(os.path.join(REPO, 'game-plan', 'model', f), os.path.join(gp, 'model', f))
        subprocess.run([sys.executable, '-B', '-m', 'dk.tests.check_text_real'], cwd=ROOT, capture_output=True, text=True, env=dict(os.environ, DK_REPO=tmp, DK_CHECK_OUT=os.path.join(tmp, 'out')))
        return old_refusals(os.path.join(tmp, 'out'))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def note_refusals(newtext):
    """Fill OLD_NOTES from a run of the gate on newtext. -> the refusals."""
    ref = gate_refusals(newtext) or []
    for d in ref:
        if d['where'].startswith('line '): OLD_NOTES[d['key']] = old_note(d)
    return ref


def rows_noted(newtext, ref):
    """-> (the refusals that are rows of a key, those of them whose row in newtext says so in its last cell)"""
    ls = newtext.split('\n'); keyed = [d for d in ref if d['where'].startswith('line ')]
    return keyed, [d for d in keyed if any(l.startswith('| `%s` |' % d['key']) and OLD_MARK in l for l in ls)]


def plan():
    """-> [dict(r, line (file line the row goes after), anchor (key in the file that line holds), section)], in
    the order the rows are to stand."""
    src = open(F, encoding='utf-8').read().split('\n')
    at = {}; sec = {}; cur = ''
    for n, l in enumerate(src, 1):
        if l.startswith('## ') or l.startswith('### '): cur = l.lstrip('# ').strip()
        m = re.match(r'\| `([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)` \|', l)
        if m: at[m.group(1)] = n; sec[m.group(1)] = cur
    new = {r['key']: r for r in strings.ruled_new() if not r['in_file'] and not r['row'].startswith('RULINGS-G2')}      # the keys of RULINGS-G2 Part 2 are in list/text_file_edits_g2.md (dk.tests.text_file_edits_g2)
    out = []
    for r in new.values():
        a = r['after']; hops = 0
        while a in new and hops < 99: a = new[a]['after']; hops += 1          # a row may go after another new row
        if a not in at: raise SystemExit('MISS  %s: the key it goes after, %s, is not in %s' % (r['key'], a, REL))
        out.append(dict(r=r, line=at[a], anchor=a, section=sec[a]))
    return src, out


def added(src, rows, room_text=None, cover=False, retire=False):
    """The text of the file with the rows added (from the bottom up, each group in its order); with retire, the
    rows of the retired keys taken out."""
    out = list(src); groups = {}
    for p in rows: groups.setdefault(p['line'], []).append(p)
    for ln in sorted(groups, reverse=True):
        out[ln:ln] = [line_for(p['r'], room_text) for p in groups[ln]]
    if retire:
        ret = {k: v for k, v in strings.retired().items() if v['use']}          # the keys another key takes the place of (RULINGS-7 TX4); a key with none in its place is the G2 list's
        gone = tuple('| `%s` |' % k for k in ret); n0 = len(out)
        out = [l for l in out if not l.startswith(gone)]; assert n0 - len(out) == len([k for k, v in ret.items() if v['line']]), 'a retired row is not where the list says'
    if cover:
        assert sum(1 for l in out if l == COV_OLD) == 1, 'the coverage row is not as listed'
        out = [COV_NEW if l == COV_OLD else l for l in out]
    return '\n'.join(out)


def _errs(out):
    """The error lines under the ERRORS line of a check's output, without their line numbers."""
    m = re.search(r'^ERRORS:[^\n]*\n(.*)$', out, re.M | re.S)
    return [re.sub(r'^- (line \d+ )?', '', x).strip() for x in (m.group(1).split('\n') if m else []) if x.startswith('- ')]


def run_checks(newtext, want_keys, base=()):
    """Run the plan's check_text.py and check_text_real.py on a copy of the plan that holds newtext.
    -> (lines for the list, ok)"""
    tmp = tempfile.mkdtemp(prefix='dk_edits_'); res = []; ok = True
    try:
        gp = os.path.join(tmp, 'game-plan'); os.makedirs(os.path.join(gp, 'model')); os.makedirs(os.path.join(tmp, 'out'))
        for f in os.listdir(REPO):
            if f not in ('game-plan', '.git'): os.symlink(os.path.join(REPO, f), os.path.join(tmp, f))
        for f in os.listdir(os.path.join(REPO, 'game-plan')):
            if f not in ('model', 'GAME-PLAN-text.md'): os.symlink(os.path.join(REPO, 'game-plan', f), os.path.join(gp, f))
        with open(os.path.join(gp, 'GAME-PLAN-text.md'), 'w', encoding='utf-8') as fh: fh.write(newtext)
        for f in ('check_text.py', 'check_catalogue.py'): shutil.copy(os.path.join(REPO, 'game-plan', 'model', f), os.path.join(gp, 'model', f))
        env = dict(os.environ, DK_REPO=tmp, DK_CHECK_OUT=os.path.join(tmp, 'out'))
        r = subprocess.run([sys.executable, '-B', '-m', 'dk.tests.check_text_real'], cwd=ROOT, capture_output=True, text=True, env=env)
        e = re.findall(r'^ERRORS:.*$', r.stdout, re.M); c = re.findall(r'^Keys with text:.*$', r.stdout, re.M); ok &= r.returncode == 0
        errs = _errs(r.stdout)
        res.append('- The gate, `python3 -B -m dk.tests.check_text_real` (the plan\'s check, widths in the real typefaces; a string\'s fit is judged by it, RULINGS-G2 P2C-94 (a)): exit %d, `%s`, `%s`.' % (r.returncode, e[-1] if e else 'no ERRORS line', c[0] if c else 'no count line')
                   + ''.join(' `%s`.' % x[:200] for x in errs[:4]))
        ref = old_refusals(os.path.join(tmp, 'out')); keyed, said = rows_noted(newtext, ref or []); ok &= ref is not None and len(said) == len(keyed)
        res.append('- The old length model\'s refusals (an estimate, the first gate and not the last: text file line 27; not the gate), MEASURED in the same run of the gate, which carries the model over unchanged: %s'
                   % ('not read.' if ref is None else 'none.' if not ref else 'it refuses %d string%s that the real measure passes: %s. %d of the %d rows say so in their last cell.' % (len(ref), '' if len(ref) == 1 else 's', '; '.join(old_said(d) for d in ref), len(said), len(keyed))))
        r = subprocess.run([sys.executable, '-B', 'game-plan/model/check_text.py'], cwd=tmp, capture_output=True, text=True)
        e = re.findall(r'^ERRORS:.*$', r.stdout, re.M); c = re.findall(r'^Keys with text:.*$', r.stdout, re.M)
        errs = _errs(r.stdout); fresh = [x for x in errs if x not in base]; other = [x for x in fresh if not FIT_ERR.search(x)]; ok &= not other and bool(e)
        res.append('- `python3 game-plan/model/check_text.py` itself (the plan\'s old check, unchanged; a record, not the gate): exit %d, `%s`, `%s`. ' % (r.returncode, e[-1] if e else 'no ERRORS line', c[0] if c else 'no count line')
                   + 'Its errors on the file as it stands, with no line added: %s. New on the copy: %d refusal%s of its length model (the line above), and errors of any other kind: %s.'
                   % ('; '.join('`%s`' % x for x in base) or 'none', len(fresh) - len(other), '' if len(fresh) - len(other) == 1 else 's', '; '.join('`%s`' % x[:160] for x in other[:3]) + (' and %d more' % (len(other) - 3) if len(other) > 3 else '') if other else 'none'))
        code = ('import json\nfrom dk import strings\nrn = strings.ruled_new()\n'
                'print(json.dumps(dict(keys=len(strings.keys()), problems=[list(p[1:]) for p in strings.problems()], '
                'held=[r["key"] for r in rn if r["in_file"]], same=[r["key"] for r in rn if r["in_file"] and r["file_text"] == r["text"] '
                'and (not r["room"] or strings.get(r["key"])["room"] == tuple(r["room"]))])))')
        r = subprocess.run([sys.executable, '-B', '-c', code], cwd=ROOT, capture_output=True, text=True, env=env)
        import json
        try:
            d = json.loads(r.stdout.strip().split('\n')[-1])
            held = [k for k in d['held'] if k in want_keys]; same = [k for k in d['same'] if k in want_keys]
            res.append('- `dk/strings.py` reading the copy: %d keys; %d of the %d added rows are read from the file, %d with the ruling\'s words (and its room, where it gives one); rows it could not parse: %d%s.'
                       % (d['keys'], len(held), len(want_keys), len(same), len(d['problems']), ('' if not d['problems'] else ' (the first: line %s, %s)' % (d['problems'][0][0], d['problems'][0][1]))))
            ok &= len(same) == len(want_keys)
            res_ok_words = len(same)
        except Exception as ex:
            res.append('- `dk/strings.py` reading the copy: not read (%s).' % (r.stderr.strip().split('\n')[-1] if r.stderr.strip() else ex)); ok = False; res_ok_words = 0
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return res, ok, res_ok_words


def _old_check_as_it_stands():
    """The output of the plan's old check_text.py on the text file with no line added (run on a copy, so that
    nothing is written in the plan)."""
    tmp = tempfile.mkdtemp(prefix='dk_edits_')
    try:
        gp = os.path.join(tmp, 'game-plan'); os.makedirs(os.path.join(gp, 'model'))
        for f in os.listdir(REPO):
            if f not in ('game-plan', '.git'): os.symlink(os.path.join(REPO, f), os.path.join(tmp, f))
        for f in os.listdir(os.path.join(REPO, 'game-plan')):
            if f != 'model': os.symlink(os.path.join(REPO, 'game-plan', f), os.path.join(gp, f))
        for f in ('check_text.py', 'check_catalogue.py'): shutil.copy(os.path.join(REPO, 'game-plan', 'model', f), os.path.join(gp, 'model', f))
        return subprocess.run([sys.executable, '-B', 'game-plan/model/check_text.py'], cwd=tmp, capture_output=True, text=True).stdout
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def widths(r):
    """Width of the words (placeholders at their widest) at 16 pt, at Text size 100 / 125 / 150%."""
    t = strings.longest(r['key']); st = measure.style_for(t, 16, r['text'], key=r['key'])
    return st, '/'.join('%.0f' % measure.width(t, st, measure.size_at(st, 16, s)) for s in (1, 1.25, 1.5))


def main(argv):
    prove = '--prove' in argv
    src, rows = plan()
    with_room = [p for p in rows if not p['r']['tx6']]; no_room = [p for p in rows if p['r']['tx6']]          # tx6: the ruling row gave no room; RULINGS-G2 P2C-61 (e) ruled one
    m26 = [p for p in rows if p['r']['row'].startswith('M26a')]
    note_refusals(added(src, with_room))          # P2C-94 (a): a row the old model refuses says so, with or without --prove
    o = []
    o.append('# Lines to add to `%s` for the keys RULINGS-6 created, as ruled in RULINGS-7 (TX1 to TX6)' % REL)
    o.append('')
    o.append('Written %s by `python3 -B -m dk.tests.text_file_edits_r6%s` (text tools builder). The keys, words, rooms and ruling rows are read from `strings.ruled_new()` in `dk/strings.py`, which holds them letter for letter from `dk_decisions/round7/lead/RULINGS-6.md` and `RULINGS-7.md`. Line numbers are those of the plan clone at commit `%s` (%d lines). Nothing here is applied: the clone is read only for me.'
             % (now(), ' --prove' if prove else '', commit(), len(src) - (1 if src[-1] == '' else 0)))
    o.append('')
    o.append('Counts, MEASURED by this script: %d new keys (%d `run.`, %d `menu.`); %d have a room in their ruling row (Part A); %d had none and got one by RULINGS-G2 P2C-61 (e): those rows are in `list/text_file_edits_g2.md`, section C, and not here (Part B); %d of those are the rows of M26a, which stays (RULINGS-G2 P2C-67 (e)).'
             % (len(rows), sum(1 for p in rows if p['r']['key'].startswith('run.')), sum(1 for p in rows if p['r']['key'].startswith('menu.')), len(with_room), len(no_room), len(m26)))
    o.append('')
    o.append('How to apply: for each block, paste its lines, in order, directly after the named line. Work from the bottom of the file up, or by the key named, so the line numbers hold. Each line is a full table row in the file\'s form: key, text, status, room, fills. Every status is `PROPOSAL (RULINGS-6 row, LR number)` or `PROPOSAL (RULINGS-7 TXn ...)`, the mark that the key is new by that ruling. Part A may go in now. Part B and the two edits of Part C wait for their rooms (RULINGS-7 TX6).')
    o.append('')

    def blocks(part):
        seen = []
        for p in part:
            if p['line'] not in seen: seen.append(p['line'])
        for ln in seen:
            g = [p for p in part if p['line'] == ln]
            o.append('Section `%s`. After line %d, the row of `%s`:' % (g[0]['section'], ln, g[0]['anchor']))
            o.append('')
            o.append('```')
            for p in g: o.append(line_for(p['r']))
            o.append('```')
            o.append('')

    o.append('## Part A. Rows whose ruling gives a room (%d): ready to apply' % len(with_room))
    o.append('')
    blocks(with_room)
    o.append('MEASURED fit of these %d in their rooms (lines used at Text size 100 / 125 / 150%%; `dk.measure`, the real typefaces; judged by the rule of `list/text_fit.md`, the same as `--fit-all`):' % len(with_room))
    o.append('')
    o.append('| Key | Room | Style | Lines at 100 / 125 / 150% | Lines of the room | Grows | Judged |')
    o.append('|---|---|---|---|---|---|---|')
    for p in with_room:
        r = p['r']; w, size, n = r['room']; t = strings.longest(r['key']); st = measure.style_for(t, size, r['text'], key=r['key'])
        grows = measure.scales(st) if callable(getattr(measure, 'scales', None)) else None
        ls = [len(measure.line_widths(t, st, measure.size_at(st, size, s), w)) for s in (1, 1.25, 1.5)]
        # the rule of the fit list (list/text_fit.md line 13; T1 (2)): at 100% no line beyond the room; at 125% and 150% a key that grows may take one line more
        miss = ls[0] > n or any(x > n + (1 if grows else 0) for x in ls[1:]); more = not miss and any(x == n + 1 for x in ls[1:])
        judged = 'MISS' if miss else ('one line more at %s (allowed, T1 (2); the layout must give the height)' % ' and '.join(z for z, x in zip(('125%', '150%'), ls[1:]) if x == n + 1) if more else 'fits')
        o.append('| `%s` | %d/%d/%d | `%s` | %s | %d | %s | %s |' % (r['key'], w, size, n, st, '/'.join(map(str, ls)), n, 'yes' if grows else 'no', judged))
    o.append('')
    o.append('## Part B. Rows whose ruling gave no room (%d): moved to `list/text_file_edits_g2.md`' % len(no_room))
    o.append('')
    o.append('STATED `dk_decisions/round7/lead/g2/part2/PART2-CORRECTIONS-2.md` P2C-61 (e): the lead ruled the rooms that RULINGS-7 TX6 left open. The %d rows, each with its room, and the two edits that go in with them (the two retired rows of RULINGS-7 TX4 come out; the coverage row gains `menu.remap.`) are in section C of `list/text_file_edits_g2.md`, the one list the text file integrator takes. They are not listed here a second time. The keys: %s.'
             % (len(no_room), ', '.join('`%s`' % p['r']['key'] for p in no_room)))
    o.append('')
    o.append('What the lead ruled (STATED `dk_decisions/round7/lead/RULINGS-7.md`, Part A):')
    o.append('')
    o.append('- TX1. M19 named the wrong key. `menu.settings.save_status` stays the row\'s label `Save status` (line %s); `Saved in this browser` takes `menu.settings.save_browser`, beside `menu.settings.save_ok` (line %s).' % (strings.get('menu.settings.save_status')['line'], strings.get('menu.settings.save_ok')['line']))
    o.append('- TX2. `menu.remap.primary` `Primary` and `menu.remap.secondary` `Secondary` are confirmed.')
    o.append('- TX3. The 17 action keys stand as named, `menu.remap.move_up` to `menu.remap.open_settings`; words STATED `game-plan/GAME-PLAN-settings.md` line 234, but for two: `menu.remap.turn_plinth_left` reads `Turn Knight Left` and `menu.remap.turn_plinth_right` reads `Turn Knight Right` (STATED `RULINGS-G2.md` P2C-85 (e); the key names stay, and line 234 changes with them).')
    o.append('- TX4. `menu.remap.reset` and `menu.remap.capture` are the Remap view\'s keys; `menu.settings.key_bindings.reset` and `menu.settings.key_bindings.prompt` are retired in the same edit.')
    o.append('- TX5. `menu.map.enter` `ENTER`, room 132/16/1 as `menu.land.start`: the land\'s action in the World Map\'s land tip (RULINGS-6 M37). It is in Part A. MEASURED: `ENTER` is %.1f pt wide at 16 pt in `button_on_gold`.' % measure.width('ENTER', 'button_on_gold', 16))
    o.append('- TX6. The %d rooms come from the Settings and Remap keys layouts; ruled in RULINGS-G2 P2C-61 (e).' % len(no_room))
    o.append('')
    ok = True
    if prove:
        o.append('## Part D. Proof on a copy (MEASURED %s, by this script)' % now())
        o.append('')
        o.append('The copy is a temporary folder that links every plan file and holds its own `GAME-PLAN-text.md` with the lines added. It was deleted after the run.')
        o.append('')
        o.append('Copy 1: the %d rows of Part A added.' % len(with_room))
        o.append('')
        base = _errs(_old_check_as_it_stands())
        res, ok1, _ = run_checks(added(src, with_room), {p['r']['key'] for p in with_room}, base); o += res; ok &= ok1
        o.append('')
        o.append('Result: %s' % ('PASS on the gate (`check_text_real`, the real measure; RULINGS-G2 P2C-94 (a)). The old check adds no error but the refusals of its length model, each on the line above with the real widths and noted in its row, and `dk/strings.py` reads every added row with the ruling\'s words and room. The proof with the %d rows of Part B is in `list/text_file_edits_g2.md`, section E.' % len(no_room) if ok else 'a check failed; see the lines above.'))
        o.append('')
    with open(OUTFILE, 'w', encoding='utf-8') as fh: fh.write('\n'.join(o))
    print('%d new keys: %d with a room in their ruling row, %d with a room by P2C-61 (e), listed in text_file_edits_g2.md (%d of M26a, which stays); wrote %s%s' % (len(rows), len(with_room), len(no_room), len(m26), OUTFILE, '' if not prove else '; proof ' + ('ok' if ok else 'FAILED')))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
