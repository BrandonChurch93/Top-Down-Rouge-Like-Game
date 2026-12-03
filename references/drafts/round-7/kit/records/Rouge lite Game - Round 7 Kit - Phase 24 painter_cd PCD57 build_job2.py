"""Reproduce PATH-9 ledger, change log and private root-only-in-recipient routing files."""
import csv, io, hashlib, shutil, subprocess
from pathlib import Path
from collections import Counter

O=Path(__file__).parent
OLD=O.parent/'pcd56'
P=OLD/'PHASE24-PATH-8.tsv'
T=OLD/'PHASE24-PATH-TO-DONE-AT-PATH-8.tsv'
I=Path('r6/marks/inbox')
B=Path('r6/marks/briefs/dec01_p24')
M=Path('r6/kit/redraw/inbox/x_mail_dec2')
R='r6/kit/ROOT-PICKS-376-ON.md'
PP='r6/pp/in/mail_pp_dec2_1242.txt'
Q=B/'PCD57_sent.txt'
EX='r6/marks/out/pcd49/EXCLUDE-'
H2=OLD/'PAINT-HANDS-2.tsv'
H3=O/'PAINT-HANDS-3.tsv'
O2=O.parent/'pcd55/ORDER-HANDS-2.tsv'
S='r6/marks/out'
F81=Path(S)/'pab81'
F82=Path(S)/'pab82'
F83=Path(S)/'pab83'
def safe(p):
 p=Path(p)
 assert not any(x=='game' or x.startswith('ROOT-ONLY') or any(z in x.lower() for z in ('seat','score','root_only','root_view')) for x in p.parts)
 assert not str(p).startswith(('r6/state/keys/','r6/kit/blind/','r6/kit/redraw/root_only/','r6/marks/out/root_masks/','/dev/shm/'))
 return p
def read(p):return safe(p).read_text()
def rows(p):return list(csv.reader(read(p).splitlines(),delimiter='\t'))
def headfile(p):
 q=safe(p)
 return f'{p} ({q.stat().st_size} B)' if q.is_file() else f'{p} (not present at this path)'
def digest(p):
 h=hashlib.sha256()
 with safe(p).open('rb') as f:
  for x in iter(lambda:f.read(65536),b''):h.update(x)
 return h.hexdigest()
def bound(p,size,sha):
 assert safe(p).stat().st_size==size and digest(p)==sha
 return f'{p} | {size} B | SHA-256 {sha}'
def flush_tsv(values):
 s=io.StringIO();csv.writer(s,delimiter='\t',lineterminator='\n').writerows(values)
 return s.getvalue()
def esc(s):return str(s).replace('|','&#124;').replace('\n','<br>')
def mrow(a):return '| '+' | '.join(map(esc,a))+' |'
def section(head):
 return [mrow(head),'| '+' | '.join('---' for _ in head)+' |']
def fileset(pp):return '; '.join(map(headfile,pp))
def loc(p,line):return f'{p}:{line}'
def hlines(p,i):
 out=[j for j,x in enumerate(rows(p),1) if x[0]==str(i)]
 assert out and out==list(range(out[0],out[-1]+1))
 return f'{p}:{out[0]}–{out[-1]}'
def hand_names(p,i,role):
 return ', '.join(x[2] for x in rows(p)[1:] if x[0]==str(i) and x[3]==role and x[4]=='YES')

