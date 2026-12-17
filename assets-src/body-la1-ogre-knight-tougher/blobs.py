"""A file of the tree read as git holds it at HEAD, on a lean clone too.

The clone of this seat is partial: a blob outside its checkout may not be on the disk, and git is never let fetch
one by itself here (GIT_NO_LAZY_FETCH=1). So, in this order, and the bytes are HELD TO THE BLOB'S OWN SHA before
they are used wherever they do not come out of git's own store:
  1. git's own blob where the disk holds it;
  2. a file named by that sha in the folder the environment's DUSK_KEPT_BLOBS names (a blob read once and kept,
     so that a maker run a second time calls no one);
  3. the same blob by its sha from GitHub (`gh api`, the remote `origin`'s repo); NEVER where the environment
     sets DUSK_NO_NETWORK: there the script stops with its line before anyone is called.
The giants painter's (assets-src/body-la1-battering-rammer-tougher/blobs.py), written again here with 2 added.
"""
import hashlib, os, re, subprocess

ENV = {**os.environ, 'GIT_NO_LAZY_FETCH': '1'}


def held(raw, sha):
    return hashlib.sha1(b'blob %d\0' % len(raw) + raw).hexdigest() == sha


def blob(root, path):
    row = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', root, 'ls-tree', 'HEAD', '--', path], check=True, capture_output=True, text=True, env=ENV).stdout.strip()
    if not row:
        raise SystemExit(f'{path} is not in the tree at HEAD')
    sha = row.split()[2]
    got = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', root, 'cat-file', 'blob', sha], capture_output=True, env=ENV)
    if got.returncode == 0:
        return got.stdout
    folder = os.environ.get('DUSK_KEPT_BLOBS')
    if folder and os.path.exists(os.path.join(folder, sha)):
        raw = open(os.path.join(folder, sha), 'rb').read()
        if not held(raw, sha):
            raise SystemExit(f'{path}: the kept file {os.path.join(folder, sha)} is not the blob {sha}')
        return raw
    if os.environ.get('DUSK_NO_NETWORK'):
        raise SystemExit(f'{path}: its blob {sha} is neither in git\'s store nor kept, and DUSK_NO_NETWORK is set: no one is called')
    url = subprocess.run(['git', '-C', root, 'remote', 'get-url', 'origin'], check=True, capture_output=True, text=True, env=ENV).stdout.strip()
    m = re.search(r'github\.com[:/]+([^/]+)/([^/]+?)(?:\.git)?$', url)
    if not m:
        raise SystemExit(f'{path}: its blob {sha} is not on this disk and origin ({url}) is no GitHub repo to read it from')
    raw = subprocess.run(['gh', 'api', '-H', 'Accept: application/vnd.github.raw', f'repos/{m.group(1)}/{m.group(2)}/git/blobs/{sha}'], check=True, capture_output=True).stdout
    if not held(raw, sha):
        raise SystemExit(f'{path}: what GitHub gave is not the blob {sha}')
    return raw
