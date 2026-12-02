import re,os,sys
src_code=open('sources.py').read()
src_code=src_code[:src_code.index("order=[chr(97+i)")]
exec(src_code)
ROOT='/home/user/workspace/dk_decisions/round7/'
TOK=re.compile(r'[A-Za-z0-9_]*\d[A-Za-z0-9_,.:%/]*')
def norm(x):
    x=x.rstrip('.,:/%')
    x=x.replace(',','')
    return x
def toks(s):
    s=re.sub(r'\b[0-9a-f]{32,64}\b',' ',s)
    out=set()
    for m in TOK.finditer(s):
        x=norm(m.group(0))
        if x: out.add(x)
    return out
def numparts(x):
    return set(re.findall(r'\d+(?:\.\d+)?',x))
cache={}
def ftext(p):
    q=p if p.startswith('/') else ROOT+p
    if q not in cache:
        if os.path.isdir(q):
            cache[q]='\n'.join(open(os.path.join(q,x),errors='replace').read() for x in sorted(os.listdir(q)) if os.path.isfile(os.path.join(q,x)) and os.path.getsize(os.path.join(q,x))<3000000 and not x.endswith(('.png','.webp','.tar','.gz','.zip')))
        else: cache[q]=open(q,errors='replace').read()
    return cache[q]
NLT=[(toks(l),l.lower()) for l in notes]
ALLTOK=set()
for lt,_ in NLT: ALLTOK|=lt
for let_ in S:
    for k_ in S[let_]:
        for s_ in S[let_][k_]:
            if s_[0]=='F': ALLTOK|=toks(ftext(s_[1]))
import glob
ALLSRC=''
for f_ in [L+'mail/p193/NOTES.md']+glob.glob(L+'mail/p196/*.txt')+glob.glob(L+'mail/p196/*/*.txt')+glob.glob('in_collator_*.txt')+glob.glob(L+'mail/p195/reads/*')+glob.glob(L+'mail/in/REF-CHAT-mail[34][0-9]*')+glob.glob(L+'mail/TO-REF-CHAT-mail2[3-9]*')+glob.glob(L+'mail/TO-REF-CHAT-mail30*')+[L+'mail/p194/TO-LIB-stamp24.txt',L+'farm/r3/SNAPSHOT.txt',L+'integrate3/rulings_out/P2C-193.md']:
    ALLSRC+=open(f_,errors='replace').read().replace('`','')
ALLSRC=re.sub(r'\s+',' ',ALLSRC)
STOP=set('that this with from have were they their which where when then than them stands stand writer mail mine other each every line lines'.split())
t=open(ROOT+'lead/drafts/P2C-194-part1.md').read()
tot=0; flagged=0
only=sys.argv[1:] 
for ln in t.split('\n'):
    if not ln: continue
    let=re.match(r'- \((\w+)\)',ln).group(1)
    if only and let not in only: continue
    exp=1;P=[]
    for m in re.finditer(r'(?<=[.)]) \((\d+)\) (?=\S)',ln):
        if int(m.group(1))==exp: P.append(m.start()); exp+=1
    P.append(len(ln))
    for k in range(1,exp):
        body=ln[P[k-1]:P[k]]
        st=''
        for s in S[let].get(k,[]):
            if s[0]=='N': st+='\n'.join(notes[i-1]+'\n'+[l for j,l in heads if j<=i][-1] for i in s[1])+'\n'
            else: st+=ftext(s[1])+'\n'
        stoks=toks(st); snum=set()
        for x in stoks: snum|=numparts(x)
        # drop pointers: (x) (N), bare (N), P2C-nnn (x) (N)
        b=re.sub(r'\(\d+\)',' ',body)
        b=re.sub(r'\((?:[a-z]{1,2})\)',' ',b)
        b=re.sub(r'`[^`]*/[^`]*`',' ',b)
        b=re.sub(r'P2C-\d+',' ',b)
        bt=set(x for x in toks(b) if not re.fullmatch(r'7[a-k]',x) and not re.search(r'\.(txt|md|py|tsv|json|webp|png|sh)$',x))
        miss=[]
        for x in sorted(bt):
            tot+=1
            if x in stoks: continue
            miss.append(x)
        if miss:
            flagged+=len(miss)
            for x in miss:
                weak = all(p in snum for p in numparts(x))
                xc=re.sub(r'(\d)(?=(\d{3})+$)',r'\1,',x) if re.fullmatch(r'\d{4,}',x) else x
                mm=re.search(r'(?<![\w.:,])(?:'+re.escape(x)+'|'+re.escape(xc)+r')(?![\w:])',b)
                i=mm.start() if mm else b.find(x)
                ctx=b[max(0,i-70):i+len(x)+50].replace('\n',' ') if i>=0 else ''
                # verbatim phrase check in all sources
                if mm:
                    pre=re.sub(r'[`]','',b[max(0,i-40):i]).split(' ')[-3:]; post=re.sub(r'[`]','',b[mm.end():mm.end()+40]).split(' ')[:3]
                    p1=(' '.join(pre)+mm.group(0)).strip(); p2=(mm.group(0)+' '.join(post)).strip().rstrip('.,;:)')
                    v=('P' if len(p1)>len(mm.group(0))+5 and p1 in ALLSRC else '')+('S' if len(p2)>len(mm.group(0))+5 and p2 in ALLSRC else '')
                    ctx='['+v+'] '+ctx
                cls='weak' if weak else 'MISS'
                if x not in ALLTOK: cls+='-NOWHERE'
                else:
                    cw=[w.lower() for w in re.findall(r"[A-Za-z_][A-Za-z_.']{3,}",ctx) if w.lower() not in STOP]
                    best=(0,0)
                    for li,(lt,ll) in enumerate(NLT,1):
                        if li<1230 or x not in lt: continue
                        sc=sum(1 for w in set(cw) if w in ll)
                        if sc>best[0]: best=(sc,li)
                    cls+='-n%d:%d/%d'%(best[1],best[0],len(set(cw)))
                print('%s\t%d\t%s\t%s\t%s'%(let,k,x,cls,ctx))
print('tokens',tot,'flagged',flagged,file=sys.stderr)
