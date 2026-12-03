import csv, re, shutil
from pathlib import Path
from job1 import M,O,PRE,ORD,MAIL,write,clock,hd,tab,tsv

def read(p): return Path(p).read_text()
def lines(p):return read(p).splitlines()
def rr(p):return list(csv.reader(lines(p),delimiter='\t'))
def size(p):return Path(p).stat().st_size
def b(p):return f'{p} ({size(p)} B)'
def ref(p,n):return f'{p}:{n} ({size(p)} B)'
def digest(p):return hd(Path(p).read_bytes())

AD=PRE/'ADMIT-BINDINGS.tsv'
RE=PRE/'RECOVERIES.md'
PATH=PRE/'PHASE24-PATH-10.tsv'
ORDER=PRE/'PHASE24-PATH-TO-DONE-AT-PATH-10.tsv'
OLD=ORDER.with_suffix('.md')
DIS=O/'DISPATCH-1.tsv'
PICKS=Path('r6/kit/ROOT-PICKS-376-ON.md')
PACK=M/'out/pcd48/PHASE24-PACKETS.md'
PC=M/'out/pb3_matte_read/painter_cd'
C34=M/'out/pcd34'
PA=M/'out/pab85'
PM=MAIL/'MAIL-0212PM-painter_ab-PAB85-JOB2-handin.txt'
DM=MAIL/'MAIL-0202PM-painter_ab-PAB85-JOB1-handin.txt'
P58=ORD/'PCD58_sent.txt'
P59=ORD/'PCD59_sent.txt'
ROOTSTATE=Path('r6/STATE.md')

ad={int(r[0]):(i,r) for i,r in enumerate(rr(AD)[1:],2)}
adloc={}
sheet=['# Exact take admission and hold sheets','',
 'Root records one of the two lines per take. These are drafts, not dispositions. Held means no page change; admitted binds these exact bytes, not a filename family, a different take or a recommendation to ship. No look is approved.',
 '',f'STATED second-hand evidence is quoted as evidence, not rerun. MEASURED checked take file size and digest were revalidated against {AD}; page observations are the local snapshot reported there, not a fresh claim about live main.','']
for k,(i,r) in ad.items():
 _,still,take,n,h,wh,report,slot,page,pn,ph,pwh,result,mx,np,method,comparison,conflict,effect=r
 assert size(take)==int(n) and digest(take)==h
 reader=report.split(' “',1)[0]
 f,ln=reader.rsplit(':',1)
 assert len(lines(f))>=int(ln)
 adloc[k]=len(sheet)+1
 exact=f'{still} | {take} | {n} B | SHA-256 {h} | second hand {reader}'
 sheet+= [f'## Row {k} | {still}','',
  f'> Row {k} | ADMITTED | {exact}',
  '',
  f'> Row {k} | HELD | {exact} | current page unchanged.',
  '',f'STATED: {report}. MEASURED {AD}:{i}: {result}; max RGB delta {mx}, differing px {np}; checked grid {wh}.',
  '',f'Current primary: {slot}; current file {page}, {pn} B, SHA-256 {ph}, grid {pwh}. {method}.',
  '',f'If admitted: {effect}',
  '',f'Comparison evidence: {comparison}. Record conflict: {conflict}.','']

