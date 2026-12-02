#!/usr/bin/env python3
"""marks2.py BEFORE AFTER [LINE_BEFORE:LINE_AFTER ...]
Proof that nothing changed but marks, the named lines set aside.
A code span is read as a run of backticks closed by a run of the same length (P2C-176 (c)).
 1. Marks out: every quotation mark (straight, curved) and every backtick taken out of both; md5 of each; equal or not.
 2. Raw, line by line: every character put in or taken out, on the lines not set aside.
 3. Code spans by run length: the spans of each file; those lost and gained; runs left unclosed.
"""
import sys,hashlib,difflib,re,collections
M='"\u201c\u201d`'
def md5(s): return hashlib.md5(s.encode('utf-8')).hexdigest()
def spans(line):
    """return (list of (runlen, content), list of unclosed runs) by the run-length rule"""
    out=[];bad=[];i=0;n=len(line)
    runs=[(m.start(),m.end()) for m in re.finditer(r'`+',line)]
    k=0
    while k<len(runs):
        s,e=runs[k];L=e-s;j=k+1
        while j<len(runs) and runs[j][1]-runs[j][0]!=L: j+=1
        if j<len(runs):
            out.append((L,line[e:runs[j][0]]));k=j+1
        else:
            bad.append((L,s));k+=1
    return out,bad
def load(p): return open(p,encoding='utf-8').read()
A,B=load(sys.argv[1]),load(sys.argv[2])
aside=[tuple(int(x) for x in a.split(':')) for a in sys.argv[3:]]
al,bl=A.split('\n'),B.split('\n')
print('before, whole file md5:',hashlib.md5(open(sys.argv[1],'rb').read()).hexdigest(),len(al)-1,'lines')
print('after,  whole file md5:',hashlib.md5(open(sys.argv[2],'rb').read()).hexdigest(),len(bl)-1,'lines')
def strip(s): return ''.join(c for c in s if c not in M)
sa,sb=strip(A),strip(B)
print('1. marks out, whole files: before',md5(sa),'after',md5(sb),'EQUAL' if sa==sb else 'NOT EQUAL')
if sa!=sb:
    for l in difflib.unified_diff(sa.split('\n'),sb.split('\n'),lineterm='',n=0): print('   ',l[:900])
al2=[l for i,l in enumerate(al,1) if i not in [x for x,_ in aside]]
bl2=[l for i,l in enumerate(bl,1) if i not in [y for _,y in aside]]
if aside:
    sa2,sb2=strip('\n'.join(al2)),strip('\n'.join(bl2))
    print('1b. marks out, lines set aside',aside,': before',md5(sa2),'after',md5(sb2),'EQUAL' if sa2==sb2 else 'NOT EQUAL')
print('2. raw characters put in (+) or taken out (-), lines not set aside:')
if len(al2)!=len(bl2): print('   LINE COUNTS DIFFER',len(al2),len(bl2))
tot=collections.Counter();nl=0
ia=[i for i in range(1,len(al)+1) if i not in [x for x,_ in aside]]
ib=[i for i in range(1,len(bl)+1) if i not in [y for _,y in aside]]
for x,y,i,j in zip(al2,bl2,ia,ib):
    if x==y: continue
    nl+=1;c=collections.Counter()
    sm=difflib.SequenceMatcher(None,x,y,autojunk=False)
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if tag in('delete','replace'):
            for ch in x[i1:i2]: c['-'+repr(ch)]+=1
        if tag in('insert','replace'):
            for ch in y[j1:j2]: c['+'+repr(ch)]+=1
    tot.update(c);print('    line',i,'->',j,dict(c))
print('   lines changed:',nl,'; all characters:',dict(tot))
only=all(k[1:] in ("'`'","'\"'","'\u201c'","'\u201d'") for k in tot)
print('   every changed character is a mark:',only)
print('3. code spans by run length:')
def allspans(lines,idx):
    S=[];bad=[];fence=False
    for i,l in zip(idx,lines):
        if l.lstrip().startswith('```'): fence=not fence;continue
        if fence: continue
        s,b=spans(l);S+=[(i,L,c) for L,c in s];bad+=[(i,L,p) for L,p in b]
    return S,bad
SA,BA=allspans(al2,ia);SB,BB=allspans(bl2,ib)
print('   before:',len(SA),'spans,',collections.Counter(L for _,L,_ in SA),'unclosed runs',BA)
print('   after: ',len(SB),'spans,',collections.Counter(L for _,L,_ in SB),'unclosed runs',BB)
ca=collections.Counter((L,c) for _,L,c in SA);cb=collections.Counter((L,c) for _,L,c in SB)
for (L,c),n in (ca-cb).items(): print('   LOST  x%d (%d) %s'%(n,L,c[:300]))
for i,L,c in SB:
    if (L,c) in (cb-ca): print('   GAINED line %d (%d) [%s]'%(i,L,c))
