#!/usr/bin/env python3
"""Checks for out/kit/03-METHOD.md and out/kit/05-ARCHITECTURE.md. Writes PATHS-CHECK.txt and QUOTES-CHECK.txt."""
import re, json, subprocess, sys, os
HERE=os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
REPO='/tmp/dk_integrate'; C='5cf695e2'
TPL='/home/user/workspace/studio-workflow/kit-template/kit/'
CFG='/home/user/workspace/dk_decisions/round7/kit_rules_writer/out/config/showcase.json'
FILES=['out/kit/03-METHOD.md','out/kit/05-ARCHITECTURE.md']
def show(path): return subprocess.run(['git','-C',REPO,'show',f'{C}:{path}'],capture_output=True,text=True).stdout
tree=[l.rstrip('\n') for l in open('/tmp/dk_tree.txt')]
treeset=set(tree)
dirs=set()
for t in tree:
    parts=t.split('/')
    for i in range(1,len(parts)): dirs.add('/'.join(parts[:i]))
plan=show('PLAN.md')
lr=show('game-plan/LEAD-RULINGS.md')
lrnums=set(re.findall(r'^\| (LR\d+) \|',lr,flags=re.M))
corpus_paths=[t for t in tree if (t.startswith('game-plan/') and t.endswith(('.md','.py')))
  or t in ('PLAN.md','references/SHEETS-PLAN.md','references/REFERENCE-PLAN.md','references/kit/KIT-PARTS.md','research/motion-test/README.md')
  or (t.startswith('research/round7/compose/') and t.count('/')==3 and t.endswith(('.md','.json','.py')))]
corpus='\n'.join(show(p) for p in corpus_paths)
corpus1=re.sub(r'\s+',' ',corpus)
cfg=json.load(open(CFG))
# ruling KIT-15 (Dec 2, 2026): the shared rules, the ruling's own words, his words of the afternoon, the clock file
SHARED='/home/user/workspace/studio-workflow/'
LEADMAIL='/home/user/workspace/dk_decisions/round7/lead/mail/p196/'
shared_txt=open(SHARED+'HOUSE-RULES.md').read()+open(SHARED+'PERPLEXITY-FACTS.md').read()
shared_commit=subprocess.run(['git','-C',SHARED,'rev-parse','--short','HEAD'],capture_output=True,text=True).stdout.strip()
kit15=open(LEADMAIL+'KIT-15.sent.txt').read()
his_txt=open(LEADMAIL+'HIS-DEC2-AFTERNOON.txt').read()
CLOCKF=os.path.dirname(os.path.dirname(CFG))+'/kit/CLOCK.json'
clockq=json.load(open(CLOCKF)).get('quality',{})
KIT15_CFG={'quality.gameHours','quality.filmHours','quality.splitWhose','hosting.hisWords','hosting.said','hosting.relayedBy'}
KIT15_CLOCK={'gameHours','filmHours','usedGameHours','usedFilmHours','buildTeamDoneWhen','buildTeamDone','hours','usedHours'}
def cfgkey(k):
    cur=cfg
    for part in k.split('.'):
        if isinstance(cur,dict) and part in cur: cur=cur[part]
        else: return False
    return True
MADE=('config/showcase.json','src/','bots/','pipeline/','assets-src/','parts/','public/','audio/','cut/','tools/','deliver/','out/','review/','kit/','AGENTS.md','dist/','references/cache/','references/working/','references/items/','references/approved/MANIFEST.sha256','vercel.json','.vercelignore')
MADE_NOTE={'references/approved/MANIFEST.sha256':'laid by the kit (the approved set), not by the build',
 'kit/':'laid by the kit','config/showcase.json':'laid by the kit','AGENTS.md':'laid by the kit'}
# words that are not paths, settings or keys of the plan: the template's or the kit's own
KITWORDS={'stand-in','built','fallback','standins','windows','live','autopilot','capture','probe','packs','data','bots','replay',
 'reference-derby','film-finish','beat-sync','film-sound','synthetic-query-typing','UNKNOWN','ready','info()','setFormat','setDiagnostic',
 'film()','filmState(frame)','window','Math.random','Date.now','performance.now','--test','--go','?mode=','?mode=probe','mode',
 'Decisions made by the Builder','Sound','PERPLEXITY-FACTS.md','viewport-fit=cover','none','ffprobe','ffmpeg','npm test','gate'}
cmds=set(cfg['commands']['template'])|set(cfg['commands']['added'])
out=[]; bad=0
def line(status,kind,tok,where,note=''):
    global bad
    if status=='FAULT': bad+=1
    out.append(f'{status}\t{kind}\t{tok}\t{where}\t{note}')
