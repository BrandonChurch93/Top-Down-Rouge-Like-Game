# mk9.py (PAB86 job 2, painter_ab): DISK-PLAN-9.md / .tsv and the two lists root's tools read (XZ-OFFER-9.txt, ATT-TWIN-PLAN-9.tsv), from
# .s86.json (survey86.py), .full86.json (full86.py), .readers86.txt (rg by name, game/ never entered) and .status86.json (status86.py). Mode 'x'.
import json, os, re, zlib, subprocess, collections
W = '/home/user/workspace/'; O = W + 'r6/marks/out/pab86/'
clock = lambda: subprocess.run(['date'], env={'TZ': 'America/Boise'}, capture_output=True, text=True).stdout.strip()
F = lambda b: format(int(b), ',')
s = json.load(open(O + '.s86.json')); full = json.load(open(O + '.full86.json')); st8 = json.load(open(O + '.status86.json'))
blk = lambda x: -(-x // 4096) * 4096
# readers by name
RD = collections.defaultdict(set)
for l in open(O + '.readers86.txt', encoding='utf-8', errors='replace'):
    c, rest = l.strip().split(' ', 1); f, n = rest.rsplit(':', 1); RD[n].add(f)
TOOL = re.compile(r'\.(py|sh|js|mjs|cjs|ts|html|css|bash)$')
MINE = ('r6/marks/out/pab8', 'r6/kit/out/pab8', 'r6/state/disk/')
rows = []
for p, z, b, x, isfull in s['xz']:
    if not isfull: x = full[p]
    fr = max(0, b - blk(x)); rel = p[len(W):]; n = os.path.basename(p)
    rd = sorted(f for f in RD.get(n, ()) if f != rel and not f.startswith(MINE))
    tools = [f for f in rd if TOOL.search(f)]
    if rel.startswith('r6/state/'): off, why = 'hold', 'root\'s live state folder'
    elif tools: off, why = 'hold', 'a tool or page names it: ' + '; '.join(tools[:3]) + (' (+%d)' % (len(tools) - 3) if len(tools) > 3 else '')
    elif fr < 65536: off, why = 'hold', 'frees under 64 KiB'
    else: off, why = 'offer', ('named only in records: ' + '; '.join(rd[:2]) + (' (+%d)' % (len(rd) - 2) if len(rd) > 2 else '')) if rd else 'no file outside game/ names it'
    rows.append(dict(kind='xz', what=rel, files=1, bytes=z, blocks=b, packed=x, freed=fr, offer=off, why=why, tool='r6/tools/xz_cold10.py',
                     cmd="DRYRUN=1 python3 -B r6/tools/xz_cold10.py '%s'" % rel.replace("'", "'\\''"),
                     risk='R1'))
# attachment twins: one attachment per copy and one copy per attachment (the tool asserts both)
seenA, seenC, tw = set(), set(), []
for z, a, c, b, kind in sorted(s['att'], key=lambda t: -t[3]):
    if kind != 'twin' or a in seenA or c in seenC: continue
    seenA.add(a); seenC.add(c); tw.append((z, a, c, b))
A8 = {l.split('\t')[2][len(W):] for l in open(W + 'r6/marks/out/pab85/A-LINKS.tsv').read().splitlines() if l.strip()}
for z, a, c, b in tw:
    rows.append(dict(kind='att', what=c, files=1, bytes=z, blocks=b, packed='-', freed=b, offer='offer', why='twin of attachment %s%s' % (a.split('/')[-2][:8], '; DISK-PLAN-8 A' if c in A8 else ''),
                     tool='r6/tools/att_twin_link1.py', cmd='step 1 (ATT-TWIN-PLAN-9.tsv)',
                     risk='R2'))
offer = [r for r in rows if r['offer'] == 'offer']; xo = [r for r in offer if r['kind'] == 'xz']; ao = [r for r in offer if r['kind'] == 'att']
open(O + 'XZ-OFFER-9.txt', 'x').write(''.join(r['what'] + '\n' for r in sorted(xo, key=lambda r: -r['freed'])))
open(O + 'ATT-TWIN-PLAN-9.tsv', 'x').write(''.join('%d\t%s\t%s\n' % (z, a, c) for z, a, c, b in tw))
# landing 27 cost on / (loose git objects at zlib level 1, git's default for loose objects; blocks)
R27B = json.load(open(W + 'r6/marks/out/pab86/land_r27b/.r27b-state.json'))['rows']
lc = sum(blk(len(zlib.compress(b'blob %d\0' % r[3] + open(W + 'r6/' + r[5], 'rb').read(), 1))) for r in R27B)
free_now = os.statvfs('/').f_bavail * 4096; shm_now = os.statvfs('/dev/shm').f_bavail * os.statvfs('/dev/shm').f_frsize
xb = sum(r['freed'] for r in xo); ab = sum(r['freed'] for r in ao); hb = sum(r['freed'] for r in rows if r['offer'] == 'hold')
# not covered: r6 files neither in DISK-PLAN-8.tsv nor here
cov8 = [l.split('\t')[1] for l in open(W + 'r6/marks/out/pab85/DISK-PLAN-8.tsv', encoding='utf-8').read().splitlines()[1:]]
cov8 = [c[len(W):] if c.startswith(W) else c for c in cov8] + [l.strip() for l in open(W + 'r6/marks/out/pab85/D-XZ-LIST.txt') if l.strip()] + [l.split('\t')[0] for l in open(W + 'r6/marks/out/pab85/B-REMOVE-LIST.txt') if l.strip()]
covd = tuple(c for c in cov8 if c.endswith('/')); covf = set(cov8) | {r['what'] for r in rows}
unc = [(p, z, b) for p, z, b, n in s['all'] if p.startswith('r6/') and p not in covf and not p.startswith(covd) and not p.startswith('r6/marks/out/pab86/')]
top20 = sorted(unc, key=lambda t: -t[2])[:20]
fold = collections.Counter()
for p, z, b in unc: fold['/'.join(p.split('/')[:3]) + '/'] += b
top10 = fold.most_common(10)
fc = collections.Counter('/'.join(p.split('/')[:3]) + '/' for p, z, b in unc)
# DISK-PLAN-8 status, pycache row read from its list
ST = []
for r in st8:
    if r[0] == 'C' and 'pycache' in r[1]:
        L = [l.strip() for l in open(W + 'r6/marks/out/pab85/C-PYCACHE-LIST.txt') if l.strip()]; ex = sum(os.path.exists(x) for x in L)
        r = [r[0], r[1], r[2], r[3], 'open (%d of %d folders still there)' % (ex, len(L)) if ex else 'carried out']
    ST.append(r)
stc = collections.Counter((r[0], r[4].split(' (')[0]) for r in ST)
T = ['# risk R1 (xz_cold10.py): a reader that opens the original name fails until xz -dk is run; the .xz is written before the original goes. R2 (att_twin_link1.py): no byte lost; one inode, so a later write through either path shows in both; the copy takes the attachment file time. All figures MEASURED.', 'line\tkind\twhat\tfiles\tbytes\tblocks_now\tpacked_xz6\tB_freed_blocks\toffer\twhy\ttool\tcommand_DRYRUN_first\twhat_could_go_wrong']
for i, r in enumerate(sorted(rows, key=lambda r: (r['offer'] != 'offer', -r['freed'])), 1):
    T.append('\t'.join(str(v) for v in (i, r['kind'], r['what'], r['files'], r['bytes'], r['blocks'], r['packed'], r['freed'], r['offer'], r['why'][:110], r['tool'].split('/')[-1], r['cmd'], r['risk'])))
T += ['8-status\t%s\t%s\t-\t-\t-\t-\t%s\t-\t%s\t-\t-\t-' % (r[0], r[1] if r[0] != 'A' else r[2][len(W):], r[3], r[4]) for r in ST]
T += ['uncovered-file\t-\t%s\t1\t%d\t%d\t-\t-\t-\t-\t-\t-\t-' % t for t in top20]
T += ['uncovered-folder\t-\t%s\t%d\t-\t%d\t-\t-\t-\t-\t-\t-\t-' % (f, fc[f], b) for f, b in top10]
open(O + 'DISK-PLAN-9.tsv', 'x', encoding='utf-8').write('\n'.join(T) + '\n')
json.dump(dict(xo=len(xo), xb=xb, ao=len(ao), ab=ab, hold=sum(1 for r in rows if r['offer'] == 'hold'), hb=hb, lc=lc, free_now=free_now, shm_now=shm_now, stc={'%s %s' % k: v for k, v in stc.items()},
               top20=top20, top10=top10, fc=fc, clock=clock(), hold_rows=[(r['what'], r['freed'], r['why']) for r in rows if r['offer'] == 'hold'],
               xtop=[(r['what'], r['freed'], r['bytes'], r['packed'], r['why']) for r in sorted(xo, key=lambda r: -r['freed'])]), open(O + '.mk9.json', 'x'))
print('xz offer', len(xo), xb, 'att', len(ao), ab, 'hold', hb, 'landing', lc, 'free', free_now, stc)
