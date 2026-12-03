# survey86.py (PAB86 job 2, painter_ab): MEASURED survey for DISK-PLAN-9. Removes, moves, links and packs nothing; packs in memory only to count.
# Scope: /home/user/workspace except game/ (never entered), r6/build15-prep/ (xz_cold10.py refuses it) and .git folders; barred paths
# (seat, score, root_only, root_view, ROOT-ONLY, QUAL-) are never opened. Writes .s86.json here (mode 'x').
import os, sys, time, json, hashlib, lzma, re, subprocess
from multiprocessing import Pool
W = '/home/user/workspace/'; A = '/home/user/.perplexity/attachments/'; NOW = time.time()
BAR = re.compile(r'seat|score|root_only|root_view|ROOT-ONLY|QUAL-', re.I)
NOPACK = ('.xz', '.gz', '.tgz', '.zip', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.mp4', '.mp3', '.webm', '.bz2', '.7z', '.woff', '.woff2', '.ogg', '.wav')
OKDIR = ('r6/marks/inbox/', 'r6/marks/out/', 'r6/kit/inbox/', 'r6/kit/redraw/'); OKEXT = ('.webp', '.png', '.jpg', '.zip', '.npz', '.npy')
clock = lambda: subprocess.run(['date'], env={'TZ': 'America/Boise'}, capture_output=True, text=True).stdout.strip()
def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()
def walk():
    for top in sorted(os.listdir(W)):
        if top == 'game': continue
        p = W + top
        if os.path.islink(p): continue
        if os.path.isfile(p): yield p; continue
        for d, ds, fs in os.walk(p):
            ds[:] = [x for x in ds if x != '.git' and not (d + '/' + x).startswith(W + 'r6/build15-prep')]
            for f in fs: yield d + '/' + f
def pack(a):
    p, size = a
    try:
        with open(p, 'rb') as f: b = f.read(16 << 20)
        x = len(lzma.compress(b, preset=6)); full = len(b) == size
        return p, x if full else int(x * size / max(1, len(b))), full
    except Exception as e: return p, None, str(e)
if __name__ == '__main__':
    out = dict(start=clock(), free0=[os.statvfs('/').f_bavail * 4096, os.statvfs('/dev/shm').f_bavail * os.statvfs('/dev/shm').f_frsize])
    R27B = {W + 'r6/' + r[5] for r in json.load(open(W + 'r6/marks/out/pab86/land_r27b/.r27b-state.json'))['rows']}
    files, barred = [], 0
    for p in walk():
        try: st = os.lstat(p)
        except FileNotFoundError: continue
        if not os.path.isfile(p) or os.path.islink(p): continue
        if BAR.search(p[len(W):]): barred += 1; continue
        files.append((p, st.st_size, st.st_blocks * 512, st.st_nlink, st.st_mtime, st.st_ino))
    out['files'] = len(files); out['barred'] = barred
    cand = [(p, z) for p, z, b, n, m, i in files if n == 1 and NOW - m > 5 * 3600 + 900 and z >= 65536 and not p.lower().endswith(NOPACK) and p not in R27B and not re.search(r'\.part\d+$', p)]
    young = [(p, z) for p, z, b, n, m, i in files if n == 1 and NOW - m <= 5 * 3600 + 900 and z >= 65536 and not p.lower().endswith(NOPACK)]
    out['xz_young'] = sorted(young, key=lambda x: -x[1])[:40]
    with Pool(2) as pool: res = pool.map(pack, sorted(cand, key=lambda x: x[1]), chunksize=4)
    info = {p: (z, b) for p, z, b, n, m, i in files}
    out['xz'] = [(p, info[p][0], info[p][1], x, full) for p, x, full in res if x is not None]
    # attachment twins: a filed copy (picture/archive) under OKDIR whose bytes equal an attachment of the same name, both link count 1
    att = {}
    for d, ds, fs in os.walk(A):
        for f in fs:
            q = d + '/' + f; st = os.lstat(q)
            if os.path.isfile(q) and not os.path.islink(q): att.setdefault((f, st.st_size), []).append((q, st.st_nlink, st.st_ino))
    tw = []
    for p, z, b, n, m, i in files:
        rel = p[len(W):]
        if not rel.startswith(OKDIR) or not rel.lower().endswith(OKEXT): continue
        for q, qn, qi in att.get((os.path.basename(p), z), []):
            if qi == i: tw.append((z, q, rel, b, 'already linked')); break
            if n == 1 and qn == 1 and sha(q) == sha(p): tw.append((z, q, rel, b, 'twin')); break
    out['att'] = tw
    out['all'] = [(p[len(W):], z, b, n) for p, z, b, n, m, i in files]
    out['end'] = clock(); out['free1'] = [os.statvfs('/').f_bavail * 4096, os.statvfs('/dev/shm').f_bavail * os.statvfs('/dev/shm').f_frsize]
    json.dump(out, open(W + 'r6/marks/out/pab86/.s86.json', 'x'))
    print(out['start'], out['end'], len(files), barred, len(cand), sum(1 for t in tw if t[4] == 'twin'), sum(t[3] for t in tw if t[4] == 'twin'))
