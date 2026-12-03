import csv,io,itertools,json,re,shutil,sys,tarfile,zipfile
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
P=Path('r6/marks/out/pcd59'); sys.path.insert(0,str(P))
from job1 import M,ORD,MAIL,WITS,EIGHT,hd,tsv,tab,box,mask,pc,ctext,binds,clock
O=M/'out/pcd61'; Q=M/'out/pcd60'
D=M/'inbox/x_kba_P24_6_row25'; H=M/'inbox/x_hba_P24_15_row25'
K=Path('r6/kit/ROOT-PICKS-376-ON.md')
stem='AT97-1_m3_c_t1'; oid='KBA-P24-6'
REP=D/f'{oid} {stem}.md'; SENT=ORD/f'{oid}_sent.txt'
ML=MAIL/'MAIL-0258PM-knight_builder_a-KBA-P24-6-handin.txt'
HZ=H/'HBA-P24-15-ir1-masks.zip'; NZ=D/f'{oid}-masks.zip'; EZ=D/f'{oid}-evidence.zip'
def r(p):return Path(p).read_text().splitlines()
def count(x):return int(x.sum())
def initfile(n,text):
 assert shutil.disk_usage('/').free>=1200000000
 b=text.encode(); assert 0<len(b)<2000000
 p=O/n; assert not p.exists() or p.stat().st_nlink==1; p.write_bytes(b); return n
def fmt(x):return f'{count(x)} px {box(x)}'
def load(z):
 with zipfile.ZipFile(z) as f:
  assert len(f.namelist())==len(set(f.namelist()))
  return {n:f.read(n) for n in f.namelist()}
def fbind(p):return binds(p,Path(p).read_bytes())
def refs(out,job):
 name=f'SHA256SUMS-JOB{job}'
 return initfile(name,''.join(f'{hd((O/n).read_bytes())}  {n}\n' for n in out))

