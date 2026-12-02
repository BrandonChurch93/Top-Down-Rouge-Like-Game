#!/usr/bin/env python3
"""ids.py <file.md>... : every code-marked picture id in a kit file, against keys.json.
KEY = exact key; SHEET = a sheet some key belongs to (KEY-n); NOKEY = neither (read the line: must be called working, rejected or a sheet code)."""
import json,re,sys,collections
ids=[k['key'] for k in json.load(open('/home/user/workspace/dk_decisions/round7/approved_set_compiler/keys.json'))]
idset=set(ids); sheets={re.match(r'[A-Z-]+?\d+',i).group(0) for i in ids}
pat=re.compile(r'`((?:KN|MO|MU|CO|LA|SC|EN|FX|UI|WE|PA|PR|ACE)[A-Z-]*\d+(?:-\d+)?)`')
for f in sys.argv[1:]:
    t=open(f,encoding='utf-8').read().split('\n')
    c=collections.Counter(); nokey=collections.defaultdict(list); named=set()
    for n,l in enumerate(t,1):
        for m in pat.finditer(l):
            i=m.group(1)
            if i in idset: c['KEY']+=1; named.add(i)
            elif i in sheets: c['SHEET']+=1
            else: c['NOKEY']+=1; nokey[i].append(n)
    print(f, dict(c), 'distinct keys named exactly:',len(named),'of',len(idset))
    for i,ls in sorted(nokey.items()): print('   NOKEY',i,'L',sorted(set(ls))[:12])
