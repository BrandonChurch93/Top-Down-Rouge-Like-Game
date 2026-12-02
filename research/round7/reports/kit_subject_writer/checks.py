#!/usr/bin/env python3
"""Checks of kit_subject_writer on out/kit/01-BRIEF.md and out/kit/02-SUBJECT.md.
Writes QUOTES-CHECK.txt, QUOTES.tsv, PATHS-CHECK.txt, TOKENS-CHECK.txt, TEXT-CHECK.txt.
Run from this folder: python3 checks.py"""
import re, subprocess, sys, os, glob
REPO='/tmp/dk_integrate'; C='5cf695e2'
TPL='/home/user/workspace/studio-workflow/kit-template'
FILES=['out/kit/01-BRIEF.md','out/kit/02-SUBJECT.md']
def git(*a):
    return subprocess.run(['git','-C',REPO,*a],capture_output=True)
plan=git('show',f'{C}:PLAN.md').stdout.decode('utf-8')
plines=plan.split('\n')
# His words of the afternoon of Dec 2, 2026 are not in PLAN.md (KIT-15): they are kept by Project Planner in this file,
# laid in the repo as research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt
HISLOCAL='/home/user/workspace/dk_decisions/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt'
HISREPO='research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt'
his=open(HISLOCAL,encoding='utf-8').read(); hlines=his.split('\n')
SOUNDLAY='/home/user/workspace/dk_decisions/round7/sound_plan_writer/lay/'
ok_all=True
# ---------- 1. quotes
qrows=[]; bad=0; out=[]
for f in FILES:
    for n,l in enumerate(open(f,encoding='utf-8').read().split('\n'),1):
        if l.count('"')%2: out.append(f'FAIL odd count of quotation marks {f}:{n}'); bad+=1
        for q in re.findall(r'"([^"]*)"',l):
            if q in plan:
                hits=[i for i,pl in enumerate(plines,1) if q in pl]
                own=[i for i in hits if plines[i-1].lstrip().startswith('- "') or plines[i-1].lstrip().startswith('"')]
                pl=(own or hits)[0]
                qrows.append((f,n,q,pl,len(hits)))
                out.append(f'OK   {f}:{n} PLAN.md line {pl} (found on {len(hits)} line(s)): {q[:70]}')
            elif q in his and HISREPO in l:
                hl=[i for i,x in enumerate(hlines,1) if q in x][0]
                head=[x for x in hlines[:hl] if re.match(r'^\d+\. Dec 2, 2026, ',x)][-1]
                when=re.match(r'^\d+\. (Dec 2, 2026, [\d:]+ [AP]M MT)',head).group(1)
                if when in l:
                    qrows.append((f,n,q,f'HIS-DEC2-AFTERNOON.txt line {hl}',1))
                    out.append(f'OK   {f}:{n} HIS-DEC2-AFTERNOON.txt line {hl}, under its heading of {when}, which the kit line types: {q[:70]}')
                else:
                    bad+=1; out.append(f'FAIL {f}:{n} the time of the message ({when}) is not typed in the line: {q[:80]}')
            else:
                bad+=1; out.append(f'FAIL {f}:{n} not a substring of PLAN.md at {C} nor of HIS-DEC2-AFTERNOON.txt cited in the line: {q[:120]}')
        if re.search(r'[\u201c\u201d]',l): out.append(f'FAIL curly quotation mark {f}:{n}'); bad+=1
out.insert(0,f'Quotes check. Every string between double quotation marks in {", ".join(FILES)} against PLAN.md at {C} (git show), or against HIS-DEC2-AFTERNOON.txt where the line cites it (KIT-15). Quotes: {len(qrows)+bad}. Failures: {bad}.')
open('QUOTES-CHECK.txt','w').write('\n'.join(out)+'\n')
with open('QUOTES.tsv','w',encoding='utf-8') as fh:
    fh.write('file\tfile_line\tquote\tPLAN.md line at 5cf695e2, or the line of HIS-DEC2-AFTERNOON.txt\n')
    for f,n,q,pl,_ in qrows: fh.write(f'{f}\t{n}\t{q}\t{pl}\n')
print(out[0]); ok_all&=bad==0
# ---------- 2. paths and tokens
tree=set(open('/tmp/dk_tree.txt',encoding='utf-8').read().split('\n'))
plan_text={}
for p in ['PLAN.md','references/SHEETS-PLAN.md','game-plan/LEAD-RULINGS.md','game-plan/rulings/LR515.md']+sorted(x for x in tree if re.match(r'game-plan/[^/]+\.md$',x)):
    r=git('show',f'{C}:{p}')
    if r.returncode==0: plan_text[p]=r.stdout.decode('utf-8','replace')
