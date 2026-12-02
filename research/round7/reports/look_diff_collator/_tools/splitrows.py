import sys
LIM=400
def cells(l): return [c.strip() for c in l.strip().strip('|').split('|')]
def row(c): return '| '+' | '.join(c)+' |'
def split(c):
    if len(row(c))<=LIM: return [c]
    a=c[:]; b=['']*len(c)
    guard=0
    while len(row(a))>LIM and guard<12:
        guard+=1
        k=max(range(1,len(c)),key=lambda i:len(a[i]))
        t=a[k]; over=len(row(a))-LIM+12; target=max(30,len(t)-over)
        cut=max(t.rfind('; ',0,target),t.rfind('. ',0,target))
        if cut<target*0.4: cut=t.rfind(', ',0,target)
        if cut<15: cut=t.rfind(' ',0,target)
        if cut<1: break
        a[k]=t[:cut+1].strip(); b[k]=(t[cut+1:].strip()+' '+b[k]).strip()
    b=[x if x else '(as above)' for x in b]
    b[0]=c[0] if 'more' in c[0] else c[0]+' (more)'
    if len(c)==5 and len(c[1])<100: b[1]='the same'
    return [a]+split(b)
def wrap(l):
    import re
    if len(l)<=LIM: return [l]
    parts=re.split(r'(?<=[.;]) (?=\S)',l); out=[]; cur=''
    for p in parts:
        if cur and len(cur)+1+len(p)>LIM-20: out.append(cur); cur=p
        else: cur=(cur+' '+p).strip()
    if cur: out.append(cur)
    if l.startswith('- '):
        out=[out[0]]+['- (continued) '+o for o in out[1:]]
    return out
for f in sys.argv[1:]:
    out=[]
    for l in open(f).read().split('\n'):
        if l.startswith('|') and len(l)>LIM: out+=[row(x) for x in split(cells(l))]
        else: out+=wrap(l)
    open(f,'w').write('\n'.join(out))
