#!/usr/bin/env python3
"""resnap.py CODE [CODE ...]: take a reader's live events.tsv into snap/CODE.tsv, the copy
that build.py reads, and carry the row numbers in src/*.txt and src/ids.lock over to the new
sheet. A row is matched by its event name (the n-th of that name to the n-th); a row whose name
changed is carried by the shift of its matched neighbours when both agree. What cannot be
matched is printed and written to RESNAP-LOG.txt, to be set by hand.
The old numbering comes from snap/CODE.tsv, or, the first time, from coverage.tsv."""
import csv, glob, os, re, shutil, sys, collections
import lib_readers as lib
HERE = os.path.dirname(os.path.abspath(__file__))
SNAP = os.path.join(HERE, 'snap')


def names_of(path):
    out = {}
    with open(path, encoding='utf-8') as f:
        rd = csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE)
        for i, r in enumerate(rd, 1):
            n = (r.get('row') or '').strip()
            out[int(n) if n.isdigit() else i] = lib.clean(r.get('event') or '')
    return out


def main():
    folders = dict(lib.READERS) if hasattr(lib, 'READERS') else {}
    log = []
    for code in sys.argv[1:]:
        live = os.path.join(lib.R7, folders[code], 'events.tsv')
        snap = os.path.join(SNAP, code + '.tsv')
        if os.path.exists(snap):
            old = names_of(snap)
        else:
            old = {}
            with open(os.path.join(HERE, 'coverage.tsv'), encoding='utf-8') as f:
                for r in csv.DictReader(f, delimiter='\t'):
                    if r['kind'] == 'event' and r['reader_row'].startswith(code + ':'):
                        old[int(r['reader_row'].split(':')[1])] = lib.clean(r['thing'])
        new = names_of(live)
        byname = collections.defaultdict(list)
        for k in sorted(new):
            byname[new[k]].append(k)
        seen = collections.Counter()
        m = {}
        for k in sorted(old):
            lst = byname.get(old[k], [])
            if seen[old[k]] < len(lst):
                m[k] = lst[seen[old[k]]]
            seen[old[k]] += 1
        un = [k for k in sorted(old) if k not in m]
        for k in un:
            b = [x for x in sorted(m) if x < k and x in old]
            a = [x for x in sorted(m) if x > k and x in old]
            sb = (m[b[-1]] - b[-1]) if b else None
            sa = (m[a[0]] - a[0]) if a else None
            if sb is not None and (sa is None or sa == sb) and (k + sb) not in m.values():
                m[k] = k + sb
                log.append('%s:%d carried by shift %+d to %d (name changed: %s -> %s)' % (
                    code, k, sb, k + sb, old[k][:50], new.get(k + sb, '?')[:50]))
            else:
                log.append('%s:%d NOT MATCHED, set by hand: %s' % (code, k, old[k][:70]))
        fresh = [k for k in sorted(new) if k not in m.values()]
        for k in fresh:
            log.append('%s:%d is a new row: %s' % (code, k, new[k][:70]))
        moved = {k: v for k, v in m.items() if k != v}
        pat = re.compile(r'\b' + code + r':(\d+(?:\s*,\s*\d+)*)')

        def rep(mo):
            nums = [int(x) for x in re.split(r'\s*,\s*', mo.group(1))]
            return code + ':' + ','.join(str(m.get(x, x)) for x in nums)
        n_files = 0
        if moved:
            for p in sorted(glob.glob(os.path.join(HERE, 'src', '*'))):
                s = open(p, encoding='utf-8').read()
                t = pat.sub(rep, s)
                if t != s:
                    open(p, 'w', encoding='utf-8').write(t)
                    n_files += 1
        shutil.copyfile(live, snap)
        print('%s: old rows %d, new rows %d, moved %d, not matched %d, new %d, src files changed %d' % (
            code, len(old), len(new), len(moved),
            len([l for l in log if l.startswith(code) and 'NOT MATCHED' in l]), len(fresh), n_files))
    with open(os.path.join(HERE, 'RESNAP-LOG.txt'), 'a', encoding='utf-8') as f:
        for l in log:
            f.write(l + '\n')
    for l in log[:40]:
        print('  ' + l)


if __name__ == '__main__':
    main()
