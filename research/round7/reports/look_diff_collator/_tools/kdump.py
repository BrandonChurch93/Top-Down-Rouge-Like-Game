import sys,re; sys.path.insert(0,'/home/user/workspace/dk_decisions/round7/look_diff_collator/_tools')
from parse import allrecs
R=allrecs()
lo,hi=int(sys.argv[1]),int(sys.argv[2])
K=[r for r in R if r['id'] and 'K' in r['let'] and r['cat']!='reb']
print(len(K))
for r in K[lo:hi]:
    t=re.sub(r'\s+',' ',r['text'])
    t=re.sub(r'^\[?[BRFCK]\]?\.? ','',t)
    print(f"{r['s']} {r['id']} [{r['let']}] {t[:300]}")
