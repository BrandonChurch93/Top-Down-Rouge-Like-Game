import csv, io, re, subprocess, shutil
from pathlib import Path
from job1 import O,M,PRE,ORD,MAIL,DATA,write,tsv,tab,clock

H=['look_developer_a','look_developer_b','horse_builder_a','horse_builder_b','knight_builder_a','knight_builder_b','painter_ab','painter_ef','painter_cd']
LA,LB,HA,HB,KA,KB,PA,PE,PC=H
P10=PRE/'PHASE24-PATH-10.tsv'
Q10=PRE/'PHASE24-PATH-TO-DONE-AT-PATH-10.tsv'
EX=M/'out/pcd48/PHASE24-PACKETS.md'
PICKS=Path('r6/kit/ROOT-PICKS-376-ON.md')
PACK=M/'out/pcd52/PACKET-PLAN.md'
RT=ORD/'PCD59_sent.txt'
PAB=MAIL/'MAIL-0212PM-painter_ab-PAB85-JOB2-handin.txt'
SCOPE={
4:('AT1-1_m3_t1',37,{LA:'LDA-P24-3:6,10–11',PA:'PAB65:6,11–12'}),
5:('AT1-1_m4_t1',58,{PA:'PAB64:6,13; PAB67:23',KB:'HBB-P24-2:55 (m9 witness scope); KBB-P24-8'},),
7:('AT93-1_m6_t2',39,{LA:'LDA-P24-3:6,34–35',PA:'PAB65:6'}),
9:('AT2-5_m1_t1',41,{LA:'LDA-P24-3:6,58–59',KB:'KBB-P24-1:4,7–8'}),
16:('AT3-1_m1_t1',63,{HA:'HBA-P24-8:6; HBA-P24-9:4–18',KA:'KBA-P24-3:8; KBA-P24-3b:5–12',PA:'PAB68:8,13–17'}),
19:('AT3-1_m4_t1',65,{KA:'KBA-P24-3b (row 19)',KB:'KBB-P24-10:6',LA:'LDA-P24-7 (exact _h4)',PA:'PAB68:8,13–17'}),
36:('AT21-3_m1_t1',72,{HA:'HBA-P24-1:4',LA:'LDA-P24-1:8–13',KB:'KBB-P24-9 (exact d3)',PA:'PAB67:8,14–15'}),
45:('AT23-6_m3_t1',53,{HA:'HBA-P24-7:6',KA:'KBA-P24-2:6,9',LA:'LDA-P24-4 (exact d2)',KB:'KBB-P24-11 (exact d3)',PA:'PAB73:6,18–21'})}
BASE={4:[HA,HB,LB,PC,PE],5:[HA,HB,LB,PC,PE],7:[HA,HB,LB,PC,PE],9:[HA,HB,LB,PC,PE],
      16:[HB,LB,PC],19:[HB,LB,PC],36:[HB,KA,LB,PC],45:[HB,LB,PC]}
EXTRA={
 (5,KB):f'{M}/inbox/ROOT-CHECK-x_kbb_P24_8_m9_stage2_r1.tsv:1–8 (source m9 proof; row-5 linkage comes from PATH-10:5 and PAB67:23)',
 (19,KA):f'{ORD}/KBA-P24-3b_sent.txt:19–30',
 (19,LA):f'{M}/inbox/x_lda_P24_7_row19/LDA-P24-7 AT3-1_m4_t1.md:11–36,114–115',
 (36,KB):f'{M}/inbox/x_kbb_P24_9_row36/KBB-P24-9-CHECK.md:8–13,34–48',
 (45,LA):f'{M}/inbox/x_lda_P24_4_row45/LDA-P24-4-row45.md:5–15,80',
 (45,KB):f'{M}/inbox/x_kbb_P24_11_row45/KBB-P24-11-CHECK.md:11–15,97–111'}
PROOF={
 4:'Missing proved/no-record 3b and 4o qualification on other strips under pick 425. Require each question’s positive and negative controls at final size and main prerequisites. a2 and 5b remain separate.',
 5:'Missing proved/no-record 3b and 4o under pick 425; freeze overlapping scopes or use separate independent readers. No same-method retake, no 5j tie or a2 inference, and do not transfer the maker _h1 line-6 pass to the bare take.',
 7:'Missing separate proved 3b and 4o qualification under pick 425 on other strips; 5b remains separate. No target cards now.',
 9:'Missing separate proved 3b and 4o qualification under pick 425. Preserve the prior scoped 4o pass; qualification is not an order to repeat passed places.',
 16:'Missing exact shield-outline and held-toe proof under definition 07 with separate must-pass/must-fail controls. HBA replay is scoped and does not qualify the route; a2 is not judged.',
 19:'Missing a different proved _h4 method (2 ink px mask fault remains). Separate shield/boot hold from exact _h4 bare test; bind controls and the changed method before appointment.',
 36:'First rebind _d3 mask provenance where hashes disagree despite equal counts. Then separate held stripe, two m2-fed strips and blind unwitnessed floor; the last is reserved as potential painter_ef work, not the technical packet. Prove each definition with its own positives/negatives.',
 45:'Missing proved different-method read on dark sliver and (721,315) cannot-tell; keep _d2 and _d3 mask faults. Bind exact parent/take/masks and prove separate controls before reading.'}

