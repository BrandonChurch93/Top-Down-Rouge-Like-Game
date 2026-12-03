"""Reproduce the two ordered text drafts and eligibility matrix; no mask writes."""
import csv, io, shutil, re, hashlib, subprocess
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage.registration import phase_cross_correlation

O=Path(__file__).parent
I=Path('r6/marks/inbox')
B=Path('r6/marks/briefs/dec01_p24')
P=Path('r6/marks/out/pcd55')
Q=B/'PCD57_sent.txt'
R='r6/kit/ROOT-PICKS-376-ON.md'
PP='r6/pp/in/mail_pp_dec2_1242.txt'
D=B/'CHECK-DEFINITIONS-S.txt'
K=('body_matte','old_mark','paint_fp','unresolved','unsupported_floor')
S8=np.ones((3,3),bool)
hh=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
cnt=lambda a:int(a.sum())
def box(a):
 y,x=np.nonzero(a)
 return f'[{x.min()},{y.min()},{x.max()+1},{y.max()+1})' if len(x) else '-'
def cb(a):return f'{cnt(a)} px {box(a)}'
def parts(a):
 lab,n=ndi.label(a,S8)
 ret=[]
 for i,(y,x) in enumerate(ndi.find_objects(lab),1):
  m=lab[y,x]==i
  ret.append((cnt(m),f'[{x.start},{y.start},{x.stop},{y.stop})'))
 return sorted(ret,key=lambda r:(-r[0],r[1]))
def mask(p):
 with Image.open(p) as im:
  assert im.mode=='L' and im.size==(1672,941)
  x=np.asarray(im)
 assert set(np.unique(x))<={0,255}
 return x>127
def fmt(a):return cb(a)+'; 8-connected pieces (px, box) '+repr(parts(a))
def loc(p,s):
 for i,t in enumerate(p.read_text().splitlines(),1):
  if s in t:return i,t
 raise RuntimeError((p,s))
def ref(p,s):return f'{p}:{loc(p,s)[0]}'
def fasset(p):return f'{p} | {p.stat().st_size} B | SHA-256 {hh(p)}'
def ctrl_supp(parent,witness):
 """Separate, read-only corroboration; fixed 96-square centers from HBA TSV 19."""
 xy=[(100,60),(450,60),(800,60),(1100,120),(1500,250),(100,250),(60,700),(550,700),(1000,780),(1480,760)]
 def gray(p):
  with Image.open(p) as im:return np.asarray(im.convert('L'),dtype=float)
 a,b=gray(parent),gray(witness)
 def shifts(u,v):
  z=[]
  for x,y in xy:
   s=np.s_[y-48:y+48,x-48:x+48]
   z.append(tuple(phase_cross_correlation(u[s],v[s],upsample_factor=20)[0]))
  return np.array(z)
 # Acceptance fixed before outcomes: self 0; recovery within 1 px of planted inverse;
 # ≥3 anchors and all median Chebyshev residuals ≤1 px.
 self0=shifts(a,a)
 plant=shifts(b,np.roll(b,(2,3),(0,1)))
 assert np.max(np.abs(self0))==0.0
 pm=np.median(plant,axis=0)
 assert np.max(np.abs(pm-np.array([-2.,-3.])))<=1
 obs=shifts(a,b); med=np.median(obs,axis=0); rr=float(np.max(np.abs(obs-med)))
 assert len(obs)>=3 and rr<=1 and tuple(np.rint(med))==(0,0)
 xyobs=[(x,y,float(dy),float(dx)) for (x,y),(dy,dx) in zip(xy,obs)]
 return f'median (dy,dx) {tuple(map(float,med))}; maximum Chebyshev residual {rr!r} px; center x,y then raw dy,dx {xyobs}. Parent self max 0; separate supplemental rolled (dy 2, dx 3), inverse recovered {tuple(map(float,pm))}, within 1 px. The quiet-floor comparison is the original HBA reading, not remeasured here.'

