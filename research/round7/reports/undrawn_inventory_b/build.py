import json,re,collections
R='/home/user/workspace/tdr_r6/'; D='/home/user/workspace/dk_decisions/round7/undrawn_inventory_b/'
t5=json.load(open(D+'r5_tiles.json')); s6=json.load(open(D+'r6_status.json'))
r6=s6['r6']; fol=collections.defaultdict(set)
for k,v in s6['follows'].items():
    if k=='new': continue
    base=re.match(r'[A-Z-]+\d+(-\d+)?',k).group(0)
    fol[base].update(v)
WAIT={'AT24-2','AT31-3','AT42-2','AT43-1','AT43-3','AT60-3','AT74-3','AT75-3','AT76-3','AT82-3','AT83-3','AT92-1','LB5-3','LB7-2','LB7-3','LB8-3','SC7-1','SC8-1'}
def st(code):
    """state, code string, note for a drawn tile"""
    if code in WAIT: return 'W',code,'Round 5 picture stands; waits on his pick of a body Round 6 draws again (SHEETS-PLAN s11, Not drawn in Round 6; LR104)'
    n=set(fol.get(code,()))
    if '-' not in code:  # sheet level
        for k,v in fol.items():
            if k.split('-')[0]==code: n|=v
    if not n: return 'D',code,''
    ss=[r6.get(x,'pending') for x in sorted(n)]
    c=code+' > '+','.join(sorted(n))
    if 'fault' in ss: return 'F',c,'Round 6 picture shown with a fault (LANDED.json)'
    if 'pending' in ss: return 'D',c,'Round 6 entry not landed at the ninth landing (fe0717e); Round 5 picture is the only one'
    return 'D',c,'Round 6 fix landed, pass'
out=[]
def add(kind,thing,src,state,code='',enough='',note=''):
    out.append(dict(kind=kind,thing=thing,plan_file_and_heading=src,state=state,code_if_drawn=code,enough_to_draw=enough,note=note))
def addc(kind,thing,src,code,pick=None,note=''):
    s,c,n=st(code)
    if pick and s=='D' and c==code: s='P'; n=pick
    elif pick: n=(n+'; earlier pick: '+pick).strip('; ')
    add(kind,thing,src,s,c,'', (note+' '+n).strip())
QEN='PLAN.md, Brandon\'s words of about 12:50 PM MT, Nov 28, 2026: "All the enemies look really good, as well as the land areas"'
QLA78='PLAN.md, Brandon\'s words of about 5:20 PM MT, Nov 28, 2026: "UI17-1, m014-2 can we do LA7 and LA8?"'
LANDS=['Borderland Keep','Blackwood Weald','Blighted Mire','Scorched Wastes','Frostpeak Pass','Ashen Citadel','Gloaming Glade','Highdawn Terrace']
OLD={'Brazen Eye-Wheel':'Sun-Wheel','Armillary Countess':'Lady of the Ring','Hob Horse-Thief':'Gilded Hob-King','Gorget Moth':'Dusk Moth','Chime Caller':'Seraph of the Choir','Gold-Seam Titan':'Colossus of the Gate','Smoke-Chain Bearer':'Thurifer','Giant Brazen Eye-Wheel':'Giant Sun-Wheel'}
def find(name,prefix='EN',extra=''):
    for nm in (name,OLD.get(name,name)):
        for k,v in t5.items():
            if k.startswith(prefix) and v.get('desc','').startswith(nm+extra): return k
    return None
