#!/usr/bin/env python3
"""More checks of kit_subject_writer. Writes PLAN-CHECK.txt. Run from this folder after checks.py."""
import re,subprocess,sys
REPO='/tmp/dk_integrate'; C='5cf695e2'; TPL='/home/user/workspace/studio-workflow/kit-template/kit/'
FILES=['out/kit/01-BRIEF.md','out/kit/02-SUBJECT.md']
tree=open('/tmp/dk_tree.txt',encoding='utf-8').read().split('\n')
cache={}
def show(p):
    if p not in cache:
        r=subprocess.run(['git','-C',REPO,'show',f'{C}:{p}'],capture_output=True)
        cache[p]=r.stdout.decode('utf-8','replace') if r.returncode==0 else None
    return cache[p]
out=[]; bad=0
# A. a heading in code marks stands in the file named before it in the same line
na=0
for f in FILES:
    for n,l in enumerate(open(f,encoding='utf-8').read().split('\n'),1):
        last=None
        for t in re.findall(r'`([^`]+)`',l):
            if re.match(r'^(PLAN\.md|game-plan/[^ ]+\.md|references/[^ ]+\.md|research/[^ ]+\.md)$',t): last=t
            elif t.startswith('kit/'): last=t
            elif t.startswith('#'):
                na+=1
                if last is None: bad+=1; out.append(f'FAIL {f}:{n} heading {t} has no file before it'); continue
                if last.startswith('kit/'):
                    mine='out/'+last
                    try: txt=open(mine,encoding='utf-8').read()
                    except FileNotFoundError: txt=None
                else: txt=show(last)
                if txt is None: bad+=1; out.append(f'FAIL {f}:{n} cannot read {last}'); continue
                ok=any(x.startswith(t) for x in txt.split('\n'))
                if not ok: bad+=1
                out.append(f'{"OK  " if ok else "FAIL"} {f}:{n} {last} holds a line that starts {t}')
# B. sheet codes named with a round folder have a picture in that folder
m=open(FILES[1],encoding='utf-8').read()
nb=0
def codes(txt):
    res=[]
    for a,b in re.findall(r'`([A-Z]{2}(?:-[A-Z]{2})?\d+)`(?: to `([A-Z]{2}(?:-[A-Z]{2})?\d+)`)?',txt):
        if b:
            pa=re.match(r'(.*?)(\d+)$',a); pb=re.match(r'(.*?)(\d+)$',b)
            assert pa.group(1)==pb.group(1),(a,b)
            res+=[pa.group(1)+str(i) for i in range(int(pa.group(2)),int(pb.group(2))+1)]
        else: res.append(a)
    return res
for folder,inner in re.findall(r'`(references/drafts/round-\d/)` \(([^)]*)\)',m):
    names=[x for x in tree if x.startswith(folder)]
    for c in codes(inner):
        nb+=1
        ok=any(re.search(r'(?<![A-Za-z0-9-])'+re.escape(c)+r'(?![0-9])',x[len(folder):]) for x in names)
        if not ok: bad+=1; out.append(f'FAIL no picture of {c} under {folder}')
    for pre in re.findall(r'`([A-Z]{2})`',inner):
        nb+=1
        ok=any(re.search(r'(?<![A-Za-z0-9-])'+pre+r'\d',x[len(folder):]) for x in names)
        if not ok: bad+=1; out.append(f'FAIL no picture of {pre} under {folder}')
out.append(f'INFO B: {nb} sheet codes named beside a round folder were looked for in that folder (a range is checked code by code)')
# C. every sheet code in 02 stands in references/SHEETS-PLAN.md or in a picture name
sp=show('references/SHEETS-PLAN.md'); nc=0
for c in sorted(set(codes(m))):
    nc+=1
    ok=re.search(r'(?<![A-Za-z0-9-])'+re.escape(c)+r'(?![0-9])',sp) or any(re.search(r'(?<![A-Za-z0-9-])'+re.escape(c)+r'(?![0-9])',x) for x in tree if x.startswith('references/'))
    if not ok: bad+=1; out.append(f'FAIL sheet code {c} is neither in references/SHEETS-PLAN.md nor in a picture name')
out.append(f'INFO C: {nc} sheet codes of {FILES[1]} (ranges opened) looked for in references/SHEETS-PLAN.md and in the picture names')
# D. modules named are folders of research/round7/compose/layouts/ and none is left out
r=subprocess.run(['git','-C',REPO,'ls-tree','--name-only',f'{C}:research/round7/compose/layouts/'],capture_output=True).stdout.decode().split()
mods={x for x in r if not x.endswith('.tsv')}
named=set()
for l in m.split('\n'):
    if l.startswith('- Modules of'): named|=set(re.findall(r'`([a-z_]+)`',l.split(':',1)[1]))
miss=mods-named; extra=named-mods
if miss or extra: bad+=1
out.append(f'{"OK  " if not(miss or extra) else "FAIL"} D: modules in the repo {len(mods)}, named in {FILES[1]} {len(named)}; not named {sorted(miss)}; named and absent {sorted(extra)}')
# E. the template's own lines stand unchanged
for f in FILES:
    tpl=open(TPL+f.split('/')[-1],encoding='utf-8').read().split('\n'); mine=open(f,encoding='utf-8').read().split('\n')
    FOLD=('## Rules for the opening','## Shot by shot','## Timing','## The camera','## The card')
    sec=None; lost=[]; pre_lost=[]
    # KIT-15, point K (Partner's check): two leftover lines of the template for other kinds of project are reworded in plain words
    REWORDED={'Remove this section for a film-only project.':'Dusk Knight is a game for the browser, so this whole section applies.',
              'See `kit/shared/HOUSE-RULES.md`, Portfolio Live link (interactive 3D + film Live link goes to this interactive page; every film still has its public review page).':"See `kit/shared/HOUSE-RULES.md`, Portfolio Live link: for a game the portfolio's button reads `Play it`, and the film has its public review page (`kit/01-BRIEF.md`, Deliverables)."}
    for l in tpl:
        if l.startswith('## '): sec=l
        if not l.strip(): continue
        folded=f.endswith('01-BRIEF.md') and sec and sec.startswith(FOLD)
        if '<FILL' not in l:
            if l not in mine and not folded and REWORDED.get(l) not in mine: lost.append(l)
        else:
            pre=l.split('<FILL')[0].replace('`','').rstrip()
            if len(pre)>=12 and not any(x.replace('`','').startswith(pre) for x in mine) and not folded: pre_lost.append(l[:80])
    if lost or pre_lost: bad+=1
    if f.endswith('02-SUBJECT.md'): out.append(f'INFO E: {f}: reworded on KIT-15, point K: {sorted(REWORDED)}')
    out.append(f'{"OK  " if not(lost or pre_lost) else "FAIL"} E: {f}: template lines without a slot that are gone: {lost}; lines with a slot whose fixed start is gone: {pre_lost}')
out.insert(0,f'Plan check. A: {na} headings against the file named before them. Failures in all parts: {bad}.')
open('PLAN-CHECK.txt','w').write('\n'.join(out)+'\n')
print('\n'.join(x for x in out if not x.startswith('OK')))
sys.exit(1 if bad else 0)
