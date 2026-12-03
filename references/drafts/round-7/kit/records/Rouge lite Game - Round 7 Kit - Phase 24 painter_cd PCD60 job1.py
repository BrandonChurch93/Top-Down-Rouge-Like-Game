import csv,itertools,io,json,re,shutil,sys,tarfile,zipfile
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
from PIL import Image
P=Path('r6/marks/out/pcd59')
sys.path.insert(0,str(P))
from job1 import M,ORD,MAIL,WITS,OWN,EIGHT,hd,tsv,tab,box,mask,pc,ctext,binds,clock
O=M/'out/pcd60'
PIC=Path('r6/kit/ROOT-PICKS-376-ON.md')
HANDS=P/'PAINT-HANDS-5.tsv'
INFO={24:(2,'HBA-P24-16','horse_builder_a','hba_P24_16','0232',7,'7d926a46fd954bb68a58e5c265f9ded7'),
      26:(4,'LDA-P24-14','look_developer_a','lda_P24_14','0233',8,'6a9517e3f1f94b97b0243173209e14e8')}
NAMES={k:f'AT97-1_m{m}_c_t1' for k,m in zip((23,24,25,26,28),(1,2,3,4,6))}
NEW={23:('LDB-P24-11','look_developer_b','paint first pass',134),25:('KBA-P24-6','knight_builder_a','changed-method bare-floor proof',133),28:('HBB-P24-9','horse_builder_b','paint first pass',136)}
def write(n,s):
 assert shutil.disk_usage('/').free>=1200000000
 b=s.encode()
 assert 0<len(b)<2000000
 with (O/n).open('xb') as f:f.write(b)
def ln(p):return Path(p).read_text().splitlines()
def rows(p):
 with Path(p).open(newline='') as f:return list(csv.reader(f,delimiter='\t'))
def fp(f):return binds(f,Path(f).read_bytes())
def folder(k):
 return M/f'inbox/x_{INFO[k][3]}_row{k}'
def mail(k):
 m,oid,hand,f,time,_,_=INFO[k]
 return MAIL/f'MAIL-{time}PM-{hand}-{oid}-handin.txt'
def sume(d):
 return {n:h for h,n in (s.split('  ',1) for s in ln(d/'SHA256SUMS') if s)}
def summary(x):return f'{int(x.sum())} px {box(x)}'
def allpieces(x):return f'{summary(x)}; {len(pc(x))} pieces: {ctext(x)}'
def srcbs(k):
 m,oid,*_=INFO[k]
 n=f'AT97-1_m{m}_before_overlay.png'
 t=M/f'inbox/x_hbb_MW2_shell_inputs/hbb_mw2_shell_inputs_0{1 if m==2 else 2}.tar'
 with tarfile.open(t) as a:
  with a.extractfile(n) as f:d=f.read()
 rec=binds(f'{t}::{n}',d)
 assert rec.split('SHA-256 ')[-1] in ln(ORD/f'{oid}_sent.txt')[24]
 return [rec,*[fp(Path('r5/clean')/f'AT5-1_{w}.webp') for w in WITS]]
def legacy(k):
 m,oid,*_=INFO[k]
 sent=ORD/f'{oid}_sent.txt'
 rr=[]
 for i,s in enumerate(ln(sent),1):
  if not s.startswith('- r6/') or 'SHA-256 ' not in s or f'AT97-1_m{m}_' not in s:continue
  ps=s[2:].split(' (',1)[0].split(' |',1)[0]
  if '::' in ps:
   ar,mem=ps.split('::')
   with tarfile.open(ar) as a:
    members=[n for n in a.getnames() if n.removeprefix('./')==mem]
    assert len(members)==1,(ps,members)
    with a.extractfile(members[0]) as f:d=f.read()
  else:d=Path(ps).read_bytes()
  q=binds(ps,d)
  assert hd(d) in s
  rr.append(q)
 return rr
