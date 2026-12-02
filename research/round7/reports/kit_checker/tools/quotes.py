#!/usr/bin/env python3
# every double-quoted passage of the merged kit: exact part of PLAN.md at 5cf695e2 or not (check 3)
import re,sys,glob,json,os
root=sys.argv[1] if len(sys.argv)>1 else 'merged'
plan=open('PLAN.md',encoding='utf-8').read()
files=[root+'/AGENTS.md']+sorted(glob.glob(root+'/kit/*.md'))+[root+'/kit/addenda/README.md']
tot=dict(passages=0,exact=0,notin=0); notin=[]
for f in files:
    for i,l in enumerate(open(f,encoding='utf-8'),1):
        for m in re.finditer(r'"([^"]+)"',l):
            q=m.group(1); tot['passages']+=1
            if q in plan: tot['exact']+=1
            else: tot['notin']+=1; notin.append((os.path.relpath(f,root),i,q[:70]))
c=json.load(open(root+'/config/showcase.json'))
cq=[]
def walk(o,p=''):
    if isinstance(o,dict):
        for k,v in o.items():
            if k=='hisWords' and isinstance(v,str): cq.append((p,v))
            walk(v,p+'.'+k)
    elif isinstance(o,list):
        for n,v in enumerate(o): walk(v,p+f'[{n}]')
walk(c)
print('md files:',tot)
print('config hisWords:',len(cq),'exact:',sum(1 for p,v in cq if v in plan),'not:',[p for p,v in cq if v not in plan])
print('-- not an exact part of PLAN.md (read each):')
for x in notin: print('  %s:%d "%s"'%x)
