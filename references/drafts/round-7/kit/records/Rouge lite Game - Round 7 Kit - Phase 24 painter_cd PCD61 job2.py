import csv,io,re,tarfile,zipfile
from pathlib import Path
from runpy import run_path
shared=run_path(str(Path(__file__).with_name('job1.py')))
globals().update({v:shared[v] for v in 'M O P Q K MAIL ORD WITS r binds hd fbind initfile refs clock tsv tab'.split()})

DAT={
 23:(1,'look_developer_b','LDB-P24-11','0256','x_ldb_P24_11_row23','cbb82563534c4d97a2ad3a1520c4a723',13206,65,('look_developer_a','horse_builder_a')),
 28:(6,'horse_builder_b','HBB-P24-9','0255','x_hbb_P24_9_row28','d0402d4a16f24e64b2f836d910da29f6',13263,66,('horse_builder_a','knight_builder_a')),
 26:(4,'horse_builder_a','HBA-P24-17','0303','x_hba_P24_17_row26',None,9342,46,('knight_builder_a',))}
HOLDS={
 'horse_builder_a': (ORD/'HBA-P24-17_sent.txt', '40–44', MAIL/'MAIL-0303PM-horse_builder_a-HBA-P24-17-handin.txt','4,9,26'),
 'look_developer_a': (ORD/'LDA-P24-14_sent.txt','20–23',MAIL/'MAIL-0258PM-look_developer_a-LDA-P24-15-received.txt','2'),
 'knight_builder_a': (ORD/'KBA-P24-6_sent.txt','12,21–24',MAIL/'MAIL-0258PM-knight_builder_a-KBA-P24-6-handin.txt','2')}
GUARDS={23:('KBA-P24-5-native-ir1.zip','KBA-P24-5-selectors-ir1.zip','KBA-P24-5-proof.zip'),
        28:('LDA-P24-13 AT97-1_m6_c_t1 masks_ir1.zip','LDA-P24-13 runner.zip'),
        26:('LDA-P24-14 AT97-1_m4_c_t1 masks_ir1.zip','LDA-P24-14 runner.zip')}
CODES={23:'0 none/parent, 1 m7_t1, 2 m8_t2, 3 m9_t1. m8_t1 has no used code.',
       28:'0 none/parent, 1 m7_t1, 2 m8_t1, 3 m8_t2. m9_t1 is not used.',
       26:'0 none/parent, 1 m7_t1, 2 m8_t1, 3 m8_t2, 4 m9_t1.'}
METHOD={23:'Uniform s, tx, ty from KBA-P24-5-proof.zip!reg/REG.json; one native bilinear interpolation as p24_5.py, exact valid taps only. Bind C and K from KBA-P24-5-selectors-ir1.zip!legacy_d2_paint_footprint.png and exact_in_footprint_excluded_and_would_key.png; E and guards are the native ir1 files. Do not equate older U with K.',
        28:'Uniform transform LDA-P24-13 runner.zip!reg.json; Gaussian prefilter and cubic as code/c13_reg.py. Use ir1 as filed; use only the declared v1-supported donor pixels, no v2/v3. C is E union will_be_keyed_ir1. Distinguish the held parent shadow from any newly attributable patch.',
        26:'Use corrected uniform transform LDA-P24-14 runner.zip!reg.json and antialias/cubic code/c14_reg.py:8–15; prove the geometry and valid support you actually use. C is E union will_be_keyed_ir1. Test only v3-supported donor portions; v1 is not authority. Preserve the keyed pink panel, body/cue and out-of-E halo.'}
def bb(p):return (str(p),Path(p).stat().st_size,hd(Path(p).read_bytes()))
def bind(s):return re.findall(r'^(.*?) \| ([0-9]+) B \| SHA-256 ([0-9a-f]{64})$',s,re.M)
def ln(p,z):
 return next(i for i,s in enumerate(r(p),1) if z in s)
