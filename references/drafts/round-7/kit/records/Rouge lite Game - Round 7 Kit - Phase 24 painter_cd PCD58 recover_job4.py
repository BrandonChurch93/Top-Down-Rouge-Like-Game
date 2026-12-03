"""Reproduce the 13 scoped recoveries without opening protected material."""
import csv, hashlib, io, re, shutil, subprocess, tarfile, zipfile
from pathlib import Path
from functools import lru_cache

O=Path(__file__).parent
M=Path('r6/marks')
I=M/'inbox'
S=M/'out'
P=S/'pb3_matte_read/painter_cd'
C=S/'pcd48/PHASE24-PACKETS.md'
INV=S/'pcd48/PHASE24-PACKETS.tsv'
CUST=S/'pcd34/PCD34.md'
HBA2=I/'x_hba_PAINT2_CHECK/HBA-PAINT2-CHECK.md'
HBA3=I/'x_hba_PAINT3_CHECK/HBA-PAINT3-CHECK.md'
HBB40=I/'x_hbb_KBB40_read/HBB-KBB40-READ.tsv'
HBB40M=HBB40.with_suffix('.md')
B=Path('r6/marks/briefs')
STATE=Path('r6/STATE.md')

def safe(p):
 p=Path(p)
 assert not p.is_absolute()
 assert not any(c.lower()=='game' or c.upper().startswith('ROOT-ONLY') or any(s in c.lower() for s in ('seat','score','root_only','root_view','root_masks','crosswalk','blind')) or re.search(r'hbb.*(?:13|14)',c,re.I) for c in p.parts),p
 assert not str(p).startswith('r6/state/keys/'),p
 return p
@lru_cache(maxsize=None)
def raw(p):return safe(p).read_bytes()
def digest(b):return hashlib.sha256(b).hexdigest()
def stat(p):
 b=raw(p)
 return len(b),digest(b)
def lines(p):return raw(p).decode().splitlines()
def quote(p,n,stop=None,only=None):
 ss=lines(p); a=n if stop is None else stop
 pp='\n'.join(ss[n-1:a])
 if only:
  pos=pp.index(only)
  pp=pp[pos:pos+len(only)]
 size,h=stat(p)
 return f'- STATED / recorded in `{p}:{n}'+(f'–{a}' if a!=n else '')+f'` ({size} B; SHA-256 `{h}`):\n\n'+''.join('  > '+q+'\n' for q in pp.split('\n'))+'\n'
def write(p,b):
 if isinstance(b,str):b=b.encode()
 assert len(b)<2000000 and shutil.disk_usage('/').free>=1288490188
 with p.open('xb') as f:f.write(b)

# Query source names and recorded places, not answers. All users of
# this scanner use safe globs before rg opens the mailbox/hand-in paths.
ROWS={
 3:('AT1-1_m2_t1',100,'PAINT-3 geometry passed; unwitnessed-floor blind disposition UNKNOWN. No admission.'),
 6:('AT1-1_m5_t1',102,'PAINT-2 after-paint overall not judged; 169-px blind disposition UNKNOWN. No admission.'),
 8:('AT1-3_m1_t1',104,'N10 exact target and packet custody bound; root’s exact claw/rim bin remains UNKNOWN. No reissue.'),
 21:('AT3-1_m6_t1',106,'S12 exact target/custody established; packet-bound split remains UNKNOWN. PAINT-1 held.'),
 27:('AT97-1_m5_c_t1',108,'TIE-1 held/unissued in last recovered record; seven-px contour remains not judged. No replacement.'),
 29:('AT4-1_m1_t1',91,'S13 target selectors GM002/RM001 bound; exact dispositions UNKNOWN. W1 fault is separate.'),
 30:('AT4-1_m2_t1',93,'Public S13 selector has no m2 target, despite earlier route. Root confirmation of no-target/exact binding UNKNOWN. W1 fault stands.'),
 31:('AT4-1_m3_t1',95,'S13 RM001 target selector bound; exact disposition UNKNOWN. Separate W1 fault and loaded-head glint hold stand.'),
 35:('AT21-1_m1_t1',110,'QC2 partial reading only; exact outstanding floor tangent and packet class UNKNOWN. Loaded head stays a separate Planner hold.'),
 40:('AT22-4_m2_t1',112,'Two named cores passed. Off-core change and x1110 edge remain not judged; neutral packet/dispatch UNKNOWN.'),
 43:('AT23-5_m3_t1',114,'S12 exact D006 target/custody established; split remains UNKNOWN. PAINT-1 held; different D002/lamp place not released.'),
 46:('AT23-6_m4_t1',116,'S12 exact D001 target/custody established; mirror-lip split remains UNKNOWN. PAINT-1 held.'),
 47:('AT1-3_m2_t1',118,'N10 exact target and packet custody bound; root’s exact hook-tip bin remains UNKNOWN. Protect the amber cue.')
}