base=rows(P); NEW=[r[:] for r in base]; oldlive=rows(T)
assert len(base)==83 and all(len(r)==26 for r in base)
assert digest(P)=='8a33da2aeeef5c705953a0825882d8828ff9ef4e0aaca11fa1ea26e4a975d920'
changed={32,33,34,38,39,41,83}
take_data={
 32:('x_ldb_P24_9_row32_partB','AT4-3_m1_t1_bare_r3_t1.webp',2237452,'8545c2f888fbcbccd7b4d08e8847ec888fbfdfa858445b71bc4f42371cf1a281','x_ldb_P24_9_row32_partB','AT4-3_m1_t1_bare_r2_t2.webp',2238172,'26de1a5bffe7d9064a1c1b9d42e64d1e9662aea30eb5548cf5aa5e4f3155240c'),
 33:('x_hbb_P24_7_A_row33','AT4-3_m2_t1_bare_r3_t2.webp',2133108,'4d4c27fd4c158bb117dfa11454c5d612b563ef93abd0960162f0e4e25ccf762a','x_hbb_P24_7_A_row33','AT4-3_m2_t1_bare_r2_t2.webp',2132754,'6aaf69801d47a710afd5c64a3af052fa2eeefe688d7ef5c086011ff3827b7f19'),
 34:('x_kbb_P24_13_A_row34','AT4-3_m3_t1_bare_r3_t2.webp',2056564,'cb1426722a2f84565059cc9184e953d5b3861f03bf58df949ab3b68f32dce4e0','x_kbb_P24_13_row34_partA','AT4-3_m3_t1_bare_r2_t1.webp',2056760,''),
}
initial_later={
 32:'PAB82-A on r3_t1: a had one fault under the single-offset wording only; all other a clauses held. b lane/stroke/tint passed; c measured not judged; d novel and dark passed, body edge not judged. PAB82-B only re-read and passed the restated clause; remain on r3_t1.',
 33:'PAB82 on r3_t1: a passed, b lane/stroke/tint passed, c measured not judged, d novel and dark passed, body edge not judged. The unproved outline finding prompted the one mend, not a proved failure bin.',
 34:'PAB82 on r3_t1: a passed, b lane/stroke/tint passed, c measured not judged, d novel and dark passed, body edge not judged. The unproved outline finding prompted the one mend; the r3_t1 dark bin does not stand for r3_t2.',
}
a_mail={32:'MAIL-1203PM-look_developer_b-LDB-P24-9-A-take2-and-partB-row32-handin.txt',33:'MAIL-1211PM-horse_builder_b-HBB-P24-7-A-row33-mend-handin.txt',34:'MAIL-1212PM-knight_builder_b-KBB-P24-13-A-row34-mend-handin.txt'}
b_mail={32:'MAIL-1214PM-painter_ab-PAB82-B-item1-row32-clause-handin.txt',33:'MAIL-1217PM-painter_ab-PAB82-B-item2-row33-take2-handin.txt',34:'MAIL-1218PM-painter_ab-PAB82-B-item3-row34-take2-handin.txt'}
order={32:'LDB-P24-9',33:'HBB-P24-7',34:'KBB-P24-13'}
chkin={32:F82/'PAB82-ROW32-K7X.md',33:F82/'PAB82-ROW33-T2.md',34:F82/'PAB82-ROW34-T2.md'}
first={32:'a passed; b lane, white stroke and tint passed; c measured not judged; d not judged (novel 0, dark locator 28 px [707,471,715,476), STATED parent/witness crevice, no new bin).',
       33:'a passed; b lane, white stroke and tint passed on stated support, off the 157-px key; c measured not judged; d passed (novel and dark 0).',
       34:'a passed; b lane, white stroke and tint passed on stated support, off the 114-px key; c measured not judged; d not judged (novel 0, dark locator 28 px [708,472,715,477), STATED parent/witness crevice, no new bin).'}
later={32:'a passed after PAB82-B reworded the overly narrow PAB82-A one-offset clause: 7464 m7-keyed px in 233 columns, 230 adjacent pairs, 0 off column offset, max step 1 each channel. b (lane, white stroke, white tint) passed. c measured, not judged. d novel colour and dark patch passed; d body edge not judged: unproved locator reports 35 laid px (12 m7, 23 call), not a body finding.',
       33:'Newest take: a passed; b lane, white stroke and white tint passed; c measured, not judged; d novel colour and dark patch passed (0 and 0); d body edge not judged: unproved locator reports 13 still-laid px (7 m7, 6 call), not a body finding. The maker STATED the six call px are a floor pocket. 25 far px put back bit for bit; call key 564 unchanged; left key 135.',
       34:'Newest take: a and b (lane, white stroke and white tint) passed; c measured, not judged; d novel colour passed, d body edge not judged (unproved locator 5 still-laid call px); d dark patch not judged ([361,469,367,475), 25 laid call px vs 24 on take 1; STATED reader at 400% sees parent shading, not proved). PAB83: 8 places on 10068 untouched parent-band px, 0.795 per 1000; rows 32/33 parent-band rates 0.974/1.128; take 2 equals parent on all 10068; fresh planted shadow gives 1 place of 29 px; laid place 1 in 97 px, 10.3 per 1000, interpretation UNKNOWN; no fresh bin. 6 call px put back; second file remains r2_t1.'}
