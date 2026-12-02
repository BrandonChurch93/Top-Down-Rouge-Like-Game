#!/usr/bin/env python3
"""match10.py : every code span of 3 words or more that stands before a link, against that page as fetched by me today.
A = found with spaces alone evened; B = found after case and punctuation are evened; MISS = not found; NOPAGE = page not opened."""
import json,re,hashlib,os,unicodedata,sys
def key(u): return hashlib.md5(u.encode()).hexdigest()[:12]
tool={}
for l in open('fetch10_tool_log.tsv'):
    p=l.rstrip('\n').split('\t')
    if len(p)>=3: tool[p[1]]='pages10/ft_%s.txt'%p[0]
def demd(s):
    s=re.sub(r'\*\*|__','',s);s=re.sub(r'\[([^\]]*)\]\((?:[^()]|\([^)]*\))*\)',r'\1',s);s=s.replace('`','').replace('\\','')
    s=re.sub(r'(?m)^\s*(?:[-*]|\d+\.|#+|>)\s+',' ',s); s=s.replace('*','')
    return s
cache={}
def page(u):
    if u not in cache:
        f=tool.get(u) or 'pages10/%s.txt'%key(u)
        t=open(f,errors='replace').read() if os.path.exists(f) else ''
        if u in tool: t=demd(t)
        cache[u]=t
    return cache[u]
def A(s): return re.sub(r'\s+',' ',s.replace('\u00a0',' ')).strip()
def B(s):
    s=unicodedata.normalize('NFKC',s).lower()
    s=re.sub(r'[^a-z0-9%$]+',' ',s); return re.sub(r'\s+',' ',s).strip()
P=json.load(open('pairs10.json'))
out=[]
for f,ln,v,nxt,prv,us in P:
    if len(v.split())<3 or not us: continue
    u=nxt or prv
    res=None;where=u
    for cand in [u]+[x for x in us if x!=u]:
        t=page(cand)
        if len(t)<200:
            r='NOPAGE'
        elif A(v) in A(t): r='A'
        elif B(v) in B(t): r='B'
        else: r='MISS'
        if cand==u: res=r
        elif r in('A','B') and res not in('A','B'): res=r+' (other link on the line)';where=cand
    out.append((f,ln,res,where,v))
import collections
print(collections.Counter(o[2] for o in out))
with open('match10.tsv','w') as fo:
    for o in out: fo.write('\t'.join(map(str,o))+'\n')
for o in out:
    if o[2]!='A': print(o[0],o[1],o[2],o[3][-70:],'|',o[4][:200])