alltext='\n'.join(plan_text.values())
brief=open('/home/user/workspace/dk_decisions/round7/lead/kit/KIT-BRIEF.md',encoding='utf-8').read()
cfg=open('/home/user/workspace/dk_decisions/round7/kit_rules_writer/out/config/showcase.json',encoding='utf-8').read()
import json
cfgj=json.loads(cfg)
def cfg_has(dotted):
    o=cfgj
    for k in dotted.split('.'):
        if isinstance(o,dict) and k in o: o=o[k]
        else: return False
    return True
KITWORDS={'set in the plan','none in the plan','not stated'}   # words this kit puts in a template slot that asks for a value the plan or Brandon does not give
BARE={'NOTE.md':'references/drafts/round-6/extra/ground/pair/NOTE.md'}  # a bare file name, with the folder the same sentence names
mytext='\n'.join(open(f,encoding='utf-8').read() for f in FILES)
approved=open('/home/user/workspace/dk_decisions/round7/approved_set_compiler/APPROVED.tsv',encoding='utf-8').read()
tplfiles={os.path.relpath(os.path.join(d,x),TPL) for d,_,fs in os.walk(TPL) for x in fs}
BUILD=('cut/','review/','deliver/','out/','src/','audio/','bots/','pipeline/','public/')
pout=[]; tout=[]; pbad=0; tbad=0; seenp=set(); seent=set()
def is_path(t):
    if ' ' in t: return False
    if re.match(r'^(LR|UI|EN|MO|MU|CO|FX|PA|PR|SC|LA|KN|WE|AT|ACE)',t) and '/' not in t: return False
    return '/' in t or re.search(r'\.(md|json|tsv|py|sha256|txt)$',t) is not None
for f in FILES:
    for n,l in enumerate(open(f,encoding='utf-8').read().split('\n'),1):
        for t in re.findall(r'`([^`]+)`',l):
            if is_path(t):
                if t in seenp: continue
                seenp.add(t)
                if re.match(r'^\d+x\d+$',t): continue
                if t.startswith('kit/') or t in('AGENTS.md','config/showcase.json'):
                    base=t.rstrip('/')
                    intpl = base in tplfiles or any(x.startswith(base+'/') for x in tplfiles)
                    pout.append(f'KIT   {t}  (a file of the kit; in the template: {"yes" if intpl else "no, laid by the lead with the kit"})')
                elif t.startswith(BUILD):
                    pout.append(f'BUILD {t}  (a path the build makes)')
                elif t.startswith('references/approved'):
                    pout.append(f'KIT   {t}  (laid by the lead with the kit from the approved list; not at {C})')
                elif t==HISREPO:
                    okp=os.path.isfile(HISLOCAL); pbad+=0 if okp else 1
                    pout.append(f'{"LAID " if okp else "FAIL "} {t}  (not at {C}; laid by Project Planner with the kit, KIT-15; read here as {HISLOCAL})')
                elif t.startswith('research/round7/lead/mail/p196/'):
                    loc='/home/user/workspace/dk_decisions/round7/lead/mail/p196/'+t.split('/')[-1]
                    okp=os.path.isfile(loc); pbad+=0 if okp else 1
                    pout.append(f'{"LAID " if okp else "FAIL "} {t}  (not at {C}; laid by Project Planner with the kit, KIT-24; read here as {loc})')
                elif t=='game-plan/sound/MUSIC-PLAN.md':
                    import hashlib
                    MP='/home/user/workspace/dk_decisions/round7/lead/music/MUSIC-PLAN.partner-v2.md'
                    okp=os.path.isfile(MP) and hashlib.sha256(open(MP,'rb').read()).hexdigest()=='faf22cb3b3ab24c64c31593a1a66f61b5a1609f1f0877ea20266f955d5ed968d'; pbad+=0 if okp else 1
                    pout.append(f'{"LAID " if okp else "FAIL "} {t}  (not at {C}; KIT-19: laid by Project Planner with the sound commit; read here as {MP}, sha256 as the ruling gives it)')
                elif t.startswith('game-plan/sound/') or t=='game-plan/SOUND.md':
                    okp=os.path.exists(SOUNDLAY+t); pbad+=0 if okp else 1
                    pout.append(f'{"LAID " if okp else "FAIL "} {t}  (not at {C}; laid by Project Planner on Dec 2, 2026, after {C}, in the commit that plan.commit names; found in the lay of sound_plan_writer)')
                elif t in BARE:
                    r=git('cat-file','-e',f'{C}:{BARE[t]}'); okp=r.returncode==0; pbad+=0 if okp else 1
                    pout.append(f'{"OK   " if okp else "FAIL "} {t}  (a bare name; checked as {BARE[t]})')
                elif t in ('quality-bar.md',):
                    pout.append(f'KIT   {t}  (the template names kit/shared/quality-bar.md this way)')
                elif '<' in t or '*' in t:
                    parent=t.split('<')[0].split('*')[0].rstrip('/')
                    r=git('cat-file','-e',f'{C}:{parent}')
                    sample=t.replace('<module>','pause')
                    r2=git('cat-file','-e',f'{C}:{sample.rstrip("/")}') if '<module>' in t else r
                    okp=r.returncode==0 and r2.returncode==0
                    pbad+=0 if okp else 1
                    pout.append(f'{"OK   " if okp else "FAIL "} {t}  (a pattern; parent {parent} and the sample {sample} checked)')
                else:
                    r=git('cat-file','-e',f'{C}:{t.rstrip("/")}')
                    if r.returncode==0: pout.append(f'OK    {t}')
                    elif t=='game-plan/SOUND.md':
                        pout.append(f'NOTAT {t}  (not at {C}; the kit file says so in words; the lead lays it on main)')
                    else: pbad+=1; pout.append(f'FAIL  {t}  ({f}:{n})')
            else:
                if t in seent: continue
                seent.add(t)
                where=None
                if t in KITWORDS: where='words of this kit in a slot that asks for a value'
                elif re.match(r'^[a-zA-Z]+(\.[a-zA-Z]+)+$',t) and cfg_has(t): where='a key of config/showcase.json of kit_rules_writer'
                elif t.startswith('#') and any(l==t for l in mytext.split('\n')): where='a heading of this kit file set'
                elif t in alltext: where='plan files at '+C
                elif t in cfg: where='config/showcase.json of kit_rules_writer'
                elif re.match(r'^[A-Z]{2,3}(-[A-Z]{2})?\d+(-\d+)?$',t) and (re.search(r'\b'+re.escape(t)+r'\b',alltext) or re.search(r'(^|\n)'+re.escape(t)+r'\t',approved) or any(re.search(re.escape(t)+r'[ _-]',x) for x in tree)):
                    where='a sheet code in the plan, the approved list or a picture file name'
                elif t in brief: where='KIT-BRIEF.md'
                elif t in open(TPL+'/kit/'+os.path.basename(f),encoding='utf-8').read(): where='the template'
                if where: tout.append(f'OK    {t}  ({where})')
                else: tbad+=1; tout.append(f'FAIL  {t}  ({f}:{n})')
