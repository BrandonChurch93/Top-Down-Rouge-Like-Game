import os,sys,hashlib,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from fam import FAM
from oparse import parse,W
seenp=W+'_open/seen.json'
seen=json.load(open(seenp)) if os.path.exists(seenp) else {}
its=[]
for f in sorted(os.listdir(W+'_open/snap')):
    folder=f.split('__')[0]
    h,it=parse(W+'_open/snap/'+f,folder)
    for i in it: i['ref']=f"{folder} {i['id']}".strip(); its.append(i)
fams=sys.argv[1].split(',') if len(sys.argv)>1 else []
qn=int(sys.argv[2]) if len(sys.argv)>2 else 210; pn=int(sys.argv[3]) if len(sys.argv)>3 else 110
for k,(fam,scr) in enumerate(FAM):
    if fams and str(k) not in fams: continue
    print('#####',k,fam)
    for s in scr:
        for i in its:
            if i['screens'][0]!=s: continue
            hsh=hashlib.md5((i['q']+i['p']+i['w']).encode()).hexdigest()[:8]
            if '--new' in sys.argv and seen.get(i['ref'])==hsh: continue
            print(f"[{i['ref']}]{'+'+','.join(i['screens'][1:]) if len(i['screens'])>1 else ''} {i['shape'][:25]} | {i['q'][:qn]} >> {i['p'][:pn]}")
            seen[i['ref']]=hsh
json.dump(seen,open(seenp,'w'))
