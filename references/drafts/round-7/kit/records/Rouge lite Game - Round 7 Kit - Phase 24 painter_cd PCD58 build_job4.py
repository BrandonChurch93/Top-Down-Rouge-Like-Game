"""Build PATH-10 and reconcile owners, without editing the page or orders."""
import csv, io, subprocess
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation
from recover_job4 import B, I, S, ROWS, OFFER, raw, stat, write

O=S/'pcd58'

PRE=S/'pcd57'
OLD=PRE/'PHASE24-PATH-9.tsv'
TSV=PRE/'PHASE24-PATH-TO-DONE-AT-PATH-9.tsv'
MD=TSV.with_suffix('.md')
DEC=B/'dec01_p24'
ORDER=DEC/'PAB85_sent.txt'
MAIL=Path('r6/kit/redraw/inbox/x_mail_dec2')
LOOK={32,33,34,48,50,53,69,70}
RESOLVE={23,24,25,26,28}

def rows(p):
 return list(csv.reader(io.StringIO(raw(p).decode()),delimiter='\t'))
def tsv(rr):
 s=io.StringIO()
 csv.writer(s,delimiter='\t',lineterminator='\n').writerows(rr)
 return s.getvalue()
def asset(p,sha=False):
 n,h=stat(p)
 return f'{p} ({n} B'+(f'; SHA-256 {h}' if sha else '')+')'
def mdtable(h,rr):
 def row(x):return '| '+' | '.join(str(v).replace('|','&#124;').replace('\n',' ') for v in x)+' |'
 return '\n'.join([row(h),row(['---']*len(h)),*(row(r) for r in rr)])
def image(p,m):
 return np.array(Image.open(io.BytesIO(raw(p))).convert(m))
def asmask(p):
 x=image(p,'L')
 assert ((x==0)|(x==255)).all()
 return x==255
def brief(e):
 return 'First-pass take filed. Root sent the separate a.–d. technical check in PAB85 JOB 2; read not filed at freeze. No redo, generator, admission or page change.'

path=rows(OLD)
assert stat(OLD)[1]=='2b07f0e204f4ec4ac786c7b32d23df79334232851f9b091c01c64800ebeb63fd'
assert len(path)==83 and all(len(r)==26 for r in path)
th=rows(TSV)
split=next(i for i,row in enumerate(th) if row and row[0]=='PATH-9 physical row')
oldq=[r for r in th[2:split] if r]
tail=th[split+1:]
outstanding={int(r[0]):r for r in tail if r}
private_plan=O/'LOOK-PACKET-PLAN.md'
admit=O/'ADMIT-BINDINGS.tsv'
ad={int(r[0]):(i,r) for i,r in enumerate(rows(admit)[1:],2)}
changes={}
newq={}
notes={}
path[0].append('PCD58 change since PATH-9 (state, blocker, evidence, trace)')
for r in path[1:]:r.append('')

def update(k,kind,done,job,who,wait,evidence,payload,status):
 r=path[k-1]
 oldroute=f'PATH-9 row {k}'
 r[12:19]=[done,evidence,job,who,kind,wait,evidence]
 r[26]=f'{oldroute} → PATH-10: {kind}; {evidence}'
 t=outstanding[k]
 t[2:]=[kind,done,job,who,wait,evidence]
 newq[str(k)]=[str(k),'1',job,status,payload,wait,who]
 changes[k]=(kind,done,evidence)

for k,(name,_,state) in ROWS.items():
 who,job=OFFER[k]
 p=O/f'RECOVERY-ORDER-{k}-{name}.txt'
 st='ROOT PRIVATE RECOVERY; NO HELPER REISSUE' if k in {8,21,29,30,31,43,46,47} else 'ROOT SCOPE / DISPOSITION FIRST'
 if k in {3,6,40}:st='ROOT RECOVERY FIRST; OTHERWISE PROVED INDEPENDENT READ'
 update(k,'Recovery found in part',state,job,who,
        'Exact applicable disposition not recovered; no fresh helper dispatch on this evidence.',
        f'{O}/RECOVERIES.md, row {k}; {p}',asset(p)+'; exact input paths/bytes/digests in draft and recovery record.',st)