Q={
 3:[(HBA3,33,None,None),(HBA3,48,None,None),(HBA2,113,None,None)],
 6:[(HBA2,19,None,None),(HBA2,111,None,None),(HBA2,115,None,None)],
 8:[(P/'PCD30.md',9,None,None),(P/'pcd30.py',134,None,None),(CUST,21,None,None)],
 21:[(P/'PCD29.md',10,None,None),(P/'pcd29.py',83,None,None),(CUST,23,None,None)],
 27:[(S/'pcd42/PCD42.md',3,None,None),(S/'pcd42/PCD42.md',5,None,None),(HBB40,11,None,None)],
 29:[(P/'PCD33.md',7,None,None),(P/'PCD33-DECISIONS.tsv',8,9,None),(CUST,24,None,None)],
 30:[(P/'PCD33.md',8,None,None),(P/'pcd33.py',117,120,None),(CUST,26,None,'Target bytes are exact matches to the preceding tars;')],
 31:[(P/'PCD33-DECISIONS.tsv',4,None,None),(P/'PCD33-DECISIONS.tsv',7,None,None),(P/'PCD33-DECISIONS.tsv',10,None,None),(CUST,24,None,None)],
 35:[(P/'PCD30.md',11,None,None),(P/'PCD30-RECEIPT.tsv',7,None,None),(S/'pcd52/PACKET-PLAN.md',40,None,None)],
 40:[(HBB40,14,15,None),(HBB40M,19,None,None),(HBB40M,21,None,'No delta occurs in the x≥1110 seat rectangle [1110,455,1170,495).'),(HBB40M,23,None,'The newly straight AT22-4 cue boundary and mixed spray/red seat remain not judged; the 623 off-core removals are not certified by the two core passes.')],
 43:[(P/'PCD29.md',14,None,None),(P/'pcd29.py',86,None,None),(CUST,23,None,None),(STATE,804,None,'N7\'s AT23-5_m3_t1 [440,395,502,430]')],
 46:[(P/'PCD29.md',13,None,None),(P/'pcd29.py',85,None,None),(CUST,23,None,None)],
 47:[(P/'PCD30.md',9,None,None),(P/'pcd30.py',135,None,None),(CUST,21,None,None)]
}

