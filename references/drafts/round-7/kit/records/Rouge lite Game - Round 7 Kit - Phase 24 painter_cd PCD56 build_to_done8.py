"""Exhaustive PATH-8 routing inventory; does not decide a look or issue work."""
import csv, io, shutil, subprocess
from pathlib import Path
from collections import Counter

O=Path(__file__).parent
P=O/'PHASE24-PATH-8.tsv'
H=O/'PAINT-HANDS-2.tsv'
B='r6/marks/briefs/dec01_p24'
Q=f'{B}/PCD56_sent.txt'
R='r6/kit/ROOT-PICKS-376-ON.md'
rows=list(csv.reader(P.open(),delimiter='\t'))
hands=list(csv.reader(H.open(),delimiter='\t'))
assert len(rows)==83 and len(hands)==136
def join(ns):return ', '.join(map(str,ns))
def esc(s):return str(s).replace('|','&#124;').replace('\n','<br>')
def group(i):
 if i in (27,35,37,41):return 'stand-in or ruling hold'
 if i in (32,33,34):return 'first-pass check plus separate far-end route'
 if i in (38,39):return 'resolved first footprint; held-floor ruling'
 if i in (69,70):return 'technical record in; look or ruling'
 if i in (48,50,53):return 'technical record in; look only'
 if i in (55,56,57,58,60,62,64,66,67,68):return 'exact local lay; slot disposition unknown'
 if i in (2,11,12):return 'root admission'
 if i in (23,24,25,26,28):return 'scoped mask return; pre-paint routing'
 if i in (4,5,7,9,16,19,36,45):return 'scoped technical holds and qualification'
 if i in (10,13,14,17,18,20):return 'unproved or scoped technical finding'
 return 'recover or route outstanding independent reading'