recovery={
 3:('P8-D3: 12 px [721,573,726,577) on _d4, unchanged from _d3.',
    'No exact prior proved read found: keep PAINT-3 geometry pass only; arrange two proved independent readers on this exact region only after binding the selection to this take. If proof or pair is absent, hold.',
    'Compare the exact technical selection with the preserved _d4 RGB and the _d3 carry, then prove two independent P8-D3 records, not a 3b/4o result.'),
 6:('P8-D3: 169 px [678,469,707,487) on _d3.',
    'No exact prior proved read found: overall NOT JUDGED; prepare only this selection for two proved independent readers if a usable read cannot be found. If proof or pair is absent, hold.',
    'Match the distinct 169-px selection and exact _d3 take, not row 3, then locate the two applicable P8-D3 returns.'),
 8:('N10 small claw/rim tangent [719,593,724,597).','UNKNOWN/NOT JUDGED on claw/rim only; no reissue or mask change.','Match the predecessor selector to the frozen neutral digest, then obtain only the scoped claw/rim bin.'),
 21:('S12 D002 gear/sole [702,650,752,667).','UNKNOWN/NOT JUDGED on D002; PAINT-1 held.','Separate opaque gear, cast shadow and the old violet/pink return. Match exact digest, selector and qualified returned line.'),
 27:('TIE-1 back-claw contour: seven px [314,376,317,379).','HELD / NOT JUDGED / NOT ISSUED; no replacement.','The already assembled archive still needs root record, verified proof and independent appointment. A justified release for a read would not be a bin.'),
 29:('S13 GM002 [400,412,417,417) and RM001 [420,409,428,412).','UNKNOWN/NOT JUDGED per unmatched selector; W1 witnessed-floor fault is separate.','Resolve GM002 opaque gear and RM001 old-mark tangent independently; if one binds, record its bin only.'),
 30:('S13 membership of AT4-1_m2_t1 only; W1 [425,400,456,434) separate.','S13 binding UNKNOWN; public no-target discrepancy remains. No m1/m3 verdict settles m2.','Verify target membership rather than inferring it from a receipt. Keep both PATH-3:30/STATE:327 route and public selector absence.'),
 31:('S13 RM001 [407,403,428,412).','UNKNOWN/NOT JUDGED on RM001; W1 fault and C1 loaded-head glint NOT JUDGED stay separate.','Match only the RM001 mark-tangent target to a qualified result; no carry from other S13 stills.'),
 35:('AT21-1 m1 exact floor tangent; selector/class/source still UNKNOWN.','FLOOR TANGENT UNBOUND, NOT JUDGED; no replay. Keep the loaded-head B8 Planner hold and the separate lane-tip key.','Identify native selector, parent/bare pairing and class first; N8 dispatch does not bind this place and N9 was held. Parent-only gear is not painted-floor judgment.'),
 40:('AT22-4 m2 x1110 edge [1110,455,1170,495), separately 623 off-core removals [1068,455,1110,482).','Both NOT JUDGED; keep 27- and 45-px cured cores as passed. If no usable exact read, prove new distinct edge and cue-removal questions before dispatch, not 4o or general admission.','Match exact parent and d2/d3 cue masks; edge has no cue delta and is not the 623-px lead-in. Bind spray/red versus plain floor separately per scope.'),
 43:('S12 D006 old mark / cyan halo [478,432,535,446).','UNKNOWN/NOT JUDGED on D006; D002/lamp and N7 [440,395,502,430) not released. PAINT-1 held.','Match D006 only. Do not substitute N7 or HBB-MEND-T2, D002 or a conclusion about the whole lane.'),
 46:('S12 D001 mirror lip [789,284,837,296).','UNKNOWN/NOT JUDGED on D001; PAINT-1 held.','Separate opaque mirror lip from the already separate red line. Match this gear selector and applicable returned line.'),
 47:('N10 hook-tip [901,589,906,594).','UNKNOWN/NOT JUDGED on hook tip; keep all 7552 amber cue px as recorded.','Match the m2 hook-tip only, no m1 or amber-cue transfer.')}
private={8:'PCD30T2',47:'PCD30T2',21:'PCD29T2',43:'PCD29T2',46:'PCD29T2',29:'PCD33T2',30:'PCD33T2',31:'PCD33T2'}
dispatched={8:104,47:118,21:106,43:114,46:116,29:91,31:95}
historical=lines(RE)
requests={}
for m in re.finditer(r'^## Row (\d+): (\S+) \| found in part$',read(RE),re.M):
 requests[int(m[1])]=(m[2],read(RE)[:m.start()].count('\n')+1)
assert set(requests)==set(recovery)
rectxt=['# Root recovery worksheets','',
 'All thirteen are found in part. Follow each row in order. The public file bytes without a STATED label are measured at freeze; payload bytes and protected paths explicitly marked STATED remain carry-forward only. A sent packet, receipt, geometry pass and qualified target outcome are four different records.',
 '', 'Root alone opens protected bindings, scored materials or existing forms if needed. No protected files were statted or opened here. If no exact filename was established in the allowed narrative, UNKNOWN is deliberate. Do not send these worksheets, keys, scores or control identities to a reader. Fill angle-bracket fields only from a proved exact record.','']
