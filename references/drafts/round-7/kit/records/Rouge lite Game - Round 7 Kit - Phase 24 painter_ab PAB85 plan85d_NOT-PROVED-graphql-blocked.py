# plan85.py: PAB85 job 1, DISK-PLAN-8 (read only). From .survey85.xz, .maintree85b.xz, .classes85.xz, .arch85.xz; reader searches by
# plan85d: main's tools read by GraphQL in batches of 100 (REST per blob hit the rate limit).
# plan85c: as plan85; rg is given the workspace's top entries other than game/ (globs had let game/ in), with the rg exclusions placed last (they were overridden), plus main's tools read through the API.
# rg (fixed strings) over tools (.py .sh .mjs .js .cjs, not node_modules), pages (.html), stage plans (STAGE-PLAN*.md) and orders
# (*_sent.txt) in /home/user/workspace (not game/). Writes DISK-PLAN-8.tsv, the tool lists and .plan85.json, mode 'x'. Removes nothing.
import lzma, json, collections, os, re, subprocess, time, lzma as xz
os.environ['TZ'] = 'America/Boise'; time.tzset()
WS = '/home/user/workspace/'; NOW = time.time()
S = [json.loads(l) for l in lzma.open('.survey85.xz', 'rt')]
C = json.load(lzma.open('.classes85.xz', 'rt')); AR = json.load(lzma.open('.arch85.xz', 'rt')); MT = json.load(lzma.open('.maintree85b.xz', 'rt'))
FREE0 = int(subprocess.run(['df', '-B1', '--output=avail', '/'], capture_output=True, text=True).stdout.split()[-1]); CLOCK0 = time.strftime('%I:%M:%S %p MT')
TOPS = sorted(WS + x for x in os.listdir(WS) if x != 'game')
def rel(p): return p[len(WS):] if p.startswith(WS) else p
NEVER = re.compile(r'build15-prep|references/approved/')
def readers(pats):
    """pattern -> list of reader files (tools, pages, stage plans, orders) naming it."""
    pats = sorted(set(pats)); out = collections.defaultdict(list)
    if not pats: return out
    pf = '.rgpat85'; open(pf, 'w').write('\n'.join(pats) + '\n')
    cmd = ['rg', '-o', '-F', '-f', pf, '--no-messages',
           '-g', '*.py', '-g', '*.sh', '-g', '*.mjs', '-g', '*.js', '-g', '*.cjs', '-g', '*.html', '-g', 'STAGE-PLAN*.md', '-g', '*_sent.txt',
           '-g', '!**/node_modules/**'] + TOPS   # game/ is never handed to rg: only the other top entries of the workspace are
    r = subprocess.run(cmd, capture_output=True, text=True)
    os.remove(pf)
    for l in r.stdout.splitlines():
        f, _, m = l.partition(':')
        assert not f.startswith(WS + 'game/'), f
        if f.startswith(WS + 'r6/marks/out/pab85/'): continue
        if f not in out[m]: out[m].append(f)
    for p, data in mainblobs():
        for m in pats:
            if m.encode() in data and ('main:' + p) not in out[m]: out[m].append('main:' + p)
    return out
_MB = []
def mainblobs():
    """main's tools, pages, stage plans and orders, read through the API into memory only (nothing written)."""
    if _MB: return _MB
    t = [b for b in MT['tree'] if re.search(r'(\.py|\.sh|\.mjs|\.js|\.cjs|\.html|_sent\.txt)$|STAGE-PLAN[^/]*\.md$', b[0]) and '/node_modules/' not in b[0]]
    import time as _t
    q0 = 'query{repository(owner:"BrandonChurch93",name:"Top-Down-Rouge-Like-Game"){%s}}'
    for i in range(0, len(t), 100):
        part = t[i:i + 100]
        q = q0 % ' '.join('b%d:object(oid:"%s"){... on Blob{text isTruncated isBinary}}' % (j, x[1]) for j, x in enumerate(part))
        for k in range(4):
            r = subprocess.run(['gh', 'api', 'graphql', '-f', 'query=' + q], capture_output=True)
            if r.returncode == 0: break
            _t.sleep(30)
        else: raise SystemExit('graphql failed at %d: %s' % (i, r.stderr[:300]))
        d = json.loads(r.stdout)['data']['repository']
        for j, x in enumerate(part):
            o = d['b%d' % j]
            if o is None or o['isBinary'] or o['text'] is None: MBSTAT.setdefault('unread', []).append(x[0]); continue
            if o['isTruncated']: MBSTAT.setdefault('truncated', []).append(x[0])
            _MB.append((x[0], o['text'].encode()))
        _t.sleep(2)
    MBSTAT.update(n=len(_MB), bytes=sum(len(x[1]) for x in _MB))
    return _MB