done_add={
 3:'PAINT-3 geometry passed only.',5:'Line 6 passed only on _h1 and not as a whole-still pass; the 5j tie remains.',
 9:'4o pass is scoped; a2 is not judged across all bare stills.',
 16:'Limited HBA replay is preserved; not a definition-07 proof.',
 19:'The _h3 is historical, not the current bare.',
 23:'Local return only; no whole-matte approval.',24:'Local return only; no whole-matte approval.',
 25:'Local return only; no whole-matte approval.',26:'Local return only; no whole-matte approval.',
 28:'Local return only; no whole-matte approval.',
 32:'First pass LDB-P24-8, key 0 px. Both f2/w2 coded clearance rules failed; far eye read agrees on 7229 px, 4172 of them old mark.',
 33:'First pass HBB-P24-6-A, key 157 px retained from parent. Both f2/w2 coded clearance rules failed; far eye read agrees on 7226 px, 4174 of them old mark.',
 34:'First pass KBB-P24-12, key 114 px retained from parent. Both f2/w2 coded clearance rules failed; far eye read agrees on 7944 px, 4897 of them old mark.',
 36:'Maker/root mask hashes disagree despite equal byte/pixel counts; PATH-8 keeps both.',
 38:'_r1 footprint 64117 px; held old mark 10490 px; 307 px proposed only.',
 39:'_r1 footprint 51001 px; held old mark 37994 px; 2875 px proposed only.',
 41:'Both proposed new mask hands stopped; 8 NO / 1 UNKNOWN on make. Alias display row 83 belongs here.',
 45:'Do not merge the two counts: 8/0/5/0 by line and 8/0/7 by runner row.',
 48:'Take 1 is witness only; d side tie stays separate.',
 64:'Exact checked bytes occur under comparison-only W1 reviewed M0, not this slot.',
 69:'Held box: 39 in-footprint px changed despite direction to paint none; 99 outside unchanged; root let take stand.',
 70:'Exact lossless used-crop filed; whole raw shared presence UNKNOWN.',
}
overrides={
 3:('Recover or route the independent unwitnessed-floor reading before admission.','Root routes proved no-record reader; exact hand UNKNOWN.','Geometry alone does not clear unwitnessed floor.'),
 4:('Qualify and route the named 3b/4o questions only; preserve other open lines.','Root routes a proved, unexposed reader; exact hand UNKNOWN.','No such certified reader in PATH-8; require matched plants/negatives.'),
 5:('Separate 3b, 4o, 5j, a2 and scope-specific line 6. Qualify 3b/4o; do not make a whole-still pass from _h1 line 6.','Root routes suitable unexposed 3b/4o hands; exact hand UNKNOWN.','Plate proof and 5j disposition owed; a2 remains not judged.'),
 7:('Qualify and route scoped 3b/4o separately from 5b.','Root routes proved unexposed reader; exact hand UNKNOWN.','Local seam statements are not bins; no proved reader in PATH-8.'),
 9:('Qualify scoped 3b/4o routing; retain prior scoped 4o read and open 3b/5b.','Root routes proved unexposed reader; exact hand UNKNOWN.','Registration/support and plants per disputed line; no combined reader certified.'),
 16:('Route shield outline and held toe separately; preserve the replay without judging a2.','Root routes proved unexposed reader; exact hand UNKNOWN.','No certified unexposed reader; definition 07 proof missing.'),
 18:('Use a seam method proved by declared controls, or record root disposition; do not let an eye note prove a number.','Root routes independent hand; exact hand UNKNOWN.','Proof substitution, not a third same-method trial.'),
 19:('Route the named _h4 places. Preserve 2 ink px mask fault; change method before any further attempt.','Root routes qualified unexposed hands; exact hands UNKNOWN.','No proved eligible route or whole-still release; no third same-method mend.'),
 20:('Decide whether to route the held [714,634,780,663) place; keep a2 and witness-proof limits.','Root; future independent hand UNKNOWN.','Root disposition and proof before any check judges.'),
 27:('Keep TIE-1 held; root may authorize only a fresh eligible reading under proved controls.','Root decides; no clean reader established here.','No release or replacement while the tie is held; stand-in candidate if root leaves it held.'),
 35:('Get Planner wording on loaded-head treatment separately from the independent floor boundary read.','Root obtains Project Planner ruling; exact floor reader UNKNOWN.','Loaded head hold and unresolved floor reading; no joint floor/head verdict.'),
 36:('Rebind exact _d3 masks; route held stripe, two m2-fed strips and separate unwitnessed floor.','Root qualifies independent/unexposed hand; exact hand UNKNOWN.','Resolve hash disagreement or leave byte provenance UNKNOWN; no a3 fault or pass inferred.'),
 37:('Obtain Planner wording on the glossy splash before any footprint or paint order.','Root requests Project Planner ruling; no paint hand before it.','Unclassified glossy material; no release under current scope.'),
 38:('Root can route the old resolved first footprint independently; ask qualified mask hands to assess the 307 px proposal, then record a separate disposition for remainder.','Root rules/orders; HBA/LDA are known mask hands, not clean checkers; exact painter and checker UNKNOWN.','No first paint order; previous clear rule failed; no qualified further witness for 10183 px. Keep remainder as shown.'),
 39:('Root can route the old resolved first footprint independently; ask qualified mask hands to assess the 2875 px proposal, then record a separate disposition for remainder.','Root rules/orders; HBA/LDA are known mask hands, not clean checkers; exact painter and checker UNKNOWN.','No first paint order; previous clear controls cover other support, not all held pixels; no qualified further witness for 35119 px. Keep remainder as shown.'),
 41:('Root records one stand-in for 41/83; do not reopen masks absent a Project Planner ruling.','Root records; Project Planner can revise; no eligible maker now.','Root orders no masks now; no confirmed YES on make.'),
 45:('Preserve _d2 and _d3 mask faults; route dark sliver and (721,315) cannot-tell point by a different method.','Root qualifies independent/unexposed hands; exact hands UNKNOWN.','No third same-method mend; 3b remains not judged.'),
 69:('Preserve accepted take; get held/shadow disposition and route separate blinded look. Keep c diagnostic only.','Root / Project Planner; exact technical or blind hand UNKNOWN.','d shadow origin not judged ([664,542,800,592), 2243 px); held box discrepancy known; neither look nor page substitution established.'),
 70:('Use proved a/b/d rerun; route separate blinded look. Preserve whole raw if feasible, without redoing the crop.','Root / Project Planner; exact blind hand UNKNOWN.','Look approval/page substitution unverified; whole shared raw UNKNOWN, exact used-crop exists.'),
}
aliases={72:49,73:51,74:52,75:54,76:55,77:56,78:57,79:58,80:60,81:64,82:66,83:41}
shown=[]; inventory=[]; live=[]
for i,r in enumerate(rows[1:],2):
 label=f'{r[1]} / {r[4]}'
 if i in aliases:
  inventory.append((i,label,aliases[i]))
  continue
 if r[14].startswith('none (current binding'):
  shown.append((i,label))
  continue
 if i==71:
  continue
 g=group(i)
 done=r[12]+'. '+done_add.get(i,'')
 ev=f'{P}:{i}'
 if i in overrides: n,w,wait=overrides[i]
 elif i in (32,33,34):
  hlines=[j for j,x in enumerate(hands,1) if x[0]==str(i)]
  n='Take a.–d. on first pass now; in parallel write/prove far-end clearance and resolve f2/w2. Only then order witnessed second pass, a fresh a.–d. check, and a separate blinded look.'
  w='PAB or KBA scoped for neutral resolver/technical a.–d.; PEF is a scoped candidate but reserved by pick 419 pending root release. Choose separate hands; root orders a paint-eligible hand per PAINT-HANDS-2. Blind hand UNKNOWN.'
  wait='Bound first-pass inputs; resolver/new rule and proof; preserve near/unresolved holds. Reserve an independent later checker now (pick 406). With only two nonreserved neutral candidates, all three technical roles cannot be filled by distinct known candidates unless root finds another, releases PEF, or rules an original reader can do non-independent comparison. New witness or disposition for any remainder.'
  ev+=f'; {H}:{hlines[0]}–{hlines[-1]}; {O}/PATH-8-FAR-END.tsv:{2+(i-32)*20}–{21+(i-32)*20}; {R}:53,58,63,77; {Q}:7–8'
 elif i in (48,50,53):
  n='Route the floor-as-patch look in the exact lane window; c diagnostic only. Keep the d side tie distinct and take 1 witness-only.'
  w='Root qualifies a new unexposed reader; none confirmed for this row in the allowed record.'
  wait='Exact look stimulus/technical scope and a proved unexposed reader; no approval or page admission.'
  ev+=f'; {B}/PAB75_sent.txt:23–30; {R}:58,63'
 elif g.startswith('exact local'):
  n='Root verifies exact current slot vs checked local M0 lay, then records whether to admit, retain or substitute. No new repaint inferred.'
  w='Root binds/adjudicates the slot. New painter or check hand not named (none required before slot decision).'
  wait=r[17]+' Exact outcome UNKNOWN; comparison-only copy is not an admitted strip slot.'
 elif g=='root admission':
  n='Root verifies the exact checked take and records admission or hold; only then change page binding if ordered.'
  w='Root; no new paint/read helper named.'
  wait=r[17]
 elif g.startswith('scoped mask'):
  n='Decide whether to order first paint on a fully bound allowed footprint; retain the local mask-read limitation.'
  w='Root chooses from exact-still owner-specific eligibility; exact new maker/checker UNKNOWN.'
  wait=r[17]
 elif g.startswith('recover or'):
  n=r[16]
  w='Root recovers exact prior disposition or qualifies a no-record hand for the open independent question; exact person UNKNOWN.'
  wait=r[17]
 else:
  n=r[16]
  w='Root routes or rules; any new independent technical hand UNKNOWN on this exact still.'
  wait=r[17]
 if i in (38,39):ev+=f'; {Q}:9; {O.parent}/pcd55/WITNESS-SEARCH-NOTES.md:{17 if i==38 else 18}'
 if i==41:ev+=f'; {Q}:10; {O.parent}/pcd55/ORDER-HANDS-2.tsv:22–30'
 if i==27:ev+='; r6/marks/out/pcd42/PCD42.md:1–7'
 if i in (19,45):ev+=f'; {R}:59,86–87'
 if i in (69,70):ev+=f'; {B}/PAB75_sent.txt:23–30'
 live.append([i,label,g,done.strip(),n,w,wait,ev])
