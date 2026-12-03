#!/usr/bin/env python3
"""landcheck1.py (PAB89 job 1, painter_ab draft): a reader only. Project Planner's condition (Dec 2, 5:31 PM MT): the landing
commit, measured against main's head as fetched right before the push, adds or changes only paths under ALLOW and deletes
or changes nothing else. Runs git diff --no-renames --name-status BASE COMMIT (GIT_NO_LAZY_FETCH=1, GIT_OPTIONAL_LOCKS=0):
trees only, no blob is read or fetched, nothing is written.
env: GAME (default /home/user/workspace/game), BASE (required: origin's head as fetched), COMMIT (default HEAD),
     ALLOW (default references/drafts/round-7/kit/records/)
exit 0: every path is A or M and under ALLOW;  exit 9: anything else (counts and the first twenty such paths);  exit 2: cannot run."""
import os, subprocess, sys, collections
GAME = os.environ.get('GAME', '/home/user/workspace/game'); BASE = os.environ.get('BASE', '')
COMMIT = os.environ.get('COMMIT', 'HEAD'); ALLOW = os.environ.get('ALLOW', 'references/drafts/round-7/kit/records/')
if not BASE:
    print('landcheck1: STOP: BASE is not set'); sys.exit(2)
if not ALLOW.endswith('/'):
    ALLOW += '/'
env = dict(os.environ, GIT_NO_LAZY_FETCH='1', GIT_OPTIONAL_LOCKS='0')
def git(*a):
    r = subprocess.run(['git', '-C', GAME, *a], env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if r.returncode != 0:
        print('landcheck1: STOP: git %s failed: %s' % (' '.join(a[:2]), r.stderr.decode(errors='replace')[:300])); sys.exit(2)
    return r.stdout
b = git('rev-parse', '--verify', BASE + '^{commit}').decode().strip(); c = git('rev-parse', '--verify', COMMIT + '^{commit}').decode().strip()
parts = git('diff', '--no-renames', '--no-ext-diff', '--name-status', '-z', b, c).split(b'\0')
rows = []; i = 0
while i + 1 < len(parts):
    st = parts[i].decode(); p = parts[i + 1].decode('utf-8', 'surrogateescape'); rows.append((st, p)); i += 2
bys = collections.Counter(st for st, p in rows)
byf = collections.Counter(('/'.join(p.split('/')[:5]), st) for st, p in rows)
bad = [(st, p) for st, p in rows if st not in ('A', 'M') or not p.startswith(ALLOW)]
print('landcheck1: base %s commit %s allow %s: %d path(s); by status: %s' % (b[:12], c[:12], ALLOW, len(rows), ', '.join('%s %d' % kv for kv in sorted(bys.items())) or 'none'))
print('landcheck1: by folder (first five parts):')
for (f, st), n in sorted(byf.items()):
    print('  %s %s %d' % (st, f, n))
if bad:
    print('landcheck1: FAIL: %d path(s) not A or M under %s; the first %d:' % (len(bad), ALLOW, min(20, len(bad))))
    for st, p in bad[:20]:
        print('  %s %s' % (st, p))
    sys.exit(9)
print('landcheck1: PASS' + (' (empty diff)' if not rows else ''))
sys.exit(0)