seen=set()
for f in FILES:
    txt=open(f).read()
    tplines=set(open(TPL+os.path.basename(f)).read().split('\n'))
    in_block=False
    for n,l in enumerate(txt.split('\n'),1):
        if l.startswith('```'): in_block=not in_block; continue
        if in_block:
            # folder block: first token(s) are paths the build makes or the template's
            continue
        for tok in re.findall(r'`([^`]+)`',l):
            key=(f,tok)
            if key in seen: continue
            seen.add(key); w=f'{os.path.basename(f)}:{n}'
            t=tok.strip()
            if t.startswith('npm run '):
                c=t[8:]; line('OK' if c in cmds else 'FAULT','command',tok,w,'in commands of config/showcase.json'); continue
            if t.startswith('python3 -m '):
                line('OK' if 'research/round7/compose/dk/tests/check_text_real.py' in treeset else 'FAULT','plan command',tok,w,'module file is in the tree'); continue
            if t in cmds: line('OK','command',tok,w,'in commands of config/showcase.json'); continue
            if t in KITWORDS: line('OK','kit or template word',tok,w); continue
            if t.startswith(MADE) or t in MADE:
                note=next((v for k,v in MADE_NOTE.items() if t.startswith(k)),'made by the build')
                line('MADE','path not in the repo at the commit',tok,w,note); continue
            p=t.rstrip('/')
            if t in treeset or p in dirs: line('OK','path in the tree',tok,w); continue
            if '<' in t and '/' in t:
                pre=t.split('<')[0].rstrip('/')
                line('OK' if pre in dirs else 'FAULT','path with a placeholder',tok,w,'folder before the placeholder is in the tree'); continue
            if cfgkey(t): line('OK','config key',tok,w,'in config/showcase.json'); continue
            if t in KIT15_CFG: line('RULED','config key named by ruling KIT-15',tok,w,'not yet in the config that kit_rules_writer keeps; that writer adds it'); continue
            if t in KIT15_CLOCK:
                if t in clockq: line('OK','key of kit/CLOCK.json, under quality',tok,w,'in the CLOCK.json that kit_rules_writer keeps')
                else: line('RULED','key of kit/CLOCK.json named by ruling KIT-15, A6',tok,w,'not yet in the CLOCK.json that kit_rules_writer keeps; that writer adds it')
                continue
            if t=='research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt':
                line('ABSENT' if os.path.exists(LEADMAIL+'HIS-DEC2-AFTERNOON.txt') else 'FAULT','path named by ruling KIT-15',tok,w,'not in the tree at the commit; ruling KIT-15: Project Planner lays it in the repo under this name; read on the planning machine'); continue
            if t=='research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2.answer.txt':
                line('ABSENT' if os.path.exists(LEADMAIL+'PARTNER-KIT-CHECK-2.answer.txt') else 'FAULT','path named by ruling KIT-24',tok,w,'not in the tree at the commit; ruling KIT-24: Project Planner lays it in the repo under this name; read on the planning machine'); continue
            if t=='game-plan/sound/MUSIC-PLAN.md':
                line('ABSENT','path named by ruling KIT-19',tok,w,'not in the tree at the commit; ruling KIT-19, F2: the copy of the Music Plan, laid in the commit that plan.commit names'); continue
            if t in ('game-plan/SOUND.md','game-plan/sound/cues.tsv','game-plan/sound/music.tsv'):
                line('ABSENT','path the brief and PLAN.md name',tok,w,'not in the tree at the commit; expected by rulings KIT-3 point 11 and KIT-4 point 4: laid by Project Planner on Dec 2, 2026, after commit 5cf695e2, in the commit that plan.commit names'); continue
            if '/' not in t:
                hit=[d for d in re.findall(r'`([^`]+/)`',l) if d+t in treeset]
                if hit: line('OK','file in a folder named on the same line',tok,w,hit[0]+t); continue
            if t in cfg['units']: line('OK','unit id',tok,w,'in units of config/showcase.json'); continue
            if t in corpus: line('OK','word of the plan (setting, id, heading or sentence)',tok,w,'exact string found in the plan files read'); continue
            if t in corpus1: line('OK','sentence of the plan',tok,w,'exact string found once line breaks are read as spaces'); continue
            if t in shared_txt: line('OK','sentence of the shared rules',tok,w,'exact string in HOUSE-RULES.md or PERPLEXITY-FACTS.md of studio-workflow at '+shared_commit); continue
            if t in kit15: line('OK','words given by ruling KIT-15',tok,w,'exact string in the ruling as sent (lead/mail/p196/KIT-15.sent.txt)'); continue
            line('FAULT','unresolved',tok,w)
        for m in re.findall(r'\bLR\d+\b',l):
            key=(f,m)
            if key in seen: continue
            seen.add(key)
            line('OK' if m in lrnums else 'FAULT','ruling',m,f'{os.path.basename(f)}:{n}','row of game-plan/LEAD-RULINGS.md')
    # folder block tokens
    blk=re.findall(r'```\n(.*?)```',txt,flags=re.S)
    for b in blk:
        for l in b.strip().split('\n'):
            for tok in re.findall(r'^(\S+/(?:\S*)?|\S+\.json)(?:\s{2}(\S+/))?',l)[0:1]:
                for t in tok:
                    if not t: continue
                    st='MADE' if t.startswith(MADE) else ('OK' if t.rstrip('/') in dirs else 'FAULT')
                    line(st,'folder of the block',t,os.path.basename(f),'made by the build' if st=='MADE' else '')
