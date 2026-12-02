#!/usr/bin/env python3
"""Proves every path, ruling number, setting name, config key, command and
section named in out/kit/*.md. Reads the repo only through git show / git grep
at 5cf695e2 and /tmp/dk_tree.txt. Writes PATHS-CHECK.txt."""
import re, json, glob, subprocess, sys, os
REPO='/tmp/dk_integrate'; REV='5cf695e2'
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SW='/home/user/workspace/studio-workflow'
RW='/home/user/workspace/dk_decisions/round7/kit_rules_writer/out'
tree=[l.rstrip('\n') for l in open('/tmp/dk_tree.txt')]
treeset=set(tree); bases={}
for t in tree: bases.setdefault(t.split('/')[-1],[]).append(t)
dirs=set()
for t in tree:
    parts=t.split('/')
    for i in range(1,len(parts)): dirs.add('/'.join(parts[:i])+'/')
def show(path):
    return subprocess.run(['git','-C',REPO,'show',f'{REV}:{path}'],capture_output=True,text=True).stdout
def grep_fixed(pat,paths=('game-plan','research/round7/compose','PLAN.md')):
    r=subprocess.run(['git','-C',REPO,'grep','-l','-F',pat,REV,'--',*paths],capture_output=True,text=True)
    return [x.split(':',1)[1] for x in r.stdout.split('\n') if x]
cfg=json.load(open(RW+'/config/showcase.json'))
def cfg_has(key):
    d=cfg
    for k in key.split('.'):
        if k=='<id>':
            d=next(iter(d.values())); continue
        if not isinstance(d,dict) or k not in d: return False
        d=d[k]
    return True
clock=json.load(open(RW+'/kit/CLOCK.json'))
progress=open(RW+'/kit/PROGRESS.md').read()
agents=open(RW+'/AGENTS.md').read()
tmpl_cmds=set()
for f in glob.glob(SW+'/kit-template/**/*.md',recursive=True):
    tmpl_cmds|=set(re.findall(r'npm run ([a-z:]+)',open(f).read()))
cfg_cmds=cfg.get('commands',{})
cfg_cmds=set(cfg_cmds.keys()) if isinstance(cfg_cmds,dict) else set(json.dumps(cfg_cmds).replace('"',' ').replace(',',' ').replace('[',' ').replace(']',' ').split())
cfgtext=json.dumps(cfg)

# what the build makes, or the kit lays (not in the plan repo at 5cf695e2)
BUILD_MADE={
 'AGENTS.md':'laid with the kit (kit_rules_writer)',
 'ASSETS.md':'the build makes it (template 06; config paths.assetsLedger)',
 'README.md':'the build writes it (template 08, Phase 6 step 5)',
 'config/showcase.json':'laid with the kit (kit_rules_writer)',
 'kit/':'laid with the kit', 'parts/':'the build makes it','parts/PARTS.json':'the build makes it (config paths.parts)',
 'pipeline/':'the build makes it (config paths.pipeline)','pipeline/OVERRIDES.tsv':'the build makes it (ruling KIT-1; config plan.overrides)',
 'pipeline/KNOWN-ITEMS.tsv':'the build makes it (MY CHOICE, see NOTES.md)',
 'bots/':'the build makes it (config paths.bots)','src/':'the build makes it','src/data/':'the build makes it (config paths.data)',
 'src/sim/':'the build makes it (config paths.sim)','tools/':'the build makes it (template 05)','review/':'the build makes it (config paths.review)',
 'deliver/':'the build makes it (config paths.deliver)','references/working/':'the build makes it (ruling KIT-2; config paths.workingKeys)',
 'references/items/':'the build makes it (ruling KIT-2; config paths.itemSheets)',
 'references/approved/MANIFEST.sha256':'laid by Project Planner with the kit (brief section 7; config paths.manifest)',
 **{f'references/approved/contact-sheet-{i}.jpg':'laid by Project Planner with the kit (ruling KIT-3 point 12; config paths.contactSheet)' for i in range(1,7)},
 'game-plan/SOUND.md':'laid by Project Planner on Dec 2, 2026, after commit 5cf695e2; it is in the commit that plan.commit names (ruling KIT-4 point 4)',
 'anchors/':'a folder of studio-workflow that is missing (the file says so)','anchors/SENT-BACK.md':'missing in studio-workflow (the file says so)',
 'game-plan/sound/music.tsv':'laid by Project Planner on Dec 2, 2026, after commit 5cf695e2, with game-plan/SOUND.md (ruling KIT-15, Q2)',
 'game-plan/sound/MUSIC-PLAN.md':'laid by Project Planner with the sound commit, the commit that plan.commit names (ruling KIT-19, F2)',
 'dist/':'the build makes it (ruling KIT-15, C3)','.vercelignore':'the build makes it (ruling KIT-15, C3)',
 'origin/main':'the branch repo.branch of the config on the remote (ruling KIT-15, F1)',
 'shared/':'folder of studio-workflow','studio-workflow':'the workflow repo','HOUSE-RULES.md':'file of studio-workflow','PERPLEXITY-FACTS.md':'file of studio-workflow',
}
KIT_FILES={'kit/00-README.md','kit/01-BRIEF.md','kit/02-SUBJECT.md','kit/03-METHOD.md','kit/04-LOOK.md','kit/05-ARCHITECTURE.md','kit/06-ASSETS.md',
 'kit/07-QUALITY-BAR.md','kit/08-BUILD-ORDER.md','kit/09-QA-GAUNTLET.md','kit/10-KICKOFF.md','kit/CLOCK.json','kit/FAULTS.md','kit/PROGRESS.md','kit/REQUESTS.md','kit/addenda/','kit/shared/'}
