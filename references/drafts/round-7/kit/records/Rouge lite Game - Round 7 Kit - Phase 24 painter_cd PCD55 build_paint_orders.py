"""Verify exact on-disk inputs; replay only in-memory floor guards; issue no orders."""
from pathlib import Path
import csv, hashlib, io, json, re, shutil, sys, zipfile
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OUT=Path(__file__).parent
I=Path('r6/marks/inbox')
B=Path('r6/marks/briefs/dec01_p24')
REF=B/'HBA-P24-10_sent.txt'
TEMPLATE=B/'LDB-P24-6_sent.txt'
KINDS=('body_matte','old_mark','paint_fp','unresolved','unsupported_floor')
SPECS={
 32: (range(33,36), [33,42,43,44,45,48,49,64,70,71,72,73,75,77]),
 33: (range(34,37), [39,40,49,50,51,52,55,56,72,78,79,80,81]),
 34: (range(43,46), [36,37,43,47,48,49,50,53,54,55,70,76,77,78,79,98,99,100]),
}
def filedata(p):
 b=p.read_bytes()
 return len(b),hashlib.sha256(b).hexdigest()

def bbox(mask):
 y,x=np.nonzero(mask)
 return f'[{x.min()},{y.min()},{x.max()+1},{y.max()+1})' if len(x) else '-'

def measure(mask): return f'{int(mask.sum())} px {bbox(mask)}'

def pieces(mask):
 labels,n=ndi.label(mask,structure=np.ones((3,3)))
 return [(int((labels[sl]==i).sum()),f'[{sl[1].start},{sl[0].start},{sl[1].stop},{sl[0].stop})')
         for i,sl in enumerate(ndi.find_objects(labels),1)]

def write(p,s):
 assert shutil.disk_usage('/').free>=1288490188
 assert sum(q.stat().st_size for q in OUT.iterdir() if q.is_file())+len(s.encode())<400000
 with p.open('x') as f: f.write(s)

def guards(row,stem,primary,supp):
 # Read only frozen runner/cfg members. Execute its read-only body/mark guard definitions,
 # never its input CLI, output directories, writes, mask production, or generator.
 import cv2
 from skimage.color import rgb2lab
 zpath=I/f'x_hba_P24_10_row{row}/hba_p24_10_runner_{stem}.zip'
 with zipfile.ZipFile(zpath) as z:
  frozen=z.read('hba_p24_10_run.py').decode()
  cfg=json.loads(z.read('cfg.json'))
 n=dict(CFG=cfg,np=np,cv2=cv2,ndi=ndi,H=941,W=1672,rgb2lab=rgb2lab)
 for start,end in [('def labh(A):','L0, C0, h0 = labh(P0)'),
                   ('def lanec(L, h):','P2 = trace(P0'),
                   ('def wmark(L, h, w):','MK12 = wmark(')]:
  exec(frozen[frozen.index(start):frozen.index(end)],n)
 out=[]
 for p,cut in [(primary,1670),(supp,1671)]:
  a=np.asarray(Image.open(p).convert('RGB'))
  l,c,h=n['labh'](a)
  t=n['trace'](a,l,h,cfg['rect_w'],cfg['seeds_w'])
  mark=n['wmark'](l,h,a.shape[1])
  g=np.ones((941,1672),bool)
  g[:,:a.shape[1]]=ndi.binary_dilation(t,iterations=12)|ndi.binary_dilation(mark,iterations=6)
  g[:,cut:]=True
  out.append(~g)
 return out

