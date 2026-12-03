# survey91.py (PAB91 job 1, painter_ab): MEASURED survey and the two plans for root: ATT-TWIN-PLAN-10.tsv (att_twin_link1.py) and
# XZ-OFFER-10.txt (xz_cold10.py). A copy of survey86.py + mk9.py (PAB86) by their rules, and also: nothing written after 5:00 PM MT Dec 2
# (mtime before 2026-12-03 00:00 UTC), no landed file (link count 1 only; a landed file has a hard link under game/), never game/
# (not entered), never r6/build15-prep/; barred paths never opened. Packs in memory only to count; removes, moves, links nothing.
# Writes .s91.json, .readers91.txt, ATT-TWIN-PLAN-10.tsv, XZ-OFFER-10.txt, OFFER-10.tsv here (mode 'x').
import os, sys, time, json, hashlib, lzma, re, subprocess, collections
from multiprocessing import Pool
W = '/home/user/workspace/'; A = '/home/user/.perplexity/attachments/'; NOW = time.time(); O = W + 'r6/marks/out/pab91/'
CUT5 = 1764720000  # 2026-12-03 00:00:00 UTC = 5:00 PM MT Dec 2
BAR = re.compile(r'seat|score|root_only|root_view|ROOT-ONLY|QUAL-', re.I)
NOPACK = ('.xz', '.gz', '.tgz', '.zip', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.mp4', '.mp3', '.webm', '.bz2', '.7z', '.woff', '.woff2', '.ogg', '.wav')
OKDIR = ('r6/marks/inbox/', 'r6/marks/out/', 'r6/kit/inbox/', 'r6/kit/redraw/'); OKEXT = ('.webp', '.png', '.jpg', '.zip', '.npz', '.npy')
TOOL = re.compile(r'\.(py|sh|js|mjs|cjs|ts|html|css|bash)$'); MINE = ('r6/marks/out/pab8', 'r6/marks/out/pab9', 'r6/kit/out/pab8', 'r6/state/disk/')
clock = lambda: subprocess.run(['date'], env={'TZ': 'America/Boise'}, capture_output=True, text=True).stdout.strip()
blk = lambda x: -(-x // 4096) * 4096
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
        with open(p, 'rb') as f: b = f.read()
        return p, len(lzma.compress(b, preset=6)), len(b) == size
    except Exception as e: return p, None, str(e)
if __name__ == '__main__':
    out = dict(start=clock(), free0=[os.statvfs('/').f_bavail * 4096, os.statvfs('/dev/shm').f_bavail * os.statvfs('/dev/shm').f_frsize])
    files, barred, late, multi = [], 0, 0, 0
    for p in walk():
        try: st = os.lstat(p)
        except FileNotFoundError: continue
        if not os.path.isfile(p) or os.path.islink(p): continue
        if BAR.search(p[len(W):]): barred += 1; continue
        if p.startswith(O): continue
        if st.st_mtime >= CUT5: late += 1; continue
        if st.st_nlink != 1: multi += 1; continue
        files.append((p, st.st_size, st.st_blocks * 512, st.st_nlink, st.st_mtime, st.st_ino))
    out.update(files=len(files), barred=barred, after5pm=late, linkcount_over1=multi)
    cand = [(p, z) for p, z, b, n, m, i in files if NOW - m > 5 * 3600 + 900 and z >= 65536 and not p.lower().endswith(NOPACK) and not re.search(r'\.part\d+$', p)]
    with Pool(4) as pool: res = pool.map(pack, sorted(cand, key=lambda x: x[1]), chunksize=2)
    info = {p: (z, b) for p, z, b, n, m, i in files}
    xz = [(p, info[p][0], info[p][1], x) for p, x, full in res if x is not None]
    # readers by name (rg, game/ never entered)
    names = sorted({os.path.basename(p) for p, z, b, x in xz if b - blk(x) >= 65536})
    open('/tmp/pat91', 'w').write('\n'.join(names) + '\n')
    r = subprocess.run(['rg', '-F', '-o', '-I', '--no-messages', '-f', '/tmp/pat91', '-g', '!game/**', '-g', '!r6/build15-prep/**', '--with-filename', '--no-line-number', '.'], cwd=W, capture_output=True, text=True)
    RD = collections.defaultdict(set)
    for l in r.stdout.splitlines():
        f, n = l.split(':', 1); RD[n].add(f[2:] if f.startswith('./') else f)
    open(O + '.readers91.txt', 'x').write(''.join('%s\t%s\n' % (n, f) for n in sorted(RD) for f in sorted(RD[n])))
    rows = []
    for p, z, b, x in xz:
        fr = max(0, b - blk(x)); rel = p[len(W):]; n = os.path.basename(p)
        rd = sorted(f for f in RD.get(n, ()) if f != rel and not f.startswith(MINE))
        tools = [f for f in rd if TOOL.search(f)]
        if rel.startswith('r6/state/'): off, why = 'hold', 'root\'s live state folder'
        elif tools: off, why = 'hold', 'a tool or page names it: ' + '; '.join(tools[:3]) + (' (+%d)' % (len(tools) - 3) if len(tools) > 3 else '')
        elif fr < 65536: off, why = 'hold', 'frees under 64 KiB'
        else: off, why = 'offer', ('named only in records: ' + '; '.join(rd[:2]) + (' (+%d)' % (len(rd) - 2) if len(rd) > 2 else '')) if rd else 'no file outside game/ names it'
        rows.append(dict(kind='xz', what=rel, bytes=z, blocks=b, packed=x, freed=fr, offer=off, why=why))
    # attachment twins
    att = {}
    for d, ds, fs in os.walk(A):
        for f in fs:
            q = d + '/' + f; st = os.lstat(q)
            if os.path.isfile(q) and not os.path.islink(q): att.setdefault((f, st.st_size), []).append((q, st.st_nlink, st.st_ino, st.st_mtime))
    tw, seenA, seenC = [], set(), set()
    for p, z, b, n, m, i in sorted(files, key=lambda t: -t[1]):
        rel = p[len(W):]
        if not rel.startswith(OKDIR) or not rel.lower().endswith(OKEXT): continue
        for q, qn, qi, qm in att.get((os.path.basename(p), z), []):
            if qn == 1 and qm < CUT5 and q not in seenA and rel not in seenC and sha(q) == sha(p):
                tw.append((z, q, rel, b)); seenA.add(q); seenC.add(rel); break
    for z, a, c, b in tw: rows.append(dict(kind='att', what=c, bytes=z, blocks=b, packed='-', freed=b, offer='offer', why='twin of attachment ' + a.split('/')[-2][:8]))
    xo = sorted([r for r in rows if r['kind'] == 'xz' and r['offer'] == 'offer'], key=lambda r: -r['freed'])
    open(O + 'XZ-OFFER-10.txt', 'x').write(''.join(r['what'] + '\n' for r in xo))
    open(O + 'ATT-TWIN-PLAN-10.tsv', 'x').write(''.join('%d\t%s\t%s\n' % (z, a, c) for z, a, c, b in tw))
    T = ['line\tkind\twhat\tbytes\tblocks_now\tpacked_xz6\tB_freed_blocks\toffer\twhy']
    for k, r in enumerate(sorted(rows, key=lambda r: (r['kind'], r['offer'] != 'offer', -r['freed'])), 1):
        T.append('\t'.join(str(v) for v in (k, r['kind'], r['what'], r['bytes'], r['blocks'], r['packed'], r['freed'], r['offer'], r['why'][:110])))
    open(O + 'OFFER-10.tsv', 'x', encoding='utf-8').write('\n'.join(T) + '\n')
    out.update(xz_offer=len(xo), xz_freed=sum(r['freed'] for r in xo), xz_hold=sum(1 for r in rows if r['kind'] == 'xz' and r['offer'] == 'hold'),
               xz_hold_freed=sum(r['freed'] for r in rows if r['kind'] == 'xz' and r['offer'] == 'hold'), att=len(tw), att_freed=sum(t[3] for t in tw),
               largest_packed=max([r['packed'] for r in xo] or [0]), end=clock(), free1=[os.statvfs('/').f_bavail * 4096, os.statvfs('/dev/shm').f_bavail * os.statvfs('/dev/shm').f_frsize])
    json.dump(out, open(O + '.s91.json', 'x'), indent=0)
    print(json.dumps(out))
