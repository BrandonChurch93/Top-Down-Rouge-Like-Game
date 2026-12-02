# PAB-REDRAW-40, Redraw Mend 3 (pick 430), by painter_ab for root. Run: python3 -B mend3.py
# On row 0 only of redraw/plaque.land.plaque.png, every px of alpha > 0 is cleared to (0, 0, 0, 0).
# Nothing is painted. Size, mode and name unchanged. Sources are read only; the mended file is a new file.
# Classes on the line are Mend 2's (magenta key): K alpha>0 and (B-G>=10 or (B-G>=-5 and R-G>=60));
# P alpha>0, not K, inside a K run of the line (gap <= 3) and > 30 RGB from the px next inward; S the rest of alpha>0; Z alpha 0.
import hashlib, json, os, io, sys
import numpy as np
from PIL import Image
W = '/home/user/workspace/r6/kit/out'
SRC = W + '/pab53/land_r16/redraw/plaque.land.plaque.png'           # hard link of the landed file
PRE = W + '/root_scan1/kit_on_main/parts/redraw/plaque.land.plaque.png'  # before Mend 2
OUT = W + '/pab68/land_mend3/redraw/plaque.land.plaque.png'
SRC_SHA = '3753e3b7278de523d41bc53cd42e414482dece6aa625ad11b338d0b22bd09c88'
PRE_SHA = '971cfa35b307b1e6388ea53ed306b1fa57f9cdf80de7029b55b736d58351e1ab'
def sha(b): return hashlib.sha256(b).hexdigest()
def md5(b): return hashlib.md5(b).hexdigest()
sb = open(SRC, 'rb').read(); pb = open(PRE, 'rb').read()
assert sha(sb) == SRC_SHA and len(sb) == 699894 and sha(pb) == PRE_SHA and len(pb) == 701910
im = Image.open(io.BytesIO(sb)); assert im.format == 'PNG' and im.mode == 'RGBA' and im.size == (1927, 681)
A = np.array(im); H, Wd = A.shape[:2]
P0 = np.array(Image.open(io.BytesIO(pb)).convert('RGBA'))

def check(B, ref):
    """half 1: row 0 holds no px of alpha > 0; half 2: 0 px differ from ref in rows 1..H-1."""
    h1 = int((B[0, :, 3] > 0).sum()); h2 = int((B[1:] != ref[1:]).any(axis=2).sum())
    return dict(row0_alpha_gt0=h1, differ_rows_1_to_680=h2, passed=(h1 == 0 and h2 == 0))

# the mend
M = A.copy(); hit = M[0, :, 3] > 0; M[0, hit] = 0

# prove the check before it judges
pr = {}
pr['landed file (must fail half 1, 93 px)'] = c = check(A, A); assert not c['passed'] and c['row0_alpha_gt0'] == 93 and c['differ_rows_1_to_680'] == 0
F = M.copy(); F[5, 1000, 0] ^= 1
pr['made-up copy, 1 px changed in row 5 (must fail half 2)'] = c = check(F, A); assert not c['passed'] and c['row0_alpha_gt0'] == 0 and c['differ_rows_1_to_680'] == 1
pr['made-up good copy (must pass)'] = c = check(M, A); assert c['passed']

# classes on the line, Mend 2's
r, g, b, a = [A[0, :, i].astype(int) for i in range(4)]
K = (a > 0) & ((b - g >= 10) | ((b - g >= -5) & (r - g >= 60)))
inw = A[1].astype(int)
kx = np.where(K)[0]
inside = np.zeros(Wd, bool)
for i in range(len(kx) - 1):
    if 1 < kx[i + 1] - kx[i] <= 4: inside[kx[i] + 1:kx[i + 1]] = True
far = np.sqrt(((A[0, :, :3].astype(int) - inw[:, :3]) ** 2).sum(1)) > 30
P = (a > 0) & ~K & inside & far & (inw[:, 3] > 0)
S = (a > 0) & ~K & ~P; Z = a == 0
cls = dict(K=int(K.sum()), P=int(P.sum()), S=int(S.sum()), Z=int(Z.sum()))
xs = np.where(hit)[0]; runs = []
for x in map(int, xs):
    if runs and x == runs[-1][1] + 1: runs[-1][1] = x
    else: runs.append([x, x])
luma = lambda px: 0.299 * px[:, 0] + 0.587 * px[:, 1] + 0.114 * px[:, 2]
row1 = A[1, :, 3] > 0
cleared = [dict(x=int(x), rgba=[int(v) for v in A[0, x]], cls='K' if K[x] else 'P' if P[x] else 'S') for x in xs]

# write a new file, decode it, judge it
os.makedirs(os.path.dirname(OUT), exist_ok=True); assert not os.path.exists(OUT)
buf = io.BytesIO(); Image.fromarray(M, 'RGBA').save(buf, 'PNG', optimize=True); ob = buf.getvalue()
open(OUT, 'xb').write(ob)
D = Image.open(OUT); assert D.format == 'PNG' and D.mode == 'RGBA' and D.size == (1927, 681)
Dm = np.array(D); assert (Dm == M).all()
judge = check(Dm, A)
rec = dict(order='PAB-REDRAW-40', pick=430, path='references/kit/parts/redraw/plaque.land.plaque.png', src=SRC, out=OUT,
           line=dict(ids=['F083'], side='top', depth=0, axis='y', coord=0, rule='Mend 3: every px of alpha > 0 on row 0 cleared to (0, 0, 0, 0)'),
           classes_on_line_before=cls, cleared=int(hit.sum()), cleared_by_class={k: int((m & hit).sum()) for k, m in (('K', K), ('P', P), ('S', S))},
           cleared_alpha255=int((a == 255).sum()), cleared_alpha_partial=int(((a > 0) & (a < 255)).sum()),
           runs=len(runs), run_spans=runs, mean_luma_cleared=round(float(luma(A[0, xs].astype(float)).mean()), 2),
           row1_alpha_gt0=int(row1.sum()),
           differ_on_line=int((Dm[0] != A[0]).any(axis=1).sum()), differ_outside=judge['differ_rows_1_to_680'], left_on_line=judge['row0_alpha_gt0'],
           judged=judge, proofs=pr,
           before=dict(bytes=len(sb), md5=md5(sb), sha256=sha(sb)), after=dict(bytes=len(ob), md5=md5(ob), sha256=sha(ob)),
           rgba_sha256_after=sha(Dm.tobytes()), rgba_sha256_before=sha(A.tobytes()),
           pre_mend2=dict(bytes=len(pb), sha256=sha(pb), row0_alpha_gt0=int((P0[0, :, 3] > 0).sum())),
           cleared_px=cleared, tool_sha256=sha(open(__file__, 'rb').read()))
assert rec['differ_on_line'] == 93 and rec['cleared'] == 93
json.dump(rec, open(W + '/pab68/land_mend3/mend3.json', 'x'), indent=1)
print(json.dumps({k: v for k, v in rec.items() if k not in ('cleared_px', 'run_spans')}, indent=1))
