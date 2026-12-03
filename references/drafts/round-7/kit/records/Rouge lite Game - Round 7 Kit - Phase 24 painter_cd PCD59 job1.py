import csv, hashlib, io, re, shutil, tarfile, zipfile
from itertools import combinations
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

M=Path('r6/marks')
O=M/'out/pcd59'
PRE=M/'out/pcd58'
ORD=M/'briefs/dec01_p24'
MAIL=Path('r6/kit/redraw/inbox/x_mail_dec2')
DATA={
23:(1,'knight_builder_a','KBA-P24-5','0149','kba_P24_5','90100154e7dd4c69b70017dce61eeaa9','KBA-P24-5-native-ir1.zip'),
25:(3,'horse_builder_a','HBA-P24-15','0154','hba_P24_15','584a395a139c4402ac73ea5b90969294','HBA-P24-15-ir1-masks.zip'),
28:(6,'look_developer_a','LDA-P24-13','0150','lda_P24_13','985b796335e84112b86e53a67f39862b','LDA-P24-13 AT97-1_m6_c_t1 masks_ir1.zip')}
WITS=['m7_t1','m8_t1','m8_t2','m9_t1']
OWN=['body_matte','staying_cue','paint_fp','unsupported_floor','unresolved']
EIGHT=np.ones((3,3),bool)
TESTS={
23:[
 ('Comparator','Separate inside/outside differences','PROVED','RGB and mask equal/inside/outside = (0,0,0)/(1,1,0)/(1,0,1).','11'),
 ('Geometry and contact','Euclidean 8, not square dilation; 8-neighbour contact without overlap','PROVED','Distance 8 in; at (6,6) 8.485281374 and at (9,0) 9 out; diagonal contact count 1. C 17183, deltas 0/0.','11–13'),
 ('Registration','Geometry plus quiet floor on each witness','PROVED','14/14/12/14 centers; worst residual 0.234638; largest reported held-out MAE 4.097. Parent-self residual 0.010601, exact identity blur MAE 0; (+5,−4) recovered, old coordinates miss 6.403124, wrong-floor 0/14. m8_t2 invalid rim excluded.','17–28'),
 ('Support, first control','Reject body','FAILED; JUDGES NOTHING','(465,348) dark edge RGB (5,0,0) outside retained body. No target partition run. Initial m8_t1 shadow fixture was inside body envelope, not an independent shadow control.','30–32'),
 ('Support, corrected fixtures','Admit agreeing unoccluded floor, not lone view, wrong texture, body, shadow, line, invalid support or tied groups','PROVED IN FILED SCOPE','Synthetic safe pair admitted, six negative classes withheld; three clean floor points supported, far-left sole witness withheld, body at (458,340), mark at (559,348), parent shadow at (473,386) and separate witness body/shadow fixtures worked. m8_t1 shadow re-fixtured at (604,389). Same support thresholds; 10658 proposed. Failed control remains on record, not general body clearance.','30–32,47–68'),
 ('Paint a.–d.','Assess finished take','NOT RUN','No take. Step 5 is seam measurement and a proposal, not binning.','70–72')],
25:[
 ('Comparator','Find single changes and not invent them on equals','PROVED','0/1/1; flips at (595,381) inside and (10,10) outside.','24–28'),
 ('Euclidean geometry','Compare exact historical discs minus freezes','PROVED','d2 17410, d1 17340, exact difference 0.','30–34'),
 ('Registration','Recover valid geometry not mirrored floor','PROVED AS DECLARED','6/6 anchors each; max reported residual 0.280, max quiet MAE 1.542. Parent self 0; (+3,−2) recovered within 0.33, old locations fail 3.55/3.45/3.46/3.50; mirrors fail anchors even where MAE passes. BOX scales not exactly isotropic per hand.','36–50,133'),
 ('Bare-floor B','Clean positives and separate body/shadow/mark/shared shadow negatives','FAILED; JUDGES NOTHING','POS1 0.9996; POS2 0.098 < 0.95; body 0.006, shadow 0.0037, mark 0.000; shared shadow 0.0123 > 0.01.','52–53'),
 ('Bare-floor B2','New frozen rule, independently prove separation','FAILED; JUDGES NOTHING','POS1 1.000, POS2 0.722; body 0.012, shadow 0.0073, mark 0.000, shared shadow 0.178; three-view shared pod blind spot 0.865. Mail prints 0.72 and 0.18; both records retained.','54–56'),
 ('Paint a.–d. / DO 5 risk','Assess paint scope','NOT RUN','Seam diagnostic only; painter expressly did not run risk note.','120–124')],
28:[
 ('Comparator, Euclidean rule','Control equal/inside/outside and compare historical pixels','PROVED','0/1/1; 9813 disc, 9311 effective, 0/0 directional difference and all ten ownership overlaps 0.','14–19'),
 ('Registration first record','Prove known shift','FAILED EXPECTED-SHIFT SIGN; JUDGES NOTHING','reg_v1 had t+plant·s; corrected expectation is t−plant·s. Original kept.','33–34'),
 ('Registration as filed','Land the exact strip, not wrong floor','PROVED','Parent-self 12 anchors residual 0.026; witness 9/10/10/12, max residual 0.162, max printed quiet MAE 1.568. Planted (5,−3) errors 0.0024/0.0005/0.0009/0.0004; old coords 3.87–3.97; flipped witnesses all 0 anchors.','22–35'),
 ('Bare-floor v1 m7_t1','≥0.95 clean; ≤0.30 each body, shadow, planted mark','PROVED','tau 9.675, positive 0.9982; 0.0/0.1275/0.0324.','37–44'),
 ('Bare-floor v1 m8_t1','Same controls, independently','PROVED','tau 15.448, positive 0.9965; body 0.003, 0.039; shadow 0.0, mark 0.0124.','37–45'),
 ('Bare-floor v1 m8_t2','Same controls, independently','PROVED','tau 9.765, positive 0.9961; 0/0/0.0367.','37–46'),
 ('Bare-floor v1 m9_t1','Same controls, independently','FAILED; JUDGES NOTHING','tau 23.89, positive 0.9961; 0.0378/0.45/0.0621. Shadow fails, 0 eligible.','37–47'),
 ('Bare-floor v2','Exclude glow band but still reject mark-band negative','FAILED; JUDGES NOTHING','0.4357/0.3255/0.4544/0.5155 > 0.30 on band negative.','49'),
 ('v3, paint a.–d.','Separate clean floor from a mark-only plant; assess any later take','NOT RUN','Proposed only; no test verdict and no admission on eye read.','95–99')]}

