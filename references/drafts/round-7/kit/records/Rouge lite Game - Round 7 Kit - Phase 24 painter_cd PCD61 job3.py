import csv,datetime as dt,io,re,shutil
from pathlib import Path
from runpy import run_path
from zoneinfo import ZoneInfo

shared=run_path(str(Path(__file__).with_name('job1.py')))
globals().update({v:shared[v] for v in 'M O P Q K MAIL ORD WITS r binds hd fbind initfile refs clock tsv tab'.split()})
J2=run_path(str(Path(__file__).with_name('job2.py')))
DAT=J2['DAT']
prior=Q/'PHASE24-PATH-12.tsv'
priorqueue=Q/'PHASE24-PATH-TO-DONE-AT-PATH-12.tsv'
now=clock(); free=shutil.disk_usage('/').free
assert free>=1200000000
epoch=dt.datetime(2026,12,2,14,45,49,tzinfo=ZoneInfo('America/Boise')).timestamp()
stamp=dt.datetime.now(ZoneInfo('America/Boise')).timestamp()
def rd(p):
 with Path(p).open(newline='') as f:return list(csv.reader(f,delimiter='\t'))
def safe(n):
 return not n.startswith('ROOT-ONLY') and not any(w in n.lower() for w in ('seat','score','root_only','root_view','crosswalk','hbb-p24-13','hbb-p24-14'))
def dhex(p):return hd(Path(p).read_bytes())
def b(p):return f'{p} ({Path(p).stat().st_size} B, SHA-256 {dhex(p)})'
def line(p,t):
 return next((i for i,x in enumerate(r(p),1) if t in x),None)
def ln_first(p,n=4):return '\n'.join(r(p)[:n])

records={}
for x in [*ORD.glob('*_sent.txt'),*MAIL.glob('MAIL-*.txt'),*Path('r6/pp/in').glob('*.txt'),Path('r6/state/mail_pp_mail48_sent.txt')]:
 if not safe(x.name) or not x.is_file() or not (epoch<=x.stat().st_mtime<=stamp):continue
 text='\n'.join(r(x))
 kind=('transmitted order' if re.search(r'delivered["\\]+\s*:\s*true',text) else 'saved mail' if x.parent==MAIL or x.parent==Path('r6/pp/in') else 'sent-labeled text; verify transmission')
 if x.name=='mail_pp_mail48_sent.txt' and '"status":"queued"' in text:kind='Planner mail queued by tool, not a reply'
 records[x]=(text,kind)
known={f'{a[2]}':k for k,a in DAT.items()}|{'KBA-P24-6':25,'LDA-P24-15':24}
for k,a in DAT.items():
 x=ORD/f'{a[2]}_sent.txt'; assert x.stat().st_size==a[6] and '"delivered":true' in r(x)[a[7]-1]
assert (ORD/'KBA-P24-6_sent.txt').stat().st_size==9627
alt={}
freeze_rows=[]
for x,(body,kind) in sorted(records.items(),key=lambda z:(z[0].stat().st_mtime,str(z[0]))):
 found=[k for oid,k in known.items() if re.search(r'(?<![A-Za-z0-9])'+re.escape(oid)+r'(?![A-Za-z0-9])',x.name)]
 inferred=''
 if not found and not re.search('(?:PCD60|PCD61)',x.name):
  if x.parent==ORD and ('"delivered":true' in body or 'delivered to' in body):
   z=re.search(r'(?:[Rr]ow (2[34568])\b|[Mm]oment ([12346])\b)',body[:3000])
   if z:
    k=int(z[1]) if z[1] else {1:23,2:24,3:25,4:26,6:28}[int(z[2])]
    if (k==25 and re.search(r'first (?:paint|pass)|paint this still',body,re.I)) or (k in DAT and re.search(r'independent a[.].{0,6}d\.|check lines a|second hand',body,re.I)):
     alt[k]=[x,[],[]]; found=[k]; inferred='Possible later same-still next route; evidence checked for active dispatch'
 if not found and 'mail48' in x.name.lower():
  found=[37]; inferred='Planner question custody; no reply disposition inferred'
 freeze_rows.append([x,x.stat().st_size,dhex(x),kind,','.join(map(str,found)) or 'context',
                     inferred or (body.splitlines()[0][:230] if body else 'empty')])