# ---------- LANDS
ARENA=['the sunlit ward inside the broken gate','the moonlit shrine clearing','the submerged causeway','the wind-scoured temple court','the open snow saddle','the basalt furnace yard','the standing-stone clearing (as the LA7 picture)','the open marble below the entrance steps (as the LA8 picture)']
WALL=['PR12-1','PR12-2','PR12-3','PR12-4','PR12-5','PR12-6','PR9-1','PR9-2']
for i,l in enumerate(LANDS):
    n=i+1; la='LA%d'%n
    add('land',f'{l}: floor ({la})','references/SHEETS-PLAN.md s4 Landscapes / s9','P',la,'',QEN if n<=6 else QLA78)
    pr='PR%d'%n
    if n<=6: add('land',f'{l}: props and decals ({pr})','references/SHEETS-PLAN.md s4 Implied Sets','D',pr,'','Round 3 sheet. PLAN.md, 12:50 PM MT Nov 28 section: props PR1 to PR6 "Not said in this message, and left as they are"')
    else: addc('land',f'{l}: props and decals ({pr})','references/SHEETS-PLAN.md s10 Group 2',pr)
    addc('land',f'{l}: arena wall',f'game-plan/ENEMIES-bosses.md, 4.{n} (Arena wall) and The arena ring',WALL[i])
    add('land',f"{l}: the lord's arena place ({ARENA[i]})",f'game-plan/ENEMIES-lords.md, lord of land {n}, Arena line; LEAD-RULINGS LR101','N' if n<=6 else 'D','' if n<=6 else la,'no' if n<=6 else '',
        ('One sentence in the Arena line only. LR101: no separate arena floor; "listed for Brandon, not drawn on Project Planner\'s word". PLAN.md does not carry that item (MEASURED: no line with the word arena).' if n<=6 else 'The Arena line says MEASURED from the land picture, so the land picture is the place.'))
    add('land',f'{l}: level-ten look','game-plan/GAME-PLAN-systems.md, How the ten levels differ; BALANCE-feel.md, Endless vs bounded map','N','','no','The plan names no separate look for level 10: it is an Open Field on the land floor with the lord ring. Nothing to draw beyond the arena place above unless a look is written.')
    add('land',f'{l}: Walled Courtyard pieces (outer wall, 8 pillars, 4 barred escape gates), levels 3, 6, 9','game-plan/GAME-PLAN-systems.md, How the ten levels differ; BALANCE-feel.md, Endless vs bounded map (LR71, LR91)','N','','no','Sizes and places are given (36 L square, pillar 0.55 L radius, gate 2.0 L); no look is written for this land. No sheet in SHEETS-PLAN s4, s9, s10 or s11 orders it (MEASURED by grep).' + (' PR1 holds a pillar and a broken wall as loose props.' if n==1 else ''))
    add('land',f'{l}: Bridge pieces (two side walls or rails, 2 barred escape gates), levels 5, 8','game-plan/GAME-PLAN-systems.md, How the ten levels differ; BALANCE-feel.md, Endless vs bounded map','N','','no','Width 22 L is given; no look is written. No sheet orders it.')
    add('land',f'{l}: hazards','game-plan/ENEMIES-behaviours.md, What changes from one land to the next','D' if n>1 else 'N','see attack rows' if n>1 else '','' if n>1 else 'no','The plan names no standing floor hazard for any land; the only land-made danger is the land rule (lands 2 to 8), listed under attacks and screens (UI54). Land 1 has none by design.' )
    if n in (7,8): addc('land',f'{l}: finished view (SC{n})','references/SHEETS-PLAN.md s10 Group 2','SC%d-1'%n)
    else: add('land',f'{l}: finished view (SC{n})','references/SHEETS-PLAN.md s4 Implied Sets','P','SC%d'%n,'','PLAN.md, 12:50 PM MT Nov 28, 2026: "The first views look really good" [first views = finished views]. Shows the old effects and marks (SHEETS-PLAN s9, Not drawn again in Round 4).')
# ---------- REGULARS
ros=open(R+'game-plan/ENEMIES-rosters.md').read().split('\n')
regs=[];elites=[];land=0
for i,ln in enumerate(ros):
    m=re.match(r'^## Land (\d)',ln)
    if m: land=int(m.group(1))
    m=re.match(r'^#### (\d+)\. (.*)',ln)
    if m:
        nm=m.group(2); role=re.search(r'Behaviour: ([^|]+)',ros[i+1]); role=role.group(1).strip() if role else ''
        if 'Named Elite' in nm: elites.append((land,nm.split(' (')[0],i+1))
        else: regs.append((land,nm,role,i+1))
