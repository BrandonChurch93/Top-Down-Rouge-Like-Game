import re
B='/home/user/workspace/dk_decisions/round7/lead/kit/KIT-BRIEF.md'
brief=open(B,encoding='utf-8').read().split('\n')
i=[k for k,l in enumerate(brief) if l.startswith('| Unit | Still 1 |')]
assert len(i)==1
tab=[]
k=i[0]
while brief[k].startswith('|'):
    tab.append(brief[k]); k+=1
assert len(tab)==10, len(tab)
s=open('work/02-body.md',encoding='utf-8').read()
assert s.count('@@TABLE5A@@')==1
s=s.replace('@@TABLE5A@@','\n'.join(tab))
# nested code marks in headings
for a,b in [
 ("`## Screen 1: HUD on a computer (`UI2-1`)`","the section that starts `## Screen 1: HUD on a computer`"),
 ("`## Screen 3: HUD on an upright phone (`UI18-2`)`","the section that starts `## Screen 3: HUD on an upright phone`"),
 ("`### How to verify (`LR90`)`","the subsection that starts `### How to verify`"),
]:
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
open('out/kit/02-SUBJECT.md','w',encoding='utf-8').write(s)
print('written', len(s.split('\n')),'lines')
