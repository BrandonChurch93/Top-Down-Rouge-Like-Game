#!/usr/bin/env python3
"""Compare the md5s the writers gave in READY.tsv (the last one given per file) with the live tree."""
import re, os, hashlib, sys
R='/home/user/workspace/dk_decisions/round7/lead/farm/r3/READY-23B.tsv'
T='/home/user/workspace/dk_compose/'
last={}
for line in open(R).read().split('\n')[1:]:
    if not line.strip(): continue
    c=line.split('\t'); who=c[0]
    for name,md in re.findall(r'([A-Za-z0-9_/\.]+?)(?:\.py)?\s+([0-9a-f]{32})', c[2] if len(c)>2 else ''):
        base=os.path.basename(name)
        last[base]=(md,who)
bad=0; seen=0
for base,(md,who) in sorted(last.items()):
    cands=[T+'screens/'+base+'.py', T+'dk/'+base+'.py']
    if base in ('hud',):   # two files named hud
        pass
    found=False
    for p in cands:
        if os.path.isfile(p):
            m=hashlib.md5(open(p,'rb').read()).hexdigest()
            if m==md: found=True
    seen+=1
    if not found:
        bad+=1
        print('DIFF', base, 'given', md, 'by', who, 'live', [ (p[len(T):], hashlib.md5(open(p,'rb').read()).hexdigest()) for p in cands if os.path.isfile(p)])
print('files named', seen, 'not equal', bad)
# modules with no ready line
mods=sorted(f[:-3] for f in os.listdir(T+'screens') if f.endswith('.py') and not f.startswith('_'))
print('screens with no md5 given:', [m for m in mods if m not in last])
