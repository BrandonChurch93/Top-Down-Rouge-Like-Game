import json,re,collections
exec(open('build.py').read().split('# ---------- LANDS')[0])
LORDS=['Castellan Vane','The Horned Warden','The Drowned Baron','Pharaoh of Dust','The Winter Sovereign','The Ashen Monarch','The Gloaming Queen','The Dawn Archon']
b=json.load(open(D+'bodies.json')); out=json.load(open(D+'part1.json'))
QFX='PLAN.md, Brandon\'s words of about 5:20 PM MT, Nov 28, 2026: "All the new effects, mutations look great to me"'
# ---------- extra land props
PRN={'PR10':'Falling block (Battlement Gargoyle)','PR11':'Ogre shuffle dust','PR13':'Neutral graft seam and other Weald boss props','PR14':'Neutral hole and other Mire boss props','PR15':'Sun-mirror arena props and other Wastes boss props','PR16':'Ettin blind-side arc and other Frostpeak boss props','PR17':'Basalt step plates and other Citadel boss props','PR18':'Planted spiral stone and other Glade boss props','PR19':"Courtier's exit hoof-mark and other Glade boss props",'PR20':'Dawn Compass floor inlay and other Terrace props','PR21':'Statue head and other Terrace boss props'}
for k,n in PRN.items(): addc('boss and lord props',f'{n} ({k}, whole sheet)','references/SHEETS-PLAN.md s10 Group 2; game-plan/boss-cards',k)
# ---------- ATTACKS drawn
drawn_bodies=collections.Counter()
for k,v in t5.items():
    if not k.startswith('AT'): continue
    body=re.sub(r'\s*\(.*','',v.get('body','')).strip(); drawn_bodies[body]+=1
    s,c,n=st(k)
    add('attack strip',f"{v.get('card','')} on {body or 'shared'}",re.sub('`','',v.get('src','') or 'references/SHEETS-PLAN.md s10 Group 4'),s,c,'',(f"{v.get('kind','')} strip, {v.get('moments','?')} moments. "+n).strip())
# ---------- ATTACKS not drawn
ROLECARD={}
for land,nm,role,line in b['regs']:
    if land==1: 
        if nm not in drawn_bodies: add('attack, no strip',f'{nm}: {role} card poses','game-plan/ENEMIES-behaviours.md, '+role,'N','','yes','no AT tile names this body')
        continue
    if nm in drawn_bodies or OLD.get(nm,nm) in drawn_bodies:
        add('attack, no strip',f'{nm} ({LANDS[land-1]}): {role} card poses other than the one strip drawn on this body','game-plan/ENEMIES-rosters.md, Land %d, %s, Attack on this body'%(land,nm),'N','','yes','This body has a strip (see attack strip rows); it shows one card or the land rule only. SHEETS-PLAN s10, Not drawn in Round 5: the build paints the rest from the card.') if False else None
    else:
        add('attack, no strip',f'{nm} ({LANDS[land-1]}): {role} card on this body','game-plan/ENEMIES-rosters.md, Land %d, %s, Attack on this body; game-plan/ENEMIES-behaviours.md, %s'%(land,nm,role),'N','','yes','By design. SHEETS-PLAN s10, Not drawn in Round 5: "The key poses of every attack on every body of lands 2 to 8... the build paints them from the card". The roster line describes wind-up, strike and recovery on this body.')
for land,role,nm,pic in b['bosses']:
    if land==1: continue
    add('attack, no strip',f'{nm} ({LANDS[land-1]}, {role}): kit moves 1 to 3, the kit counter or escape, and entry, rest, opening, flinch, death',f'game-plan/boss-cards/LA{land}, {nm}; game-plan/ENEMIES-bosses.md, 2 The six kits and 6 Attack sheets','N','','yes','Only the signature (AT30 to AT49) and the stronger form\'s fourth move (AT70 to AT83) are drawn on this body. The kit moves are drawn once, on the Keep body of the same role (AT10 to AT17, AT84, AT85).')
for land,nm in b['giants']:
    if land==1: continue
    inh='' if nm=='Giant Barkskin Treant' else 'inherited move at giant size, and '
    add('attack, no strip',f'{nm} ({LANDS[land-1]}): {inh}entry, rest, opening, flinch, death','game-plan/ENEMIES-bosses.md, 3 The giants','N','','yes','The added giant attack is drawn on this body. The inherited move is drawn on the Keep giants (AT8, AT9-1) and on Giant Barkskin Treant (AT9-3); entry to death only on the Keep giants (AT86).')