def do(k):
 m,h,oid,t,fold,attach,ns,lx,can=DAT[k]
 d=M/'inbox'/fold; s=ORD/f'{oid}_sent.txt'; ml=MAIL/f'MAIL-{t}PM-{h}-{oid}-handin.txt'
 assert s.stat().st_size==ns and '"delivered":true' in r(s)[lx-1]
 if not attach:attach=re.search(r'/attachments/([0-9a-f]+)/',r(ml)[-1])[1]
 remote=Path('/home/user/.perplexity/attachments')/attach
 manifests=dict((n,z) for z,n in (ln.split('  ',1) for ln in r(d/'SHA256SUMS')))
 for f in d.iterdir():
  data=f.read_bytes(); assert data==(remote/f.name).read_bytes()
  assert manifests.get(f.name,hd(data))==hd(data)
 stem=f'AT97-1_m{m}_c_t1'; tx=d/f'{stem}_bare_r1_t1'
 imm=[bb(Path(str(tx)+tail)) for tail in ('.webp','_key.png','_sourcemap.png')]
 later=[bb(f) for f in sorted(d.iterdir()) if f.suffix in ('.md','.py','.tsv','.txt')]
 old=(Q if k==26 else P)/f'PAINT-ORDER-{k}-{stem}.txt'; q='\n'.join(r(old))
 ad=re.search(r'^a\. .*?(?=^MEASURED input)',q,re.M|re.S)[0].strip()
 ad=re.sub(r' (?=[cd]\. )','\n',ad)
 ad=ad.replace(' Return full figures and source binding for a distinct no-record checker.','')
 bb0=bind(q)
 members=[x for x in bb0 if '!' in x[0]]
 parent=next(x for x in bb0 if '::' in x[0]); tar,name=parent[0].split('::')
 with tarfile.open(tar) as z:
  raw=z.extractfile(name).read()
 assert len(raw)==int(parent[1]) and hd(raw)==parent[2]
 witnesses=[x for x in bb0 if x[0].startswith('r5/clean')]
 guards=[next(x for x in bb0 if x[0].endswith(n)) for n in GUARDS[k]]
 for p,sz,hx in [*witnesses,*guards]:
  assert bb(p)==(p,int(sz),hx)
 for p,sz,hx in members:
  zp,n=p.split('!')
  with zipfile.ZipFile(zp) as z:
   data=z.read(n); assert len(data)==int(sz) and hd(data)==hx
 extras={23:[(GUARDS[23][1],'legacy_d2_paint_footprint.png'),(GUARDS[23][1],'exact_in_footprint_excluded_and_would_key.png'),
             (GUARDS[23][0],f'{stem}_staying_cue_ir1.png'),
             (GUARDS[23][2],'reg/REG.json'),(GUARDS[23][2],'p24_5.py')],
         28:[(GUARDS[28][1],'reg.json'),(GUARDS[28][1],'code/c13_reg.py')],
         26:[(GUARDS[26][1],'reg.json'),(GUARDS[26][1],'code/c14_reg.py')]}[k]
 for zname,mem in extras:
  zp=next(x[0] for x in guards if x[0].endswith(zname))
  with zipfile.ZipFile(zp) as z:
   v=z.read(mem)
  new=(zp+'!'+mem,len(v),hd(v))
  if new[0] not in {a[0] for a in members}:members.append(new)
 # Verify source-code legend against the filed source table without exposing its counts.
 st='\n'.join(r(Path(str(tx)+'_source.tsv')))
 assert all(re.search(rf'AT5-1_{w}(?:\.webp)?\t',st) for w in WITS)
 first=imm+[parent]+guards
 assert len(first)+len(later)<=10 and all(0<int(x[1])<=3400000 for x in first+later+witnesses)
 def f(x,full=False):
  p,n,h=x
  return f'{p if full else Path(p.split("::")[-1]).name} | {n} B | SHA-256 {h}'
 hold_refs='; '.join(f'{a}: {HOLDS[a][0]}:{HOLDS[a][1]} and {HOLDS[a][2]}:{HOLDS[a][3]}' for a in can)
 note=f'''[ROOT: ORDER HEADER, HAND, WRITTEN CLOCK AND RECEIPT LINE]
PCD61 | Dusk Knight | Row {k} | {stem} | CHECK DRAFT, NOT SENT
HAND: [ROOT APPOINTS ONE DIFFERENT HAND WITH NO EXACT-STILL RECORD]
DUE: [ROOT]
ATTACH: [ROOT CONFIRMS PHASE A PACK BELOW]

ONE JOB: independent a.–d. for this exact native lossless take, a witness-only first pass routed as a recorded stand-in, not approval. No paint, generator, retake or page action. If you have previously drawn, masked, read or painted this exact moment, stop without opening the task inputs and tell root. If any binding fails or a held file is absent, stop rather than substituting. Record bytes and SHA-256 of every take, parent, key, guard archive, witness and realized selector used. The four witnesses listed below are held from a different authorized order; do not make duplicate copies. Use their exact bytes in place.

FIRST: freeze your control definitions, geometry, controls/plant locations and rules before measuring. Independently write and hash your controls, stops and counts for a., b. and c., including failed/not-run controls and explicit not-judged lines, and mail those record hashes to root before you open any painter record, diagnostic note, script or source-count TSV. Root retains these records until that freeze. Do not infer the counts from any prior hand's records. Lock your independent d. bins before using a painter observation as comparison; if any record changes scope/confidence, report both versions, do not overwrite. If a necessary test could not be proved, write not judged for it, not passed or fault. Controls prove only the test they actually exercise.

NATIVE SCOPE: take is 1100×619. {METHOD[k]} Source map is the filed decision map, not a result-count table: {CODES[k]} Prove a decoder/comparator with identity and one-pixel plants inside, outside and on the keyed/guard classes. Count the realized selector, source split, exact key, changed and equal RGB separately; derive the laid-only set from the selector and keep pixels equal by value distinct. Reproduce the exact registered donor for routed pixels; show independently any source/validity mismatch by native boxes. Keep body, cue, unsupported, unresolved and unpainted shadow separate. Count fixed contact and actual contact separately if the laid set differs.

{ad}

HAND-IN: one high-priority mail to root containing independent control/freeze record (real clock and digest), per-line a.–d. figures with native boxes and passed/fault/not-judged bins, and side-by-side independent versus painter notes only after the independent lock. Attach measurement script, exact source/guard bindings and SHA256SUMS; if a measure is not proved, supply the recorded stop, not a proposed retake. Nothing addressed to anyone else.

Phase A: attach only these {len(first)} exact files; no painter records or results:
{chr(10).join(f(x) for x in first)}

Already held: verify exact files from the earlier order locally, not attached:
{chr(10).join(f(x) for x in witnesses)}

[ROOT ONLY, END OF RECIPIENT TEXT. Do not forward the following.]
Root custody for candidate hand(s), verified at earlier issue/return (current availability must be confirmed): {hold_refs}. Appoint only one hand; if held witnesses cannot be verified, stop and rebind before dispatch. For horse_builder_a confirm free bytes and do not send any existing exact file (pick 469).
Phase A sources / exact member bindings (native parent only, not its carrier):
{chr(10).join(f(x,True) for x in first+witnesses+members)}

Phase B: only after the a./b./c. freeze receipt, separately release these {len(later)} painter record files if required. They must not be in Phase A. No more than {len(first)+len(later)} total attachments across both stages, all ≤3400000 B. Never forward prior blind data or another hand’s hidden adjudication.
{chr(10).join(f(x,True) for x in later)}

Evidence: {s}:1,{lx}; {ml}:2–{len(r(ml))}; {old}:13–17; {K}:143–144. No protected check outputs were opened, and the root/painter numbers do not replace the required independent check.
'''
 return initfile(f'CHECK-ORDER-{k}.txt',note)