for k,arr in alt.items():
 oid=arr[0].name.removesuffix('_sent.txt')
 arr[1].extend(x for x in records if x.parent==MAIL and oid+'-' in x.name and ('received' in x.name or 'receipt' in x.name))
 arr[2].extend(x for x in records if x.parent==MAIL and oid+'-' in x.name and ('handin' in x.name or 'done' in x.name))

freeze_file=O/'PATH-13-FREEZE.tsv'
F=initfile(freeze_file.name,tsv([['safe path','bytes','SHA-256','custody type','physical row if known','first line / classification'],*freeze_rows]))
grid=rd(prior); path=[x.copy() for x in grid]
assert len(path)==83 and all(len(x)==29 for x in path)
for i,row in enumerate(path):row.append('PCD61 change since PATH-12 (state, blocker, evidence, trace)' if i==0 else '')
oq=rd(priorqueue)
split=next(i for i,row in enumerate(oq) if row and row[0]=='PATH-12 physical row')
orheader=oq[1]; ownhead=oq[split].copy(); ownhead[0]='PATH-13 physical row'
older=oq[2:split-1]; own=[row.copy() for row in oq[split+1:] if row]; by={int(row[0]):row for row in own}
todo={}; delta={}
def add(k,kind,done,job,who,block,ev,draft,status):
 row=path[k-1]
 row[12:19]=[done,ev,job,who,kind,block,ev]
 row[-1]=f'PATH-12:{k} → PATH-13:{k}: {kind}; {ev}'
 by[k][2:]=[kind,done,job,who,block,ev]
 todo[str(k)]=[str(k),'1',job,status,draft,block,who]
 delta[k]=(kind,done,block,ev)

stat={23:(10658,10656,6245,8060,'LDA or HBA'),
      28:(5408,5403,1301,550,'HBA or KBA'),
      26:(12330,12329,5130,9427,'KBA reserved by pick 470')}
for k,(e,ch,oldmark,removed,can) in stat.items():
 m,h,oid,t,fold,_,_,lx,_=DAT[k]
 d=M/'inbox'/fold
 sent=ORD/f'{oid}_sent.txt'; ml=MAIL/f'MAIL-{t}PM-{h}-{oid}-handin.txt'
 take=d/f'AT97-1_m{m}_c_t1_bare_r1_t1.webp'
 draft=O/f'CHECK-ORDER-{k}.txt'
 who='Root appoints one second hand: '+can+'.'
 what='Independent a.–d., then root reads check before tile; no retake, new paint or blind order.'
 wait='Exact first pass and guards bound; staged draft ready; need separate appointment and checker return before tile.'
 st='SEND ONE INDEPENDENT CHECK'
 if k in alt:
  nextorder,rec,ret=alt[k]
  what='Existing subsequent order, no duplicate; root bins any filed return against exact source.'
  wait='New order, '+('return filed; root to read.' if ret else 'await independent check.')
  st='RETURN FILED; ROOT READ FIRST' if ret else 'ORDER IN FLIGHT'
 ev=f'{K}:143–144'+(f',140' if k==26 else '')+f'; {sent}:1,{lx}; {ml}:2–{len(r(ml))}; {O}/CHECK-HANDS-7.tsv; {b(take)}'
 if k in alt:ev+='; '+ '; '.join(str(x) for x in [nextorder,*rec,*ret])
 makerkept='Painter did not state kept count; ' if k==23 else 'Painter agrees on kept old mark; '
 done=(f'First pass returned: {oid}, {h}. STATED pick 473 = recorded stand-in, no tile before independent check. '
       f'MEASURED by root (relayed in PCD61): E/source {e}; changed {ch}; two decoders agree, change is 0 outside E and separately on K/body/cue/unresolved/unsupported; key=K. '
       f'{makerkept}kept old mark {oldmark}; painted-out {removed} root only. No a.–d. ruling.')
 add(k,'Witnessed first pass filed; recorded stand-in route',done,what,who,wait,ev,b(draft),st)

