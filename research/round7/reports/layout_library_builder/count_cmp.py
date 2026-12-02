import json, sys, collections
base = {}
for p in sys.argv[2].split(','): base.update(json.load(open(p))['hs'])
new = json.load(open(sys.argv[1]))['hs']
ch = collections.Counter(); tot = collections.Counter(); ex = {}
for k, v in new.items():
    m = k.split('|')[0]; tot[m] += 1
    if base.get(k) != v: ch[m] += 1; ex.setdefault(m, k)
print('changed by module:', {m: f'{c}/{tot[m]}' for m, c in ch.items()})
print({m: ex[m] for m in ex})
print('only in base', len(set(base) - set(new)), 'only in new', len(set(new) - set(base)))