dnotes={32:'The actual LDB hand-in reports 29 RGB changes from r2_t1 to r2_t2 and 7464 laid from 7493 far px, where pick 450 describes the 28 flagged sac px and the instruction to restore those 28. Carry both, not 28 as the recorded image difference. Pick 452’s original one-offset clause does not stand after pick 453/PAB82-B. PAB82-B mail filename/saved message stamp is 12:14 PM; the K7X file reports a run about 12:16 PM. They refer to different recorded events and cannot be reduced to one timestamp.',
        33:'Pick 451 and PAB82 report 32 far + 6 call suspect on take 1, an unproved locator not a verdict. The reader on take 2 verifies 25 far px restored, leaving 7 far + 6 call still flagged, not 38 restored. PAB82-B item 2 stays the take-2 file of record.',
        34:'Pick 454 and PAB83 agree on the bin. PAB82-B reports blurred L* 22.2–23.0 at the place; PAB83 reports 22.15–23.02, mean 22.59. Keep both readings as printed; do not round either or substitute one for the other. PAB82’s take-1 d dark pass does not transfer to take 2. Pick 447 describes the two-pass order; PAB82-B confirms there is no r2_t2 for this row.'}
now=subprocess.check_output(['date','+%H:%M:%S %Z, %a %b %d %Y'],env={'TZ':'America/Boise'},text=True).strip()
change_doc=[f'# PATH-9 changes | {now}','',
 'Only physical rows 32, 33, 34, 38, 39, 41 and 83 changed from PATH-8 in the PCD57 scope. The 26 columns and all 82 record positions are preserved. Page code, take, file and SHA-256 columns are unchanged; a new technical take is not a page substitution. Picks 455 and 458 concern other work; they move no Phase 24 row.','',
 'MEASURED labels apply to bound files, mask counts and attributed independent instrument results. STATED identifies the speaker’s order, eye reading or ruling. UNKNOWN covers any unproved attribution, blind qualification or page admission; no look approved. A test is proved before it judges; a2 stays not judged under pick 424.','',
 '## Rows 32 to 34: later passes filed, not admitted','',
 'STATED by root, picks 445–449: the far mask is the intersection of two eye reads at 400%, inside unsupported and outside unresolved. Both coded clear-floor proofs failed; they do not judge. Root measured 7493 / 7502 / 8021 common px; source AT96-3_m7_t1 is (0,0) integer and Round 6 generator-laid floor, not witnessed by a Round 5 parent. Part A used that already-made source; Part B used one new generator call each on the limited rest route only and original roots/first passes were retained. No further mend or call is ordered.','']
take={}; backing={}
for i,(d,n,sz,sha,d2,n2,sz2,sha2) in take_data.items():
 a=I/d/n; a2=I/d2/n2
 if i==34:
  loader=read(F82/'load82.py')
  import re
  matches=re.findall(r"['\"]([^'\"]*AT4-3_m3_t1_bare_r2_t1\.webp)['\"],\s*(\d+),\s*['\"]([a-f0-9]{64})",loader)
  assert len(matches)==1
  sz2,sha2=int(matches[0][1]),matches[0][2]
 take[i]=a; backing[i]=a2
 p3=bound(a,sz,sha); p2=bound(a2,sz2,sha2)
 mail=M/a_mail[i]; reader=M/b_mail[i]
 read(mail);read(reader)
 for p,key in [(F81/f'PAB81-ROW{i}.md','not judged'),(F82/f'PAB82-ROW{i}.md','not judged'),(chkin[i],'passed')]:
  assert key in read(p)
 ev=f'{R}:115–124 (445–454); {B}/{order[i]}_sent.txt; {B}/{order[i]}-A_sent.txt; {mail}; {F81}/PAB81-ROW{i}.md; {F82}/PAB82-ROW{i}.md; {reader}; {chkin[i]}'
 if i==34:ev+=f'; {F83}/PAB83-ROW34-DARK.md:18–56; {M}/MAIL-1244PM-painter_ab-PAB83-row34-dark-handin.txt'
 r=NEW[i-1]
 r[11]=ev
 r[12]='Painted and independently read on the newest take; only blind look open. '+later[i]
 r[13]=ev
 r[14]='Blind look on the three exact newest takes as one AT96-3 strip scope; no further mend.'
 r[15]='Root orders only after no-record blind qualification; named eligible hand UNKNOWN in allowed records. Exclude all known exposed hands, especially painter_ab (PAB81/82/83). painter_ef reserved, not presumed cleared.'
 r[16]=f'MEASURED newest {p3}. Part A/backing {p2}. First pass PAB81: {first[i]} Latest later pass per PAB82/PAB82-B'+('/PAB83' if i==34 else '')+': '+later[i]
 r[17]='Exact takes on disk; qualified unexposed blind hand and final blinded presentation UNKNOWN. No further technical order; only Brandon can approve a look.'
 r[18]=ev
 r[25]=f'PCD57 since PATH-8: Parts A/B and one mend filed, then independent PAB81–83 as applicable. {dnotes[i]} Keep PCD56 first-pass provenance at {P}:{i}; PCD57 changes only recorded technical take/status.'
 change_doc += [f'### Row {i}: {r[4]}','',f'- **MEASURED assets**: new {p3}. Backing {p2}.',f'- **PAB81 first pass** ({F81}/PAB81-ROW{i}.md): {first[i]}',f'- **Initial later-pass read**: {initial_later[i]}',f'- **Current later-pass read**: {later[i]}',f'- **Differences and scope**: {dnotes[i]}',f'- **Orders and source records**: {ev}.','']

