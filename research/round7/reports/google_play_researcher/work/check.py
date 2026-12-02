import re,sys,importlib,glob,os
sys.path.insert(0,'work')
def norm(s):
    s=s.replace('\u2019',"'").replace('\u2018',"'").replace('\u201c','"').replace('\u201d','"').replace('\u00a0',' ').replace('\u200b','')
    s=re.sub(r'[*`_]','',s)
    s=re.sub(r'\s+',' ',s)
    return s.lower()
bad=0;allc=[]
for m in sorted(glob.glob('work/claims_*.py')):
    mod=importlib.import_module(os.path.basename(m)[:-3]); allc+=mod.C
cache={}
for (i,cl,lab,f,q,mean) in allc:
    fs=f.split('+')
    txt=''
    for ff in fs:
        if ff not in cache: cache[ff]=norm(open('pages/'+ff+'.txt').read())
        txt+=cache[ff]
    for part in q.split(' ... '):
        if part and norm(part) not in txt:
            bad+=1; print('MISS',i,f,'|',part[:90])
print(len(allc),'claims;',bad,'misses')
