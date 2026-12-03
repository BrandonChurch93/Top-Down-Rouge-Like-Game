# ownx85.py: row 39, my own read (before the painters' records): how far the laid px that equal neither witness exactly sit from each witness. Writes PAB85-ROW39-OWNX.tsv ('x').
import sys, os, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy import ndimage as nd
from load85 import *
J = JOBS['ROW39']; TA, P, M, MO, info, modes = load(J); F = M['paint_fp']; C = (TA != P).any(-1)
E = {k: (TA == A).all(-1) for k, A in MO.items()}; N = F & C & ~E['m3_t2'] & ~E['m3_t1']
T = ['part\titem\tvalue\tlabel']
for k, A in MO.items():
    d = np.abs(TA - A)[N].max(1); T.append('witnessed\tlaid px equal to neither witness (%d): max |take - %s| over channels: p50 / p90 / p99 / max; share <= 2 / <= 5\t%s / %s / %s / %s; %.3f / %.3f\tMEASURED' % (cnt := int(N.sum()), k, *np.percentile(d, [50, 90, 99]).round(1).tolist(), int(d.max()), (d <= 2).mean(), (d <= 5).mean()))
    s = (TA - A)[N]; T.append('witnessed\tmean take - %s on them, R,G,B\t%s\tMEASURED' % (k, s.mean(0).round(2).tolist()))
mix = np.abs(TA - (MO['m3_t2'] + MO['m3_t1']) / 2)[N].max(1); T.append('witnessed\tmax |take - mean of the two witnesses| on them: p50 / p90 / max\t%s\tMEASURED' % np.percentile(mix, [50, 90, 100]).round(1).tolist())
T.append('witnessed\tthose px by column span / row span\t%s\tMEASURED' % [int(v) for v in (np.nonzero(N.any(0))[0][[0, -1]].tolist() + np.nonzero(N.any(1))[0][[0, -1]].tolist())])
T.append('clock\tend\t%s\tMEASURED' % subprocess.run(['date'], env={'TZ': 'America/Boise'}, capture_output=True, text=True).stdout.strip())
open('PAB85-ROW39-OWNX.tsv', 'x').write('\n'.join(T) + '\n'); print('\n'.join(T))
