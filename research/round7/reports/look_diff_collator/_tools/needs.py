import sys,re; sys.path.insert(0,'/home/user/workspace/dk_decisions/round7/look_diff_collator/_tools')
from parse import allrecs
R=allrecs()
for r in R:
    if r['s'] not in sys.argv[1:]: continue
    t=re.sub(r'\s+',' ',r['text'])
    m=re.search(r'(Needs?:|Need from|I need|needs the|Needs the)',t)
    if m or r['cat']=='reb':
        s=t[m.start():] if m else t
        print(f"{r['s']} {r['id'] or '['+r['head'][:25]+']'}: {s[:330]}")