pout.insert(0,f'Paths check. Every code-marked path in {", ".join(FILES)}: git -C {REPO} cat-file -e {C}:<path>. Paths: {len(pout)}. Failures: {pbad}.')
tout.insert(0,f'Tokens check. Every other code-marked word (setting, heading, sheet code, id, word of a screen) searched in the plan files at {C}, then config, brief, template. Tokens: {len(tout)}. Not found: {tbad}.')
open('PATHS-CHECK.txt','w').write('\n'.join(pout)+'\n'); open('TOKENS-CHECK.txt','w').write('\n'.join(tout)+'\n')
print(pout[0]); print(tout[0]); ok_all&=pbad==0
# ---------- 3. text added: ASCII, dashes, exclamation points; FILL; template structure
xout=[]; xbad=0
for f in FILES:
    tpl=open(TPL+'/kit/'+os.path.basename(f),encoding='utf-8').read().split('\n')
    tplset=set(tpl)
    mine=open(f,encoding='utf-8').read().split('\n')
    for n,l in enumerate(mine,1):
        if '<FILL' in l: xbad+=1; xout.append(f'FAIL {f}:{n} holds <FILL')
        if l in tplset: continue
        noq=re.sub(r'"[^"]*"','""',l)
        for ch in set(noq):
            if ord(ch)>127:
                # a template character kept inside a template sentence?
                keep=any(ch in t and t.split('<FILL')[0][:25]==l[:25] for t in tpl)
                if keep and ch in '\u00b7\u2013\u2014': continue
                xbad+=1; xout.append(f'FAIL {f}:{n} character outside ASCII U+{ord(ch):04X} in added text')
        if '!' in noq: xbad+=1; xout.append(f'FAIL {f}:{n} exclamation point outside his words')
        if '--' in noq and not re.match(r'^\|[-| :]+\|$',noq): xbad+=1; xout.append(f'FAIL {f}:{n} double hyphen used as a dash')
    # headings of the template, in order
    th=[l for l in tpl if l.startswith('#')]; mh=[l for l in mine if l.startswith('#')]
    missing=[h for h in th if h not in mh]
    kept=[h for h in th if h in mh]; order_ok=[mh.index(h) for h in kept]==sorted(mh.index(h) for h in kept)
    FOLDED=['## Rules for the opening (films only)','## Shot by shot (films only)','## Timing (films only)','## The camera (films and interactive 3D)','## The card (portfolio card)']
    if f.endswith('01-BRIEF.md'):
        unexpected=[h for h in missing if h not in FOLDED]
        xout.append(f'INFO {f}: the five film sections of the template stand as one section, ## The showcase film (the task mail: one short section). Other template headings missing: {unexpected}; kept headings in the template order: {order_ok}')
        if unexpected or not order_ok: xbad+=1; xout.append(f'FAIL {f} headings')
        missing=unexpected
    elif missing or not order_ok: xbad+=1; xout.append(f'FAIL {f} headings {missing} order {order_ok}')
    tfill=sum(l.count('<FILL') for l in tpl)
    xout.append(f'INFO {f}: template slots <FILL: {tfill} on {sum(1 for l in tpl if "<FILL" in l)} lines; left in my file: {sum(l.count("<FILL") for l in mine)}; template headings: {len(th)}, missing or out of order in my file: {missing}')