def draftwrite(name,s):
 p=O/name
 if p.exists():
  assert not (O/'SHA256SUMS-JOB2').exists() and p.stat().st_nlink==1 and shutil.disk_usage('/').free>=1200000000
  assert 0<len(s.encode())<2000000
  p.write_text(s)
 else:write(name,s)

def rows(p):
 with p.open(newline='') as f:return list(csv.reader(f,delimiter='\t'))
def fmt(p):
 return f'{p} ({Path(p).stat().st_size} B)'
def src_j(s):
 return '; '.join(str(ORD/f'{a}_sent.txt')+(':'+b if sep else '') for a,sep,b in (j.strip().partition(':') for j in s.split(';')))

def scan():
 pats=['seat','score','answer','result','crosswalk','key','blind']
 exclude=['!**/*'+''.join('['+c+c.upper()+']' for c in x)+'*' for x in pats]
 exclude+=['!**/root_only/**','!**/root_view/**','!**/root_masks/**','!**/ROOT-ONLY*','!**/*[Hh][Bb][Bb]*13*/**','!**/*[Hh][Bb][Bb]*14*/**','!**/*[Hh][Bb][Bb]*13*','!**/*[Hh][Bb][Bb]*14*','!**/pcd59/**','!**/pcd58/**']
 o=[]
 args=['rg','-l','-i']
 for g in ['*.md','*.tsv','*.txt']+exclude:args+=['-g',g]
 for k,(stem,_,_) in SCOPE.items():
  pred=stem.rsplit('_',1)[0].replace('_m','[_ ]m')+r'(?:[_ ]|\b)'
  r=subprocess.run(args+[pred,str(M/'briefs'),str(M/'inbox'),str(M/'out'),str(MAIL)],capture_output=True,text=True)
  assert r.returncode in (0,1),r.stderr
  for l in sorted(set(r.stdout.splitlines())):o.append([k,l])
 write('PROOF-SEARCH.tsv',tsv([['row','allowed candidate record (a spelling hit, not a person exposed)'],*o]))
 return {k:sum(1 for n,_ in o if n==k) for k in SCOPE}

def return_scope(nums):
 result=[]
 q=rows(Q10)
 qp={r[0]:r for r in q[2:q.index([])]}
 for k,(stem,line,new) in SCOPE.items():
  for hand in H:
   if hand in BASE[k]:
    st='NO; exposure established'; ev=f'{EX}:{line} (named original mask, paint, witness or read record)'
    if hand==PE and k in (4,5,7,9):ev+=f'; {PICKS}:77 (pick 419)'
   elif hand in new:
    st='NO for exact no-record requirement' if (k,hand)!=(5,KB) else 'HOLD; related witness record, target viewing UNKNOWN'
    ev=EXTRA.get((k,hand),src_j(new[hand]))
   elif hand==PE and k==36:
    ev=f'{PICKS}:90 (pick 429)';st='UNKNOWN exact record; reserved blind candidate only'
   else:
    ev=f'No exact exposure found in screened records (PROOF-SEARCH.tsv, row {k}, {nums[k]} candidate paths); checked {EX}:{line} and newer Phase 24 orders. Own/root confirmation required.'
    st='UNKNOWN; no record found, not qualified'
   result.append([k,stem,hand,st,ev])
 write('PROOF-HANDS.tsv',tsv([['row','exact still','hand','exposure screen, not proof','evidence'],*result]))
 out=['# Proof or no-record appointment first','',
 'MEASURED: searched candidate public sent orders, saved mails, inbox hand-ins and status narratives by exact still and its short spelling. No older protected files or forms were opened. A positive viewing/production record bars a no-record role; an empty search is not certification. None of these target orders can be sent as-is.','']
 for k,(stem,_,_) in SCOPE.items():
  rr=[x[2:] for x in result if x[0]==k]
  c='; '.join(x[0] for x in rr if x[1].startswith('UNKNOWN')) or 'none'
  out.extend([f'## Row {k} | {stem}','',
     f'No exact record found in the allowed search: {c}. Check the hand’s own record, reservation and strip exposure before any appointment.',
     '',tab(['Hand','Screen','Record with line'],rr),'',
     f'Missing proof: {PROOF[k]}',
     f'Current payload (history only, not a dispatch): {qp.get(str(k),qp["4, 5, 7, 9"])[4]}.',
     f'Evidence: {P10}:{k}; {PACK}:17–35; {PICKS}:85–86 (picks 424–425).',''])
 write('PROOF-FIRST.md','\n'.join(out)+'\n')

