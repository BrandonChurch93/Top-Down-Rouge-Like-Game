"""P2C-174 (a), (e): quotation marks hold Brandon's own words and nothing else.
A string in quotation marks that is not a passage of his gets code marks.
A string that itself holds a code mark loses its quotation marks and keeps the inner code marks.
Quotation marks inside a code span or a fenced block are left. Nothing else changes."""
import re
L='/home/user/workspace/dk_decisions/round7/lead/integrate3/'
def norm(t):
    t=(t.replace('\u201c','"').replace('\u201d','"').replace('\u2018',"'").replace('\u2019',"'"))
    return re.sub(r'\s+',' ',t)
def his_passages():
    out=[]
    # PLAN.md of the assembled plan: quoted passages, line by line, as the quote check reads them
    for line in open('/tmp/dk_integrate/PLAN.md',encoding='utf-8').read().split('\n'):
        out+=[('PLAN.md',q.strip()) for q in re.findall(r'"([^"]+)"',norm(line)) if q.strip()]
    # the two files of his words of Nov 30 and Dec 1: each message whole (stored text and the reading Read once)
    for fn in ('BRANDON-STORES-WORDS.md','BRANDON-WORDS-NOV30-DEC1.md'):
        t=open(L+fn,encoding='utf-8').read()
        for sec in re.split(r'\n## ',t)[1:]:
            if not sec.startswith('Message'): continue
            body=sec.split('\n',1)[1]
            for m in re.finditer(r'(?:^|\n)(?:Read once: )?"([^"]+)"(?=\n|$)',body):
                for para in m.group(1).split('\n'):
                    if para.strip(): out.append((fn,norm(para).strip()))
    return out
HIS=his_passages()
def is_his(q):
    q=norm(q).strip(); short=q.rstrip('.,;:')
    return any(q in h or (short and short in h) for _,h in HIS)
def segments(line):
    """Split a line into (is_code, text) pieces; code spans are backtick runs of equal length."""
    out=[];i=0;n=len(line)
    while i<n:
        j=line.find('`',i)
        if j<0: out.append((False,line[i:])); break
        k=j
        while k<n and line[k]=='`': k+=1
        tick=line[j:k]
        e=line.find(tick,k)
        if e<0: out.append((False,line[i:])); break
        if j>i: out.append((False,line[i:j]))
        out.append((True,line[j:e+len(tick)])); i=e+len(tick)
    return out
QM='"\u201c\u201d'
# Google's words on two pages (sections 8), not his; found in his passages only because they are common words
NOT_HIS={'or','should'}
def convert(text,log,name):
    """Returns the new text. log gets (name, line number, string, what was done)."""
    res=[];fence=False
    for ln,line in enumerate(text.split('\n'),1):
        if line.lstrip().startswith('```'):
            fence=not fence; res.append(line); continue
        if fence or not any(c in line for c in QM): res.append(line); continue
        # positions of quotation marks outside code spans
        pos=[];off=0
        for code,seg in segments(line):
            if not code: pos+=[off+i for i,c in enumerate(seg) if c in QM]
            off+=len(seg)
        if len(pos)%2:
            log.append((name,ln,line[:120],'odd')); res.append(line); continue
        table=line.lstrip().startswith('|')
        new=line
        for a,b in reversed(list(zip(pos[0::2],pos[1::2]))):
            s=new[a+1:b]
            if is_his(s) and s not in NOT_HIS:
                # a short string can stand in his passages by chance: each one is read by hand
                assert len(s.split())>=4,('short string found in his words, read it by hand',name,ln,s)
                log.append((name,ln,s,'his')); continue
            if s in NOT_HIS: kind='code marks (a page\'s word that also stands in his passages by chance; read by the writer)'
            else: kind=None
            if '`' in s:
                new=new[:a]+s+new[b+1:]; log.append((name,ln,s,'marks dropped')); continue
            inner=s
            if table: inner=re.sub(r'(?<!\\)\|',r'\\|',inner)
            assert inner==inner.strip(),(name,ln,s)
            new=new[:a]+'`'+inner+'`'+new[b+1:]; log.append((name,ln,s,kind or 'code marks'))
        res.append(new)
    return '\n'.join(res)
if __name__=='__main__':
    import sys,collections
    log=[]; t=open(sys.argv[1],encoding='utf-8').read(); u=convert(t,log,sys.argv[1])
    c=collections.Counter(x[3] for x in log); print(c)
    for x in log:
        if x[3] in ('his','odd','marks dropped'): print(x[1],x[3],repr(x[2][:110]))
    log2=[]; v=convert(u,log2,'second'); print('second pass same:',v==u, collections.Counter(x[3] for x in log2))
