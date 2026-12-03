"""Extend exact-still hand histories, independent of any replacement dispatch."""
import csv, io, shutil, hashlib, re
from pathlib import Path

O=Path(__file__).parent
I=Path('r6/marks/inbox')
M=Path('r6/kit/redraw/inbox/x_mail_dec2')
OLD=Path('r6/marks/out/pcd49/MATTE-HANDS-2.tsv')
ORD=Path('r6/marks/out/pcd54/ORDER-HANDS.tsv')
A='r6/marks/out/pab61/PCD47-CHECK.md'
C='r6/marks/out/pcd53/PHASE24-PATH-6.tsv'
def read(p): return list(csv.reader(p.open(),delimiter='\t'))
def mail(q,n):
 l=list(M.glob('MAIL-'+q+'.txt'))
 assert len(l)==1,(q,l)
 return f'{l[0]}:{n}'
def source(d,tag,stem,suf):
 p=I/d/f'{tag} {stem}.tsv'
 lines=p.read_text().splitlines()
 if suf=='f1' and tag=='HBA-P24-12':
  p=I/d/'SHA256SUMS'
  if not p.exists(): p=I/d/f'{tag} {stem}.md'
  lines=p.read_text().splitlines()
 a=[i for i,t in enumerate(lines,1) if f'{stem}_' in t and f'_{suf}.png' in t][:6]
 return f'{p}:{min(a)}–{max(a)}' if a else f'{p}:1–5'
rows={
 32:('AT4-3_m1_t1',2,10,10,11,'0827','0826','0853',('08:27:32','08:26:11','08:52:40')),
 33:('AT4-3_m2_t1',3,10,10,11,'0829','0829','0857',('08:29:20','08:29:23','08:57:01')),
 34:('AT4-3_m3_t1',4,10,10,11,'0833','0833','0900',('08:33:20','08:33:37','09:00:39')),
 38:('AT21-4_m1_t1',5,11,12,13,'0950','0956','1027',('09:50:08','09:55:50','10:27:09')),
 39:('AT22-4_m1_t1',6,11,12,13,'0954','1012','1032',('09:54:21','10:12:24','10:32:23')),
}
mat=read(OLD)
order=read(ORD)
mat[0]+=['PCD55 fresh-generation or alias audit (ordered native still, no seat assignment)']
for r in mat[1:]: r.append('')
order[0]+=['older/order scope vs current independence']
for r in order[1:]: r.append('')
def fw(data,name):
 b=io.StringIO()
 csv.writer(b,delimiter='\t',lineterminator='\n').writerows(data)
 x=b.getvalue()
 assert shutil.disk_usage('/').free>=1288490188
 assert sum(p.stat().st_size for p in O.iterdir() if p.is_file())+len(x.encode())<400000
 with (O/name).open('x') as q:q.write(x)
for row,(stem,ln,w,f,t,tw,tf,tt,clocks) in rows.items():
 job=row-31 if row<=34 else row-37
 history=[]
 for hand,party,num,suffix,tm,clk in [
  ('look_developer_a','lda',w,'w1',tw,clocks[0]),
  ('horse_builder_a','hba',f,'f1',tf,clocks[1]),
  ('horse_builder_a','hba',t,'r1',tt,clocks[2]),
 ]:
  tg=f'{party.upper()}-P24-{num}'
  src=source(f'x_{party}_P24_{num}_row{row}',tg,stem,suffix)
  receipt=mail(f'{tm}AM*{tg}-job{job}-row{row}-handin','2')
  history.append(f'STATED {hand} {"maker" if suffix=="w1" else "independent freeze" if suffix=="f1" else "stage-two resolver"} _{suffix} at {clk} MT; {src}; {receipt}')
 w1,f1,r1=history
 rec=mat[ln-1]
 rec[1]+=' | Fresh generation: '+w1
 rec[3]+=' | Fresh generation: '+f1+' | '+r1
 rec[5]+=' | Fresh generation: look_developer_a (_w1); horse_builder_a (_f1, then _r1 read against _w1).'
 rec[-1]=f'Preserve all older generations ({OLD}:{ln}). '+(f'New current resolutions, {O}/PHASE24-PATH-7.tsv:{row}; not a paint or look disposition.')
 for r in order[1:]:
  if r[0]==str(row) and r[2]=='horse_builder_a':
   r[3:7]=['NO','NO',r[5]+'; '+f1+'; '+r1,'Has now produced the independent _f1 and read/resolved _r1 on the exact native still.']
   r[7]=f'Earlier UNKNOWN in {ORD} was prior to his freezes.'
 order.append([str(row),stem,'look_developer_a','NO','NO',w1,'Has now produced _w1 on the exact native still.','Current exclusion for a subsequent independent make/second-read, not a retroactive disqualification of _w1.'])

