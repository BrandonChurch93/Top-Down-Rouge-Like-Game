#!/usr/bin/env python3
# The checks of kit_look_writer on out/kit/04-LOOK.md and out/kit/06-ASSETS.md.
# Writes QUOTES-CHECK.txt, QUOTES.tsv, PATHS-CHECK.txt, TEXT-CHECK.txt beside out/. Reads PLAN.md fresh from git.
import re,os,subprocess,sys,glob
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
REPO='/tmp/dk_integrate'; C='5cf695e2'
TPL='/home/user/workspace/studio-workflow/kit-template/kit/'
SRC='/home/user/workspace/dk_decisions/round7/approved_set_compiler/'
# His words of the afternoon of Dec 2, 2026, which PLAN.md at 5cf695e2 does not hold (ruling KIT-15). In the repo: research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt
HIS='/home/user/workspace/dk_decisions/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt'; HISREPO='research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt'
def git(*a): return subprocess.run(['git','-C',REPO]+list(a),capture_output=True)
plan=git('show',C+':PLAN.md').stdout.decode('utf-8'); PL=plan.split('\n')
HL=open(HIS,encoding='utf-8').read().split('\n')
import hashlib; HISSHA=hashlib.sha256(open(HIS,'rb').read()).hexdigest()
files=sorted(glob.glob(os.path.join(ROOT,'out','kit','*.md')))
clock=subprocess.run("TZ=America/Boise date '+%-I:%M %p MT, %a %b %-d, %Y'",shell=True,capture_output=True).stdout.decode().strip()
ok=True
# ---- 0. no slot left
r=subprocess.run(['rg','-n','<FILL',os.path.join(ROOT,'out')],capture_output=True).stdout.decode()
fill_ok=(r=='')
# ---- 1. quotes
qrows=[]; qf=[]; tplq=[]
TPLTXT={n:open(TPL+n,encoding='utf-8').read() for n in ('04-LOOK.md','06-ASSETS.md')}
for f in files:
    name='kit/'+os.path.basename(f)
    for i,line in enumerate(open(f,encoding='utf-8').read().split('\n'),1):
        if line.count('"')%2: qf.append((name,i,'odd number of double quotation marks')); continue
        for q in re.findall(r'"([^"]*)"',line):
            if '"'+q+'"' in TPLTXT[os.path.basename(f)] and line in TPLTXT[os.path.basename(f)]:
                tplq.append((name,i,q)); continue   # the template's own sentence, kept whole (ruling KIT-3, point 10)
            hits=[n for n,pl in enumerate(PL,1) if q in pl and pl[:pl.index(q)].count('"')%2==1]
            if not hits:
                h2=[n for n,pl in enumerate(HL,1) if q in pl and pl[:pl.index(q)].count('"')%2==1]
                if h2:
                    if '`'+HISREPO+'`' not in line: qf.append((name,i,'his words of Dec 2 afternoon, but the line does not name '+HISREPO+': '+q[:60]))
                    qrows.append((name,q,h2[0],len(h2),'HIS-DEC2-AFTERNOON.txt')); continue
                loose=[n for n,pl in enumerate(PL,1) if q in pl]
                qf.append((name,i,'not his words in PLAN.md'+(' (found outside quotation marks on line %s)'%loose[0] if loose else '')+': '+q[:80])); continue
            qrows.append((name,q,hits[0],len(hits),'PLAN.md at 5cf695e2'))
with open(os.path.join(ROOT,'QUOTES.tsv'),'w',encoding='utf-8') as o:
    o.write('file\tquote\tline_in_source\tother_lines_holding_it\tsource\n')
    for n,q,l,c,s in qrows: o.write('%s\t%s\t%d\t%d\t%s\n'%(n,q,l,c-1,s))
