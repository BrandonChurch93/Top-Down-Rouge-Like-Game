# outline82d.py: a copy of outline82.py (not edited) for PAB82-B; changes: loads load82t2.py (ROW33-T2, ROW34-T2) and names crops by the third file take (0 place).
# PAB82 outline locator (d., body edge): mask px within 4 px of body_matte_r1 where the parent is dark (L* < 25, the toad's black outline is near-black), by key, with the third file's L* there;
# and, for reference, the same on the matte's outer 4 px ring outside both masks (how far the outline runs outside the matte elsewhere). A locator, not proved; the reading is at 400%.
# Run: python3 -B outline82.py ROW33|ROW34. Writes PAB82-<row>-OUTLINE.tsv under pab82/ only.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load82t2 import *
J_T3N = JOBS[sys.argv[1]].get('t3name', 'bare_r3_t1')
from scipy import ndimage as nd
JK = sys.argv[1]; D, _, _ = load(JOBS[JK]); P, T1, T3 = D['P'], D['T1'], D['T3']; B = D['body_matte']; A2 = D['FAR'] | D['REST']
LP, L1, L3 = (lab(x)[..., 0] for x in (P, T1, T3)); dB = nd.distance_transform_edt(~B); T = ['part\titem\tvalue\tlabel']
def pl(m):
    lb, n = nd.label(m, np.ones((3, 3))); o = []
    for i, s in enumerate(nd.find_objects(lb)): o.append((int((lb[s] == i + 1).sum()), '[%d,%d,%d,%d)' % (s[1].start, s[0].start, s[1].stop, s[0].stop)))
    return '%d px in %d places; %s' % (int(m.sum()), n, '; '.join('%s %d' % (b, c) for c, b in sorted(o, reverse=True)[:8]) or '-')
for d in (1, 2, 3, 4):
    r = (dB > d - 1) & (dB <= d)
    T.append('d outline\tring %d px outside the matte: px in masks / parent L* < 25 there, in masks / outside masks (share)\t%d / %s / %d of %d (%.2f)\tMEASURED' % (d, int((r & A2).sum()), pl(r & A2 & (LP < 25)), int((r & ~A2 & (LP < 25) & (dB <= 30)).sum()), int((r & ~A2).sum()), (r & ~A2 & (LP < 25)).sum() / max(1, (r & ~A2).sum())))
m = A2 & (dB <= 4) & (LP < 25)
for k in ('K7', 'KC', 'KL'):
    mk = m & D[k]; T.append('d outline\tdark parent px within 4 px of the matte, key %s: places; parent / first-pass / third-file mean L* there\t%s; %s\tMEASURED' % (k, pl(mk), [round(float(x[mk].mean()), 1) if mk.any() else None for x in (LP, L1, L3)]))
ys, xs = np.nonzero(m); T.append('d outline\tthe px (x, y, key, parent L*, third L*)\t%s\tMEASURED' % [(int(x), int(y), 'K7' if D['K7'][y, x] else 'KC' if D['KC'][y, x] else 'KL', round(float(LP[y, x]), 0), round(float(L3[y, x]), 0)) for y, x in zip(ys, xs)])
p = os.path.dirname(os.path.abspath(__file__)) + '/PAB82-%s-OUTLINE.tsv' % JK; assert not os.path.exists(p); open(p, 'w').write('\n'.join(T) + '\n'); print('\n'.join(T[1:]))
