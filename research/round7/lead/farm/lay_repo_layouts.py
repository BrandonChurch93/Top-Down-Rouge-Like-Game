#!/usr/bin/env python3
"""Lay the repo's layouts from a farm round's layouts (Project Planner, Dec 2, 2026).

usage: lay_repo_layouts.py <farm round folder> <repo worktree> [--modules a,b] [--dry]

Reads   <farm round folder>/layouts/t100|t125|t150/<module>/<moment>_<shape>.json  (what each size was drawn from)
Writes  <worktree>/research/round7/compose/layouts/<module>/<moment>_<shape>.json        (Text size 100%)
        <worktree>/research/round7/compose/layouts/<module>/<moment>_<shape>_t125.json   (125%)
        <worktree>/research/round7/compose/layouts/<module>/<moment>_<shape>_t150.json   (150%)
        <worktree>/research/round7/compose/layouts/LAYOUTS.tsv   a line a file: module, file, Text size, bytes, md5,
                                                                  the farm file's md5, path values rewritten

One change is made and no other: a string value that begins with a path of the planning machine is rewritten to the
repo's path, so that a layout reads on any machine (SCHEMA.md section 4: a path from the repo root is found with
`--repo`). The prefixes `/home/user/workspace/tdr_r6/`, `/home/user/workspace/tdr/` and
`/home/user/workspace/r6_drafts/` are taken off; any other absolute path is replaced by the repo file with the same
bytes (looked up by git blob hash in origin/main). Every rewritten path must exist in origin/main or in the worktree,
else the run fails and writes nothing. A file with nothing to rewrite is laid as a hard link of the farm's file (same
bytes, same file time); a rewritten file keeps the farm file's time.
"""
import os, sys, re, json, hashlib, subprocess, collections
PREFIXES = ('/home/user/workspace/tdr_r6/', '/home/user/workspace/tdr/', '/home/user/workspace/r6_drafts/')
TAGS = (('t100', '', '100%'), ('t125', '_t125', '125%'), ('t150', '_t150', '150%'))
CLONE = '/home/user/workspace/tdr'
def md5(b): return hashlib.md5(b).hexdigest()
def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    farm, wt = args[0], args[1]
    dry = '--dry' in sys.argv
    only = None
    for i, a in enumerate(sys.argv):
        if a == '--modules': only = set(sys.argv[i + 1].split(','))
    if only is None and any(a.startswith('--modules') for a in sys.argv): pass
    tree = subprocess.run(['git', '-C', CLONE, 'ls-tree', '-r', 'origin/main'], capture_output=True, text=True, check=True).stdout
    by_hash = collections.defaultdict(list); in_origin = set()
    for line in tree.splitlines():
        meta, path = line.split('\t', 1); h = meta.split()[2]
        if path.startswith('"'): path = json.loads(path) if '\\' not in path else path.strip('"')
        by_hash[h].append(path); in_origin.add(path)
    pat = re.compile(r'"(/(?:[^"\\]|\\.)*)"')            # a JSON string that begins with a slash
    other = {}                                           # an absolute path outside the prefixes -> the repo's path
    fails = []; plan = []; keys = collections.Counter()
    def to_repo(p):
        for pre in PREFIXES:
            if p.startswith(pre): return p[len(pre):]
        if p in other: return other[p]
        if not os.path.isfile(p): fails.append(f'not a file on this machine and under no known prefix: {p}'); return None
        h = subprocess.run(['git', '-C', CLONE, 'hash-object', p], capture_output=True, text=True, check=True).stdout.strip()
        c = sorted(by_hash.get(h, []))
        if not c: fails.append(f'no file of origin/main has the bytes of {p}'); return None
        other[p] = c[0]; return c[0]
    for tag, suf, size in TAGS:
        root = os.path.join(farm, 'layouts', tag)
        for mod in sorted(os.listdir(root)):
            if only and mod not in only: continue
            for f in sorted(os.listdir(os.path.join(root, mod))):
                if not f.endswith('.json'): continue
                src = os.path.join(root, mod, f); b = open(src, 'rb').read(); s = b.decode('utf-8')
                d = json.loads(s)
                ts = d.get('text_scale', 1.0)
                want = {'t100': 1.0, 't125': 1.25, 't150': 1.5}[tag]
                if abs(float(ts) - want) > 1e-9: fails.append(f'{tag}/{mod}/{f}: text_scale is {ts}')
                n = 0
                def sub(m):
                    nonlocal n
                    p = json.loads('"' + m.group(1) + '"')
                    if not p.startswith('/') or p.startswith('//') or len(p) < 2 or '/' not in p[1:]: return m.group(0)
                    if not (p.startswith('/home/') or p.startswith('/tmp/')): fails.append(f'{tag}/{mod}/{f}: an absolute value of another kind: {p[:120]}'); return m.group(0)
                    r = to_repo(p)
                    if r is None: return m.group(0)
                    if r not in in_origin and not os.path.isfile(os.path.join(wt, r)): fails.append(f'{tag}/{mod}/{f}: {r} is neither in origin/main nor in the worktree'); return m.group(0)
                    n += 1; return json.dumps(r, ensure_ascii=False)
                s2 = pat.sub(sub, s)
                if n:
                    d2 = json.loads(s2)
                    def strip(o):
                        if isinstance(o, dict): return {k: strip(v) for k, v in o.items() if k not in ('ref', 'icon', 'picture')}
                        if isinstance(o, list): return [strip(v) for v in o]
                        return o
                    if strip(d) != strip(d2): fails.append(f'{tag}/{mod}/{f}: the rewrite touched a value outside ref, icon and picture')
                    def count(o, c):
                        if isinstance(o, dict):
                            for k, v in o.items():
                                if isinstance(v, str) and v.startswith('/'): c[k] += 1
                                else: count(v, c)
                        elif isinstance(o, list):
                            for v in o: count(v, c)
                    count(d, keys)
                name = f[:-5] + suf + '.json'
                plan.append((mod, name, size, src, s2.encode('utf-8') if n else None, md5(b), n))
    if fails:
        print(f'FAILED, nothing written: {len(fails)} lines'); [print(' ', x) for x in fails[:40]]; return 1
    out = os.path.join(wt, 'research/round7/compose/layouts')
    names = collections.Counter((m, n) for m, n, *_ in plan); dup = [k for k, v in names.items() if v > 1]
    if dup: print('FAILED: one name twice', dup[:5]); return 1
    rows = []; linked = wrote = 0
    for mod, name, size, src, nb, srcmd5, n in plan:
        dst = os.path.join(out, mod, name)
        if nb is None: nbytes = os.path.getsize(src); m = srcmd5
        else: nbytes = len(nb); m = md5(nb)
        rows.append((mod, f'{mod}/{name}', size, str(nbytes), m, srcmd5, str(n)))
        if dry: continue
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        if os.path.lexists(dst): os.remove(dst)
        if nb is None: os.link(src, dst); linked += 1
        else:
            open(dst, 'wb').write(nb); st = os.stat(src); os.utime(dst, ns=(st.st_atime_ns, st.st_mtime_ns)); wrote += 1
    if not dry:
        with open(os.path.join(out, 'LAYOUTS.tsv'), 'w') as fh:
            fh.write('\t'.join(['module', 'file', 'text_size', 'bytes', 'md5', 'farm_md5', 'path_values_rewritten']) + '\n')
            for r in rows: fh.write('\t'.join(r) + '\n')
    per = collections.Counter(r[2] for r in rows)
    print(f'files {len(rows)}: ' + ', '.join(f'{k} {v}' for k, v in sorted(per.items())) + f'; modules {len(set(r[0] for r in rows))}; '
          f'rewritten files {sum(1 for r in rows if r[6] != "0")}, values {sum(int(r[6]) for r in rows)}, by key {dict(keys)}; '
          f'hard links {linked}, written {wrote}; paths found by bytes: {len(other)}' + (' (dry run)' if dry else ''))
    for k, v in sorted(other.items()): print('  by bytes:', k, '->', v)
    return 0
if __name__ == '__main__': sys.exit(main())
