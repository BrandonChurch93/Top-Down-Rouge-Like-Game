#!/usr/bin/env python3
"""check_planlines.py <folder> <outdir>: every line number of a plan file that SOUND.md or coverage.tsv (column plan_ref)
names, tested between two copies of the plan: the older copy (/tmp/lead_cite/tree) that the lines were first read from,
and the plan as pushed (commit 5cf695e2, /tmp/plan_5cf695e2). Ruling SND-17 of Project Planner, Dec 2, 2026.
For each reference (file, line N): the words of line N in the older copy are looked for in the new copy.
  same line          the new copy has the same words at line N
  moved              the words stand in the new copy at another line (the nearest is given)
  words gone         the words of that line stand nowhere in the file of the new copy, letter for letter. Where a line
                     of the new copy begins with the same 40 characters, the words were changed and that line is given
                     (its number as new_line, its words in the last column); else what stands at N now is given
  file unchanged     the file is byte for byte the same in both copies
  no such line       the older copy has no line N in that file
A reference is a file name followed, before the next file name, by: line N; lines N to M; lines N, M and K.
Line numbers with no file name before them on the same line (or in the same cell) are counted and not tested.
Writes plan_lines.tsv. Checker's own script; reads only."""
import sys, os, re, collections, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calc, plancopy
folder, outdir = sys.argv[1], sys.argv[2]
OLD, NEW = plancopy.OLD, plancopy.NEW
def tree(base, extra=None):
    d = {}
    for root, ds, fs in os.walk(base):
        for f in fs:
            p = os.path.join(root, f)
            if f.endswith(('.md', '.txt', '.json', '.tsv', '.py')) and os.path.getsize(p) < 6_000_000:
                d[os.path.relpath(p, base)] = p
    for rel, p in (extra or {}).items():
        d.setdefault(rel, p)
    return d
old = tree(OLD)
_keep = plancopy.TREE
plancopy.TREE = NEW
new = tree(NEW, plancopy.extra_files())
plancopy.TREE = _keep
cache = {}
def lines(p):
    if p not in cache:
        cache[p] = open(p, encoding='utf-8', errors='replace').read().split('\n')
    return cache[p]
def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def resolve(name, d):
    name = name.strip('`').lstrip('./')
    hits = [rel for rel in d if rel == name or rel.endswith('/' + name)]
    if not hits and '/' in name:
        hits = [rel for rel in d if rel.endswith('/' + name.split('/')[-1]) and rel.endswith(name)]
    return hits
FILE = re.compile(r'(?<![\w/.-])((?:[\w.-]+/)*[\w.-]+\.(?:md|txt|json|tsv|py))(?![\w])')
LNS = re.compile(r'\blines? (\d+(?:(?:, | and |, and | to |-| or )\d+)*)')
def refs(text):
    """-> list of (file name or '', [line numbers])"""
    out = []
    fm = list(FILE.finditer(text))
    cuts = [0] + [m.start() for m in fm] + [len(text)]
    names = [''] + [m.group(1) for m in fm]
    for k in range(len(cuts) - 1):
        seg = text[cuts[k]:cuts[k + 1]]
        for m in LNS.finditer(seg):
            nums = [int(x) for x in re.findall(r'\d+', m.group(1))]
            out.append((names[k], nums))
    return out
rows = []; unt = collections.Counter()
def test(where, place, name, n):
    ho = resolve(name, old); hn = resolve(name, new)
    if not ho:
        return (where, place, name, n, '', 'not a file of the older copy' if not hn else 'file not in the older copy, in the new copy', '', '', '')
    if len(ho) > 1:
        return (where, place, name, n, '', 'more than one file of that name in the older copy', '; '.join(ho[:3]), '', '')
    rel = ho[0]
    if rel not in new:
        return (where, place, rel, n, '', 'file not in the new copy', '', '', '')
    lo = lines(old[rel]); ln = lines(new[rel])
    if sha(old[rel]) == sha(new[rel]):
        return (where, place, rel, n, n, 'file unchanged', '', '', '')
    if n < 1 or n > len(lo):
        return (where, place, rel, n, '', 'no such line', '', '', '')
    t = lo[n - 1]
    if n <= len(ln) and ln[n - 1] == t:
        return (where, place, rel, n, n, 'same line', '', '', '')
    if not t.strip():
        return (where, place, rel, n, '', 'the line named is empty in the older copy', '', '', '')
    at = [i for i, x in enumerate(ln, 1) if x == t]
    if at:
        best = min(at, key=lambda i: abs(i - n))
        return (where, place, rel, n, best, 'moved', '' if len(at) == 1 else 'the same words stand at %d lines; nearest given' % len(at), t[:200], '')
    at = [i for i, x in enumerate(ln, 1) if x.strip() == t.strip()]
    if at:
        best = min(at, key=lambda i: abs(i - n))
        return (where, place, rel, n, best, 'moved', 'spaces at the ends differ', t[:200], '')
    now = ln[n - 1] if n <= len(ln) else '(the file ends before this line)'
    # the nearest line that begins alike, so that a changed line can be found
    sp = lambda x: x.replace('\u00a0', ' ').strip()
    head = sp(t)[:40]
    near = [i for i, x in enumerate(ln, 1) if head and sp(x).startswith(head)]
    note = ('a line that begins with the same 40 characters (a no-break space read as a space) stands at ' + ', '.join(str(i) for i in near[:4])) if near else ''
    if near:
        now = ln[min(near, key=lambda i: abs(i - n)) - 1]
    return (where, place, rel, n, (min(near, key=lambda i: abs(i - n)) if near else ''), 'words gone', note, t[:200], now[:200])
md = open(os.path.join(folder, 'SOUND.md'), encoding='utf-8').read().split('\n')
for i, l in enumerate(md, 1):
    for name, nums in refs(l):
        if not name:
            unt['SOUND.md'] += len(nums); continue
        for n in nums:
            rows.append(test('SOUND.md', 'line %d' % i, name, n))
h, cov = calc.read_tsv(os.path.join(folder, 'coverage.tsv'))
seen = {}
for r in cov:
    for name, nums in refs(r.get('plan_ref', '')):
        if not name:
            unt['coverage.tsv'] += len(nums); continue
        for n in nums:
            k = (name, n)
            if k not in seen:
                seen[k] = [test('coverage.tsv', 'row %d' % r['_line'], name, n), 0]
            seen[k][1] += 1
for k, (t, c) in seen.items():
    rows.append(t[:6] + ((t[6] + '; ' if t[6] else '') + 'named in %d rows of coverage.tsv; first row given' % c,) + t[7:])
os.makedirs(outdir, exist_ok=True)
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ').replace('\r', ' ')
with open(os.path.join(outdir, 'plan_lines.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('where\tplace\tfile\told_line\tnew_line\tverdict\tnote\twords_of_the_old_line\twhat_stands_at_the_old_line_now\n')
    for t in rows:
        fh.write('\t'.join(cl(x) for x in t) + '\n')
print('references tested:', len(rows))
c = collections.Counter((t[0], t[5]) for t in rows)
for (a, b), v in sorted(c.items()):
    print('  %-13s %-55s %d' % (a, b, v))
print('line numbers with no file name before them on the same line or cell (not tested):', dict(unt))
