import sys,hashlib,re,os
def key(u): return hashlib.md5(u.encode()).hexdigest()[:12]
tool={}
for l in open('fetch10_tool_log.tsv'):
    p=l.rstrip('\n').split('\t')
    if len(p)>=3: tool[p[1]]='pages10/ft_%s.txt'%p[0]
u=sys.argv[1]
cands=[x for x in open('urls10.txt').read().split() if u in x]
ctx=int(sys.argv[3]) if len(sys.argv)>3 else 200
mx=int(sys.argv[4]) if len(sys.argv)>4 else 3
for c in cands:
    f=tool.get(c) or 'pages10/%s.txt'%key(c)
    t=re.sub(r'\s+',' ',open(f,errors='replace').read())
    ms=list(re.finditer(sys.argv[2],t,flags=re.I))
    print('==',c[-70:],'len',len(t),'hits',len(ms))
    for m in ms[:mx]: print('  >>',t[max(0,m.start()-ctx):m.end()+ctx])
