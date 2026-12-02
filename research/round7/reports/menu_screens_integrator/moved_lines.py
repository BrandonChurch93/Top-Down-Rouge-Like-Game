#!/usr/bin/env python3
"""moved_lines.py: reads changes.diff (diff -ru base work) and prints, for each file, the base
lines changed where they stand and the list `old line -> new line` for every base line that moved.
Stdlib only.
  python3 moved_lines.py --base <base copy> > moved_lines.txt
"""
import argparse, os, re

HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', required=True, help='the base copy the diff was made from')
    a = ap.parse_args()
    files, cur = [], None
    for ln in open(os.path.join(HERE, 'changes.diff'), encoding='utf-8').read().split('\n'):
        if ln.startswith('--- '):
            path = ln[4:].split('\t')[0]
            cur = {'path': path, 'rel': os.path.relpath(path, a.base), 'changed': [], 'moved': [], 'added': [], 'off': 0, 'last': 0}
            files.append(cur)
            continue
        m = re.match(r'^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@', ln)
        if m:
            o, n = int(m.group(1)), int(m.group(3))
            # lines between the last hunk and this one moved by the offset so far
            if cur['off']:
                for k in range(cur['last'] + 1, o):
                    cur['moved'].append((k, k + cur['off']))
            cur['o'], cur['n'] = o, n
            cur['minus'], cur['plus'] = [], []
            continue
        if cur is None or 'o' not in cur or ln.startswith('+++ ') or ln.startswith('diff '):
            continue

        def flush():
            mi, pl = cur['minus'], cur['plus']
            for i, o_ in enumerate(mi):
                if i < len(pl):
                    cur['changed'].append(o_)
                    if pl[i] != o_:
                        cur['moved'].append((o_, pl[i]))
            if len(pl) > len(mi):
                cur['added'].append((pl[len(mi)], pl[-1]))
            cur['minus'], cur['plus'] = [], []

        if ln.startswith('-'):
            cur['minus'].append(cur['o']); cur['o'] += 1
        elif ln.startswith('+'):
            cur['plus'].append(cur['n']); cur['n'] += 1
        elif ln.startswith(' '):
            flush()
            if cur['o'] != cur['n']:
                cur['moved'].append((cur['o'], cur['n']))
            cur['o'] += 1; cur['n'] += 1
        if ln[:1] in '-+ ' and ln != '':
            flush() if ln.startswith(' ') else None
            cur['off'] = cur['n'] - cur['o']
            cur['last'] = cur['o'] - 1
    for f in files:
        if f.get('minus') or f.get('plus'):
            mi, pl = f['minus'], f['plus']
            for i, o_ in enumerate(mi):
                if i < len(pl):
                    f['changed'].append(o_)
            if len(pl) > len(mi):
                f['added'].append((pl[len(mi)], pl[-1]))
        total = open(f['path'], encoding='utf-8').read().count('\n')
        if f['off']:
            for k in range(f['last'] + 1, total + 1):
                f['moved'].append((k, k + f['off']))
        moved = sorted(set(f['moved']))
        print(f['rel'] + ' (%d lines in the base)' % total)
        print('  base lines changed where they stand: ' + (', '.join(map(str, f['changed'])) or 'none'))
        print('  new lines put in (numbers of the edited file): ' + (', '.join('%d to %d' % x for x in f['added']) or 'none'))
        if not moved:
            print('  no base line moved')
        else:
            print('  base lines that moved, old line -> new line:')
            for o, n in moved:
                print('    %d -> %d' % (o, n))


if __name__ == '__main__':
    main()
