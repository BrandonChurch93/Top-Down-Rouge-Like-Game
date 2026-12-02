import re,os,sys,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from fam import FAM,WRITERS
from oparse import parse,clean,W
OUT='/home/user/workspace/dk_compose/out/'
now=subprocess.run("TZ=America/Boise date '+%-I:%M %p MT'",shell=True,capture_output=True,text=True).stdout.strip()
def cut(t,n=400):
    t=clean(t)
    return t if len(t)<=n else t[:t.rfind(' ',0,n)]+' [cut]'
files=sorted(os.listdir(W+'_open/snap'))
WOF={s:w for w,l in WRITERS for s in l}
allit=[];frows=[];wrote=set()
for f in files:
    folder=f.split('__')[0]; name=f.split('__')[-1]
    head,items=parse(W+'_open/snap/'+f,folder)
    items=[i for i in items if not (i.get('para') and len(i['q'])<25)]
    for i in items: i['file']=folder; i['fname']=name; i['ref']=f"{folder} {i['id']}".strip()
    allit+=items; wrote.add(WOF.get(folder,folder))
    src=OUT+folder+'/look/'+name
    t=subprocess.run(f"TZ=America/Boise date -r '{src}' '+%-I:%M %p'",shell=True,capture_output=True,text=True).stdout.strip()
    ht=re.search(r'\d{1,2}:\d{2} PM',' '.join(head)); 
    frows.append((folder,name,WOF.get(folder,'?'),len(open(W+'_open/snap/'+f).read().split('\n')),ht.group(0) if ht else 'not written',t,len([i for i in items if not i.get('para')]),sorted(set(s for i in items for s in i['screens']))))
# groups asked by more than one writer (hand list of refs; the quotes are copied by this script)
groups=[]
for l in open(W+'_open/same.tsv'):
    if l.strip() and not l.startswith('#'):
        g,title,refs=l.rstrip('\n').split('\t')[:3]; groups.append((g,title,[r.strip() for r in refs.split(';') if r.strip()]))
ingroup={}
for g,_,refs in groups:
    for r in refs: ingroup.setdefault(r,[]).append(g)
byref={i['ref']:i for i in allit}
def lines_for(i,tag=''):
    L=[]
    also=[s for s in i['screens'][1:]]
    lab=f"`{i['file']}/{i['fname']} {i['id']}`".replace(' `','`') if i['id'] else f"`{i['file']}/{i['fname']}` under \"{cut(i.get('head',''),50)}\""
    bits=[b for b in [i['shape'] and f"shape: {i['shape']}", also and 'also names: '+', '.join(also), i['ref'] in ingroup and 'set beside another writer\'s question: see '+', '.join(ingroup[i['ref']])+' at the top'] if b]
    ql=i.get('qlabel','')
    L.append(f"- {lab}{' ('+'; '.join(bits)+')' if bits else ''}. {ql+': ' if ql else ''}\"{cut(i['q'])}\"")
    if i['p']: L.append(f"- {lab} its proposal: \"{cut(i['p'])}\"")
    if i['w']: L.append(f"- {lab} its reason: \"{cut(i['w'])}\"")
    return L
real=[i for i in allit if not i.get('para')]
L=['# Questions the layout writers leave open after G2R-13 Part 1','',
f"Kept by the look DIFF collator (`/root/look_diff_collator`), Mon Nov 30, 2026. This copy written {now}.",'',
"How to read this file:",'',
"- Gathered from every `OPEN.md` that stands under `/home/user/workspace/dk_compose/out/<screen>/look/` (MEASURED by a file listing at the time above). A source is written `<folder>/OPEN.md <number>`: the file in that screen's `look` folder and the writer's own number.",
"- Every quote is the writer's, word for word (STATED by the file named). A quote over 400 characters is cut at a word and marked `[cut]`; read the rest in the file. A table row is quoted cell by cell.",
"- Each question has up to three lines: the question, `its proposal` (what the writer would do, where it gave one) and `its reason` (the writer's why, where it gave one). I split a one-line question at the words `I would` and `Why:` (MEASURED: by a script, `_open/` in my folder).",
"- A question that names more than one screen stands under the first screen it names; the other screen carries a pointer. It is counted once.",
"- I judged nothing. The order of the families is the lead's (mail of 10:17 PM MT).",'']
none=[(w,l) for w,l in WRITERS if w not in wrote]
L+=['## Writers with no OPEN.md','',f"MEASURED by file listing at {now}: {len(WRITERS)-len(none)} of {len(WRITERS)} writers have a file; {len(none)} have none.",'']
L+=[f"- {w} ({', '.join(l)})" for w,l in none] or ['- none']
L.append('')
named=set(s for i in real for s in i['screens'])
quiet=[s for w,l in WRITERS if w in wrote for s in l if s not in named]
L+=["Screens whose writer has a file but which no question names (MEASURED by the screen names in the questions):",'','- '+(', '.join(quiet) if quiet else 'none'),'']
L+=['## Count of questions per family','','| Family | Questions | Screens with questions of their own | Screens with none of their own (named only inside a question of another screen, or not at all) |','| --- | --- | --- | --- |']
tot=0
for fam,scr in FAM:
    n=len([i for i in real if i['screens'][0] in scr]); tot+=n
    w=[s for s in scr if any(i['screens'][0]==s for i in real)]
    L.append(f"| {fam} | {n} | {', '.join(w) or 'none'} | {', '.join(s for s in scr if s not in w) or 'none'} |")
