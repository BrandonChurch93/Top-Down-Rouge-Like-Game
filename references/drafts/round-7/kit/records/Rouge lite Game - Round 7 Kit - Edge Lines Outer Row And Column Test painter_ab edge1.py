# PAB-REDRAW-40 job 2: the edge test over the whole kit on main, made apart from Project Planner's list.
# Test (Project Planner's words, as root gave them): "an outer row or column with three runs or more and under 0.6 of the next line's solid px".
# Solid = alpha > 0 (decoded RGBA; a picture with no alpha channel counts every px solid, said per picture).
# Reads only the hard links under r6/kit/out/root_scan2/kit_on_main/. Mends nothing.
import os, sys, json, hashlib
import numpy as np
from PIL import Image
OUT = '/home/user/workspace/r6/kit/out/pab68'; SRC = '/home/user/workspace/r6/kit/out/root_scan2/kit_on_main'
LIST = '/home/user/workspace/r6/kit/out/root_scan2/KIT-ON-MAIN-PICTURES-2.tsv'
M2 = '/home/user/workspace/r6/kit/out/pab53/land_r16/mend2.json'
SIDES = ('top', 'bottom', 'left', 'right')
def line(A, side, d):
    H, W = A.shape[:2]
    return {'top': A[d], 'bottom': A[H - 1 - d], 'left': A[:, d], 'right': A[:, W - 1 - d]}[side]
def runs(m):
    m = m.astype(np.int8); return int(((m[1:] == 1) & (m[:-1] == 0)).sum() + (m[0] == 1)) if len(m) else 0
def luma(px): return 0.299 * px[:, 0] + 0.587 * px[:, 1] + 0.114 * px[:, 2]
# the class, named before the run: half-clear fringe if the line's solid px have mean alpha < 128;
# else dark on bright if mean luma of the line's solid px is 40 or more under that of the solid px directly inward of them;
# bright on dark if 40 or more over; alike otherwise.
def klass(aL, lL, lI):
    if aL < 128: return 'half-clear fringe'
    if lI is None: return 'alike'
    if lL <= lI - 40: return 'dark on bright'
    if lL >= lI + 40: return 'bright on dark'
    return 'alike'
def test(L, N):
    s0 = L[:, 3] > 0; s1 = N[:, 3] > 0; n0 = int(s0.sum()); n1 = int(s1.sum()); r = runs(s0)
    caught = r >= 3 and n0 < 0.6 * n1
    lL = float(luma(L[s0].astype(float)).mean()) if n0 else None
    both = s0 & s1; lI = float(luma(N[both].astype(float)).mean()) if both.any() else None
    aL = float(L[s0, 3].mean()) if n0 else None
    return dict(runs=r, solid=n0, next_solid=n1, ratio=(round(n0 / n1, 4) if n1 else None), caught=caught,
                mean_luma_line=None if lL is None else round(lL, 2), mean_luma_inward=None if lI is None else round(lI, 2),
                mean_alpha_line=None if aL is None else round(aL, 1), cls=klass(aL, lL, lI) if n0 else 'empty line')
# prove first on made-up lines
def mk(mask): a = np.zeros((len(mask), 4), np.uint8); a[:, :3] = 200; a[:, 3] = np.array(mask) * 255; return a
N = mk([1] * 100)
t1 = test(mk([1] * 17 + [0] * 16 + [1] * 17 + [0] * 16 + [1] * 16 + [0] * 18), N)  # 3 runs, 50 of 100
t2 = test(mk([0] * 10 + [1] * 50 + [0] * 40), N)                                   # 1 run, 50 of 100
t3 = test(mk([1] * 30 + [0] * 5 + [1] * 30 + [0] * 5 + [1] * 30), N)               # 3 runs, 90 of 100
assert t1['runs'] == 3 and t1['solid'] == 50 and t1['caught']
assert t2['runs'] == 1 and not t2['caught']
assert t3['runs'] == 3 and t3['solid'] == 90 and not t3['caught']
PROOF = dict(must_catch=t1, must_not_1run=t2, must_not_3runs_0p9=t3)
# Mend 2's flagged lines
D = json.load(open(M2)); flag = {}
for p in D['pictures']:
    for Lx in p['lines']:
        if Lx.get('s_between_k'): flag[(p['path'].replace('references/kit/parts/', ''), Lx['side'], Lx['depth'])] = (','.join(Lx['ids']), Lx['s_between_k'])
assert len(flag) == 64, len(flag)
rows = []; pics = []
for ln in open(LIST, encoding='utf-8'):
    if ln.startswith('#') or ln.startswith('path under'): continue
    f, nb, sh = ln.rstrip('\n').split('\t')
    p = SRC + '/' + f; b = open(p, 'rb').read(); assert len(b) == int(nb) and hashlib.sha256(b).hexdigest() == sh, f
    im = Image.open(p); mode = im.mode; hasa = 'A' in mode or 'transparency' in im.info
    A = np.array(im.convert('RGBA')); H, W = A.shape[:2]; pics.append(f)
    for s in SIDES:
        for d in (0, 1):
            r = test(line(A, s, d), line(A, s, d + 1)); fl = flag.get((f, s, d))
            rows.append(dict(picture=f, size='%dx%d' % (W, H), mode=mode, alpha=hasa, side=s, line='outer' if d == 0 else 'second in', depth=d,
                             mend2_flag=('%s (S between K %d)' % fl) if fl else '', **r))
assert len(pics) == 258, len(pics)
caught = [r for r in rows if r['depth'] == 0 and r['caught']]; second = [r for r in rows if r['depth'] == 1 and r['caught']]
cols = ['picture', 'size', 'mode', 'alpha', 'side', 'line', 'runs', 'solid', 'next_solid', 'ratio', 'mean_luma_line', 'mean_luma_inward', 'mean_alpha_line', 'cls', 'caught', 'mend2_flag']
def tsv(path, R):
    with open(path, 'x', encoding='utf-8') as o:
        o.write('\t'.join(cols) + '\n')
        for r in R: o.write('\t'.join('' if r[c] is None else str(r[c]) for c in cols) + '\n')
tsv(OUT + '/EDGE-LINES.tsv', caught + second)
tsv(OUT + '/EDGE-LINES-ALL.tsv', rows)
json.dump(dict(proof=PROOF, caught=caught, second=second, n_pics=len(pics)), open(OUT + '/edge1.json', 'x'), indent=1)
print('pictures', len(pics), 'outer caught', len(caught), 'on', len({r['picture'] for r in caught}), 'pieces; second-in caught', len(second))
for r in caught: print(r['picture'], r['side'], r['runs'], r['solid'], r['next_solid'], r['cls'], r['mend2_flag'])
print('--second'); [print(r['picture'], r['side'], r['runs'], r['solid'], r['next_solid'], r['cls'], r['mend2_flag']) for r in second]
