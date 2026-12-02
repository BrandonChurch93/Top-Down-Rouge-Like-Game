#!/usr/bin/env python3
"""Score the G23 depth-ladder naive reading.

  python3 score.py answers_<name>.txt [answers_<name2>.txt ...] [--key key.csv]

Answer files: lines `<number> <hurt|safe>` with an optional `?` after the word, and a last line starting `HOW:`.
Prints the share of `hurt` (hurt/answered) by depth, by depth and side, by depth and rig, by depth and mark,
per reader and pooled, then the catch cells per reader. Ladder tables leave the catch cells out.
depth_px: + = pivot inside the mark's outer drawn edge, - = outside, along the normal to that edge.
"""
import csv, os, re, sys
from collections import OrderedDict

args = sys.argv[1:]
keyfile = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'key.csv')
if '--key' in args:
    i = args.index('--key'); keyfile = args[i + 1]; del args[i:i + 2]
if not args:
    sys.exit(__doc__)
key = list(csv.DictReader(open(keyfile, encoding='utf-8-sig')))
for k in key:
    k['n'] = int(k['n']); k['depth_px'] = int(k['depth_px']); k['catch'] = int(k['catch'])
N = {k['n'] for k in key}

readers = OrderedDict()
for path in args:
    name = re.sub(r'^answers_', '', os.path.splitext(os.path.basename(path))[0])
    ans, how, bad, dup = {}, '', [], []
    for line in open(path, encoding='utf-8-sig'):
        t = line.strip()
        if not t: continue
        if t.upper().startswith('HOW:'):
            how = t; continue
        m = re.match(r'^(\d+)[\s.:,)\-]*\s*(hurt|safe)\s*(\?)?', t, re.I)
        if m and int(m.group(1)) in N:
            n = int(m.group(1))
            if n in ans: dup.append(n)
            ans[n] = (m.group(2).lower(), bool(m.group(3)))
        else:
            bad.append(t[:60])
    readers[name] = dict(ans=ans, how=how, bad=bad, dup=dup)

print(f'key: {keyfile}  cells {len(key)} (ladder {sum(not k["catch"] for k in key)}, catch {sum(k["catch"] for k in key)})')
for name, r in readers.items():
    miss = sorted(N - set(r['ans']))
    print(f'reader {name}: answered {len(r["ans"])}/{len(key)}; unsure (?) {sum(u for _, u in r["ans"].values())}; '
          f'missing {miss if miss else "none"}; repeated numbers {sorted(set(r["dup"])) if r["dup"] else "none"}; unreadable lines {len(r["bad"])}')
    for b in r['bad'][:5]: print('    unreadable:', b)
    print('   ', r['how'] if r['how'] else 'HOW: (no HOW line found)')


def share(rows, names):
    h = t = 0
    for name in names:
        a = readers[name]['ans']
        for k in rows:
            if k['n'] in a:
                t += 1; h += a[k['n']][0] == 'hurt'
    return h, t


def fmt(h, t):
    return f'{h}/{t} {100 * h / t:3.0f}%' if t else '  -  '


ladder = [k for k in key if not k['catch']]
depths = sorted({k['depth_px'] for k in ladder}, reverse=True)
groups = list(readers) + (['POOLED'] if len(readers) > 1 else [])
who = lambda g: list(readers) if g == 'POOLED' else [g]


def table(title, field, values):
    print(f'\n{title}  (hurt/answered, share hurt)')
    for g in groups:
        print(f'  -- {g}')
        head = '     depth px ' + ''.join(f'{str(v):>14}' for v in values)
        print(head)
        for d in depths:
            cells = []
            for v in values:
                rows = [k for k in ladder if k['depth_px'] == d and (field is None or k[field] == v)]
                cells.append(f'{fmt(*share(rows, who(g))):>14}')
            print(f'     {d:+5d}    ' + ''.join(cells))


table('1. Share hurt by depth', None, ['all'])
table('2. Share hurt by depth and side', 'side', ['N', 'S', 'E', 'W'])
table('3. Share hurt by depth and rig', 'rig', sorted({k['rig'] for k in ladder}))
table('4. Share hurt by depth and mark', 'mark', sorted({k['mark'] for k in ladder}))

print('\n5. Catch cells per reader  (expected: +45 px inside = hurt, -70 px outside = safe)')
for name, r in readers.items():
    a = r['ans']
    for d in sorted({k['depth_px'] for k in key if k['catch']}, reverse=True):
        rows = [k for k in key if k['catch'] and k['depth_px'] == d]
        want = 'hurt' if d > 0 else 'safe'
        got = [(k['n'], a[k['n']][0] + ('?' if a[k['n']][1] else '')) if k['n'] in a else (k['n'], 'none') for k in rows]
        right = sum(1 for k in rows if k['n'] in a and a[k['n']][0] == want)
        wrong = [f"{n}:{w} ({next(k['side'] + ' ' + k['rig'] + ' ' + k['mark'] for k in rows if k['n'] == n)})" for n, w in got if not w.startswith(want)]
        print(f'  {name}: {d:+d} px, expected {want}: {right}/{len(rows)} as expected' + ('; not as expected: ' + ', '.join(wrong) if wrong else ''))