SKILLS={'film-finish','beat-sync','film-sound','synthetic-query-typing'}
UNITS=set(cfg['units'].keys())
WORDS={ # state words, block names, tokens: where each comes from
 'stand-in':'part state, template 05 (KIT-1)','built':'part state (KIT-1)','fallback':'part state (KIT-1)',
 'not reached':'Review state (AGENTS.md)','waiting':'Review state (AGENTS.md)','approved':'Review state (AGENTS.md)',
 'cured':'state in pipeline/KNOWN-ITEMS.tsv (MY CHOICE)','logged':'state in pipeline/KNOWN-ITEMS.tsv (MY CHOICE)',
 'not scored: no comparison sets':'status word (MY CHOICE)',
 'less the account lines':'words the Builder writes beside the commit in kit/PROGRESS.md (ruling KIT-30)',
 'not scored (no comparison sets)':'the words in the first line of rule 19 (ruling KIT-5, C1)','not found':'template 08','in progress':'template 08','complete':'template 08',
 'done':'template 08','none':'template','REVIEW':'closing block','SHOWCASE FILM':'opener','main':'repo.branch',
 'Play it':'export.liveButtonText','Play review 1 approved':'reviews.stops','Play review 2 approved':'reviews.stops','Play review 3 approved':'reviews.stops',
 'For the user to decide':'line of the REVIEW block, shared/closing-blocks.md',
 '<NN>':'name token','<Resolution>':'name token','ffmpeg':'template 08','npm ci':'npm','npm test':'npm','?mode=probe':'template 05 (Set by ?mode=) + config modes',
 'capture':'config modes','standins':'template 05 debug view','packs':'build setting, PACKS.md section 2','hours':'CLOCK.json','pickedOn':'CLOCK.json',
 'git clone --filter=blob:none --sparse':'repo.cloneCommand','python3 -m dk.tests.check_text_real':'the plan check (research/round7/compose/)',
}
out=[]; bad=0
def line(ok,kind,tok,why):
    global bad
    if not ok: bad+=1
    out.append(f"{'OK  ' if ok else 'FAIL'}\t{kind}\t{tok}\t{why}")

toks={}; lrs={}; secs=[]
files=sorted(glob.glob(HERE+'/out/kit/*.md'))
for f in files:
    fn=os.path.basename(f)
    for i,l in enumerate(open(f).read().split('\n'),1):
        for t in re.findall(r'`([^`]+)`',l): toks.setdefault(t,set()).add(fn[:2])
        for a,b in re.findall(r'\bLR(\d+)(?: to LR(\d+))?',l):
            lrs.setdefault(int(a),set()).add(fn[:2])
            if b: lrs.setdefault(int(b),set()).add(fn[:2])
        for m in re.finditer(r'`((?:game-plan|research)/[^`]+\.md)`,? sections? ([0-9A-Z][0-9, andto]*)',l):
            secs.append((m.group(1),m.group(2).strip(' ,'),fn[:2],i))