OFFER={
 3:('Root / recovery clerk first. New reading only with two root-cleared blind hands; exact names UNKNOWN. Exclude both builders of the set, earlier checks and painter_ef (PCD52:39).','Find whether a prior proved independent reading exists specifically for the 12 px [721,573,726,577) carried unchanged from _d3 into the checked PAINT-3 _d4_t1. If binding cannot be retrieved, prepare this exact take and the technical selection for two proved P8-D3 floor-look readers. Prove controls before judging; split/not judged stays explicit. Do not send history, selection or masks to readers, do not repeat general geometry or reuse 3b/4o.'),
 6:('Root / recovery clerk first. Two root-cleared blind hands if not yet independently read; exact names UNKNOWN. Historical paint/mask/check hands and painter_ef are excluded (PCD48:103; PCD52:39).','Find the exact prior P8-D3 independent disposition of the 169 px [678,469,707,487) on _d3_t1, or prove that no usable read exists before packing only this floor selection for two new proved independent readers. Do not repeat the technical check or substitute 3b/4o. Use the reader’s half-open box; retain maker notation separately.'),
 8:('Root alone handles the protected binding; no new recipient or prior responder.','Record the exact N10/PCD30-T2 scoped disposition for the small claw/rim tangent [719,593,724,597) on AT1-3 m1; tie it to the packet digest and the exact still. Return the final scoped bin with a neutral evidence pointer, or UNKNOWN/not judged if applicability cannot be verified. No new blind dispatch or mask alteration.'),
 21:('Root alone handles protected binding; no reissue. painter_ef saw the exact still/scope according to PCD52:43.','Recover the exact S12/PCD29-T2 D002 result for the gear/sole split at [702,650,752,667), then return only root’s scoped disposition and evidence pointer. If unbound, leave the place held. Keep cast shadow and old violet/pink return distinct; no paint order.'),
 27:('Root-only disposition. No helper named as qualified; painter_ef is specifically withheld for TIE-1 controls under root pick 429.','Record whether to retain the held TIE-1 or authorize its previously prepared exact back-claw question for a proved unexposed reader. First verify the held packet custody and proof; no earlier seating or reading is established. Do not replace the page or judge the seven contour pixels [314,376,317,379) as body or shadow by inference.'),
 29:('Root alone handles S13 custody; no new reader.','Recover and file the S13/PCD33-T2 exact disposition on GM002 [400,412,417,417) and RM001 [420,409,428,412) independently. W1 is independently witnessed floor wrongly keyed as unwitnessed; do not make it an S13 decision. If unbound say UNKNOWN, no fresh seating.'),
 30:('Root only; no new reader and no packet replay.','Reconcile PATH-9’s route with the six-entry public S13 predecessor selector that lists no AT4-1 m2. Return an explicit verified “no target” disposition or exact packet-bound target evidence if the protected binding differs; keep the two records separate. W1 correction remains separate; no m1/m3 verdict transfers to m2.'),
 31:('Root alone handles S13 custody; no new reader.','Recover and file the exact S13/PCD33-T2 RM001 mark-tangent disposition [407,403,428,412). Preserve separate W1 fault and separate C1 glint not judged. Do not treat either as the S13 result or reissue the packet.'),
 35:('Root-only bind the target first. If subsequently authorizing a clean technical or blind hand, painter_ef is a candidate only after fresh clearance (PCD52:40 and root pick 419); exclude knight_builder_a, horse_builder_b, look_developer_b, painter_cd.','Bind which exact AT21-1 m1 floor-boundary selector, neutral packet/class and returned disposition apply before any fresh read; return the exact native box/source pair and either root’s scoped disposition or a hold. Do not infer N8/N9 membership from dispatch. Do not substitute the loaded-head B8 hold, lane-tip unwitnessed selection, or parent-only gear question for a painted-floor question.'),
 40:('Root must bind the scope and appoint a no-record hand; painter_ef is only a candidate, not qualified (PCD52:41 and root pick 419). Exclude knight_builder_b, horse_builder_b, look_developer_b and painter_cd.','Bind the remaining x1110 edge [1110,455,1170,495) and the separate off-core d2→d3 cue removals [1068,455,1110,482). Prepare a bounded read of spray/retained red versus plain floor with native parent, exact d2/d3 cue masks and fresh proved controls, or recover an existing exact disposition. Do not repeat the two cured cores. Unless the exact bare/parent pair and tested criterion exist, do not call it bare 4o or admit a cut.'),
 43:('Root alone handles protected binding; no reissue. PCD52:43 records painter_ef exact-still exposure.','Recover S12/PCD29-T2 on D006 old mark vs cyan halo [478,432,535,446). Record the scoped bin or hold. Keep D002/lamp, the N7 not-judged place [440,395,502,430], and the PAINT-1 hold separate. No paint or independent-mask release.'),
 46:('Root alone handles protected binding; no reissue. PCD52:43 records painter_ef exact-still exposure.','Recover S12/PCD29-T2 exact D001 gear/mirror-lip question [789,284,837,296). Record the scoped bin or hold. The distinct red line is not a classification of the mirror lip; no paint.'),
 47:('Root alone handles the protected binding; no new recipient or prior responder.','Record the exact N10/PCD30-T2 m2 hook-tip disposition [901,589,906,594), or explicitly leave it UNKNOWN/not judged if misbound. Keep all 7552 amber cue pixels separate; no m1 bin transfer or mask revision.')
}

def scan():
 pats=['seat','score','answer','result','crosswalk','key','blind']
 exclude=['!**/*'+''.join('['+c+c.upper()+']' for c in x)+'*' for x in pats]
 exclude+=['!**/root_only/**','!**/root_view/**','!**/root_masks/**','!**/ROOT-ONLY*','!**/*[Hh][Bb][Bb]*13*/**','!**/*[Hh][Bb][Bb]*14*/**','!**/*[Hh][Bb][Bb]*13*','!**/*[Hh][Bb][Bb]*14*','!**/pcd58/**']
 args=['rg','-i','-l']
 for g in ['*.md','*.tsv','*.txt']+exclude:args+=['-g',g]
 base=[str(p) for p in (M/'briefs',I,S,Path('r6/pp'),Path('r6/state'),Path('r6/kit/redraw/inbox'))]
 src=[]
 counts={}
 for row,(name,_,_) in ROWS.items():
  stem=name.rsplit('_',1)[0].replace('_c','').replace('_m','[_ ]m')
  r=subprocess.run(args+[stem+r'\b|'+stem+r'_',*base],text=True,capture_output=True)
  assert r.returncode in (0,1),r.stderr
  paths=sorted(set(r.stdout.splitlines()))
  for p in paths: safe(p)
  counts[row]=len(paths)
  src.extend((row,p) for p in paths)
 return src,counts

