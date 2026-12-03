# takes82d.py: PAB82-B items 2 and 3. Take 2 against take 1 of the second and third files, and of the three keys; whether every changed px equals
# the first pass bit for bit; the px put back against my outline locator (not proved). Reads only; writes PAB82-<row>-TAKES.tsv under pab82/ only.
import sys, os, io; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load82t2 import *
from scipy import ndimage as nd
JK = sys.argv[1]; J = JOBS[JK]; D, info, _ = load(J); T = ['part\titem\tvalue\tlabel']
def rdimg(spec):
    p, nb, s = spec; b = open(p, 'rb').read(); assert (len(b), sha(b)) == (nb, s); return np.asarray(Image.open(io.BytesIO(b)).convert('RGB')).astype(np.int16)
def rdkey(spec):
    p, nb, s = spec; b = open(p, 'rb').read(); assert (len(b), sha(b)) == (nb, s); return np.asarray(Image.open(io.BytesIO(b)).convert('L')) > 127
def pl(m):
    lb, n = nd.label(m, np.ones((3, 3))); o = []
    for i, s in enumerate(nd.find_objects(lb)): o.append((int((lb[s] == i + 1).sum()), '[%d,%d,%d,%d)' % (s[1].start, s[0].start, s[1].stop, s[0].stop)))
    return '%d px in %d places; %s' % (int(m.sum()), n, '; '.join('%s %d' % (b, c) for c, b in sorted(o, reverse=True)[:10]) or '-')
def bx(m):
    if not m.any(): return '-'
    ys, xs = np.nonzero(m); return '[%d,%d,%d,%d)' % (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
def t(i, v): T.append('takes\t%s\t%s\tMEASURED' % (i, v))
T1 = D['T1']; A2 = D['FAR'] | D['REST']; put = {}
for nm, k2, k1 in (('second file', 'T2', 'T2_t1'), ('third file', 'T3', 'T3_t1')):
    a1 = rdimg(J[k1]); a2 = D[k2]; ch = (a1 != a2).any(-1)
    if J[k1] == J[k2]: t('%s: take 2 is take 1 (same file)' % nm, J[k2][0].split('/')[-1]); continue
    eq1 = (a2 == T1).all(-1) & ch; put[nm] = eq1
    t('%s take 2 vs take 1: px changed; box; places' % nm, '%d; %s; %s' % (int(ch.sum()), bx(ch), pl(ch)))
    t('%s: changed px outside FAR|REST / in FAR / in REST' % nm, '%d / %d / %d' % (int((ch & ~A2).sum()), int((ch & D['FAR']).sum()), int((ch & D['REST']).sum())))
    t('%s: changed px equal to the first pass bit for bit / not' % nm, '%d / %d%s' % (int(eq1.sum()), int((ch & ~eq1).sum()), ('; not: ' + pl(ch & ~eq1)) if (ch & ~eq1).any() else ''))
for k in ('K7', 'KC', 'KL'):
    k1 = rdkey(J[k + '_t1']); k2 = D[k]
    t('key %s take 2 vs take 1: px take 1 / take 2 / added / removed' % k, '%d / %d / %s / %s' % (int(k1.sum()), int(k2.sum()), pl(k2 & ~k1), pl(k1 & ~k2)))
P = D['P']; LP = lab(P)[..., 0]; L3 = lab(D['T3'])[..., 0]; L3o = lab(rdimg(J['T3_t1']))[..., 0]
dB = nd.distance_transform_edt(~D['body_matte']); OL = A2 & (dB <= 4) & (LP < 25)
pb = put.get('third file', np.zeros_like(OL))
t('outline locator (not proved): px on the dark parent outline within 4 px of the matte, in the masks', '%d' % int(OL.sum()))
for k in ('K7', 'KC', 'KL'):
    m = OL & D[k]; t('outline px now keyed %s (take 2); mean L* parent / third take 1 / third take 2' % k, '%s; %s' % (pl(m), [round(float(x[m].mean()), 1) if m.any() else None for x in (LP, L3o, L3)]))
laid = OL & (D['K7'] | D['KC'])
t('laid px (K7|KC) still on the outline in take 2', pl(laid))
t('px put back in the third file (changed take 1 -> take 2 and equal to the first pass): total / on the outline / not on the outline', '%d / %d / %s' % (int(pb.sum()), int((pb & OL).sum()), pl(pb & ~OL)))
t('outline px not put back and not left in take 1 (still laid)', pl(OL & ~pb & ~rdkey(J['KL_t1'])))
ys, xs = np.nonzero(laid); t('laid outline px (x, y, key, parent L*, third take 2 L*)', [(int(x), int(y), 'K7' if D['K7'][y, x] else 'KC', round(float(LP[y, x])), round(float(L3[y, x]))) for y, x in zip(ys, xs)])
p = os.path.dirname(os.path.abspath(__file__)) + '/PAB82-%s-TAKES.tsv' % JK; assert not os.path.exists(p); open(p, 'w').write('\n'.join(T) + '\n'); print('\n'.join(T[1:]))