drafts={}
template=TEMPLATE.read_text()
tail=template[template.index('SEND BACK,'):template.index('Attached (4 files')]
for row,(regs,quotes) in SPECS.items():
 stem=f'AT4-3_m{row-31}_t1'
 native=Path('r5/clean')
 ids=[native/f'{s}.webp' for s in (stem,'AT4-3_m12_t1','AT4-3_m9_t1')]
 p,w12,w9=ids
 scans=[]
 for i,(role,q) in enumerate(zip(('PARENT','PRIMARY','SUPPLEMENTAL'),ids),row+3):
  if role=='PRIMARY': i=38
  elif role=='SUPPLEMENTAL': i=39
  n,h=filedata(q)
  image=Image.open(q)
  recorded=REF.read_text().splitlines()[i-1]
  match='matches' if f'{n} B' in recorded and h in recorded else 'DIFFERS: '+recorded
  scans.append(f'- {role} {q} | {image.width}x{image.height} | {n} B | SHA-256 {h} | {match} {REF}:{i}')
 d=I/f'x_hba_P24_11_row{row}'
 d10=I/f'x_hba_P24_10_row{row}'
 md=d/f'HBA-P24-11 {stem}.md'
 md10=d10/f'HBA-P24-10 {stem}.md'
 tsv=d/f'HBA-P24-11 {stem}.tsv'
 records=list(csv.reader(tsv.open(),delimiter='\t'))
 lines=md.read_text().splitlines()
 l10=md10.read_text().splitlines()
 masks={}
 for kind in KINDS:
  q=d/f'{stem}_{kind}_r1.png'
  n,h=filedata(q)
  im=Image.open(q)
  a=np.asarray(im)
  assert im.mode=='L' and im.size==(1672,941) and set(np.unique(a))=={0,255}
  m=masks[kind]=a==255
  loc,rec=next((i,r) for i,r in enumerate(records,1) if r[:2]==['mask',q.name])
  v=measure(m)
  state='MATCH' if v==rec[2] and f'bytes {n} sha256 {h}' in rec[3] else 'DIFFERS'
  scans.append(f'- {q} | PCD55 MEASURED {v} | {n} B | SHA-256 {h}\n  HBA-P24-11 {tsv}:{loc} MEASURED: {rec[2]} | {rec[3]} | {state}.')
 body,old,fp,unr,uns=(masks[k] for k in KINDS)
 held=old&uns
 extras=old&~fp&~uns
 p12,p9=guards(row,stem,w12,w9)
 f=np.asarray(Image.open(d10/f'{stem}_paint_fp_f1.png'))==255
 stage_counts=(int((f&p12).sum()),int((f&~p12&p9).sum()),int((f&~p12&~p9).sum()))
 expected={32:(29663,4847,0),33:(30522,4866,0),34:(29967,5282,0)}[row]
 assert stage_counts==expected,(row,stage_counts,expected)
 g=[(fp&p12,'m12 primary, including overlap with m9'),(fp&~p12&p9,'m9 supplemental only'),(fp&~p12&~p9,'neither reconstructed guard says clear')]
 partition=[f'- {name}: {measure(x)}. 8-connected parts (px, box): {pieces(x)}.' for x,name in g]
 bycheck=[]
 for i,r in enumerate(records,1):
  if len(r)>3 and ('old mark that stays' in r[0] or '10 disjoint' in r[0]):
   bycheck.append(f'- {tsv}:{i} | {r[1]} | {r[2]} | {r[3]}')
 overlaps=[int(v.sum()) for v in (fp&body,fp&unr,fp&uns)]
 assert overlaps==[0,0,0]
 intro=f"""[ROOT: ORDER HEADER, HAND, WRITTEN CLOCK AND RECEIPT LINE]

ONE JOB [ROOT: PAINT JOB ID]: the bare floor of {stem} (Phase 24 row {row}). Paint only; do not cut, push or change a page file. Root's working picks are not approvals or Brandon's rule. A test is proved before it judges (Project Planner).

Why now: look_developer_a made the new _w1 and horse_builder_a froze his independent _f1, then compared them and handed in _r1 (HBA-P24-11). Use only this resolved set. Exact attachments named below are for root to pack.

MEASURED by PCD55: all five masks are native 1672x941 mode L with values 0/255. Footprint {measure(fp)}, containing {int((fp&old).sum())} old-mark px and {int((fp&~old).sum())} ring px; {measure(fp&(ndi.distance_transform_edt(~(old&~uns))>8))} beyond the permitted supported-mark 8 px disc. Required overlaps paint×body, paint×unresolved, paint×unsupported = {overlaps}. No separate staying-cue mask was supplied; the earlier order required one only if present ({REF}:27), so no numeric cue-overlap from a file is claimed. Do not copy any cue.

LEAVE ALONE, OLD MARK UNDER UNSUPPORTED FLOOR: {measure(held)}; pieces (px, box) {pieces(held)}. It stays visibly the parent's here until a proper witness is found. That is not a paint fault. Old mark outside footprint and outside unsupported: {measure(extras)}; also stays the parent's. Body×unresolved: {measure(body&unr)}; neither is painted.

HBA-P24-11's own final overlap/held lines, beside ours:
{chr(10).join(bycheck)}

HBA-P24-11 words for the held and hard-to-read places (STATED by horse_builder_a; counts inside the quotation are his, not newly inferred from its box):
{chr(10).join(f'- {md}:{i}: {lines[i-1].lstrip("- ")}' for i in quotes)}
The step-04 comparison extent in the quotation and the resolved old-mark × unsupported count are different sets; do not use the former as the unchanged-pixel count. The clear-floor proof fault above withheld the proposed splits; do not revive them.

WITNESS PLAN (reprove before copying): the _f1 hand registered both at (0,0) integer, no resample, no stretch; m12 is narrower and its unsupported edge is not paint evidence. His 96x96 anchor readings (the HBA TSV carries the coordinates and per-anchor shifts):
{chr(10).join(f'- {md10}:{i}: {l10[i-1].lstrip("- ")}' for i in regs)}
His stage-one guard uses each witness's own traced toad widened by 12 iterations and own mark hull widened by 6 iterations (runner's default cross; not a Euclidean disc). The old stage-one pair was {stage_counts} (m12 preferred, m9 only, neither), matching his record. MEASURED on the resolved footprint using the same read-only guards:
{chr(10).join(partition)}
This is a routing map from the stage-one guards, not independent proof of bare floor at every px. HBA's later clear-floor rule failed; no held place is released by this replay. The mask order used these files for registration only ({REF}:16,38–39). Use their paint-source role only on receipt of this new root order and after proving same visible floor in the assigned area. Exclude both witness figures, marks, shadows where not matched and all uncertain samples; no paint by inference.

DO
1. Check the picture and mask packets against the bindings below. Confirm the shared px before paint. No widen, no put-back, no edit of any mask.
2. Start from {p.name}; paint only {stem}_paint_fp_r1.png. The unsupported, unresolved and body regions and all other px outside the footprint keep the parent's RGB.
3. Use m12 first only on proved clear matched support, and m9 only where it proves clear matched floor that m12 cannot show; name both in the source TSV. Register afresh on common unchanged floor away from bodies and both marks; give dx, dy, max residual, anchors and a close check along the footprint. Declare witness guard widths and how their figures, cues, old marks and shadows are excluded. Reject a witness that does not register; any other moment is only admissible if independently proved on the same terms and named by its SHA-256. A painted or generated plate is not a witness.
4. The resolved plan expects all footprint px witnessed. If a location inside it cannot be witnessed after your own proof, report its px and box, stop and wait for root before any generator call or mask change. Never generate, borrow or retouch floor in unsupported or unresolved px outside it. No blur. If root later orders a generator route, that is a separate scope decision, including the two-try cap.
5. Save losslessly as {stem}_bare_r1_t1.webp. Do not overwrite any file or earlier take.
6. Decode saved still and count changed RGB px against the parent inside footprint and equal px in it; outside footprint, in body, in unresolved and in unsupported each must be 0 changed.
7. Prove a lane-colour detector and a white-line detector on this parent with a known-mark must-fail and genuine clean floor must-pass; name proof boxes and declare an unproved channel UNKNOWN. Read within the footprint (any proved hit is a take fault; name the source), and in the unmasked ring within 12 px (a proved hit is a STOP for masks; report with no picture). Report body, unresolved and unsupported pixels within 12 px separately without judgment, as well as the intentionally retained old-mark region: it is not an unmasked hit.
8. Look at 200% along the full edge and at the m12/m9 join: report seams, texture steps, tone steps and anything imported from the witnesses. At a cast-shadow crossing report place and mean RGB of the laid side and adjacent unpainted 3 px band. This is not a look approval. An independent hand takes lines a.–d. as in {B}/PAB75_sent.txt:23–28.

"""
 tail2=tail.replace('AT5-2_m7_t2',stem).replace('LDB-PAINT-14','[ROOT: PAINT JOB ID]').replace('and the part with no witness goes to proved blind seats (P8-D3)','; any part still lacking witness goes back to root (P8-D3)').replace('checks it, ;','checks it;')
 end='\nAttached [ROOT: PACK NAMES, byte counts and SHA-256]; exact loose-file bindings:\n'+'\n'.join(scans)+f'\n- HBA records: {md}; {tsv}; {md10}.\n\nDUE: [ROOT]\n'
 drafts[OUT/f'PAINT-ORDER-{row}-{stem}.txt']=intro+tail2+end
 print(row,stage_counts,[(name,measure(x),pieces(x)) for x,name in g],measure(held),measure(extras))

