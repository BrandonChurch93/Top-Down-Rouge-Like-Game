#!/usr/bin/env python3
"""take.py <attachment dir> <name:bytes:md5> [...] : check each tar's bytes and md5 against the worker's mail, then receive them
(receive.py lead/farm/r4 <snapshot epoch>). Stops before receiving if one differs or is missing."""
import sys, os, hashlib, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
EPOCH = open(os.path.join(HERE, 'snapshot_epoch')).read().strip() if os.path.exists(os.path.join(HERE, 'snapshot_epoch')) else '1796215738'
d = sys.argv[1]; bad = 0; tars = []
for spec in sys.argv[2:]:
    name, size, md5 = spec.split(':'); p = os.path.join(d, name)
    if not os.path.isfile(p): print('MISSING', p); bad += 1; continue
    b = open(p, 'rb').read(); got = hashlib.md5(b).hexdigest()
    ok = (len(b) == int(size.replace(',', '')) and got == md5)
    print(('ok   ' if ok else 'DIFF ') + name, len(b), got)
    bad += 0 if ok else 1; tars.append(p)
if bad: print('STOP: nothing received'); sys.exit(1)
sys.exit(subprocess.call([sys.executable, os.path.join(HERE, '..', 'receive.py'), HERE, EPOCH] + tars))