for k in sorted(RESOLVE):
 p,=O.glob(f'RESOLVE-ORDER-{k}-*.txt')
 inds=[i for i,f in enumerate(rows(O/'PAINT-HANDS-4.tsv'),1) if f[0]==str(k)]
 update(k,'Independent whole-lane resolve before first paint',
 'Root working stand-in route only (not Planner ruling for these five). D2 overrides and D1 carries, exact native before-overlay inputs, registration/controls order now drafted. Prior local read is not whole-lane clearance.',
 'Appoint one eligible independent hand to resolve the exact masks and prove the same-floor witness map. No paint in this job.',
 f'Root routes per PAINT-HANDS-4.tsv:{min(inds)}–{max(inds)}. Prior locally scoped checks do not certify new whole-lane independence; leave paint and a.–d. appointments separate.',
 'Resolve and proved witness coverage first. Only then order witnessed-only paint, keep and key every other footprint px, get distinct a.–d., then root may record stand-in. No generator.',
 f'{p}; {O}/PAINT-HANDS-4.tsv:{min(inds)}–{max(inds)}',
 asset(p)+'; full measured archive members, masks and proof inputs in draft.',
 'RESOLVE DRAFT READY; ROOT APPOINTS')

for k,(ln,a) in ad.items():
 result=a[12]
 evidence=f'{admit}:{ln}'
 hold='Root admission/hold not filed. No page edit authorized.'
 done=f'MEASURED against local page: {result}; largest RGB difference {a[13]}; differing px {a[14]}. Exact checked take and STATED second hand bound.'
 if a[17]:done+=' '+a[17]
 if k in (62,68):hold='No current matching distinct hold slot. Root record only; any new placement must be explicitly specified.'
 update(k,'Root admission/hold (exact binding filed)',done,
        'Root records admission or hold for the exact checked take. No new read or paint inferred.',
        'Root only; no helper dispatch.',hold,evidence,
        f'{asset(admit)} line {ln}; checked {a[2]} ({a[3]} B); page {a[8]} ({a[9]} B).',
        'ROOT DECISION READY; NO HELPER ORDER')
 r=path[k-1]
 if a[8]!='UNKNOWN' and a[10] not in ('UNKNOWN','') and a[8]!=r[7]:
  notes[k]=f'PATH-9 page {r[7]} / {r[8]}; MEASURED local page {a[8]} / {a[10]}. Preserve both in trace; use local binding as measured.'
  r[7:10]=[a[8],a[10],f'{evidence}; {a[7]}']
 if k==56:
  r[5]='AT183-1_S3'
  notes[k]='PATH-9 code AT183-1_R1b and moments[6]; MEASURED local code AT183-1_S3 and moments[5]. File and SHA-256 match. Preserve both.'
  r[9]=f'{evidence}; '+notes[k]

for k in sorted(LOOK):
 r=path[k-1]
 before=r[12]
 olddetail=r[16]
 wait='Root verifies a no-record hand over the entire exact packet and proves qualification and live controls. No hand cleared or look approved.'
 who='Root routes privately; zero positively cleared by LOOK-SEATS.tsv. Only Brandon can approve a look.'
 job='Route neutral floor-as-patch look in the proved packet, after independent qualification.'
 scope='one combined AT96-3 look' if k in (32,33,34) else 'exact current painted take'
 done=before+' STATED: prior technical bins preserved. MEASURED: exact take bound in Job 2; packet built, not dispatched.'
 update(k,f'Technical record in; {scope} still open',done,job,who,wait,
        f'{private_plan}; LOOK-SEATS.tsv (root private); technical history {OLD}:{k}',
        f'{asset(private_plan)}; look/ and look_qual/ file sizes via SHA256SUMS-JOB2. Root packet custody only.',
        'PACKET READY; PROVED NO-RECORD HAND NEEDED')
 r[16]+=' | PATH-9 exact technical scope retained: '+olddetail