def audit_pab():
 a=M/'out/pab61/PCD47-CHECK.md'; c=a.with_name('check61.py')
 h=M/'inbox/x_hbb_KBB40_read/HBB-KBB40-READ.md'; who=M/'out/MW-WHO-LIST-B.tsv'
 table=[]
 for k,m,ln0 in ((23,1,76),(24,2,77),(25,3,78),(26,4,79),(28,6,80)):
  x=r(a)[ln0-1]; assert f'Row {k}' in x and f'AT97-1_m{m}_c_t1' in x
  assert f'{h}:3' in x and f'{who}:{k}' in x and 'rr6-deploy/data6.js:1' in x
  assert ('HBB-KBB40-READ.md:15' in x)==(k==25)
  src=f'{h}:3; {who}:{k}; rr6-deploy/data6.js:1'+(f'; {h}:15' if k==25 else '')
  meas=('Read exact m3 site record (140 px inherited from HBB; red-edge box mentions body/footprint/old mark), in addition to the general routing texts.' if k==25 else
        'Read generic, tile-level site-review text plus exact routing row and page data text; no own native pixel or selector measurement reported.')
  table.append([k,f'AT97-1_m{m}_c_t1',f'{a}:{ln0}; {c}:201–206',src,meas,'No picture or mask opening for this exact still documented by this audit.'])
 return initfile('PAINTER-AB-AUDIT-FACTS.md',f'''# PAB61 / PCD47 audit facts | {clock()}

MEASURED by source inspection: the row-specific audit method is the text reference extraction and line-presence check, not a decoder ({c}:11–26,84–96,201–206). The five rows are enumerated explicitly by the audited report below. This is a distinction between having an exact routing record and having observed an exact image or selector. No recommendation.

{tab(['Row','Still','Audit line / method','What the audit opened','What it measured or transcribed','Native still or mask'],table)}

The introductory “Pictures were opened by code only” ({a}:5) is a statement about the whole audit. Its D6 native RGB routine is a separate task ({c}:125–145) on AT183-1/AT184-1 variants and their linked AT22-5 image ({a}:43–54), not these five moments. D7 reads records and text members of a different six-still mask audit ({c}:178–198; {a}:58–69), and the listed six are not these AT97-1 moments. File-line counting in D3 does not turn a quoted HBB measurement into a measurement by painter_ab. For m3 only, the audit explicitly opened HBB line 15 with the already measured 140-px site; no exact m3 RGB/mask decode or direct pixel recount is documented there.

STATED: painter_ab says his PAB57–60 files “list these stills but make, read or see no mask of them,” in the six-still D7 section ({a}:69); it is not itself a universal statement about every AT97-1 custody path. UNKNOWN: whether any separate, unfiled exposure occurred. The facts above concern the identified PAB61 routing audit and do not make an appointment.
''')

