#!/usr/bin/env python3
"""commit_a.py : the two commits that stand before the final plan commit.

A0: the plan's paths as /tmp/plan_stage1/v0 has them (main plus the fourteen integrators' 614 edits).
    The rows LR478 to LR517 cite plan lines as they stand there.
A1: the state of stage1.patch (rows LR333 to LR477 with their head, cures, sweeps, section 12, notes).

Start state it expects: HEAD at the commit named below, the index holding HEAD plus stage1.patch
(git apply --cached), the worktree holding the final plan. It touches the index only (git update-index
--cacheinfo on the files where v0 and stage 1 differ) and never the worktree. Dry unless --apply.
"""
import os, subprocess, sys

WT = '/tmp/dk_integrate'
V0 = '/tmp/plan_stage1/v0'
HERE = os.path.dirname(os.path.abspath(__file__))
START = '6f9caf6e1112793e6d4023deee9e6136d8287dd5'
APPLY = '--apply' in sys.argv


def git(*a, **k):
    return subprocess.run(['git'] + list(a), cwd=WT, capture_output=True, text=True, **k)


def out(*a):
    r = git(*a)
    if r.returncode != 0:
        sys.exit('git %s failed: %s' % (' '.join(a), r.stderr.strip()[:400]))
    return r.stdout


def clock():
    return subprocess.check_output(['date', '+%-I:%M:%S %p'], env=dict(os.environ, TZ='America/Boise'), text=True).strip()


head = out('rev-parse', 'HEAD').strip()
if head != START:
    sys.exit('HEAD is %s, expected %s' % (head, START))

# the index now: HEAD plus stage 1
tree_s1 = out('write-tree').strip()
idx = {}
for line in out('ls-files', '-s').splitlines():
    meta, path = line.split('\t', 1)
    mode, sha, stage = meta.split()
    idx[path] = (mode, sha)
headtree = {}
for line in out('ls-tree', '-r', 'HEAD').splitlines():
    meta, path = line.split('\t', 1)
    mode, typ, sha = meta.split()
    headtree[path] = (mode, sha)
s1_changed = sorted(p for p in idx if headtree.get(p) != idx[p])
print('stage 1 tree', tree_s1, 'files changed against HEAD', len(s1_changed))

# v0 against the index and against HEAD
v0 = {}
for dp, dn, fn in os.walk(V0):
    for f in fn:
        fp = os.path.join(dp, f)
        rel = os.path.relpath(fp, V0)
        v0[rel] = subprocess.check_output(['git', 'hash-object', fp], cwd=WT, text=True).strip()
not_tracked = sorted(p for p in v0 if p not in headtree)
differ_s1 = sorted(p for p in v0 if p in idx and idx[p][1] != v0[p])
differ_head = sorted(p for p in v0 if p in headtree and headtree[p][1] != v0[p])
print('v0 files', len(v0), 'not tracked at HEAD', len(not_tracked), not_tracked[:5])
print('v0 differs from HEAD in', len(differ_head), 'files; from stage 1 in', len(differ_s1), 'files')
# every file stage 1 changes must be a file of v0, else A0 would carry a stage 1 change
outside = [p for p in s1_changed if p not in v0]
print('stage 1 changes outside v0:', outside)
if not_tracked or outside:
    sys.exit('stop: v0 holds a file HEAD does not, or stage 1 changes a file v0 does not hold')
bad_mode = [p for p in differ_s1 if idx[p][0] != '100644']
if bad_mode:
    sys.exit('stop: mode not 100644: %s' % bad_mode)

if not APPLY:
    print('dry: nothing written')
    sys.exit(0)

# A0
for p in differ_s1:
    sha = subprocess.check_output(['git', 'hash-object', '-w', os.path.join(V0, p)], cwd=WT, text=True).strip()
    assert sha == v0[p]
    out('update-index', '--cacheinfo', '100644,%s,%s' % (sha, p))
changed = out('diff', '--cached', '--name-only', 'HEAD').split('\n')
changed = [c for c in changed if c]
if sorted(changed) != differ_head:
    sys.exit('stop: the index does not hold v0: %d staged, %d expected' % (len(changed), len(differ_head)))
print('A0 staged files', len(changed))
r = git('commit', '-q', '-F', os.path.join(HERE, 'MSG-A0.txt'))
if r.returncode != 0:
    sys.exit('commit A0 failed: ' + r.stderr[:400])
a0 = out('rev-parse', 'HEAD').strip()
print('A0', a0, clock(), 'MT')

# A1
for p in differ_s1:
    out('update-index', '--cacheinfo', '%s,%s,%s' % (idx[p][0], idx[p][1], p))
t = out('write-tree').strip()
if t != tree_s1:
    sys.exit('stop: the index is not the stage 1 tree again: %s' % t)
r = git('commit', '-q', '-F', os.path.join(HERE, 'MSG-A1.txt'))
if r.returncode != 0:
    sys.exit('commit A1 failed: ' + r.stderr[:400])
a1 = out('rev-parse', 'HEAD').strip()
print('A1', a1, clock(), 'MT', 'tree', out('rev-parse', 'HEAD^{tree}').strip())
open(os.path.join(HERE, 'COMMITS-A.txt'), 'w').write('A0 %s\nA1 %s\nstage1 tree %s\n' % (a0, a1, tree_s1))
