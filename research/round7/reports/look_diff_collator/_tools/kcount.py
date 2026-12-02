import sys,re; sys.path.insert(0,'/home/user/workspace/dk_decisions/round7/look_diff_collator/_tools')
from parse import allrecs
R=allrecs(); K=[r for r in R if r['id'] and 'K' in r['let'] and r['cat']!='reb']
txt=open('/home/user/workspace/dk_decisions/round7/look_diff_collator/_parts/03_hand.md').read()
miss=[f"{r['s']} {r['id']}" for r in K if not re.search(re.escape(r['s'])+r'[\s\S]{0,700}?\b'+re.escape(r['id'])+r'\b',txt)]
print()
dup=len([r for r in K if r['s'] in('codex_armoury','codex_bestiary') and r['head'].startswith('The Codex shell')])
print(f"MEASURED: {len(K)-dup} lines lettered K in {len(set(r['s'] for r in R))} files (the Codex shell's K line S11 stands in three files and is counted once).")
print("K lines not yet merged into the tables above (MEASURED by an id search; read them in the file): "+(', '.join(miss) if miss else 'none')+'.')