L+=[f"| All | {tot} | | |",'',f"MEASURED: {tot} questions in {len(files)} files. With a proposal: {len([i for i in real if i['p']])}; without: {len([i for i in real if not i['p']])}.",'']
L+=['## Files gathered','','| Folder | File | Writer | Lines | Time in its header (MT) | File\'s clock time (MT) | Questions | Screens named |','| --- | --- | --- | --- | --- | --- | --- | --- |']
L+=[f"| {a} | {b} | {c} | {d} | {e} | {f} | {g} | {', '.join(h)} |" for a,b,c,d,e,f,g,h in frows]
L.append('')
L+=['## The same thing asked by more than one writer','']
if groups:
    L+=["Put side by side by my reading (MEASURED: each quote read in the file named). I say only that the questions are about the same thing, not which answer is right. Whether there are more such pairs is UNKNOWN.",'',
    "- Groups `S1` and on: the writers ask the same thing (in several the writer names the other writer's question itself: STATED there).",
    "- Groups `N1` and on: NOT the same question. The writers ask different things about one rule or one part; set together only so that one answer can be read against the other.",
    "- Each question stands in full under its screen too, with a pointer back to its group.",'',
    '| Group | About | Questions | Writers |','| --- | --- | --- | --- |']
    L+=[f"| {g} | {title} | {', '.join('`'+r+'`' for r in refs)} | {', '.join(sorted(set(WOF.get(r.split()[0],'?') for r in refs)))} |" for g,title,refs in groups]
    L.append('')
    for g,title,refs in groups:
        L+=[f"### {g}. {title}",'']
        for r in refs:
            if r not in byref: L.append(f"- `{r}`: NOT FOUND (the file changed after my reading)"); continue
            L+=lines_for(byref[r])
        L.append('')
else: L+=['None set side by side yet (this copy was made before my reading across the files).','']
for fam,scr in FAM:
    n=len([i for i in real if i['screens'][0] in scr])
    L+=[f"## {fam} ({n} questions)",'']
    for s in scr:
        own=[i for i in allit if i['screens'][0]==s]
        ptr=[i for i in real if s in i['screens'][1:]]
        if not own and not ptr:
            L+=[f"### {s}",'',f"- No question: {'its writer ('+WOF[s]+') has no OPEN.md' if WOF[s] not in wrote else 'its writer has a file and names no question for this screen'}.",'']; continue
        L+=[f"### {s} ({len([i for i in own if not i.get('para')])})",'']
        for i in own:
            if i.get('struck'): L.append(f"- Struck by its writer, not counted: `{i['file']}/{i['fname']} {i['id']}`: \"{cut(i['q'])}\"")
            elif i.get('para'): L.append(f"- Note in `{i['file']}/{i['fname']}`: \"{cut(i['q'])}\"")
            else: L+=lines_for(i)
        for i in ptr: L.append(f"- See also `{i['file']}/{i['fname']} {i['id']}` under `{i['screens'][0]}`: it names this screen too.")
        L.append('')
open(W+'OPEN-QUESTIONS.md','w').write('\n'.join(L)+'\n')
print(f"{len(files)} files, {tot} questions, writers without: {[w for w,_ in none]}")
print('longest line',max(len(l) for l in L))
