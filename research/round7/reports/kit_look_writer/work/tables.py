#!/usr/bin/env python3
# Builds the approved-picture tables of 04 and 06 from the approved_set_compiler files.
# Checks, itself, every quote of the list against PLAN.md at 5cf695e2 (exact substring of the line named).
import csv,re,os,subprocess,collections
SRC='/home/user/workspace/dk_decisions/round7/approved_set_compiler/'
plan=subprocess.run(['git','-C','/tmp/dk_integrate','show','5cf695e2:PLAN.md'],capture_output=True,check=True).stdout.decode('utf-8')
L=plan.split('\n')
rows=list(csv.DictReader(open(SRC+'APPROVED.tsv',encoding='utf-8'),delimiter='\t',quoting=csv.QUOTE_NONE))
rej=list(csv.DictReader(open(SRC+'REJECTED.tsv',encoding='utf-8'),delimiter='\t',quoting=csv.QUOTE_NONE))
manifest={l.split('  ',1)[1].rstrip('\n') for l in open(SRC+'MANIFEST.sha256',encoding='utf-8') if l.strip()}
faults=[]
def in_quote(line,q):
    a=line.find(q)
    return a>=0 and line[:a].count('"')%2==1
for r in rows:
    n=int(r['plan_line'])
    if not in_quote(L[n-1],r['his_words']): faults.append(('APPROVED',r['key'],n,r['his_words'][:60]))
    if r['new_name'] not in manifest: faults.append(('MANIFEST',r['key'],r['new_name']))
    if subprocess.run(['git','-C','/tmp/dk_integrate','cat-file','-e','5cf695e2:'+r['source_path']]).returncode: faults.append(('SOURCE',r['key'],r['source_path']))
for r in rej:
    n=int(r['plan_line'])
    if not in_quote(L[n-1],r['his_words']): faults.append(('REJECTED',r['what'],n))
# his words in SETTLED-DIFFERENCES.md
sd=open(SRC+'SETTLED-DIFFERENCES.md',encoding='utf-8').read()
for m in re.finditer(r'- His words: "([^"]+)".*\n- Date: .*`PLAN.md` line (\d+)',sd):
    if not in_quote(L[int(m.group(2))-1],m.group(1)): faults.append(('SETTLED',m.group(2),m.group(1)[:60]))
SETTLED_N=len(re.findall(r'^## \d+\. ',sd,flags=re.M))
# date of a line: the section head above it
def said(d):
    m=re.match(r'about (\d+:\d\d [AP]M) MT, (Nov|Dec) (\d+), 2026$',d); assert m,d
    return '%s %s, about %s'%(m.group(2),m.group(3),m.group(1))
def head_time(n):
    for i in range(n-1,-1,-1):
        if L[i].startswith('#'): return L[i]
for r in rows:
    h=head_time(int(r['plan_line'])); m=re.match(r'about (\d+:\d\d [AP]M) MT, (Nov|Dec) (\d+), 2026$',r['date'])
    if not m or m.group(1) not in h: faults.append(('DATE',r['key'],r['date'],h[:80]))
# settled ids by key (the changes column and the pictures SETTLED-DIFFERENCES.md names)
SID={677:'title',449:'phone-boss-bar',305:'main-menu',290:'danger-marks-filled',725:'which-attacks-get-a-mark',309:'achievements',289:'round3-effects',433:'mutation-names'}
touch=collections.defaultdict(list)
def expand(txt):
    out=[]
    for part in [p.strip().rstrip('.') for p in txt.split(',')]:
        m=re.match(r'([A-Z]+)(\d+)(-)?(\d+)? to ([A-Z]+)(\d+)(-)?(\d+)?$',part)
        if m:
            if m.group(4): out+=['%s%s-%d'%(m.group(1),m.group(2),i) for i in range(int(m.group(4)),int(m.group(8))+1)]
            else: out+=['%s%d'%(m.group(1),i) for i in range(int(m.group(2)),int(m.group(6))+1)]
        else: out.append(part)
    return out