MBSTAT = {}
ROWS = []   # class, path, files, bytes_on_disk, freed, proof, risk, step, readers
# ---------- A
AL = []
for h, rr in C['A']:
    inos = collections.defaultdict(list)
    for r in rr: inos[r[4]].append(r)
    def score(i): rs = inos[i]; return (any('/r5/' in r[0] for r in rs), rs[0][3], -min(len(r[0]) for r in rs))
    keep = max(inos, key=score); kp = sorted(inos[keep])[0][0]
    for i, rs in inos.items():
        if i == keep: continue
        for r in rs:
            p = r[0]
            if r[3] != 1 or p.startswith('/tmp/') or NEVER.search(p) or '/r5/' in p: continue
            AL.append((r[1], p, kp, r[2], h))
for b, p, kp, blk, h in AL:
    ROWS.append(('A', rel(p), 1, blk, blk, 'sha256 %s equal to the kept path (both read in full, MEASURED); link count 1' % h, 'none for the bytes; the path changes inode, a later write through either path would show in both', 'ln -f (hard link) "%s" <- "%s"' % (kp, p), ''))
# root's 23
root23 = [l.rstrip('\n').split('\t') for l in open('/tmp/dups_1320.tsv')]
mineA = {(p) for _, p, _, _, _ in AL} | {kp for _, _, kp, _, _ in AL}
r23 = [(x, (x[2] in mineA or x[3] in mineA)) for x in root23]
# ---------- B
bdir = collections.defaultdict(list)
for r, g, mp in C['B']:
    if r[3] == 1: bdir[os.path.dirname(r[0])].append((r, g, mp))
SKIPB = re.compile(r'^(r6/marks/|r6/kit/redraw/inbox/|r6/kit/inbox/|r6/state/|r5/|r6/run-tools/|r6/tools/|r6/code/|r6/kit/tools/|r6/kit/out/|r6/kit/redraw/sen|r6/inbox/|/home/user/\.perplexity/)|build15-prep|deploy')
cand = {d: v for d, v in bdir.items() if not SKIPB.search(rel(d) + '/')}
rd = readers([rel(d) for d in cand] + [os.path.basename(d) for d in cand if len(os.path.basename(d)) >= 8])
BKEPT = collections.Counter()
for d, v in sorted(cand.items(), key=lambda x: -sum(r[0][2] for r in x[1])):
    rs = rd.get(rel(d), []) + rd.get(os.path.basename(d), [])
    fr = sum(r[0][2] for r in v)
    ROWS.append(('B', rel(d) + '/', len(v), fr, 0 if rs else fr, 'git blob id of each of the %d files equals a blob of main %s (MEASURED); e.g. %s' % (len(v), MT['head'][:8], v[0][2][0]),
                 'bytes come back only from main (git or the API)', ('rm the %d listed files (list B-REMOVE-LIST.txt)' % len(v)) if not rs else 'none: a reader names it', '; '.join(rel(x) for x in rs[:3]) or 'none found by name (folder path and folder name searched)'))
for d, v in bdir.items():
    if d not in cand: BKEPT[rel(d).split('/')[0] + '/' + (rel(d).split('/')[1] if '/' in rel(d) else '')] += sum(r[0][2] for r in v)
# ---------- C
tmpd = collections.defaultdict(lambda: [0, 0, 0])
for p, s, b, nl, ino, mt in S:
    if p.startswith('/tmp/'):
        top = '/tmp/' + p.split('/')[2]; t = tmpd[top]; t[0] += b if nl == 1 else 0; t[1] += 1; t[2] = max(t[2], mt)