def audit(k):
 m,oid,hand,f,time,total,aid=INFO[k]
 stem=NAMES[k]; d=folder(k); ml=mail(k)
 report=d/f'{oid} {stem}.md'; ts=report.with_suffix('.tsv')
 ar=next(p for p in d.glob('*.zip') if 'masks' in p.name)
 sm=sume(d); saved=Path('/home/user/.perplexity/attachments')/aid
 records=[]
 for file in sorted(d.iterdir()):
  dat=file.read_bytes(); h=hd(dat); n=len(dat)
  assert (saved/file.name).read_bytes()==dat and sm.get(file.name,h)==h
  a=[(i,x) for i,x in enumerate(ln(ml),1) if file.name in x and h in x]
  if a:
   i,x=a[0];assert f'{n:,} B' in x; stated=f'{n} B; {h} ({ml.name}:{i})'
  else:
   assert file.name in ln(ml)[-1]; stated=f'No bytes/digest printed; named {ml.name}:{len(ln(ml))}'
  records.append([file.name,n,h,stated,'Saved attachment byte-identical; companion digest agrees' if file.name in sm else 'Saved attachment byte-identical'])
 assert len(records)==total
 with zipfile.ZipFile(ar) as z:
  names=z.namelist()
  assert len(names)==len(set(names))==10+(k==26)
  raw={n[len(stem)+1:-8]:z.read(n) for n in names}
  assert all(hd(raw[n[len(stem)+1:-8]])==sm[n] for n in names)
  zr=[binds(f'{ar}!{n}',z.read(n)) for n in names]
 ms={n:mask(v) for n,v in raw.items()}
 x=ms['paint_fp']; old=ms['old_mark']; u=ms['unsupported_floor']; ur=ms['unresolved']; e=[ms['eligible_'+w] for w in WITS]
 C=x|u|ur
 assert not any((ms[a]&ms[b]).any() for a,b in itertools.combinations(OWN,2))
 assert np.array_equal(x,np.logical_or.reduce(e))
 assert np.array_equal(nd.distance_transform_edt(~old)<=8,C|((nd.distance_transform_edt(~old)<=8)&(ms['body_matte']|ms['staying_cue']))) if k==26 else True
 actual=[29556,0,15077,13869,5397,394,13719,3479,13761,13586] if k==24 else [39999,0,14557,12330,6076,606,12086,1212,11833,7810,6682]
 fields=['body_matte','staying_cue','old_mark','paint_fp','unsupported_floor','unresolved',*['eligible_'+w for w in WITS]]+(['will_be_keyed'] if k==26 else [])
 assert [int(ms[n].sum()) for n in fields]==actual
 if k==26:assert np.array_equal(ms['will_be_keyed'],u|ur)
 seam=x&nd.binary_dilation(old&~x,structure=EIGHT)
 held=old&~x
 assert (int(held.sum()),int(seam.sum()),len(pc(seam)))==((4674,269,4) if k==24 else (5130,236,9))
 maskrows=[]
 for field,nn in zip(fields,actual):
  line=(next(i for i,s in enumerate(ln(report),1) if s.startswith('| AT97-1') and field+'_ir1.png' in s) if k==26 else
    dict(zip(fields,[80,81,82,83,84,85,102,103,104,105]))[field])
  bxs=re.search(r'\[\d+,\d+,\d+,\d+\)',ln(report)[line-1])
  if bxs:assert bxs[0]==box(ms[field])
  mline=6 if k==26 else {'body_matte':18,'staying_cue':19,'old_mark':20,'paint_fp':21,'unsupported_floor':22,'unresolved':23}.get(field,25)
  stated=f'{nn} px ({ml.name}:{mline})' if (k==24 and field!='unresolved') or (k==26 and field not in ('body_matte','staying_cue','old_mark')) else (
    f'{nn} px ({ml.name}:3)' if k==26 and field=='old_mark' else f'No count in mail; report :{line} says {nn}')
  maskrows.append([field,len(raw[field]),hd(raw[field]),int(ms[field].sum()),box(ms[field]),len(pc(ms[field])),stated])
 overlap=[[k,*[int((ms[k]&ms[j]).sum()) for j in fields]] for k in fields]
 points=[]
 for i,w in enumerate(WITS):
  only=e[i]&~np.logical_or.reduce([f for j,f in enumerate(e) if j!=i])
  points.append(only)
 if k==26:
  assert [int(x.sum()) for x in points]==[197,23,40,88]
  runner=d/f'{oid} runner.zip'
  with zipfile.ZipFile(runner) as z:
   a=json.loads(z.read('reg_v1.json')); c=json.loads(z.read('reg.json')); v=json.loads(z.read('test_v3.json')); v1=json.loads(z.read('test.json'))
  for w in WITS:
   n='AT5-1_'+w; p=n+'_plant'
   assert a[p]['found_tx']==c[p]['found_tx'] and a[p]['found_ty']==c[p]['found_ty']
   assert v[n]['proof'] and c[p]['ok_v2']
 else:
  runner=None
 t=[]
 def T(n,claim,res,figure,fl):
  t.append([n,claim,res,figure,fl])
 if k==24:
  T('C1 comparator','detect each planted pixel and reject identical diff','PROVED','equal 0; in selector (652,381) 1; outside (10,10) 1',f'{report.name}:36–37; FREEZE_controls.txt:4')
  T('C2 Euclidean rule','match both historical selectors, not a square expansion','PROVED IN FILED SCOPE','d2 18066, d1 18057, 0 directional differences. This is pixel-exact mask reproduction, not bare-floor proof.',f'{report.name}:39–43; FREEZE_controls.txt:5')
  T('R registration','register exact floor, recover known shift, reject mirror','PROVED IN FILED SCOPE','6/6 anchors all; max residual 0.225 and quiet MAE 1.211/255. Mail says ≤0.23 and ≤1.21; keep printed exact 1.211 as well. Self 0; plant (+3,−2) max component error 0.325 px, old-coordinate checks fail at 3.52/3.47/3.39/3.53; flipped inputs fail. BOX axes are not exactly equal.',f'{report.name}:45–57; {ml.name}:11; FREEZE_controls.txt:6–7')
  T('B3','accept ≥0.95 of both clean floors and reject each planted negative to ≤0.01','FAILED; JUDGES NOTHING','POS1 0.9996; POS2 0.898; NEG_body 0.000; NEG_shadow 0.006; NEG_mark 0.482; NEG_shared_shadow 0.475. Mark control mixed by own later eye; POS2/shared-shadow failures persist.',f'{report.name}:59–64; {ml.name}:12; FREEZE_controls.txt:8–11')
  T('a.–d. / DO 5','judge an actual painted take','NOT RUN','Geometry/contact only; no take and risk note not run.',f'{report.name}:136–148')
 else:
  T('Comparator','detect one inside/outside change without creating false difference','PROVED','equal/in/out = 0/1/1',f'{report.name}:19–21')
  T('Euclidean rule and overlap','exact historical geometry; planted overlap reads 1','PROVED IN FILED SCOPE','legacy d2 17232, directional deltas 0/0, 10 ownership overlaps zero; new overlap positive 1',f'{report.name}:22–24,96')
  T('Raw registration plant','known shift (- map for + source shift)','FAILED RAW EXPECTATION; DOES NOT JUDGE','reg_v1.json stores t+plant·s, errors about 7.67 px. Estimate was retained; wrong-sign verdict was not used.',f'{report.name}:32–43; {runner.name}!code/c14_reg.py')
  T('Corrected registration','geometry and quiet floor; recover shift and reject wrong floor','PROVED IN FILED SCOPE','self 12 anchors residual 0.0251; used 9/10/10/12 anchors, max residual 0.268, max quiet MAE 4.548; corrected errors 0.0008/0.0005/0.0001/0.0004; old coords 4.106/3.949/4.008/3.935 fail; flips 0 anchors.',f'{report.name}:27–43; {runner.name}!reg.json; code/c14_reg_plantfix.py:5–13')
  T('v1 parent agreement','diagnostic only: full panel leaves no unmarked parent in lane','RECORD ONLY; JUDGES NOTHING','m7 and m9 proved on declared fixtures; m8_t1 fails shadow 1.0/body 0.358, m8_t2 fails shadow 0.351. No v1 pixel released.',f'{report.name}:45–46; {runner.name}!test.json')
  for w in WITS:
   xj=v['AT5-1_'+w]
   cond='; '.join(f'{r["kind"]} {r["frac_mechanism"]} at {r["box"]}' for r in xj['negs'])
   T('v3 '+w,'three clean floor positives pooled (≥300 valid px, ≥0.95); each body/shadow and own planted mark ≤0.30 with own pose gate lifted','PROVED ON DECLARED CONTROLS',f'{xj["pos_px"]} positives: {xj["pos_frac"]}; {cond}',f'{report.name}:48–67; {runner.name}!test_v3.json; code/c14_test_v3.py:41–68')
  T('a.–d.','judge a painted take','NOT RUN','Proposed only; no take and no look judgment',f'{report.name}:115–126')
 note=[]
 if k==24:
  note += [f'STATED resolver’s own mark negative [580,404,640,418) crossed the lane end at y=410; he calls it half lane and half plain floor, found after the run. {report}:59–64; {ml}:12. It is not a pure mark positive-to-detect. B3 asked first for ≥95% bare in each clean control and ≤1% for each independent body, shadow, mark and all-witness shared-shadow negative (frozen file lines 8–11). No post-run fix, no second run on row 24. The 0.898 clean positive and 0.475 shared shadow fail even without using the mixed negative.',
   f'No proved footprint. Eye-only selector {allpieces(x)}; unsupported {allpieces(u)}; unresolved {allpieces(ur)}. Key 0 in the eye-selected fp by construction is not authority to write anything; legacy d2 absent from eye selector 4197 as stated. The eye-only contact is {allpieces(seam)}. All 15077 old-mark px stay unless a later order proves actual supported floor. Root’s working pick 467, not an approval.']
 else:
  both=e[1]&e[2]&~(e[0]|e[3])
  note += [f'v1 was laid “as a record only” before its run: m8_t1 and m8_t2 failed on v1, neither result transfers to v3. {report}:45–68,94; {ml}:5. MEASURED only m8_t1 eligible: {allpieces(points[1])}. Only m8_t2 eligible: {allpieces(points[2])}. Both m8 eligible and neither m7 nor m9 eligible: {allpieces(both)}. These are final donor eligibility masks, not absence of a partner in the pair test. Separate per-witness final eligibility can exclude the comparison partner (which need not itself pass every pixel-level guard of the final selector). Exact partner identities per pixel are UNKNOWN in the filed final eligibility PNGs.',
   'v3 uses another valid registered pose-excluded witness, strict 7×7 smoothed difference <1.25×q99 of the shared calibration ring, and own redness ≤6 above its ring median. Positives [680,345,700,400), [520,425,600,440), [600,305,660,322); source-specific shadow/body boxes and a parent old-mark plant in one donor only. The own-pose exclusion is lifted only for evaluating the negatives. No all-witness simultaneous shadow plant is recorded in this proof. No one-view authority or approval follows.',
   f'Sign correction sequence: raw registration estimated normal and rolled (+5,−3) mappings, ran self/old-coordinate/flip checks, and stored estimated t and t+plant·s comparison in reg_v1.json. Code c14_reg_plantfix.py:5–13 reads the stored JSON, recomputes expected t−plant·s, error and Boolean (including old-coordinates failure), writes reg.json. It does not refit, re-read input RGB, change anchor estimates or rerun a second registration. v3 then uses the corrected registered record (c14_test_v3.py). The corrected known-shift, old-coordinate fail, parent-self, quiet floor and wrong-floor controls are the proof; the wrong-sign comparison is still filed. {report}:27–43,125–126; {ml}:4.',
   f'Admits {allpieces(x)} only per proved v3; keep C−fp {allpieces(u|ur)} unchanged and keyed. Unsupported {allpieces(u)}. Unresolved {allpieces(ur)}. Retained mark {allpieces(held)}. Fixed seam {allpieces(seam)}. The west shadow eye reading and the 20-px outer halo [400,415,410,419) are listed, not admitted. No paint performed.']
 readme=f'''# MAP-READ-{k}-{stem} | {clock()}

MEASURED: read-only byte binding, archive masks, box, pair intersection and fixed contact. STATED: reader tests are interpreted against their filed controls, not falsely rerun by me. UNKNOWN and eye reads are not approvals. Evidence: {report}; {ts}; {ml}; {ORD}/{oid}_sent.txt; {PIC}:{137 if k==24 else 138}.

## Files and saved mail

{tab(['File','Bytes','SHA-256','STATED saved mail','MEASURED comparison'],records)}

## The hand’s own tests

{tab(['Test','Had to show','Bin','Figures','File:lines'],t)}

## Masks on native grid 1100×619

{tab(['Mask','Member B','SHA-256','px','Half-open box','8-neighbour pieces','Reported count'],maskrows)}

MEASURED all pair overlaps, px. Old mark is an overlay/reference, and eligibility maps may overlap; disjointness claim applies to the five ownership masks only. Key is intentionally a union, not disjoint from holds.

{tab(['Mask',*fields],overlap)}

## Admits, keeps apart, and root’s open facts

'''+ '\n\n'.join(note)+'\n'
 attach=[*srcbs(k),fp(ar),*([fp(runner)] if runner else []),*zr]
 head=f'''[ROOT: ORDER HEADER, HAND, WRITTEN CLOCK AND RECEIPT LINE]
PCD60 | Dusk Knight | Row {k} | {stem} | DRAFT, NOT SENT
HAND: [ROOT APPOINTS; {hand} resolved this still and cannot paint or independently read a.–d.]
DUE: [ROOT]
ATTACH: [ROOT FILLS PACK NAME(S), BYTES AND SHA-256]

Working pick, not approval. No generator. Use only native before-overlay input, not display JPEG. Limit each mail to ten files and each file to 3400000 B; attach the named native member, never its entire oversize container. For horse_builder_a do not resend held files; identify each by name, bytes and SHA-256, with fresh recipient verification instead.

'''
 if k==26:
  body=f'''ONE JOB: witness-only first paint on E={summary(x)} and nowhere else. Use the corrected measured isotropic s, tx, ty from runner.zip!reg.json and the very same antialias/cubic map and valid domain as code/c14_reg.py:8–15, no stretch of m8_t2, synthesized rim, series of resamplings, filter crossing a guard or retouch. Choose the first eligible source in m7_t1, m8_t1, m8_t2, m9_t1 and record the realized source selector; no source not proved by v3, no transfer from v1. Preserve exact parent RGB outside E, including key, body, cue, unsupported, unresolved and outer halo. Revalidate each source’s exact bytes, fit, eligibility and valid tap support; if any binding or support cannot be reproduced, keep the parent at those px, key them inside C and disclose them, do not widen E. Output a lossless native RGB <stem>_bare_r1_t1.webp and native binary key plus source accounting and own contact measurements; report actual written/equal/keyed counts and uncertainty.

FIXED SEAM: {allpieces(seam)}. Contact is a measured geometric count, not a quality pass. If any additional hold, measure actual laid contact separately.
HELD: {summary(u|ur)} in C stay as parent and are exactly the filed will_be_keyed_ir1 mask before any additional held E px. Retained old mark {summary(held)}, including 5017 px [405,341,515,410); unsupported {summary(u)}, unresolved {summary(ur)}. Keep parent shadow; the 20-px outer halo is outside E.
a. Prove comparator (equal, one-px deliberate change inside and outside, and keyed/guard plants). Require zero differences outside E, in key/body/cue/unsupported/unresolved, and verify exact registered donor for all actually laid px. Adjacency alone is not a fault.
b. Test leftover old mark/tint on proved controls, separating held panel and held seam from changed px and external ring. a2 not judged. c. Measure contrast at x≈514, the boundary and any join against yardsticks; c is not judged. d. Separate unchanged panel/shadow from proved newly attributable difference or body-colour intrusion; location alone is not proof; state failed controls as not judged. No look approval. Return full figures and source binding for a distinct no-record checker.
'''
 else:
  body='''ONE JOB: do not paint. Freeze and prove one newly named, changed bare-floor method on row 24 before applying it to any target px. B3 failed two independent gating checks even aside from its post-run disclosed mixed NEG_mark. Separate pure planted-mark from plain floor in the controls, use separately frozen source-specific body/shadow and invalid-support exclusion and an independently planted all-witness shadow challenge, enforce valid calibrated support on known floor in each used source, and show each clean must-pass and all body, mark, separate shadow, shared shadow and invalid must-fail pass their intended gate before judging. Use an independently verified geometry transform; no proof by borrowed row 25, retuning B3, eye-map reuse as ground truth, or assuming a common darkness is bare floor. Declare limits, boxes, validity, thresholds and stop before the target run. Preserve failed B3 and eye-only selectors. Return exact proved support and separate holds, count, component boxes, failed/not-run controls and file bindings. If zero px proved, record stand-in with no paint and no further test under root pick 467. If nonzero, stop and give root the proved coverage; a later paint order would be separate. No image alteration or fresh look request.
'''
  attach += legacy(k)+[fp(d/f'{oid} FREEZE_controls.txt'),fp(d/f'{oid} controls.json')]
 write(f'{"PAINT" if k==26 else "PROOF"}-ORDER-{k}-{stem}.txt',head+body+'\nMEASURED input bindings (listed archive members stay members until authorized packaging):\n'+'\n'.join(attach)+f'\nEvidence: {report}; {ts}; {ml}; {ORD}/{oid}_sent.txt; {PIC}:{137 if k==24 else 138}.\n')
 write(f'MAP-READ-{k}-{stem}.md',readme)