recloc={}
for j,(k,(stem,st)) in enumerate(requests.items()):
 end=list(requests.values())[j+1][1] if j+1<len(requests) else len(historical)+1
 chunk='\n'.join(historical[st:end-1])
 draft=PRE/f'RECOVERY-ORDER-{k}-{stem}.txt'
 scope,missing,check=recovery[k]
 recloc[k]=len(rectxt)+1
 rectxt += [f'## Row {k} | {stem}','',f'Exact question: {scope}','',
            f'1. Start with {ref(RE,st)} and {ref(draft,4)} for context and routing. {check}']
 evidence=[]
 for m in re.finditer(r'- STATED / recorded in `([^\x60]+):(\d+(?:–\d+)?)` \([^\n]*\):\n\n((?:  >[^\n]*\n?)+)',chunk):
  p,loc,q=m.groups()
  hint=' / '.join(s[4:].replace('\t',' | ') for s in q.splitlines()).strip()
  evidence.append((p,loc,hint))
 assert evidence,k
 for i,(p,loc,hint) in enumerate(evidence,2):
  rectxt += [f'{i}. Open {ref(p,loc)}. Look for: “{hint}”']
 n=len(evidence)+2
 if k in dispatched:
  l=dispatched[k]
  rectxt += [f'{n}. Use the dispatch and receipt locators inside {ref(PACK,l)} to bind the sent digest and the root-filed returns. Check that the exact packet sent is the replacement, not merely a reconstruction of the target or a receipt.']
  n+=1
 if k==30:
  rectxt += [f'{n}. Resolve the paired records: {ref(M/"out/pcd47/PHASE24-PATH-3.tsv",30)} and {ref(M/"out/pcd43/PHASE24-STATE.tsv",327)} route to S13; {ref(PC/"pcd33.py","117–120")} has no m2 in the public selector; {ref(C34/"PCD34.md",26)} states exact target-byte carry. Root verifies the replacement target manifest itself.']
  n+=1
 if k in private:
  key=f'r6/marks/root_only/{private[k]}/key.tsv'
  rectxt += [f'{n}. Root only: {key} (UNKNOWN B, unopened; path from label in {PC.parent.parent/"pcd34/pcd34.py"}:32,40,45,214–216 and path rule {PC/"pcd_blind_packet.py"}:17). Look only for the target binding joined to the exact sent digest, returned target line(s) and governing proof. The final filed private disposition path is UNKNOWN here.']
 elif k==27:
  rectxt += [f'{n}. Root only: r6/marks/root_only/TIE1/ (custody path STATED in {PICKS}:90; exact key filename and bytes UNKNOWN, unopened). Read the rule and release record only to verify whether TIE-1 is still held or released for a proved independent reader.']
 else:
  rectxt += [f'{n}. Root only if applicable: exact archive/reply binding and governing proof, not currently established. Do not assume a returned disposition from a public handoff note. Unlisted private paths and bytes UNKNOWN.']
 payload=[s for s in lines(draft)[10:] if s.startswith('- MEASURED ') or s.startswith('- STATED inventory')]
 assert payload,k
 rectxt += ['','Source/payload checks, in the order listed below, only if needed to bind identity. The line to compare is each path and digest against the exact selection/record above, not a stand-alone judgment. For archived members the listed B are member bytes, not container bytes. STATED protected items are root-only lookup, not attachments.','',*payload,'']
 pre=f'Row {k} | {stem} | {scope}'
 if k==30:
  rectxt += [f'> {pre} | VERIFIED NO TARGET | <exact replacement digest and target index:file:line> | do not read m2 under S13; preserve separate W1 fault.','',
             f'> {pre} | VERIFIED TARGET | <native target, exact sent digest, proof and scoped disposition:file:line> | record only the proved scoped bin; otherwise membership only and NOT JUDGED.','']
 elif k==27:
  rectxt += [f'> {pre} | RELEASE FOR PROVED READ ONLY | <root release:file:line>, <proof and cleared independent appointment> | opaque packet only; no result asserted.','',
             f'> {pre} | PROVED RESULT, IF FILED SUBSEQUENTLY | <exact packet binding, scope and disposition:file:line> | no replacement by inference.','']
 else:
  rectxt += [f'> {pre} | BOUND RESULT | <actual scoped bin as recorded; split remains split> | <exact take/packet, proof and applicable disposition:file:line> | no scope transfer.','',
            f'> {pre} | RECEIPT OR TARGET ONLY | NOT JUDGED pending exact applicable proved result | <custody/target:file:line>; this is not a release.','']
 rectxt += [f'> {pre} | UNBOUND / HELD | {missing} | evidence above; no inferred approval.','']

