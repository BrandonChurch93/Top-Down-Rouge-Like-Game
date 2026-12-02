import csv, hashlib, re, os, sys, unicodedata
def key(u): return hashlib.md5(u.encode()).hexdigest()[:12]
def norm(s):
    s=unicodedata.normalize('NFKC',s).lower()
    s=s.replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"').replace('–','-').replace('—','-')
    s=re.sub(r'[^a-z0-9%$.]+',' ',s)
    return re.sub(r'\s+',' ',s).strip()
cache={}
def page(u):
    if u not in cache:
        p=f'pages/{key(u)}.txt'
        t=open(p).read() if os.path.exists(p) else ''
        r=f'pages/{key(u)}.raw'
        raw=open(r).read() if os.path.exists(r) else ''
        cache[u]=(norm(t),norm(raw),len(t))
    return cache[u]
rows=list(csv.DictReader(open('snap/claims_used.tsv'),delimiter='\t',quoting=csv.QUOTE_NONE))
out=[]
for i,r in enumerate(rows,2):
    u=(r['link'] or '').strip(); pw=r['page_words'] or ''
    if not u: out.append((i,r['section'],'NOLINK',0,r['label'],u,r['claim'],pw)); continue
    t,raw,n=page(u)
    if n<1500 and len(raw)<5000: out.append((i,r['section'],'NOPAGE',0,r['label'],u,r['claim'],pw)); continue
    w=norm(pw).split()
    if len(w)<4:
        ok = norm(pw) in t or norm(pw) in raw
        out.append((i,r['section'],'FULL' if ok else 'MISS',1.0 if ok else 0,r['label'],u,r['claim'],pw)); continue
    sh=[' '.join(w[j:j+4]) for j in range(len(w)-3)]
    hit=sum(1 for s in sh if s in t or s in raw)
    f=hit/len(sh)
    st='FULL' if (norm(pw) in t or norm(pw) in raw) else ('MOST' if f>=0.8 else ('PART' if f>=0.4 else 'MISS'))
    out.append((i,r['section'],st,round(f,2),r['label'],u,r['claim'],pw))
import collections
print(collections.Counter(o[2] for o in out))
with open('match.tsv','w') as f:
    for o in out: f.write('\t'.join(map(str,o))+'\n')
