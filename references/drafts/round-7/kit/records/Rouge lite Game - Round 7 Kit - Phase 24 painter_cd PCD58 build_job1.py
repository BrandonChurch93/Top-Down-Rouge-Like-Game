"""Bind the five AT97-1 before-overlay assets and KBB38/KBB40 composites, read-only."""
import csv, io, hashlib, json, shutil, tarfile
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

O=Path(__file__).parent
I=Path('r6/marks/inbox')
S=Path('r6/marks/out')
B=Path('r6/marks/briefs')
A=I/'x_kbb38_decided/kbb38-decided-masks.tar.xz'
D2=I/'x_kbb_KBB40_job2'
SOURCE=S/'pcd14/AT97-1-PREOVERLAY-WITNESS.tsv'
READ=I/'x_hbb_KBB38_READ/HBB-KBB38-READ.tsv'
READ2=I/'x_hbb_KBB40_read/HBB-KBB40-READ.tsv'
R='r6/kit/ROOT-PICKS-376-ON.md'
HIST=S/'pab61/PCD47-CHECK.md'
MAKE=B/'nov30_part10/SENT_look_developer_b_LDB_QC_B4.txt'
RES=B/'nov30_part10/SENT_knight_builder_b_KBB38_mail1.txt'
CHECK=B/'nov30_part11/SENT_horse_builder_b_receipt_D5_KBB38_READ_mail1.txt'
PH=S/'pcd57/PAINT-HANDS-3.tsv'
W=[Path(f'r5/clean/AT5-1_{x}.webp') for x in ('m7_t1','m8_t1','m8_t2','m9_t1')]
ANN=B/'dec01_p24/PCD58_sent.txt'
shape=(619,1100)
hh=lambda b:hashlib.sha256(b).hexdigest()
meas=lambda p:f'{p} | {p.stat().st_size} B | SHA-256 {hh(p.read_bytes())}'
count=lambda a:int(a.sum())
def getrows(p):return list(csv.reader(p.read_text().splitlines(),delimiter='\t'))
def img(b):
 with Image.open(io.BytesIO(b)) as im:return im.mode,im.size,np.asarray(im)
def tbytes(z,n):
 for q in (n,'./'+n):
  try:m=z.getmember(q)
  except KeyError:continue
  assert m.isfile()
  return z.extractfile(m).read()
 raise KeyError(n)
def box(a):
 y,x=np.nonzero(a)
 return f'[{x.min()},{y.min()},{x.max()+1},{y.max()+1})' if len(x) else '-'
def pieces(a):
 z,_=ndi.label(a,np.ones((3,3))); out=[]
 for i,(y,x) in enumerate(ndi.find_objects(z),1):
  out.append((count(z[y,x]==i),f'[{x.start},{y.start},{x.stop},{y.stop})'))
 return sorted(out,key=lambda v:(-v[0],v[1]))
def fp(a):return f'{count(a)} px {box(a)}'
def fmt(a):return f'{fp(a)}; 8-connected pieces (px, box) {pieces(a)}'
def line(p,i):return f'{p}:{i}'