counts=Counter(a[2] for a in live)
assert len(live)+len(shown)+len(inventory)+1==82
assert len({a[1] for a in live})==len(live)
assert all(a[0]!=83 for a in live)
live.sort(key=lambda a:(a[2]=='stand-in or ruling hold',a[0]))
tsv=io.StringIO()
csv.writer(tsv,delimiter='\t',lineterminator='\n').writerows(
 [['PATH-8 physical row','tile / native still','route class','done as filed, not approval','next','who may / who routes','waits on','evidence']]+live)
now=subprocess.check_output(['date','+%H:%M:%S %Z, %a %b %d %Y'],env={'TZ':'America/Boise'},text=True).strip()
doc=[f'# Phase 24 path to done at PATH-8 | {now}','',
 f'One decision line per unfinished owning still. MEASURED on the PATH-8 ledger: 82 physical records = {len(live)} unfinished owning stills + {len(shown)} already-shown owning stills with no Phase 24 action + 1 empty paint route + {len(inventory)} linked displays. A completed page binding, technical check, or no-paint route is not a look approval. The ledger contains no new approval and only Brandon can approve a look.','',
 'STATED by root: the proof must precede any judgment, pick 424 leaves a2 not judged on every bare still, pick 406 requires a checker with no prior record on that still, and pick 419 reserves painter_ef from new work awaiting an eligible packet. See '+R+':58,63,77,85. PAB75 lines 23–30 separate a/b/d bins, c diagnostic, and a blind look. UNKNOWN is a missing disposition, proof, or clearance in this scope; it is not a failed check or proof that no eligible hand can exist. No blind material was opened.','',
 '## Unfinished stills with a route or an open disposition','',
 '| PATH-8 row | Still | Done | Next | Who may / routes | Waits on |',
 '|---:|---|---|---|---|---|']
