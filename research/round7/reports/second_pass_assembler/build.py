import json,re,glob,collections,os
R='/home/user/workspace/dk_decisions/round7'; O=R+'/second_pass_assembler'
d=json.load(open(O+'/LANDED_fe0717e.json')); P=d['pictures']
fl={p['pic']:p for p in P if p.get('shown') and p['verdict']=='fault'}
ENT=json.load(open('/home/user/workspace/tdr_r6/references/ROUND6-ENTRIES.json'))
dev={}
for e in ENT:
    if e['group']=='screens': dev[e['new']]=e['device']
def rd(path):
    out={}
    L=open(path).read().split('\n'); on=False
    for i,l in enumerate(L):
        if l.startswith('## '): on=l.startswith('## Faults shown at terminal review'); continue
        if on and l.startswith('- '):
            m=re.match(r'- (\S+?)(?: take (\d+))?: (.*)',l)
            if m: out[m.group(1)]=(i+1,int(m.group(2) or 1),m.group(3))
    return out
r9=rd('/tmp/r6_README_9.md'); r8=rd('/home/user/workspace/r6_drafts/references/drafts/round-6/README.md')
norm=lambda p: re.sub(r'\s+take\s+\d+$','',p).strip()
srcs=['faults_bodies_a','faults_bodies_b','faults_bodies_c','faults_plates','faults_screens_a','faults_screens_b','faults_strips_a','faults_strips_b']
rows=[];per={}
for s in srcs:
    n=0
    for l in open(f'{R}/{s}/faults.jsonl'):
        if l.strip(): r=json.loads(l); r['source']=s; rows.append(r); n+=1
    per[s]=n
# ---- routing table: pic -> (route, step, ruled, method, after, new_next, question, flag)
T={}
def S(pics,route,step,ruled=None,method=None,after=None,nxt=None,q=None,flag=None):
    for p in pics.split(): T[p]=dict(route=route,step=step,ruled=ruled,method=method,after=after or [],nxt=nxt,q=q,flag=flag)