xout.insert(0,f'Text check on the text added to the template. Failures: {xbad}.')
open('TEXT-CHECK.txt','w').write('\n'.join(xout)+'\n'); print('\n'.join(xout)); ok_all&=xbad==0
# ---------- 4. agreement with the brief and the config
aout=[]; abad=0
b=brief.split('\n'); i=[k for k,l in enumerate(b) if l.startswith('| Unit | Still 1 |')][0]; tab=[]
while b[i].startswith('|'): tab.append(b[i]); i+=1
m=open(FILES[1],encoding='utf-8').read()
okt='\n'.join(tab) in m; abad+=0 if okt else 1
aout.append(f'{"OK  " if okt else "FAIL"} the table of fixed views (brief, section 5a, {len(tab)} lines) stands in {FILES[1]} as it stands in the brief')
b1=open(FILES[0],encoding='utf-8').read()
for k,v in cfgj['export']['files'].items():
    okn=('`'+v+'`') in b1; abad+=0 if okn else 1
    aout.append(f'{"OK  " if okn else "FAIL"} export.files.{k} of the config is in {FILES[0]}: {v}')
names=set(re.findall(r'`(Dusk Knight - [^`]+)`',b1)); extra=names-set(cfgj['export']['files'].values())
abad+=len(extra); aout.append(f'{"OK  " if not extra else "FAIL"} names in {FILES[0]} that the config lacks: {sorted(extra)}')
nset=len(cfgj['settled']); mine=len(re.findall(r'(?m)^  \d+\. ', m.split('- Settled differences')[1].split('- Rejected directions')[0]))
oks=nset==mine; abad+=0 if oks else 1
aout.append(f'{"OK  " if oks else "FAIL"} settled differences: config {nset}, {FILES[1]} {mine}')
for sd in cfgj['settled']:
    hw=sd['hisWords']; qs=[q for q in re.findall(r'"([^"]*)"',m) if q in hw or hw in q]
    okq=bool(qs); abad+=0 if okq else 1
    aout.append(f'{"OK  " if okq else "FAIL"} settled {sd["id"]}: his words in the config and in {FILES[1]} overlap (one holds the other)')
keys=[k['key'] for k in cfgj['keys']]
def approved(t): return any(k==t or k.startswith(t+'-') or k.startswith(t+'_') for k in keys)
for hdr,col in (('| Part or group |',2),('| Unit | Built in |',4)):
    L=m.split('\n'); j=[k for k,l in enumerate(L) if l.startswith(hdr)][0]+2
    while L[j].startswith('|'):
        cell=L[j].split(' | ')[col-1 if hdr.startswith('| Part') else col-1]
        cell=re.split(r'[Ww]orking picture|working pictures',cell)[0]
        for t in re.findall(r'`([A-Z]{2,3}\d+(?:-\d+)?)`',cell):
            if not approved(t): abad+=1; aout.append(f'FAIL {t} is named as approved (row {L[j][:30]}) and is not in keys of the config')
        j+=1
aout.append('OK   every id in the two columns of approved references is in keys of the config (ids after the words working picture are left out)' if not any('named as approved' in x for x in aout) else 'see above')
for u in ['sample','land-1','land-8','rider','arsenal','screens-run','screens-menus','game','film']:
    oku=u in cfgj['units'] and ('`'+u+'`') in m; abad+=0 if oku else 1
    aout.append(f'{"OK  " if oku else "FAIL"} unit {u} in config units and in {FILES[1]}')
aout.insert(0,f'Agreement check with KIT-BRIEF.md and the config of kit_rules_writer. Failures: {abad}.')
open('AGREE-CHECK.txt','w').write('\n'.join(aout)+'\n'); print(aout[0]); ok_all&=abad==0
ok_all&=tbad==0
sys.exit(0 if ok_all else 1)
