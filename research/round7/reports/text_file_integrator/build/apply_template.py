#!/usr/bin/env python3
"""Second integration, text_file_integrator: the text file, the exact rules, the Fae Glamour moment.

    python3 apply.py --root <copy of the repo>               apply
    python3 apply.py --root <copy of the repo> --check-only  change nothing, print what it would do
    python3 apply.py --root <base copy> --docs               also write EDITS.md beside this script
                                                             (the root must be a copy with no edit applied)

Rules it keeps (COMMON.md of the second integration):
  - An edit is applied only if its `old` stands exactly once in its file. If any `old` stands 0 times or
    more than once, nothing is changed in any file, the edit is printed and the exit code is 1.
  - All edits of all files are checked against the files as they are, then applied. No two `old`s overlap.
  - Run again, it sees every `new` in place and every `old` gone, changes nothing, says so, exit code 0.
    An insert repeats its `old` inside its `new`; there `gone` means: `old` stands only inside `new`.
  - A copy with some edits in place and others not is refused: nothing changed, exit code 1.
  - One line per file: edits applied, lines before and after.
It writes edits.json (this list) beside itself on every run. Python 3 standard library only.
"""
import argparse
import json
import os
import sys

EDITS = []  # @@EDITS@@

HERE = os.path.dirname(os.path.abspath(__file__))


def read(path):
    with open(path, encoding='utf-8', newline='') as f:
        return f.read()


def lines(t):
    return t.count('\n') + (0 if t.endswith('\n') or not t else 1)


def show(e, why):
    print('REFUSED %s (%s) in %s: %s' % (e['id'], e['ruling'], e['file'], why))
    print('  note: ' + e['note'])
    print('  old:  ' + repr(e['old']))
    print('  new:  ' + repr(e['new']))


def state(t, e):
    """'todo', 'done', or a sentence saying what is wrong."""
    n_old, n_new = t.count(e['old']), t.count(e['new'])
    inside = e['new'].count(e['old'])
    if n_new == 1 and n_old == inside:
        return 'done'
    if n_new == 0 and n_old == 1:
        return 'todo'
    if n_new == 0:
        return 'old stands %d times, not once' % n_old
    return 'new stands %d times and old %d times (old stands %d times inside new)' % (n_new, n_old, inside)


def cut(s, n):
    s = s.replace('\n', ' [newline] ').replace('|', '\\|')
    return s if len(s) <= n else s[:n] + ' ...'