named = readers([os.path.basename(k) for k in tmpd if len(os.path.basename(k)) >= 5])
recnamed = collections.defaultdict(list)
pf = '.rgpat85b'; open(pf, 'w').write('\n'.join('/tmp/' + os.path.basename(k) for k in tmpd) + '\n')
r = subprocess.run(['rg', '-o', '-F', '-f', pf, '--no-messages', '-g', '!**/node_modules/**'] + TOPS, capture_output=True, text=True); os.remove(pf)
for l in r.stdout.splitlines():
    f, _, m = l.partition(':')
    assert not f.startswith(WS + 'game/'), f
    if f.startswith(WS + 'r6/marks/out/pab85/'): continue
    if f not in recnamed[m]: recnamed[m].append(f)
for k, (b, n, mt) in sorted(tmpd.items(), key=lambda x: -x[1][0]):
    if b < 65536: continue
    nm = recnamed.get(k, []); rds = named.get(os.path.basename(k), [])
    hot = NOW - mt < 3600; rootish = 'root' in k.lower() or 'ROOT' in k
    ok = not nm and not rds and not hot and not rootish
    why = 'changed in the last hour' if hot else 'root\'s by its name' if rootish else ('named in %s' % '; '.join(rel(x) for x in (nm + rds)[:2])) if (nm or rds) else 'no record or tool names it'
    ROWS.append(('C', k, n, b, b if ok else 0, why + ' (MEASURED, rg over the workspace outside game/, and main\'s tools through the API)', 'scratch; not rebuilt', ('rm -r "%s"' % k) if ok else 'none: ' + why, '; '.join(rel(x) for x in (nm + rds)[:3])))
pyc = collections.defaultdict(int)
for p, s, b, nl, ino, mt in S:
    if '/__pycache__/' in p and nl == 1: pyc[p.split('/__pycache__/')[0] + '/__pycache__'] += b
ROWS.append(('C', '__pycache__ folders (%d) outside game/' % len(pyc), sum(1 for p in S if '/__pycache__/' in p[0]), sum(pyc.values()), sum(pyc.values()), 'compiled Python; Python makes it again on import (STATED)', 'none', 'rm -r each listed folder (C-PYCACHE-LIST.txt)', ''))
cache = collections.defaultdict(int)
for p, s, b, nl, ino, mt in S:
    if p.startswith('/home/user/.cache/') and nl == 1: cache['/home/user/.cache/' + p.split('/')[4]] += b
for k, b in sorted(cache.items(), key=lambda x: -x[1]):
    pw = 'ms-playwright' in k
    ROWS.append(('C', k, 0, b, 0 if pw else b, 'cache (MEASURED size)', 'playwright\'s browsers: needs network to fetch again' if pw else 'remade on use (STATED)', 'none: browsers for playwright' if pw else 'rm -r "%s"' % k, ''))