native=Path('r5/clean/AT22-5_m1_t1.webp')
h=hashlib.sha256(native.read_bytes()).hexdigest()
assert h=='33b672009dc79c32c616ed5a0ed5964651952ef99e4ff9876371e3b48c92ead4'
assert native.stat().st_size==690906
record={
 'look_developer_a':('NO',mail('0942AM*LDA-P24-11-receipt-stop','6'),
   'STATED own search: AT184-1 pose/foot marks and review of key takes; front-foot marks are on sibling AT114-3_m3, not exact m1. Own M5b AT22-5 Bolt-line site handling, non-mask. Earlier work and declined fresh make; no exact new mask claimed.'),
 'look_developer_b':('NO','r6/marks/inbox/x_ldb_PB3_queueC_b3_v2/QUEUE-C-B3-WITNESS.tsv:6; '+f'{OLD}:7',
   'Own v2 maker record on exact native m1. Alias derivative work UNKNOWN; not needed to establish exclusion.'),
 'horse_builder_a':('NO',mail('0947AM*HBA-P24-12-receipt','4–6')+'; r6/marks/inbox/x_hba_M0_check_0240PM/M0-CHECK.tsv:11–15; r6/marks/inbox/x_hba_P24_12_row38/HBA-P24-12 AT21-4_m1_t1.tsv:8; '+mail('1013AM*HBA-P24-12-A-one-point','8'),
   'STATED own search: earlier AT184-1 M0 footprint and rebuild from the exact native m1, plus same-parent tell-key measures. Current receipt says row 41 stays unopened; stage-one TSV reports exact input hash check for it. Both are recorded: byte verification is not a decoded mask read, and no new row-41 work is claimed.'),
 'horse_builder_b':('NO','r6/marks/inbox/x_hbb_PB_mattes_09/hbb_pb_mattes_09.tsv:3; r6/marks/inbox/x_hbb_KBB37_READ/HBB-KBB37-READ.tsv:56–59; '+f'{OLD}:7',
   'Own original maker and later third-hand/returned-site work on exact m1. Alias-only extra work UNKNOWN.'),
 'knight_builder_a':('UNKNOWN',f'{A}:60,67; {OLD}:7; {C}:41,83',
   'Scoped D7 finds no making, reading or seeing on the native matte, and the checked later hand-ins/receipts give no own exact-still or alias clearance. Older search is not an all-scope declaration.'),
 'knight_builder_b':('NO','r6/marks/inbox/x_kbb_KBB37_decided/kbb37-decided-masks.tar.xz!KBB37-DECIDED.tsv:87,126–128; r6/marks/inbox/x_kbb_KBB40_job3/KBB40-HBB-KBB37R.tsv:4; '+f'{OLD}:7',
   'Own v2 second read, decided channels and returned-site work tied to exact m1; no alias inference.'),
 'painter_ab':('NO',f'{A}:24,53,60,67–69; r6/marks/out/pab59/PCD44-PCD45-CHECK.md:37; {C}:83; {native}',
   'Own D7 reported no matte made/read/seen. Separately his D6 compared decoded pixels of AT184-1 W3 kept to M0: 22842 RGB differences on their common crop. W3 kept SHA-256 equals the native file, so this is prior picture reading, not only a file-name lookup; no native mask read claimed.'),
 'painter_ef':('NO','r6/out/m5c/M0_handin.tsv:11–15; r6/out/m5c/PEF29_placement_audit.tsv:38–42; r6/marks/out/M5c-READ-ME.md:13–16; '+f'{A}:67',
   'D7 names no native matte work; own M0 production used exact m1 as a composite base input on AT184-1 (and separately sibling m3). M0 and placement audit are derivative work, not the native whole-mask generation; still prior production on the source under the broad independence screen.'),
 'painter_cd':('NO','r6/marks/out/pcd14/PB-MATTE-READ-09.tsv:3; '+f'{OLD}:7; {C}:41,83',
   'Own original HBB native-matte check not judged; later PATH aliases are provenance, not a fresh native mask. Prior check still excludes.'),
}
alias=f'MEASURED {native}, 690906 B, SHA-256 {h}, same as AT184-1 W3 kept ({C}:83; {A}:53); AT114-3 row 41 older JPEG is distinct ({C}:41). Other AT184-1 W slots and W3 M0 are not that native still.'
for hand,(eligible,cite,why) in record.items():
 hit=next((x for x in order[1:] if x[0].startswith('41 ') and x[2]==hand),None)
 conf='AT114-3 m1; AT184-1 W3 kept; distinct composites. Prior picture work excludes under the role rule, even where no native matte was made. Independent cross-check only; no replacement routing used.'
 new=['41 (linked display row 83)','AT22-5_m1_t1',hand,eligible,eligible,cite,why,conf]
 if hit is None: order.append(new)
 else: hit[:]=new
mat[6][-1]=alias+' Nine-hand row-41 cross-check in ORDER-HANDS-2.tsv (not a seat record). '+ ' | '.join(f'{a}: {v[0]}/{v[0]} ({v[1]})' for a,v in record.items())
order[1:]=sorted(order[1:],key=lambda r:(int(r[0].split()[0]),r[2]))
assert len(order)==30 and len(mat)==len(read(OLD))
assert all(len(r)==8 for r in mat+order)
fw(mat,'MATTE-HANDS-3.tsv')
fw(order,'ORDER-HANDS-2.tsv')
