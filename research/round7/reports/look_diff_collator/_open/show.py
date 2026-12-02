import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from oparse import parse,W
its={}
for f in sorted(os.listdir(W+'_open/snap')):
    folder=f.split('__')[0]
    for i in parse(W+'_open/snap/'+f,folder)[1]: its[f"{folder} {i['id']}".strip()]=i
qn,pn,wn=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3])
for r in sys.argv[4].split(';'):
    r=r.strip(); i=its.get(r)
    print(f"[{r}]",(i['q'][:qn]+' >> '+i['p'][:pn]+' ## '+i['w'][:wn]) if i else 'NOT FOUND')