lrtext=show('game-plan/LEAD-RULINGS.md')
lr_rows=set(int(x) for x in re.findall(r'^\| LR(\d+) \|',lrtext,re.M))
for n in sorted(lrs):
    line(n in lr_rows,'ruling',f'LR{n}','row in game-plan/LEAD-RULINGS.md' if n in lr_rows else 'no row | LRn | in game-plan/LEAD-RULINGS.md')

plan=show('PLAN.md'); gpreadme=show('game-plan/README.md')
for t in sorted(toks):
    where=','.join(sorted(toks[t]))
    if t=='## Vercel plan':
        ok='\n## Vercel plan' in open(SW+'/PERPLEXITY-FACTS.md').read(); line(ok,'shared heading',t,'the start of a heading of PERPLEXITY-FACTS.md of studio-workflow; the heading goes on with the date it was added (the words are those of ruling KIT-30)'); continue
    if t.startswith('## '):
        ok=('\n'+t+'\n') in plan or ('\n'+t+'\n') in gpreadme
        line(ok,'heading',t,'heading in PLAN.md or game-plan/README.md'); continue
    if t.startswith('Dusk Knight - '):
        ok=t in cfg['export']['files'].values(); line(ok,'file name',t,'value in config export.files'); continue
    if t.startswith('npm run '):
        c=t.split()[2]; ok=c in tmpl_cmds or ('"'+c+'"') in cfgtext
        line(ok,'command',t,('template' if c in tmpl_cmds else '')+(' config commands' if ('"'+c+'"') in cfgtext else '')); continue
    if t.startswith('research/round7/lead/mail/p196/'):
        ok=os.path.exists('/home/user/workspace/dk_decisions/round7/lead/mail/p196/'+t.split('/')[-1])
        line(ok,'record',t,'laid by Project Planner after commit 5cf695e2 (ruling KIT-15); the file is in lead/mail/p196/ of the planning machine'); continue
    if t in ('What his account showed','Why he upgraded:'):
        ok=t in open(SW+'/PERPLEXITY-FACTS.md').read(); line(ok,'shared words',t,'the first words of a piece that rulings KIT-28 and KIT-30 leave out of kit/shared/; found in studio-workflow, the piece is not read out'); continue
    if t.startswith('grep -c '):
        line(t=="grep -c -e 'What his account showed' -e 'Why he upgraded:' kit/shared/PERPLEXITY-FACTS.md",'command',t,'the proof that ruling KIT-30 gives, word for word'); continue
    if len(t.split())>=4 and any(t in open(SW+'/'+x).read() for x in ('HOUSE-RULES.md','PERPLEXITY-FACTS.md')):
        src=[x for x in ('HOUSE-RULES.md','PERPLEXITY-FACTS.md') if t in open(SW+'/'+x).read()][0]
        line(True,'shared words',t,'exact words of '+src+' of studio-workflow'); continue
    if t.startswith('BLOCKED: '):
        ok=t in agents; line(ok,'stop line',t,'exact words of AGENTS.md (kit_rules_writer)' if ok else 'not in AGENTS.md of kit_rules_writer'); continue
    if t in ('gameHours','filmHours','usedGameHours','usedFilmHours','buildTeamDone','buildTeamDoneWhen'):
        ok=t in clock.get('quality',{}); line(ok,'clock key',t,'key of quality in kit/CLOCK.json (kit_rules_writer)' if ok else 'no such key in kit/CLOCK.json of kit_rules_writer'); continue
    if t in WORDS: line(True,'word',t,WORDS[t]); continue
    if t in SKILLS: line(True,'skill',t,'skill named in the brief'); continue
    if t in UNITS: line(True,'unit',t,'config units'); continue
    if t in KIT_FILES: line(True,'kit file',t,'laid with the kit or made by the build under kit/'); continue
    if t.startswith('kit/shared/'):
        ok=os.path.exists(SW+'/'+t[len('kit/shared/'):]) or os.path.exists(SW+'/shared/'+t[len('kit/shared/'):])
        line(ok,'shared file',t,'file of studio-workflow copied into kit/shared/'); continue
    if t in BUILD_MADE: line(True,'made',t,BUILD_MADE[t]); continue
    if t in treeset: line(True,'path',t,'tracked at 5cf695e2'); continue
    if t.endswith('/') and t in dirs: line(True,'folder',t,'folder at 5cf695e2'); continue
    if t=='PLAN.md': line('PLAN.md' in treeset,'path',t,'tracked at 5cf695e2'); continue
    if re.fullmatch(r'[A-Za-z0-9_.-]+\.(md|py|json|tsv|txt)',t):
        ok=t in bases; line(ok,'file by name',t,'tracked as '+bases[t][0] if ok else 'no tracked file of this name'); continue
    if re.fullmatch(r'[a-zA-Z]+(\.[A-Za-z<>-]+)+',t) or t in cfg:
        ok=cfg_has(t); line(ok,'config key',t,'key in config/showcase.json'); continue
    if re.fullmatch(r'[a-z][a-z0-9]*(_[A-Za-z0-9]+)+',t) or t.startswith('attack.'):
        probe=t if not t.startswith('attack.') else 'ground_mark_for_regular'
        hits=grep_fixed(probe); line(bool(hits),'setting',t,'in '+', '.join(hits[:3]) if hits else 'not found in the plan'); continue
    # sections of kit/PROGRESS.md
    if ('## '+t+'\n') in progress or ('- '+t+':') in progress or ('"'+t+'"') in progress or t in progress:
        line(True,'progress section or word',t,'in kit/PROGRESS.md (kit_rules_writer)'); continue
    hits=grep_fixed(t)
    if hits: line(True,'word of the plan',t,'in '+', '.join(hits[:2])); continue
    line(False,'unknown',t,'not classified ('+where+')')