p24=MAIL/'MAIL-0304PM-look_developer_a-LDA-P24-15-handin.txt'; s24=ORD/'LDA-P24-15_sent.txt'
assert 'PR1 admits 0 px' in '\n'.join(r(p24))
bind24=f'{K}:141–142; {s24}:1,{line(s24,"delivered")}; {p24}:2–{len(r(p24))}; {prior}:24'
add(24,'Recorded stand-in without paint; original picture and mark',
    'STATED by resolver and second proof hand: earlier B3 not proved and new PR1 not proved, 0 px admitted. STATED pick 472: no third proof, no paint, no bin change. Keep exact picture and old mark.',
    'Root records that the mark stays because no other picture of the attack proves the floor under it. No helper production or check.',
    'Root only; no reissue.',
    'Page placement not verified at freeze; working disposition is not an approval or a changed bin.',bind24,
    'Exact original picture route; page action root only','ROOT PAGE RECORD; NO PRODUCTION ORDER')

p25=MAIL/'MAIL-0258PM-knight_builder_a-KBA-P24-6-handin.txt'; s25=ORD/'KBA-P24-6_sent.txt'
dp=O/'PAINT-ORDER-25-AT97-1_m3_c_t1.txt'; mp=O/'MAP-READ-25B-AT97-1_m3_c_t1.md'
h25=O/'HANDS-25B.tsv'
ev25=f'{K}:142; {s25}:1,51; {p25}:2–3; {mp}; {h25}'
wait25='Root names one hand; scope and proof return exact. Separate later a.–d. appointment must be established, not inferred.'
job25='One witness-only first paint on E; keep exact hold/key; distinct a.–d. after return, then root page record.'
st25='FIRST-PASS DRAFT; ROOT APPOINTS'
if 25 in alt:
 x,y,z=alt[25]; ev25+='; '+'; '.join(str(i) for i in [x,*y,*z])
 wait25='Later exact send/return in the freeze; no duplicate.'
 st25='RETURN FILED; ROOT READ FIRST' if z else 'ORDER IN FLIGHT'
add(25,'RAC-1 proved pixels filed; witnessed first-pass route',
    'MEASURED keeper E=7443 and K=6216 partition unchanged C=13659; K=6070 unresolved + 146 geometry blocked. STATED RAC-1 one run; its controls logged; reads do not approve a look or authorize outside-C pixels.',
    job25,'Root only appoints; look_developer_a only no-record candidate under current strict screen; PAB61 audit question remains with root.',
    wait25,ev25,b(dp),st25)

outgoing48=next((x for x in records if 'mail48_sent.txt' in x.name.lower()),None)
if outgoing48:
 k=37; p=next(x for x in older if x[0]==str(k))
 role,done,job,who,wait,ev=by[k][2:]
 add(k,role,done+' Planner Mail 48 asks the exact row 37 question at line 14; the tool returned queued at 3:26:18 PM MT (line 22).',
     job,who,'Planner reply/binding not established.',ev+'; '+b(outgoing48)+':14,22',p[4],'PLANNER MAIL QUEUED; AWAIT CLEAR WORDING')

maporder=['26','28','23','25','24']
shared_order=['32, 33, 34','4, 5, 7, 9']
first=[]
for key in maporder:
 first.append(todo[key])
order=first+[x for x in older if x[0] in shared_order]+[todo.get(x[0],x) for x in older if x[0] not in shared_order+maporder]
nums=[int(k.strip()) for row in order for k in row[0].split(',')]
assert len(nums)==len(set(nums))==56 and set(nums)==set(by)-{41,71}
assert all(a[:-1]==g for a,g in zip(path[71:],grid[71:]))
assert all(a[:12]==g[:12] for a,g in zip(path[1:],grid[1:]))
assert len(path[1:])==82 and all(len(x)==30 for x in path)
oo=[initfile('PHASE24-PATH-13.tsv',tsv(path))]
oo.append(initfile('PHASE24-PATH-TO-DONE-AT-PATH-13.tsv',tsv([['ORDER NOW'],orheader,*order,[],ownhead,*own])))