for l in LORDS[1:]:
    add('attack, no strip',f'{l}: march and stop, K1 to K3','game-plan/ENEMIES-lords.md, March and stop ("Three keys per lord")','N','','yes','Drawn for Castellan Vane only (AT87-1). MEASURED: no Round 5 AT tile names a march for another lord; Round 6 not searched for one.')
add('attack, no strip','All eight lords: plain guard pose set and open exposed pose set for each dual-mode recovery card','game-plan/ENEMIES-lords.md, What is to be drawn','N','','yes','UNKNOWN whether the short strips show both endings; not checked strip by strip.')
add('attack, no strip','All eight lords: attacks seen from behind','game-plan/ENEMIES-lords.md, What is to be drawn, Attacks from behind','N','','no','The plan says none are drawn until the Vane play review answers it (LR188). Back views LB1 to LB8 are body references only.')
add('attack, no strip','Ash fade of the field clearing when a boss falls','game-plan/ENEMIES-bosses.md, 6 What is to be drawn, last paragraph','N','','no','Name only. MEASURED: "ash fade" has 0 hits in SHEETS-PLAN.md and the Round 5 README.')
add('attack, no strip','Elite move of the 28 regular elite bodies of lands 2 to 8 (clock slots A to D)','game-plan/ENEMIES-behaviours.md, Body per clock slot (D37)','N','','yes','The elite move of each role is drawn on a Keep body or one of the four EN43 bodies ("..., elite" strips). These 28 bodies have no body picture either (see regular enemy, elite form).')
# ---------- MARKS
add('danger mark or cue','Round 4 danger marks: bolt, charge line, stampede, airdrop ring, boss shockwave (FX6)','references/SHEETS-PLAN.md s9 FX6','P','FX6','',QFX)
for k,v in t5.items():
    if k.startswith('FX'):
        s,c,n=st(k); add('danger mark or cue',v['desc'].split(' (')[0].rstrip('.')+f' ({k})','references/SHEETS-PLAN.md s10 Group 3; game-plan/ENEMIES-behaviours.md and ENEMIES-bosses.md mark rules',s,c,'',n)
for k in s6['follows'].get('new',[]):
    add('danger mark or cue',f'New Round 6 mark tile {k} (follows no Round 5 tile)','references/SHEETS-PLAN.md s11','F' if r6.get(k)=='fault' else 'D',k,'','Round 6: '+r6.get(k,'pending'))
for pal,nm in (('red_green','Cobalt and Ice'),('blue_yellow','Vermilion and Cream')):
    add('danger mark or cue',f'All danger marks in the {pal} colour set ({nm})','game-plan/GAME-PLAN-settings.md, Three danger-mark colour sets','N','','yes','Four hex colours per set are given. MEASURED: 0 hits for red_green, blue_yellow or danger_mark_palette in SHEETS-PLAN.md, ROUND6-marks.md and the Round 4, 5, 6 READMEs.')
add('danger mark or cue','Edge arrow to a shrine','game-plan/GAME-PLAN-settings.md, Guide arrows row; BALANCE-feel.md line 124 ("map shrines")','N','','no','Name only. The plan defines no shrine a rider can use; shrines appear elsewhere only as props (PR2 moss shrine).')
# ---------- SCREENS
UIN={19:'Run HUD with lord bar',20:'Boss bars, seven states',21:'Level up, five states',22:'Chest, five moments and three Redraw states',23:'Chest peaks 1, 3, 5',24:'Evolution',25:'Fusion',26:'Pause, Leave, End the run',27:'Victory',28:'Defeat, three states',29:'Overlays: Hold to ride, found-weapon banner, Boss warning, Restart confirm',30:'Revive, safety window, Controller lost',31:'Controller focus ring on five modals',32:'Title, four states',33:'Main menu B, four states',34:'Settings: Save and About, import preview, invalid code, delete 1 and 2, storage banner, extra tab',35:'World map',36:'Land view, four states',37:'Upgrades, three states',38:'Loadout, two states',39:'Outfitter',40:'Store, six tabs',41:'Stable',42:'Armoury, two states',43:'Bestiary, six views',44:'Achievements',45:'Four prompts (buy or refund, abandon and others)',46:'Mount won (Giant Boar, Gryphon), fog lifting, ending, credits, open map',47:'Kit swatch',48:'Resume panel, two states',49:'Size check',50:'View size choice: Close, Recommended, Wide',51:'Live lord overlays: phase break, level clear',52:'Evolve or Fuse choice',53:'Teaching: first hand, first chest, first boss warning',54:'Land rules on the run screen, lands 2 to 8'}
SHAPES=[('Computer','computer'),('iPad','iPad'),('Upright phone','upright phone'),('Phone held sideways','sideways phone')]
have=collections.defaultdict(set)
for k,v in t5.items():
    if not k.startswith('UI'): continue
    n=int(k[2:].split('-')[0]); d=v.get('desc','')
    shape=next((s for p,s in SHAPES if d.startswith(p)),'one picture, no shape'); have[n].add(shape)
    kind={19:'HUD',20:'HUD',35:'world map',40:'store',32:'title and icon',46:'ending, credits, mount won'}.get(n,'screen state')
    s,c,note=st(k)
    if n==50: note=(note+' PLAN.md, about 12:24 PM MT Nov 29, 2026: "Pick the Recommended view size for the Round 5 run screens" (a pick of the size, 324; not of this picture).').strip()
    add(kind,f'{UIN.get(n,"UI%d"%n)}: {shape}','references/SHEETS-PLAN.md s10 Group 1, UI%d; game-plan/SCREENS-%s.md'%(n,'run' if n<=31 or n>=48 else 'menus'),s,c,'',note)
