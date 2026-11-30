#!/usr/bin/env python3
"""Board D scoring: python3 score.py <reader's answers.txt> [more answers.txt ...]
Reads key.csv beside this file. Prints the catch cells first, then the answers by G, by kind and by direction.
An answer line is: <number> yes|no|unsure   (a ':' or '.' after the number and a '?' after the word are allowed)."""
import csv, re, sys, os, collections
HERE = os.path.dirname(os.path.abspath(__file__))
key = {int(r['cell']): r for r in csv.DictReader(open(os.path.join(HERE, 'key.csv'), encoding='utf-8-sig'))}


def read(path):
    ans = {}; how = {}; last = None; bad = []
    for line in open(path, encoding='utf-8-sig'):
        s = line.strip()
        m = re.match(r'^\**(\d+)\**\s*[:.)\-]?\s*\**(yes|no|unsure)\b', s, re.I)
        if m:
            n = int(m.group(1))
            if n in key:
                if n in ans: bad.append(f'cell {n} answered twice (first kept)')
                else: ans[n] = m.group(2).lower()
                last = n
            else: bad.append(f'no cell {n}')
        elif s.upper().startswith('HOW') and last is not None: how.setdefault(last, s)
        elif re.match(r'^\d+', s): bad.append('not read: ' + s[:60])
    return ans, how, bad


def tally(cells, readers):
    c = collections.Counter()
    for _, (ans, _, _) in readers:
        for n in cells: c[ans.get(n, 'missing')] += 1
    tot = sum(c.values()); y = c['yes']
    return f"yes {y}/{tot} ({100 * y / tot:.0f}%)  no {c['no']}  unsure {c['unsure']}" + (f"  missing {c['missing']}" if c['missing'] else '')


def main(paths):
    if not paths: print(__doc__); return 2
    readers = [(p, read(p)) for p in paths]
    for p, (ans, how, bad) in readers:
        print(f'reader {p}: {len(ans)} of {len(key)} cells answered, {len(how)} HOW lines' + (''.join('\n   ! ' + b for b in bad)))
    print('\nCATCH CELLS (touching: the right answer is no; wide: the right answer is yes)')
    for n, r in sorted(key.items()):
        if r['catch']:
            got = [a.get(n, 'missing') for _, (a, _, _) in readers]
            ok = sum(g == r['right_answer'] for g in got)
            print(f"  cell {n:2} {r['kind']:4} {r['direction']:6} {r['catch']:8} strip {r['strip_px']:>3} px  right = {r['right_answer']:3}  answers {got}  right {ok}/{len(got)}")
    for p, (ans, _, _) in readers:
        c = [n for n, r in key.items() if r['catch']]
        print(f"  {p}: catch cells right {sum(ans.get(n) == key[n]['right_answer'] for n in c)}/{len(c)}")
    scenes = [n for n, r in key.items() if not r['catch']]
    gs = sorted({float(key[n]['G']) for n in scenes})
    print('\nSCENES BY G (gap between the cards; unpainted strip in px)')
    for g in gs:
        cells = [n for n in scenes if float(key[n]['G']) == g]
        print(f"  G {g:<4} L  strip {key[cells[0]]['strip_px']:>3} px ({float(key[cells[0]]['strip_L']):.2f} L)  n={len(cells)} cells   {tally(cells, readers)}")
    for field in ('kind', 'direction', 'floor'):
        print(f'\nBY {field.upper()}')
        for v in sorted({key[n][field] for n in scenes}):
            print(f'  {v:7} {tally([n for n in scenes if key[n][field] == v], readers)}')
            for g in gs:
                cells = [n for n in scenes if key[n][field] == v and float(key[n]['G']) == g]
                if cells: print(f'     G {g:<4} {tally(cells, readers)}')
    print('\nEVERY CELL')
    for n, r in sorted(key.items()):
        print(f"  {n:2} {r['kind']:4} {r['direction']:6} G {r['G']:>4} strip {r['strip_px']:>3} px {r['floor']} {r['catch']:8}", [a.get(n, 'missing') for _, (a, _, _) in readers])
    print('\nHOW LINES')
    for p, (_, how, _) in readers:
        for n in sorted(how): print(f'  {os.path.basename(os.path.dirname(os.path.abspath(p)))} {n}: {how[n][:200]}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
