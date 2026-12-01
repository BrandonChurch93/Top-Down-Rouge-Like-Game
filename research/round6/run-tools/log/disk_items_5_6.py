#!/usr/bin/env python3
"""DISK-PLAN-5 items 5 and 6 (painter_ab, root's 3:51 PM call). DRYRUN=1 writes the list only.
Item 5: a loose file whose sha256 equals a repo file (game/ at HEAD 0edb751) and has its own inode
        is replaced by a hard link to the repo file (atomic: link to a temp name, then rename).
Item 6: a tar whose members are all repo twins: a manifest (member, bytes, sha256, repo path) is written
        next to it as <tar>.manifest.tsv and the tar is moved to /dev/shm/pab36/item6/ (kept, not deleted).
Skips any name hitting the held/blind/seat filter, and anything under game/."""
import os, re, json, hashlib, tarfile, sys, shutil
W = '/home/user/workspace/'; G = W + 'game/'
AT = '/home/user/.perplexity/attachments'
DRY = os.environ.get('DRYRUN') == '1'
H = re.compile(r'key|blind|planted|packet|seat|kbb19|kbb21|private|control|card', re.I)
def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()
def full(d, p): return (AT if 'attachments' in d else W + d) + '/' + p
g = json.load(open('/dev/shm/pab36/disk/gain.json'))
tw = json.load(open('/dev/shm/pab36/disk/twins.json'))
rows = [['item', 'action', 'path', 'bytes', 'sha256', 'repo_path_at_0edb751', 'result']]
freed = 0
gdev = os.stat(G).st_dev
for d, v in g.items():
    for p, b, r, s in v['gain']:
        if H.search(p) or H.search(r): continue
        src = full(d, p); rp = G + r
        st, rt = os.stat(src), os.stat(rp)
        ok = st.st_dev == rt.st_dev == gdev and st.st_ino != rt.st_ino and st.st_size == rt.st_size == b and sha(src) == sha(rp) == s
        res = 'dryrun' if DRY else 'not done (check failed)'
        if ok and not DRY:
            tmp = src + '.pab36link'
            os.link(rp, tmp); os.replace(tmp, src)
            res = 'linked' if os.stat(src).st_ino == rt.st_ino and sha(src) == s else 'LINK CHECK FAILED'
            if res == 'linked': freed += b
        elif not ok: res = 'skipped: check failed'
        rows.append(['5', 'hard link to repo file', ('attachments/' if 'attachments' in d else d + '/') + p, str(b), s, r, res])
tars = [x for x in tw if x.get('tar_members') and x['tar_twins'] == x['tar_members'] and x['nlink'] == 1 and not x.get('tar_blind_named')]
os.makedirs('/dev/shm/pab36/item6', exist_ok=True)
for x in tars:
    if H.search(x['path']): continue
    src = full(x['dir'], x['path'])
    x['sha'] = x['sha'] or sha(src)
    if sha(src) != x['sha']: rows.append(['6', 'move tar, leave manifest', x['path'], str(x['bytes']), x['sha'], '', 'skipped: tar sha changed']); continue
    man = []; good = True
    with tarfile.open(src) as T:
        for m in T.getmembers():
            if not m.isfile(): continue
            h = hashlib.sha256(T.extractfile(m).read()).hexdigest()
            hit = [t for t in x['tar_twin_list'] if (t[0] if isinstance(t, list) else t.get('member')) == m.name]
            rp = (hit[0][1] if isinstance(hit[0], list) else hit[0].get('repo')) if hit else ''
            if not rp or not os.path.isfile(G + rp) or sha(G + rp) != h: good = False
            man.append(f"{m.name}\t{m.size}\t{h}\t{rp}")
    rel = ('attachments/' if 'attachments' in x['dir'] else x['dir'] + '/') + x['path']
    if not good: rows.append(['6', 'move tar, leave manifest', rel, str(x['bytes']), x['sha'], '', 'skipped: a member is not a repo twin now']); continue
    res = 'dryrun'
    if not DRY:
        mp = src + '.manifest.tsv'
        open(mp, 'w').write(f"# {os.path.basename(src)} was {x['bytes']} B, sha256 {x['sha']}; every member below is a file in game/ at HEAD 0edb751 (sha256 equal). The tar is kept at /dev/shm/pab36/item6/ until root says. painter_ab, DISK-PLAN-5 item 6.\nmember\tbytes\tsha256\trepo_path_at_0edb751\n" + '\n'.join(man) + '\n')
        dst = '/dev/shm/pab36/item6/' + rel.replace('/', '__')
        shutil.move(src, dst); res = 'moved to /dev/shm/pab36/item6, manifest left'; freed += x['bytes']
    rows.append(['6', 'move tar, leave manifest', rel, str(x['bytes']), x['sha'], f'{len(man)} members, all repo twins', res])
open(W + 'r6/state/DISK-PLAN-5-done.tsv', 'w').write('\n'.join('\t'.join(r) for r in rows) + '\n')
print(len(rows) - 1, 'rows;', 'DRYRUN' if DRY else 'DONE', '; freed', freed, 'B')