def payload(draft):
 lines=draft.read_text().splitlines()
 if draft.name.startswith('RESOLVE'):
  attach=[]
  for s in lines:
   m=re.match(r'- NATIVE PARENT (.*?) \| archive \d+ B \| member (\d+) B',s)
   w=re.match(r'- WITNESS (.*?) \| (\d+) B',s)
   if m or w:
    p,n=(m or w).groups();attach.append(f'{p} ({n} B)')
   m=re.match(r'- (r6/.*?) \([^)]*\) \| (\d+) B \| SHA-256',s)
   if m:
    p,n=m.groups();attach.append(f'{p} ({n} B)')
  attach.append('Effective masks: attach exact named members listed in draft, a single root-built ZIP, byte count unknown until packed; no picture copied here.')
  return '; '.join([fmt(draft),*attach])
 rr=[fmt(draft)]
 for t in lines:
  if ' | SHA-256 ' not in t or not re.match(r'^r[56]/',t):
   continue
  p,n,_=t.split(' | ',2)
  if '!' in p:continue
  rr.append(f'{p} ({n})')
 return '; '.join(rr)

def reason_for(hand):
 return 'Separation and availability verified by root before dispatch. Ready text and exact source bytes exist; not an appointment.' if hand in H[:6] else 'No positive permission inferred.'
