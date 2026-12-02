#!/usr/bin/env python3
"""Which paths under research/round7/ do the plan's files name, and does each have a file to push?
Usage: cited.py <tree with the plan files> [--wt /tmp/dk_integrate] [--out cited.tsv]
Reads only. Scans game-plan/, PLAN.md, README.md, references/*.md, references/*.json of <tree>.
A path is a file, a folder (ends with /), or a pattern (holds < or * or {).
States: tracked (in the worktree's HEAD), laid (untracked file in the worktree), source (a file on this machine
that the push lays there), MISSING."""
import os, re, sys, subprocess, collections
args = sys.argv[1:]
tree = args[0]
wt = '/tmp/dk_integrate'
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cited.tsv')
if '--wt' in args:
    wt = args[args.index('--wt') + 1]
if '--out' in args:
    out = args[args.index('--out') + 1]
R7 = '/home/user/workspace/dk_decisions/round7'
DC = '/home/user/workspace/dk_compose'
PAT = re.compile(r'research/round7/[A-Za-z0-9_./<>*{}%+~@-]+')
tracked = set(subprocess.check_output(['git', '-C', wt, 'ls-files', 'research/round7'], text=True).split('\n'))
tracked_dirs = set()
for t in tracked:
    parts = t.split('/')
    for i in range(1, len(parts)):
        tracked_dirs.add('/'.join(parts[:i]))


def sources(p):
    """candidate places on this machine for a repo path"""
    c = [os.path.join(wt, p)]
    rel = p[len('research/round7/'):]
    if rel.startswith('lead/'):
        c.append(os.path.join(R7, rel))
    elif rel.startswith('reports/'):
        c.append(os.path.join(R7, rel[len('reports/'):]))
    elif rel.startswith('compose/'):
        r2 = rel[len('compose/'):]
        c.append(os.path.join(DC, r2))
        if r2.startswith('look/'):
            # look/<screen>/X  <-  out/<screen>/look/X
            ps = r2.split('/')
            if len(ps) >= 3:
                c.append(os.path.join(DC, 'out', ps[1], 'look', *ps[2:]))
        if r2.startswith('lays-scratch-r6/'):
            c.append(os.path.join('/tmp/compose_tool_builder/r6/lays3', r2[len('lays-scratch-r6/'):]))
        if r2.startswith('lays4/'):
            c.append(os.path.join('/tmp/compose_tool_builder/r6/lays4', r2[len('lays4/'):]))
    return c


def files(tree):
    for top in ('game-plan', 'references'):
        for dp, dn, fn in os.walk(os.path.join(tree, top)):
            if top == 'references' and dp != os.path.join(tree, top):
                dn[:] = []
                continue
            for f in fn:
                if f.endswith(('.md', '.json', '.tsv', '.py', '.txt')):
                    yield os.path.join(dp, f)
    for f in ('PLAN.md', 'README.md'):
        if os.path.exists(os.path.join(tree, f)):
            yield os.path.join(tree, f)


cnt = collections.Counter()
first = {}
for fp in files(tree):
    try:
        s = open(fp, encoding='utf-8').read()
    except Exception as e:
        print('unreadable', fp, e)
        continue
    for m in PAT.finditer(s):
        p = m.group(0).rstrip('.,;:')
        # a trailing ) or ] never belongs to the path with this class; a trailing - can
        cnt[p] += 1
        first.setdefault(p, os.path.relpath(fp, tree))

rows = []
state_n = collections.Counter()
for p in sorted(cnt):
    if any(ch in p for ch in '<*{'):
        kind = 'pattern'
        # test the folder before the first pattern part
        cut = re.split(r'[<*{]', p)[0]
        base = cut.rsplit('/', 1)[0]
        probe = base
    elif p.endswith('/'):
        kind = 'folder'
        probe = p.rstrip('/')
    else:
        kind = 'file'
        probe = p
    st = 'MISSING'
    where = ''
    if probe in tracked or probe in tracked_dirs:
        st = 'tracked'
    else:
        for c in sources(probe):
            if os.path.exists(c):
                st = 'laid' if c.startswith(wt) else 'source'
                where = c
                break
    if st == 'MISSING' and kind == 'file' and os.path.splitext(probe)[1] == '':
        # may be a folder named without the slash
        kind = 'file or folder'
    state_n[(kind, st)] += 1
    rows.append((p, kind, st, cnt[p], first[p], where))
with open(out, 'w') as f:
    f.write('path\tkind\tstate\ttimes\tfirst named in\tsource\n')
    for r in rows:
        f.write('\t'.join(str(x) for x in r) + '\n')
print('paths named:', len(rows), '; times:', sum(cnt.values()))
for k in sorted(state_n):
    print('  %s / %s: %d' % (k[0], k[1], state_n[k]))
print('written', out)
