#!/usr/bin/env python3
"""Every string in straight double quotation marks in out/kit/*.md is an exact
substring of PLAN.md at 5cf695e2, or of the record of his words of the
afternoon of Dec 2, 2026 (ruling KIT-15: HIS-DEC2-AFTERNOON.txt and
PARTNER-KIT-CHECK.answer.txt, which lie in the repo under
research/round7/lead/mail/p196/), or is one of the template's own quoted
strings (listed). Writes QUOTES-CHECK.txt and QUOTES.tsv."""
import re, glob, os, subprocess
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TPL='/home/user/workspace/studio-workflow/kit-template/kit/'
plan=subprocess.run(['git','-C','/tmp/dk_integrate','show','5cf695e2:PLAN.md'],capture_output=True,text=True).stdout
lines=plan.split('\n')
P196='/home/user/workspace/dk_decisions/round7/lead/mail/p196/'
LATER={n:open(P196+n).read().split('\n') for n in ('HIS-DEC2-AFTERNOON.txt','PARTNER-KIT-CHECK.answer.txt')}
def laterline(q):
    for n,ls in LATER.items():
        for i,l in enumerate(ls,1):
            if any(q in m for m in re.findall(r'"([^"]*)"',l)): return n,i
    return None
def planline(q):
    c=[i for i,l in enumerate(lines,1) if q in l]
    # his words stand in PLAN.md inside double quotation marks: put those lines first
    whole=[i for i in c if ('"'+q+'"') in lines[i-1]]
    inq=[i for i in c if i not in whole and any(q in m for m in re.findall(r'"([^"]*)"',lines[i-1]))]
    rest=[i for i in c if i not in whole and i not in inq]
    return whole+inq+rest
out=[]; rows=[]; bad=0; n=0; tq=0; later=0
for f in sorted(glob.glob(HERE+'/out/kit/*.md')):
    fn=os.path.basename(f); tpl=open(TPL+fn).read()
    tplq=set(re.findall(r'"([^"\n]+)"',tpl))
    text=open(f).read()
    if text.count('"')%2: out.append(f'FAIL\t{fn}\todd count of double quotation marks'); bad+=1
    for i,l in enumerate(text.split('\n'),1):
        for q in re.findall(r'"([^"]+)"',l):
            if q in tplq:
                tq+=1; out.append(f'TEMPLATE\t{fn}:{i}\t"{q}"\tthe template\'s own quoted string, kept'); continue
            n+=1; pl=planline(q)
            if pl:
                out.append(f'OK\t{fn}:{i}\tPLAN.md line {pl[0]}'+(f' (also {pl[1:]})' if len(pl)>1 else '')+f'\t"{q[:70]}..."')
                rows.append((fn,q,str(pl[0])))
            elif laterline(q):
                ln,li=laterline(q); later+=1
                out.append(f'OK\t{fn}:{i}\tresearch/round7/lead/mail/p196/{ln} line {li} (his words after 5cf695e2)\t"{q[:70]}..."')
                rows.append((fn,q,f'research/round7/lead/mail/p196/{ln} line {li}'))
            else:
                bad+=1; out.append(f'FAIL\t{fn}:{i}\tnot a substring of PLAN.md or of the record of Dec 2\t"{q[:90]}"')
head=[f'QUOTES-CHECK: every straight double-quoted string of out/kit/07, 08, 09 against PLAN.md at 5cf695e2 and the record of his words of Dec 2 (KIT-15)',
      f'quotes of Brandon: {n}   exact substrings: {n-bad} (PLAN.md {n-bad-later}, the record of Dec 2: {later})   FAIL: {bad}   template strings kept: {tq}','']
open(HERE+'/QUOTES-CHECK.txt','w').write('\n'.join(head+out)+'\n')
with open(HERE+'/QUOTES.tsv','w') as w:
    w.write('file\tquote\tPLAN.md line at 5cf695e2, or the file and line of the record of Dec 2\n')
    for r in rows: w.write('\t'.join(r)+'\n')
print(head[1]); [print(o) for o in out if o.startswith('FAIL')]
