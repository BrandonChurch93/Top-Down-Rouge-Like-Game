#!/usr/bin/env python3
# where the kit cites each house rule and each quality-bar rule (check 6)
import re,sys,os,collections
root=sys.argv[1] if len(sys.argv)>1 else 'merged'
files=['AGENTS.md']+['kit/'+f for f in ['00-README.md','01-BRIEF.md','02-SUBJECT.md','03-METHOD.md','04-LOOK.md','05-ARCHITECTURE.md','06-ASSETS.md','07-QUALITY-BAR.md','08-BUILD-ORDER.md','09-QA-GAUNTLET.md','10-KICKOFF.md','PROGRESS.md','addenda/README.md']]
H=collections.defaultdict(list); Q=collections.defaultdict(list); S=collections.defaultdict(list)
order=['3a','3b','3c','3d','5a']
def expand(txt):
    out=[]
    txt=txt.replace('–',' to ').replace('-',' to ')
    for part in re.split(r',| and ',txt):
        part=part.strip()
        m=re.match(r'^(\d+[a-d]?)\s+to\s+(\d+[a-d]?)$',part)
        if m:
            a,b=m.group(1),m.group(2)
            ai=int(re.match(r'\d+',a).group()); bi=int(re.match(r'\d+',b).group())
            for i in range(ai,bi+1): out.append(str(i))
            if a[-1].isalpha(): out.append(a)
            if b[-1].isalpha():
                out.append(b)
                # 3 to 3c -> 3a,3b,3c
                if ai==bi==3:
                    for x in 'abc':
                        if x<=b[-1]: out.append('3'+x)
        elif re.match(r'^\d+[a-d]?$',part): out.append(part)
    return out
num=r'\d+[a-d]?(?:\s*(?:to|–|-)\s*\d+[a-d]?)?'
lst=num+r'(?:\s*(?:,|and)\s*'+num+r')*'
sections=['Seeing the work','Resolution and rendering','Project names','Project stages','Portfolio Live link','Repos','File names','Music and sound','Reporting','Voiceover','Waiting on Brandon','Changes to the setup','The builder\'s job']
for f in files:
    p=os.path.join(root,f)
    for i,l in enumerate(open(p,encoding='utf-8'),1):
        # house
        for m in re.finditer(r'HOUSE-RULES(?:\.md)?`?(?:,\s*[A-Z][A-Za-z ]+?)?(?:,)?\s*(?:rules?\s*)?('+lst+')',l):
            for n in expand(m.group(1)): H[n].append(f'{f}:{i}')
        for m in re.finditer(r'house rules?\s*('+lst+')',l,re.I):
            for n in expand(m.group(1)): H[n].append(f'{f}:{i}')
        for m in re.finditer(r'quality-bar\.md`?,?\s*(?:[A-Za-z" ]+,\s*)?rules?\s*('+lst+')',l):
            for n in expand(m.group(1)): Q[n].append(f'{f}:{i}')
        # bare 'rule N' on a line that names quality-bar or shared rules
        if 'quality-bar' in l or 'shared rules' in l or 'The critics' in l:
            for m in re.finditer(r'(?<![\w/-])rules?\s+('+lst+')',l):
                for n in expand(m.group(1)):
                    if f'{f}:{i}' not in Q[n]: Q[n].append(f'{f}:{i}~')
        for s in sections:
            if 'HOUSE-RULES' in l and s in l: S[s].append(f'{f}:{i}')
def key(n): return (int(re.match(r'\d+',n).group()), n)
print('== house rules cited')
for n in sorted(H,key=key): print(n, len(H[n]), ' '.join(H[n][:14]))
print('== house sections cited')
for s in sections: print(s,'|',len(S[s]),' '.join(S[s][:12]))
print('== quality-bar rules cited (~ = bare rule number on a line that names the file)')
for n in sorted(Q,key=key): print(n, len(Q[n]), ' '.join(Q[n][:12]))
print('== quality-bar rules never cited:', [str(i) for i in range(1,55) if str(i) not in Q])
print('== house rules never cited by number:', [n for n in ['1','2','3','3a','3b','3c','3d','4','5','5a','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20','21','22','23'] if n not in H])