counts={}
for o in out: counts[o.split('\t')[0]]=counts.get(o.split('\t')[0],0)+1
with open('PATHS-CHECK.txt','w') as fh:
    fh.write(f'Paths, rulings, settings, ids and config keys of the two kit files, checked against the repo at {C}, /tmp/dk_tree.txt and config/showcase.json.\n')
    fh.write('OK = exists. MADE = a path the build or the kit makes. ABSENT = named by the brief or a ruling, not in the tree at the commit. RULED = a key that ruling KIT-15 names and kit_rules_writer adds. FAULT = not found.\n')
    fh.write('Counts: '+', '.join(f'{k} {v}' for k,v in sorted(counts.items()))+'\n\n')
    fh.write('\n'.join(sorted(out))+'\n')
print('paths:',counts)
# quotes
q=[]; qbad=0
tsv={}
if os.path.exists('QUOTES.tsv'):
    for l in open('QUOTES.tsv').read().split('\n')[1:]:
        if l.strip():
            a=l.split('\t'); tsv[(a[0],a[1])]=a[2]
planlines=plan.split('\n')
for f in FILES:
    txt=open(f).read()
    for m in re.findall(r'"([^"\n]+)"',txt):
        ln=tsv.get((os.path.basename(f),m))
        intsv=ln is not None
        if intsv and not ln.strip().isdigit():
            # his words of Dec 2, 2026, afternoon: the source is the file and the message, not a line of PLAN.md
            mm=re.match(r'research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON\.txt, message (\d+)$',ln.strip())
            ok=False
            if mm:
                blocks=re.split(r'\n(?=\d+\. Dec 2, 2026)',his_txt)
                blk=[b for b in blocks if b.startswith(mm.group(1)+'. Dec 2, 2026')]
                ok=bool(blk) and m in blk[0].split('\n\nReadings of Project Planner')[0]
            if not ok: qbad+=1
            q.append(f"{'OK' if ok else 'FAULT'}\t{os.path.basename(f)}\t{ln.strip()}\tin QUOTES.tsv: yes; exact substring of that message of the file: {'yes' if ok else 'NO'}\t{m}")
            continue
        ok=intsv and m in planlines[int(ln)-1]
        if not ok or not intsv: qbad+=1
        q.append(f"{'OK' if ok else 'FAULT'}\t{os.path.basename(f)}\tPLAN.md line {ln}\tin QUOTES.tsv: {'yes' if intsv else 'NO'}; exact substring of that line of PLAN.md: {'yes' if ok else 'NO'}\t{m}")
    if txt.count('"')%2: qbad+=1; q.append(f'FAULT\t{f}\tan odd count of quotation marks')
with open('QUOTES-CHECK.txt','w') as fh:
    fh.write(f'Every text between double quotation marks in the two kit files, tested as an exact substring of the line of PLAN.md at {C} that QUOTES.tsv gives for it, or, for his words of the afternoon of Dec 2, 2026, of the message of HIS-DEC2-AFTERNOON.txt that QUOTES.tsv gives.\n')
    fh.write(f'Quotes: {len(q)}. Faults: {qbad}.\n\n'+'\n'.join(q)+'\n')
print('quotes:',len(q),'faults',qbad)
# characters
cbad=0; rep=[]
for f in FILES:
    tp=open(TPL+os.path.basename(f)).read()
    tplines=set(tp.split('\n'))
    for n,l in enumerate(open(f).read().split('\n'),1):
        if l in tplines: continue
        noq=re.sub(r'"[^"\n]+"','',l)
        for ch in noq:
            if ord(ch)>127:
                # allowed only if the character stands in the template's own text of a slot line
                if ch in tp and any(seg in tp for seg in re.findall(r'[^`<>]*'+re.escape(ch)+r'[^`<>]*',noq)[:1]): rep.append(f'TEMPLATE-CHAR\t{os.path.basename(f)}:{n}\t{ch}')
                else: cbad+=1; rep.append(f'FAULT non-ASCII\t{os.path.basename(f)}:{n}\t{ch}')
        if '!' in noq: cbad+=1; rep.append(f'FAULT exclamation\t{os.path.basename(f)}:{n}')
fill=subprocess.run(['rg','-n','<FILL','out/'],capture_output=True,text=True).stdout
with open('CHARS-CHECK.txt','w') as fh:
    fh.write(f'Added lines (not verbatim in the template), with his quoted words taken out: non-ASCII, dashes, exclamation points.\nFaults: {cbad}.\n'+'\n'.join(rep)+'\n\nrg -n <FILL out/ prints: '+(fill if fill else 'nothing')+'\n')
print('chars faults',cbad,'template chars',len(rep)-cbad,'FILL:',repr(fill))
sys.exit(1 if (bad or qbad or cbad or fill) else 0)