for n,why in ((31,'By plan: touch is the default on a phone held upright ("N/A (touch default; shown if paired)").'),(51,'By plan: the computer has "no extra tile".'),(50,'By plan: computer and upright phone stand for the other two.')):
    for p,s in SHAPES:
        if s not in have[n]: add('screen state',f'{UIN[n]}: {s}','references/SHEETS-PLAN.md s10 Group 1, UI%d'%n,'N','','yes',why)
# earlier picks
E1='PLAN.md, about 12:50 PM MT, Nov 28, 2026: '
for kind,thing,code,q in (
 ('HUD','Run HUD, computer (first design)','UI2-1',E1+'"For the hood, my favorite is definitely UI2-1" [hood = HUD]'),
 ('HUD','Run HUD heights, iPad and upright phone','UI18','PLAN.md, about 5:20 PM MT, Nov 28, 2026: "Both the heights look good to me"'),
 ('screen state','Level up, computer (first design)','UI3-1',E1+'"For the level up screen, I like UI3-1"'),
 ('screen state','Base menu flow (first design)','UI5-1',E1+'"For the base menu the first option UI5-1 definitely looks the best"'),
 ('screen state','Loadout (first design)','UI6-2',E1+'"The load out screen looks great"'),
 ('screen state','Stable, cosmetics and outfitter (first design)','UI8',E1+'"Stable cosmetics, and outfitter look really good"'),
 ('title and icon','App icon','UI9-4 > UI55-1','PLAN.md, about 2:33 PM MT, Nov 28, 2026: "UI9-4 is my pick for the icon". Round 6 UI55-1 is the square export: '+r6.get('UI55-1','pending')),
 ('world map','World map idea A, computer','UI12-1','PLAN.md, about 5:20 PM MT, Nov 28, 2026: "For the world map ideas UI12-1 world map idea a is my favorite. I like that the levels you haven\'t unlocked yet are in fog"'),
 ('screen state','Treasure screens','UI13','PLAN.md, about 5:20 PM MT, Nov 28, 2026: "The new treasure screens look great and the evolve cards"'),
 ('screen state','Evolve cards','UI14','PLAN.md, about 5:20 PM MT, Nov 28, 2026: "The new treasure screens look great and the evolve cards"'),
 ('screen state','Screen kit (frames, buttons, lettering)','UI17-1','PLAN.md, about 5:20 PM MT, Nov 28, 2026: "UI17-1, m014-2 can we do LA7 and LA8?"')):
    add(kind,thing,'PLAN.md; references/SHEETS-PLAN.md s4, s9','P',code,'',q)
add('store','Store layout (Round 4 ideas)','PLAN.md; references/SHEETS-PLAN.md s9','D','UI40 follows layout B','','Not a pick. PLAN.md, about 5:20 PM MT, Nov 28, 2026: "For the store, I might prefer a layout B".')
S='game-plan/GAME-PLAN-settings.md, the settings table; game-plan/GAME-PLAN-text.md, Settings'
for g in ('Sound','Danger Marks','Controls (with Remap keys)','Gameplay'):
    add('screen state',f'Settings, {g} group page: all four shapes',S,'N','','yes','UI34 orders the Save and About page and the save flows only (SHEETS-PLAN line 997). Every row and its words are in the settings and text files. MEASURED: "Remap" has 0 hits in SHEETS-PLAN.md.')
