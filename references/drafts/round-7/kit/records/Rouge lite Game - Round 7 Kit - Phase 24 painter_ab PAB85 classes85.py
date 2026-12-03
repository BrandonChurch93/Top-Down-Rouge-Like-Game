# classes85.py: PAB85 job 1, classes A, B and E by content (read only). Reads .survey85.xz and .maintree85b.xz; hashes only
# files that share a size (A), match a main blob size (B), or match an archive member size (E). Writes .classes85.xz ('x').
import lzma, json, collections, hashlib, os, zipfile, tarfile, time
S = [json.loads(l) for l in lzma.open('.survey85.xz', 'rt')]
M = json.load(lzma.open('.maintree85b.xz', 'rt'))
PIC = ('.png', '.webp', '.jpg', '.jpeg', '.gif', '.bmp', '.tif', '.tiff', '.zip', '.tar', '.gz', '.tgz', '.xz', '.7z', '.bz2', '.mp4', '.webm', '.mov', '.npy', '.npz')
def ispic(p): return p.lower().endswith(PIC)
H = {}
def h256(p):
    if p not in H:
        d = hashlib.sha256(); 
        with open(p, 'rb') as f:
            for b in iter(lambda: f.read(1 << 20), b''): d.update(b)
        H[p] = d.hexdigest()
    return H[p]
t0 = time.time()
# ---- A
by = collections.defaultdict(list)
for r in S:
    if r[1] >= 4096 and ispic(r[0]): by[r[1]].append(r)
A = []
for s, rs in by.items():
    if len({r[4] for r in rs}) < 2: continue
    g = collections.defaultdict(list)
    for r in rs:
        try: g[h256(r[0])].append(r)
        except OSError: pass
    for h, rr in g.items():
        if len({r[4] for r in rr}) > 1: A.append((h, rr))
print('A groups', len(A), round(time.time() - t0))
# ---- B
msz = collections.defaultdict(set)
for p, sh, sz in M['tree']: msz[sz].add(sh)
mpath = collections.defaultdict(list)
for p, sh, sz in M['tree']: mpath[sh].append(p)
B = []
for r in S:
    if r[1] >= 4096 and r[1] in msz:
        try: b = open(r[0], 'rb').read()
        except OSError: continue
        g = hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest()
        if g in msz[r[1]]: B.append((r, g, mpath[g][:3]))
print('B files', len(B), round(time.time() - t0))
# ---- E
E = []
sizeidx = collections.defaultdict(list)
for r in S: sizeidx[r[1]].append(r)
for r in S:
    p = r[0]
    if r[1] < 1_000_000 or r[3] != 1 or not (p.endswith('.zip') or p.endswith('.tar')): continue
    mem = []
    try:
        if p.endswith('.zip'):
            z = zipfile.ZipFile(p)
            for i in z.infolist():
                if i.is_dir(): continue
                d = hashlib.sha256(z.read(i)).hexdigest(); mem.append((i.filename, i.file_size, d))
        else:
            with tarfile.open(p) as z:
                for i in z:
                    if not i.isfile(): continue
                    d = hashlib.sha256(z.extractfile(i).read()).hexdigest(); mem.append((i.name, i.size, d))
    except Exception as e:
        E.append((r, 'unreadable: %s' % e, [])); continue
    res = []
    for n, sz, d in mem:
        hit = None
        for q in sizeidx.get(sz, []):
            if q[0] == p: continue
            try:
                if h256(q[0]) == d: hit = q[0]; break
            except OSError: pass
        res.append((n, sz, d, hit))
    E.append((r, 'ok', res))
print('E archives', len(E), round(time.time() - t0))
with lzma.open('.classes85.xz', 'xt') as f: json.dump(dict(A=A, B=B, E=E, H=H), f)