# ---------- D
EXD = re.compile(r'(landed\.json|\.py$|\.js$|\.mjs$|\.cjs$|STAGE-PLAN|LANDED|BRIEF|STATE|^r6/marks/|^r6/pp/|^r6/keep/|^r6/deliver/|^r6/tools/|^r6/kit/tools/|^r6/run-tools/|^r6/kit/out/pab70/|^r6/kit/redraw/sent/|^r6/kit/redraw/send/|x_mail_dec2/|^r6/state/disk/|^sw/|deploy|^r6/preview/|^r5/|build15-prep|references/approved|\.html?$|\.xz$|\.gz$)')
TXT = ('.md', '.txt', '.tsv', '.csv', '.json', '.log', '.jsonl', '.yaml', '.yml', '.svg', '.xml')
DL = []; dsum = [0, 0]
for p, s, b, nl, ino, mt in S:
    if not p.startswith(WS) or nl != 1 or s < 16384 or NOW - mt < 8 * 3600 or not p.lower().endswith(TXT): continue
    rp = rel(p)
    if EXD.search(rp): continue
    try: x = len(xz.compress(open(p, 'rb').read(), preset=6))
    except OSError: continue
    xb = -(-x // 4096) * 4096; fr = max(0, b - xb)
    if fr <= 0: continue
    DL.append((rp, s, b, xb, fr)); dsum[0] += b; dsum[1] += fr
ROWS.append(('D', 'cold text, %d files (list D-XZ-LIST.txt)' % len(DL), len(DL), dsum[0], dsum[1], 'xz -k then xz -t and a byte compare of xz -dc against the file before the original goes (root\'s tool); xz sizes MEASURED here in memory at preset 6', 'a reader that opens the plain name fails until unpacked', 'xz each listed path (D-XZ-LIST.txt)', ''))
# ---------- E
for r, st, res in AR:
    p = r[0]; lo = [m for m in res if m[3]]; miss = [m for m in res if not m[3]]
    full = st == 'ok' and res and not miss
    ROWS.append(('E', rel(p), len(res), r[2], r[2] if full and not NEVER.search(p) else 0,
                 ('every member (%d) byte-equal (sha256) to a loose file, e.g. %s' % (len(res), rel(lo[0][3]))) if full else ('%s; %d of %d members loose, %d only on main, %d found nowhere outside game/' % (st[:40], len(lo), len(res), sum(1 for m in miss if m[4]), sum(1 for m in miss if not m[4]))),
                 'the archive as one file (its order of members, times and modes) is not kept', ('rm "%s"' % p) if full else 'none: a member is held only inside', ''))
# ---------- F
FD = ['/home/user/node_modules', '/home/user/.local', '/home/user/.perplexity/attachments', WS + 'r6/out', WS + 'r6/deliver', WS + 'r6/tk', WS + 'r6/gen', WS + 'r6/preview', WS + 'r6/deliver-build13',
      WS + 'blender-test', WS + 'motion-test', WS + 'motion-test-raw', WS + 'r6/tests', WS + 'r6/stage14', WS + 'rr6-deploy', WS + 'rr-deploy', WS + 'rr5-deploy', WS + 'bt-deploy', WS + 'mt-deploy', WS + 'rr-pagea', WS + 'r6/tmp/prev-deploy']
fr = readers([rel(d) for d in FD] + ['playwright', 'blender-test', 'motion-test', 'motion-test-raw', 'deliver-build13', 'rr6-deploy', 'rr5-deploy', 'rr-deploy', 'bt-deploy', 'mt-deploy', 'rr-pagea', 'prev-deploy'])
for d in FD:
    b = sum(x[2] for x in S if x[0].startswith(d + '/') and x[3] == 1); ml = sum(x[2] for x in S if x[0].startswith(d + '/') and x[3] > 1)
    n = sum(1 for x in S if x[0].startswith(d + '/'))
    key = 'playwright' if d.endswith('node_modules') else os.path.basename(d)
    rs = fr.get(rel(d), []) + fr.get(key, [])
    ROWS.append(('F', rel(d) + '/', n, b, 0, 'single-link blocks MEASURED; %s B more in multi-link files (shared, 0 freed)' % format(ml, ','), 'not proved: root to rule', 'none proposed', ('%d readers, e.g. ' % len(set(rs)) + '; '.join(sorted(set(rel(x) for x in rs))[:3])) if rs else 'no reader found by name'))
# ---------- write
cols = ['class', 'path', 'files', 'bytes_on_disk', 'bytes_freed', 'proof', 'risk', 'step', 'readers']
with open('DISK-PLAN-8.tsv', 'x') as f:
    f.write('\t'.join(cols) + '\n')
    for r in ROWS: f.write('\t'.join(str(x).replace('\t', ' ') for x in r) + '\n')
with open('A-LINKS.tsv', 'x') as f:
    for b, p, kp, blk, h in sorted(AL, key=lambda x: -x[3]): f.write('%d\t%s\t%s\n' % (b, p, kp))
with open('D-XZ-LIST.txt', 'x') as f: f.write(''.join(x[0] + '\n' for x in sorted(DL)))
with open('B-REMOVE-LIST.txt', 'x') as f:
    for r in ROWS:
        if r[0] == 'B' and r[4]:
            for x in cand[WS + r[1].rstrip('/')] if not r[1].startswith('/') else cand[r[1].rstrip('/')]: f.write('%s\t%s\n' % (rel(x[0][0]), x[1]))
with open('C-PYCACHE-LIST.txt', 'x') as f: f.write(''.join(rel(k) + '\n' for k in sorted(pyc)))
tot = collections.Counter(); 
for r in ROWS: tot[r[0]] += r[4]
json.dump(dict(free0=FREE0, clock0=CLOCK0, tot=tot, r23=r23, nA=len(AL), BKEPT=BKEPT, head=MT['head'], mainblobs=MBSTAT), open('.plan85d.json', 'x'))
print(FREE0, CLOCK0, dict(tot), 'A links', len(AL), 'root23 found', sum(1 for x in r23 if x[1]), 'D files', len(DL))