for m in re.finditer(r'- Date: [^\n]*`PLAN.md` line (\d+)\.\n(?:- His words:[^\n]*\n- Date:[^\n]*\n)?- Pictures it touches: ([^\n]+)',sd):
    for t in expand(m.group(2)):
        hit=[r['key'] for r in rows if r['key']==t or r['key'].startswith(t+'-') or r['key'].startswith(t+'_')]
        if not hit: faults.append(('TOUCH',m.group(1),t))
        for k in hit:
            if SID[int(m.group(1))] not in touch[k]: touch[k].append(SID[int(m.group(1))])
for r in rows:
    for n in re.findall(r'PLAN\.md line (\d+)\)',r['changes']):
        if SID[int(n)] not in touch[r['key']]: faults.append(('CHANGES-NOT-IN-SETTLED',r['key'],n))
# groups, in the order of the list
G=collections.OrderedDict()
for r in rows: G.setdefault((r['plan_line'],r['his_words']),[]).append(r)
READ={
 ('282','KN1-1'):('The knight','[night = knight]','`KN1-1`'),
 ('283','MO1-1'):('Seven mounts','[`MO1` with no number is read by Project Planner as `MO1-1`, the Destrier, to confirm; mo1-6 (but red?) is the Wingless Drake, which he then named in red as `MO14-2`]',None),
 ('429','MO14-2'):('The drake in red and the interface kit','[m014-2 = `MO14-2`]',None),
 ('284','EN1'):('The enemies and the first six lands','[the enemies = `EN1` to `EN27`; the land areas = `LA1` to `LA6`]','`EN1` to `EN27`, `LA1` to `LA6`'),
 ('429','LA7'):('Two more lands','[bosse = bosses]',None),
 ('313','SC1'):('The finished game views','[first views = finished views, `SC1` to `SC6`]','`SC1` to `SC6`'),
 ('298','CO1'):('Armour sets and dyes','[dice = dyes; the armour sets are on `CO1` and `CO2`, the dyes on `CO3` and `CO4`]',None),
 ('433','FX4-1'):('The effects, the deaths, the danger marks and the mutations of Round 4','[the new effects = `FX4` to `FX7`; the mutations = `MU5` to `MU10`]','every picture of `FX4`, `FX5`, `FX6`, `FX7` and of `MU5` to `MU10`'),
 ('303','UI2-1'):('The HUD','[hood = HUD]',None),
 ('449','UI18-1'):('The HUD on the iPad and on the upright phone','[the heights = the HUDs, `UI18-1` and `UI18-2`]',None),
 ('304','UI3-1'):('The Level up screen','',None),
 ('305','UI5-1'):('The main menu','',None),
 ('308','UI6-2'):('The Loadout screen','[the loadout screen is `UI6-2`]',None),
 ('309','UI8-1'):('The Stable and the Outfitter','[the Stable is `UI8-1`, the Outfitter is `UI8-2`]',None),
 ('437','UI12-1'):('The world map','',None),
 ('441','UI13-1_m1'):('The chest opening, the evolution and the fusion','[the new treasure screens = `UI13`; the evolve cards = `UI14`]','every picture of `UI13` and `UI14`'),
 ('357','UI9-4'):('The app icon','',None),
 ('225','ACE2'):('The look in motion','[the videos = the motion test clips; Project Planner reads the look he approved as ACE2, and he has named no still]',None),
}
for (pl,_),rs in G.items():
    if (pl,rs[0]['key']) not in READ: faults.append(('NO-READING',pl,rs[0]['key']))
def tier(rs):
    t={r['tier'] for r in rs}; assert len(t)==1
    return 'His words carry the id.' if t=={'named'} else 'His words praise a group or a screen; which pictures they cover is the reading of Project Planner (`PLAN.md`, Settled by these words, in the section of that time; `references/approved/README.md`, The rule).'