appendix=f'''
The largest bundled look (32/33/34) and shared proof gate (4/5/7/9) can unlock multiple owners but are not sendable under the current qualification. The five first entries are exact now-action routes. Keep 23, 26 and 28 separate: if all checks run in parallel, one possible assignment under the no-record screen is LDA→23, HBA→28, KBA→26, then LDA→25 subject to availability. If LDA takes 25 first, schedule 23/28 with HBA or LDA after their other work, while preserving KBA’s reservation for 26. No recommendation on disputed custody, no collision implied. Row 24 is root’s no-paint page record, not producer dispatch.
'''
oo.append(initfile('PHASE24-PATH-TO-DONE-AT-PATH-13.md',f'''# Phase 24 path to done at PATH-13 | {now}

## ORDER NOW
{appendix}
{tab(orheader,order)}

## Endpoint and physical-row reconciliation

- **Seven recorded stand-in dispositions under working picks / prior Planner route**: 23, 24, 26, 28, 38, 39, and one owner 41 (83 display alias). 23/26/28 wait for separate a.–d. then root page action. 24 awaits root’s no-paint page record without changing its bin. 38/39 still root page actions; row 38 decoded input equality remains unverified here. 41/83 remain one settled route; a disposition is not page placement.
- **Eight other painted and independently read, with look/ruling open**: 32, 33, 34, 48, 50, 53, 69 and 70. Technical reads may preserve not-judged lines. No eligibility or look approval is inferred.
- **42 other unfinished owners**, including the witnessed scope but no confirmed endpoint on 25. Root admissions/recoveries/decisions/proof gates remain in {Q}/ROOT-QUEUE.tsv. No endpoint changed only because a file was sent.
- **12 already shown with no new Phase 24 action**: 15, 22, 42, 44, 49, 51, 52, 54, 59, 61, 63, 65. Row 71 remains an empty-paint route with no production.
- **12 linked displays, not additional production**: 72 → 49, 73 → 51, 74 → 52, 75 → 54, 76 → 55, 77 → 56, 78 → 57, 79 → 58, 80 → 60, 81 → 64, 82 → 66, 83 → 41. MEASURED: 82 records, 70 owners, 56 unfinished including checked stand-ins still owing root action.

MEASURED freeze: {now}, free on / {free} B. The exact safe sent texts and saved mails since PATH-12 are bound in {freeze_file}. Earlier paths and scope retained; no Git, game read, private key lookup or page change by this helper.

## Outstanding owner-by-owner record

{tab(ownhead,[x for x in own if x[0] not in ('41','71')])}

## No production order

{tab(ownhead,[x for x in own if x[0] in ('41','71')])}
'''))

oo.append(initfile('PATH-13-CHANGES.md',f'''# PATH-13 changes | {now}

MEASURED: base {b(prior)}. {len(delta)} owner states changed; all 82 physical records, 70 owners, 12 alias displays and 56 unfinished owners retained. Freeze includes {len(freeze_rows)} safe new records since 14:45:49 MST. Only the exact five stills under picks 470–473a are recategorized, plus an outgoing mail custody update if present. No page file changed or checked into any repository.

## Correction to the PATH-12 dispatch note

At 14:47 the three initial lay files seen by this keeper did **not** go out; the sender stopped before sending. Root states the earlier files are withheld under a VOID-never-sent suffix ({ORD}/PCD61_sent.txt:6). The sent filename alone did not prove transmission. These later files have explicit delivery, agree with saved receipts and now control: {b(ORD/'LDB-P24-11_sent.txt')} lines 1,65, 2:50:06 PM MT; {b(ORD/'HBB-P24-9_sent.txt')} lines 1,66, 2:50:09 PM MT; {b(ORD/'KBA-P24-6_sent.txt')} lines 1,51, 2:50:12 PM MT. The written times inside line 1 are distinct from send times. No duplicate issue.

## The changed rows

{tab(['Physical row','Route','Record, not approval','Unfinished','Evidence'],[(k,*delta[k]) for k in sorted(delta)])}

## Differences retained

- **Root and painter counts:** pick 473a ({K}:144) narrows 473's original “equal … on every line.” Changed px agree on rows 23/28/26 (10656/5403/12329). Kept old mark 1301 of 1851 and 5130 match on 28/26; the 6245 on 23 is root’s alone in the mail comparison, as are painted-out counts 8060/550/9427. Do not equate any of these with a.–d. outcomes. Counts reported here are attributed or independently bound as described; protected raw outputs were not opened.
- **Row 24 and row 25:** two distinct unsuccessful m2 attempts, with no third and unchanged bin; m3 RAC-1 is a different proof and never promotes the full earlier eye C. E=7443 is exact, with disjoint held K 6216; no earlier proof is retroactively passed.
- **PAB61:** separate pure routing audit from native exact image or mask exposure, no new eligibility without root direction. See {O}/PAINTER-AB-AUDIT-FACTS.md.
- **Existing rows 38/39:** preceding exact witness/locator discrepancies are retained in {Q}/PATH-12-CHANGES.md and the carry-forward rows; no repeat painting or automatic placement. Page placement, look approvals, independent a.–d. and unrecorded past exposure remain UNKNOWN.
'''))

