#!/usr/bin/env python3
# Fills the quote tokens of the templates from PLAN.md at 5cf695e2 and writes out/kit/*.md
import re,sys,os,subprocess
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
plan=subprocess.run(['git','-C','/tmp/dk_integrate','show','5cf695e2:PLAN.md'],capture_output=True,check=True).stdout.decode('utf-8')
L=plan.split('\n')
def whole(n):
    line=L[n-1]; a=line.index('"'); b=line.index('"',a+1); return line[a+1:b]
def part(n,start,end=None):
    line=L[n-1]; a=line.index(start)
    if end is None: q=start
    else:
        b=line.index(end,a); q=line[a:b+len(end)]
    assert '"' not in q,(n,q)
    # must sit inside one quoted span of the line
    before=line[:a]; assert before.count('"')%2==1,(n,start)
    return q
def fill(text):
    def w(m): return '"'+whole(int(m.group(1)))+'"'
    def q(m):
        n=int(m.group(1)); fr=m.group(2).split('|')
        return '"'+part(n,*fr)+'"'
    text=re.sub(r'\{\{W@(\d+)\}\}',w,text)
    text=re.sub(r'\{\{Q@(\d+)\|(.+?)\}\}',q,text)
    assert '{{' not in text, re.findall(r'\{\{.{0,60}',text)
    return text
if __name__=='__main__':
    os.makedirs(os.path.join(ROOT,'out','kit'),exist_ok=True)
    for src,dst in (('tpl_04.md','04-LOOK.md'),('tpl_06.md','06-ASSETS.md')):
        p=os.path.join(HERE,src)
        if not os.path.exists(p): continue
        t=open(p,encoding='utf-8').read()
        import tables; t=tables.fill(t)
        assert not tables.faults, tables.faults
        open(os.path.join(ROOT,'out','kit',dst),'w',encoding='utf-8').write(fill(t))
        print('wrote',dst)