def approved_06():
    out=[]
    for (pl,q),rs in G.items():
        name,rd,_=READ.get((pl,rs[0]['key']),('?','',None))
        out.append('%s (%d). %s: "%s"%s %s\n'%(name,len(rs),said(rs[0]['date']),q,(' '+rd if rd else ''),tier(rs)))
        out.append('| File or folder | Target for |\n| --- | --- |')
        for r in rs:
            s='`%s`: %s.'%(r['key'],r['what'])
            if touch.get(r['key']): s+=' Settled: '+', '.join('`%s`'%x for x in touch[r['key']])+'.'
            out.append('| `%s` | %s |'%(r['new_name'],s))
        out.append('')
    out.append('| File or folder | Target for |\n| --- | --- |')
    out.append('| `contact-sheet-1.jpg` to `contact-sheet-6.jpg` | First-status overview; not a critic target |')
    out.append('| `README.md`, `APPROVED.tsv`, `keys.json`, `SETTLED-DIFFERENCES.md`, `REJECTED.tsv`, `MANIFEST.sha256` | The record of the folder; not critic targets |')
    return '\n'.join(out)
def counts():
    c=collections.Counter()
    for r in rows:
        m=re.search(r'round-(\d)',r['source_path']); c['Round '+m.group(1) if m else 'motion test']+=1
    return c
def intro():
    c=counts(); assert set(c)=={'Round 3','Round 4'},c
    return ('He approved these over several messages, not on one date. Nov 28, about 12:50 PM, his picks of Round 3. Nov 28, about 2:33 PM, the app icon. Nov 28, about 5:20 PM, his picks of Round 4. Each picture below carries his words. Kept: %d pictures, %d of Round 3 and %d of Round 4 (MEASURED from `references/approved/APPROVED.tsv`); nothing of Rounds 5, 6 and 7 is approved. '
     'The look in motion is approved in his words and has no picture here. Nov 27, about 7:20 PM: {{Q@225|I approved the look of the videos.}} He has named no still, so the ACE2 still, `research/motion-test/results/Rougelite-Game - Motion Test 04 - ACE2 - Still - 1280x720.png`, is the working picture of that look and not a critic target; the record of the test is `research/motion-test/README.md`. '
     '`PLAN.md` calls these his picks, and says that `references/approved/` stays as it is until he says a picture is approved (the Readings of the section of about 12:50 PM, Nov 28). The rule of the folder is a PROPOSAL of Project Planner and his to change: approved is a picture his words name by its id as his pick or favourite, or a group of pictures his words say look good, great or right. Project Planner laid the folder on Dec 2, 2026, by that rule (`references/approved/README.md`). Every file below is in `references/approved/`.'%(len(rows),c['Round 3'],c['Round 4']))
def how():
    return ('run `sha256sum -c MANIFEST.sha256` inside `references/approved/`; every line must end in `OK`, and there are %d lines. `references/approved/keys.json` lists every key with its file, and `keys` in config holds the same keys. The contact sheets show every picture as a thumbnail with its key under it. The Builder does not write in this folder, so a hash that differs is always a fault. If the check fails, the Builder restores `references/approved/` from origin/main once and checks again. It stops only if the folder still differs, with exactly: `BLOCKED: the reference images are not approved.` The fault and the restore are logged in `kit/PROGRESS.md`.'%len(manifest))