D=rd(Q/'DISPATCH-2.tsv')
cols=D[0]; rows=[]
def dispatch(h,label,n,state,evidence,payload,how):
 rows.append([h,label,str(n),state,evidence,payload,how])
for k in (26,28,23):
 label=f'{k} independent a.–d.'
 for h in DAT[k][-1]:
  draft=O/f'CHECK-ORDER-{k}.txt'
  reserve=' HBA confirms disk and uses held witnesses in place.' if h=='horse_builder_a' else ''
  pending=k in alt
  dispatch(h,label,1,'LATER ORDER RECORD; DO NOT DUPLICATE' if pending else 'EXACT DRAFT READY; ROOT APPOINTS ONE',
           f'{O}/CHECK-HANDS-7.tsv; {K}:143–144; {prior}:{k} (previous); PATH-13:{k}.'+reserve,
           b(draft)+('; newer record '+str(alt[k][0]) if pending else ''),
           'Confirm retained files and role; root issues staged pack, maker record only after controls and a/b/c locked.' if not pending else 'Do not issue again.')
dispatch('look_developer_a','25 witnessed-only first paint',1,'LATER ORDER RECORD; DO NOT DUPLICATE' if 25 in alt else 'DRAFT READY; ROOT APPOINTS',
         f'{K}:142; {h25}; {mp}',b(dp),
         'Confirm no-record appointment and held four witnesses per LDA-P24-15; preserve separate later checker. No alternative appointment inferred.')
for k,(_,h,oid,t,_,_,_,lx,_) in DAT.items():
 s=ORD/f'{oid}_sent.txt'; ml=MAIL/f'MAIL-{t}PM-{h}-{oid}-handin.txt'
 dispatch(h,f'{k} first pass',0,'FIRST PASS RETURNED; NO REISSUE',f'{s}:{lx}; {ml}:2; {K}:143',b(ml),'Await distinct check; no more paint.')
dispatch('look_developer_a','24 changed-method proof',0,'PROOF RETURNED; DO NOT REPEAT',bind24,b(p24),'Root records original-picture stand-in; no third proof/paint.')
dispatch('knight_builder_a','25 changed-method proof',0,'PROOF RETURNED; NO PAINT OR CHECK ON M3',ev25,b(p25),'Different hand for first pass; no proof reissue.')
dispatch('painter_ab','23/24/25/26/28 native work vs public routing record',0,'ROOT TO RULE; NOT APPOINTED',
         f'{O}/PAINTER-AB-AUDIT-FACTS.md; {O}/CHECK-HANDS-7.tsv','None','No native rescue/work assignment based only on audit.')
for row in D[1:]:
 if re.match(r'^(23|24|25|26|28)\b',row[1]):continue
 rows.append(row)
assert {x[0] for x in rows}=={x[0] for x in D[1:]} and all(len(x)==len(cols) for x in rows)
oo.append(initfile('DISPATCH-3.tsv',tsv([cols,*rows])))
oo.append(initfile('DISPATCH-3-NOTES.md',f'''# Dispatch screen at PATH-13 | {now}

{appendix}

Only root can send. Three checks have exact staged drafts. The 25 draft is under the separate no-record gate; if a new send is found, the corresponding row is marked in flight so it must not be sent again. Initial kits omit the painters’ measurement records; release those only after independent a/b/c control and result locks. Do not resend four matched witnesses to any candidate verified to hold them.

No positive blind clearance appears in the verified scope; three bundled looks and shared proof-first gates remain unavailable. PAB61 audit facts do not themselves authorize painter_ab. Root is the only hand on page-only row 24 and rows 38/39; Planner wording for 37 and the queue remain separate. Directory scan froze at {now}; public context and exact delivered order records are in {freeze_file}.
'''))
refs([*oo,F,'job3.py'],3)
print(now,free,len(nums),len(delta),len(rows),len(freeze_rows),list(alt))
