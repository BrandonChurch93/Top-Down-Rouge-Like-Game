# check_errata1.py - painter_ab's check of KIT-REPORT-ERRATA-1 (PAB-REDRAW-44 d). Reads only.
# Every "as landed" quote must be in the frozen draft 23 at its stated line, and every evidence quote in its file at its
# stated line; the page must carry the same words. SELFTEST=1 proves it first on made-up faults it must catch.
import hashlib, os, sys
W = '/home/user/workspace/'; O = W + 'r6/kit/out/pab72/'
R23 = 'r6/kit/out/pab71/FINAL-KIT-REPORT-DRAFT23.md'; R23_SHA = '9247b6fd7f3ca397cd7d5977e49fe70e03aabae550701b53c1ff1545c74f3c53'
def sha(p): return hashlib.sha256(open(W + p, 'rb').read()).hexdigest()
def line(p, n):
    ls = open(W + p, encoding='utf-8', newline='').read().split('\n')
    return ls[n - 1].rstrip('\r') if 1 <= n <= len(ls) else None
def check(rows, page):
    F = []
    for r in rows:
        l = line(R23, int(r['report_line']))
        if l is None or r['as_landed'] not in l: F.append('finding %s: as-landed quote not at draft 23 line %s' % (r['finding'], r['report_line']))
        e = line(r['evidence_file'], int(r['evidence_line']))
        if e is None or r['evidence_words'] not in e: F.append('finding %s: evidence not at %s:%s' % (r['finding'], r['evidence_file'], r['evidence_line']))
        if r['label'] not in ('MEASURED', 'STATED', 'UNKNOWN'): F.append('finding %s: label' % r['finding'])
        for k in ('as_landed', 'should_read', 'evidence_words'):
            if '"%s"' % r[k] not in page: F.append('finding %s: %s not on the page' % (r['finding'], k))
        if '### Finding %s, report line %s' % (r['finding'], r['report_line']) not in page: F.append('finding %s: page line number' % r['finding'])
    return F
assert sha(R23) == R23_SHA
T = open(O + 'KIT-REPORT-ERRATA-1.tsv', encoding='utf-8').read().rstrip('\n').split('\n')
hd = T[0].split('\t'); ROWS = [dict(zip(hd, t.split('\t'))) for t in T[1:]]
PAGE = open(O + 'KIT-REPORT-ERRATA-1.md', encoding='utf-8').read()
if os.environ.get('SELFTEST'):
    assert check(ROWS, PAGE) == []
    def mod(i, k, v): rs = [dict(r) for r in ROWS]; rs[i][k] = v; return rs
    faults = {
     'wrong report line number': (mod(0, 'report_line', '76'), PAGE),
     'changed word in as-landed quote': (mod(1, 'as_landed', ROWS[1]['as_landed'].replace('code', 'hand')), PAGE),
     'wrong evidence line number': (mod(3, 'evidence_line', '232'), PAGE),
     'changed word in evidence quote': (mod(4, 'evidence_words', ROWS[4]['evidence_words'].replace('Ten', 'Nine')), PAGE),
     'page quote altered': (ROWS, PAGE.replace(ROWS[5]['as_landed'], ROWS[5]['as_landed'].replace('eight', 'nine'))),
     'page line number wrong': (ROWS, PAGE.replace('### Finding 1, report line 77', '### Finding 1, report line 78')),
    }
    n = 0
    for k, (rs, pg) in faults.items():
        f = check(rs, pg); print('SELFTEST', k, 'caught' if f else 'MISSED', f[:2]); n += bool(f)
    print('SELFTEST caught %d of %d' % (n, len(faults))); sys.exit(0 if n == len(faults) else 1)
F = check(ROWS, PAGE)
for x in F: print('FINDING', x)
print('rows', len(ROWS), 'FINDINGS', len(F)); sys.exit(1 if F else 0)
