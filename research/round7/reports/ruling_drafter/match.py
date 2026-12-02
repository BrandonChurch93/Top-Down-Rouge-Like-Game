import re,glob,sys
L='/home/user/workspace/dk_decisions/round7/lead/'
notes=open(L+'mail/p193/NOTES.md').read().split('\n')
docs=[]
for i,l in enumerate(notes,1):
    if i>=1230 and len(l)>40: docs.append(('NOTES',i,l))
for f in sorted(glob.glob(L+'mail/TO-REF-CHAT-mail2[5-9]*')+glob.glob(L+'mail/TO-REF-CHAT-mail30*')):
    nm='M'+re.search(r'mail(\d+)',f).group(1)
    for i,l in enumerate(open(f).read().split('\n'),1):
        if len(l)>40: docs.append((nm,i,l))
def toks(s):
    return set(re.findall(r'`[^`]+`|\d[\d,.:]*\d|[A-Za-z_]{6,}',s))
dt=[(a,b,toks(l)) for a,b,l in docs]
from collections import Counter
df=Counter()
for _,_,ts in dt:
    for x in ts: df[x]+=1
t=open(L+'drafts/P2C-194-part1.md').read().split('\n')
want=sys.argv[1:]
for ln in t:
    if not ln: continue
    let=re.match(r'- \((\w+)\)',ln).group(1)
    if let not in want: continue
    marks=[m.start() for m in re.finditer(r'(?<=[.)]) \((\d+)\) (?=\S)',ln)]
    # chain
    exp=1; cuts=[]
    for m in re.finditer(r'(?<=[.)]) \((\d+)\) (?=\S)',ln):
        if int(m.group(1))==exp: cuts.append(m.start()); exp+=1
    cuts.append(len(ln))
    for k in range(len(cuts)-1):
        seg=ln[cuts[k]:cuts[k+1]]
        ts=toks(seg)
        sc=[]
        for a,b,d in dt:
            s=sum(1.0/df[x] for x in ts&d)
            sc.append((s,a,b))
        sc.sort(reverse=True)
        print(let,k+1,'|',seg[:70].replace('\n',' '),'|',' '.join('%s:%d(%.1f)'%(a,b,s) for s,a,b in sc[:5]))