row_data={
 38:('AT21-4_m1_t1',('AT21-4_m3_t1',),(64117,46283,10490,10218,73),307,10183,17),
 39:('AT22-4_m1_t1',('AT22-4_m3_t2','AT22-4_m3_t1'),(51001,39817,37994,4335,374),2875,35119,18),
}
files={}
for row,(stem,ws,expected,extra,other,noteln) in row_data.items():
 F=I/f'x_hba_P24_13_row{row}'
 F0=I/f'x_hba_P24_12_row{row}'
 md=F/f'HBA-P24-13 {stem}.md'; tt=md.with_suffix('.tsv')
 t0=F0/f'HBA-P24-12 {stem}.tsv'
 pp=Path('r5/clean')/(stem+'.webp')
 ww=[Path('r5/clean')/(x+'.webp') for x in ws]
 paths=[F/(stem+'_'+k+'_r1.png') for k in K]
 body,old,fp,unr,uns=map(mask,paths)
 assert (cnt(fp),cnt(old&fp),cnt(old&uns),cnt(unr),cnt(old&unr))==expected
 assert not ((fp&body)|(fp&unr)|(fp&uns)).any()
 yd,xd=np.mgrid[-8:9,-8:9]
 assert np.array_equal(fp,ndi.binary_dilation(old&~uns,structure=xd**2+yd**2<=64)&~(body|unr|uns))
 held=old&~fp
 # Prove the direct adjacency counting rule on a tiny planted case.
 a=np.zeros((7,7),bool);a[3,3]=True
 b=ndi.binary_dilation(a,S8)&~a
 assert cnt(b)==8 and b[2,2] and not b[1,3]
 seam=fp&ndi.binary_dilation(held,S8)
 us=fp&ndi.binary_dilation(old&uns,S8)
 ru=fp&ndi.binary_dilation(old&unr,S8)
 print(row,'seam',fmt(seam),'held',cb(held),'other old',cb(held&~(uns|unr)))
 o=['[ROOT: ORDER HEADER, HAND, WRITTEN CLOCK AND RECEIPT LINE]','',
 f'ONE JOB [ROOT: PAINT JOB ID]: the bare floor of {stem} (Phase 24 row {row}). Paint only; do not cut, push or change a page file. Root’s working picks are not approvals. A test is proved before it judges (Project Planner).','',
 f'Why now (STATED Project Planner, {PP}:6; root pick 456, {R}:126): “the witnessed px stand as painted. There is no generator route. A recorded stand-in.” One first pass; use only the five frozen HBA-P24-13 _r1 masks. No new generator call, no mask change, no paint outside the resolved footprint and no extra pass. The original page remains until root acts.','',
 f'MEASURED on all five binary native 1672x941 mode-L masks: footprint {cb(fp)}, of which {cnt(fp&old)} old mark and {cnt(fp&~old)} ring px. Shared paint×body / paint×unresolved / paint×unsupported = 0 / 0 / 0. The footprint exactly matches the prescribed 8 px disc of supported old mark, less protected masks. No separate cue mask was filed; preserve any staying cue or body the matte missed, leave it keyed, and report it rather than changing a mask.','',
 f'LEAVE ALONE, old mark under unsupported floor: {fmt(old&uns)}.',
 f'LEAVE ALONE, unresolved in full: {fmt(unr)}.',
 f'Old mark within unresolved, included in that protection: {fmt(unr&old)}.',
 f'Overlap of the last two old-mark protection classes: {cb(old&uns&unr)}. All old mark outside the footprint: {fmt(held)}. Other old mark outside footprint/unsupported/unresolved: {fmt(held&~(uns|unr))}. These figures are not to be added when classes overlap.',
 f'STATED PCD55 further-witness proposal, held this pass: {extra} px, {ww[-1]} ({P}/WITNESS-SEARCH-NOTES.md:{noteln}); no qualified further witness for {other} held px.',
 'Keep every one of those parent pixels. Key the inside-footprint pixels that the painter’s live witness proof cannot cover as not painted; separately key retained old mark and unresolved pixels outside the footprint so they cannot be mistaken for failed laid floor. Do not equate an eligibility/proposal count with a painted count.','',
 f'MEASURED fixed-footprint seam for the stand-in label: {fmt(seam)}. This is footprint px with at least one of the eight adjacent pixels in old_mark_r1 outside the footprint (diagonals included, no self). Adjacency to unsupported old mark: {cb(us)}; adjacency to unresolved old mark: {cb(ru)}; overlap of those adjacency selectors: {cb(us&ru)}. The fixed count is a bound on the laid-side contact, not a measured postpaint color step. If a location in the footprint remains keyed, report actual laid-versus-held adjacency separately, including old mark newly held within the footprint; do not replace the fixed count.','',
 'WITNESS PLAN (reprove before copying):']
 if row==38:
  o += [f'- Sole picture {ww[0]}, HBA applied integer (dy,dx) (0,0), no stretch or resampling. Ten of ten 96×96 floor anchors; median [-0.18, 0.12], residual 0.33 px, quiet MAE 1.85/255 over 671373 px. Parent-self 0.0 and planted roll (2,3) recovered [-2.2,-2.725]; quiet self 0.00 and +20 plant 21.29/255. {t0}:16–19,65–67.',
        f'- Registration passed; independent per-pixel clearing did not. The stage-two clear rule failed its hatch control (0.900, limit 0.10); do not use that rule or revive any of its splits. HBA reports its eye read for 111 footprint arrivals [384,363,392,387), with column 383 still held. Count those only if the painter proves them; the 64117 px footprint is a ceiling, not a pass. {tt}:62,67–74. No assigned exposure rests on an unproved registration. Exact unwitnessed count inside the footprint after painter guards: UNKNOWN until tested.']
 else:
  o += [f'- Primary {ww[0]}, HBA integer (0,0), 10/10 96×96 floor anchors, median (dy,dx) [0.0,0.12], max residual 0.22, quiet MAE 1.13/255. Parent-self 0.0 and planted primary roll (2,3) recovered [-2.05,-2.7]; quiet-floor self 0.00 and primary+20 gave 19.62/255. {t0}:16–20,82–85.',
        f'- Supplemental {ww[1]}, HBA integer (0,0), 10/10, median [0.05,0.18], residual 0.23, quiet MAE 1.37/255 over the same 596746 px. HBA’s planted offset and quiet perturbation were on the primary only; supplemental used the same proved stage-one method. Independently MEASURED here in memory on its own plant: '+ctrl_supp(pp,ww[1]),
        f'- Routes STATED by HBA and MEASURED in his record: 23074 px primary; 27927 only supplemental; 0 neither, not a new paint clearance. First uses the stage-one guard; second uses the stage-one guard or the stage-two snow clarity rule (control boxes 1.000 must-pass and 0.004 must-fail). Guards must avoid both bodies, lines, spray, ice and cast shadows, particularly the crossing at x 770–925. {tt}:72–83,95; {t0}:18–20. No assigned part depends on a witness with unproved registration. Re-establish coverage with fresh proof; independently reproduced per-pixel witness routing is UNKNOWN.']
 o += ['','DO',
 '1. Confirm identity, change counters, mask binary values and dimensions before work. Do not widen, mend, remove or borrow any mask.',
 '2. Use the exact native parent. Prove common-floor registration afresh (definition 03) for each source you use, then prove clear matched support. Show a floor must-pass and a mark/body/shadow/cue must-fail relevant to the specific witness. Give the coordinates, guards, translation, anchor count and residual, quiet error, and exact supported numerator/denominator. Use integer (0,0) only if supported, with no stretch, blur or resampling. If the registration or clear-floor control fails, list the dependent px apart; do not use them. If only a supplemental witness proves support, identify it in the source TSV. Every unsupported/ambiguous pixel keeps the exact parent RGB and is keyed; no generator route. If no eligible place remains, stop and send the proof/evidence to root, not a claimed paint pass.',
 f'3. Save the new witnessed-only pass losslessly as {stem}_bare_r1_t1.webp, never over an existing file. Preserve untouched pixels bit for bit; report the in-footprint unwitnessed key and outside-footprint intentional holds separately.',
 f'4. Lines a. to d. for the painter and later an independent hand, definitions 01–11 ({D}; compare {B}/PAB75_sent.txt:23–30). Scope tests of laid floor to actually laid px; record protected-region equality separately. List measurements on intentional holds and their ring separately, without treating those as imported paint.',
 '   a. Decoded RGB equality outside the footprint and on all body, unresolved, unsupported and keyed no-paint pixels; prove counters with plants. Count changed/equal within the footprint separately for keyed holds and laid pixels. Can the planned seam alone fault a? NO: it is adjacency only and requires no outside or protected color change.',
 '   b. Prove lane color and any white core/stroke separately on this parent, then measure on actually laid pixels. Use the declared 12 px ring as diagnostic with unchanged held mark, bodies and unresolved portions segregated; filter ring/a2/a3 supports for contamination, retain bounded support. Under pick 424 and definition 07, a2 stays NOT JUDGED; if measured, give unbuffered and buffered separately with no outcome bin. Can the seam alone create a fault? YES in a naive ring or blurred window through retained parent color; in the exact laid/proved support, the seam itself is not a fault. Report a line UNKNOWN/not judged if the controls or protected/exposure exclusions do not discriminate, never hide a proved hit on laid support.',
 '   c. Measure tone and texture at the retained-mark contact and other edges/source joins separately, with same-sized untouched floor comparisons; state clean-side support, RGB means and exact boxes. Can the seam alone affect the number? YES, intentionally contrasting colors may raise it; c is measured, not judged. Whether it reads as a patch is for a separate blind look, not painter approval.',
 '   d. Prove imported body/gear/cue/shadow/mark/tinted-patch locators on actual painted support. Can the seam alone create a fault? YES for a naive connected locator or unclear parent outline, because it can merge with retained marks/shading; NO for a proved novel feature confined to newly laid attributable pixels. Separate unchanged seam and own-body guard readings; if attribution cannot be proved, not judged, not a pass/fault.',
 '5. Send lossless take, bytes and SHA-256; a B/W in-footprint unwitnessed key plus separately stated outside-footprint holds (or separate key named by root); exact coverage/registration/source TSV; proof and a.–d. counts and boxes; 200% before and after QA of borders and joins; and a text record of time (TZ=America/Boise date), free bytes, any disagreement and 0 generator calls. Each attachment at most 3,400,000 B and no more than 10. A count is not an approval and only Brandon approves a look.','',
 'Attached [ROOT: PACK NAMES, byte counts and SHA-256]; exact loose-file bindings:']
 for j,p in enumerate([pp]+ww):
  li,rr=loc(B/'HBA-P24-12_sent.txt','- '+p.name+' |')
  assert hh(p) in rr and str(p.stat().st_size) in rr
  with Image.open(p) as im:assert im.size==(1672,941)
  o.append(f'- {"PARENT" if j==0 else "PRIMARY" if j==1 else "SUPPLEMENTAL"} {fasset(p)} | 1672x941 | HBA-P24-12_sent.txt:{li}; witness roles HBA-P24-13_sent.txt:19.')
 for p,a in zip(paths,(body,old,fp,unr,uns)):
  li,rr=loc(tt,'\t'+p.name+'\t')
  assert hh(p) in rr and cb(a) in rr and f'bytes {p.stat().st_size}' in rr
  o.append(f'- {fasset(p)} | {cb(a)} | matches {tt}:{li}.')
 o+= [f'- References as needed: {md}; {tt}; {t0}.', '', 'DUE: [ROOT]']
 files[f'PAINT-ORDER-{row}-{stem}.txt']='\n'.join(o)+'\n'

