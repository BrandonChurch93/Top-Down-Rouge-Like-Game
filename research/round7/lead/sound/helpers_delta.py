#!/usr/bin/env python3
"""What of the helpers' folders on this machine is new or changed against the worktree's HEAD.
Usage: helpers_delta.py [--out <tsv>] [--records a,b,c]
Reads only. Uses the rule of stage_push.py for a helper's folder: every text and script; no picture, cache,
backup, packed or binary file unless it is tracked already. The helpers named in --records are left out here:
their record/ folder (or their lay) goes in by lay_sound.sh.
Prints one line a helper that has something new or changed, and writes every such file to the tsv:
state, helper, path in the folder, bytes, repo path."""
import os, re, sys, hashlib, subprocess, collections
args = sys.argv[1:]
R7 = '/home/user/workspace/dk_decisions/round7'
WT = '/tmp/dk_integrate'
P = 'research/round7/'
out = args[args.index('--out') + 1] if '--out' in args else '/tmp/helpers_delta.tsv'
RECORDS = set(args[args.index('--records') + 1].split(',')) if '--records' in args else set()
PIC = ('.png', '.webp', '.jpg', '.jpeg', '.gif')
BIN_OUT = ('.ttf', '.otf', '.woff', '.woff2', '.tar', '.gz', '.tgz', '.zip', '.pyc', '.npy', '.npz', '.pkl', '.pdf', '.mp4', '.mov', '.sqlite', '.db')
BAK = re.compile(r'\.bak\d*$')
RAW = {'apple_store_researcher': ('raw',), 'google_play_researcher': ('pages',), 'store_plan_checker': ('snap',)}
SPECIAL = {'slices', 'gap_recheck'}

tracked = {}
o = subprocess.check_output(['git', '-C', WT, 'ls-tree', '-r', '-z', 'HEAD', 'research/round7'])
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


def is_text(path):
    try:
        with open(path, 'rb') as f:
            return b'\0' not in f.read(8192)
    except Exception:
        return False


rows = []
per = collections.defaultdict(collections.Counter)
for h in sorted(os.listdir(R7)):
    hp = os.path.join(R7, h)
    if not os.path.isdir(hp) or h == 'lead' or h in SPECIAL or h in RECORDS:
        continue
    for dp, dn, fn in os.walk(hp):
        dn[:] = sorted(d for d in dn if d != '__pycache__')
        for f in sorted(fn):
            fp = os.path.join(dp, f)
            if os.path.islink(fp):
                continue
            rel = os.path.relpath(fp, hp)
            low = rel.lower()
            dst = P + 'reports/%s/%s' % (h, rel)
            top = rel.split('/')[0]
            sz = os.path.getsize(fp)
            if '_cache/' in '/' + rel:
                continue
            if h in RAW and any(top.startswith(x) for x in RAW[h]) and '/' in rel and dst not in tracked:
                continue
            if low.endswith(PIC) and dst not in tracked:
                per[h]['picture not tracked'] += 1
                continue
            if BAK.search(low):
                continue
            if (low.endswith(BIN_OUT) or not is_text(fp)) and dst not in tracked:
                per[h]['binary not tracked'] += 1
                continue
            if dst not in tracked:
                st = 'new'
            elif blob(fp) != tracked[dst]:
                st = 'changed'
            else:
                st = 'same'
            per[h][st] += 1
            if st != 'same':
                rows.append((st, h, rel, sz, dst))
with open(out, 'w') as f:
    f.write('state\thelper\tpath\tbytes\trepo path\n')
    for r in rows:
        f.write('\t'.join(str(x) for x in r) + '\n')
n = collections.Counter(r[0] for r in rows)
print('helpers walked:', len(per), '| new', n['new'], '| changed', n['changed'], '| bytes', sum(r[3] for r in rows))
for h in sorted(per):
    c = per[h]
    if c['new'] or c['changed']:
        big = max((r[3] for r in rows if r[1] == h), default=0)
        print('  %-34s new %3d changed %3d same %4d | pictures out %3d | binary out %3d | largest %d' % (h, c['new'], c['changed'], c['same'], c['picture not tracked'], c['binary not tracked'], big))
print('written', out)
