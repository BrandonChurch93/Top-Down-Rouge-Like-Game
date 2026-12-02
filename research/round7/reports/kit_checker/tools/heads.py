#!/usr/bin/env python3
"""heads.py <merged_dir> : every pointer from one kit file to a heading of another kit file.
A pointer is: `kit/NN-NAME.md` (or `AGENTS.md`), then a comma, then words up to ; ) . or ' and '.
The words must be the start of a heading of that file (after its number), or be found as a line start / bold label there (reported as LABEL)."""
import re,sys,os,collections
root=sys.argv[1]
files={}
for dp,dn,fn in os.walk(root):
    for f in fn:
        if f.endswith('.md'):
            rel=os.path.relpath(os.path.join(dp,f),root)
            files[rel]=open(os.path.join(dp,f),encoding='utf-8').read().split('\n')
def heads(rel):
    hs=[]
    for l in files[rel]:
        m=re.match(r'#+\s+(.*)',l)
        if m:
            h=m.group(1).strip()
            hs.append(h); hs.append(re.sub(r'^\d+[a-z]?\.?\s*(·\s*)?','',h)); hs.append(re.sub(r'^Phase \d+ · ','',h))
    return hs
def labels(rel):
    ls=[]
    for l in files[rel]:
        m=re.match(r'\s*(?:[-*]|\d+\.)?\s*\**([A-Z][^:.|]{2,60})[:.]',l)
        if m: ls.append(m.group(1).strip())
    return ls
pat=re.compile(r'`((?:kit/[0-9A-Z][^`]*?\.md)|AGENTS\.md)`,\s+(?:section \d+[a-z]?,\s+)?(`?#*\s*[A-Z][^;).`\]\[|:]*?)(?=`|;|\)|\.(?:\s|$)|,? and `|$|\]|\||:)')
c=collections.Counter(); out=[]
for rel,ls in sorted(files.items()):
    for n,l in enumerate(ls,1):
        for m in pat.finditer(l):
            tgt,words=m.group(1),m.group(2).strip().strip('`').lstrip('# ').strip()
            if tgt==rel or tgt not in files:
                if tgt not in files and not tgt.startswith('kit/shared'): out.append(f'{rel} L{n}: target {tgt} not in the kit')
                continue
            # try progressively shorter word sequences (the pointer may be followed by a clause)
            parts=[p.strip() for p in re.split(r',\s*',words)]
            hs=heads(tgt); lb=labels(tgt)
            first=parts[0]
            alts=[first]+[a.strip() for a in re.split(r' and | or ',first)]
            def hit(w,pool): 
                wl=w.lower()
                return any(h.lower()==wl or h.lower().startswith(wl+' ') or h.lower().startswith(wl+' (') or h.lower().startswith(wl+':') for h in pool)
            if all(hit(a,hs) for a in alts[1:]) or hit(first,hs): c['HEADING']+=1
            elif hit(first,lb): c['LABEL']+=1; out.append(f'{rel} L{n}: {tgt}, {first} :: a label or a line start there, not a heading')
            else: c['MISS']+=1; out.append(f'{rel} L{n}: {tgt}, {first} :: NOT FOUND as heading or label')
print(dict(c))
for o in out: print(' ',o)