def hands():
 hp=Q/'PAINT-HANDS-6.tsv'
 res=[]
 with hp.open(newline='') as f:
  for i,t in enumerate(csv.reader(f,delimiter='\t'),1):
   if t[0] not in ('23','28','26') or not t[3].startswith('bare check'):continue
   k=int(t[0]); hh=t[2]; s=t[4]; ev=f'{hp}:{i}; '+t[5]; note=t[6]
   _,maker,oid,time,_,_,_,lx,can=DAT[k]
   if hh==maker:
    s='NO: FIRST PASS FILED'
    ev=f'{ORD/f"{oid}_sent.txt"}:1,{lx}; {MAIL/f"MAIL-{time}PM-{maker}-{oid}-handin.txt"}:2; {K}:143'
    note='Exact first-pass maker cannot check own take.'
   elif hh in can:
    s='NO RECORD FOUND; ROOT CONFIRMS'
    if k==26:note+=' Also expressly reserved by pick 470. Previous proof was exact m3 only.'
    o,ll,m,ml=HOLDS[hh]; ev+=f'; {o}:{ll}; {m}:{ml}'
   elif hh=='painter_ab':
    s='ROUTING RECORD, NOT NATIVE READ; ROOT RULES'
    note='No demonstrated exact native image/mask exposure in the cited PAB61 audit. Not added as eligible pending root’s ruling.'
    ev+=f'; {O}/PAINTER-AB-AUDIT-FACTS.md'
   assert (s=='NO RECORD FOUND; ROOT CONFIRMS')==(hh in can),(k,hh,s)
   res.append([k,t[1],hh,s,ev,note])
 assert len(res)==27
 return initfile('CHECK-HANDS-7.tsv',tsv([['row','exact still','hand','independent check status','file and line','qualification'],*res]))

if __name__=='__main__':
 out=[do(k) for k in (23,28,26)]+[audit_pab(),hands(),'job2.py']
 refs(out,2); print(clock(),*out)
