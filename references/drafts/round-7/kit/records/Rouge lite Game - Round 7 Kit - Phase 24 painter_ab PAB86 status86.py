# status86.py (PAB86 job 2): which lines of DISK-PLAN-8 (r6/marks/out/pab85/) the disk shows as carried out. Reads names, inodes and sizes only.
# Writes .status86.json (mode 'x'). Nothing removed, moved, linked or packed.
import os, json
W = '/home/user/workspace/'; P = W + 'r6/marks/out/pab85/'
def ab(p): return p if p.startswith('/') else W + p
rows = [l.split('\t') for l in open(P + 'DISK-PLAN-8.tsv', encoding='utf-8').read().splitlines()[1:]]
out = []
A = [l.split('\t') for l in open(P + 'A-LINKS.tsv').read().splitlines() if l.strip()]
for z, att, kept in A:
    if not os.path.exists(att) or not os.path.exists(kept): st = 'a path is gone (att %s, kept %s)' % (os.path.exists(att), os.path.exists(kept))
    elif os.stat(att).st_ino == os.stat(kept).st_ino: st = 'carried out (one inode)'
    else: st = 'open (two inodes)'
    out.append(('A', att, kept, int(z), st))
for c, p, n, b, fr, proof, risk, step, *rd in rows:
    if c == 'A' or not step or step.startswith('none'): continue
    if c == 'B':
        L = [l.split('\t')[0] for l in open(P + 'B-REMOVE-LIST.txt').read().splitlines() if l.split('\t')[0].startswith(p.rstrip('/') + '/') or l.split('\t')[0] == p]
        ex = sum(os.path.exists(ab(x)) for x in L); st = 'carried out' if ex == 0 else ('open (%d of %d listed files still there)' % (ex, len(L)))
    elif c == 'D':
        L = [l for l in open(P + 'D-XZ-LIST.txt').read().splitlines() if l.strip()]
        ex = sum(os.path.exists(ab(x)) for x in L); xz = sum(os.path.exists(ab(x) + '.xz') for x in L)
        st = 'open (%d of %d originals still there, %d .xz beside)' % (ex, len(L), xz) if ex else 'carried out (%d .xz)' % xz
    elif c == 'C' and 'PYCACHE' in step.upper() or (c == 'C' and 'pycache' in p):
        st = 'carried out' if not os.path.exists(ab(p)) else 'open (still there)'
    else:
        st = 'carried out' if not os.path.exists(ab(p)) else 'open (still there)'
    out.append((c, p, step[:120], int(fr or 0), st))
json.dump(out, open('.status86.json', 'x'))
from collections import Counter
print(Counter((r[0], r[4].split(' (')[0]) for r in out))