change_doc += ['## Rows 38 and 39: witness-only stand-ins','']
drafts={}
set_data={38:('AT21-4_m1_t1',('AT21-4_m3_t1',),64117,46283,10490,307,10183,10218,73,159),39:('AT22-4_m1_t1',('AT22-4_m3_t2','AT22-4_m3_t1'),51001,39817,37994,2875,35119,4335,374,1786)}
for i,(stem,w,fp,old,held,cand,nw,unr,ur_old,seam) in set_data.items():
 r=NEW[i-1]
 draft=O/f'PAINT-ORDER-{i}-{stem}.txt'; drafts[i]=draft
 assert f'{seam} px' in read(draft)
 h=hlines(H3,i); HBA=I/f'x_hba_P24_13_row{i}'/f'HBA-P24-13 {stem}.tsv'
 ev=f'{PP}:6; {R}:126 (456); {Q}:13–19; {HBA}; {draft}; {h}'
 r[11]=ev; r[12]='First witness-only pass drafted; not yet ordered. Ends as recorded stand-in, not complete floor replacement.'
 r[13]=ev
 r[14]='Root may send the one drafted witness-only paint order; no generator.'
 r[15]=f'Paint YES: {hand_names(H3,i,"paint first pass")}. Keep {hand_names(H3,i,"bare check a.–d., second hand")} as separate scoped technical check candidates. painter_ef reserved; blind clearance UNKNOWN. {h}'
 r[16]=f'MEASURED frozen footprint {fp} px including {old} old mark; 0 overlap with body/unresolved/unsupported. Preserve {held} old-mark px under unsupported ({cand} candidate and {nw} with no qualified further witness in PCD55); protect all {unr} unresolved incl. {ur_old} old mark. Record fixed seam of {seam} footprint px adjacent to retained old mark. Painter must prove actual witness support and key any unwitnessed part; independent a.–d. later, no generator.'
 r[17]='First pass not sent and check take not made. Root appoints separate paint/check hands and packs exact files. When filed, record stand-in, held count and seam; optional further work only if newly ordered.'
 r[18]=ev
 r[25]=f'PCD57 replaces pending ruling: Planner point 4 and pick 456 authorize only the witnessed part of this resolved _r1; draft {headfile(draft)}. Path-8 mask evidence retained at {P}:{i}.'
 change_doc += [f'- **Row {i}**: {r[12]} {r[16]} {ev}.']

change_doc += ['','## Rows 41 and 83: one linked recorded stand-in','',
 f'STATED by Project Planner at 12:42 PM MT: “one recorded stand-in for the two” ({PP}:7). Pick 457 ({R}:127): no mask order and no paint order. Row 41 owns AT22-5_m1_t1; 83 is a linked display only. Root records once; no new still, no second dispatch and no new look approval. Planner also said “Your picks stand, and nothing below asks you to stop.”',
 '','The previous contingent route is superseded on both physical rows, not their displayed page bindings.']