H=P.parent/'pcd56/PAINT-HANDS-2.tsv'
hdr=next(csv.reader(H.open(),delimiter='\t'))
hands=['look_developer_a','look_developer_b','horse_builder_a','horse_builder_b','knight_builder_a','knight_builder_b','painter_ab','painter_ef','painter_cd']
clean={'knight_builder_a','painter_ab','painter_ef'}
past={'look_developer_a','look_developer_b','horse_builder_a','horse_builder_b','knight_builder_b'}
out=[hdr]
for row,(stem,_,_,_,_,_) in row_data.items():
 ml=5 if row==38 else 6
 d7=f'r6/marks/out/pab61/PCD47-CHECK.md:{65 if row==38 else 66}'
 for h in hands:
  if h=='painter_cd':hist=f'{P}/WITNESS-SEARCH-NOTES.md:{17 if row==38 else 18}; {Q}:13–17'
  elif h in ('look_developer_a','horse_builder_a'):hist=f'{P}/MATTE-HANDS-3.tsv:{ml}'
  else:hist=d7+f'; {P}/MATTE-HANDS-3.tsv:{ml}'
  for role in ('paint first pass','bare check a.–d., second hand','sit blind on look question'):
   if role=='paint first pass':
    e=f'{hist}; {R}:53,77,126; {Q}:18'
    if h in past:
     yes='YES'; why='Eligible for root appointment under 404/456, prior mask/read work alone does not bar paint. New draft is not an order; reprove support and preserve independent checker.'
    elif h=='painter_ef':
     yes='NO'; why='Do not order: pick 419 reserves painter_ef for blind sorts. Not a general ban on paint.'
    else:
     yes='UNKNOWN'; why='Pick 404 does not establish a paint route for this unassigned hand. Preserve independent check capacity; path keeper’s job is drafts only.'
   elif role.startswith('bare check'):
    e=f'{hist}; {R}:58,77,126; {Q}:18'
    if h=='painter_ef':
     yes='NO'; why='Scoped historical exact-still check exclusion is not established, but 419 reserves him; not available for this technical order.'
    elif h in clean:
     yes='YES'; why='Scoped no-record candidate only. Own no-record search before receipt, root appointment, no production or prior reading of any kind, and prove counters on the exact take.'
    else:
     yes='NO'; why='Already made, inspected, read or searched this exact native still; not clean for the second-hand check.'
   else:
    e=f'{hist}; {R}:63,77; {B}/PAB75_sent.txt:28–30; {Q}:18,24'
    yes='UNKNOWN' if h in clean else 'NO'
    why='No positive blind qualification for this exact still/strip in allowed records; reserve painter_ef but do not assume eligibility. Keep separate from technical roles.' if h in clean else 'Recorded exposure/work on exact still; not an unexposed blind hand.'
   out.append([str(row),stem,h,role,yes,e,why])
buf=io.StringIO();csv.writer(buf,delimiter='\t',lineterminator='\n').writerows(out)
assert len(out)==55
files['PAINT-HANDS-3.tsv']=buf.getvalue()
assert shutil.disk_usage('/').free>=1288490188
assert all(not (O/x).exists() for x in [*files,'SHA256SUMS-JOB1'])
for name,value in files.items():
 assert len(value.encode())<2_000_000
 with (O/name).open('x') as q:q.write(value)
with (O/'SHA256SUMS-JOB1').open('x') as q:
 for p in [*(O/n for n in files),Path(__file__)]:q.write(f'{hh(p)}  {p.name}\n')