add('screen state','Settings, Display group page: upright phone and computer',S,'N','','yes','A Display pane shows in UI34 m6 (Round 6 UI69-2 names it on iPad). UNKNOWN whether the other shapes show the whole group; pictures not opened.')
add('screen state','Empty states: "No weapons revealed yet." (Armoury) and "No saved run."','game-plan/GAME-PLAN-text.md; game-plan/SCREENS-menus.md','N','','yes','MEASURED: neither line has a hit in SHEETS-PLAN.md or the Round 5 README. The words and the screen exist.')
add('screen state','Locked tooltip','game-plan/GAME-PLAN-systems.md, 11 Every screen; game-plan/SCREENS-menus.md','N','','no','MEASURED: 0 hits in SHEETS-PLAN.md and the Round 5 README. UNKNOWN whether a drawn screen shows one in passing.')
add('ending, credits, mount won','Mount won screen for each mount other than Giant Boar and Gryphon','game-plan/SCREENS-menus.md, Mount won; references/SHEETS-PLAN.md s10 UI46','N','','yes','Same layout with another painting; needs that mount\'s picture (the other half of this check).')
add('ending, credits, mount won','Ending words','PLAN.md, Open, for Brandon (LR103)','W','UI46 m4','','The picture is drawn; the words are his to give.')
add('ending, credits, mount won','Credits names','PLAN.md, Open, for Brandon (LR103)','W','UI46 m5','','The picture is drawn; the names are his to give.')
add('title and icon','Title lettering DUSK KNIGHT','PLAN.md, Open, for Brandon','W','UI32 > UI67','','Drawn in the UI17-1 header lettering; the lettering is open for him.')
add('store-page pictures','Store-page logo','game-plan/GAME-PLAN-systems.md line 624 ("a separate logo is made for the store page"); PLAN.md, Open','N','','no','Name only. The plan names no store screenshots or feature picture.')
for o in out:
    if o['state']!='N': o['enough_to_draw']=''
    if o['state']=='P':
        cs=re.findall(r'[A-Z]+\d+(?:-\d+)?',o['code_if_drawn'].split(' > ')[0])
        ex=set()
        for c0 in cs:
            for k,v in fol.items():
                if k==c0 or k.split('-')[0]==c0: ex|=set(v)
        ex-=set(re.findall(r'[A-Z]+\d+-\d+',o['code_if_drawn']))
        if ex:
            o['code_if_drawn']+=' > '+','.join(sorted(ex))
            o['note']+=' Round 6 follow-up (Project Planner\'s proposal, not his pick): '+', '.join(f"{x} {r6.get(x,'pending')}" for x in sorted(ex))+'.'
with open(D+'inventory.jsonl','w') as f:
    for o in out: f.write(json.dumps(o,ensure_ascii=False)+'\n')
kinds=[]; 
for o in out:
    if o['kind'] not in kinds: kinds.append(o['kind'])
c=collections.Counter((o['kind'],o['state']) for o in out)
lines=['| Kind | P | D | F | W | N | All |','|---|---|---|---|---|---|---|']
for k in kinds:
    r=[c[(k,s)] for s in 'PDFWN']; lines.append(f'| {k} | '+' | '.join(map(str,r))+f' | {sum(r)} |')
tot=[sum(c[(k,s)] for k in kinds) for s in 'PDFWN']; lines.append('| All | '+' | '.join(map(str,tot))+f' | {sum(tot)} |')
open(D+'counts.md','w').write('\n'.join(lines)+'\n'); print('\n'.join(lines))
ny=sum(1 for o in out if o['state']=='N' and o['enough_to_draw']=='yes'); print('N yes',ny,'N no',tot[4]-ny)
print('pending-note D:',sum(1 for o in out if 'not landed' in o['note']))
for o in out:
    if o['state']=='N' and o['kind'] not in('land','regular enemy, elite form') and not o['thing'].startswith(tuple(LANDS)) : pass
print([o['thing'] for o in out if o['state']=='N' and o['kind']=='attack, no strip' and 'card on this body' in o['thing']].__len__())
print([o['thing'] for o in out if o['kind']=='attack, no strip' and 'card poses' in o['thing']])
print([o['thing'][:50] for o in out if o['state']=='F' and o['kind'] in ('regular enemy','lord phase','giant','lord back view','land')])
