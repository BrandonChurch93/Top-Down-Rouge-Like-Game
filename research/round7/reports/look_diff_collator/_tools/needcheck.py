import sys,re; sys.path.insert(0,'/home/user/workspace/dk_decisions/round7/look_diff_collator/_tools')
from parse import allrecs
txt=open('/home/user/workspace/dk_decisions/round7/look_diff_collator/_parts/02.md').read()
cited={}
for l in txt.split('\n'):
    if not l.startswith('|'): continue
    c=[x.strip() for x in l.strip().strip('|').split('|')]
    for chunk in c[-1].split(';'):
        m=re.match(r'^([a-z_]+) (.*)$',chunk.strip())
        if not m: continue
        s=m.group(1); body=re.sub(r'\(.*?\)','',m.group(2))
        for part in body.split(','):
            part=part.strip()
            mm=re.match(r'^((?:[A-Z]{1,2}-)?[A-Za-z]{0,2})(\d+)[a-z]? to (?:[A-Z]{1,2}-)?[A-Za-z]{0,2}(\d+)$',part)
            if mm:
                for n in range(int(mm.group(2)),int(mm.group(3))+1): cited.setdefault(s,set()).add(mm.group(1)+str(n))
            else: cited.setdefault(s,set()).add(part.replace('rebuild ','').strip())
out=[]
for r in allrecs():
    if not r['id'] or r['cat']=='reb': continue
    t=re.sub(r'\s+',' ',r['text'])
    m=re.search(r'(Needs?:|Library:|Needs the library|Need from the library)',t)
    if m and r['id'] not in cited.get(r['s'],set()):
        need=t[m.start():m.start()+int(sys.argv[1]) if len(sys.argv)>1 else 170]
        if re.search(r'^(Needs?|Library): (nothing|none|with [A-Z0-9]|sizes?( from)?|the ruled|role sizes|as [A-Z])',need,re.I): continue
        out.append(f"{r['s']} {r['id']}: {need}")
print(len(out)); print('\n'.join(out))