def audit():
 fs=[]; sh=dict((n,h) for h,n in (s.split('  ',1) for s in r(D/'SHA256SUMS')))
 origin=Path('/home/user/.perplexity/attachments/a1a8f8310b124bf3b1b06b890666fdea')
 for f in sorted(D.iterdir()):
  dat=f.read_bytes(); h=hd(dat)
  assert (origin/f.name).read_bytes()==dat and f.name in r(ML)[2] and sh.get(f.name,h)==h
  fs.append([f.name,len(dat),h,'Byte-identical to received file; manifest '+('agrees' if f.name in sh else 'is this file')])
 assert len(fs)==10
 a=load(NZ); b=load(EZ); old=load(HZ)
 n={name[len(stem)+1:-8]:mask(d) for name,d in a.items()}
 prev={name[len(stem)+1:-8]:mask(d) for name,d in old.items()}
 geo={k.split('/')[-1][:-4]:mask(v) for k,v in b.items() if k.startswith('proof/geometry/')}
 C=prev['paint_fp']; E=n['proved_union']; K1=n['hold']; U=n['unresolved']; G=geo['hold_but_not_unresolved']
 assert np.array_equal(C,geo['base_eye_footprint'])
 assert np.array_equal(C,E|K1) and not (E&K1).any() and np.array_equal(K1,U|G) and not (U&G).any()
 assert all(np.array_equal(E,n[f'proved_{w}']) for w in ('m7_t1','m8_t2','m9_t1'))
 assert not (n['proved_m8_t1']&~E).any()
 assert [count(x) for x in (C,E,K1,U,G,n['proved_m8_t1'])]==[13659,7443,6216,6070,146,40]
 assert not (E&(prev['body_matte']|prev['staying_cue']|prev['unresolved']|prev['unsupported_floor'])).any()
 assert not (E[:,0:540]).any()
 oldstay=prev['old_mark']&~E
 seam=E&nd.binary_dilation(oldstay,structure=EIGHT)
 mr=[]
 for z,d,masks in ((NZ,a,n),(HZ,old,prev),(EZ,b,geo)):
  for j,x in masks.items():
   k=next(k for k in d if k.endswith('/'+j+'.png') or (k.startswith(stem+'_') and k[len(stem)+1:-8]==j))
   mr.append([z.name+'!'+k,len(d[k]),hd(d[k]),count(x),box(x),len(pc(x))])
 cp=[]
 for j,x in prev.items():
  cp.append([j,count(x),count(E&x),box(E&x),count(E&~x),count(K1&x)])
 title=f'# Row 25B map read | {stem} | {clock()}'
 txt=f'''{title}

MEASURED by this keeper: the received files agree with the filed copies and the nine listed manifest entries. The seven returned native masks and the evidence geometry were decoded in memory, not replayed or copied. RAC-1 is STATED by the proof hand and verified here as the recorded method/scope, not rerun by this keeper. Root’s working pick 472 ({K}:142) is not approval.

## Custody and scope

Exact controlling order: {SENT}:1,6–14,16–26,33–48, 9627 B, SHA-256 {hd(SENT.read_bytes())}. It is the 2:50:09 PM MT text, not the void earlier lay. Saved hand-in: {ML}:2–3. Earlier comparison: {H}/HBA-P24-15 AT97-1_m3_c_t1.md; {M}/out/pcd59/MAP-READ-25-{stem}.md. B and B2 remain failed as filed; no old eye eligibility was used as evidence in RAC-1.

{tab(['Received file','Bytes','SHA-256','MEASURED'],fs)}

## What RAC-1 was proved on

- **Freeze and geometry (STATED)**: registration 2:52:58 PM MT; source geometry 2:53:51; support declaration 2:54:08; raw-edge clarification 2:55:07 before RAC-1. The clarification replaced the carried assumption of a clipped native overlap, not a threshold or result. Independently read body, shadow, exterior 4-px guard, invalid raw taps and 6-px filter reach; actual m8_t2 width 1671, no stretch. Three fixed participating witnesses (m7_t1, m8_t2, m9_t1) must all clear geometry, the three pairwise pooled 7×7 MAE ≤13 and signed gradient cosine ≥0.55 after the fixed Gaussian, and the 32-code gray veto. Only passing centers connected cardinally to clear right strip [684,318,694,427) can admit; m8_t1 is optional and cannot rescue a core failure. {REP}:7–30; {D}/RAC-1-FREEZE.md; RAW-EDGE-FREEZE.md; SOURCE-GEOMETRY-FREEZE.json.
- **Registration (STATED by the proof hand)**: exact self RGB, parent self 14 anchors; actual wrong floor 0/14; four translations (+4,−3) recover, old locations miss 5.000 px, restored max below 0.000001 px; witness fits have 14 anchors each, max residuals respectively 0.086149, 0.117330, 0.150540, 0.065141 px. Held-out quiet blur windows and native support limit separate; x=0 raw valid 4/4 but filter reach 0/4, x=−1 raw valid 0/4. {REP}:17–26,43; {EZ.name}!reg/REG.json.
- **Single RAC-1 run (STATED by the proof hand; figures matched against recorded evidence)**: for each source, every clean fixture and plant-location base 25/25 admitted; paired magenta mark, paired shared shadow, all-four shared shade, invalid support and displaced floor each 0/25 admitted. In the all-four shadow challenge, pair/geometry before gray veto stayed 25/25; the independently planted darker shared shadow is rejected, not a proof of every lighter common occlusion. Actual body and split shadow at each named center denied (body box probes each 25/25 within own mask; shadow m7 24/25, other three 25/25). Identity (689,354) 25/25 with exact zero RGB difference; moat (610,420) untouched RGB and 25/25 local, 0/25 connected. {REP}:32–52; {EZ.name}!proof/CONTROLS.json.

## Exact native masks

{tab(['Mask','Bytes','SHA-256','MEASURED px','Native half-open box','8-connected pieces'],mr)}

The five registered RGB diagnostics and five result/rail pictures in the evidence zip are not either mask set. See {REP}:58–74 for the author's output declarations. Neither proof script nor generator was run here.

## Against the earlier HBA mask set

{tab(['HBA mask','HBA px','Inside E','Intersection box','E outside this mask','New hold within HBA mask'],cp)}

MEASURED: E and hold are the exact partition of the earlier eye C, not a promotion of the individual eye-witness masks. The three core masks are E; optional m8_t1 proves {fmt(n['proved_m8_t1'])} wholly inside E and adds zero. Proposed key is K1 only, not the old disjoint outside-C selectors. Within K1, U and geometry-blocked G exhaust the hold with zero overlap; the west/pair/disconnected/brightness breakdown is {count(geo['unresolved_parent_left'])}/{count(geo['unresolved_pair_metrics'])}/{count(geo['unresolved_disconnected'])}/{count(geo['unresolved_brightness_veto'])}. G is {fmt(G)}. Old mark: {count(prev['old_mark'])} total, {count(prev['old_mark']&C)} inside C, {count(prev['old_mark']&E)} in E, {count(prev['old_mark']&K1)} in K1, {count(oldstay)} total outside E. E-to-kept-mark contact: {fmt(seam)}, {len(pc(seam))} pieces: {ctext(seam)}. Contact is a measured geometric locator, not a seam judgment. No paint, no page, no approval.

UNKNOWN: whether any actual painted take passes a.–d., whether future outside-C terrain is bare, any separate reader/quality verdict, and any unrecorded past exposure of candidate hands.
'''
 claims=json.loads(b['proof/CONTROLS.json'])
 assert claims['controls_pass'] and set(claims['sources'])==set(WITS)
 assert all(sh[k]==h for k,h in claims['declarations'].items())
 for w,s in claims['sources'].items():
  assert all(t['passes'] for t in s.values())
  assert s['clean']['admitted']==25
  for k in ('line','shadow','shadow_all','invalid','wrong'):
   assert s[k]['unmodified_admitted']==25 and s[k]['admitted']==0 and s[k]['of']==25
  assert s['shadow_all']['core_local_without_radiance']==25
  assert s['actual_body']['body_mask_px_in_probe']==25
  assert s['actual_shadow']['shadow_mask_px_in_probe']==(24 if w=='m7_t1' else 25)
  assert all(not s[k]['qualified'] and not s[k]['admitted'] for k in ('actual_body','actual_shadow'))
  assert s['raw_edge']['inside']['valid'] and not s['raw_edge']['outside']['valid'] and s['raw_edge']['reach_short_at_x0']
 assert claims['clean_identity']['admitted']==25 and claims['clean_identity']['max_rgb_pair_error']==0
 assert claims['moat']['local_pass']==25 and claims['moat']['admitted']==0
 rr=initfile(f'MAP-READ-25B-{stem}.md',txt)
 rawpath=M/'inbox/x_hbb_MW2_shell_inputs/hbb_mw2_shell_inputs_01.tar'
 mem='AT97-1_m3_before_overlay.png'
 with tarfile.open(rawpath) as z:
  parent=z.extractfile(mem).read()
 paths=[binds(f'{rawpath}::{mem}',parent),*[fbind(Path('r5/clean')/f'AT5-1_{w}.webp') for w in WITS],
        fbind(HZ),fbind(NZ),fbind(EZ),fbind(D/'p24_6.py')]
 assert all(int(x.split(' | ')[1][:-2])<=3400000 for x in paths) and len(paths)==9
 assert all(x.split('SHA-256 ')[1] in '\n'.join(r(SENT)) for x in paths[:5])
 bound=[*[binds(f'{NZ}!{k}',v) for k,v in a.items()],*[binds(f'{HZ}!{k}',v) for k,v in old.items() if any('_'+i+'_ir1' in k for i in ('paint_fp','old_mark','body_matte','staying_cue','unresolved','unsupported_floor'))],
        binds(f'{EZ}!reg/REG.json',b['reg/REG.json'])]
 d=f'''[ROOT: ORDER HEADER, HAND, WRITTEN CLOCK AND RECEIPT LINE]
PCD61 | Dusk Knight | Row 25 | {stem} | DRAFT, NOT SENT
HAND: [ROOT APPOINTS; neither horse_builder_a (historical resolver) nor knight_builder_a (RAC-1 proof) may paint or independently read a.–d. for this still]
DUE: [ROOT]
ATTACH: [ROOT FILLS PACK NAME(S), BYTES AND SHA-256]

Working pick, not approval. No generator. Use only native 1100×619 before-overlay parent; no display JPEG. Limit 10 attachments per mail, each ≤3400000 B; attach the named native member, not the whole tar. Verify all inputs before work; if you already drew, masked, read or painted this exact moment, stop and tell root.

ONE JOB: witness-only first pass on E={fmt(E)}, as exact proved_union_pr1, and nowhere else. C is historical HBA paint_fp_ir1, not a proved map. K is hold_pr1. Use exact native uniform s,t_x,t_y from {EZ.name}!reg/REG.json, one full-valid bilinear interpolation, as p24_6.py:108–122 samples by inverse center mapping. No independent scale fit, no many resamplings, no synthetic rim, feather or widening. Use the fixed first eligible m7_t1, m8_t2, m9_t1; the three masks each equal E, so m7_t1 is first throughout if reproduced. m8_t1 is corroboration only, not a replacement. Reproduce geometry, tap support, E and core support from the exact records, and keep unchanged/key inside C any px where they cannot be reproduced. Do not recover a failed m7/core site by switching to another donor. Record actual changed/equal and drawn px, realized source selector, binary key and new holds separately. Output lossless native RGB <stem>_bare_r1_t1.webp; zero difference outside E, no other pass.

FIXED SEAM: {fmt(seam)}; {len(pc(seam))} eight-connected pieces: {ctext(seam)}. Geometric locator only. If any in-E hold is added, remeasure actual contact.
HELD: K={fmt(K1)}, exactly U={fmt(U)} plus G={fmt(G)}. Identical parent RGB throughout K, body, cue, all outside C and no western release. Total old mark kept by the planned selector {fmt(oldstay)}, including {count(prev['old_mark']&K1)} px within K. Key exactly K plus any in-E hold and nothing outside C. A visible retained line is not a new patch.

a. Prove comparator (equal, one-px deliberate change inside and outside, and keyed/guard plants). Require zero differences outside E, in key/body/cue/unsupported/unresolved, and verify exact registered donor for all actually laid px. Adjacency alone is not a fault.
b. Test leftover old mark/tint with proved same-parent clean, mark-positive and hold-exclusion controls; report changed px apart from held mark, fixed seam and outer ring. Keep a2 not judged.
c. Measure line contrast at the retained terminal/seam and joins against declared contiguous native floor and retained mark yardsticks; c is measured, not judged.
d. Separate unchanged terminal/panel/shadow from proved newly attributable difference or body-colour intrusion. Location alone is not proof; a test without proved controls stays not judged.
Return the take, exact realized source selector and key, bindings and individual a.–d. records to root. This is a recorded-stand-in route after the distinct a.–d. check and root record, not look approval.

MEASURED input bindings (nine attachments at most as listed; archive members below ride within their exact archives):
{chr(10).join(paths)}
{chr(10).join(bound)}

Evidence: {O/rr}; {REP}:17–74; {ML}:2–3; {SENT}:1,6–14,16–26,33–48; {K}:142. Root keeps past records separate from any later independent check.
'''
 dp=initfile(f'PAINT-ORDER-25-{stem}.txt',d)
 hp=Q/'PAINT-HANDS-6.tsv'
 hr=[]
 with hp.open(newline='') as f:
  for i,t in enumerate(csv.reader(f,delimiter='\t'),1):
   if t[0]!='25' or not t[3].startswith('changed') or t[2] in {a[0] for a in hr}:continue
   h=t[2]; ev=f'{hp}:{i}; '+t[5]; s=t[4]; note=t[6]
   if h=='knight_builder_a':
    s='NO: PROOF FILED'; ev=f'{ML}:2; {REP}:5,58–74; {SENT}:16–17'; note='Exact native still, geometry, masks and proof; excludes later paint/check.'
   elif h=='look_developer_a':
    s='NO RECORD FOUND; ROOT CONFIRMS'; note='Scoped no exact m3 record; his recent LDA-P24-13/14/15 orders are m6/m4/m2, not m3. Root and hand confirm before access; separate later checker not yet established under strict screen.'
    ev+='; '+ '; '.join(f'{ORD/f"LDA-P24-{j}_sent.txt"}:1,6–8' for j in (13,14,15))
   hr.append([h,s,ev,note])
 assert len(hr)==9
 ht=initfile('HANDS-25B.tsv',tsv([['hand','row 25 paint eligibility','file and line','qualification'],*hr]))
 refs([rr,dp,ht,'job1.py'],1)
 print(fmt(C),fmt(E),fmt(K1),fmt(seam),len(pc(seam)),len(hr))
if __name__=='__main__':audit()