def hd(b):return hashlib.sha256(b).hexdigest()
def write(name,s):
 assert shutil.disk_usage('/').free>=1200000000
 b=s.encode()
 assert 0<len(b)<2000000
 with (O/name).open('xb') as f:f.write(b)
def tsv(rr):
 s=io.StringIO();csv.writer(s,delimiter='\t',lineterminator='\n').writerows(rr);return s.getvalue()
def tab(h,rr):
 return '\n'.join('| '+' | '.join(str(v).replace('|','&#124;') for v in x)+' |' for x in [h,['---']*len(h),*rr])
def box(x):
 yy,xx=np.where(x)
 return f'[{xx.min()},{yy.min()},{xx.max()+1},{yy.max()+1})' if len(xx) else 'empty'
def mask(b):
 im=Image.open(io.BytesIO(b)); a=np.asarray(im)
 assert im.mode=='L' and im.size==(1100,619) and ((a==0)|(a==255)).all()
 return a==255
def pc(x):
 lab,n=nd.label(x,structure=EIGHT)
 return sorted([(int((lab[sy,sx]==idx).sum()),f'[{sx.start},{sy.start},{sx.stop},{sy.stop})') for idx,(sy,sx) in enumerate(nd.find_objects(lab),1)],key=lambda p:-p[0])
def ctext(x):
 return '; '.join(f'{n} px {p}' for n,p in pc(x)) or 'none'
def binds(p,b):
 return f'{p} | {len(b)} B | SHA-256 {hd(b)}'
def clock():
 import subprocess
 return subprocess.check_output(['date','+%T %Z %a %b %d %Y'],env={'TZ':'America/Boise'},text=True).strip()

