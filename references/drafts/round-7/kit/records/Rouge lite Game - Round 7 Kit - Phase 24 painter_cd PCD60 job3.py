import csv,datetime as dt,hashlib,io,re,shutil,subprocess
from pathlib import Path
from zoneinfo import ZoneInfo

P=Path('r6/marks/out/pcd59'); O=P.with_name('pcd60')
M=Path('r6/marks'); B=M/'briefs/dec01_p24'
IN=Path('r6/kit/redraw/inbox/x_mail_dec2')
PICKS=Path('r6/kit/ROOT-PICKS-376-ON.md')
ROOT=Path('r6/STATE.md')
HANDS=O/'PAINT-HANDS-6.tsv'
Q=O/'ROOT-QUEUE.tsv'
OLD=P/'PHASE24-PATH-11.tsv'
OLDORDER=P/'PHASE24-PATH-TO-DONE-AT-PATH-11.tsv'
WATER=dt.datetime(2026,12,2,14,26,0,tzinfo=ZoneInfo('America/Boise')).timestamp()
T='[0-9a-f]{64}'
MOM={23:1,24:2,25:3,26:4,28:6}
ORDS={23:('LDB-P24-11','look_developer_b'),25:('KBA-P24-6','knight_builder_a'),28:('HBB-P24-9','horse_builder_b')}
ROW_BY={'KBA-P24-5':23,'HBA-P24-16':24,'HBA-P24-15':25,'LDA-P24-14':26,'LDA-P24-13':28,'PAB85':None,**{v[0]:k for k,v in ORDS.items()}}
def hd(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def lines(p):return Path(p).read_text().splitlines()
def rr(p):
 with Path(p).open(newline='') as f:return list(csv.reader(f,delimiter='\t'))
def tsv(rr):
 s=io.StringIO();csv.writer(s,delimiter='\t',lineterminator='\n').writerows(rr);return s.getvalue()
def tab(h,rr):
 def l(r):return '| '+' | '.join(str(v).replace('|','&#124;').replace('\n',' ') for v in r)+' |'
 return '\n'.join(l(r) for r in [h,['---']*len(h),*rr])
def b(p):return f'{p} ({Path(p).stat().st_size} B)'
def loc(p,pattern):
 return next((i for i,l in enumerate(lines(p),1) if pattern in l),None)
def takefile(k,prefix,ext):
 base=O if k in (24,26) else P
 return base/f'{prefix}-{k}-AT97-1_m{MOM[k]}_c_t1.{ext}'
def safe(n):
 # Inline references to excluded material are not opened.
 s=n.lower()
 return not n.startswith('ROOT-ONLY') and not any(w in s for w in ('seat','score','root_only','root_view','crosswalk','hbb-p24-13','hbb-p24-14'))

now=subprocess.check_output(['date','+%T %Z %a %b %d %Y'],env={'TZ':'America/Boise'},text=True).strip()
free=shutil.disk_usage('/').free
assert free>=1200000000
pl=lines(PICKS)
pick={int(m[1]):(i,s) for i,s in enumerate(pl,1) if (m:=re.match(r'- (4[0-9][0-9])\. ',s)) and 461<=int(m[1])<=469}
assert set(pick)==set(range(461,470))
def pp(*nn):return f'{PICKS}:'+','.join(str(pick[n][0]) for n in nn)

orders={p.name.removesuffix('_sent.txt'):p for p in B.glob('*_sent.txt') if safe(p.name)}
mail=[p for p in IN.glob('MAIL-*.txt') if safe(p.name)]
extra=[p for p in Path('r6/pp/in').glob('*.txt') if safe(p.name)]
freeze_paths=sorted([p for p in [*orders.values(),*mail,*extra] if p.stat().st_mtime>=WATER],
                    key=lambda p:(p.stat().st_mtime,str(p)))
discover=[]
for p in freeze_paths:
 x=lines(p)
 found=sorted({k for o,k in ROW_BY.items() if k and re.search(r'(?<![A-Za-z0-9])'+re.escape(o)+r'(?![A-Za-z0-9])',p.name)})
 if not found and 'PAB85' in p.name:found=[38,39]
 scope=','.join(map(str,found)) if found else 'Context or no new still disposition established'
 discover.append([p, p.stat().st_size,hd(p),'sent text' if p.parent==B else 'saved mail',scope,
                  x[0][:240] if x else 'EMPTY'])

path=rr(OLD); before=[r.copy() for r in path]
grid=rr(OLDORDER)
assert len(path)==83 and all(len(r)==28 for r in path)
s=next(i for i,r in enumerate(grid) if r and r[0]=='PATH-11 physical row')
tail=[r for r in grid[s+1:] if r]; tailby={int(r[0]):r for r in tail}
oq=grid[2:s-1]; assert all(len(r)==7 for r in oq)
oldq={r[0]:r.copy() for r in oq}
nq={}
changes={}
path[0].append('PCD60 change since PATH-11 (state, blocker, evidence, trace)')
for r in path[1:]:r.append('')

def upd(k,kind,done,job,who,wait,ev,payload,disp):
 r=path[k-1]
 r[12:19]=[done,ev,job,who,kind,wait,ev]
 r[28]=f'PATH-11:{k} → PATH-12:{k}: {kind}; {ev}'
 tailby[k][2:]=[kind,done,job,who,wait,ev]
 nq[str(k)]=[str(k),'1',job,disp,payload,wait,who]
 changes[k]=(kind,done,ev)

def payload_of(d):
    return b(d)+'; SHA-256 '+hd(d)+'; exact bound payload in draft'
def saved_for(oid):
 return sorted(p for p in mail if re.search(r'(?<![A-Za-z0-9])'+re.escape(oid)+r'(?![A-Za-z0-9])',p.name))
def filed_status(k,default):
 oid,who=ORDS[k]
 d=orders.get(oid); candidates=saved_for(oid)
 decl=[p for p in candidates if 'handin' in p.name.lower() or 'done' in p.name.lower()]
 rec=[p for p in candidates if any(t in p.name.lower() for t in ('received','receipt'))]
 # A later hand-in is treated as filed, not auto-approved or read by a different hand.
 if decl:return ('HAND-IN FILED; ROOT BIN FIRST','Hand-in on disk; verify exact artifact and scope of returned result before any next job.',[*( [d] if d else []),*decl])
 if rec or d:return ('ORDER SENT; AWAIT HAND-IN','Order is already in flight; no duplicate or self-check. Await hand-in.',[*( [d] if d else []),*rec])
 return (default,'No sent text, receipt or hand-in found at freeze.',[])

for k in (23,25,28):
 oid,appointed=ORDS[k]
 read=takefile(k,'MAP-READ','md'); draft=takefile(k,'PROOF-ORDER' if k==25 else 'PAINT-ORDER','txt')
 if k==23:
  nums=(464,); done='MEASURED in PCD59: 10658 proved of 17183, key 6525, seam 2429 px / 39 pieces. STATED pick 464 names look_developer_b.'
  job='Witness-only first pass; obtain distinct a.–d. after exact take is filed, then root records stand-in.'
 elif k==25:
  nums=(463,); done='MEASURED in PCD59: 0 proved; 13659 eye only. STATED pick 463 names knight_builder_a for one changed-method proof.'
  job='One changed-method proof only. If zero proved, record stand-in, no paint/no more tests; if nonzero root separately clears a witnessed-only paint order.'
 else:
  nums=(462,466); done='MEASURED in PCD59: 5408 proved, 3997 keyed, 1301 of 1851 mark retained; fixed seam 320/26. STATED picks 462/466 take ir1 as is and appoint horse_builder_b, no v3 ordered.'
  job='Witness-only ir1 first pass; then distinct a.–d. after exact take, then root record; v3 not ordered.'
 status,wait,found=filed_status(k,'ROOT PICK; ORDER DRAFT UNSENT')
 if found:
  done+=' Custody: '+', '.join(b(x) for x in found)+'.'
 if status.startswith('HAND-IN'):job='Root binds returned hand-in and records its scoped bins before next production or check.'
 ev='; '.join([pp(*nums),str(read),str(draft),str(HANDS),*map(str,found)])
 upd(k,'Changed-method proof, no paint' if k==25 else 'Witness-only first pass appointed',
     done,job,appointed+' named by root; resolver excluded from later production/check; only root sends.',wait,ev,
     payload_of(draft)+(' ; '+ '; '.join(b(x) for x in found) if found else ''),status)

for k,oid,pk,mtime in ((24,'HBA-P24-16',467,'0232'),(26,'LDA-P24-14',468,'0233')):
 read=takefile(k,'MAP-READ','md')
 draft=takefile(k,'PROOF-ORDER' if k==24 else 'PAINT-ORDER','txt')
 ev='; '.join([pp(465,pk,469),str(orders[oid]),*[str(p) for p in saved_for(oid)],str(read),str(draft),str(HANDS)])
 if k==24:
  upd(k,'Resolve filed; one changed-method proof pending',
      'Resolve returned. MEASURED reviewed mask 13869 eye-only; 0 proved. STATED B3 failed, including clean positive and shared-shadow negative, and mixed mark control; no paint authority.',
      'Root names one different no-record hand for one changed proof. If zero proved, record stand-in with no paint or further test; nonzero coverage goes to root only.',
      'Root names one eligible hand from PAINT-HANDS-6; horse_builder_a excluded as resolver.',
      'Proof order drafted only. No new appointment or paint found.',ev,payload_of(draft),'CHANGED PROOF DRAFT; ROOT APPOINTS')
 else:
  upd(k,'Resolve filed; witnessed-only first-pass draft',
      'Resolve returned. MEASURED reviewed 12330 eligible in proved v3 scope, key 6682, fixed seam 236/9. v1 was record only, no transfer; corrected registration compares stored estimates rather than refitting.',
      'Root names one exact-still independent painter for witnessed-only first pass, then a different no-record a.–d. checker; preserve guard pixels and key.',
      'Root names hand; LDA resolved m4; keep painter and later checker separate. No repeat attachments to HBA.',
      'First-pass draft only. No paint hand appointed or take filed in examined records.',ev,payload_of(draft),'FIRST-PASS DRAFT; ROOT APPOINTS')

for k in (38,39):
 prev=path[k-1][12]
 bind='Root verifies decoded RGB equality of the differing painter and ordered parent/witness encodings before tile work; equality UNKNOWN at freeze.' if k==38 else 'Root records corrected m3_t1 routing with checker/painter registration difference preserved; no open new paint dependency.'
 ev=f'{pp(461)}; {P}/PATH-11-CHANGES.md; {M}/out/pab85/ad/PAB85-ROW{k}.md; {OLD}:{k}'
 upd(k,'Recorded stand-in, bin FAULT; page action owed',
     prev+' STATED pick 461: put this exact take on the page as recorded stand-in, bin fault, with proved fault and not-judged lines on its tile. No retake, second pass or generator.',
     'Root binds exact take and writes fault and not-judged lines on recorded stand-in tile; no paint or recheck order.', 'Root only; no helper dispatch.',
     bind+' Page action not verified.',
     ev,oldq[str(k)][4]+'; '+pp(461),'ROOT PAGE RECORD; NO PRODUCTION ORDER')

ql=rr(Q)
qidx={int(r[0]):(i,r) for i,r in enumerate(ql[1:],2)}
for k,(i,e) in qidx.items():
 kind,done,job,who,wait,ev=tailby[k][2:]
 p=oldq.get(str(k),oldq['4, 5, 7, 9'])
 upd(k,kind,done,job,who,wait,f'{Q}:{i}; {ev}',p[4]+f'; {b(Q)}:{i}',p[3])

freeze_table='PATH-12-FREEZE.tsv'
first=['32, 33, 34','4, 5, 7, 9','23','28','25','26','24','39','38','37']
group=oldq['4, 5, 7, 9'].copy()
group[4]+=f'; {b(Q)}:2–5'
o1={**oldq,**nq,'4, 5, 7, 9':group}
order=[o1[k] for k in first]+[o1[k] for k in oldq if k not in first and k not in {str(x) for x in qidx}]
# The decisions queue ranks shared proof/custody gates. It does not duplicate the four-scope proof block.
order +=[o1[str(k)] for k in qidx if k not in (4,5,7,9)]
listed=[int(n.strip()) for r in order for n in r[0].split(',')]
assert len(listed)==len(set(listed))==56
assert set(listed)==set(tailby)-{41,71}
assert all(len(r)==29 for r in path)
assert all(path[k-1][:12]==before[k-1][:12] for k in range(2,84))
assert all(path[k-1][:-1]==before[k-1] for k in range(72,84))
assert len(changes)==47
owners=grid[s].copy(); owners[0]='PATH-12 physical row'
header=grid[1]
notproducing=[r for r in tail if r[0] in ('41','71')]

md=f'''# Phase 24 path to done at PATH-12 | {now}

## ORDER NOW

The three-still AT96-3 look advances most in a single packet but needs proved clearance; the four-row 3b/4o qualification is a shared prerequisite, not a four-still release. Named production/proof drafts follow, then the two new appointment drafts. Rows 38/39 have a root record/page route, not a retake. See {Q} for the ranked root questions with precisely scoped answers. No order sent by this helper.

{tab(header,order)}

## Endpoint and physical-row reconciliation

- **Three recorded stand-in routes under Planner’s ruling**: 38 and 39 have completed technical reads and a recorded bin FAULT, with page action owed (38 additionally requires root’s decoded-input comparison); 41/83 are one separately settled route, no production order. Page publication is not inferred.
- **Eight painted and independently read, with look/ruling open**: 32, 33, 34, 48, 50, 53, 69, 70. Technical reads may contain not-judged lines; no cleared hand or look approval.
- **46 other unfinished owners**, with no final page endpoint verified. Map rows 23/26/28 have first-pass scopes; 24/25 have no proved pixels and one changed-method proof branch each. Exact root decisions, proof and recovery rows remain open apart from the two page-route rulings above.
- **12 already shown with no new Phase 24 action**: 15, 22, 42, 44, 49, 51, 52, 54, 59, 61, 63, 65. Row 71 remains an empty-paint route with no production.
- **12 linked displays, not additional production**: 72 → 49, 73 → 51, 74 → 52, 75 → 54, 76 → 55, 77 → 56, 78 → 57, 79 → 58, 80 → 60, 81 → 64, 82 → 66, 83 → 41. MEASURED: 82 physical records, 70 owners, 56 unfinished owners in this table.

MEASURED freeze: {now}, free on / {free} B. STATED lender limits and choices: {pp(461,462,463,464,465,466,467,468,469)}. horse_builder_a reported 14180352 B free on / at 14:27 and 15613952 B at his hand-in; times and counts are distinct. Do not send his held files again. {O/freeze_table} lists safe scope mails and sent files since PATH-11; earlier evidence is inherited by line. No git, game read, private key lookup or refiling. a2 remains not judged.

## Outstanding owner-by-owner record

{tab(owners,[r for r in tail if r[0] not in ('41','71')])}

## No production order

{tab(owners,notproducing)}
'''
cn=f'''# PATH-12 changes | {now}

MEASURED: prior TSV {b(OLD)}, SHA-256 {hd(OLD)}. Kept all 82 physical records, 70 owners, all 12 display aliases and exactly 56 unfinished owners. {len(changes)} rows updated, including 40 root-queue citations and seven production/page routes. No page file changed. / free at freeze {free} B.

STATED: {pp(461,462,463,464,465,466,467,468,469)}. All safe post-PATH-11 Phase 24 sent-text and saved-mail filenames in the scoped inbox/order directories checked at freeze, with sizes/digests in {O/freeze_table}; older evidence carried forward. The resolver returns bind exact m2 and m4, not comparable pictures.

UNKNOWN: decoded equality on row 38, page placement for 38/39, blind approval/clearance, exact outcomes for the pending root queue, and whether an unsent draft will be ordered. The Planner row 37 question remains a draft unless a subsequent filed mail says otherwise.

## Rows changed

{tab(['Physical row','Route','Record, not approval','Evidence'],[(k,*changes[k]) for k in sorted(changes)])}

## Retained differences

- **38**: earlier independent dark fault 54 [1238,357,1248,364) and maker locator 22 [384,345,412,396) both kept. The ordered and maker inputs differ at byte level; decoded equality is explicitly an open root check before tile placement. No retake.
- **39**: checker def-03 m3_t1 (0,0) vs producer (+1,0); the final 724-px/34-place routed witness-difference fault supersedes the earlier 699-px/39-place count for this purpose, not by erasing it. No retake.
- **24**: the eye-only footprint and verified pixel count do not prove B3. Mixed mark control is a separate defect from the failing clean positive and shared shadow. No paint unless a distinct proof later succeeds and root orders it.
- **26**: v1 m8 failures and the raw sign-error plant record remain; v3 is a distinct proof, and corrected registration reevaluates fixed stored fits. No single-view assumption from final lone-eligible masks.
- **30/56**: earlier differences in S13 binding and page code stay visible; a named primary slot does not imply approval. Details in {P}/PATH-11-CHANGES.md.
'''
def write(n,s):
 assert shutil.disk_usage('/').free>=1200000000
 x=s.encode(); assert 0<len(x)<2000000
 p=O/n
 assert not p.exists() or p.stat().st_nlink==1
 p.write_bytes(x)
record={'PHASE24-PATH-12.tsv':tsv(path),'PATH-12-CHANGES.md':cn,
        'PHASE24-PATH-TO-DONE-AT-PATH-12.tsv':tsv([['ORDER NOW'],header,*order,[],owners,*tail]),
        'PHASE24-PATH-TO-DONE-AT-PATH-12.md':md,
        freeze_table:tsv([['path','bytes','SHA-256','record type','still scope','first line (STATED)'],*discover])}
for n,t in record.items():write(n,t)
write('SHA256SUMS-JOB3',''.join(f'{hd(O/n)}  {n}\n' for n in [*record,'job3.py']))
print(now,free,len(discover),len(changes),len(listed))
