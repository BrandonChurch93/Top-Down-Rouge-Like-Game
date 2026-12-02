# check23.py - painter_ab's check of draft 23 against draft 22. Named changes (PAB-REDRAW-43): the title's draft number;
# change 1, the Mend 3 line's counts; change 2, one Landing 20 line after the Landing 19 line. Anything else is a finding.
# SELFTEST=1 proves it first on made-up faults it must catch.
import difflib, hashlib, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mk23
K = mk23.K
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
TSV22 = K + '/out/pab70/FINAL-KIT-REPORT-DRAFT22.tsv'; TSV22_SHA = '5c497e9b0b201b65b6c65735646fdb5b58a34e918de7d0226ba123f622cc1a6f'
def check(a, b, tsv_sha):
    F = []
    A = a.split('\n'); B = b.split('\n')
    ops = [o for o in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes() if o[0] != 'equal']
    seen = set()
    for tag, i1, i2, j1, j2 in ops:
        old = A[i1:i2]; new = B[j1:j2]
        if tag == 'replace' and old == [mk23.T22] and new == [mk23.T23]: seen.add('title'); continue
        if tag == 'replace' and len(old) == 1 and len(new) == 1 and old[0].replace(mk23.OLD1, mk23.NEW1) == new[0] and mk23.OLD1 in old[0]:
            seen.add('change 1'); continue
        if tag == 'insert' and new == [mk23.L20] and i1 > 0 and A[i1 - 1].startswith(mk23.L19): seen.add('change 2'); continue
        F.append('unnamed change at draft 22 lines %d-%d: %r' % (i1 + 1, i2, (new or old)[0][:80]))
    for s in ('title', 'change 1', 'change 2'):
        if s not in seen: F.append('named change missing: ' + s)
    if '3,125,012' in b or '1,399,537' in b: F.append('old Mend 3 counts still in draft 23')
    if b.count(mk23.L20) != 1: F.append('Landing 20 line not there exactly once')
    if tsv_sha != TSV22_SHA: F.append('data table differs from draft 22')
    return F
a = open(mk23.SRC, encoding='utf-8', newline='').read(); assert sha(mk23.SRC) == mk23.D22
if os.environ.get('SELFTEST'):
    good = mk23.build(a)
    assert check(a, good, TSV22_SHA) == [], 'clean build must pass'
    faults = {
     'bin moved': good.replace('passed 6; fault 10; not judged 15', 'passed 7; fault 9; not judged 15', 1),
     'other line changed': good.replace('Landing 19 is on main', 'Landing 19 is now on main', 1),
     'change 1 missing': good.replace(mk23.NEW1, mk23.OLD1),
     'change 1 words altered': good.replace('9 files on main, 2,425,118 B', '9 files on main, 2,425,119 B'),
     'change 2 missing': good.replace(mk23.L20 + '\n', ''),
     'change 2 in wrong place': good.replace(mk23.L20 + '\n', '').replace('\n## b. Pieces', '\n' + mk23.L20 + '\n## b. Pieces', 1),
     'title not draft 23': good.replace(mk23.T23, mk23.T22, 1),
    }
    n = 0
    for k, v in faults.items():
        assert v != good, k
        f = check(a, v, TSV22_SHA); print('SELFTEST', k, 'caught' if f else 'MISSED', f[:2]); n += bool(f)
    f = check(a, good, 'x' * 64); print('SELFTEST data table changed', 'caught' if f else 'MISSED', f[:2]); n += bool(f)
    print('SELFTEST caught %d of %d' % (n, len(faults) + 1)); sys.exit(0 if n == len(faults) + 1 else 1)
b = open(K + '/out/pab71/FINAL-KIT-REPORT-DRAFT23.md', encoding='utf-8', newline='').read()
F = check(a, b, sha(TSV22))
for x in F: print('FINDING', x)
print('FINDINGS', len(F)); sys.exit(1 if F else 0)
