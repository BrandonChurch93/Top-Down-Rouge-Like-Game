#!/usr/bin/env python3
"""Reads every pair of quotation marks in the rows as built (rows.md and rulings/*.md) the way the assembler's quote pass
reads them (P2C-174 (c), P2C-176): found in a quoted passage of Brandon's or not, and whether the words near it name him.
It changes nothing. It imports the pass itself (plan_assembler/quote_pass.py), so the two cannot differ.
His passages: the quoted passages of the assembler's trial PLAN.md (run3) and of the lead's files of his words (BRANDON-*.md).
Prints one line a string; ends 1 if a string that is named his is not found. Standard library only.

Usage: python3 lay_in/his_words.py [-v]
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
CLOSE = os.path.dirname(HERE)
R7 = '/home/user/workspace/dk_decisions/round7'   # as the check names the rulings: so a copy of this folder reads the same files
sys.path.insert(0, os.path.join(R7, 'plan_assembler'))
import quote_pass as qp

def his_passages():
    his = qp.passages(open(os.path.join(R7, 'plan_assembler', 'run3', 'trial_PLAN.md'), encoding='utf-8').read())
    # every file of his words that the lead keeps (the twelfth build: his message 54 on the pack pages came in a file of its own)
    for f in sorted(x for x in os.listdir(os.path.join(R7, 'lead', 'integrate3')) if x.startswith('BRANDON-') and x.endswith('.md')):
        his += qp.passages_whole(open(os.path.join(R7, 'lead', 'integrate3', f), encoding='utf-8').read())
    return his

def read(files=None):
    his = his_passages()
    out = []
    if files is None:
        files = [os.path.join(CLOSE, 'rows.md')] + sorted(os.path.join(CLOSE, 'rulings', f) for f in os.listdir(os.path.join(CLOSE, 'rulings')))
    for path in files:
        rel = os.path.relpath(path, CLOSE)
        fence = False
        for no, line in enumerate(open(path, encoding='utf-8').read().split('\n'), 1):
            if qp.is_fence(line):
                fence = not fence; continue
            if fence:
                continue
            pairs, nq, m = qp.spans(line)
            if nq == 0:
                continue
            if pairs is None:
                out.append((rel, no, 'odd', line.strip()[:120], '')); continue
            for a, b in pairs:
                q = qp.norm(''.join(c for i, c in enumerate(line[a + 1:b], a + 1) if not (m[i] and c in qp.QM))).strip()
                near = line[max(0, a - 200):a] + '\x00' + line[b + 1:b + 81]
                named = any(n in near for n in qp.NAMES)
                if qp.found(q, his) >= 0:
                    kind = 'short, found' if len(q.split()) <= 2 else 'his'
                else:
                    kind = 'named his, not found' if named else 'not his'
                out.append((rel, no, kind, q, line[max(0, a - 70):a]))
    return out

if __name__ == '__main__':
    rows = read()
    counts = {}
    for rel, no, kind, q, before in rows:
        counts[kind] = counts.get(kind, 0) + 1
        if '-v' in sys.argv or kind != 'not his':
            print('%s\t%d\t%s\t%s\t[%s]' % (rel, no, kind, q[:150], before[-60:]))
    print(counts)
    sys.exit(1 if counts.get('named his, not found') or counts.get('odd') else 0)