nr={23:1,24:2,25:3,26:4,28:6}
evidence={23:76,24:77,25:78,26:79,28:80}
v41={23:2,24:3,25:'4–7',26:'8–9',28:'12–13'}
rh=getrows(READ)
src=getrows(SOURCE)
calc=json.loads((D2/'build40.json').read_text())
files={}
roles=['paint first pass','bare check a.–d., second hand','sit blind on look question']
hands=['look_developer_a','look_developer_b','horse_builder_a','horse_builder_b','knight_builder_a','knight_builder_b','painter_ab','painter_ef','painter_cd']
ht=[getrows(PH)[0]]
disk=shutil.disk_usage('/').free
assert disk>=1288490188
with tarfile.open(A) as af:
 manifest={ln.split(maxsplit=1)[1].lstrip('*').removeprefix('./'):ln.split(maxsplit=1)[0] for ln in tbytes(af,'SHA256SUMS').decode().splitlines() if ln.strip()}
 for r,m in nr.items():
  code=f'AT97-1_m{m}'
  stem=code+'_c_t1'
  mpath=next(x for x in src if x[0]==stem)
  pa,member=mpath[1].split('::')
  with tarfile.open(pa) as pz:p=tbytes(pz,member)
  assert len(p)<2_000_000 and hh(p)==mpath[2] and img(p)[1]==shape[::-1]
  data={}; binds=[]
  for k,n1,n2 in [('body','body_matte_d1','body_matte_d2'),('cue','staying_cue_d1','staying_cue_d2'),('paint','paint_fp_d1','paint_fp_d2'),('unwitnessed','unwitnessed_d1','unwitnessed_d2'),('unresolved','cannot_tell_dec','cannot_tell_dec_d2'),('old mark','old_mark_dec','old_mark_dec_d2')]:
   n1=f'{code}_{n1}.png'; n2=f'{code}_{n2}.png'
   raw=tbytes(af,n1)
   assert hh(raw)==manifest[n1]
   mode,sz,z=img(raw);assert mode=='L' and sz==shape[::-1] and set(np.unique(z))<={0,255}
   srca=z>127
   binds.append(f'- {A}::{n1} (d1 frozen reference) | {len(raw)} B | SHA-256 {hh(raw)} | {fp(srca)}.')
   x=D2/n2
   if x.is_file():
    q=x.read_bytes();mode,sz,z=img(q);assert mode=='L' and sz==shape[::-1] and set(np.unique(z))<={0,255}
    live=z>127
    j={'body':'body_matte','cue':'staying_cue','paint':'paint_fp','unwitnessed':'unwitnessed'}.get(k)
    if j:
     j=calc[str(m)][j];assert hh(q)==j['sha256'] and count(live)==j['d2'] and count(live^srca)==j['changed']
    binds.append(f'- {x} (d2 override for {k}) | {len(q)} B | SHA-256 {hh(q)} | {fp(live)} | change from d1 {count(srca^live)} px.')
   else:
    live=srca
    j={'body':'body_matte','cue':'staying_cue','paint':'paint_fp','unwitnessed':'unwitnessed'}.get(k)
    assert calc[str(m)][j]['changed']==0 if j else calc[str(m)]['ct_changed' if k=='unresolved' else 'mark_changed']==0
    binds.append(f'  Carry {k} from that exact d1 member: KBB40 supplied no override and build40.json reports no change.')
   data[k]=live
  f,b,c,u,ct,old=[data[k] for k in ('paint','body','cue','unwitnessed','unresolved','old mark')]
  owners=[f,b,c,u,ct]
  assert all(not (a&b).any() for i,a in enumerate(owners) for b in owners[i+1:])
  near=ndi.distance_transform_edt(~old)<=8
  allowed=near&~(b|c|u|ct)
  outside=f&~allowed
  missing=allowed&~f
  seam=f&ndi.binary_dilation(old&~f,np.ones((3,3)))
  print(r,stem,'footprint',fp(f),'unwitnessed',fp(u),'unresolved',fp(ct),'provisional seam',fp(seam),'rule deviations',fp(outside),fp(missing))
  oo=['[ROOT: ORDER HEADER, HAND, WRITTEN CLOCK AND RECEIPT LINE]','',
      f'ONE JOB [ROOT: RESOLVE JOB ID]: whole-lane independent resolve before first paint, Phase 24 row {r}, {stem}. Masks and registration proof only. No generator, no paint, no page edits. Read the native 1100×619 before-overlay parent; never substitute the displayed JPEG.','',
      f'Why this order, not a paint draft: KBB40’s delivered d2 overrides and carried d1 files compose into a coherent set, but the independent return read only the original faulted sites ({READ2}:{v41[r]}; {READ2.with_suffix(".md")}:3,5,23,25); no independent whole-footprint clean-floor clearance or proved whole-region witness map was filed.',
      f'STATED root’s working route ({ANN}:8–14), not a new Planner ruling: the eventual first pass is witnessed bare floor only, every other footprint px remains parent and goes white in <stem>_bare_r1_t1_key.png; the still becomes a recorded stand-in. No generator. This order does not authorize that pass. No approval of a look.','',
      'ATTACH [ROOT: PACK NAMES, byte counts and SHA-256]. Exact loose-file and original member bindings:',
      f'- NATIVE PARENT {pa}::{member} | archive {Path(pa).stat().st_size} B | member {len(p)} B | SHA-256 {hh(p)} | 1100×619 | matches {SOURCE}:{src.index(mpath)+1}. Pack this member only, not the outer archive. Displayed JPEG is not the native parent.','- MASKS below: exact archive before/after provenance, binary L 1100×619. Pack named members loose; never edit a carried member in place.',
      *binds,'','WITNESSES AND WHAT WAS PROVED:',
      f'- STATED HBB’s wider historical read ({READ.with_suffix(".md")}:11–13): area resize to 1100×619, then independent high-pass texture anchors and robust scale/offset; 3 native px around opaque pose, cast shadow separately. The following lines are the numerical registration record, not proof of clean paint support.',
      ]
  for w in W:
   rr=[(i,x) for i,x in enumerate(rh,1) if x[:4]==[code,'MEASURED registration','met',w.stem]]
   assert len(rr)==1 and hh(w.read_bytes())==rr[0][1][6]
   j,rec=rr[0]
   oo.append(f'- WITNESS {meas(w)} | {rec[7]} ({READ}:{j}). No target-pair shifted/clean-floor control receipt located in this TSV; require actual control before admitting any support for paste.')
  oo+=['- The held-out far-floor witness gave zero in the old-mark lower-bound detector (PCD14 TSV lines 2–5); that does not prove registration or clear every ancient hold. No automatic paste from a shadow or one-column extrapolation.',
       f'- STATED HBB return checked all pairs disjoint, and the same nine bare right-floor px [636,398,650,403) were released locally; see {READ2}:{v41[r]}. Preserve this as a local finding, not whole-lane permission.','',
       'MEASURED ON THE COMPOSITE, not a resolved paint authorization:',
       f'- Candidate footprint {fmt(f)}; old mark inside {fp(old&f)}. All ten ownership-pair overlaps are zero. Old mark is informational, not an ownership mask.',
       f'- Protect unwitnessed in full {fmt(u)}; protect cannot-tell in full {fmt(ct)}.',
       f'- Retained old mark outside candidate footprint: {fmt(old&~f)}; old mark under unsupported {fmt(old&u)}; unresolved old mark {fmt(old&ct)}. Do not equate any of these with the future key inside the final footprint.',
       f'- Compare candidate to the historic widened disc (distance ≤8 from old-mark stencil, less body/cue/unwitnessed/cannot-tell): candidate-only {fmt(outside)}; recompute-only {fmt(missing)}. The historic generator used staged ownership and named local site changes; the candidate is not widened or silently replaced here.',
       f'- Candidate seam locator only: {fmt(seam)}, candidate footprint px having any eight-neighbour in old_mark outside that candidate. Actual witnessed-paint seam UNKNOWN until support is resolved and approval scope set. After resolution report eligible laid px adjacent to any retained old mark, including old mark held within footprint; measure pieces and exact native bounds.','',
       'DO:',
       '1. Read the native files and freeze your independent controls and lane window before seeing the maker’s reasoning. Root sends the above size/hash inventory with the six effective masks. Prove a one-pixel difference and equal pairs, with selectors in-mask and outside. Compare effective geometry to the Euclidean 8 px rule; inspect, do not erase, any discrepancy; retain original records.',
       '2. Register each used witness fresh by uniform scale/transform for the pre-overlay export; no stretch of the one-column-short file, no synthesized rim. Mask both poses, original lines, cues, loose objects and dark shadow; show actual overlap and exactly where the filter reaches outside it. Use at least 3 separated same-floor anchors, max residual ≤1 target px and quiet-floor MAE ≤9/255 after sigma-25 blur; declare transform and interpolation. Plant a known translation on each source, verify it is recovered at the stated tolerance and fails at the old coordinates; test parent-self and a wrong-floor negative. Passed registration is not passed support. Prove bare floor separately with clean positives and body/mark/shadow negatives laid before the run. A tie is not release.',
       '3. Independently inspect the whole relevant lane at 200%, not only KBB40’s original fault boxes. Specifically verify the far-left clamp terminal, dark feather/body transition, side margins and any nonzero rule-diagnostic pieces above. No outside-lane alteration. Use an eight-pixel halo and record every place ≥20 px or thicker than 2 px on parent and registered witness; log smaller runs without silently admitting them. Keep proved body/gear and any staying cue unchanged; shadow is not automatic copyable floor. Keep all cannot-tell separate; name each holding, its source and why. A still with more than about 30 wrong places stops on the existing base; no third attempt by the same method.',
       '4. Hand in a fresh resolved six-kind native set (body, cue, old mark source, paint footprint, unsupported floor, unresolved) plus source-eligibility maps that distinguish each witness and exact in-footprint excluded/will-be-keyed px. Do not treat the historical disjoint d2 unwitnessed mask as an in-footprint key. Include legacy/new selectors separately, recipe, all counts/boxes and exact disjointness. No authorizing paint on unproved coverage.',
       '5. For the later paint draft, provide contact to retained mark by eight-neighbour count and pieces. Explaining risk: a equality cannot fault merely from adjacency; b can see held pigment through ring/blur unless separated (a2 not judged); c can measure a contrast, not judge; d can flag an unchanged contour but may fault only on proved newly attributable material. This is a proposed scope note, not a test result.',
       '6. Send bounded manifests, hashes, decoded shape, exact quoted controls and outcomes, native boxes and 200% read report. Keep first records/failed methods. At most ten attachments, each ≤3,400,000 B; no Git, no approval, no result to a blind reader. Report America/Boise clock and free bytes.', '',
       'DUE: [ROOT]']
  files[f'RESOLVE-ORDER-{r}-{stem}.txt']='\n'.join(oo)+'\n'
  for h in hands:
   if h=='look_developer_b':hist=f'{MAKE}:5; {RES}:12'
   elif h=='horse_builder_b':hist=f'{CHECK}:6–7; {READ2}:{v41[r]}'
   elif h=='knight_builder_b':hist=f'{RES}:8–13; {B}/dec01_part12/SENT_knight_builder_b_KBB40.txt:7'
   elif h=='painter_cd':hist=f'{ANN}:8–15; generated draft and exact mask binding for row {r}'
   elif h=='painter_ab':hist=f'{HIST}:{evidence[r]} (routing-record audit, not a native-image read)'
   else:hist=f'{HIST}:{evidence[r]}; {RES}:8–13; {READ2}:{v41[r]} (scoped evidence only)'
   for role in roles:
    if role==roles[0]:
     if h=='painter_ef': y='NO'; msg='Pick 419 reserves blind sorts, not production.'
     elif h in ('look_developer_a','look_developer_b','horse_builder_a','horse_builder_b','knight_builder_b'):
      y='YES'; msg='Conditional paint appointment only after independent resolve and root order; pick 404 does not bar prior masking/reading. Do not consume the designated technical reader.'
     else:y='UNKNOWN';msg='No affirmative first-pass appointment or skill route on this still; preserve independent candidates; path keeper drafts only.'
    elif role==roles[1]:
     if h in ('look_developer_b','horse_builder_b','knight_builder_b','painter_ab','painter_cd','painter_ef'):
      y='NO';msg='Exact-still technical or routing record disqualifies under the strict no-record wording, or pick 419 reserves painter_ef. No self-check.'
     else:
      y='UNKNOWN';msg='Possible unexposed technical candidate only; root exact-still no-record confirmation needed. Do not appoint the same person to resolve and to check paint.'
    else:
     if h in ('look_developer_b','horse_builder_b','knight_builder_b','painter_cd'):
      y='NO';msg='Known exact-still derivation/mask work or exposure; not blind.'
     else:
      y='UNKNOWN';msg='Current evidence does not establish exact-picture or family blind clearance; record audit alone is not proof of exposure to native RGB. No affirmative blind assignment.'
    ht.append([str(r),stem,h,role,y,f'{hist}; {R}:53,58,77; {ANN}:8–15',msg])
buf=io.StringIO();csv.writer(buf,delimiter='\t',lineterminator='\n').writerows(ht)
assert len(ht)==136
files['PAINT-HANDS-4.tsv']=buf.getvalue()
assert shutil.disk_usage('/').free>=1288490188
assert all(not (O/x).exists() for x in [*files,'SHA256SUMS-JOB1'])
for n,s in files.items():
 assert len(s.encode())<2_000_000
 with (O/n).open('x') as q:q.write(s)
with (O/'SHA256SUMS-JOB1').open('x') as q:
 for p in [*(O/n for n in files),Path(__file__)]:q.write(f'{hh(p.read_bytes())}  {p.name}\n')