def prose(p):return read(p).strip()
path=rr(PATH); grid=rr(ORDER)
assert len(path)==83 and all(len(r)==27 for r in path)
s=next(i for i,r in enumerate(grid) if r and r[0]=='PATH-10 physical row')
tail=[r for r in grid[s+1:] if r]
tailby={int(r[0]):r for r in tail}
qold=[r for r in grid[2:s] if r]
qnew={}
changes={}
path[0].append('PCD59 change since PATH-10 (state, blocker, evidence, trace)')
for r in path[1:]:r.append('')

def change(k,kind,done,job,who,wait,evidence,payload,status):
 r=path[k-1]
 r[12:19]=[done,evidence,job,who,kind,wait,evidence]
 r[27]=f'PATH-10:{k} → PATH-11:{k}: {kind}; {evidence}'
 t=tailby[k];t[2:]=[kind,done,job,who,wait,evidence]
 qnew[str(k)]=[str(k),'1',job,status,payload,wait,who]
 changes[k]=(kind,done,evidence)

def existing(k):
 return next(r for r in qold if r[0]==str(k))
def parent_file(p):
 return p if isinstance(p,Path) else Path(p)
def one(root,pattern):
 p,=root.glob(pattern);return p

for k,(i,r) in ad.items():
 p=O/'ADMIT-SHEETS.md'
 ev=f'{p}:{adloc[k]}; {AD}:{i}'
 kind,done,job,who,wait,_=tailby[k][2:]
 change(k,kind,done,'Root chooses and records one complete admitted/held line; page only as specified, separately authorized.',who,wait,ev,
        f'{p}:{adloc[k]}; {b(AD)}:{i}; take {r[2]} ({r[3]} B).','ROOT DECISION READY; NO HELPER ORDER')
for k,(stem,st) in requests.items():
 p=O/'RECOVERY-SHEETS.md'; draft=PRE/f'RECOVERY-ORDER-{k}-{stem}.txt'
 ev=f'{p}:{recloc[k]}; {RE}:{st}; {draft}'
 kind,done,job,who,wait,_=tailby[k][2:]
 change(k,kind,done,job,who,wait,ev,f'{p}:{recloc[k]}; {b(draft)}. Details by path and bytes in sheet.',existing(k)[3])

decision=O/'ROOT-DECISIONS.md'
for k in (10,13,14,17,18,20):
 n=next(i for i,x in enumerate(lines(decision),1) if x.startswith(f'## Row {k} |'))
 kind,done,_,who,wait,old=tailby[k][2:]
 change(k,kind,done,'Record scoped retention or authorize only the distinct proved check named on this sheet.',who,wait,f'{decision}:{n}; {old}',
        f'{ref(decision,n)}; exact source paths and B in that section.','ROOT DECISION / PROOF FIRST')
proof=O/'PROOF-FIRST.md'; pr=O/'PROOF-HANDS.tsv'
for k in (4,5,7,9,16,19,36,45):
 ls=lines(proof);n=next(i for i,x in enumerate(ls,1) if x.startswith(f'## Row {k} |'))
 end=next((i-1 for i in range(n+1,len(ls)+1) if ls[i-1].startswith('## Row ')),len(ls))
 miss=next((x for x in ls[n-1:end] if x.startswith('Missing proof:')),None)
 assert miss,k
 kind,done,job,who,wait,old=tailby[k][2:]
 change(k,kind,done,job,'Root verifies independent no-record and proving method; no clearance shown here.',miss.removeprefix('Missing proof: '),f'{proof}:{n}–{end}; {pr}; {old}',
        f'{b(proof)}:{n}–{end}; {b(pr)}.','PROOF OR NO-RECORD APPOINTMENT FIRST')