def dispatch():
 hh=rows(O/'PAINT-HANDS-5.tsv')
 look={r:f'{M}/out/pcd56/PAINT-HANDS-2.tsv:{i}' for r,i in [(32,41),(33,86),(34,131)]}
 look.update({r:f'{M}/out/pcd57/PHASE24-PATH-9.tsv:{r}; {PICKS}:77' for r in (48,50,53,69,70)})
 remit=[]
 def order(h,key,n,status,why,draft,transport):
  remit.append([h,key,n,status,why,payload(draft) if isinstance(draft,Path) else draft,transport])
 for hand in H:
  remote=hand in H[:6]
  transport=('Root mails exact named files or archive members, up to 10 files/mail and each ≤3400000 B; verified split by still if needed, no opaque history to a reader.' if remote else 'Root shares exact workspace paths after confirming same disk; otherwise use the same mail cap. No picture duplicated by this job.')
  for n,line in enumerate(hh[1:],2):
   row,stem,who,role,state,*_=line
   if who!=hand or role!='paint first pass' or state!='YES' or row not in ('23','28'):continue
   draft=O/f'PAINT-ORDER-{row}-{stem}.txt'
   order(hand,f'{row} witness-only first paint',1,
         'READY FOR ROOT APPOINTMENT' if row=='23' else 'HOLD; ROOT CHOOSES WHETHER IR1 STANDS',
         f'{O}/PAINT-HANDS-5.tsv:{n}; {O}/MAP-READ-{row}-{stem}.md. '+reason_for(hand),draft,
         transport+' For off-disk paint: one native PNG, four source WebPs (omit zero donors only if root verifies proof replay stays possible), one native mask ZIP, one proof/runner ZIP, one selector ZIP if applicable, and draft text; no read plates.')
  if hand in (KA,HA,LA):
   for k,i in [(24,2),(26,4)]:
    draft=PRE/f'RESOLVE-ORDER-{k}-AT97-1_m{i}_c_t1.txt'
    order(hand,f'{k} independent resolve',1,'ROOT SELECTS TWO DISTINCT APPOINTMENTS; NO SENT ORDER FOUND',
          f'{RT}:7–9; {O}/PAINT-HANDS-5.tsv. This hand resolved another AT97-1 still, not this one; other work, exact exposure and no-record statement to be checked by root.',
          draft,transport+' Six-file pattern: native member + one exact masks ZIP + four original witnesses; draft in mail body.')
  if hand in (KA,LA):
   draft=O/'PROOF-ORDER-25-AT97-1_m3_c_t1.txt'
   order(hand,'25 new-method proof',1,'CONDITIONAL; PROOF DRAFT, ROOT APPOINTS',
         f'{O}/MAP-READ-25-AT97-1_m3_c_t1.md; {RT}:13–19. HBA is excluded; exact-m3 independent status of this hand requires root and own check. Do not copy the failed method.',
         payload(draft)+'; unchanged historical masks and payload by exact member and bytes in '+fmt(PRE/'RESOLVE-ORDER-25-AT97-1_m3_c_t1.txt')+'. Freeze before viewing eye/failed reports; they are root context, not answers.',
         transport+' Send native plus four original witnesses, then safe unchanged input mask archive; do not teach failed target bins or use eye map as truth.')
  if hand==PE:
   for row,ev in look.items():
    order(hand,f'{row} floor look',0,'UNKNOWN; NO DISPATCH',f'{ev}; no positive full blind clearance. LOOK-PACKET-PLAN.md:13–16.',fmt(PRE/'LOOK-PACKET-PLAN.md'),'Neutral packet only if an exact set is eligible and qualified. It is not: the whole eight-target packet has no cleared hand.')
   for r,why in [(8,'N10 returned; root recovery only.'),(47,'N10 returned; root recovery only.'),
     (27,'TIE-1 held; exclusion under pick 429 for exposure to source revisions, not eligibility.'),
     (35,'No disqualifier found for floor only, not cleared; exact class/target unbound.'),
     (36,'Potential reserved unwitnessed-floor reader only; exact bound mask/neutral proof needed. Do not expose technical packet.'),
     (40,'No disqualifier found for exact floor-edge only, not cleared; prior disposition/pair unbound.')]:
    order(hand,f'{r} reserved/historical route',0,'NOT READY',f'{PACK}:40–43; {PICKS}:77,90; {PRE}/RECOVERIES.md row {r} where applicable. {why}','Root private binding; no outward material cleared.','No transfer.')
   order(hand,'4/5/7/9 3b/4o and 3/6 P8-D3',0,'NO; DOCUMENTED EXPOSURE',f'{PICKS}:77; {PACK}:39.','None.','No transfer.')
  if hand==PA:
   order(hand,'38/39 independent a.–d.',0,'HAND-IN FILED; NO REISSUE',f'{PAB}:2–7,12–27. Root disposition pending.',f'{fmt(M/"out/pab85/ad/PAB85-ROW38.md")}; {fmt(M/"out/pab85/ad/PAB85-ROW39.md")}.','Already on shared disk, root record only.')
  if hand==PC:
   order(hand,'ORDER NOW',0,'NO PRODUCTION DISPATCH','PCD59 assigns worksheets, not production; exact history and drafting exposure bar blind work.','None.','No transfer.')
 orderidx={h:i for i,h in enumerate(H)}
 remit.sort(key=lambda r:(orderidx[r[0]],-r[2],not r[3].startswith('READY'),r[1]))
 draftwrite('DISPATCH-1.tsv',tsv([['hand','order or blocked reservation','stills it could advance if prerequisite clears','state at freeze','evidence and gate','exact on-disk payload / bytes','delivery if root orders'],*remit]))
 draftwrite('DISPATCH-1-NOTES.md',f'''# Dispatch screen | {clock()}

Five alternative hand/order pairs for row 23 are ready for root appointment, advancing one owner total, not five. Nothing was sent. The three-still look would advance most in one scope but is not eligible for any of the nine hands on the evidence ({PRE}/LOOK-PACKET-PLAN.md:13–16). The five other target looks in that mixed packet are also not dispatchable. Painter_ef is reserved for blind work and no ready seat was established. Separate candidate or blocked routes are recorded, not reserved work authorization.

Rows 24/26 are pending root's choice of two distinct resolvers. Row 25 has a new-method proof draft and no proved paint; row 28 waits for root to choose the ir1 route or ask for a different test, no recommendation. Rows 38/39 returned PAB85 JOB 2 already (saved mail 2:12 PM); treat their check bins as filed, not a repeat order or stand-in admission. Admissions, protected recovery, root decisions and Planner wording remain with root, not one of the nine dispatches. Eight proof-first rows are in PROOF-FIRST.md with the full nine-way exposure table and search audit.

Transport: the six builders/developers are treated as the off-disk recipients; if anyone's disk identity is not verified, use the same cap. Root alone sends; this job made no pack or copy. Paint packs use exact loose files/members from the draft, at most ten attachments and at most 3,400,000 B per file. For any future eligible blind issue, the neutral folders, transport sequence and qualification are specified at LOOK-PACKET-PLAN.md:18–23; no private file, effect labels or past reply travels with it.
''')

if __name__=='__main__':
 import sys
 if '--dispatch-only' not in sys.argv:return_scope(scan())
 dispatch()