def attachment_table(d,mail,aid):
 orig=Path('/home/user/.perplexity/attachments')/aid
 ml=mail.read_text().splitlines()
 entries={}
 for line in (d/'SHA256SUMS').read_text().splitlines():
  h,n=line.split('  ',1); entries[n]=h
 rr=[]
 for f in sorted(d.iterdir()):
  b=f.read_bytes(); a=orig/f.name
  assert a.is_file() and a.read_bytes()==b
  assert entries.get(f.name,hd(b))==hd(b)
  numbered=[(i,x) for i,x in enumerate(ml,1) if f.name in x and ' B,' in x and hd(b) in x]
  say=f'{len(b)} B / {hd(b)} ({mail.name}:{numbered[0][0]})' if numbered else f'Body gives no size/hash for this file; listed at {mail.name}:{len(ml)}'
  rr.append([f.name,len(b),hd(b),say,'Exact bytes match saved attachment'+('; companion SHA matches' if f.name in entries else '')])
 return tab(['File','MEASURED B','MEASURED SHA-256','STATED in mail','MEASURED saved attachment'],rr),entries

def make(k,args):
 i,hand,job,t,dname,aid,zname=args
 stem=f'AT97-1_m{i}_c_t1'
 d=M/'inbox'/f'x_{dname}_row{k}'
 mail=MAIL/f'MAIL-{t}PM-{hand}-{job}-handin.txt'
 md=d/f'{job} {stem}.md'
 mdref=str(md)
 prior=(PRE/f'RESOLVE-ORDER-{k}-{stem}.txt').read_text()
 att,sums=attachment_table(d,mail,aid)
 z=d/zname
 masks={}; mb={}; pth={}
 with zipfile.ZipFile(z) as ar:
  for f in ar.namelist():
   key=f.removeprefix(stem+'_').removesuffix('_ir1.png'); b=ar.read(f)
   masks[key]=mask(b);mb[key]=b;pth[key]=str(z)+'!'+f
   assert sums.get(f,hd(b))==hd(b)
 extras={}
 if k==23:
  p=d/'KBA-P24-5-selectors-ir1.zip'
  with zipfile.ZipFile(p) as ar:
   for f in ar.namelist():
    if not f.endswith('.png'):continue
    b=ar.read(f); extras[f]=mask(b);mb[f]=b;pth[f]=str(p)+'!'+f
  C=extras['legacy_d2_paint_footprint.png']
 elif k==28:
  C=masks['paint_fp']|masks['will_be_keyed']
 else:
  C=masks['paint_fp']|masks['unsupported_floor']
 fp=masks['paint_fp']; old=masks['old_mark']
 eligible=[masks['eligible_'+w] for w in WITS]
 assert not any((masks[a]&masks[b]).any() for a,b in combinations(OWN,2))
 union=np.logical_or.reduce(eligible)
 if k==28:
  assert not (fp&~union).any() and int((union&~fp).sum())==934 and not (union&~fp&~masks['unresolved']).any()
 else:
  assert np.array_equal(union,fp),(k,int((union^fp).sum()))
 proved=fp if k!=25 else np.zeros_like(fp)
 K=C&~proved
 if k==23:
  assert not proved[348,465] and np.array_equal(K,extras['exact_in_footprint_excluded_and_would_key.png'])
 if k==28:
  assert not eligible[-1].any() and np.array_equal(K,masks['will_be_keyed'])
 held=old&~proved; seam=proved&nd.binary_dilation(held,structure=EIGHT)
 eye_seam=fp&nd.binary_dilation(old&~fp,structure=EIGHT)
 expected={23:(17183,10658,6525,6245,2429),25:(19329,0,19329,15201,0),28:(9405,5408,3997,1301,320)}
 assert tuple(int(a.sum()) for a in (C,proved,K,held,seam))==expected[k]
 stated={
 23:dict(zip(OWN+['old_mark']+['eligible_'+w for w in WITS],[32182,0,10658,4886,3687,14305,10545,0,10610,6120])),
 25:dict(zip(OWN+['old_mark']+['eligible_'+w for w in WITS],[39516,0,13659,5670,387,15201,13584,3283,13598,13346])),
 28:dict(zip(OWN+['old_mark']+['eligible_'+w for w in WITS]+['will_be_keyed'],[34361,0,5408,1748,2249,1851,4491,3595,4406,0,3997]))}[k]
 mail_figs={
 23:{'paint_fp':'10658 :2','exact_in_footprint_excluded_and_would_key.png':'6525 :2','in_footprint_unsupported.png':'3417 :2','in_footprint_unresolved.png':'3108 :2','legacy_d2_unwitnessed_disjoint.png':'1469 :2','legacy_d2_paint_footprint.png':'17183 :2','eligible_m8_t1':'0 :2'},
 25:{**{a:f'{stated[a]} :{n}' for a,n in zip(OWN+['old_mark'],[21,22,24,25,26,23])},**{a:f'{stated[a]} :28' for a in stated if a.startswith('eligible_')}},
 28:{a:f'{stated[a]} :6' for a in stated if a not in ('old_mark','body_matte','staying_cue')}|{'old_mark':'1851 :7'}}[k]
 allm=masks|extras
 mrows=[[n,int(x.sum()),box(x),len(pc(x)),len(mb[n]),hd(mb[n]),mail_figs.get(n,'not printed'),stated.get(n,'not in summary')] for n,x in allm.items()]
 ov=['## MEASURED overlaps','',
 'Each entry is the intersection count. Empty means 0 only where explicitly printed as 0. Old mark is an annotation, not an ownership mask; eligible witness masks can overlap. This is not a classification.',
 tab(['Mask',*masks],[[name,*[int((x&y).sum()) for y in masks.values()]] for name,x in masks.items()])]
 if extras:
  ov+=['The supplemental masks also overlap by design. Complete supplemental-inclusive pair counts:', '',str(O/f'OVERLAPS-{k}-{stem}.tsv')]
  write(f'OVERLAPS-{k}-{stem}.tsv',tsv([['mask A','mask B','intersection px'],*[[a,b,int((allm[a]&allm[b]).sum())] for a,b in combinations(allm,2)]]))
 native=re.search(r'NATIVE PARENT (.*?) \| archive (\d+) B \| member (\d+) B \| SHA-256 ([0-9a-f]{64})',prior)
 q,outer,want,sha=native.groups()
 arc,mem=q.split('::')
 assert Path(arc).stat().st_size==int(outer)
 with tarfile.open(arc) as ar:
  with ar.extractfile(mem) as f:b=f.read()
 assert len(b)==int(want) and hd(b)==sha
 assets=[binds(q,b)]
 for w in WITS:
  p=Path(f'r5/clean/AT5-1_{w}.webp'); b=p.read_bytes()
  assert f'{p} | {len(b)} B | SHA-256 {hd(b)}' in prior
  assets.append(binds(p,b))
 refs=[binds(z,z.read_bytes())]
 for f in sorted(d.glob('*.zip')):
  if f!=z and ('proof' in f.name or 'selectors' in f.name or 'runner' in f.name):refs.append(binds(f,f.read_bytes()))
 fcount=int(proved.sum())
 checks=f'{mdref}: '+{23:'17–32',25:'36–56',28:'22–49'}[k]
 judgement={
 23:f'MEASURED {fcount} supported and 6525 keyed in historical C. The first body fixture failed; its point is outside the delivered eligible set by code. Terminal and feather holds, newly unsupported and newly unresolved remain as supplied; no expanded body or floor finding.',
 25:'MEASURED 0 proved. The eye-read union is 13659 px. Both bare tests failed and judge nothing; registered witness geometry and masks are usable for a new independent test, not for painting. The eye-only result is preserved below.',
 28:f'MEASURED {fcount} supported and 3997 keyed in returned C. The 1338 two-witness, visually floor-like px were held by the proved rule, not approved by sight. m9 v1 and every v2 result admit 0.'}[k]
 decision={
 23:'No added release requested by the resolver. A scope-specific paint draft is ready only for root to authorize; the failed first control and unresolved positions stay filed.',
 25:f'STATED horse_builder_a: “Bare floor NOT PROVED (MEASURED).” ({mail}:15) and “No paint is authorized on this coverage.” ({mail}:36; {mdref}:131–133). The first B and second B2 fail; 13659 px are eye only, 0 are proved. The eye map is retained, no recommendation on root’s ruling.',
 28:f'STATED look_developer_a offered “(a) take ir1 as is, which leaves most of the line; (b) a later v3 test under new names” ({mail}:11; {mdref}:95–99). (a) has 5408 supported, keeps 1301 of 1851 mark and leaves 320 seam px; (b) would be a different test, with a mark-only negative declared/frozen before running. It has not been run. No recommendation.'}[k]
 detail=[f'Admitted by proof only: {fcount} px {box(proved)}. Pieces: {ctext(proved)}.',
 f'Retained old mark: {int(held.sum())} px {box(held)}. Laid-to-retained 8-neighbour seam: {int(seam.sum())} px {box(seam)} in {len(pc(seam))} pieces: {ctext(seam)}.',
 f'Unpainted within C with no extra authorization: {int(K.sum())} px {box(K)}. Pieces: {ctext(K)}.']
 if k==25: detail += [f'Eye-map only (not admitted): {int(fp.sum())} px {box(fp)}; pieces: {ctext(fp)}. Hypothetical eye-map seam {int(eye_seam.sum())} px {box(eye_seam)}; pieces: {ctext(eye_seam)}. This is not an allowed pass.']
 if k==28:
  detail += [f'MEASURED eligible union outside the designated footprint: {int((union&~fp).sum())} px {box(union&~fp)}, all unresolved. The parent-shadow override is binding: pieces {ctext(union&~fp)}.',
             f'STATED eye inspection of 1338 two-witness-free px, not a proof, reported pieces: '+(md.read_text().splitlines()[7])+f' ({mdref}:8). This does not add coverage; exact full eye-only selector was not delivered in the main mask ZIP.']
 detail += [f'Unsupported: {int(masks["unsupported_floor"].sum())} px {box(masks["unsupported_floor"])}; pieces: {ctext(masks["unsupported_floor"])}.',
            f'Unresolved: {int(masks["unresolved"].sum())} px {box(masks["unresolved"])}; pieces: {ctext(masks["unresolved"])}.']
 order=f'{"PAINT-ORDER" if fcount else "PROOF-ORDER"}-{k}-{stem}.txt'
 header=f'''[ROOT: ORDER HEADER, HAND, WRITTEN CLOCK AND RECEIPT LINE]
PCD59 | Dusk Knight | Row {k} | {stem} | DRAFT, NOT SENT
HAND: [ROOT APPOINTS; {hand} is the resolver and cannot paint or independently read a.–d. on this still.]
DUE: [ROOT]
ATTACH: [ROOT FILLS PACK NAME(S), BYTES AND SHA-256]

WORKING ROUTE: witnessed floor only, every other footprint px exact parent and keyed. Recorded stand-in only after the distinct check and root record. No generator. This is root’s working pick for these rows, not a new Planner ruling or a look approval. The displayed JPEG is not the native parent.

'''
 if fcount:
  method=(
   'Use the tested native-coordinate uniform s, tx, ty from KBA-P24-5-proof.zip!reg/REG.json, one bilinear sampling as p24_5.py declares; safe valid taps only. At each E pixel take the first eligible source in m7_t1, m8_t2, m9_t1, recording the realized source map. m8_t1 is zero. Do not copy with independent x/y stretch or substitute registration from an old turn. C is legacy_d2_paint_footprint.png; E is paint_fp_ir1; K is exact_in_footprint_excluded_and_would_key.png. The disjoint legacy U is not K.' if k==23 else
   'Use only if root chooses ir1 as is. Use the exact native transform of LDA-P24-13 runner.zip!reg.json and the associated declared c13_reg.py sampling (uniform, Gaussian prefilter, cubic). First eligible m7_t1, m8_t1, m8_t2, strictly within paint_fp_ir1; record donor map. m9 v1 failed; v2 failed on every witness. C is paint_fp_ir1 OR will_be_keyed_ir1; K is will_be_keyed_ir1. Do not revive the eye-only or v2 portions.')
  work=f'''ONE JOB: witness-only first paint on E ({fcount} px ceiling). {method}
Proof of donor support is separate from placement: {checks}. Reconfirm exact inputs, valid support, and controls before painting. Zero on all body, cue, unresolved, unsupported and off E. For any planned candidate whose support cannot be reproduced, keep exact parent, white in <stem>_bare_r1_t1_key.png, and report it distinctly. Key exactly K plus any in-E hold, no outside-C key. Use lossless native RGB output; no change outside E, no vignette or feather, no extra pass. Keep the parent and masks untouched. Report actual written/equal px, source split and any added holds. Recompute the actual contact after any changed hold.

FIXED SEAM: {int(seam.sum())} laid px in {len(pc(seam))} native pieces touching retained mark (8-neighbour). This is a geometric count, not a cue/glint pass. Exact boxes: {ctext(seam)}.
HELD: {int(K.sum())} in-C px stay parent; {int(held.sum())} old-mark px remain, including any outside C. Exact masks and piece lists: {O}/MAP-READ-{k}-{stem}.md.
a. Zero beyond allowed/keyed regions plus scope guards; contact alone cannot fault a bit-equality check.
b. Retained pigment and blur can touch the seam without painter error; measure separated held source and laid-only residual on proved controls. a2 remains not judged.
c. Contrast at hold/laid and donor joins may be present without painter error; measure, not judged.
d. Retained contour/shade near the seam can light a locator without painter error; only proved newly attributable carryover or a separately proved body/edge test can judge. Do not upgrade any unresolved or unproved region on account of proximity.
'''
 else:
  work=f'''ONE JOB: prove a separate, newly named bare-floor criterion on the registered row 25 window before any paint. Reason: B/B2 both failed clean and shared-shadow controls, so the 13659 px eye map admits no paint.
Change method rather than run either failed rule again: use explicit source-specific native body/shadow/invalid selectors frozen separately from floor comparison, and independent positive and negative challenge regions for each offered source. Freeze a clean-floor identity/navigation control and distinct paired marks, body, invalid support and shared-rig shadow negatives that exercise this exact detector; require the clean positives to pass and each negative to fail before any candidate is evaluated. Declare bounds, thresholds, transforms and stop conditions before seeing the candidate result. Preserve both failed methods and all eye-only records; do not tune, use the eye map as truth, or infer a floor in the shadow of the left terminal. Return only measured proved support, holds, and separate unresolved selectors, component boxes, and evidence. No paint, generator, admission or page edit.
'''
 write(order,header+work+'\nMEASURED input bindings (attach only the named archive members or exact listed loose files):\n'+'\n'.join(assets+refs+[binds(pth[n],mb[n]) for n in masks])+f'\nEvidence: {mdref}; {mail}; {ORD}/{job}_sent.txt.\n')
 write(f'MAP-READ-{k}-{stem}.md',f'''# Row {k} | {stem} | {job}

{judgement} No paint done or ordered. Counts are not approvals. Review timestamps are Boise time; worksheet read {clock()}.

## Return binding

Saved mail: `{mail}`. Filed return: `{d}/`. Each saved attachment was compared byte for byte with the filed return in memory.

{att}

## Hand's test record (STATED record, not a new execution)

{tab(['Test','Had to show','Result','Control and reported figure','Evidence'],[[a,b,c,e,f'{mdref}:{n}'] for a,b,c,e,n in TESTS[k]])}

## MEASURED masks

All mask members below decode binary L 1100×619. Main masks from `{z}`. Row 23 supplemental PNGs are from its selector archive; 200% plates are diagnostic, not native mask assets. Mail and report counts are separately identified.

{tab(['Mask role/member','MEASURED px','Native half-open box','8-connected pieces','Member B','Member SHA-256','STATED mail px / line','STATED report px'],mrows)}

{chr(10).join(ov)}

## What stands for one first pass

{chr(10).join('- '+x for x in detail)}

## Root decision, no recommendation

{decision}

Next-order draft: `{O/order}` ({(O/order).stat().st_size} B). The resolver does not paint or check a.–d. on this still. No permission is inferred from measurement, a file in the folder, or the past local pass.
''')