question=O/'PLANNER-QUESTION-37.txt'
kind,done,job,who,wait,old=tailby[37][2:]
change(37,kind,done,'Root obtains Planner classification on glossy splash; no mask or paint before wording.',who,wait,
       f'{question}:1; {PC}/PCD30-AT213.md:6; {M}/out/pcd43/PHASE24-STATE.tsv:106; {old}',b(question),'PLANNER WORDING FIRST')

for k,a in {
23:('Proved map; witnessed-only first-pass draft','MEASURED 10658 proved, 6525 keyed inside candidate and not admitted. Seam 2429 px in 39 pieces. KBA-P24-5 returned.','Root accepts exact proved scope and appoints one eligible painter; then obtain distinct a.–d., then root disposition.','KBA resolved this still and cannot paint or check it. Five alternatives are not five jobs.','No paint or a.–d. ordered in examined records. Nothing outside proved coverage.','PAINT-ORDER','READY FOR ROOT APPOINTMENT'),
25:('Map filed; bare floor not proved','MEASURED 0 proved; 13659 eye-only px retained apart, not admitted. HBA-P24-15 states bare floor NOT PROVED and no paint on that coverage.','Root may retain the hold or authorize one different proving method, without paint.','Root appoints; HBA resolved this still and cannot paint or check it.','Both old bare-floor methods failed controls and judge nothing. New method under new names before any target judgment.','PROOF-ORDER','PROOF FIRST; NO PAINT'),
28:('Split scope; root chooses ir1 or later v3','MEASURED 5408 proved, 3997 keyed, seam 320 px in 26 pieces; 934 eligible-union px held for parent shadow; 1338 eye observations not promoted. LDA-P24-13 returned.','Root chooses (a) ir1 as is, leaving most of the line, then a witnessed-only first pass; or (b) a later v3 under new names, prove before judging.','Root appoints; LDA resolved this still and cannot paint or check it.','No recommendation, no released 28 paint, and no authority to count the withdrawn v2 as proof.','PAINT-ORDER','ROOT DECISION FIRST')}.items():
 kind,done,job,who,wait,typ,status=a
 rd=one(O,f'MAP-READ-{k}-*.md'); draft=one(O,f'{typ}-{k}-*.txt')
 disp=[(i,r) for i,r in enumerate(rr(DIS),1) if r[1].startswith(f'{k} ')]
 evidence=f'{rd}; {draft}; {O}/PAINT-HANDS-5.tsv; {DIS} lines '+','.join(str(i) for i,_ in disp)
 representative=next(r[5] for i,r in disp)
 change(k,kind,done,job,who,wait,evidence,b(rd)+'; '+representative,status)

for k,name in ((24,'KBA-P24-6'),(26,'LDA-P24-14')):
 rd=one(PRE,f'RESOLVE-ORDER-{k}-*.txt')
 sent=ORD/f'{name}_sent.txt'
 kind,done,job,who,wait,_=tailby[k][2:]
 payload=next(r[5] for r in rr(DIS) if r[1].startswith(f'{k} independent'))
 if sent.exists():
  done=f'STATED: sent text exists at {sent}; later receipt/map not established here. Resolve before first paint.'
  kind='Resolve order text filed; map needed'
  status='RESOLVE ORDER FILED; CHECK CUSTODY'
  ev=b(sent)
 else:
  done=f'STATED root plans {name} per r6/STATE.md:1429; no sent order found at freeze. Draft ready, no resolve map.'
  status='RESOLVE DRAFT READY; ROOT APPOINTS'
  ev=f'{ROOTSTATE}:1429; {rd}; {DIS}'
 change(k,kind,done,job,'Choose two distinct eligible resolvers across 24/26; no painting/checking own resolve.',wait,ev,payload,status)

