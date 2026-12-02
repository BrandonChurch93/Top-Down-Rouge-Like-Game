#!/usr/bin/env python3
"""linecites.py <build> [outdir]
Every `(line N` or `(lines N` of the plan_ref column of coverage.tsv, against the plan copy:
does a word the cell names (a backticked key or word, or the section's number) stand on line N
(or on a line of the range it gives)? Writes <outdir>/linecites.tsv. My own script."""
import sys, os, re, collections
from lib import tsv, PLAN
build = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else 'out_' + os.path.basename(build.rstrip('/'))
cov = tsv(os.path.join(build, 'coverage.tsv'))
OLD = '/tmp/lead_cite/tree'   # the older trial copy the first builds were drawn on (ruling SND-17, point 3)
cache = {}
def lines(f, root=None):
    root = root or PLAN
    if (root, f) not in cache:
        for p in (os.path.join(root, 'game-plan', f), os.path.join(root, f)):
            if os.path.exists(p):
                cache[(root, f)] = open(p, encoding='utf-8').read().replace('\xa0', ' ').split('\n'); break
        else: cache[(root, f)] = None
    return cache[(root, f)]
seen = {}; cites = []
for r in cov:
    cur = None
    for part in r['plan_ref'].split(';'):
        m = re.search(r'([A-Za-z0-9\-]+\.md)', part)
        if m: cur = m.group(1)
        if not cur: continue
        for mm in re.finditer(r'\(lines? (\d+)(?:(?: to |, | and )(\d+))?( on)?', part):
            a = int(mm.group(1)); b = int(mm.group(2)) if mm.group(2) else a
            if mm.group(3): b = a + 40
            before = part[:mm.start()]
            cut = max(before.rfind('),'), before.rfind(') and'))
            seg = before[cut + 1:] if cut >= 0 else before
            toks = [t.rstrip('*').replace('\xa0', ' ') for t in re.findall(r'`([^`]+)`', seg)]
            toks = [t for t in toks if len(t) > 2 and not t.endswith('.md')]
            sm = re.findall(r'(?:section |^|\s)(\d+[a-z]?)\s*$', seg.strip())
            key = (cur, a, b, seg.strip()[-90:])
            if key in seen: continue
            seen[key] = None; cites.append((key, toks, sm))
def test(root):
    res = {}
    for key, toks, sm in cites:
        cur, a, b, _ = key
        L = lines(cur, root)
        if L is None: res[key] = ('file not in the plan copy', ''); continue
        span = L[a - 1:b] if a <= len(L) else []
        if toks:
            ok = any(t in ln for t in toks for ln in span)
            res[key] = ('stands' if ok else 'does not stand', '; '.join(toks)[:80])
        elif sm:
            ok = any(re.match(r'#+ %s\.' % re.escape(sm[-1]), ln) for ln in span)
            res[key] = ('stands' if ok else 'does not stand', 'heading ' + sm[-1])
        else:
            res[key] = ('stands' if span and span[0].startswith('#') else 'no word to test', 'a heading line' if span and span[0].startswith('#') else '')
    return res
seen = test(PLAN)
old = test(OLD) if os.path.isdir(OLD) else {}
os.makedirs(out, exist_ok=True)
with open(os.path.join(out, 'linecites.tsv'), 'w', encoding='utf-8') as f:
    f.write('file\tline\tto_line\tresult\ton_older_copy\twords_tested\tline_now_begins\tcite_ends\n')
    for (fn, a, b, seg), (res, tk) in sorted(seen.items()):
        L = lines(fn); now = (L[a - 1][:70] if L and a <= len(L) else '').replace('\t', ' ')
        f.write('\t'.join([fn, str(a), str(b), res, old.get((fn, a, b, seg), ('not tested',))[0], tk.replace('\t', ' '), now, seg.replace('\t', ' ')]) + '\n')
print('line citations of coverage.tsv (distinct):', len(seen), '| plan copy:', PLAN)
print('  the test: a backticked word of the cite, or the heading of its section number, stands on the cited line')
print('  %-28s %5s %8s %10s %9s %s' % ('file', 'cites', 'stands', 'stood_old', 'lost', 'no word to test'))
tl = 0
for fn in sorted({k[0] for k in seen}):
    ks = [k for k in seen if k[0] == fn]
    st = sum(seen[k][0] == 'stands' for k in ks); so = sum(old.get(k, ('',))[0] == 'stands' for k in ks)
    lost = sum(seen[k][0] == 'does not stand' and old.get(k, ('',))[0] == 'stands' for k in ks); tl += lost
    print('  %-28s %5d %8d %10d %9d %d' % (fn, len(ks), st, so, lost, sum(seen[k][0] == 'no word to test' for k in ks)))
if os.path.isdir(OLD):
    df = collections.Counter(); 
    for k in seen:
        a, b = lines(k[0]), lines(k[0], OLD)
        if a is None or b is None: continue
        n = k[1]
        if n > len(a) or n > len(b) or a[n - 1] != b[n - 1]: df[k[0]] += 1
    print('  cited line N whose words differ between the two copies:', sum(df.values()), dict(df))
print('  lost = stood on the older trial copy and does not stand on this plan copy:', tl)
print('  a cite that stands on neither copy is a cite the test cannot read (a line under its heading), not a fault')
