#!/usr/bin/env python3
"""numbers_check.py of /root/menu_screens_integrator.

For each edit of edits.json: every number in `new` (with its unit where it has one: L, s, px, pt,
degrees, %), every clock time and every label that carries a number (LR425, UI12-2, H7) must stand
in the edit's `old` or in the text the edit cites (file and line span, `spans` in edits.json).
Prints every one that does not, with the edit's id. A leftover that READING.md explains is listed
in EXPLAINED below with its reason; one that is not makes the exit code 1. Stdlib only.

  python3 numbers_check.py [--repo <unedited copy of the repo>] > numbers_check.txt
"""
import argparse, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
LEAD = '/home/user/workspace/dk_decisions/round7/lead'

LABEL = re.compile(r'(?<![A-Za-z0-9_.])[A-Za-z][A-Za-z_]*\d+(?:-\d+)?[a-z]?(?![A-Za-z0-9_])')
CLOCK = re.compile(r'(?<![\d:])\d{1,2}:\d{2}(?![\d:])')
NUM = re.compile(r'(?<![A-Za-z0-9_.])(\d+(?:\.\d+)?)(?:\s?(px|pt|%|L|s|degrees|deg|\u00b0)(?![A-Za-z0-9]))?')
UNIT = {'deg': 'degrees', '\u00b0': 'degrees'}

# leftovers that READING.md explains: (edit id, token) -> where it comes from
EXPLAINED = {
    ('MS02', 'LR459'): 'the ruling writes TW4; COMMON.md gives TW<n> = LR459 (<n>)',
    ('MS02', '4'): 'the ruling writes TW4; COMMON.md gives TW<n> = LR459 (<n>)',
    ('ST05', 'LR460'): 'the ruling writes TX1; COMMON.md gives TX<n> = LR460 (<n>)',
    ('ST05', '1'): 'the ruling writes TX1; COMMON.md gives TX<n> = LR460 (<n>)',
}


def tokens(text):
    out = set()
    def take(rx, f):
        nonlocal text
        for m in rx.finditer(text):
            out.add(f(m))
        text = rx.sub(' ', text)
    take(LABEL, lambda m: m.group(0))
    take(CLOCK, lambda m: m.group(0))
    take(NUM, lambda m: m.group(1) + (UNIT.get(m.group(2), m.group(2)) if m.group(2) else ''))
    return out


def span_text(span, repo):
    f, a, b = span
    if os.path.isabs(f):
        p = f
    elif f.startswith('game-plan/'):
        p = os.path.join(repo, f)
    else:
        p = os.path.join(LEAD, f)
    lines = open(p, encoding='utf-8').read().split('\n')
    return '\n'.join(lines[a - 1:b])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--repo', default='/home/user/workspace/tdr_r6', help='an unedited copy of the repo (read only)')
    a = ap.parse_args()
    edits = json.load(open(os.path.join(HERE, 'edits.json'), encoding='utf-8'))
    left, unexplained, total = 0, 0, 0
    for e in edits:
        src = tokens(e['old'])
        for s in e['spans']:
            src |= tokens(span_text(s, a.repo))
        want = tokens(e['new'])
        total += len(want)
        miss = sorted(t for t in want if t not in src)
        cited = '; '.join('%s %d to %d' % (os.path.basename(s[0]), s[1], s[2]) for s in e['spans'])
        print('%s (%s): %d numbers and labels in new, %d not found. Cited: %s' % (e['id'], e['ruling'], len(want), len(miss), cited))
        for t in miss:
            left += 1
            why = EXPLAINED.get((e['id'], t))
            if why is None:
                unexplained += 1
            print('  LEFT OVER %s %s: %s' % (e['id'], t, why or 'NOT EXPLAINED'))
    print('\n%d edits, %d numbers and labels read, %d left over, %d of them not explained.' % (len(edits), total, left, unexplained))
    return 1 if unexplained else 0


if __name__ == '__main__':
    sys.exit(main())