def docs(root, texts):
    out = ['# The edits of text_file_integrator', '',
           'Written by `apply.py --docs` from its own list, against the base copy. Lines are lines of the base copy '
           '(origin/main as the lead gave it). `old` shows its first 160 letters and `new` its first 240. Where the two '
           'begin alike over more than 40 letters, the common beginning is cut and marked `[same N letters]`, so that what '
           'is shown is what differs; an insert repeats its `old`, so its `new` shows the added rows. `[newline]` '
           'stands for a line end. The whole strings are in `edits.json`.', '',
           'The ids of the first pass are kept. A11 and B07 to B16 came with the lead\'s answers (integrate2/LEAD-ANSWERS.md, '
           'block A4, and block A5 point 6), so the B ids do not run in the order of the file; the base line of each row tells where it stands. '
           'A01, A03, A06 and B01 changed with the same answers. A05 changed with the lead\'s small ruling N3 (integrate2/NEW-SMALL-RULINGS.md): '
           'it now also adds the row of `menu.save.unreadable` and changes the fills cell of `menu.save.incompatible`.', '',
           '| id | ruling | file and base line | old | new |', '|---|---|---|---|---|']
    for e in EDITS:
        t = texts[e['file']]
        line = t[:t.index(e['old'])].count('\n') + 1
        k = 0
        while k < len(e['old']) and k < len(e['new']) and e['old'][k] == e['new'][k]:
            k += 1
        if k > 40:
            k = max(e['old'].rfind(' ', 0, k - 12), 0) if k < len(e['old']) else k
            o = '[same %d letters] ' % k + cut(e['old'][k:], 160) if k < len(e['old']) else '[the whole of it stays, %d letters]' % k
            n = '[same %d letters] ' % k + cut(e['new'][k:], 240)
        else:
            o, n = cut(e['old'], 160), cut(e['new'], 240)
        out.append('| %s | %s | `%s` line %d | %s | %s |' % (e['id'], e['ruling'], e['file'], line, o, n))
    with open(os.path.join(HERE, 'EDITS.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(out) + '\n')
    print('EDITS.md written, %d rows' % len(EDITS))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True)
    ap.add_argument('--check-only', action='store_true')
    ap.add_argument('--docs', action='store_true')
    a = ap.parse_args()
    try:
        with open(os.path.join(HERE, 'edits.json'), 'w', encoding='utf-8') as f:
            json.dump(EDITS, f, indent=1, ensure_ascii=False)
            f.write('\n')
    except OSError as err:
        print('edits.json not written (%s); going on' % err)

    ids = [e['id'] for e in EDITS]
    if len(set(ids)) != len(ids):
        print('REFUSED: an id is used twice')
        return 1
    files = []
    for e in EDITS:
        if e['file'] not in files:
            files.append(e['file'])
    texts, bad, states = {}, 0, {}
    for f in files:
        p = os.path.join(a.root, f)
        if not os.path.isfile(p):
            print('REFUSED: no file %s' % p)
            return 1
        texts[f] = read(p)
    for e in EDITS:
        s = state(texts[e['file']], e)
        states[e['id']] = s
        if s not in ('todo', 'done'):
            show(e, s)
            bad += 1
    todo = [e for e in EDITS if states[e['id']] == 'todo']
    done = [e for e in EDITS if states[e['id']] == 'done']
    if not bad and todo and done:
        print('REFUSED: the copy is half done. In place: %s. Not in place: %s.'
              % (', '.join(e['id'] for e in done), ', '.join(e['id'] for e in todo)))
        bad += 1
    # no old may overlap another, in the file as it is
    spans = {}
    if not bad and todo:
        for e in todo:
            i = texts[e['file']].index(e['old'])
            spans.setdefault(e['file'], []).append((i, i + len(e['old']), e))
        for f in spans:
            spans[f].sort(key=lambda s: s[0])
            for x, y in zip(spans[f], spans[f][1:]):
                if x[1] > y[0]:
                    show(y[2], 'its old overlaps the old of %s' % x[2]['id'])
                    bad += 1
    if bad:
        print('Nothing was changed in any file. %d edit(s) refused of %d.' % (bad, len(EDITS)))
        return 1
    if not todo:
        for f in files:
            k = sum(1 for e in EDITS if e['file'] == f)
            print('%s: 0 edits applied (%d already in place), lines %d before and %d after'
                  % (f, k, lines(texts[f]), lines(texts[f])))
        print('Nothing to do: every new is in place and every old is gone, %d edits in %d files. Nothing was changed.'
              % (len(EDITS), len(files)))
        return 0
    if a.docs:
        docs(a.root, texts)
    # build the new texts in memory, check them, then write
    news = {}
    for f in files:
        t = texts[f]
        for i, j, e in sorted(spans[f], key=lambda s: -s[0]):
            t = t[:i] + e['new'] + t[j:]
        for i, j, e in spans[f]:
            if state(t, e) != 'done':
                show(e, 'after the edits of this file it would not stand as it should (%s)' % state(t, e))
                bad += 1
        news[f] = t
    if bad:
        print('Nothing was changed in any file.')
        return 1
    for f in files:
        if not a.check_only:
            with open(os.path.join(a.root, f), 'w', encoding='utf-8', newline='') as h:
                h.write(news[f])
        print('%s: %d edits %s, lines %d before and %d after'
              % (f, len(spans[f]), 'would be applied' if a.check_only else 'applied', lines(texts[f]), lines(news[f])))
    print(('Check only: nothing was changed. %d edits in %d files would be applied.' if a.check_only
           else 'Done: %d edits applied in %d files.') % (len(EDITS), len(files)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
