#!/usr/bin/env python3
"""extract10.py : from PACKS.md (all lines) and STORES.md (changed lines), list each code span of 3 words or more
with the link that follows it on the line (or, lacking one, the link before). Spans read by run length."""
import re,sys,json
def tokens(line):
    out=[];i=0;n=len(line)
    while i<n:
        if line[i]=='`':
            j=i
            while j<n and line[j]=='`': j+=1
            L=j-i;k=j;found=-1
            while k<n:
                if line[k]=='`':
                    m=k
                    while m<n and line[m]=='`': m+=1
                    if m-k==L: found=k;break
                    k=m
                else: k+=1
            if found>=0:
                out.append(('span',line[j:found].strip() if L>1 else line[j:found],i));i=found+L;continue
            i=j;continue
        if line[i]==']' and i+1<n and line[i+1]=='(':
            d=1;k=i+2
            while k<n and d>0:
                if line[k]=='(':d+=1
                elif line[k]==')':d-=1
                k+=1
            u=line[i+2:k-1]
            if u.startswith('http'): out.append(('url',u,i))
            i=k;continue
        i+=1
    return out
def pairs(path,only=None):
    res=[]
    for ln,line in enumerate(open(path,encoding='utf-8').read().split('\n'),1):
        if only and ln not in only: continue
        t=tokens(line)
        urls=[x[1] for x in t if x[0]=='url']
        for idx,(k,v,pos) in enumerate(t):
            if k!='span': continue
            nxt=next((x[1] for x in t[idx+1:] if x[0]=='url'),None)
            prv=next((x[1] for x in reversed(t[:idx]) if x[0]=='url'),None)
            res.append((ln,v,nxt,prv,urls))
    return res
if __name__=='__main__':
    only=set(int(x) for x in open('stores_new_lines.txt').read().split())
    P=[('PACKS',)+p for p in pairs('snap10/PACKS.md')]+[('STORES',)+p for p in pairs('snap10/STORES.md',only)]
    urls=set()
    for f,ln,v,nxt,prv,us in P: urls|=set(us)
    open('urls10.txt','w').write('\n'.join(sorted(urls))+'\n')
    json.dump(P,open('pairs10.json','w'))
    long=[p for p in P if len(p[2].split())>=3]
    print(len(P),'spans;',len(long),'of 3 words or more;',len([p for p in long if p[3]]),'with a link after;',len([p for p in long if not p[3] and p[4]]),'with a link only before;',len([p for p in long if not p[5]]),'on a line with no link;',len(urls),'urls')
