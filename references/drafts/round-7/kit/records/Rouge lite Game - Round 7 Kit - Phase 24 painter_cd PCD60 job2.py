import csv,hashlib,io,re,shutil
from pathlib import Path
P=Path('r6/marks/out/pcd59')
O=P.with_name('pcd60')
S={'Admission':'ADMIT-SHEETS.md','Recovery':'RECOVERY-SHEETS.md','Root decision':'ROOT-DECISIONS.md','Proof first':'PROOF-FIRST.md'}
D={}
def add(k,q,a,n):
 assert k not in D
 D[k]=(q,a,n)
for k,scope,more in (
 (4,'separate 3b body and 4o carryover','Keep a2/5b independent.'),
 (5,'separate 3b body and 4o carryover','Freeze overlap or separate readers; no 5j/a2 inference.'),
 (7,'separate 3b body and 4o carryover','Keep 5b independent; no target cards now.'),
 (9,'outstanding 3b/4o questions only','Keep prior scoped 4o pass; no reread of passed areas.')):
 add(k,f'Can a no-record hand qualify on other strips for {scope} under pick 425?',
      'QUALIFY / HOLD UNPROVED',
      f'QUALIFY → root binds separate positives/negatives and checks independence; proved hand gets only the routed question. HOLD → no target dispatch. {more}')
add(16,'Can the shield-outline and held-toe questions each be proved and bound independently?','PROVE BOTH / PROVE ONE / HOLD','PROVE → root appoints no-record hand(s) for each proved definition-07 scope only. HOLD → no read. HBA replay does not qualify; a2 not judged.')
add(19,'Is a changed method proved for the exact _h4 bare test, apart from shield/boot holds?','PROVE CHANGED METHOD / HOLD','PROVE → root binds _h4 and controls before independent read. HOLD → preserve 2-ink-px mask fault; no reread or same-method redo.')
add(36,'Which exact _d3 mask provenance binds, and which of the three questions can be proved?','BIND AND PROVE SCOPE(S) / HOLD UNBOUND','BIND → root verifies hashes then orders held stripe and m2-fed strips separately from blind floor; painter_ef is only a potential floor candidate. HOLD → no packet.')
add(45,'Can a different proved reader distinguish the dark sliver and (721,315) cannot-tell?','AUTHORIZE BOUNDED PROOF / HOLD','AUTHORIZE → root binds exact sources and separate controls; independent hand reads only proved scope. HOLD → carry _d2/_d3 mask faults, not a2.')

REC={
 8:('N10 claw/rim [719,593,724,597)','PCD30T2','Keep claw/rim held only; no mask change.'),
 47:('N10 hook-tip [901,589,906,594)','PCD30T2','Keep 7552 amber cue px separate.'),
 21:('S12 D002 gear/sole [702,650,752,667)','PCD29T2','Keep PAINT-1 held if unbound.'),
 43:('S12 D006 old mark / cyan halo [478,432,535,446)','PCD29T2','Do not transfer D002/lamp or N7.'),
 46:('S12 D001 mirror lip [789,284,837,296)','PCD29T2','Keep red line distinct; no paint.'),
 29:('S13 GM002 and RM001 separately','PCD33T2','Do not transfer W1 fault.'),
 31:('S13 RM001 [407,403,428,412)','PCD33T2','Keep W1 fault and C1 hold separate.')}
for k,(scope,key,n) in REC.items():
 add(k,f'What exact proved disposition does root recover for {scope}?',
     'BOUND <actual scoped bin> / TARGET OR RECEIPT ONLY / UNBOUND',
     f'Root-only key r6/marks/root_only/{key}/key.tsv (unopened). BOUND → record exact bins from qualified returns. Otherwise NOT JUDGED; no reissue. {n}')
add(30,'Does the sent S13 replacement bind an exact m2 target despite public selector absence?','NO TARGET / TARGET <binding, bin if proved> / UNBOUND','Root-only r6/marks/root_only/PCD33T2/key.tsv (unopened). NO TARGET → close S13 route only; TARGET → record applicable proved bin, else NOT JUDGED. UNBOUND → retain both records. W1 separate.')
for k,scope,post in ((3,'the 12-px unreplaced _d3 carry on checked _d4','keep PAINT-3 geometry pass only'),(6,'the 169-px _d3 region','keep overall NOT JUDGED')):
 add(k,f'Is there an exact, applicable pair of proved P8-D3 returns for {scope}?',
     'BOUND <scoped bin> / NO USABLE PAIR / HOLD',
     f'BOUND → root records exact split/bin only. NO PAIR → {post}; root binds opaque exact selection and qualifies two independent readers. HOLD → no dispatch.')
add(27,'Does root retain the seven-px TIE-1 hold or release the exact packet for a proved read?','HOLD / RELEASE FOR PROVED READ / FILED PROVED RESULT','Root-only r6/marks/root_only/TIE1/ (exact key filename unknown/unopened). HOLD → no draw. RELEASE → root verifies proof and appoints cleared reader; only opaque packet. RESULT → scoped bin only, no replacement.')
add(35,'Can the exact floor tangent be bound to the native selector, source pair and applicable packet/class?','BOUND WITH RESULT / BOUND WITHOUT RESULT / UNBOUND','Root records exact scoped result if proved; otherwise bind proof and clear a distinct hand before dispatch. UNBOUND → no replay. Keep loaded-head B8 and lane-tip separate.')
add(40,'Is there a proved result for x1110 edge and for the separate 623 off-core removals?','BOUND <per-scope bin> / AUTHORIZE DISTINCT PROOF / HOLD','BOUND → root records named scope only. AUTHORIZE → root binds exact d2/d3 cue masks/parent and separate tests with no-record reader. HOLD → both NOT JUDGED; two cores pass, no 4o extrapolation.')

