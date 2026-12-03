# arch85.py: class E second pass (read only): for each archive member not byte-equal to a loose file outside game/, its git blob id
# against main's tree (a member on main is held in main's tree; whether game/ holds it is root's to read). Writes .arch85.xz ('x').
import lzma, json, hashlib, zipfile, tarfile
C = json.load(lzma.open('.classes85.xz', 'rt')); M = json.load(lzma.open('.maintree85b.xz', 'rt'))
mb = {}
for p, sh, sz in M['tree']: mb.setdefault(sh, p)
OUT = []
for r, st, res in C['E']:
    p = r[0]; miss = {m[0] for m in res if m[3] is None}
    gm = {}
    if st == 'ok' and miss:
        if p.endswith('.zip'):
            z = zipfile.ZipFile(p)
            for i in z.infolist():
                if i.filename in miss: b = z.read(i); gm[i.filename] = mb.get(hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest())
        else:
            with tarfile.open(p) as z:
                for i in z:
                    if i.isfile() and i.name in miss: b = z.extractfile(i).read(); gm[i.name] = mb.get(hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest())
    OUT.append((r, st, [(m[0], m[1], m[2], m[3], gm.get(m[0])) for m in res]))
with lzma.open('.arch85.xz', 'xt') as f: json.dump(OUT, f)
for r, st, res in sorted(OUT, key=lambda x: -x[0][2])[:40]:
    lo = sum(1 for m in res if m[3]); on = sum(1 for m in res if not m[3] and m[4]); no = sum(1 for m in res if not m[3] and not m[4])
    print(r[2], r[0].replace('/home/user/', '~/'), st[:30], 'members', len(res), 'loose', lo, 'main-only', on, 'nowhere', no)
