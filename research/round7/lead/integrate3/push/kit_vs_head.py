#!/usr/bin/env python3
"""kit_vs_head.py : the kit pictures the compose tool loaded (parts/parts.json; the files of its checkout tdr_r6 as they stand)
against the same paths at commit 519f7bb1 (the commit round 4's pictures were drawn with, lead/farm/r4/KIT-AT-ROUND4.md)
and at origin/main. Writes kit_vs_head.tsv beside itself; prints counts only."""
import json, subprocess, os, sys, collections
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = '/tmp/dk_integrate'
PJ = '/home/user/workspace/dk_compose/parts/parts.json'
PRE = '/home/user/workspace/tdr_r6/'
j = json.load(open(PJ))
head = subprocess.check_output(['git', '-C', REPO, 'rev-parse', 'origin/main'], text=True).strip()
r6 = subprocess.check_output(['git', '-C', PRE, 'rev-parse', 'HEAD'], text=True).strip()
def tree_of(rev):
    t = {}
    for line in subprocess.check_output(['git', '-C', REPO, 'ls-tree', '-r', rev, 'references/'], text=True).splitlines():
        meta, path = line.split('\t', 1)
        t[path] = meta.split()[2]
    return t
tree = tree_of('origin/main')
R4 = '519f7bb16442f5ca3a9921bd45dc3d75dbf8eb38'
tree4 = tree_of(R4)
cnt4 = collections.Counter()
files = collections.OrderedDict()
nofile = 0
for pid, d in j.items():
    f = d.get('file')
    if not f:
        nofile += 1
        continue
    files.setdefault(f, []).append(pid)
rows = []
cnt = collections.Counter()
for f, ids in files.items():
    if not f.startswith(PRE):
        cnt['not in the kit clone'] += 1
        rows.append((f, ','.join(ids), 'not in the kit clone', '', ''))
        continue
    rel = f[len(PRE):]
    mine = subprocess.check_output(['git', '-C', PRE, 'hash-object', f], text=True).strip()
    theirs = tree.get(rel)
    if theirs is None:
        st = 'absent at the head'
    elif theirs == mine:
        st = 'same'
    else:
        st = 'differs'
    cnt[st] += 1
    cnt4['same' if tree4.get(rel) == mine else ('absent' if rel not in tree4 else 'differs')] += 1
    rows.append((rel, ','.join(ids), st, mine, theirs or ''))
with open(os.path.join(HERE, 'kit_vs_head.tsv'), 'w') as o:
    o.write('# origin/main %s ; the checkout the tool reads stands at HEAD %s with later files laid in it ; against %s its files are: %s ; parts.json ids %d ; ids with no file %d\n' % (head, r6, R4, dict(cnt4), len(j), nofile))
    o.write('path\tids\tstate\tblob_loaded\tblob_head\n')
    for r in rows:
        o.write('\t'.join(r) + '\n')
print('head', head[:8], 'checkout HEAD', r6[:8], 'ids', len(j), 'no file', nofile, 'files', len(files), dict(cnt), '; against', R4[:8], dict(cnt4))
print('differs:', ' '.join(sorted(r[1] for r in rows if r[2] == 'differs'))[:600])
