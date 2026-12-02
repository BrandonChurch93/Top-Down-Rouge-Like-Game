import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from oparse import parse,W
its={}
for f in sorted(os.listdir(W+'_open/snap')):
    folder=f.split('__')[0]
    for i in parse(W+'_open/snap/'+f,folder)[1]: its[f"{folder} {i['id']}".strip()]=i
import json
n=int(sys.argv[1]) if len(sys.argv)>1 else 95
E=W+'_open/same_expect.json'; exp=json.load(open(E)) if os.path.exists(E) else {}
if n==0:
    refs=[r.strip() for l in open(W+'_open/same.tsv') if l.strip() and not l.startswith('#') for r in l.rstrip('\n').split('\t')[2].split(';')]
    if '--set' in sys.argv:
        for r in refs:
            if r in its: exp[r]=its[r]['q'][:70]
        json.dump(exp,open(E,'w'),indent=0); print('set',len(exp)); sys.exit()
    bad=[r for r in refs if r not in its or its[r]['q'][:70]!=exp.get(r)]
    print('same.tsv refs drifted:',bad or 'none'); sys.exit()
for l in open(W+'_open/same.tsv'):
    if l.startswith('#') or not l.strip(): continue
    g,t,refs=l.rstrip('\n').split('\t')[:3]
    print(g,t[:60])
    for r in refs.split(';'):
        i=its.get(r.strip()); print('   ',r,'::',(i['shape'][:14]+' | '+i['q'][:n]) if i else 'NOT FOUND')