for i in (41,83):
 r=NEW[i-1]; ev=f'{PP}:7; {R}:127 (457); {Q}:9; {O2}:22–30'
 r[12]='One recorded stand-in affirmed; '+('owner row, also displayed at 83.' if i==41 else 'alias of owner row 41.')
 r[13]=ev
 r[14]='Root records once; no mask/paint order.' if i==41 else 'None separately; root records at owner row 41.'
 r[15]='Root records; no new mask or paint hand.' if i==41 else 'Root at owner only; no separate helper.'
 r[16]=f'STATED Project Planner: “one recorded stand-in for the two” ({PP}:7).'
 r[17]='No production blocker: stand-in ruling; tile/page change not verified or authorized here.'
 r[18]=ev
 r[25]=f'PCD57: replaces contingent PATH-8 wording; resolution by 12:42 PM MT Planner mail point 5, followed by pick 457. No repeat demand.'
assert {i for i,(a,b) in enumerate(zip(base,NEW),1) if a!=b}==changed
assert all(a[:11]==b[:11] and a[19:25]==b[19:25] for a,b in zip(base,NEW))

alias={72:49,73:51,74:52,75:54,76:55,77:56,78:57,79:58,80:60,81:64,82:66,83:41}
shown=[i for i,r in enumerate(NEW,1) if i not in alias and r[14].startswith('none (current binding')]
live={int(x[0]):x for x in oldlive[1:] if int(x[0])!=41}
assert len(live)==56 and len(shown)==12
for i in changed- {41,83}:
 r=NEW[i-1];x=live[i]
 x[2]='painted and read, blind look open' if i<=34 else 'witness-only first paint to recorded stand-in'
 x[3]=r[12]+' '+r[16];x[4]=r[14];x[5]=r[15];x[6]=r[17];x[7]=r[18]

own={}
def add(rr,job,ready,assets,missing,who):
 assert all(i in live and i not in own for i in rr)
 x=(rr,job,ready,assets,missing,who)
 for i in rr:own[i]=x
def native(i):
 if (p:=Path('r5/clean')/(NEW[i-1][4]+'.webp')).is_file():return [p]
 return []
def page(i):
 p=NEW[i-1][7]
 return [] if p=='UNKNOWN' else [Path(p)]
def pxreport(i):
 # Historical records, not automatically the exact working inputs.
 import re
 for k in (18,13,11):
  for p in re.findall(r'(?:r6/marks/(?:out|inbox)/)[A-Za-z0-9_./-]+\.(?:md|tsv)',base[i-1][k]):
   try:q=safe(p)
   except AssertionError:continue
   if q.is_file():return [q]
 return []

add((32,33,34),'Blind look, one three-still AT96-3 scope: does the newest floor read as a patch?','ORDER-READY SUBJECT TO ROOT BLIND QUALIFICATION',
    fileset([take[i] for i in (32,33,34)])+'; also native parents '+fileset(sum((native(i) for i in (32,33,34)),[])),
    'Root assembles neutral exact-scope presentation; not verified and no blind material opened. Do not send technical bins or attribution sheets to readers.',
    f'No positively cleared blind hand in allowed records; painter_ab is newly exposed; prior evidence {H2} and pick 419. painter_ef reserved only, no positive eligibility inferred.')
for i,(stem,w,*_) in set_data.items():
 f=I/f'x_hba_P24_13_row{i}'
 ms=[f/f'{stem}_{x}_r1.png' for x in ('body_matte','old_mark','paint_fp','unresolved','unsupported_floor')]
 pp=native(i)+[Path('r5/clean')/(x+'.webp') for x in w]
 assert all(p.is_file() for p in [drafts[i],*ms,*pp])
 add((i,),'Paint one witnessed-only first pass; finish as a recorded stand-in after a distinct a.–d. read. No generator.','ORDER-READY; DRAFT NOT SENT',
     fileset([drafts[i],*pp,*ms]),
     'All loose inputs verified; root still names hand, packs files and sets due time. Painter must prove eligible support live.',
     live[i][5])

