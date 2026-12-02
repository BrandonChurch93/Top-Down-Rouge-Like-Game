#!/usr/bin/env python3
"""check_planlines_new.py <folder> <outdir> [base build = builds/snd14]: for a build whose line numbers are those of the
plan as pushed (commit 5cf695e2, /tmp/plan_5cf695e2). Every line number of a plan file that SOUND.md or coverage.tsv
(column plan_ref) names is tested on the new copy, and against what the base build (made on the older copy,
/tmp/lead_cite/tree) named for the same thing:
  file the same in both copies, number as in the base build
  file the same in both copies, number not in the base build      (new reference; the words of the line are given, for the hand)
  holds the words of the line the base build named                 (file differs; new line N == old line M, letter for letter)
  holds the changed words of the line the base build named         (file differs; same first 40 characters)
  other words than the line the base build named                   (to look at)
  new reference in a file that differs or is new                   (the words of the line are given, for the hand)
  no such line in the new copy / the line is empty                 (fault)
  not a file of the plan as pushed
Writes plan_lines_new.tsv. Checker's own script; reads only."""
import sys, os, re, collections, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calc, plancopy
folder, outdir = sys.argv[1], sys.argv[2]
base = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(folder.rstrip('/'))), 'snd14')
OLD, NEW = plancopy.OLD, plancopy.NEW
def tree(b):
    d = {}
    for root, ds, fs in os.walk(b):
        if '.git' in root.split(os.sep): continue
        for f in fs:
            p = os.path.join(root, f)
            if f.endswith(('.md', '.txt', '.json', '.tsv', '.py')) and os.path.getsize(p) < 6_000_000:
                d[os.path.relpath(p, b)] = p
    return d
old, new = tree(OLD), tree(NEW)
cache = {}
def lines(p):
    if p not in cache:
        cache[p] = open(p, encoding='utf-8', errors='replace').read().split('\n')
    return cache[p]
shac = {}
def sha(p):
    if p not in shac: shac[p] = hashlib.sha256(open(p, 'rb').read()).hexdigest()
    return shac[p]
def resolve(name, d):
    name = name.strip('`').lstrip('./')
    hits = [rel for rel in d if rel == name or rel.endswith('/' + name)]
    return hits
FILE = re.compile(r'(?<![\w/.-])((?:[\w.-]+/)*[\w.-]+\.(?:md|txt|json|tsv|py))(?![\w])')
LNS = re.compile(r'\blines? (\d+(?:(?:, | and |, and | to |-| or )\d+)*)')
def refs(text):
    out = []
    fm = list(FILE.finditer(text))
    cuts = [0] + [m.start() for m in fm] + [len(text)]
    names = [''] + [m.group(1) for m in fm]
    for k in range(len(cuts) - 1):
        for m in LNS.finditer(text[cuts[k]:cuts[k + 1]]):
            for x in re.findall(r'\d+', m.group(1)):
                out.append((names[k], int(x)))
    return out
sp = lambda x: x.replace('\u00a0', ' ').strip()
def judge(name, n, base_nums):
    """base_nums: the line numbers the base build named for the same file (same thing, or the whole of SOUND.md)"""
    hn = resolve(name, new)
    if not hn:
        return (name, n, 'not a file of the plan as pushed', '', '')
    if len(hn) > 1:
        return (name, n, 'more than one file of that name in the plan as pushed', '; '.join(hn[:3]), '')
    rel = hn[0]; ln = lines(new[rel])
    if n < 1 or n > len(ln):
        return (rel, n, 'no such line in the new copy', 'the file has %d lines' % len(ln), '')
    t = ln[n - 1]
    if not t.strip():
        return (rel, n, 'the line is empty in the new copy', '', '')
    same = rel in old and sha(old[rel]) == sha(new[rel])
    if same:
        if n in base_nums:
            return (rel, n, 'file the same in both copies, number as in the base build', '', '')
        return (rel, n, 'file the same in both copies, number not in the base build', '', t[:240])
    if rel in old:
        lo = lines(old[rel])
        ex = [m for m in base_nums if 1 <= m <= len(lo) and lo[m - 1] == t]
        if ex:
            return (rel, n, 'holds the words of the line the base build named', 'line %d of the older copy' % ex[0], '')
        al = [m for m in base_nums if 1 <= m <= len(lo) and sp(lo[m - 1])[:40] and sp(lo[m - 1])[:40] == sp(t)[:40]]
        if al:
            return (rel, n, 'holds the changed words of the line the base build named', 'line %d of the older copy begins with the same 40 characters' % al[0], t[:240])
        if base_nums:
            return (rel, n, 'other words than the line the base build named', 'the base build named line%s %s of the older copy' % ('' if len(base_nums) == 1 else 's', ', '.join(map(str, sorted(base_nums)[:6]))), t[:240])
    return (rel, n, 'new reference in a file that differs or is new', '', t[:240])
rows = []; unt = collections.Counter()
# SOUND.md: the base numbers are all the numbers the base SOUND.md names for the file
md = open(os.path.join(folder, 'SOUND.md'), encoding='utf-8').read().split('\n')
mb = open(os.path.join(base, 'SOUND.md'), encoding='utf-8').read().split('\n')
bn = collections.defaultdict(set)
for l in mb:
    for name, n in refs(l):
        if name:
            for rel in resolve(name, old) or resolve(name, new) or [name]:
                bn[rel].add(n)
for i, l in enumerate(md, 1):
    for name, n in refs(l):
        if not name:
            unt['SOUND.md'] += 1; continue
        rel = (resolve(name, new) or [name])[0]
        rows.append(('SOUND.md', 'line %d' % i) + judge(name, n, bn.get(rel, set())))
# coverage.tsv: the base numbers are those of the row of the base build with the same thing
h, cov = calc.read_tsv(os.path.join(folder, 'coverage.tsv'))
hb, cvb = calc.read_tsv(os.path.join(base, 'coverage.tsv'))
key = lambda r: tuple(r.get(c, '') for c in ('thing', 'kind', 'group', 'reader_row'))
bref = collections.defaultdict(lambda: collections.defaultdict(set))
for r in cvb:
    for name, n in refs(r.get('plan_ref', '')):
        if name:
            for rel in resolve(name, old) or resolve(name, new) or [name]:
                bref[key(r)][rel].add(n)
seen = {}
for r in cov:
    for name, n in refs(r.get('plan_ref', '')):
        if not name:
            unt['coverage.tsv'] += 1; continue
        rel = (resolve(name, new) or [name])[0]
        j = judge(name, n, bref.get(key(r), {}).get(rel, set()))
        k = (rel, n, j[2])
        if k not in seen:
            seen[k] = [('coverage.tsv', 'row %d' % r['_line']) + j, 0]
        seen[k][1] += 1
for k, (t, c) in seen.items():
    rows.append(t[:5] + ((t[5] + '; ' if t[5] else '') + 'in %d rows of coverage.tsv; first row given' % c,) + t[6:])
os.makedirs(outdir, exist_ok=True)
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ').replace('\r', ' ')
with open(os.path.join(outdir, 'plan_lines_new.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('where\tplace\tfile\tline\tverdict\tnote\twords_of_the_line_in_the_new_copy\n')
    for t in rows:
        fh.write('\t'.join(cl(x) for x in t) + '\n')
print('references tested on the plan as pushed:', len(rows))
c = collections.Counter((t[0], t[4]) for t in rows)
for (a, b), v in sorted(c.items()):
    print('  %-13s %-66s %d' % (a, b, v))
print('line numbers with no file name before them on the same line or cell (tested in plan_lines_nofile.tsv):', dict(unt))