pab={
38:('a and lane/stroke/tint b passed; c measured not judged; d novel passed, dark fault 54 px [1238,357,1248,364), witness-difference and body-colour not proved/not judged.',
    'Checker ordered parent 668152 B and witness 605024 B against builder parent 2277008 B and witness 2295370 B (report prints digest prefixes). Decoded equality UNKNOWN. Checker dark locator 54 [1238,357,1248,364), painter dark locator 22 [384,345,412,396); different scopes/methods, not an averaged count.',
    'Bind the two input encodings and rule on the proved dark fault in the witnessed copy. No redo, upload, new look or new bin inferred.'),
39:('a and lane/stroke/tint b passed; c measured not judged; d proved witness-difference fault 724 px in 34 places; novel and dark not proved/not judged; body-edge no hits (not a whole body clearance).',
    'Checker def-03 m3_t1 (0,0), residual 1; painter (+1,0) gives all 29606 routed supplemental px exact at source(x-1,y). The checker superseded his earlier 27774 nonmatches/join at (0,0); earlier witness-difference 699 in 39 places vs routed rerun 724 in 34 places. Preserve both, use final filed bins only for final run.',
    'Rule on the corrected supplemental binding and the edge-heavy witnessed difference fault, including the 95 px in five places 3+ px inside. No redo, upload, new look or new bin inferred.')}
for k,(bins,diff,nextact) in pab.items():
 md=PA/f'ad/PAB85-ROW{k}.md';t=md.with_suffix('.tsv')
 st=3 if k==38 else 5
 for p,i in ((md,st),(t,st+1)):
  ml=lines(PM)[i-1]
  h=re.search(r', (?:sha )?([a-f0-9]+)',ml)[1]
  n=re.search(r' ([0-9,]+) B,',ml)[1].replace(',','')
  assert digest(p).startswith(h) and str(size(p))==n
 kind='First pass and independent a.–d. filed; root disposition first'
 done='STATED by PAB85 (including his measured figures): '+bins+' '+diff
 who='Root alone rules; painter_ab already read, no new hand unless separately authorized.'
 old=existing(k)
 change(k,kind,done,nextact,who,'Root disposition not filed in examined records. Planner stand-in route is not final result, no generator.',
        f'{PM}:12–24; {md}; {t}; {PICKS}:126; {PATH}:{k}',
        f'{b(md)}; {b(t)}; '+old[4],'ROOT DISPOSITION FIRST; NO NEW PRODUCTION ORDER')

alloc=[]
for prior in qold:
 if prior[0]=='4, 5, 7, 9':
  group=prior.copy()
  group[4]=f'{b(proof)}; {b(pr)}. Exact four target scopes and candidate histories; no current target handoff.'
  group[5]='Prove 3b and 4o separately, on other strips, then confirm still-specific no-record; findings in separate row sheets.'
  alloc.append(group)
 else:alloc.append(qnew.get(prior[0],prior))
by={r[0]:r for r in alloc}
first=['32, 33, 34','23','24','26','38','39','25','28']
q=[by[k] for k in first]+[r for r in alloc if r[0] not in first]
listed=[int(n.strip()) for r in q for n in r[0].split(',')]
assert len(listed)==56==len(set(listed)) and len(tail)==58 and len(changes)==48
assert set(listed)==set(tailby)-{41,71}
assert all(len(r)==28 for r in path)
assert all(path[k-1][:12]==rr(PATH)[k-1][:12] for k in (72,73,74,75,76,77,78,79,80,81,82,83))

now=clock();free=shutil.disk_usage('/').free
assert free>=1200000000
disk=PA/'DISK-PLAN-8.md'
diskline='STATED by painter_ab (DISK-PLAN-8): free at his freeze 1388498944 B; projected about 1426513920 B after all five classes; still short of stage floor 1520435200 B and target 1620000000 B. He states nothing removed, linked, packed or moved. Projection is not current free space or authorization; no cleanup proposed or run here.'
header=grid[1]
owner=grid[s].copy();owner[0]='PATH-11 physical row'
recon=read(OLD).split('## Endpoint and physical-row reconciliation\n\n',1)[1].split('## Outstanding owner-by-owner record',1)[0].strip()
recon=recon.replace('after the filed witness-only first passes and the separate a.–d. now ordered, not yet filed','are on the Planner recorded stand-in route; first passes and distinct a.–d. filed, with named d faults and root’s dispositions still owed')
recon=recon.replace('The five Job 1 owners have only a working prospective stand-in route, still blocked on resolve and later checks; it is not a Planner disposition.','The five map owners have a working prospective stand-in route, not a Planner disposition: two awaiting resolve, two with proved scopes for root, and one with no proved bare-floor scope.')
recon=recon.replace('**Recorded stand-in: 3 owners**: rows 38 and 39 are','**Recorded stand-in routes: 3 owners**: rows 38 and 39')