for i,d in {48:'x_lda_P24_5_UI86-1',50:'x_lda_P24_6_UI86-2',53:'x_lda_P24_6_UI86-4',69:'x_ldb_P24_7_row69',70:'x_lda_P24_8_row70'}.items():
 p=I/d/(base[i-1][4]+'_bare_r1_t1.webp')
 assert p.is_file()
 add((i,),'Blind look on exact painted take; floor-as-patch only.','TAKE READY; BLIND HAND/PRESENTATION UNVERIFIED',
     fileset([p,*native(i)]),
     'Exact neutral window or deck and unexposed reader not verified. '+('Held/shadow decision stays separate; root let this take stand. ' if i==69 else 'Technical findings stay separate. ')+(live[i][6]),
     f'Exact no-record hand UNKNOWN. Use {EX}check-of-the-bare-still.tsv as exclusion history only, with newer same-still records and pick 419; do not infer a blind YES.')

candidates={16:I/'x_ldb_P24_4_row16/AT3-1_m1_t1_bare_h3_t1.webp',
            19:I/'x_ldb_P24_5_row19/AT3-1_m4_t1_bare_h4_t1.webp',
            20:I/'x_ldb_P24_2_row20/AT3-1_m5_t1_bare_h2_t1.webp',
            36:I/'x_ldb_P24_3_row36/AT21-3_m1_t1_bare_d3_t1.webp',
            45:I/'x_ldb_P24_5_row45/AT23-6_m3_t1_bare_d3_t1.webp'}
for i in (4,6,7,9,10,13,14):
 candidates[i]=I/'x_ldb_PAINT2'/(base[i-1][4]+'_bare_d3_t1.webp')
candidates[5]=I/'x_ldb_PAINT_4/AT1-1_m4_t1_bare_d5_t1.webp'
for i,d,t in ((2,'x_ldb_PAINT_3','d4'),(3,'x_ldb_PAINT_3','d4'),(11,'x_ldb_PAINT_3','d5'),(12,'x_ldb_PAINT_3','d4'),(17,'x_ldb_PAINT1_b1','d1'),(18,'x_ldb_PAINT1_b1','d1')):
 candidates[i]=I/d/(base[i-1][4]+f'_bare_{t}_t1.webp')
for i in (2,3,11,12):
 a=next(x for x in rows(I/'x_hba_PAINT3_CHECK/HBA-PAINT3-CHECK.tsv') if x[0]==base[i-1][4])
 assert digest(candidates[i])==a[4]
group3=(4,5,7,9)
add(group3,'Qualify 3b and 4o under pick 425, as two exercises on other strips; no judging run or dispatch on the original four stills yet.',
    'PROOF OR NO-RECORD APPOINTMENT FIRST',fileset([Path(S)/'pcd52/PACKET-PLAN.md',*[candidates[i] for i in group3]]),
    'These are the technical take bytes and routing plan, not the proof exercises or a final dispatch. Qualification received/verified UNKNOWN in allowed records.',
    f'Root routes after proof; no positive unexposed reader certified in allowed records. Use {EX}check-of-the-bare-still.tsv as exclusions with newer exact-still reads.')
for i in (16,19,36,45):
 job='Scoped independent read / qualification: '+live[i][4]
 add((i,),job,'PROOF OR NO-RECORD APPOINTMENT FIRST',fileset([*pxreport(i),*native(i)]+([candidates[i]] if i in candidates else [])),
     'Source/history above, not a complete order packet. '+live[i][6],
     f'No affirmative new hand in allowed records; use {EX}check-of-the-bare-still.tsv and newer exact-still reads for exclusions.')
for i in (21,43,46,8,35,40,47,3,6,27):
 if i in (21,43,46):
  job='Independent mask split resolve before paint; recover any outstanding exact prior read first.'
  rule='maker-mask-then-second-hand-read'
 elif i in (8,35,40,47,27):
  job='Recover or route the outstanding independent boundary reading; never judge from the local returned core alone.'
  rule='second-hand-mask-read'
 else:
  job='Recover or order the scoped independent unwitnessed-floor reading.'
  rule='check-of-the-bare-still'
 add((i,),job,'EXACT READ PACKET OR QUALIFIED HAND UNKNOWN',fileset([*pxreport(i),*native(i)]+([candidates[i]] if i in candidates else [])),
     'History/native when available; exact mask set, unchanged comparator and/or read presentation still to bind. '+live[i][6],
     f'No fresh affirmative hand found in scoped tables; use {EX}{rule}.tsv and exact-still history. No blind qualification inferred.')