BASE={1:('EN1','EN2'),2:('EN12','EN13'),3:('EN14','EN15'),4:('EN16','EN17'),5:('EN18','EN19'),6:('EN20','EN21'),7:('EN30','EN31'),8:('EN36','EN37')}
TOUGH={1:('EN7','EN8'),2:('EN78','EN79'),3:('EN80','EN81'),4:('EN82','EN83'),5:('EN84','EN85'),6:('EN86','EN87'),7:('EN88','EN89'),8:('EN90','EN91')}
ELITEFORM={'Ogre-Knight':'EN11-1','Brigand Crossbowman':'EN11-2','Siege Sapper':'EN11-3','Battering Rammer':'EN11-4','Boar Raider':'EN27-1','Gargoyle Hound':'EN27-2','Warhorn Herald':'EN27-3','Rookery Gargoyle':'EN27-4','Bramble Pod':'EN43-1','Coven Hexer':'EN43-2','Root Creeper':'EN43-3','Ring-Weaver':'EN43-4'}
SLOT={2:['Briar Thrall','Dire Wolf','Barkskin Treant','Thorn Archer'],3:['Bog Drowned','Marsh Leech','Mire Troll','Venom Toad'],4:['Sand Skitterer','Jackal Raider','Sandstone Golem','Sun-Cult Archer'],5:['Frost Draugr','Snow Stalker','Icebound Huskarl','Rime Javelineer'],6:['Ash Thrall','Hellhound','Obsidian Knight','Cinder Acolyte'],7:['Redcap Cutthroat','Gloam Hound','Blackthorn Knight',"Will-o'-Wisp"],8:['Marble Acolyte','Brazen Eye-Wheel','Marble Praetor','Choir Cantor'],1:['Boar Raider','Gargoyle Hound','Ogre-Knight','Brigand Crossbowman']}
cnt=collections.Counter(); regcode={}
for land,nm,role,line in regs:
    cnt[land]+=1; k=cnt[land]; sh=BASE[land][0 if k<=5 else 1]; code=f'{sh}-{k if k<=5 else k-5}'; regcode[nm]=code
    src=f'game-plan/ENEMIES-rosters.md, Land {land}, {nm}'
    if land<=6: add('regular enemy',f'{nm} ({LANDS[land-1]}, {role})',src,'P',code,'',QEN)
    else: addc('regular enemy',f'{nm} ({LANDS[land-1]}, {role})',src,code)
    tc=f'{TOUGH[land][0 if k<=5 else 1]}-{k if k<=5 else k-5}' if land==1 else find(nm,extra=', tougher')
    if land==1: add('regular enemy, tougher form',f'{nm}, tougher form from level 6',src,'P',tc,'',QEN)
    else: addc('regular enemy, tougher form',f'{nm}, tougher form from level 6',src,tc)
    if nm in ELITEFORM:
        ec=ELITEFORM[nm]
        if ec.startswith('EN43'): addc('regular enemy, elite form',f'{nm}, elite form',src+'; SHEETS-PLAN s10 EN43',ec)
        else: add('regular enemy, elite form',f'{nm}, elite form','references/SHEETS-PLAN.md s4 EN11, EN27','P',ec,'',QEN)
    elif nm in SLOT[land]:
        add('regular enemy, elite form',f'{nm}, elite form (clock slot {"ABCD"[SLOT[land].index(nm)]})','game-plan/ENEMIES-behaviours.md, Boss boundaries and elite cadence, Body per clock slot (D37)','N','','yes','The rule is drawn (EN11, EN27: the regular made heavier, thin steady gold rim, LR70) and the body is drawn; this elite body is not.')
# ---------- NAMED ELITES
EL={1:('EN3-1','EN3-2'),2:('EN22-1','EN22-2'),3:('EN23-1','EN23-2'),4:('EN24-1','EN24-2'),5:('EN25-1','EN25-2'),6:('EN26-1','EN26-2'),7:('EN32-1','EN32-2'),8:('EN38-1','EN38-2')}
ec=collections.Counter(); elcode={}
VET=['EN92-%d'%i for i in range(1,7)]+['EN93-%d'%i for i in range(1,7)]+['EN94-%d'%i for i in range(1,5)]
for j,(land,nm,line) in enumerate(elites):
    ec[land]+=1; code=EL[land][ec[land]-1]; elcode[nm]=code
    src=f'game-plan/ENEMIES-rosters.md, Land {land}, Named elites; game-plan/ENEMIES-elites.md, {nm}'
    if land<=6: add('named elite',f'{nm} ({LANDS[land-1]})',src,'P',code,'',QEN)
    else: addc('named elite',f'{nm} ({LANDS[land-1]})',src,code)
    addc('named elite, veteran',f'{nm}, veteran trim from level 6',src,VET[j])
