#!/usr/bin/env python3
"""clone_skip1.py (PAB109 draft, painter_ab, for root). Mark the clone's own index entries under given prefixes skip-worktree and
remove their working files, so the clone stops paying for files root never opens (src/, tests/).
usage: [DRYRUN=1] python3 -B clone_skip1.py [--repo DIR] PREFIX/ [PREFIX/ ...]        (default repo /home/user/workspace/game)
- Prefixes are refused as gitff9.py refuses them (empty, no trailing "/", leading "/", "..", "//", one of root's four folders,
  under one or holding one): STOP, exit 2, before git is called.
- Takes every stage-0 index entry under the prefixes whose skip-worktree bit is not set (git ls-files -s -t). An entry of another
  mode than 100644/100755, or a conflict stage: STOP, exit 3.
- Pass 1 changes nothing. Where a working file is there it must be a regular file whose blob id equals the entry's. The id is
  taken from the raw bytes, exactly what `git hash-object --no-filters` gives (sha1 of "blob <size>\\0" + bytes; worked out here,
  not by git, so no attribute, filter or eol rule takes part): a file is removed only if the stored blob holds its very bytes.
  For a file that differs, `git hash-object --path` (with the eol and filter rules of .gitattributes) is shown beside it, only
  as a reading. One difference: STOP, exit 4, all differences listed, nothing written.
- With DRYRUN=1 it prints counts and bytes on disk and stops there.
- Pass 2: reads each equal file again (it must still match), removes it, removes folders left empty (never the repo itself, never
  a folder holding anything else), then sets the bit with `git update-index -z --skip-worktree --stdin` on every taken entry.
  A stop between removal and the bit leaves deletions that a rerun finishes (a file already gone is taken as it is).
All git calls run with GIT_NO_LAZY_FETCH=1 and only read the index, or write the bit: no blob is asked of a remote, no commit,
no pack, no checkout. exit 0 = done (a second run finds no entry and does nothing).
"""
import hashlib, os, subprocess, sys, shutil
MINE = ('references/drafts/round-6/', 'research/round6/run-tools/', 'references/drafts/round-7/kit/', 'references/kit/parts/')
def refuse(p):
    return ('empty' if p == '' else 'does not end with "/"' if not p.endswith('/') else 'starts with "/"' if p.startswith('/')
            else 'holds ".."' if '..' in p else 'holds "//"' if '//' in p else "is one of root's four folders" if p in MINE
            else "lies under one of root's four folders" if p.startswith(MINE) else "holds one of root's four folders" if any(m.startswith(p) for m in MINE)
            else '')
def main():
    a = sys.argv[1:]; repo = '/home/user/workspace/game'
    if '--repo' in a:
        k = a.index('--repo'); repo = a[k + 1]; del a[k:k + 2]
    if not a: print('STOP: no prefix given', file=sys.stderr); return 2
    for p in a:
        w = refuse(p)
        if w: print('STOP: prefix %r %s; nothing read or written' % (p, w), file=sys.stderr); return 2
    dry = os.environ.get('DRYRUN') == '1'
    env = dict(os.environ, GIT_NO_LAZY_FETCH='1', GIT_OPTIONAL_LOCKS='0')
    def git(*x, inp=None):
        r = subprocess.run(['git', '-C', repo, *x], env=env, input=inp, capture_output=True)
        if r.returncode: print('STOP: git %s failed: %s' % (' '.join(x[:2]), r.stderr.decode(errors='replace')[:300])); sys.exit(5)
        return r.stdout
    print('prefixes: %s; repo %s; %s' % (', '.join(a), repo, 'DRYRUN=1: nothing will be written' if dry else 'real run'))
    raw = git('ls-files', '-s', '-t', '-z', '--', *a).split(b'\0')
    take, skipped, odd = [], 0, []
    for e in raw:
        if not e: continue
        meta, path = e.split(b'\t', 1)
        tag, mode, sha, stg = meta.decode().split(' ')
        path = path.decode('utf-8', 'surrogateescape')
        if tag == 'S': skipped += 1; continue
        if stg != '0' or mode not in ('100644', '100755'): odd.append('%s (mode %s, stage %s)' % (path, mode, stg)); continue
        take.append((path, sha))
    if odd:
        print('STOP: %d entries are links, submodules or conflicts; nothing written' % len(odd)); [print('  ' + x) for x in odd[:30]]; return 3
    def bid(p):
        d = open(p, 'rb').read(); return hashlib.sha1(b'blob %d\0' % len(d) + d).hexdigest()
    gone, equal, diff = [], [], []
    for path, sha in take:
        f = os.path.join(repo, path)
        if not os.path.lexists(f): gone.append(path); continue
        if os.path.islink(f) or not os.path.isfile(f): diff.append((path, 'not a regular file', '')); continue
        b = bid(f)
        if b == sha: equal.append((path, os.lstat(f).st_blocks * 512, os.path.getsize(f)))
        else: diff.append((path, b, sha))
    print('entries under the prefixes: %d already skip-worktree; %d taken: %d working files equal, %d already gone, %d differ' % (skipped, len(take), len(equal), len(gone), len(diff)))
    print('working files to remove: %d, %s B, %s B on disk' % (len(equal), format(sum(x[2] for x in equal), ','), format(sum(x[1] for x in equal), ',')))
    if diff:
        print('STOP: %d working file(s) differ from their index entry; nothing written' % len(diff))
        for path, b, sha in diff[:40]:
            if b == 'not a regular file': print('  %s: not a regular file' % path); continue
            hp = subprocess.run(['git', '-C', repo, 'hash-object', '--path=' + path, os.path.join(repo, path)], env=env, capture_output=True, text=True).stdout.strip()
            print('  %s: raw blob id %s, entry %s; with attributes (hash-object --path) %s%s' % (path, b[:12], sha[:12], hp[:12], ' = entry' if hp == sha else ''))
        return 4
    if dry: print('DRYRUN=1: nothing written'); return 0
    if not take: print('nothing to do'); return 0
    f0 = shutil.disk_usage(repo).free; dirs = set(); nrm = brm = 0
    shas = dict(take)
    for path, blk, size in equal:
        f = os.path.join(repo, path)
        if bid(f) != shas[path]:
            print('STOP: %s changed since pass 1; %d removed so far, the bit not set yet; a rerun finishes' % (path, nrm)); return 6
        os.remove(f); nrm += 1; brm += blk; dirs.add(os.path.dirname(f))
    rmd = 0; top = os.path.realpath(repo)
    for d in sorted(dirs, key=len, reverse=True):
        while os.path.realpath(d) != top and os.path.isdir(d) and not os.listdir(d):
            os.rmdir(d); rmd += 1; d = os.path.dirname(d)
    git('update-index', '-z', '--skip-worktree', '--stdin', inp=b''.join(p.encode('utf-8', 'surrogateescape') + b'\0' for p, s in take))
    f1 = shutil.disk_usage(repo).free
    print('removed %d working file(s), %s B on disk; folders left empty and removed %d; skip-worktree set on %d entries; free %s -> %s B (%s)' % (
        nrm, format(brm, ','), rmd, len(take), format(f0, ','), format(f1, ','), format(f1 - f0, '+,')))
    return 0
if __name__ == '__main__':
    sys.exit(main())
