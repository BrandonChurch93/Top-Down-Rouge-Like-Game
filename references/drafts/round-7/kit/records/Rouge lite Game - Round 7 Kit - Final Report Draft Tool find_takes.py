#!/usr/bin/env python3
"""PAB37 point 4 (painter_ab): where each kit take is, by git blob id against the tree at HEAD 0edb751.
Blob ids of the tree come from `git ls-tree -r HEAD` limited to references/drafts/round-7/kit and references/kit
(never references/approved). Disk files are hashed with `git hash-object` (no write) and sha256.
No picture is shown or diffed. Skips r6/kit/blind, r6/kit/root_only, the two inbox folders root named,
and any path that hits the PAB28 held-word filter.
Writes /dev/shm/pab37/takes_found.json."""
import base64, csv, hashlib, io, json, os, re, subprocess
W = '/home/user/workspace/'; G = W + 'game/'
ENV = dict(os.environ, GIT_NO_LAZY_FETCH='1', GIT_OPTIONAL_LOCKS='0')
REC = 'references/drafts/round-7/kit/records/Rouge lite Game - Round 7 '
src = open(W + 'r6/kit/out/pab37/build_kit_report.py').read()
HELD = re.compile(base64.b64decode(re.search(r"b64decode\('([^']+)'\)", src).group(1)).decode(), re.I)
SKIP = re.compile(r'/r6/kit/blind/|/r6/kit/root_only/|/x_kbb_KBB2[89]', re.I)
def git(*a, inp=None): return subprocess.run(['git', *a], cwd=G, env=ENV, capture_output=True, text=True, input=inp).stdout
tree = {}
for ln in git('ls-tree', '-r', 'HEAD', '--', 'references/drafts/round-7/kit', 'references/kit').splitlines():
    meta, path = ln.split('\t', 1); tree.setdefault(meta.split()[2], []).append(path)
def blob(p): return git('hash-object', '--no-filters', p).strip()
def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()
takes = list(csv.DictReader(io.StringIO(git('cat-file', '-p', 'HEAD:' + REC + 'Kit Takes On Sheets Tool TAKES-ON-SHEETS.tsv')), delimiter='\t', quoting=csv.QUOTE_NONE))
# candidate disk pictures: names that look like kit takes, in the places root named and r6/kit (raw, look, proofs)
roots = [W + 'r6/kit/inbox', W + 'r6/kit/raw', W + 'r6/kit/look', W + 'r6/kit/proofs', W + 'r6/kit/takes', W + 'r6/gen', '/dev/shm']
cand = {}
for r in roots:
    for d, dn, fn in os.walk(r):
        if SKIP.search(d + '/') or HELD.search(d.replace(W, '')): dn[:] = []; continue
        dn[:] = [x for x in dn if not HELD.search(x) and not SKIP.search(os.path.join(d, x) + '/')]
        for f in fn:
            if not f.lower().endswith(('.png', '.webp', '.jpg')) or HELD.search(f): continue
            if not re.search(r'K\d+[A-Za-z]?[ _].*(take|_t\d|raw)|K\d+[A-Za-z]?_t\d', f, re.I): continue
            p = os.path.join(d, f)
            if os.path.islink(p): continue
            cand[p] = os.path.getsize(p)
out = {'takes': [], 'disk_not_in_tree': []}
bysha = {}
for p, n in cand.items():
    b = blob(p); s = sha(p)
    bysha.setdefault(s, []).append(p)
    if b not in tree and re.search(r'raw|take', p, re.I):
        out['disk_not_in_tree'].append(dict(path=p.replace(W, ''), bytes=n, sha256=s, blob=b))
for t in takes:
    p = W + t['path']
    row = dict(code=t['code'], take=t['take'], sheet_sha=t['sha256'], sheet_path=t['path'])
    if os.path.isfile(p):
        b = blob(p); row.update(disk=True, disk_sha=sha(p), bytes=os.path.getsize(p), blob=b, repo=tree.get(b, []))
    else:
        row.update(disk=False, repo=[], others=[x.replace(W, '') for x in bysha.get(t['sha256'], [])])
    out['takes'].append(row)
json.dump(out, open('/dev/shm/pab37/takes_found.json', 'w'), indent=1)
print('candidates', len(cand), 'takes', len(out['takes']), 'takes in tree', sum(bool(r['repo']) for r in out['takes']),
      'sheet sha = disk sha', sum(r.get('disk_sha') == r['sheet_sha'] for r in out['takes']), 'disk files not in tree', len(out['disk_not_in_tree']))