def payloads():
 result={}
 for f in csv.DictReader(io.StringIO(raw(INV).decode()),delimiter='\t'):
  r=int(f['path3 line'])
  if r not in ROWS or f['still']!=ROWS[r][0]:continue
  path=f['path or archive!member']; sha=f['sha256']
  if path.startswith(('UNKNOWN','/dev/shm/')) or f['file role']=='opaque card archive' or '_key' in path.lower() or 'crosswalk' in path.lower():
   result.setdefault(r,[]).append(f'- STATED inventory only; not accessed: `{path}` ({f["bytes"]} B; SHA-256 {sha}).')
   continue
  parts=path.split('!',1); a=safe(parts[0])
  if not a.is_file():
   result.setdefault(r,[]).append(f'- UNKNOWN on shared disk now; historical `{path}` ({f["bytes"]} B; SHA-256 {sha}).')
   continue
  if len(parts)==1:
   b,sha_now=stat(a)
  else:
   mem=parts[1];safe(mem)
   if a.suffix=='.zip':
    with zipfile.ZipFile(a) as z:d=z.read(mem)
   else:
    with tarfile.open(a) as tar:
     with tar.extractfile(mem) as file:d=file.read()
   b,sha_now=len(d),digest(d)
  note=' agrees with prior inventory' if (str(b),sha_now)==(f['bytes'],sha) else f' prior inventory {f["bytes"]} B / {sha}; keep both'
  result.setdefault(r,[]).append(f'- MEASURED `{path}` ({b} B; SHA-256 `{sha_now}`);{note}.')
 return result

def main():
 src,counts=scan()
 write(O/'RECOVERY-SEARCH.tsv','row\tallowed path matching row spelling (candidate hit, not a disposition)\n'+''.join(f'{r}\t{p}\n' for r,p in src))
 inputs=payloads()
 docs=['# PCD58 recoveries: exact disposition before further work','',
 'MEASURED: searched saved mails, sent orders and allowed hand-in/status text beneath r6/marks/briefs, inbox, out, r6/state, r6/pp and r6/kit/redraw/inbox. RECOVERY-SEARCH.tsv records candidate hit paths, not findings. Scoped lines below were then checked for target identity, which rule/packet, and actual disposition. Did not access game/, older protected packets/material, seat forms/results, answers or keys. Public custody facts are not counted results. No order sent.','',
 'Outcome: all 13 **found in part**. None yields both the exact sought reading/disposition and its applicable evidence in allowed records. Row 27 has a complete historical hold, but no later root choice to release or retain TIE-1. Row 30 has a complete public non-membership check, not root’s private packet-binding disposition. These are differences in scope, not conflicting verdicts.','']
 for row,(name,n,state) in ROWS.items():
  who,task=OFFER[row]
  evidence=quote(C,n)
  for args in Q[row]:evidence+=quote(*args)
  p=O/f'RECOVERY-ORDER-{row}-{name}.txt'
  source='\n'.join(inputs[row])
  order=(f'PCD58 DRAFT ONLY | Dusk Knight | Phase 24 row {row} | {name}\n'
  'TO: [ROOT TO APPOINT OR KEEP]; DUE: [ROOT]; NO DISPATCH BY PAINTER_CD.\n\n'
  f'ONE JOB. {task}\n\n'
  f'Allowed hands: {who}\n\n'
  'Root working directions do not approve a look. A test is proved before it judges. Return only the named disposition, precise binding, evidence file/line, time and UNKNOWN if applicability fails. Never send anyone a score, missed control, control identities, archived answers or keys. For a root-only lookup, no helper packet. For a later independent reading, the source context below stays private; root must first bind and prove a new neutral presentation. No paint, generator, admission or page change.\n\n'
  f'Source/lookup payload (not attachments for a blind reader):\n{source}\n')
  write(p,order)
  docs.extend([f'## Row {row}: {name} | found in part','',f'STATED/UNKNOWN state: {state} MEASURED search: {counts[row]} candidate paths for this row.','',evidence.rstrip(),'',
   f'One draft: `{p}` ({p.stat().st_size} B). {task}',f'Hand: {who}','',source,''])
 write(O/'RECOVERIES.md','\n'.join(docs)+'\n')
if __name__=='__main__':main()
