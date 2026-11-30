# Lead's scoring of the naive reading (G23). Reads the key and each reader's answers; prints share "hurt" by point type, rig, and depth.
import csv, sys, collections, os, re
key = list(csv.DictReader(open('/tmp/ref/c1.csv', encoding='utf-8-sig')))
readers = {}
for r in ('a','b','c'):
    p = f'/home/user/workspace/dk_decisions/round7/g23_reader_{r}/answers.txt'
    if not os.path.exists(p): continue
    ans = {}; how = ''
    for line in open(p, encoding='utf-8'):
        m = re.match(r'\s*(\d+)\s+(hurt|safe)(\?)?', line.strip(), re.I)
        if m: ans[int(m.group(1))] = (m.group(2).lower(), bool(m.group(3)))
        elif line.startswith('HOW:'): how = line.strip()
    readers[r] = (ans, how)
print('readers:', {r: len(v[0]) for r,v in readers.items()})
for r,(ans,how) in readers.items(): print(r, how[:400])
def share(rows, r):
    ans = readers[r][0]; n = [ans[int(k['n'])][0]=='hurt' for k in rows if int(k['n']) in ans]
    return (sum(n), len(n))
types = ['in','onN','onS','outN','outS']
print('\nshare hurt by point type (hurt/total):')
for t in types:
    rows = [k for k in key if k['point']==t]
    print(f'  {t:5} n={len(rows):3} depth px {sorted(set(k["anchor_depth_px"] for k in rows))[:6]}', {r: '%d/%d' % share(rows, r) for r in readers})
print('\nby rig and type:')
for rig in sorted(set(k['rig'] for k in key)):
    for t in types:
        rows = [k for k in key if k['point']==t and k['rig']==rig]
        if rows: print(f'  {rig:8} {t:5} n={len(rows):3}', {r: '%d/%d' % share(rows, r) for r in readers})
if len(readers) >= 2:
    print('\nmajority hurt by type:')
    for t in types:
        rows = [k for k in key if k['point']==t]; maj = 0; tot = 0; unan = 0
        for k in rows:
            v = [readers[r][0].get(int(k['n']), ('',0))[0]=='hurt' for r in readers]
            tot += 1; maj += (sum(v)*2 > len(v)); unan += (sum(v) in (0, len(v)))
        print(f'  {t:5} majority hurt {maj}/{tot}; all agree {unan}/{tot}')
