import sys,hashlib,re
u=sys.argv[1]; k=hashlib.md5(u.encode()).hexdigest()[:12]
t=open(f'pages/{k}.txt').read()
ctx=int(sys.argv[3]) if len(sys.argv)>3 else 220
n=0
for m in re.finditer(sys.argv[2],t,flags=re.I):
    s=max(0,m.start()-ctx); e=min(len(t),m.end()+ctx)
    print('>>',t[s:e].replace('\n',' ')); n+=1
    if n>=int(sys.argv[4]) if len(sys.argv)>4 else n>=4: break
if n==0: print('NO MATCH for',sys.argv[2],'len',len(t))
