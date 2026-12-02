#!/usr/bin/env python3
"""Release 6a: lay.py of the tool in DK_OLD and of the tool in DK_NEW on the same cases (those of proof/check_lay.py --quick), with the LIVE parts and rules. No browser.
Compared: every file but the .lay.json byte for byte; the .lay.json as JSON, less the tool's own hashes ("tool"), what a layout adds ("run", "support", "made_from", "cases", "pixel_format")
and the six keys release 6a adds to a third-way recipe (medians_taken_over, row_field_scale, alpha_terms, arithmetic_in_order, how, is_a_jpeg). CMP_ALL=1: those six are compared too."""
import sys, os, csv, json, subprocess, tempfile, shutil, collections, hashlib
LIVE = '/home/user/workspace/dk_compose'; OLD = os.environ['DK_OLD']; NEW = os.environ['DK_NEW']; PARTS = LIVE + '/parts'
rows = list(csv.reader(open(LIVE + '/k-measure/k_measure.tsv', encoding='utf-8'), delimiter='\t')); head, rows = rows[0], rows[1:]
c = {n: head.index(n) for n in ('K', 'id in the tool', 'device scale, px per pt', 'case: drawn W pt', 'case: drawn H pt')}; KS = set('K02,K03,K06,K07,K17,K20,K21,K29,K30'.split(','))
cases = sorted({(r[c['K']], r[c['id in the tool']], float(r[c['case: drawn W pt']]), float(r[c['case: drawn H pt']]), float(r[c['device scale, px per pt']])) for r in rows if r[c['K']] in KS and r[c['case: drawn W pt']] and r[c['case: drawn H pt']]})
seen = collections.Counter(); q = []
for x in cases:
    seen[x[:2]] += 1
    if seen[x[:2]] <= 3: q.append(x)
cases = q
SKIP = ('pixel_format', 'run', 'tool', 'support', 'made_from', 'cases') + (() if os.environ.get('CMP_ALL') else ('medians_taken_over', 'row_field_scale', 'alpha_terms', 'arithmetic_in_order', 'how', 'is_a_jpeg'))
def strip(o):
    if isinstance(o, dict): return {k: strip(v) for k, v in o.items() if k not in SKIP}
    if isinstance(o, list): return [strip(v) for v in o]
    return o
def md(p): return hashlib.md5(open(p, 'rb').read()).hexdigest()
T = collections.Counter(); bad = []; env = dict(os.environ, DK_PARTS=PARTS, PYTHONDONTWRITEBYTECODE='1'); env.pop('DK_RULES', None)
for K, pid, w, h, k in cases:
    d = {}
    for nm, tool in (('live', OLD), ('new', NEW)):
        o = tempfile.mkdtemp(prefix='dkcmp_'); r = subprocess.run([sys.executable, '-B', tool + '/lay.py', pid, '--w', repr(w), '--h', repr(h), '--k', repr(k), '--out', o, '--rules', LIVE + '/rules.json'], capture_output=True, text=True, env=env)
        fs = {}
        for f in sorted(os.listdir(o)):
            fs[f] = strip(json.load(open(os.path.join(o, f)))) if f.endswith('.lay.json') else md(os.path.join(o, f))
        d[nm] = (r.returncode, fs); shutil.rmtree(o, ignore_errors=True)
    T['cases'] += 1; T['exit %s / %s' % (d['live'][0], d['new'][0])] += 1
    if d['live'] == d['new']: T['the same'] += 1
    else:
        a, b = d['live'][1], d['new'][1]; why = [f for f in set(a) | set(b) if a.get(f) != b.get(f)]; bad.append((K, pid, w, h, k, why)); T['differ'] += 1
        for f in why:
            if f.endswith('.lay.json') and isinstance(a.get(f), dict) and isinstance(b.get(f), dict):
                for key in set(a[f]) | set(b[f]):
                    if a[f].get(key) != b[f].get(key): print('   ', pid, 'differs under the key', key)
print(dict(T)); print('parts whose record differs:', sorted({x[1] for x in bad}) or 'none'); print('files that differ:', sorted({f.split('.', 1)[1] if '__' not in f else f.rsplit('__', 1)[1].split('.', 1)[1] for x in bad for f in x[5]}) or 'none'); sys.exit(1 if bad else 0)
