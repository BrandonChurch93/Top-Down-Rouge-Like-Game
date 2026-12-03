#!/usr/bin/env python3
"""Root only. Fast-forward game/ from HEAD to origin/main BY PLUMBING, for the blobless clone.
gitff7 (PAB88 draft, painter_ab) = gitff6 plus: a SKIP list (research/round7/, references/approved/) whose incoming paths are
not written (index entry set to the new blob and marked skip-worktree; a working file there is removed only when its blob sha
is the old or the new one, else STOP in step 3 before anything is written); a floor (free on / before each write, FLOOR_B,
default 1,200,000,000); counts and bytes written, skipped and removed (also under --dry); env GITFF_GH may name the address
the dead promisor is read as (default GitHub; used by the made-up test only); MINE names all four of root's folders; and when
HEAD is ahead only by root's own commits that touch only root's four folders (a push refused because origin moved), HEAD
is moved back to the merge base with the index and working files kept, so the next commit is made on top of origin.
gitff8 (PAB89 draft) = gitff7 less that move back (no replay: merge, never rebase), plus --to <commit>: bring the index
and working files from HEAD to that commit instead of origin/main (gitland9 uses it for its plumbing merge, whose first
parent is HEAD); every check, the SKIP list and the floor are the same.
gitff9 (PAB107 draft, painter_ab) = gitff8 plus env GITFF_SKIP: path prefixes separated by ":", added to SKIP for that run
(root's pick 530: assets-src/, pipeline/, references/working/, public/ are not written from landing 29 on). A prefix is refused
with a STOP line and exit 2 before anything is read or written when it is empty, does not end with "/", starts with "/", holds
".." or "//", or is one of root's four folders (MINE), lies under one or holds one. The run prints the whole skip list it uses
and how many prefixes came from the variable. Without the variable it does what gitff8 does.
usage: [GITFF_SKIP=a/:b/] gitff9.py [--repo DIR] [--to COMMIT] [--dry]

WHY: `git merge`, `git pull`, `git checkout`, `git reset --hard` and `git read-tree -m` each ask for blobs the
clone does not hold (Round 1 to 5 pictures) and would fetch gigabytes. This touches only the paths the incoming
commits change:
  1. list them with diff-tree (trees only);
  2. STOP if any lies under a folder root lands in (references/drafts/round-6, research/round6/run-tools);
  3. STOP if the working copy of a path to be changed differs from HEAD's blob (a local edit would be lost);
  4. write each new blob to its path (one blob at a time; a blob the fetch did not bring is fetched alone),
     remove deleted paths;
  5. set exactly those index entries (update-index --index-info), move HEAD with update-ref, refresh.
usage: python3 -B r6/tools/gitff9.py [--repo DIR] [--to COMMIT] [--dry]     exit 0 = level or fast-forwarded
"""
import os, subprocess, sys, hashlib, shutil

MINE = ('references/drafts/round-6/', 'research/round6/run-tools/', 'references/drafts/round-7/kit/', 'references/kit/parts/')  # gitff7: all four of root's folders
SKIP = ('research/round7/', 'references/approved/')
FLOOR_B = int(os.environ.get('FLOOR_B', '1200000000'))
GH = os.environ.get('GITFF_GH', 'https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game.git')
DEAD = '/dev/null/no-lazy-fetch'


def skip_from_env():  # gitff9: GITFF_SKIP, checked before anything is read or written
    raw = os.environ.get('GITFF_SKIP')
    if raw is None:
        return SKIP, 0
    extra = raw.split(':')
    for p in extra:
        why = ('empty' if p == '' else 'does not end with "/"' if not p.endswith('/') else 'starts with "/"' if p.startswith('/')
               else 'holds ".."' if '..' in p else 'holds "//"' if '//' in p else "is one of root's four folders" if p in MINE
               else "lies under one of root's four folders" if p.startswith(MINE) else "holds one of root's four folders" if any(m.startswith(p) for m in MINE)
               else '')
        if why:
            print(f'STOP: GITFF_SKIP prefix {p!r} {why}; nothing read or written', file=sys.stderr)
            sys.exit(2)
    return SKIP + tuple(extra), len(extra)