with open(os.path.join(ROOT,'QUOTES-CHECK.txt'),'w',encoding='utf-8') as o:
    o.write('QUOTES-CHECK of kit_look_writer, run at %s (clock read by this script).\n'%clock)
    o.write('Rule: every span between double quotation marks in out/kit/*.md is an exact substring of one line of PLAN.md at %s (git show, read at this run), and stands there inside double quotation marks. A span that PLAN.md does not hold must be an exact substring of one line of HIS-DEC2-AFTERNOON.txt (his messages of the afternoon of Dec 2, 2026, kept by Project Planner; ruling KIT-15), inside double quotation marks there, and the kit line must name that file by its path in the repo.\n'%C)
    o.write('PLAN.md blob: %s\n'%git('rev-parse',C+':PLAN.md').stdout.decode().strip())
    o.write('HIS-DEC2-AFTERNOON.txt sha256: %s\n'%HISSHA)
    for f in files:
        n='kit/'+os.path.basename(f); o.write('%s: %d quoted spans, %d distinct, of them %d from HIS-DEC2-AFTERNOON.txt\n'%(n,sum(1 for x in qrows if x[0]==n),len({x[1] for x in qrows if x[0]==n}),sum(1 for x in qrows if x[0]==n and x[4].startswith('HIS'))))
    o.write('Not his words, and not counted above: %d span(s) that the template itself sets in double quotation marks, in a template line kept whole (ruling KIT-3, point 10):\n'%len(tplq))
    for x in tplq: o.write('  %s line %d: %s\n'%x)
    o.write('Faults: %d\n'%len(qf))
    for x in qf: o.write('  %s line %d: %s\n'%x)
    o.write('RESULT: %s\n'%('PASS' if not qf else 'FAIL'))
ok&=not qf
# ---- 2. paths
LEAD=[r'^kit/',r'^config/showcase\.json$',r'^AGENTS\.md$',r'^game-plan/SOUND\.md$',r'^game-plan/sound/music\.tsv$',r'^game-plan/sound/MUSIC-PLAN\.md$',r'^research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON\.txt$',r'^research/round7/lead/mail/p196/PARTNER-KIT-CHECK-2\.answer\.txt$',
      r'^references/approved/(MANIFEST\.sha256|keys\.json|APPROVED\.tsv|SETTLED-DIFFERENCES\.md|REJECTED\.tsv|contact-sheet-[1-6]\.jpg)$']
BUILD=[r'^ASSETS\.md$',r'^assets-src/',r'^audio/records/',r'^audio/music/',r'^audio/$',r'^references/cache/$',r'^references/working/$',r'^references/items/$',r'^public/',r'^out/work/$',r'^pipeline/$']
manifest={l.split('  ',1)[1].rstrip('\n') for l in open(SRC+'MANIFEST.sha256',encoding='utf-8') if l.strip()}
def exists(p): return git('cat-file','-e',C+':'+p.rstrip('/')).returncode==0
prow=[]; pf=[]
seen=set()
for f in files:
    name='kit/'+os.path.basename(f)
    for i,line in enumerate(open(f,encoding='utf-8').read().split('\n'),1):
        for t in re.findall(r'`([^`]+)`',line):
            if (name,t) in seen: continue
            ext=re.search(r'\.(md|json|tsv|sha256|jpg|png|ttf|txt|py|webp)$',t)
            is_path=('/' in t or ext) and not t.startswith(('<','git ','sha256sum ','UNKNOWN','N/A')) and not (' ' in t and not ext and not t.endswith('/'))
            if not is_path: continue
            seen.add((name,t))
            if t.startswith('Dusk Knight - Approved - '):
                st='laid by the lead (in the compiler\'s MANIFEST.sha256)' if t in manifest else 'FAULT: not in the compiler\'s MANIFEST.sha256'
            elif t in ('contact-sheet-1.jpg','contact-sheet-6.jpg','README.md','APPROVED.tsv','keys.json','SETTLED-DIFFERENCES.md','REJECTED.tsv','MANIFEST.sha256','KNOWN.tsv','CHANGES.md','build_kit.py','SCHEMA.md','NOTE.md'):
                st='a file name inside a folder the line names (see NAMES below)'
            elif t=='anchors/': st='named as missing: studio-workflow at 7921650 has no such folder'
            elif t in ('HOUSE-RULES.md','quality-bar.md','PERPLEXITY-FACTS.md'): st='short name of a file of kit/shared/, the template\'s own wording'
            elif '<' in t:
                base=t.split('<')[0]
                if any(re.search(p,base) for p in BUILD) or any(re.search(p,t) for p in BUILD): st='made by the build (pattern)'
                elif any(re.search(p,base) for p in LEAD): st='laid by the lead (pattern)'
                elif exists(base): st='pattern; its folder exists at %s'%C
                else: st='FAULT: pattern with no known folder'
            elif exists(t): st='exists at %s'%C
            elif any(re.search(p,t) for p in LEAD): st='laid by the lead'
            elif any(re.search(p,t) for p in BUILD): st='made by the build'
            else: st='FAULT: not in the repo at %s and not a path the lead lays or the build makes'%C
            prow.append((name,i,t,st))
            if st.startswith('FAULT'): pf.append((name,i,t,st))