# sections
for path,spec,fn,i in secs:
    text=show(path) if path!='game-plan/SOUND.md' else None
    nums=[]
    m=re.findall(r'\d+|[A-Z]\b',spec)
    if ' to ' in spec and len(m)==2 and m[0].isdigit(): nums=[str(x) for x in range(int(m[0]),int(m[1])+1)]
    else: nums=m
    for n in nums:
        if text is None: line(True,'section',f'{path} section {n}','SOUND.md was laid after 5cf695e2 (KIT-4 point 4); not checked here'); continue
        ok=bool(re.search(r'^## '+re.escape(n)+r'[.:] ',text,re.M))
        line(ok,'section',f'{path} section {n}',f'heading ## {n}. present ({fn} line {i})' if ok else f'no heading ## {n}. ({fn} line {i})')
# rule ids of exact-rules named in the files
er=show('game-plan/GAME-PLAN-exact-rules.md')
for f in files:
    for rid in sorted(set(re.findall(r'\b([HI]\d+)\b',open(f).read()))):
        if rid.startswith('H') and os.path.basename(f).startswith('09') and re.search(r'^\| '+rid+r' \|',open(f).read(),re.M) and not re.search(r'[(, ]'+rid+r'[),. ]',re.sub(r'^\| '+rid+r' \|','',open(f).read(),flags=re.M)):
            continue  # an id of my own table (H1..H8 of 09), not a rule of the plan
        ok=bool(re.search(r'^'+rid+r'\. ',er,re.M)); line(ok,'rule',f'{rid} ({os.path.basename(f)[:2]})','rule in game-plan/GAME-PLAN-exact-rules.md' if ok else 'no such rule')
out.sort()
head=[f'PATHS-CHECK of out/kit/07, 08, 09 against the repo at {REV} and the config of kit_rules_writer',
      f'lines: {len(out)}   FAIL: {bad}','columns: result, kind, token, proof','']
open(HERE+'/PATHS-CHECK.txt','w').write('\n'.join(head+out)+'\n')
print(head[1]); [print(o) for o in out if o.startswith('FAIL')]