def main():
    global SKIP
    SKIP, nextra = skip_from_env()
    print(f'skip list: {", ".join(SKIP)} ({nextra} from GITFF_SKIP)')
    args = sys.argv[1:]
    repo = '/home/user/workspace/game'
    if '--repo' in args:
        repo = args[args.index('--repo') + 1]
    dry = '--dry' in args
    env = dict(os.environ, GIT_NO_LAZY_FETCH='1')
    lazy_env = {k: v for k, v in os.environ.items() if k != 'GIT_NO_LAZY_FETCH'}

    def git(*a, env=env, inp=None, check=True):
        r = subprocess.run(['git', '-C', repo, *a], env=env, input=inp, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        if check and r.returncode != 0:
            sys.exit(f"STOP: git {' '.join(a[:3])} failed: {r.stderr.decode(errors='replace')[:400]}")
        return r

    old = git('rev-parse', 'HEAD').stdout.decode().strip()
    new = git('rev-parse', '--verify', (args[args.index('--to') + 1] if '--to' in args else 'origin/main') + '^{commit}').stdout.decode().strip()
    tgt = 'the merge' if '--to' in args else 'origin/main'
    if old == new:
        print(f'level with {tgt}'); return 0
    behind, ahead = git('rev-list', '--left-right', '--count', f'{new}...HEAD').stdout.decode().split()
    if ahead != '0':
        sys.exit(f'STOP: HEAD is ahead by {ahead} and behind by {behind}: diverged, do it by hand')
    raw = git('diff-tree', '-r', '--no-renames', '-z', old, new).stdout
    parts = raw.split(b'\0')
    changes = []
    i = 0
    while i + 1 < len(parts):
        meta = parts[i].decode()
        if not meta.startswith(':'):
            i += 1; continue
        omode, nmode, osha, nsha, status = meta[1:].split(' ')
        path = parts[i + 1].decode('utf-8', 'surrogateescape')
        changes.append((status[0], omode, nmode, osha, nsha, path))
        i += 2
    mine = [c[5] for c in changes if c[5].startswith(MINE)]
    if mine:
        sys.exit(f'STOP: {len(mine)} incoming paths lie under a folder root lands in, e.g. {mine[:3]}')
    bad = [c for c in changes if c[2] not in ('100644', '100755', '000000') or c[1] not in ('100644', '100755', '000000')]
    if bad:
        sys.exit(f'STOP: {len(bad)} incoming paths are links or submodules, e.g. {bad[0][5]}')

    def blob_sha(p):
        with open(p, 'rb') as f:
            data = f.read()
        return hashlib.sha1(b'blob %d\0' % len(data) + data).hexdigest()

    # 3. a working copy that differs from HEAD's blob would be lost
    edited = []
    for st, omode, nmode, osha, nsha, path in changes:
        full = os.path.join(repo, path)
        if st == 'A':
            if os.path.lexists(full) and blob_sha(full) != nsha:
                edited.append(path)
        else:
            if not os.path.exists(full):
                continue  # already gone: nothing to lose
            if blob_sha(full) not in (osha, nsha):
                edited.append(path)
    if edited:
        sys.exit(f'STOP: {len(edited)} working files differ from HEAD and would be overwritten, e.g. {edited[:3]}')
    print(f'incoming: {behind} commit(s), {len(changes)} path(s): ' + ', '.join(f"{k} {sum(1 for c in changes if c[0]==k)}" for k in sorted({c[0] for c in changes})))
    skip = [c for c in changes if c[0] != 'D' and c[5].startswith(SKIP)]
    plain = [c for c in changes if c[0] != 'D' and not c[5].startswith(SKIP)]
    dels = [c for c in changes if c[0] == 'D']
    def sizes(cs):  # bytes of blobs the store holds; a blob it lacks has no size here
        if not cs:
            return 0, 0
        out = git('cat-file', '--batch-check=%(objectsize)', inp=''.join(c[4] + '\n' for c in cs).encode()).stdout.decode().split('\n')
        known = [int(x) for x in out if x.strip().isdigit()]
        return sum(known), len(cs) - len(known)
    def ondisk(cs):
        fs = [os.path.join(repo, c[5]) for c in cs if os.path.isfile(os.path.join(repo, c[5]))]
        return len(fs), sum(os.path.getsize(f) for f in fs)
    pw, pm = sizes(plain); sw, sm = sizes(skip); sr = ondisk(skip); dr = ondisk(dels)
    print(f'to write: {len(plain)} file(s), {pw} B held in the store, {pm} blob(s) not held (size unknown until fetched)')
    print(f'to skip (skip-worktree, not written): {len(skip)} file(s), {sw} B held, {sm} not held; skipped working files to remove: {sr[0]} ({sr[1]} B)')
    print(f'to delete: {len(dels)} path(s), {dr[0]} working file(s) ({dr[1]} B); floor {FLOOR_B} B, free on / {shutil.disk_usage("/").free} B')
    if dry:
        for c in changes[:12]:
            print('  ', c[0], 'SKIP' if c in skip else '', c[5])
        return 0
    # 4. write blobs
    fetched = 0
    info = []
    skipinfo = []
    nw = bw = nsr = bsr = nd = 0
    for st, omode, nmode, osha, nsha, path in changes:
        full = os.path.join(repo, path)
        if st != 'D' and path.startswith(SKIP):
            if os.path.lexists(full):  # step 3 proved its sha is the old or the new blob
                bsr += os.path.getsize(full); nsr += 1
                os.remove(full)
                d = os.path.dirname(full)
                while d != repo and not os.listdir(d):
                    os.rmdir(d); d = os.path.dirname(d)
            info.append(nmode.encode() + b' ' + nsha.encode() + b'\t' + path.encode('utf-8', 'surrogateescape') + b'\0')
            skipinfo.append(path.encode('utf-8', 'surrogateescape') + b'\0')
            continue
        if st == 'D':
            nd += 1
            if os.path.lexists(full):
                os.remove(full)
                d = os.path.dirname(full)
                while d != repo and not os.listdir(d):
                    os.rmdir(d); d = os.path.dirname(d)
            info.append(b'0 ' + b'0' * 40 + b'\t' + path.encode('utf-8', 'surrogateescape') + b'\0')
            continue
        r = git('cat-file', 'blob', nsha, check=False)
        if r.returncode != 0:  # the fetch did not bring it (content that existed before): fetch this one blob
            r = git('-c', f'url.{GH}.insteadOf={DEAD}', 'cat-file', 'blob', nsha, env=lazy_env, check=False)
            fetched += 1
            if r.returncode != 0:
                sys.exit(f'STOP (working tree partly written, index and HEAD untouched): blob {nsha} of {path} cannot be read: {r.stderr.decode()[:300]}')
        free = shutil.disk_usage('/').free
        if free - len(r.stdout) < FLOOR_B:
            sys.exit(f'STOP (working tree partly written: {nw} file(s), {bw} B; index and HEAD untouched; a rerun finishes): free on / {free} B less {len(r.stdout)} B is under the floor {FLOOR_B} B, at {path}')
        os.makedirs(os.path.dirname(full), exist_ok=True)
        tmp = full + '.gitff6.tmp'
        with open(tmp, 'wb') as f:
            f.write(r.stdout)
        os.chmod(tmp, 0o755 if nmode == '100755' else 0o644)
        os.replace(tmp, full)
        nw += 1; bw += len(r.stdout)
        info.append(nmode.encode() + b' ' + nsha.encode() + b'\t' + path.encode('utf-8', 'surrogateescape') + b'\0')
    # 5. index entries, HEAD, refresh
    git('update-index', '-z', '--index-info', inp=b''.join(info))
    if skipinfo:
        git('update-index', '-z', '--skip-worktree', '--stdin', inp=b''.join(skipinfo))
    git('update-ref', '-m', f'fast-forward to {tgt} by plumbing (root, gitff8)', 'HEAD', new, old)
    git('update-index', '-q', '--refresh', check=False)
    left = git('diff-index', '--cached', '--name-only', 'HEAD', check=False).stdout.decode().strip().splitlines()
    left = [p for p in left if not p.startswith(MINE)]
    print(f'written {nw} file(s) {bw} B; skipped {len(skipinfo)} (skip-worktree); skipped working files removed {nsr} ({bsr} B); deleted paths {nd}')
    print(f'fast-forwarded {old[:7]} -> {new[:7]} ({tgt}); blobs fetched one by one: {fetched}; index differs from HEAD outside root\'s folders on {len(left)} path(s)')
    return 0 if not left else 7


if __name__ == '__main__':
    sys.exit(main())