# bodies a
S('EN96-1','code','tone',q='Q3',method='M1',flag='CONTRADICTION: faults_bodies_c (EN140-4 row) proposes a different step for this same picture: stretch the bottom third sideways x1.2, or change the 23 px line.')
S('EN99-1','draw','prop',q='Q2',method='M1, M4',flag='Way named: the stone alone as a prop cut-out (not the whole body a third time), scaled and pasted by code. The same slab is wanted by EN126-1 and AT136-1: one prop should serve all.')
S('EN99-1_plate1','code','replate',after=['EN99-1'],q='Q2')
S('EN100-1','rescore','test',after=['EN100-2'],q='Q10')
S('EN100-2','code','scale',method='M1')
S('EN101-1','rescore','test',q='Q10')
S('EN102-3','rescore','test',q='Q10')
S('EN104-1','code','geometry',method='M1')
S('EN106-1','code','string',method='M1, M4',q='Q9',flag='M4: the triage asks for a third edit (remove the bowstring) after two edits failed. faults_bodies_b (EN117-1, EN112-1) does the same job by code. CONTRADICTION on string width: 3 px here, 1.5 game px there.')
S('EN106-2','code','tone',q='Q10',method='M1')
S('EN108-1','rescore','test',q='Q1')
S('EN109-1','draw','edit-part',method='M4',q='Q9',flag='M4: the triage asks for a third edit (salt crust on boots, belt, helm, pole) after two edits failed; M4 needs a different way (other pass-ins, or the tone step by code alone).')
S('EN110-1','code','paste-part',method='M1')
S('EN110-2','code','swap-take',q='Q10',method='M2',flag='Take 2 scored 0.4469 against 0.45: a tie needs the written tolerance of M2.')
# bodies b
S('EN112-1','code','string',method='M1')
S('EN113-1 EN114-3','rescore','test',q='Q1')
S('EN116-1','draw','edit-outline',method='M4',flag='Way named: an edit of take 1 with a by-code black outline passed in (the two failed takes were draw again).')
S('EN117-1','entry','string',after=['EN106-1'],method='M3',q='Q11')
S('EN119-1','rescore','test',after=['EN108-1'],method='M3',q='Q10')
S('EN120-2','code','scale',after=['EN110-1'],method='M1, M3')
S('EN122-1','code','geometry',method='M1')
S('EN122-2','code','string',after=['EN112-1'],method='M1, M3')
S('EN126-1','code','paste-part',after=['EN99-1'],method='M1, M3',q='Q2')
S('EN126-2','code','string',method='M1')
S('EN127-2','code','composite',method='M1')
S('EN129-1','rescore','test',q='Q10')
# bodies c
S('EN136-2','code','recolour',method='M1')
S('EN140-4','code','recolour',after=['EN96-1'],method='M1, M3',q='Q3')
S('EN142-1','entry','recolour',after=['EN101-1'],method='M3',q='Q11')
S('EN144-2 EN144-3 EN145-1 EN145-2 EN145-3 EN145-4 EN145-5 EN146-3','code','paste-part',method='M1, M2',q='Q10')
S('EN146-1','rescore','test',q='Q10',method='M2')
S('EN146-4','entry','paste-part',q='Q4')
S('LB10-2','rescore','test',q='Q10')
S('MO16-1','brandon','pick',ruled='LR225',nxt='LR225: 0.3995 against 0.400 is a tie (0.395 to 0.405, judged by eye). No further take. Brandon picks between MO16-1 and the retained MO15-1.')
# plates
S('PL-PR15 PL-PR15_plate1 PL-PR17 PL-PR17_plate1 PL-PR20 PL-PR20_plate1','draw','cue',method='M6',flag='Way named: the cue drawn again in a new shape (no flat filled floor shape, closed loop, apex or glow), then re-plated by code; the two failed takes were by-code fades of Round 5 cut-outs.')
S('PL-PR19 PL-PR19_plate1','code','cue',method='M6',q='Q8')
S('PL-PR21 PL-PR21_plate1','rescore','test',method='M6',q='Q8')
# strips a
S('AT96-2_plate1','code','rerun-tool')
S('AT100-4_m8','rescore','test',method='M5')
S('AT116-1_m2','code','lay-mark',method='M5')
S('AT116-1_m3','rescore','test',method='M5',q='Q10')
S('AT123-1_m1a AT123-1_m1b AT126-1_m1a AT126-1_m1b','code','lay-mark',method='M5')
S('AT132-2_m1a AT132-2_m1b','draw','edit-on-marks',method='M5, M4',flag='Way named: an edit of m1 with the card-size lanes already laid by code (the failed takes were fresh moments placed by percentages).')
S('AT133-1_m4','entry','swap-take',q='Q11')
S('AT136-1_m1 AT136-1_m2 AT136-1_m3 AT136-1_m4','draw','prop',after=['EN99-1'],method='M1, M4',q='Q2',flag='M1 already lets code place a rigid prop, so the ruling the triage asked for is given. Way named: the slab drawn once as a prop cut-out, placed by code on the kit spot at card size.')
S('AT151-1_m3 AT162-3_m2','rescore','test',method='M5')
S('AT156-2_m3','draw','edit-passin',after=['EN100-1'],method='M4',flag='Way named: an edit with the picked EN100-1 cut-out as image 1 (the failed takes were draw again). EN100-1 is itself in this list.')
S('AT162-3_m1','draw','edit-passin',method='M4',flag='Way named: an edit of the passed m3 take 2 (the failed takes were draw again from the old m1).')
# strips b
LEFT='LR226: cover first: if the card-size mark laid by code covers the old one, lay it and stop. If not, remove all of it by code: mask = old footprint widened 8 px less the body matte, running under the shadow; fill from the clean-floor take; outside the mask equal to Round 5; all or nothing.'
S('AT163-2_m1 AT163-2_m2 AT165-2_m1 AT165-2_m2 AT167-2_m1 AT167-2_m2 AT169-2_m1','code','remove-mark',ruled='LR226',nxt=LEFT)
BORD='LR226: a drawn moment takes the place test (25 px blur, marks masked, 9 of 255) in place of the pixel border line. Under 9 it passes; over 9 it is LR95 class 3, listed, not a fault. Not joined into the old floor. No new take.'
S('AT168-1_m1a AT170-1_m2a AT170-1_m3 AT171-1_m3 AT175-1_m4','rescore','place-test',ruled='LR226',nxt=BORD)
S('AT170-1_m2','rescore','place-test',ruled='LR226',nxt=BORD+' The 3:2 shape of AT170-1 is a separate open point.',q='Q7')
S('AT171-1_m1a','code','lay-mark',ruled='LR226',method='M5',nxt=BORD+' Then lay the missing active lane by code (FX11-4: NW to SE lane outlined, leading 1.8 L live, NE to SW lane pale) as AT171-1_m1a_c.')
S('AT172-1_m2a','rescore','place-test',ruled='LR226',method='M5',nxt=BORD+' The second lane is laid by code (FX11-2) on a _c copy.',flag='STALE: the triage read take 2; the ninth landing shows take 3 and adds a second fault (lane centreline 1.048 L from m2\'s, over the 0.80 L half-width) that no helper diagnosed.')
S('AT173-1_m2a','rescore','place-test',ruled='LR226',method='M5',nxt=BORD+' A reviewer ticks eight wings and the marble head at 200%. The W to E lane and chevrons are laid by code (FX11-4, FX11-5) on a _c copy.',flag='STALE: the triage read take 2; the ninth landing shows take 3 (same fault, 16.85).')
S('AT172-2_m3','draw','edit-passin',ruled='LR226',method='M4',nxt='LR226 settles the border line (place test; not a fault). The picture is still wrong: the sceptre changed hands. One take by a different way: an edit of AT82-2 m1 (not a fresh draw), sceptre in the hand on the RIGHT side of the picture, left hand empty, both halo rings nested, every pink line removed.',flag='Class F in the triage file (the only one): a real picture fault beside a test fault.')
S('AT175-1_m1','code','swap-take',ruled='LR226',nxt='LR226: place test in place of the border line. No new drawing: show AT175-1_m1r take 2 (already passed) as m1, take take 1 off the page, correct README and LANDED.json.',flag='LR226 says a drawn moment is never joined into an old floor; m1r is a small edit of the Round 5 picture, not a join (STATED, triage). The lead should confirm m1r stands under LR226.')
# screens a
C7='M7: compose by code from kit parts on a layout in pt, every word set in the working-pick typeface, at the LR223 sizes (primary 56 pt, secondary 52, tab 52, row 52, Pause 48 x 48, gap 8, smallest text 11, label 15).'
SW='LR223: sideways phone. Lay out again for 393 pt of height and compose by code from kit parts (M7): primary button 52 pt, secondary 52, tab 52, row 52, Pause 48 x 48, gap 8, smallest text 11, label 15.'
S('UI58-3_m1 UI58-3_m2 UI58-3_m3 UI58-3_m5','compose','compose',method='M7',nxt=C7+' One template for m1, m2, m3 and m5 (one panel, one strip, one button row); help lines 11 pt or more.',flag='CONTRADICTION inside faults_screens_a: m1 and m2 say keep take 2 and re-set only the help lines; m3 says compose all four from one template; m5 says accept or scale 1.075. Routed to compose (M7).',q='Q5')
S('UI58-4_m1 UI68-4_m1','compose','compose',ruled='LR223',method='M7',nxt=SW)
S('UI59-1_m2 UI59-2_m3','code','paste-plate',ruled='LR228',q='Q6',nxt='LR228 way 1 (overlay): paste the ruled Skip plate by code over take 1\'s Skip. Waits on the Skip plate size.')
S('UI59-3_m1 UI59-3_m3','entry','paste-plate',ruled='LR228',q='Q6',nxt='Entry first: its 10% width match to UI22 and the touch floor cannot both hold (UI22-3\'s own Skip is 42.0 pt tall). Rule one Skip plate, then LR228 way 1 (overlay): paste it by code on m1 to m4.')
S('UI59-3_m2 UI59-3_m4','code','paste-plate',ruled='LR228',q='Q6',nxt='No generator call. Take the Round 5 UI24-3 moment at its true shape, paste the ruled Skip plate (LR228 way 1) and set the words by code. Waits on the Skip plate size.')
S('UI59-4_m1 UI59-4_m2 UI59-4_m3 UI59-4_m4','compose','compose',ruled='LR223',method='M7',q='Q6',nxt=SW+' The Skip plate is the one ruled for UI59 and UI22.')
KEPT='LR223: kept control. Keep followed, inherited size written on the tile, no fault. The ring this entry makes is right.'
S('UI66-2_m3_c','rescore','kept',ruled='LR223',nxt=KEPT)
S('UI66-3_m2_c UI66-3_m3_c UI66-3_m4_c UI66-3_m5_c','rescore','kept',ruled='LR223',nxt=KEPT+' Its base UI31-3 is a sideways-phone screen and is laid out again for 393 pt in the second pass; the ring is laid again on the new base.')
TR='LR223: the 48 pt floor is the touch rectangle, not the drawn plate. Measure the touch rectangle; at 48 pt or more the picture stands and the drawn size is written.'
S('UI68-3_m3_c UI69-3_m2_c UI69-3_m4_c UI78-3_m1','rescore','touch-rect',ruled='LR223',q='Q5',nxt=TR)
S('UI77-1_m2 UI75-3_m3','rescore','touch-rect',ruled='LR223',q='Q5',nxt=TR+' The text line under 11 pt (10.3 or 10.5 pt) needs the written tolerance of M2 or a re-set by code.')
S('UI69-2_m6','compose','compose',method='M7',nxt=C7+' Row pitch 56 pt, five rows visible, each row the touch target.')
# screens b
S('UI69-3_m1_c UI69-3_m7_c UI69-3_m8_c UI82-1_m2_c','code','paste-plate',q='Q5',flag='LR223 touch rectangle settles the tabs at 46 pt if their touch rectangle reaches 48. BACK under 41 pt does not pass on any reading.')
S('UI69-3_m6_c','compose','compose',method='M7',nxt=C7+' BACK plate as UI69-3_m1_c; two and a half rows show in the scrolling pane.')
S('UI69-4_m1 UI69-4_m2 UI69-4_m3 UI69-4_m6 UI69-4_m7 UI69-4_m8 UI77-2_m2 UI78-4_m1 UI79-4_m1','compose','compose',ruled='LR223',method='M7',nxt=SW)
S('UI76-4_m1','compose','compose',ruled='LR223',method='M7',q='Q12',nxt=SW+' Waits on how the six mutation rows fit 393 pt.')
S('UI79-3_m1','compose','compose',method='M7',nxt=C7+' Build 852x1846 from the passed header, tabs and nine equal row frames; the nine previews of take 1 go in as cut-outs.')
S('UI80-3_m3','code','crop')
S('UI82-1_m1_c','entry','reset-text',q='Q13')
out=[];miss=[]
for r in rows:
    p=norm(r['pic']); t=T.get(p)
    if not t: miss.append(p); continue
    L=fl[p]; pre=re.match(r'[A-Z]+',p).group(0)
    grp={'PL':1,'FX':1,'EN':2,'LB':2,'MO':2,'KN':2,'AT':3,'UI':4}[pre]
    m=re.search(r'take (\d+)$',r['pic'])
    o=dict(pic=p,tile=L['tile'],group=grp,route=t['route'],ruled=t['ruled'],method=t['method'],
           next=t['nxt'] or r['next'],class_=r['class'],sure=r['sure'],fault=r['fault'],entry=r['entry'],way=r['way'],
           after=t['after'],needs_ruling=t['q'],flag=t['flag'],step=t['step'],
           take_shown=L['take'],take_triaged=int(m.group(1)) if m else None,
           device=dev.get(L['tile']) if grp==4 else None,
           readme9_line=r9[p][0],readme9_fault=r9[p][2],
           fault_text_changed_since_triage=(p in r8 and r8[p][2]!=r9[p][2]) or (p not in r8),
           next_triage=r['next'] if t['nxt'] else None,
           saw=r['saw'],checked=r['checked'],why=r['why'],test=r['test'],source=r['source'])
    o['class']=o.pop('class_'); out.append(o)