def more():
    return ('- A sheet with more than one figure: on `KN1-1` and on the seven mounts of Round 3 one figure is approved and the others on the sheet are not; what each row shows says which, and `references/approved/README.md` has the table. A strip of Round 4 is here as its moments, one file each, with keys that end in `_m1`, `_m2` and so on.\n'
     '- Where two approved pictures show two ways of one thing, the plan says which is built (for the danger marks, ways A and B of `FX6`: LR17 and `game-plan/ENEMIES-behaviours.md`), and it is Brandon\'s to change; neither picture is a fault of the other. The same holds for the second ideas for Frost and Holy on `MU10`: which picture a stage uses is the plan\'s to say (`game-plan/GAME-PLAN-systems.md`, section 7).\n'
     '- Cautions on single pictures (readings of the helper that compiled the list, not his words) are in `references/approved/README.md`, Cautions. Two matter at every screen: the screens `UI2-1`, `UI3-1`, `UI5-1`, `UI6-2`, `UI8-1` and `UI8-2` were drawn before he named `UI17-1`, so they give the arrangement and the art and `UI17-1` gives the interface kit; and the words and numbers on every picture are placeholders, since every word a player reads is set by code.')
def approved_04():
    out=['### The approved pictures','',
     'His words on each group, and the keys they cover. The file of each key, what each shows and how the folder is checked: `kit/06-ASSETS.md`, The approved images. `PLAN.md` calls these his picks; the rule by which they stand in `references/approved/` is a PROPOSAL of Project Planner (`kit/06-ASSETS.md`).','',
     'In this table the square brackets also name the keys a group covers. Where `PLAN.md` names no code, the keys are the reading of Project Planner of Dec 2, 2026 (`references/approved/README.md`, The rule), and Brandon\'s to change.','',
     '| What | Keys | His words | Said |','| --- | --- | --- | --- |']
    for (pl,q),rs in G.items():
        name,rd,keys=READ.get((pl,rs[0]['key']),('?','',None))
        if keys is None: keys=', '.join('`%s`'%r['key']+(' (to confirm)' if r['key']=='MO1-1' else '') for r in rs)
        out.append('| %s (%d) | %s | "%s"%s | %s |'%(name,len(rs),keys,q,(' '+rd if rd else ''),said(rs[0]['date'])))
    out+=['',
     '- %d pictures in all. Nothing of Rounds 5, 6 and 7 is approved.'%len(rows),
     '- The working pictures (every picture of Rounds 5, 6 and 7, everything of Rounds 1 to 4 that he did not name, the interface kit and the composed screens) are what a part is built from. They are shown to him in statuses and at the play reviews and are not critic targets until he approves them. Where a working picture and an approved picture of the same thing differ in look, the approved one wins (`kit/06-ASSETS.md`, Generated and working pictures).',
     '- The settled differences are his alone. There are %d, each in his words in `kit/06-ASSETS.md`, Settled differences, by its id in config: `title`, `phone-boss-bar`, `main-menu`, `danger-marks-filled`, `which-attacks-get-a-mark`, `achievements`, `round3-effects`, `mutation-names`. On those points his words hold and the picture is not copied.'%SETTLED_N,
     '- The rejected directions are under Never, below.']
    return '\n'.join(out)
def rejected_line():
    return 'The pictures of those directions stay in `references/drafts/` as the record: `FX1`, `FX2` and `FX3` of Round 3, `MU1` to `MU4`, `UI6-1`, `UI4-2`, `UI1-1` and `UI1-2` each by itself, `UI5-4` (the reading of the menu he asked to have made again; the other reading is `UI5-2`), `LA9`, and the Blender test under `research/blender/`. None is passed in as a look reference and none is a critic target. The list in his words with dates is also `references/approved/REJECTED.tsv`.'
def fill(t):
    for k,f in (('{{APPROVED_INTRO}}',intro),('{{APPROVED_TABLES}}',lambda: approved_06()+'\n\n'+more()),('{{HOW_CHECKED}}',how),('{{REJECTED_LINE}}',rejected_line),('{{APPROVED_04}}',approved_04)):
        if k in t: t=t.replace(k,f())
    return t
if __name__=='__main__':
    print('rows',len(rows),'groups',len(G),'settled',SETTLED_N,'rejected',len(rej),'counts',dict(counts()))
    print('faults',len(faults)); [print(' ',f) for f in faults]
