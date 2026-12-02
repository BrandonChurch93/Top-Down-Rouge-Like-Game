#!/usr/bin/env python3
"""check_lay.py: lay.py on every case of the nine K the reference chat's cutter asked for first.

  python3 -B proof/check_lay.py [--quick] [--k K02,K17] [--tsv list/k_measure/k_measure.tsv]

No browser, so no slot; the whole run takes about ten minutes, --quick (the first three cases of each id) about one.
For each part id, drawn W pt, H pt and device scale that the collator's k_measure.tsv names for those K, it calls
lay.main() into a scratch folder that it removes again, and counts: the exit code, the kind, and whether the piece laid a
second time from the map's numbers was the tool's raster px for px ('same'), and that the JSON names the kit picture by its
repo path and holds no path of this machine. It writes nothing into the tool.
Exit 0: every call gave exit 0, every plate and frame was the same to the pixel, no JSON held a machine path. 1: not so. The tool builder, Dec 1, 2026."""
import sys, os, io, csv, json, shutil, time, tempfile, contextlib, collections, argparse
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import lay


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--quick', action='store_true'); ap.add_argument('--k', default='K02,K03,K06,K07,K17,K20,K21,K29,K30')
    ap.add_argument('--tsv', default=os.path.join(HERE, 'list', 'k_measure', 'k_measure.tsv')); a = ap.parse_args(); KS = set(a.k.split(','))
    rows = list(csv.reader(open(a.tsv, encoding='utf-8'), delimiter='\t')); head, rows = rows[0], rows[1:]
    c = {n: head.index(n) for n in ('K', 'id in the tool', 'device scale, px per pt', 'case: drawn W pt', 'case: drawn H pt')}
    cases = sorted({(r[c['K']], r[c['id in the tool']], float(r[c['case: drawn W pt']]), float(r[c['case: drawn H pt']]), float(r[c['device scale, px per pt']])) for r in rows if r[c['K']] in KS and r[c['case: drawn W pt']] and r[c['case: drawn H pt']]})
    if a.quick:
        seen = collections.Counter(); q = []
        for x in cases:
            seen[x[:2]] += 1
            if seen[x[:2]] <= 3: q.append(x)
        cases = q
    MACHINE = {HERE, os.path.realpath(HERE), tempfile.gettempdir(), os.path.expanduser('~'), os.path.realpath(os.environ.get('DK_REPO') or '/home/user/workspace/tdr_r6')} - {'/', ''}
    out = tempfile.mkdtemp(prefix='dklaycheck_'); T = collections.defaultdict(collections.Counter); ways = collections.defaultdict(set); bad = []; t0 = time.time(); big = 0
    for K, pid, w, h, k in cases:
        shutil.rmtree(out, ignore_errors=True); b = io.StringIO()
        try:
            with contextlib.redirect_stdout(b), contextlib.redirect_stderr(b): code = lay.main([pid, '--w', repr(w), '--h', repr(h), '--k', repr(k), '--out', out])
        except BaseException as ex: code = 'EXC ' + repr(ex)[:200]
        t = T[(K, pid)]; t['cases'] += 1; t['exit %s' % code] += 1; ok = code == 0
        js = [f for f in os.listdir(out) if f.endswith('.lay.json')] if os.path.isdir(out) else []
        if js:
            raw = open(os.path.join(out, js[0]), encoding='utf-8').read(); J = json.loads(raw); t['kind ' + str(J['kind'])] += 1
            if any(m and m in raw for m in MACHINE) or not J['source'].get('repo_path'): t['a path of this machine, or no repo path'] += 1; ok = False
            if J.get('replay', '').startswith('the same'): t['same'] += 1; ways[(K, pid)].add(J['map']['way'].split(':')[0][:46])
            elif J['lay'] is None: t['no lay'] += 1
            else: ok = False
            big = max(big, sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)))
        else: ok = False
        if not ok: bad.append((K, pid, w, h, k, code, b.getvalue()[-300:]))
    shutil.rmtree(out, ignore_errors=True); tot = collections.Counter()
    for key in sorted(T):
        print(key[0], key[1], dict(T[key]), sorted(ways[key])); tot['same'] += T[key]['same']; tot['no lay'] += T[key]['no lay']
        tot['ids laid'] += 1 if T[key]['same'] else 0; tot['ids of kind piece'] += 1 if T[key]['no lay'] else 0
    print(f'calls {len(cases)}{" (--quick)" if a.quick else ""}; the same to the pixel {tot["same"]} (of {tot["ids laid"]} ids); no lay (kind piece) {tot["no lay"]} (of {tot["ids of kind piece"]} ids); not as they should be {len(bad)}; '
          f'{round(time.time() - t0)} seconds; the largest output of one call {big} bytes')
    for x in bad[:20]: print('FAULT', x)
    print('RESULT', 'PASS' if not bad and cases else 'FAIL'); return 0 if not bad and cases else 1


if __name__ == '__main__': sys.exit(main())
