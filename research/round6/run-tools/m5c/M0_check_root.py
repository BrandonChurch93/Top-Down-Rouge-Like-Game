#!/usr/bin/env python3
# root's own count on the 14 no-mark pictures (root made none of them). Reads only.
import csv, hashlib, os, sys
import numpy as np
from PIL import Image
W = '/home/user/workspace/'
def load(p):
    return np.asarray(Image.open(W + p).convert('RGB')).astype(np.int16)
def win(a, rgb, tol):
    r = np.array(rgb, dtype=np.int16)
    return (np.abs(a - r).max(axis=2) <= tol)
def edge(a):
    return win(a, (0x24, 0x08, 0x12), 6) | win(a, (0xFF, 0x9E, 0xB5), 10)
rows = list(csv.DictReader(open(W + 'r6/out/m5c/M0_handin.tsv', newline=''), delimiter='\t'))
out = [['label','id','new_sha_matches_handin','shape_same','old_ne_new_px','old_ne_new_bbox','edge_window_old_in_box8_px','edge_window_new_in_box8_px','edge_window_old_outside_box8_px','edge_window_new_outside_box8_px','base_file_on_disk','new_ne_base_px','verdict']]
ok = True
for r in rows:
    new, old = load(r['new_file']), load(r['old_file'])
    sha = hashlib.sha256(open(W + r['new_file'], 'rb').read()).hexdigest()
    same = new.shape == old.shape
    d = (new != old).any(axis=2) if same else None
    n = int(d.sum()) if same else -1
    if same and n:
        ys, xs = np.nonzero(d); bb = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
    else:
        bb = []
    m = np.zeros(new.shape[:2], bool)
    if bb: m[max(bb[1]-8,0):bb[3]+8, max(bb[0]-8,0):bb[2]+8] = True
    E_o, E_n = edge(old), edge(new)
    eo, en = int((E_o & m).sum()), int((E_n & m).sum())
    eo_out, en_out = int((E_o & ~m).sum()), int((E_n & ~m).sum())
    b = r['mark_free_base'].strip()
    bfile = os.path.isfile(W + b) if b and ' ' not in b else False
    nb = ''
    if bfile:
        base = load(b)
        nb = int((new != base).any(axis=2).sum()) if base.shape == new.shape else 'shape differs'
    v = 'pass' if (sha == r['sha256'] and same and en == 0 and eo > 0 and eo_out == en_out and n == int(r['changed_px_vs_old']) and (nb in ('', 0))) else 'FAIL'
    ok &= (v == 'pass')
    out.append(['MEASURED', r['id'], sha == r['sha256'], same, n, bb, eo, en, eo_out, en_out, bfile, nb, v])
with open('/dev/shm/root_m0_check.tsv', 'w') as f:
    for o in out: f.write('\t'.join(str(x) for x in o) + '\n')
print('\n'.join('\t'.join(str(x) for x in o) for o in out))
print('ALL PASS' if ok else 'SOME FAIL')
