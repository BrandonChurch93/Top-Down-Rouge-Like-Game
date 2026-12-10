#!/usr/bin/env python3
"""O1036, THE PROOF AFTER: the sheets builder's pack of another head, read with no fetch of a branch (the lead's disk rule (1)).

    python3 assets-src/fx-censer/proof_after_pack.py <full sha of the head that holds the pack>

Makes out/work/pa_pack/ (never committed): this tree's public/assets by hard links, and every file of public/assets that is another
file at that head (by git's own name of its bytes) read from GitHub by `gh api` with the raw header and laid in its place (the link
is cut first: this tree's own pack is never written). A file this tree has and that head has not is removed from the copy. Says
which files moved, and writes out/work/pa_pack/FROM.json: the head, the files that differ with their git names and sizes.
"""
import json, os, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
REPO = 'repos/BrandonChurch93/Top-Down-Rouge-Like-Game'
OUT = ROOT / 'out/work/pa_pack'


def gh(path, raw=False):
    cmd = ['gh', 'api'] + (['-H', 'Accept: application/vnd.github.raw'] if raw else []) + [path]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode != 0:
        sys.exit(f'proof after pack: STOPPED: gh api {path}: {r.stderr.decode()[:300]}')
    return r.stdout


def main():
    sha = sys.argv[1]
    if len(sha) != 40:
        sys.exit('proof after pack: STOPPED: the full sha is wanted')
    free = shutil.disk_usage(ROOT).free // (1 << 20)
    if free < 1700:
        sys.exit(f'proof after pack: STOPPED: {free} MB free')
    theirs = {}
    top = json.loads(gh(f'{REPO}/contents/public/assets?ref={sha}'))
    for d in top:
        if d['type'] != 'dir':
            theirs[d['name']] = (d['sha'], d['size'])
            continue
        for f in json.loads(gh(f'{REPO}/git/trees/{d["sha"]}?recursive=1'))['tree']:
            if f['type'] == 'blob':
                theirs[f'{d["name"]}/{f["path"]}'] = (f['sha'], f['size'])
    env = dict(os.environ, GIT_NO_LAZY_FETCH='1')
    ours = {}
    for line in subprocess.run(['git', 'ls-tree', '-r', 'HEAD', 'public/assets'], cwd=ROOT, capture_output=True, text=True, env=env).stdout.splitlines():
        meta, path = line.split('\t')
        ours[path[len('public/assets/'):]] = meta.split()[2]
    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(ROOT / 'public/assets', OUT, copy_function=os.link)
    moved, gone = [], []
    for path, (blob, size) in sorted(theirs.items()):
        if ours.get(path) == blob:
            continue
        target = OUT / path
        target.parent.mkdir(parents=True, exist_ok=True)
        if target.exists():
            target.unlink()
        data = gh(f'{REPO}/contents/public/assets/{path}?ref={sha}', raw=True)
        if len(data) != size:
            sys.exit(f'proof after pack: STOPPED: {path}: {len(data)} B read, {size} B at that head')
        target.write_bytes(data)
        got = subprocess.run(['git', 'hash-object', str(target)], capture_output=True, text=True).stdout.strip()
        if got != blob:
            sys.exit(f'proof after pack: STOPPED: {path}: read {got}, {blob} at that head')
        moved.append({'path': path, 'blob': blob, 'bytes': size, 'here': ours.get(path)})
    for path in sorted(set(ours) - set(theirs)):
        (OUT / path).unlink()
        gone.append(path)
    (OUT / 'FROM.json').write_text(json.dumps({'head': sha, 'files': len(theirs), 'differFromThisTree': moved, 'notAtThatHead': gone}, indent=1) + '\n')
    print(f'proof after pack: {OUT.relative_to(ROOT)}: {len(theirs)} files of public/assets at {sha[:8]}; {len(moved)} differ from this tree and were read, {len(gone)} are not at that head')
    for m in moved:
        print(f'  {m["path"]}  {m["bytes"]} B  {m["blob"][:10]}  (here {str(m["here"])[:10]})')


if __name__ == '__main__':
    main()