# ---------- BOSSES AND GIANTS
bos=open(R+'game-plan/ENEMIES-bosses.md').read().split('\n')
land=0; bosses=[]; giants=[]
for ln in bos[685:824]:
    m=re.match(r'^### 4\.(\d) ',ln)
    if m: land=int(m.group(1))
    m=re.match(r'^\| (Breaker|Marksman|Bombardier|Skylord|Warlord|Runner) \| ([^|]+) \| ([^|]+) \|',ln)
    if m: bosses.append((land,m.group(1),m.group(2).replace(' (WN)','').strip(),m.group(3).strip()))
    m=re.match(r'^Giants: ([^.(]+)',ln)
    if m: giants+= [(land,g.strip()) for g in m.group(1).split(',')]
ROLES=['Breaker','Marksman','Bombardier','Skylord','Warlord','Runner']
bosscode={}; strongcode={}
for land,role,nm,pic in bosses:
    r=ROLES.index(role)
    if land==1: code=pic; sc=('EN9-%d'%(r+1)) if r<3 else ('EN10-%d'%(r-2))
    else:
        code=pic if pic.startswith('EN') else find(nm)
        sc=find(nm,extra=', stronger')
    bosscode[nm]=code; strongcode[nm]=sc
    src=f'game-plan/ENEMIES-bosses.md, 4.{land}; game-plan/boss-cards/LA{land}'
    if code and not code in t5: add('boss',f'{nm} ({LANDS[land-1]}, {role})',src,'P',code,'',QEN)
    elif code: addc('boss',f'{nm} ({LANDS[land-1]}, {role})',src,code)
    else: add('boss',f'{nm} ({LANDS[land-1]}, {role})',src,'N','','yes','no tile found by name')
    if land==1: add('boss, stronger form',f'{nm}, stronger form',src,'P',sc,'',QEN)
    else: addc('boss, stronger form',f'{nm}, stronger form',src,sc)
giantcode={}
for land,nm in giants:
    nm=nm.strip()
    if land==1: code={'Giant Boar Raider':'EN3-3','Giant Gargoyle Hound':'EN3-4','Giant Battering Rammer':'EN3-5'}[nm]; giantcode[nm]=code; add('giant',f'{nm} ({LANDS[0]})','game-plan/ENEMIES-bosses.md, 3 and 4.1','P',code,'',QEN)
    else:
        code=find(nm); giantcode[nm]=code
        if code: addc('giant',f'{nm} ({LANDS[land-1]})',f'game-plan/ENEMIES-bosses.md, 3 and 4.{land}',code)
        else: add('giant',f'{nm} ({LANDS[land-1]})',f'game-plan/ENEMIES-bosses.md, 3 and 4.{land}','N','','yes','no tile found by name')
# ---------- LORDS
LORDS=['Castellan Vane','The Horned Warden','The Drowned Baron','Pharaoh of Dust','The Winter Sovereign','The Ashen Monarch','The Gloaming Queen','The Dawn Archon']
PH=[('EN6-1','EN6-2','EN6-3'),('EN22-4','EN59-1','EN59-2'),('EN23-4','EN60-1','EN60-2'),('EN24-4','EN61-1','EN61-2'),('EN25-4','EN62-1','EN62-2'),('EN26-4','EN63-1','EN63-2'),('EN35-1','EN35-2','EN35-3'),('EN41-1','EN41-2','EN41-3')]
for i,l in enumerate(LORDS):
    src=f'game-plan/ENEMIES-lords.md, {LANDS[i]}: {l}'
    for p in range(3):
        code=PH[i][p]
        if code in t5: addc('lord phase',f'{l}, phase {"I"*(p+1)}',src,code)
        else: add('lord phase',f'{l}, phase {"I"*(p+1)}',src,'P',code,'',QEN+('. EN6 holds all three phases.' if i==0 else ''))
        lb=f'LB{i+1}-{p+1}'
        s,c,n=st(lb)
        add('lord back view',f'{l}, phase {"I"*(p+1)}, from behind',src+'; What is to be drawn, Back-view size check and crosswalk',s,c,'',(n+' Body reference only; working code of the reference chat (Round 5 README).').strip())
json.dump(dict(regs=regs,elites=elites,bosses=bosses,giants=giants,regcode=regcode,elcode=elcode,bosscode=bosscode,strongcode=strongcode,giantcode=giantcode),open(D+'bodies.json','w'))
json.dump(out,open(D+'part1.json','w'))
print(len(out),collections.Counter((o['kind'],o['state']) for o in out))
print([o['thing'] for o in out if o['state']=='N' and o['kind'] in('boss','giant')])