assert not miss,miss
assert set(T)=={o['pic'] for o in out}, set(T)-{o['pic'] for o in out}
assert len(out)==sum(per.values())==135
json.dump(out,open(O+'/fixes.json','w'),indent=1,ensure_ascii=False)
tri={o['pic'] for o in out}
und=[]
for p,L in fl.items():
    if p in tri: continue
    es=[e for e in ENT if e['new']==L['tile']]
    und.append(dict(pic=p,tile=L['tile'],entry=L['tile']+(', follows '+es[0]['follows'] if es else ''),take_shown=L['take'],
        group={'UI':4,'AT':3,'EN':2}.get(re.match(r'[A-Z]+',p).group(0)),device=dev.get(L['tile']),
        fault=' | '.join(f['what'] for f in L['faults']),readme9_line=r9[p][0],readme9_text=r9[p][2],in_eighth_landing=p in r8))
json.dump(und,open(O+'/undiagnosed.json','w'),indent=1,ensure_ascii=False)
print('rows',len(out),per,'undiagnosed',len(und),'in 8th:',sum(u['in_eighth_landing'] for u in und))
c=collections.Counter((o['group'],o['route']) for o in out)
routes=['rescore','code','compose','draw','entry','brandon']
print('group',*routes,'total')
for g in (1,2,3,4): print(g,*[c[(g,r)] for r in routes],sum(c[(g,r)] for r in routes))
print('all',*[sum(c[(g,r)] for g in (1,2,3,4)) for r in routes])
print(collections.Counter(o['step'] for o in out).most_common())
print('ruled',collections.Counter(o['ruled'] for o in out))
print('changed',[o['pic'] for o in out if o['fault_text_changed_since_triage']])
print('take differs',[o['pic'] for o in out if o['take_triaged'] and o['take_triaged']!=o['take_shown']])
print('Q',collections.Counter(o['needs_ruling'] for o in out))
print('und tiles',collections.Counter(u['tile'] for u in und))
