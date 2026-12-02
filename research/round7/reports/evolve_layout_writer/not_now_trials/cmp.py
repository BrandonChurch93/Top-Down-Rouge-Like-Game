import sys
base=open('/home/user/workspace/dk_compose/out/evolve_fuse_choice/look/COUNT-24.txt').read()
tri=open(sys.argv[1]).read()
def cells(t):
    out={}; cur=None
    for l in t.splitlines():
        if l.startswith('## '): cur=l.split(':')[0][3:]; out[cur]=[]
        elif cur and l.strip() and not l.strip().startswith('(') and not l.startswith('exit') and not l.startswith('Tue'): out[cur].append(l.strip())
    return out
b=cells(base); t=cells(tri)
for k in t:
    same = b.get(k)==t[k]
    print(k, 'SAME' if same else 'DIFFERENT')
    if not same:
        for x,y in zip(b.get(k,[]),t[k]):
            if x!=y: print('   base:',x[:330]); print('   try :',y[:330])
