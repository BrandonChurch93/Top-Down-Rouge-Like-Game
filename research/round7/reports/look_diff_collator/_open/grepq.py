import os,sys,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from oparse import parse,W
pat=re.compile(sys.argv[1]); n=int(sys.argv[2])
for f in sorted(os.listdir(W+'_open/snap')):
    folder=f.split('__')[0]
    for i in parse(W+'_open/snap/'+f,folder)[1]:
        t=i['q']+' >> '+i['p']+' ## '+i['w']
        m=pat.search(t)
        if m:
            s=max(0,m.start()-n); print(f"[{folder} {i['id']}] ..."+t[s:m.end()+n])