T38=I/'x_ldb_P24_10_row38'
T39=I/'x_hbb_P24_8_row39'
for k,stem,t,order,rep,mail,wits,cnt,stated in [
 (38,'AT21-4_m1_t1',T38,'LDB-P24-10','LDB-P24-10 AT21-4_m1_t1.txt','MAIL-0122PM-look_developer_b-LDB-P24-10-handin.txt',['AT21-4_m3_t1'],(64117,10,64086,21,159,164),'Single witness integer (0,0); builder held 10 dark-outline px as parent. The earlier unproved hatch clear rule stays unusable.'),
 (39,'AT22-4_m1_t1',T39,'HBB-P24-8','HBB-P24-8-record.md','MAIL-0122PM-horse_builder_b-HBB-P24-8-handin.txt',['AT22-4_m3_t2','AT22-4_m3_t1'],(51001,810,50166,25,1786,1766),'Builder reports 20585 primary at (0,0), 29606 supplemental at (+1,0); 747 guard + 63 no donor. Dark locator not proved; no d approval.')]:
 take=t/(stem+'_bare_r1_t1.webp')
 key=t/(stem+'_bare_r1_t1_key.png')
 parent=Path('r5/clean')/(stem+'.webp')
 witnesses=[Path('r5/clean')/(w+'.webp') for w in wits]
 ms={kind:I/f'x_hba_P24_13_row{k}'/(stem+'_'+kind+'_r1.png') for kind in ['body_matte','old_mark','paint_fp','unresolved','unsupported_floor']}
 fx,older=asmask(ms['paint_fp']),asmask(ms['old_mark'])
 bad=asmask(key)
 diff=np.any(image(parent,'RGB')!=image(take,'RGB'),axis=2)
 laid=fx&~bad
 bridge=lambda m:binary_dilation(m,np.ones((3,3),bool))
 exact=tuple(int(x.sum()) for x in (fx,bad,diff&fx,laid&~diff,fx&bridge(older&~fx),laid&bridge(older&~laid)))
 assert exact==cnt,(k,exact,cnt)
 guards={kind:int((diff&asmask(ms[kind])).sum()) for kind in ('body_matte','unresolved','unsupported_floor')}
 assert not (diff&(~fx|bad)).any() and not (bad&~fx).any() and not any(guards.values())
 payload=[take,key,parent,*witnesses,*ms.values(),ORDER]
 who='Root assigned painter_ab (PAB85 JOB 2, conditional on his own no-record check). knight_builder_a remains an alternative only if root redirects and proves separation; same-still producers cannot check.'
 measures=f'MEASURED RGB: {int(laid.sum())} laid, {exact[1]} keyed, {exact[2]} inside changed, {exact[3]} laid equal; zero outside/guard/key changes and key spill. Fixed seam {exact[4]} px; actual held-old laid contact {exact[5]} px (different scopes).'
 update(k,'First paint filed; independent a.–d. ordered',
        brief(k)+' '+measures+' STATED by painter: '+stated,
        'Complete the distinct PAB85 JOB 2 a.–d. on the exact take; a2 is diagnostic, c not judged. Record as stand-in after check and root disposition.',
        who,'Independent a.–d. not filed at freeze; root records afterwards. No further paint or generator.',
        f'{DEC}/{order}_sent.txt; {MAIL/mail}; {t/rep}; {ORDER} JOB 2; {PRE}/PAINT-HANDS-3.tsv:15,21,42,48',
        '; '.join(asset(p, p in (take,key)) for p in payload),'ORDERED IN PAB85 JOB 2; AWAIT HAND-IN')
 notes[k]=measures+' STATED '+stated+' Exact take and technical key: '+asset(take,True)+'; '+asset(key,True)+'.'

# Released material is represented by the root-only plan pointer, not private mappings.
combined=newq['32'].copy()
combined[:3]=['32, 33, 34','3','One three-still AT96-3 floor-as-patch look, without any further technical mend.']
q=[combined]
for k in (38,39,48,50,53,69,70,23,24,25,26,28):q.append(newq[str(k)])
for r in oldq:
 if r[0]==combined[0] or r[0] in {str(k) for k in LOOK|RESOLVE|{38,39}}:continue
 q.append(newq.get(r[0],r))