for k in (10,13):
 add(k,'Keep current scoped bins or authorize independent proved 3b / 5b checks?','RETAIN / AUTHORIZE NAMED CHECK(S) / PREREQUISITE HOLD',
     'RETAIN → 3b/5b NOT JUDGED; keep scoped 4o pass. AUTHORIZE → root binds separately proved controls and no-record reader; no retrospective M4. HOLD → order only missing proof.')
add(14,'Retain 3b, a1, 4o, 5b not judged or authorize separate proved tests?','RETAIN / AUTHORIZE NAMED CHECK(S) / PREREQUISITE HOLD','RETAIN → leave four bins. AUTHORIZE → root obtains real body, detectable mark/negatives and predeclared seam proof, then independent bounded read. HOLD → missing proof only, no repaint.')
add(17,'Keep the scoped seam pass or authorize a distinct proved pale-spot read?','RETAIN / LOCAL READ ONLY / PREREQUISITE HOLD','RETAIN → 5b passes only; a2 NOT JUDGED. LOCAL → root appoints no-record reader only after [750,588,755,593) exact positive/negative proof on registered floor. HOLD → no 5b repeat.')
add(18,'Keep 5b not judged or authorize a changed seam test on the exact band?','RETAIN / CHANGED METHOD / PROVED BOUNDED EYE / HOLD','RETAIN → preserve eye note and separate a2 hold. Changed → proof of clean floor, dark and old-fill controls, independent reader. Eye → qualitative scope only. HOLD → no third same-method order.')
add(20,'Keep the held window or authorize one bounded material/old mark/floor read?','RETAIN / EXACT-WINDOW PROOF / PREREQUISITE HOLD','RETAIN → overall NOT JUDGED. PROOF → root binds _h2/parent/body/witness and controls, then distinct hand only on [714,634,780,663). HOLD → missing source/proof first. No expanded 4o, repaint or a2 promotion.')

for k in (2,11,12,55,56,57,58,60,62,64,66,67,68):
 if k in (62,68):
  n='ADMITTED → root records exact take; no existing slot to replace; separately name new placement if wanted. HELD → unchanged.'
 elif k in (55,56,57):
  n='ADMITTED → root records exact take/binding; same px, no visual change; encoded swap only if specifically required. HELD → unchanged.'
  if k==56:n+=' Preserve PATH-9 R1b vs local S3 label conflict.'
 elif k==64:
  n='ADMITTED → root can designate measured primary slot using byte-identical comparison asset; preserve extra as comparison-only. HELD → unchanged.'
 else:
  n='ADMITTED → root records exact checked bytes and authorizes only the named primary slot with recorded code/stamp; keep old image. HELD → unchanged.'
 add(k,'Does root admit this exact second-hand-checked take, or keep it held?','ADMITTED / HELD (use complete line in sheet)',n)

meta={}
for kind,name in S.items():
 a=(P/name).read_text().splitlines()
 for i,l in enumerate(a,1):
  if m:=re.match(r'^## Row (\d+) \| (\S+)$',l):
   k=int(m[1]); end=next((j-1 for j,t in enumerate(a[i:],i+1) if t.startswith('## Row ')),len(a))
   meta[k]=(m[2],kind,f'{P/name}:{i}–{end}')
assert set(D)==set(meta) and len(D)==40
# Largest shared prerequisite first (four separate appointments gated by one qualification track);
# then exact custody groups of three, three and two. Then ready primary/disposition records,
# followed by operations requiring new proof/binding, and record-only missing placement.
order=[4,5,7,9,21,43,46,29,30,31,8,47,2,11,12,55,56,57,58,60,64,66,67,
       3,6,16,19,36,45,10,13,14,17,18,20,27,35,40,62,68]
assert set(order)==set(D) and len(order)==len(D)
out=io.StringIO()
w=csv.writer(out,delimiter='\t',lineterminator='\n')
w.writerow(['row','still','kind','one question root answers','answers root can record','evidence sheet and line','what each answer orders next, and from whom'])
for k in order:
 still,kind,evidence=meta[k]
 q,a,n=D[k]
 w.writerow([k,still,kind,q,a,evidence,n])
t=out.getvalue(); assert max(map(len,t.splitlines()))<=700
def put(n,s):
 assert shutil.disk_usage('/').free>=1200000000
 with (O/n).open('x') as f:f.write(s)
put('ROOT-QUEUE.tsv',t)
put('SHA256SUMS-JOB2',''.join(f'{hashlib.sha256((O/n).read_bytes()).hexdigest()}  {n}\n' for n in ('ROOT-QUEUE.tsv','job2.py')))
print('records',len(D),'max chars',max(map(len,t.splitlines())))
