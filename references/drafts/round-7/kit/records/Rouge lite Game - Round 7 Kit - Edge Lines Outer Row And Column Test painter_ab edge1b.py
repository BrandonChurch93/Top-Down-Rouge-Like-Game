# PAB-REDRAW-40 job 2, for information only: the same test with solid read as alpha >= 128 and as alpha = 255.
# The main reading (EDGE-LINES.tsv) is alpha > 0; this does not change it. Reads only.
import numpy as np
from PIL import Image
SRC = '/home/user/workspace/r6/kit/out/root_scan2/kit_on_main'; LIST = '/home/user/workspace/r6/kit/out/root_scan2/KIT-ON-MAIN-PICTURES-2.tsv'
OUT = '/home/user/workspace/r6/kit/out/pab68/EDGE-LINES-SOLID-READINGS.tsv'
def runs(m): m = m.astype(np.int8); return int(((m[1:] == 1) & (m[:-1] == 0)).sum() + (m[0] == 1))
def line(A, s, d):
    H, W = A.shape[:2]; return {'top': A[d], 'bottom': A[H - 1 - d], 'left': A[:, d], 'right': A[:, W - 1 - d]}[s]
rows = []; tot = {}
for ln in open(LIST, encoding='utf-8'):
    if ln.startswith('#') or ln.startswith('path under'): continue
    f = ln.split('\t')[0]; A = np.array(Image.open(SRC + '/' + f).convert('RGBA'))
    for s in ('top', 'bottom', 'left', 'right'):
        L = line(A, s, 0)[:, 3]; N = line(A, s, 1)[:, 3]; res = []
        for nm, th in (('a>0', 1), ('a>=128', 128), ('a=255', 255)):
            m0 = L >= th; m1 = N >= th; r = runs(m0); c = r >= 3 and m0.sum() < 0.6 * m1.sum()
            res += [r, int(m0.sum()), int(m1.sum()), c]; tot[nm] = tot.get(nm, 0) + c
        if any(res[3::4]): rows.append([f, s] + res)
with open(OUT, 'x', encoding='utf-8') as o:
    o.write('picture\tside\t' + '\t'.join('%s_%s' % (n, k) for n in ('a>0', 'a>=128', 'a=255') for k in ('runs', 'solid', 'next_solid', 'caught')) + '\n')
    for r in rows: o.write('\t'.join(map(str, r)) + '\n')
print(tot, 'pieces', {n: len({r[0] for r in rows if r[2 + 4 * i + 3]}) for i, n in enumerate(('a>0', 'a>=128', 'a=255'))})
