"""A file of the tree read as git holds it at HEAD, on a lean clone too.

The clone of this seat is partial: a blob outside its checkout may not be on the disk, and git is never let fetch
one by itself here (GIT_NO_LAZY_FETCH=1). So: git's own blob where the disk holds it; else the same blob by its own
sha from GitHub (`gh api`, the remote `origin`'s repo), and the bytes are HELD TO THAT SHA before they are used.
"""
import hashlib, os, re, subprocess

ENV = {**os.environ, 'GIT_NO_LAZY_FETCH': '1'}


def blob(root, path):
    row = subprocess.run(['git', '-C', root, 'ls-tree', 'HEAD', '--', path], check=True, capture_output=True, text=True, env=ENV).stdout.strip()
    if not row:
        raise SystemExit(f'{path} is not in the tree at HEAD')
    sha = row.split()[2]
    got = subprocess.run(['git', '-C', root, 'cat-file', 'blob', sha], capture_output=True, env=ENV)
    if got.returncode == 0:
        return got.stdout
    url = subprocess.run(['git', '-C', root, 'remote', 'get-url', 'origin'], check=True, capture_output=True, text=True, env=ENV).stdout.strip()
    m = re.search(r'github\.com[:/]+([^/]+)/([^/]+?)(?:\.git)?$', url)
    if not m:
        raise SystemExit(f'{path}: its blob {sha} is not on this disk and origin ({url}) is no GitHub repo to read it from')
    raw = subprocess.run(['gh', 'api', '-H', 'Accept: application/vnd.github.raw', f'repos/{m.group(1)}/{m.group(2)}/git/blobs/{sha}'], check=True, capture_output=True).stdout
    if hashlib.sha1(b'blob %d\0' % len(raw) + raw).hexdigest() != sha:
        raise SystemExit(f'{path}: what GitHub gave is not the blob {sha}')
    return raw
