"""build.py: turns data.txt (readings in picture px) into MEASURES.md (design px) and prints the per-role figures for SUMMARY.md."""
import statistics as st, collections, sys
K = 1920 / 1672
rows = []
for ln in open('data.txt'):
    if ln.startswith('#') or not ln.strip(): continue
    p = ln.rstrip('\n').split('|')
    assert len(p) == 10, ln
    k = float(p[10]) if False else K
    kk = K
    if p[0] in ('UI84-1_m2', 'UI84-1_m1', 'UI86-1_m1', 'R5UI53-1_m3', 'UI69-1_m5'): kk = 1920 / 1717
    f = lambda v: round(float(v) * kk, 1) if v else None
    rows.append(dict(ref=p[0], screen=p[1], el=p[2], role=p[3], h=f(p[4]), w=f(p[5]), cap=f(p[6]), err=round(float(p[7]) * kk, 1), crop=p[8], note=p[9]))
def s(v): return '' if v is None else f'{v:g}'
out = ['| reference | screen | element | role | plate h px | plate w px | capital h px | derived size px (cap / 0.676) | error (plus or minus, px) | crop file(s) | note |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |']
for r in rows:
    out.append(f"| {r['ref']} | {r['screen']} | {r['el']} | {r['role']} | {s(r['h'])} | {s(r['w'])} | {s(r['cap'])} | {s(round(r['cap'] / 0.676, 1)) if r['cap'] else ''} | {s(r['err'])} | {', '.join(c + '.png' for c in r['crop'].split(','))} | {r['note']} |")
open('table.md', 'w').write('\n'.join(out) + '\n')
by = collections.defaultdict(list)
for r in rows: by[r['role']].append(r)
for role, rs in by.items():
    for fld in ('h', 'w', 'cap'):
        v = sorted(x[fld] for x in rs if x[fld] is not None)
        if v: print(f"{role:14s} {fld:3s} n={len(v):2d} least {v[0]:g} median {st.median(v):g} most {v[-1]:g}   {v}")
print(len(rows), 'rows')
low = [r for r in rows if r['cap'] is not None and r['cap'] < 7.5]; print('caps under 7.5:', [(r['ref'], r['el'], r['cap']) for r in low])