for i in (23,24,25,26,28):
 jmat=I/'x_hbb_KBB40_read/HBB-KBB40-READ.tsv'
 pset=I/'x_kbb_KBB40_job2'
 prefix=base[i-1][4].split('_c_')[0]
 partial=[pset/(prefix+f'_{k}_d2.png') for k in ('paint_fp','unwitnessed','body_matte','old_mark_dec')]
 add((i,),'Next helper job would be witness-only first paint on a fully bound allowed footprint; local returned sites are not the full go-ahead.',
     'BLOCKED ON FOOTPRINT BINDING / PAINT APPOINTMENT',fileset([jmat,*native(i),*page(i),*[p for p in partial if p.is_file()]]),
     'Need the exact resolved set, native parent if not shown above, same-floor witnesses and scoped approval to pack the order. The displayed file is not a substitute.',
     f'Root routes; no confirmed hand for this exact first pass. Pick 404 does not bar prior paint alone; use {EX}bare-still-painted.tsv as history, not a universal ban.')
for i in (10,13,14,17,18,20):
 add((i,),'Root chooses whether the named scope permits a different proved second-hand read; no automatic redo.',
     'ROOT DECISION / PROOF FIRST',fileset([*pxreport(i),*native(i)]+([candidates[i]] if i in candidates else [])),
     live[i][6],f'No named unexposed reader established; route by exact still using {EX}check-of-the-bare-still.tsv, current assignments and fresh controls.')
for i in (29,30,31):
 add((i,),'Recover the exact existing independent disposition before ordering any repeat.','RECOVERY FIRST; NO NEW HELPER DISPATCH',
     fileset([*pxreport(i),*native(i),*page(i)]),'History only; exact prior neutral disposition UNKNOWN, not a reason to run another check.', 'Root restores or binds existing work; no new helper established.')
add((37,),'Root obtains Planner wording on classification of the glossy splash before any new mask or paint work.',
    'PLANNER WORDING FIRST',fileset([*pxreport(37),*native(37),*page(37)]),live[37][6],'Root to Project Planner; no production hand until scope is classified.')
for i in (2,11,12):
 add((i,),'Root records admission or hold on exact independently checked PAINT-3 still.','ROOT ACTION ONLY; NO NEW HELPER ORDER',
     fileset([candidates[i],*pxreport(i),*native(i),*page(i)]),live[i][6],'Root only; the displayed byte is not proof of admission of a different checked take.')
for i in (55,56,57,58,60,62,64,66,67,68):
 add((i,),'Root binds current slot against its exact previously checked local lay; record disposition or hold, no repaint inferred.',
     'ROOT ACTION ONLY; NO NEW HELPER ORDER',fileset([Path(S)/'pcd44/AT52-PAGE-TAKE.tsv',I/'x_hba_M0_check_0240PM/M0-CHECK.tsv',*page(i)]),
     ('Current candidate slot path UNKNOWN. ' if not page(i) else '')+live[i][6],
     'Root only; comparison-only reviewed variants do not admit an unverified slot.')
assert set(own)==set(live),(set(live)-set(own),set(own)-set(live))

painted=(32,33,34,48,50,53,69,70)
stands=(38,39,41)
other=set(live)-set(painted)-set(stands)
assert len(other)==46 and len(painted)+len(stands)+len(other)+len(shown)+1+len(alias)==82
header=['PATH-9 physical row','tile / native still','route class','done as filed, not approval','next','who may / who routes','waits on','evidence']
route_h=['Owning row(s)','Stills advanced','One next job or prerequisite','Dispatch state','Payload on disk, bytes','Still needed','Hands']
def job_key(x):
 rr,_,status,*_=x
 rank=(0 if status.startswith('ORDER-READY') else 1 if status.startswith('TAKE READY') else 3 if status.startswith('ROOT ACTION') else 2)
 return rank,-len(rr),rr[0]
grid=[]
for rr,j,ready,assets,wait,who in sorted({v for v in own.values()},key=job_key):
 grid.append((', '.join(map(str,rr)),len(rr),j,ready,assets or 'No exact payload confirmed in allowed records',wait,who))
