#!/usr/bin/env python3
# Parses ENEMIES-rosters.md (read only) into roster.json: one record per numbered entry.
import re, json, sys
P='/tmp/lead_cite/tree/game-plan/ENEMIES-rosters.md'
lines=open(P,encoding='utf-8').read().split('\n')
recs=[];cur=None;land=None;section=None
for i,l in enumerate(lines,1):
    m=re.match(r'^## Land (\d): (.+?) \(LA\d',l)
    if m: land='LA'+m.group(1); landname=m.group(2); continue
    if l.startswith('## ') and not l.startswith('## Land'): land=None
    m=re.match(r'^### (Regular enemies|Named elites)',l)
    if m: section='regular' if m.group(1).startswith('Regular') else 'elite'; continue
    m=re.match(r'^#### (\d+)\. (.+)$',l)
    if m and land:
        cur={'n':int(m.group(1)),'name':m.group(2).strip(),'land':land,'landname':landname,'section':section,'line':i,'fields':{}}
        recs.append(cur); continue
    if cur and l.startswith('- '):
        k=l[2:].split(':',1)[0].split('(')[0].strip()
        cur['fields'].setdefault(k,l[2:])
        if k=='Land':
            for part in l[2:].split('|'):
                if ':' in part:
                    a,b=part.split(':',1); cur['f_'+a.strip().lower()]=b.strip()
        if k.startswith('Look'):
            keys=re.findall(r'`(EN\d+-\d+)`',l.split(':',1)[0]); cur['key']=keys[0] if keys else ''
            cur['look_head']=l.split(':',1)[0]
json.dump(recs,open('roster.json','w'),indent=1)
print(len(recs),'entries;',sum(r['section']=='regular' for r in recs),'regular;',sum(r['section']=='elite' for r in recs),'elite')
