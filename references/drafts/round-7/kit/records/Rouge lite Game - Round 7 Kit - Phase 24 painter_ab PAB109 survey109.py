# survey109.py (PAB109 job 1, painter_ab): TWIN-PLAN-10. For each row of root's r6/state/disk10/CLONE-SINGLE-LINK-1.tsv, find
# every regular file under /home/user/workspace/ with one hard link, on the clone's file system, with the same bytes and sha256,
# outside game/, r6/state/, rr6-deploy/ and the closed paths. Reads only files whose size equals a row's; game/ is never entered
# (its device is read by one stat of the folder itself). Writes TWIN-PLAN-10.tsv and TWIN-SURVEY-10.txt (mode 'x').
import hashlib, os, re, stat, sys, time, collections
os.environ['TZ'] = 'America/Boise'; time.tzset()
WS = '/home/user/workspace/'; O = WS + 'r6/marks/out/pab109/'
LIST = WS + 'r6/state/disk10/CLONE-SINGLE-LINK-1.tsv'
CLOSED = re.compile(r'seat|score|root_only|root_view|ROOT-ONLY|QUAL-', re.I)
NEVER = re.compile(r'(^|/)pcd(71|74|7[6-9]|80|83)(/|$)|AT1-1|AT2-5|AT93-1', re.I)   # painter_ab's standing never-open paths
TOPX = ('game/', 'r6/state/', 'rr6-deploy/')
t0 = time.strftime('%I:%M:%S %p MT, %a %b %d %Y')
lt = open(LIST, 'rb').read(); lsha = hashlib.sha256(lt).hexdigest()
rows = []
for l in lt.decode('utf-8', 'surrogateescape').split('\n'):
    if not l or l.startswith('#') or l.startswith('path\t'): continue
    p, b, d, s = l.split('\t'); rows.append((p, int(b), int(d), s))
bysz = collections.defaultdict(list)
for r in rows:
    if r[1] > 0: bysz[r[1]].append(r)
gdev = os.stat(WS + 'game').st_dev
seen = n_files = n_hashed = b_hashed = 0; closed = collections.Counter(); multi = 0
found = []
def walk(d, rel):
    global n_files, n_hashed, b_hashed, multi
    try: it = list(os.scandir(d))
    except OSError as e: closed['unreadable folder'] += 1; return
    for e in it:
        r = rel + e.name
        if e.is_dir(follow_symlinks=False):
            if (r + '/').startswith(TOPX) or e.name == 'game' and rel == '': continue
            if CLOSED.search(e.name): closed['closed folder'] += 1; continue
            if NEVER.search(r): closed['never-open folder'] += 1; continue
            walk(e.path, r + '/'); continue
        if not e.is_file(follow_symlinks=False): continue
        n_files += 1
        st = e.stat(follow_symlinks=False)
        if st.st_size not in bysz: continue
        if CLOSED.search(r): closed['closed file'] += 1; continue
        if NEVER.search(r): closed['never-open file'] += 1; continue
        if st.st_nlink != 1: multi += 1; continue
        if st.st_dev != gdev: closed['other file system'] += 1; continue
        h = hashlib.sha256()
        with open(e.path, 'rb') as f:
            for ch in iter(lambda: f.read(1 << 20), b''): h.update(ch)
        n_hashed += 1; b_hashed += st.st_size
        hx = h.hexdigest()
        for c in bysz[st.st_size]:
            if c[3] == hx: found.append((st.st_blocks * 512, c[1], hx, c[0], r))
walk(WS.rstrip('/'), '')
# a twin may match several clone rows (clone duplicates): keep one clone file per twin (the first by path), list the rest
bytwin = collections.defaultdict(list)
for f in found: bytwin[f[4]].append(f)
plan = sorted((sorted(v, key=lambda x: x[3])[0] for v in bytwin.values()), key=lambda x: (-x[0], x[3], x[4]))
dupc = sum(len(v) - 1 for v in bytwin.values())
with open(O + 'TWIN-PLAN-10.tsv', 'x') as f:
    f.write('on_disk\tbytes\tsha256\tclone\ttwin\n' + ''.join('%d\t%d\t%s\t%s\t%s\n' % x for x in plan))
top = collections.defaultdict(lambda: [0, 0])
for x in plan:
    k = x[4].split('/')[0] + '/' + (x[4].split('/')[1] + '/' if x[4].startswith('r6/') and x[4].count('/') > 1 else '')
    top[k][0] += 1; top[k][1] += x[0]
cl = collections.defaultdict(lambda: [0, 0, 0])
crow = {}
for x in plan:
    k = '/'.join(x[3].split('/')[1:3]) if x[3].startswith('game/references/') else x[3].split('/')[1]
    cl[k][0] += 1; cl[k][1] += x[0]; crow.setdefault(x[3], 0); crow[x[3]] += 1
for x in plan:
    k = '/'.join(x[3].split('/')[1:3]) if x[3].startswith('game/references/') else x[3].split('/')[1]
F = lambda b: format(b, ',')
out = ['TWIN-SURVEY-10 (MEASURED) start %s, end %s' % (t0, time.strftime('%I:%M:%S %p MT')),
       "root's list: %s, %d B, sha256 %s, %d rows (%d with bytes > 0)" % (LIST[len(WS):], len(lt), lsha, len(rows), sum(1 for r in rows if r[1] > 0)),
       'walked: every folder under /home/user/workspace/ except game/, r6/state/, rr6-deploy/, closed and never-open names; regular files seen %d; of a row\'s size: hashed %d (%s B); with more than one link, not taken: %d' % (n_files, n_hashed, F(b_hashed), multi),
       'left out by name or system: ' + ', '.join('%s %d' % kv for kv in sorted(closed.items())),
       'plan rows (twins): %d, on disk %s B; clone files with a twin: %d (%d of them with more than one twin); twins that match more than one clone file (one taken): %d' % (len(plan), F(sum(x[0] for x in plan)), len(crow), sum(1 for v in crow.values() if v > 1), dupc),
       '', 'by the twin\'s top folder: rows, on disk B']
out += ['  %s\t%d\t%s' % (k, v[0], F(v[1])) for k, v in sorted(top.items(), key=lambda kv: -kv[1][1])]
out += ['', 'by the clone file\'s folder: rows, on disk B (twin blocks)']
out += ['  %s\t%d\t%s' % (k, v[0], F(v[1])) for k, v in sorted(cl.items(), key=lambda kv: -kv[1][1])]
open(O + 'TWIN-SURVEY-10.txt', 'x').write('\n'.join(out) + '\n'); print('\n'.join(out))
