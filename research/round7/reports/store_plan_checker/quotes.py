#!/usr/bin/env python3
"""quotes.py FILE : list every string in quotation marks outside code spans and fenced blocks,
and say where it is found word for word: W = BRANDON-STORES-WORDS.md, P = a quoted passage of PLAN.md, - = nowhere."""
import re,sys
WORDS='/home/user/workspace/dk_decisions/round7/lead/integrate3/BRANDON-STORES-WORDS.md'
PLAN='/tmp/dk_integrate/PLAN.md'
def norm(s):
    s=s.replace('\u2019',"'").replace('\u2018',"'").replace('\u201c','"').replace('\u201d','"')
    return re.sub(r'\s+',' ',s).strip()
def strip_code(text):
    # remove fenced blocks, then inline code spans, keeping line count
    out=[];fence=False
    for ln in text.split('\n'):
        if ln.lstrip().startswith('```'):
            fence=not fence; out.append(''); continue
        if fence: out.append(''); continue
        out.append(re.sub(r'`[^`\n]*`',lambda m:' '*len(m.group(0)),ln))
    return out
def quoted(lines):
    """yield (line_no, string); quotes may run over lines within a paragraph"""
    res=[];cur=None;start=0
    for i,ln in enumerate(lines,1):
        if not ln.strip() and cur is not None and False: pass
        for ch in ln:
            if ch in '"\u201c\u201d':
                if cur is None: cur='';start=i
                else: res.append((start,cur));cur=None
            elif cur is not None: cur+=ch
        if cur is not None: cur+='\n'
    if cur is not None: res.append((start,'UNCLOSED:'+cur[:80]))
    return res
def plan_passages():
    t=open(PLAN).read()
    return [norm(s) for _,s in quoted(strip_code(t))]
if __name__=='__main__':
    f=sys.argv[1]
    lines=strip_code(open(f).read())
    wt=open(WORDS).read()
    # his words only: the quoted passages under the headings '## Message NN' (the stored form and the 'Read once' form)
    his=[];
    for sec in re.split(r'\n(?=## )',wt):
        if sec.startswith('## Message'):
            his+=[norm(x) for _,x in quoted(strip_code(sec))]
    words=his
    pp=plan_passages()
    n=0;bad=0
    for ln,s in quoted(lines):
        q=norm(s);n+=1
        w='W' if any(q in x for x in words) else ''
        p='P' if any(q in x for x in pp) else ''
        el='ELIDED' if re.search(r'\.\.\.|\u2026|\[\s*\]',q) else ''
        tag=(w+p) or '-'
        if tag=='-' or el: bad+=1
        if len(sys.argv)>2 or tag=='-' or el: print(f'{ln}\t{tag}\t{el}\t{q[:150]}')
    print(f'TOTAL quoted strings: {n}; not found or elided: {bad}')