path_md=f'''# Phase 24 path to done at PATH-11 | {now}

## ORDER NOW

First qualify an independent hand for the three-still AT96-3 floor look. It advances three owners if the gate clears, but is not dispatchable yet. The immediate one-still production option is row 23 if root selects and checks one hand. Rows 24/26 need two distinct appointments; 38/39 have independent technical reads on disk and must go to root, not back to painters. No authorizations or orders issued here. “Stills advanced” counts potential owners moved one step if the gate clears, not approvals or finishes.

{tab(header,q)}

## Endpoint and physical-row reconciliation

{recon}

Station and routing: {diskline} {ref(disk,'3,15')}; {ref(DM,'2–12')}. MEASURED free on / at this PATH-11 freeze: {free} B.

## Outstanding owner-by-owner record

{tab(owner,[r for r in tail if r[0] not in ('41','71')])}

## No production order

{tab(owner,[r for r in tail if r[0] in ('41','71')])}
'''
cn=f'''# PATH-11 changes | {now}

MEASURED: PATH-10 input {b(PATH)}, SHA-256 {digest(PATH)}. PATH-11 retains 82 physical records, row = physical line, 70 owners and 12 linked displays. ORDER NOW contains 56 unfinished owners; no aliases added and no page altered. {len(changes)} owner records updated. Free on / at freeze {free} B.

STATED: {diskline} {ref(DM,'2–12')}; {ref(disk,'3,15')}. PAB85's independent reads were filed, not blank; the fault bins are records, not new Planner rulings. {ref(PM,'12–24')}. Root only sends orders; PCD59 produced none.

UNKNOWN: exact recovery outcomes for all thirteen, all admission decisions, any final page disposition for 38/39, and full blind clearance. Worked picks on the five map rows are not Planner approval. Row 37 remains Planner-dependent. a2 is not judged.

## Owner changes

{tab(['Row','New route','Record, not approval','Evidence'],[(k,*changes[k]) for k in sorted(changes)])}

## Discrepancies to retain

- **38**: {pab[38][1]} {PA}/ad/PAB85-ROW38.md:35–40.
- **39**: {pab[39][1]} {PA}/ad/PAB85-ROW39.md:18–19,25–26,32–38.
- **30**: STATED earlier S13 route and absent m2 in public predecessor/replacement carry stay distinct. A final root-only membership and disposition is still owed.
- **56**: PATH-9 says AT183-1_R1b and local measured data says AT183-1_S3, with the same file and hash. Neither label grants admission.
- **55/56/57, 62/68, 64**: same decoded pixels are not admission; two hold variants have no distinct existing slot; row 64 has a byte-identical comparison asset, not the current primary.
- **4o on 10/13**: the KBB tables put “passed” in their current Bin column, and “not judged” in Earlier hand. Do not transfer a prior not-judged entry to this check or infer a whole-take pass. See ROOT-DECISIONS.md and the quoted headers in the KBB reports.
- **28**: LDA's pick (a) in {ORD}/LDA-P24-13_note1_sent.txt is a pre-run scope note, not acceptance of the returned ir1. PCD59 asks root to record the post-run choice. No scope is silently promoted.
'''
sheetfile='ADMIT-SHEETS.md'; recfile='RECOVERY-SHEETS.md'
records={sheetfile:'\n'.join(sheet)+'\n',recfile:'\n'.join(rectxt)+'\n',
 'PHASE24-PATH-11.tsv':tsv(path),'PATH-11-CHANGES.md':cn,
 'PHASE24-PATH-TO-DONE-AT-PATH-11.tsv':tsv([['ORDER NOW'],header,*q,[],owner,*tail]),
 'PHASE24-PATH-TO-DONE-AT-PATH-11.md':path_md}
for f,z in records.items():write(f,z)
names=[*records,'job4.py']
write('SHA256SUMS-JOB4',''.join(f'{digest(O/f)}  {f}\n' for f in names))