names={'NOTE.md':'references/drafts/round-6/extra/ground/pair/NOTE.md','README.md':'references/approved/README.md','KNOWN.tsv':'research/round7/compose/KNOWN.tsv','CHANGES.md':'references/kit/CHANGES.md','build_kit.py':'references/kit/build_kit.py','SCHEMA.md':'research/round7/compose/SCHEMA.md'}
with open(os.path.join(ROOT,'PATHS-CHECK.txt'),'w',encoding='utf-8') as o:
    o.write('PATHS-CHECK of kit_look_writer, run at %s (clock read by this script).\n'%clock)
    o.write('Rule: every path in code marks in out/kit/*.md exists at %s (git cat-file -e), or is a path the lead lays, or a path the build makes.\n'%C)
    o.write('NAMES: short file names checked at their full path: '+'; '.join('%s -> %s: %s'%(k,v,'exists' if exists(v) else 'MISSING') for k,v in names.items())+'\n')
    for k,v in names.items():
        if not exists(v): pf.append(('names',0,v,'FAULT'))
    from collections import Counter
    c=Counter(re.sub(r' \(.*','',x[3]) for x in prow)
    for k,v in sorted(c.items()): o.write('  %4d  %s\n'%(v,k))
    o.write('Faults: %d\n'%len(pf))
    for x in pf: o.write('  %s line %d: %s: %s\n'%x)
    o.write('RESULT: %s\n\n'%('PASS' if not pf else 'FAIL'))
    for x in prow:
        if not x[2].startswith('Dusk Knight - Approved - '): o.write('%s\tline %d\t%s\t%s\n'%x)
    o.write('(The %d names of approved pictures are not listed one by one; each is in the compiler\'s MANIFEST.sha256.)\n'%sum(1 for x in prow if x[2].startswith('Dusk Knight - Approved - ')))
ok&=not pf
# ---- 3. the text added: ASCII, dashes, exclamation points; double quotes checked above
tf=[]
for f in files:
    name='kit/'+os.path.basename(f)
    tpl=open(TPL+os.path.basename(f),encoding='utf-8').read()
    for i,line in enumerate(open(f,encoding='utf-8').read().split('\n'),1):
        bare=re.sub(r'"[^"]*"','""',line)
        for m in re.finditer(r'[^\x20-\x7e]',bare):
            ctx=bare[max(0,m.start()-6):m.end()+6]
            if ctx in tpl: continue
            tf.append((name,i,'character outside ASCII, not the template\'s: U+%04X in %r'%(ord(m.group()),ctx)))
        if '!' in bare: tf.append((name,i,'exclamation point outside his words'))
        if re.search(r' -- | - - |--',bare) and '| ---' not in bare and '---' not in bare: tf.append((name,i,'double hyphen used as a dash'))
with open(os.path.join(ROOT,'TEXT-CHECK.txt'),'w',encoding='utf-8') as o:
    o.write('TEXT-CHECK of kit_look_writer, run at %s (clock read by this script).\n'%clock)
    o.write('rg -n "<FILL" out/ prints: %s\n'%('nothing' if fill_ok else r))
    o.write('Outside his words (the spans between double quotation marks): no character outside printable ASCII except where the template itself has it with the same neighbours; no exclamation point; no em or en dash (they are outside ASCII, so the first test covers them).\n')
    o.write('Faults: %d\n'%len(tf))
    for x in tf: o.write('  %s line %d: %s\n'%x)
    o.write('RESULT: %s\n'%('PASS' if (not tf and fill_ok) else 'FAIL'))
ok&=(not tf and fill_ok)
print('quotes',len(qrows),'faults',len(qf),'| paths',len(prow),'faults',len(pf),'| text faults',len(tf),'| fill',fill_ok)
for x in qf[:20]+pf[:20]+tf[:20]: print('  ',x)
sys.exit(0 if ok else 1)