buf=io.StringIO()
csvout=csv.writer(buf,delimiter='\t',lineterminator='\n')
csvout.writerow(['PATH-6 row','native still','hand','requested role','may take role','evidence','qualification'])
for row in SPECS:
 stem=f'AT4-3_m{row-31}_t1'
 for hand,off in [('look_developer_b',None),('horse_builder_b',3),('knight_builder_b',4)]:
  cite=f'r6/marks/out/pcd49/MATTE-HANDS-2.tsv:{row-30}; r6/marks/out/pab61/PCD47-CHECK.md:{row+30}'
  if off is not None: cite+=f'; r6/marks/out/pcd54/ORDER-HANDS.tsv:{off+3*(row-32)}'
  reason={'look_developer_b':'earlier Queue C b3 v2 maker','horse_builder_b':'earlier HBB matte maker and Queue C third hand','knight_builder_b':'earlier Queue C b3 v2 second hand'}[hand]
  csvout.writerow([row,stem,hand,'paint','NO',cite,reason+' on exact still.'])
 for hand in ('painter_ab','painter_ef','knight_builder_a'):
  csvout.writerow([row,stem,hand,'bare check a–d','YES',f'r6/marks/out/pab61/PCD47-CHECK.md:{row+30}; scope :60,69; {B}/PAB75_sent.txt:6,23–28',
     'Scoped YES for root review only: D7 expressly found none made/read/seen; no contrary exact-still production/read found in scoped later orders/receipts. Own check before starting; no seating or clearance beyond that scope.'])
drafts[OUT/'PAINT-HANDS.tsv']=buf.getvalue()
if '--dry' not in sys.argv:
 for p,s in drafts.items(): write(p,s)