assert sum(x[1] for x in grid)==56
md=[f'# Phase 24 path to done at PATH-9 | {now}','',
    '## ORDER NOW','',
    'Start with the three-still AT96-3 look packet once root clears a blind hand, then the two independent witness-only first-paint orders. Branches with no currently dispatchable helper are shown below those with a take or draft ready, one row per owner, and say exactly what blocks them. “Stills advanced” counts owners moved one step if that order or prerequisite clears, not look approvals or guaranteed finishes. Hand history does not itself certify a blind reader; no qualification packet, answer or result was read.','',*section(route_h)]
md.extend(mrow(x) for x in grid)
md+=['','## Endpoint and physical-row reconciliation','',
     '- **Recorded stand-in: 3 owners**: rows 38 and 39 after witness-only paint and separate a.–d.; one confirmed disposition for owner 41, with 83 linked, no mask or paint. Reporting the ruling does not verify a page edit.',
     '- **Painted and independently read, with look/ruling still open: 8 explicit current routes**: 32, 33, 34, 48, 50, 53, 69 and 70. This counts technical-read records, not all-passed lines. Rows 2, 11 and 12 are separate historical PAINT-3 admission cases; no final endpoint inferred for them.',
     '- **Other unfinished owners with final category UNKNOWN: 46**. These include the three legacy admissions, M0 slot records, and technical/proof holds. No forecast that every unknown ends as painted or as a stand-in.',
     '- **Already shown with no new Phase 24 action: 12**: '+', '.join(map(str,shown))+'. Row 71 is one separate empty paint route, not a painted check.',
     '- **Linked displays: 12**: '+', '.join(f'{i} → {o}' for i,o in alias.items())+'. Total: 82 physical records, including 70 owners. There are 56 unfinished owners in ORDER NOW; 41 is out of dispatch under the ruling.',
     '', 'MEASURED counts are a census, not approval. STATED picks 404/406/419/424/448 and 452–457 distinguish maker, checker and private look routing, and keep a2 not judged. UNKNOWN is not a failed test. Only Brandon can approve a look.',
     '', '## Outstanding owner-by-owner record','',*section(header)]
live_sort=sorted(live.values(),key=lambda x:(x[2]=='stand-in or ruling hold',int(x[0])))
md.extend(mrow(x) for x in live_sort)
md+=['','## No production order','',*section(header),
     mrow([41,'AT114-3 / AT22-5_m1_t1','one recorded stand-in','Project Planner point 5; pick 457','Root records once, no mask or paint','Root only','No further helper order; page edit not verified',f'{PP}:7; {R}:127; linked display 83']),
     mrow([71,'AT97-2 / AT5-2_m10_t2','no paint','0 old-mark and 0 footprint px','Retain the no-paint record','Root only','Separate unresolved body evidence stays',f'{P}:71'])]
route_tsv=[['ORDER NOW']] + [route_h] + grid + [[]] + [header] + live_sort
route_tsv+= [[41,'AT114-3 / AT22-5_m1_t1','one recorded stand-in','Planner affirmed owner 41 and alias 83','Root records; no mask or paint','Root only','No new production order',f'{PP}:7; {R}:127'],
             [71,'AT97-2 / AT5-2_m10_t2','no paint','0 old-mark and 0 footprint','Retain record','Root','Not painted',f'{P}:71']]
name='PHASE24-PATH-TO-DONE-AT-PATH-9'
out={'PHASE24-PATH-9.tsv':flush_tsv(NEW),'PATH-9-CHANGES.md':'\n'.join(change_doc)+'\n',name+'.md':'\n'.join(md)+'\n',name+'.tsv':flush_tsv(route_tsv)}
assert len(out['PHASE24-PATH-9.tsv'].splitlines())==83
assert shutil.disk_usage('/').free>=1288490188
assert all(not (O/x).exists() for x in [*out,'SHA256SUMS-JOB2'])
for n,s in out.items():
 assert len(s.encode())<2_000_000
 with (O/n).open('x') as q:q.write(s)
with (O/'SHA256SUMS-JOB2').open('x') as q:
 for p in [*(O/n for n in out),Path(__file__)]:q.write(f'{digest(p)}  {p.name}\n')
print('Changed physical rows:',sorted(changed),'open:',len(live),'dispatch/readiness lines:',len(grid),'stand-ins:',stands)