def mdrow(a):
 return '| '+' | '.join(map(esc,[a[0],a[1],a[3],a[4],a[5],a[6]+f' ({a[7]})']))+' |'
doc.extend(mdrow(a) for a in live if a[2]!='stand-in or ruling hold')
doc+=['','## No finish on the current rule or hold','',
 'Row 41/83 is the only explicit recorded stand-in route. The others below are stand-in candidates only if the stated hold remains; no alternative is admitted here. Rows 38/39 remain actionable on their resolved first footprints; the separate held remainder, 10183/35119 px respectively, has no qualified further witness under the current search and remains the parent as shown. Rows 32–34 also retain their far pixels until a new qualified determination; a failed test does not itself close the route.','',
 '| PATH-8 row | Still | Done | Next | Who may / routes | Waits on |',
 '|---:|---|---|---|---|---|']
doc.extend(mdrow(a) for a in live if a[2]=='stand-in or ruling hold')
doc+=['','## Ledger reconciliation','',
 f'- **Already shown; no separate Phase 24 action**: PATH-8 rows {join(i for i,_ in shown)}. The owning stills remain on the verified page bindings, not newly approved.',
 '- **No paint**: row 71 had 0 old-mark and 0 footprint pixels; retain the no-paint record and its separate unresolved body evidence (PATH-8:71). It is not a bare paint pass.',
 '- **Linked displays only**: '+', '.join(f'{i} → {o}' for i,_,o in inventory)+'. See parent rows for open work; no second dispatch. In particular 41/83 is one native AT22-5_m1_t1.',
 '- **Open-route counts**: '+'; '.join(f'{g}: {n}' for g,n in sorted(counts.items()))+'.']
stem='PHASE24-PATH-TO-DONE-AT-PATH-8'
files={stem+'.tsv':tsv.getvalue(),stem+'.md':'\n'.join(doc)+'\n'}
assert all(not (O/x).exists() for x in files)
assert shutil.disk_usage('/').free>=1288490188
assert sum(f.stat().st_size for f in O.iterdir() if f.is_file())+sum(len(v.encode()) for v in files.values())<600000
for f,s in files.items():
 with (O/f).open('x') as q:q.write(s)
print(len(live),len(shown),len(inventory),dict(counts))