def hands():
 source=rows(HANDS); hh=source[0]
 prev={}
 for i,r in enumerate(source[1:],2):
  if r[3]=='bare check a.–d., second hand' and r[2]!='ROOT': prev[int(r[0]),r[2]]=(i,r)
 handnames=list(dict.fromkeys(r[2] for r in source[1:27]))
 assert len(handnames)==9
 out=[hh]
 stage={23:('KBA-P24-5','knight_builder_a',str(MAIL/'MAIL-0149PM-knight_builder_a-KBA-P24-5-handin.txt'),132),24:('HBA-P24-16','horse_builder_a',str(mail(24)),137),25:('HBA-P24-15','horse_builder_a',str(MAIL/'MAIL-0154PM-horse_builder_a-HBA-P24-15-handin.txt'),133),26:('LDA-P24-14','look_developer_a',str(mail(26)),138),28:('LDA-P24-13','look_developer_a',str(MAIL/'MAIL-0150PM-look_developer_a-LDA-P24-13-handin.txt'),132)}
 for k in NAMES:
  stem=NAMES[k]; past, resolver,m,pk=stage[k]
  out.extend(r for r in source[1:] if r[0]==str(k) and r[2] not in handnames)
  out += [[k,stem,resolver,'resolved, filed hand-in','DONE',f'{ORD}/{past}_sent.txt:1,12; {m}:2; {PIC}:{pk}','Same-still resolver cannot do later proof/paint/check or be a blind reader.']]
  if k in NEW:
   oid,hand,role,pk=NEW[k]; sent=ORD/f'{oid}_sent.txt'; filed=sent.is_file()
   out += [[k,stem,hand,role,'SENT TEXT FILED' if filed else 'ROOT PICK; NOT FOUND SENT',f'{PIC}:{pk}; '+(f'{sent}:1,12' if filed else f'{ORD}/PCD60_sent.txt:10'),f'{oid}. Root only dispatches; no hand-in established by this line.']]
  roles=('changed-method bare-floor proof',) if k==24 else ('paint first pass','bare check a.–d., second hand') if k==26 else ('bare check a.–d., second hand',) if k in (23,28) else ('changed-method bare-floor proof','bare check a.–d., second hand')
  for role in roles:
   for hand in handnames:
    i,r=prev[k,hand]; ev=r[5]
    ev=f'{HANDS}:{i}; '+ev
    if hand==resolver:
     j='NO'; text='Exact still resolved now.'; ev+=f'; {m}:2'
    elif k in NEW and hand==NEW[k][1]:
     j='APPOINTED' if role==NEW[k][2] else 'NO'; text='Root named producer for this exact still; no self-check.'; ev+=f'; {PIC}:{NEW[k][3]}'
    elif hand=='painter_ef':
     j='NO';text='Reserved for blind by pick 419; exact-still independent technical exposure UNKNOWN; no clearance.'
    elif hand=='painter_ab':
     j='NO UNDER STRICT NO-RECORD';text='Exact routing audit, not demonstrated native-still read; carry strict no-record exclusion, not an invented picture read.'
    elif hand=='painter_cd':
     j='NO';text='Exact input binding/draft and map work, not independent.'
    elif r[4]=='NO':
     j='NO';text='Exact-still drawn/masked/read record, not a strip-wide exclusion.'
     if k==26 and hand=='knight_builder_b':
      text+=' Root holds him for next cleared still (pick 466), but his historical KBB38/KBB40 mask work is on this exact m4.'
      ev+=f'; {PIC}:136'
    else:
     j='NO RECORD FOUND; ROOT CONFIRMS';text=f'No exact drawn/masked/read/painted record found for {hand} in scoped search. Other-moment work does not disqualify (pick 465). Root and the hand must confirm before appointment.'
     if hand=='horse_builder_a':
      text+=' For row 24 old note says m2 figures UNKNOWN during m3 receipt; for other stills cross-moment records are not proof of read. Do not send his held files again.'
      ev+=f'; {PIC}:139'
     if k==26 and hand in ('horse_builder_a','knight_builder_a'):
      text+=' If appointed to paint, reserve the other for a.–d. after exact take is filed.'
     if k==28 and hand=='knight_builder_a':
      text+=' His row 25 proof is separate; recheck availability and no-record when actual row 28 take is filed.'
    out.append([k,stem,hand,role,j,ev,text])
 write('PAINT-HANDS-6.tsv',tsv(out))

if __name__=='__main__':
 for k in INFO:audit(k)
 hands()
 names=['MAP-READ-24-AT97-1_m2_c_t1.md','MAP-READ-26-AT97-1_m4_c_t1.md','PAINT-ORDER-26-AT97-1_m4_c_t1.txt','PROOF-ORDER-24-AT97-1_m2_c_t1.txt','PAINT-HANDS-6.tsv','job1.py']
 write('SHA256SUMS-JOB1',''.join(f'{hd((O/f).read_bytes())}  {f}\n' for f in names))