def hand_table():
 with (PRE/'PAINT-HANDS-4.tsv').open(newline='') as f: r=list(csv.reader(f,delimiter='\t'))
 for line in r[1:]:
  k=int(line[0]); hand=line[2]
  if k in DATA and hand==DATA[k][1]:
   _,who,job,stamp,*_=DATA[k]
   line[4]='NO';line[5]+=f'; {ORD}/{job}_sent.txt:1,7,9,13; {MAIL}/MAIL-{stamp}PM-{who}-{job}-handin.txt:2; PCD59 working pick (resolver cannot paint/check)'
   line[6]='Direct independent map/visual exposure today. Cannot paint that still, read a.–d. or read it blind.'
  if k in DATA and hand!=DATA[k][1] and line[4]=='YES' and k==25:
   line[6]+=' No paint order stands: B and B2 failed. This YES describes role history only, not a dispatch.'
  if k in DATA and hand!=DATA[k][1] and line[4]=='YES' and k==28:
   line[6]+=' No dispatch until root rules (ir1 as is, or a later new method).'
  if k in (24,26):
   line[6]+=' PCD59 receipt: root plans two resolve orders, appointment not inferred from that statement. Re-screen at actual dispatch; resolvers cannot paint/check later.'
 write('PAINT-HANDS-5.tsv',tsv(r))

if __name__=='__main__':
 import sys
 for k,a in DATA.items():
  if not sys.argv[1:] or str(k) in sys.argv[1:]:make(k,a)
 hand_table()
