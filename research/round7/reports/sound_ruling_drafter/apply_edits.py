#!/usr/bin/env python3
"""Apply the edits of edits.json to a copy of the repo.

Usage:
    python3 apply_edits.py <root folder> [--check] [--edits <edits.json>]

For each edit, in the order of the list: `old` must stand exactly once in the
file (as the file stands after the edits before it); it is replaced by `new`.
One line is printed for each edit. With --check nothing is written. The script
stops with exit code 1 at the first edit that does not fit, and then it has
written nothing at all: files are written only after every edit has fitted.
"""
import json
import sys
from pathlib import Path


def main(argv):
    args = [a for a in argv[1:]]
    check = '--check' in args
    if check:
        args.remove('--check')
    edits_path = Path(__file__).resolve().parent / 'edits.json'
    if '--edits' in args:
        i = args.index('--edits')
        edits_path = Path(args[i + 1])
        del args[i:i + 2]
    if len(args) != 1:
        print(__doc__)
        return 2
    root = Path(args[0])
    edits = json.loads(edits_path.read_text(encoding='utf-8'))
    texts = {}
    for n, e in enumerate(edits, 1):
        f = e['file']
        if f not in texts:
            p = root / f
            if not p.is_file():
                print(f'{n:02d} FAIL  {f}: no such file under {root}')
                return 1
            texts[f] = p.read_bytes().decode('utf-8')
        c = texts[f].count(e['old'])
        if c != 1:
            print(f'{n:02d} FAIL  {f}: old stands {c} times, not once | {e["why"]}')
            return 1
        if e['old'] == e['new']:
            print(f'{n:02d} FAIL  {f}: old and new are the same | {e["why"]}')
            return 1
        texts[f] = texts[f].replace(e['old'], e['new'])
        d = len(e['new']) - len(e['old'])
        print(f'{n:02d} {"fits " if check else "done "} {f}: {d:+d} characters | {e["why"]}')
    if not check:
        for f, t in texts.items():
            (root / f).write_bytes(t.encode('utf-8'))
    print(f'{len(edits)} edits, {len(texts)} files, {"checked, nothing written" if check else "written"}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