assert all(len(r)==7 for r in q)
listed=[int(n.strip()) for r in q for n in r[0].split(',')]
assert len(listed)==56==len(set(listed)),listed
assert set(changes)==RESOLVE|LOOK|set(ad)|set(ROWS)|{38,39}
otail=[outstanding[int(r[0])] for r in tail if r]
assert len(otail)==58
owner_header=th[split].copy()
owner_header[0]='PATH-10 physical row'
closing=[r for r in otail if r[0] in ('41','71')]
owners=[r for r in otail if r[0] not in ('41','71')]
order_header=th[1]
now=subprocess.check_output(['date','+%T %Z, %a %b %d %Y'],env={'TZ':'America/Boise'},text=True).strip()
free=int(subprocess.check_output(['df','-B1','--output=avail','/'],text=True).split()[-1])
recon=raw(MD).decode().split('## Endpoint and physical-row reconciliation\n\n',1)[1].split('## Outstanding owner-by-owner record',1)[0].strip()
recon=recon.replace('rows 38 and 39 after witness-only paint and separate a.–d.','rows 38 and 39 after the filed witness-only first passes and the separate a.–d. now ordered, not yet filed')
recon=recon.replace('No forecast that every unknown ends as painted or as a stand-in.','The five Job 1 owners have only a working prospective stand-in route, still blocked on resolve and later checks; it is not a Planner disposition. No forecast that every unknown ends as painted or as a stand-in.')
write(O/'PHASE24-PATH-10.tsv',tsv(path))
write(O/'PHASE24-PATH-TO-DONE-AT-PATH-10.tsv',tsv([['ORDER NOW'],order_header,*q,[],owner_header,*otail]))
write(O/'PHASE24-PATH-TO-DONE-AT-PATH-10.md',f'''# Phase 24 path to done at PATH-10 | {now}

## ORDER NOW

Start with the three-still AT96-3 branch when root qualifies a no-record hand. Rows 38/39 have independent technical checks already ordered, not fresh dispatches. Next use the exact look and resolve drafts, protected lookups and admission bindings as assigned below. “Stills advanced” counts owners moved one step if the item clears, not approvals or guaranteed finishes. None was sent by this helper.

{mdtable(order_header,q)}

## Endpoint and physical-row reconciliation

{recon}

## Outstanding owner-by-owner record

{mdtable(owner_header,owners)}

## No production order

{mdtable(owner_header,closing)}
''')
write(O/'PATH-10-CHANGES.md',f'''# PATH-10 changes | {now}

MEASURED: PATH-9 input {asset(OLD,True)}. PATH-10 preserves its 82 physical records, row = physical line, and adds a trace column. Changed owner records: {len(changes)}. The ORDER NOW reconciliation retains 56 unfinished owners. Free on / at table freeze: {free} B.

STATED: one stand-in disposition on 41 with display 83 linked, no new mask or paint. Rows 38/39 have the recorded stand-in route under Planner point 4 and working pick 456. Rows 23/24/25/26/28 carry root’s working route only, not a Planner ruling. Root sent PAB85 JOB 2 to painter_ab, receipt filed, check not yet filed. No new order, admission or page edit was sent or made in this job.

UNKNOWN: all 13 exact recovery dispositions still need the root lookup, binding, or proved reading stated by row; counts, controls and older seating do not supply them. No positive blind hand for the eight takes. No root admission or hold decision inferred from Job 3 comparisons. a2 remains not judged.

## Row changes

{mdtable(['Physical row','New route','Record, not approval','Evidence'],[(k,*changes[k]) for k in sorted(changes)])}

## Discrepancies and scope

'''+''.join(f'- Row {k}: {v}\n' for k,v in sorted(notes.items()))+'''
- N10/S12/S13 custody proves neither exact target disposition nor new dispatch eligibility. Row 30’s public S13 non-membership check is not a claim about a protected binding. TIE-1’s earlier hold does not authorize either new staffing or release. Only root handles such lookups.
- Row 35’s loaded-head hold, floor-boundary question and lane-tip selection remain distinct. Row 40’s two proved cores are not the off-core removal or x1110 edge. No whole-still releases inferred.
- Same-pixel results on rows 55, 56, 57 are not slot admission. Row 64’s comparison copy is not its primary slot. Rows 62/68 lack distinct current slots. No recommendation recorded.
- Unchanged physical owners and links remain as filed in PATH-9, including 41 → linked display 83, not an extra production owner. No protected files opened for this change.
''')
