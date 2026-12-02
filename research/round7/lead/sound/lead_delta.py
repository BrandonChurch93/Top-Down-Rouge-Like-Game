#!/usr/bin/env python3
"""What of the lead's folder on this machine is new or changed against the worktree's HEAD.
Usage: lead_delta.py [--out <tsv>]
Reads only. Uses the rule of stage_push.py for the lead's folder: every file but a cache, the pages of sheets
under g23/pages/, the layouts of round 4 under farm/r4/layouts/, the packed logs of the farm and the folder
integrate3/push/written/. Writes every new or changed file to the tsv: state, path in the folder, bytes, repo path.
Prints the totals, the largest files and the count by first folder."""
import os, sys, hashlib, subprocess, collections
args = sys.argv[1:]
R7 = '/home/user/workspace/dk_decisions/round7'
WT = '/tmp/dk_integrate'
P = 'research/round7/lead/'
out = args[args.index('--out') + 1] if '--out' in args else '/tmp/lead_delta.tsv'
PIC = ('.png', '.webp', '.jpg', '.jpeg', '.gif')

tracked = {}
o = subprocess.check_output(['git', '-C', WT, 'ls-tree', '-r', '-z', 'HEAD', 'research/round7/lead'])
for rec in o.split(b'\0'):
    if rec:
        meta, path = rec.split(b'\t', 1)
        tracked[path.decode()] = meta.split()[2].decode()


def blob(path):
    sz = os.path.getsize(path)
    h = hashlib.sha1()
    h.update(b'blob %d\0' % sz)
    with open(path, 'rb') as f:
        while True:
            b = f.read(1 << 20)
            if not b:
                break
            h.update(b)
    return h.hexdigest()


L = os.path.join(R7, 'lead')
rows = []
same = 0
skipped = collections.Counter()
seen = set()
for dp, dn, fn in os.walk(L):
    dn[:] = sorted(d for d in dn if d != '__pycache__')
    for f in sorted(fn):
        fp = os.path.join(dp, f)
        if os.path.islink(fp):
            continue
        rel = os.path.relpath(fp, L)
        if rel.endswith('.pyc'):
            skipped['a cache'] += 1
            continue
        if rel.startswith('g23/pages/'):
            skipped['pages of sheets'] += 1
            continue
        if rel.startswith('farm/r4/layouts/'):
            skipped['layouts of round 4'] += 1
            continue
        if rel.startswith('farm/r4/logs/') and rel.endswith('.tar'):
            skipped['packed logs'] += 1
            continue
        if rel.startswith('integrate3/push/written/'):
            skipped['written/'] += 1
            continue
        dst = P + rel
        seen.add(dst)
        sz = os.path.getsize(fp)
        if dst not in tracked:
            st = 'new'
        elif blob(fp) != tracked[dst]:
            st = 'changed'
        else:
            same += 1
            continue
        rows.append((st, rel, sz, dst))
gone = sorted(p for p in tracked if p not in seen)
with open(out, 'w') as f:
    f.write('state\tpath\tbytes\trepo path\n')
    for r in rows:
        f.write('\t'.join(str(x) for x in r) + '\n')
n = collections.Counter(r[0] for r in rows)
print('lead: new', n['new'], '| changed', n['changed'], '| same', same, '| bytes', sum(r[2] for r in rows),
      '| pictures among them', sum(1 for r in rows if r[1].lower().endswith(PIC)),
      '| tracked and not on this machine', len(gone))
top = collections.Counter()
topb = collections.Counter()
for r in rows:
    k = r[1].split('/')[0] if '/' in r[1] else '(top)'
    top[k] += 1
    topb[k] += r[2]
for k in sorted(top):
    print('  %-22s %5d files %10d bytes' % (k, top[k], topb[k]))
for r in sorted(rows, key=lambda r: -r[2])[:8]:
    print('  largest:', r[2], r[0], r[1])
print('skipped:', dict(skipped))
print('written', out)
