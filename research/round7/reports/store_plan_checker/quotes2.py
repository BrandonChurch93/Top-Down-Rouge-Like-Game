#!/usr/bin/env python3
"""quotes2.py FILE : as quotes.py, but a code span is a run of backticks closed by a run of the same length (P2C-176 (c)).
Lists every string in quotation marks outside code spans; strict compare (spaces alone evened) against
his messages in BRANDON-STORES-WORDS.md (W) and the quoted passages of PLAN.md (P)."""
import re,sys
import quotes as Q
def blank_spans(line):
    runs=[(m.start(),m.end()) for m in re.finditer(r'`+',line)]
    out=list(line);k=0
    while k<len(runs):
        s,e=runs[k];L=e-s;j=k+1
        while j<len(runs) and runs[j][1]-runs[j][0]!=L: j+=1
        if j<len(runs):
            for p in range(s,runs[j][1]): out[p]=' '
            k=j+1
        else: k+=1
    return ''.join(out)
def strip_code(text):
    out=[];fence=False
    for ln in text.split('\n'):
        if ln.lstrip().startswith('```'): fence=not fence;out.append('');continue
        out.append('' if fence else blank_spans(ln))
    return out
def ws(s): return re.sub(r'\s+',' ',s).strip()
if __name__=='__main__':
    wt=open(Q.WORDS,encoding='utf-8').read();his=[]
    for sec in re.split(r'\n(?=## )',wt):
        if sec.startswith('## Message'): his+=[ws(x) for _,x in Q.quoted(strip_code(sec))]
    pp=[ws(s) for _,s in Q.quoted(strip_code(open(Q.PLAN,encoding='utf-8').read()))]
    n=bad=0
    for ln,s in Q.quoted(strip_code(open(sys.argv[1],encoding='utf-8').read())):
        q=ws(s);n+=1
        tag=('W' if any(q in x for x in his) else '')+('P' if any(q in x for x in pp) else '') or '-'
        el='ELIDED' if re.search(r'\.\.\.|\u2026|\[',q) else ''
        if tag=='-' or el: bad+=1
        print(ln,tag,el,len(q.split()),'words:',q[:70],sep='\t')
    print('TOTAL',n,'not found or elided',bad)
