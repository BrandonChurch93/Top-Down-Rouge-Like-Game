"""Reproduce PATH-8 and its cell audit from frozen hand-ins; no picture writes."""
import csv, io, re, hashlib, subprocess, shutil
from pathlib import Path
from collections import Counter

import numpy as np
from PIL import Image
import cv2

O=Path(__file__).parent
OLD=O.parent/'pcd55/PHASE24-PATH-7.tsv'
I=Path('r6/marks/inbox')
B=Path('r6/marks/briefs/dec01_p24')
M=Path('r6/kit/redraw/inbox/x_mail_dec2')
Q=B/'PCD56_sent.txt'
HA=I/'x_hba_P24_14_farend'
LA=I/'x_lda_P24_12_farend'
H=HA/'HBA-P24-14 far end.md'
L=LA/'LDA-P24-12 far end.md'
HT=H.with_suffix('.tsv')
LT=L.with_suffix('.tsv')
KIND=('body_matte','old_mark','paint_fp','unresolved','unsupported_floor')
R='PATH-8-FAR-END.tsv'
P='PHASE24-PATH-8.tsv'
A='PATH-8-CHANGES.md'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def count(x):return int(x.sum())
def m(p):
 with Image.open(p) as im: a=np.asarray(im)
 assert a.shape==(941,1672) and set(np.unique(a))<={0,255,1},p
 return a!=0
def box(a):
 y,x=np.nonzero(a)
 return f'[{x.min()},{y.min()},{x.max()+1},{y.max()+1})' if len(x) else '-'
def cb(a):return f'{count(a)} {box(a)}'
def parts(a):
 n,_,s,_=cv2.connectedComponentsWithStats(a.astype(np.uint8),connectivity=8)
 return '; '.join(f'{v} [{x},{y},{x+w},{y+h})' for x,y,w,h,v in sorted(s[1:],key=lambda q:(q[0],q[1]))) or '-'
def bind(p):return f'{p} | {p.stat().st_size} B | SHA-256 {sha(p)}'
def loc(p,v):
 for j,s in enumerate(p.read_text().splitlines(),1):
  if v in s:return str(p)+':'+str(j)
 raise ValueError((p,v))
def tsv(rows):
 b=io.StringIO()
 csv.writer(b,delimiter='\t',lineterminator='\n').writerows(rows)
 return b.getvalue()
def esc(s): return str(s).replace('|','&#124;').replace('\n','<br>')
def assertbind(path,n,hh):
 assert path.stat().st_size==n and sha(path)==hh,path
orders={
 32:('ldb',8,'look_developer_b','1057','',2238200,'208dbeedede8088ac000a6341e93ca00465d49b1e52e1086c81bff5038445819',0,'5–6','9–10'),
 33:('hbb',6,'horse_builder_b','1103','-A',2132902,'8ae7c34e4e1e15edca334caabcacd383fc12ac346227d1a3630a11c240b250cf',157,'2–5','16–18,44–45'),
 34:('kbb',12,'knight_builder_b','1055','',2056046,'9e3f89d879456f371bfa95893dec27551a4d531eeb9dc41ab4f7d9630afd0172',114,'4–9','58–65'),
}
data=list(csv.reader(OLD.open(),delimiter='\t'))
assert len(data)==83 and all(len(r)==25 for r in data)
assert sha(OLD)=='fb901c66e9a170d13a8fdbf5f5c4f54510aa971948e96bd8c93732986897f2e4'
new=[r.copy() for r in data]
changes=[]
far=[['PATH row','native still','scope / comparison','candidate or candidate combination',
      'selector count/box','old mark in selector count/box','left read count/box','right read count/box','both count/box','neither count/box',
      'left old-mark count/box','right old-mark count/box','both old-mark count/box','neither old-mark count/box',
      'left-only count/box','right-only count/box','left-only old-mark count/box','right-only old-mark count/box',
      'left-only 8-connected pieces','right-only 8-connected pieces','evidence / computation']]
mdsum=[]
manifest=[]
evidence={}
def ch(row,i,val,e):
 if new[row-1][i]!=val:
  changes.append([row,i+1,data[0][i],new[row-1][i],val,e])
  new[row-1][i]=val
def frow(row,stem,scope,item,sel,om,a,b,e):
 a=a&sel;b=b&sel; c=a&b; d=sel&~(a|b)
 xx=a&~b;yy=b&~a
 far.append([row,stem,scope,item,*map(cb,[sel,sel&om,a,b,c,d,om&a,om&b,om&c,om&d,xx,yy,om&xx,om&yy]),parts(xx),parts(yy),e])
 return (count(a),count(b),count(c),count(d)),(count(om&a),count(om&b),count(om&c),count(om&d))
for row,(short,num,hand,tm,add,n,hh,key_n,ml,pl) in orders.items():
 stem=data[row-1][4]
 d=I/f'x_{short}_P24_{num}_row{row}'
 order=f'{short.upper()}-P24-{num}'
 mail=M/f'MAIL-{tm}AM-{hand}-{order}{add}-row{row}-handin.txt'
 rec=d/(f'{order}{add} {stem}'+('.md' if row==33 else '.txt'))
 paint=d/f'{stem}_bare_r1_t1.webp'; key=d/f'{stem}_unwitnessed_key_r1.png'
 assertbind(paint,n,hh)
 assert count(m(key))==key_n
 pe=f'{mail}:{ml}; {rec}:{pl}; {B}/{order}_sent.txt:1–16; {Q}:7,15'
 if row in (33,34): pe+=f'; {B}/{order}-A_sent.txt:1–10'
 if row==33: pe+=f'; {M}/MAIL-1052AM-horse_builder_b-HBB-P24-6-step4-stop.txt:2'
 r1d=I/f'x_hba_P24_11_row{row}'
 fp=[r1d/f'{stem}_{k}_r1.png' for k in KIND]
 body,old,foot,unr,target=map(m,fp)
 assert not (target&foot).any() and not (target&body).any()
 assert not (m(key)&~foot).any()
 for p,arr in zip(fp,(body,old,foot,unr,target)):
  ln=loc(HT,'\t'+p.name+'\t')
  assert sha(p) in HT.read_text().splitlines()[int(ln.rsplit(':',1)[1])-1]
  manifest.append((row,'_r1 reference',bind(p),cb(arr),ln))
 arrs=[]
 refs=[]
 for folder,record,suffix in ((HA,HT,'f2'),(LA,LT,'w2')):
  for tag in ('m7','m8'):
   p=folder/f'{stem}_support_{tag}_{suffix}.png'
   a=m(p); assert not (a&~target).any()
   try: ln=loc(record,p.name)
   except ValueError: ln=f'{H if suffix=="f2" else L}:{"24–44" if suffix=="f2" else "27–45"}'
   manifest.append((row,f'_{suffix} {tag}',bind(p),cb(a),ln))
   arrs.append(a);refs.append(f'{p} ({ln})')
 h7,h8,l7,l8=arrs
 cut=target.copy()
 cut[:,:1170]=False
 he=f'{H}:24–44,109–132; {HT}'
 le=f'{L}:15–45,113–146; {LT}'
 binding=f'{r1d} five _r1 masks; {he}; {le}'
 fa1=len(far)+1
 for label,sel in (('whole unsupported target',target),('far end x>=1170',cut),
                   ('near target x<1170',target&~cut),('target intersect unresolved',target&unr)):
  frow(row,stem,label+' / HBA candidates','m7 | m8',sel,old,h7,h8,binding)
  frow(row,stem,label+' / LDA candidates','m7 | m8',sel,old,l7,l8,binding)
  frow(row,stem,label+' / between hands','m7: HBA _f2 | LDA _w2',sel,old,h7,l7,refs[0]+'; '+refs[2])
  frow(row,stem,label+' / between hands','m8: HBA _f2 | LDA _w2',sel,old,h8,l8,refs[1]+'; '+refs[3])
  frow(row,stem,label+' / between hands','either candidate: HBA _f2 | LDA _w2',sel,old,h7|h8,l7|l8,binding)
 fa2=len(far)
 assert all(np.array_equal(a&cut,cut) for a in arrs)
 key_desc=f'{bind(key)} | {cb(m(key))} key px'
 fe=f'{O/R}:{fa1}–{fa2}; {he}; {le}; {Q}:8'
 evidence[row]=pe+'; '+fe
 st='painted, first pass; a. to d. not taken; far end not painted'
 ch(row,12,st,evidence[row])
 ch(row,13,pe,pe)
 ch(row,14,'Independently take a. to d. on first pass; separately resolve far-end reads by a written, proved rule.',evidence[row])
 ch(row,15,'First-pass independent exact-take checker; far-end resolver not yet appointed (root routes).',f'{Q}:7–8,19')
 ch(row,16,f'STATED {hand} first-pass witness-floor take; MEASURED {bind(paint)}. MEASURED key: {key_desc}. MEASURED both hands mark both candidates on every far pixel: {cb(cut)}; old mark {cb(old&cut)}. Near disagreement and old-mark counts in {O/R}:{fa1}–{fa2}.',evidence[row])
 ch(row,17,'First pass is unchecked at lines a. to d.; far-end eye reads not resolved, both coded clearance proofs failed; held old mark not painted.',evidence[row])
 ch(row,18,evidence[row],evidence[row])
 mdsum.append((row,stem,cb(target),cb(old&target),cb(cut),cb(old&cut),key_n,cb(h7&~l7),cb(l7&~h7),cb(h8&~l8),cb(l8&~h8),fa1,fa2))

for row,n,c,ref in [(38,10490,307,140),(39,37994,2875,152)]:
 e=f'{Q}:9; {O.parent}/pcd55/WITNESS-SEARCH.tsv:{ref}; {OLD}:{row}'
 ch(row,14,'Root reviews possible additional floor and rules on remainder; resolved first paint footprint still available for an order.',e)
 ch(row,16,data[row-1][16]+f' PCD55 further-witness proposal: {c} of {n} held old-mark px; proposal only.',e)
 ch(row,17,data[row-1][17]+f' No qualified further witness in PCD55 for the remaining {n-c} px; root pick owed. No further release or paint inferred.',e)
 ch(row,18,data[row-1][18]+'; '+e,e)
 evidence[row]=e

for row in (41,83):
 e=f'{Q}:10; {O.parent}/pcd55/ORDER-HANDS-2.tsv:22–30; {OLD}:41,83'
 evidence[row]=e
 ch(row,12,'no hand; recorded stand-in unless Project Planner rules otherwise',e)
 ch(row,13,e,e)
 ch(row,14,'Keep a recorded stand-in for the linked still, unless Project Planner rules otherwise.',e)
 ch(row,15,'No eligible make hand (8 NO, 1 UNKNOWN). Root records; Project Planner may rule otherwise.',e)
 ch(row,16,'STATED root orders no masks now. Display rows 41 and 83 link to one native still; not two dispatches.',e)
 ch(row,17,'No eligible make hand; no present replacement mask route. No look verdict.',e)
 ch(row,18,e,e)

new[0]+=['PCD56 change (state, blocker, evidence, trace)']
for i,r in enumerate(new[1:],2):
 r.append('')
 if i in evidence:
  r[-1]=f'PCD56: {r[12]}; {evidence[i]}'
  changes.append([i,26,new[0][-1],'(no PATH-7 column)',r[-1],evidence[i]])
assert sorted(evidence)==[32,33,34,38,39,41,83]
assert all(a[:12]==b[:12] and a[19:]==b[19:25] for a,b in zip(data[1:],new[1:]))
now=subprocess.check_output(['date','+%H:%M:%S %Z, %a %b %d %Y'],env={'TZ':'America/Boise'},text=True).strip()
doc=[f'# PATH-8 changes | {now}','',
 f'PATH-7 is unchanged ({OLD}, {OLD.stat().st_size} B, SHA-256 {sha(OLD)}). This update changes only records 32, 33, 34, 38, 39, 41 and linked 83; page files and historical columns remain unchanged. The new appended audit schema is column 26; other rows leave it empty. Only Brandon approves a look.','',
 '## Two far-end reads, no verdict','',
 'MEASURED from all 12 submitted support masks and all 15 _r1 reference masks. The 12 support files are in the native parent frame. “Whole target” means exactly unsupported_floor_r1, not just the far segment. Far = target x≥1170. Left and right in the comparison table are the named channels, not screen positions. “Both” means intersection; “neither” means target outside the union. Negative or not counted never means validated bare floor. The included near-piece figures are separate from the far-end agreement.','',
 '| Row | Still | Whole target and box | Held old mark and box | Far target and box | Far old mark and box | Unwitnessed key px (first pass) | HBA only m7 | LDA only m7 | HBA only m8 | LDA only m8 | Far audit lines |',
 '|---|---|---|---|---|---|---:|---|---|---|---|---|']
for rr in mdsum:
 doc.append('| '+' | '.join(map(str,rr[:-2]))+f' | {rr[-2]}–{rr[-1]} |')
doc+=['',
 f'- **HBA _f2 (STATED)**: coded floor rule failed all six proofs; planted shadow and own body leak through. Eye read 400%, excludes near toe boxes and all target/unresolved overlap (20, 37, 0); cannot tell those unresolved pixels or whether generated texture is the identical hidden Round 5 floor. {H}:24–44,88–132.',
 f'- **LDA _w2 (STATED)**: coded rule failed all six proofs; real-floor false negatives and yellow-toad false positives. Eye read 400% and 800%, excludes near 8 px toe/outline/shading cells. Which hidden texture is the same parent floor, whether a coded test could pass, and the ambiguous toe cells are UNKNOWN. {L}:15–45,94–146.',
 f'- **Unresolved overlap (MEASURED)**: HBA withholds all 20 / 37 / 0. LDA m7 includes 19 [346,452,350,463) on row 32 and 23 [342,444,352,456) on row 33, respectively 19 and 11 of them old mark. LDA m8 includes none. This is a geometric read of the filed layers, not a basis to release those pixels ({R}:19,39).',
 f'- **Do not conflate geometries**: the prior PCD55 stricter witness screen did not bracket m8 on row 32 ({O.parent}/pcd55/WITNESS-SEARCH-NOTES.md:15); the two hands report registration on their own methods ({H}:72–86; {L}:63–93). HBA reports a shift applied to the candidate (dy,dx); LDA reports candidate offset (dx,dy). For m8 the integer summaries express the same one-pixel x mapping, not conflicting directions. This ledger resolves neither sight reading nor registration standard.','',
 '## Measured input bindings','',
 '| Row | Role | Path, bytes, SHA-256 | Nonzero px, box | Source line |','|---|---|---|---|---|']
for rr in manifest: doc.append('| '+' | '.join(map(esc,rr))+' |')
doc+=['','## State counts','','| Exact state | PATH-7 | PATH-8 |','|---|---:|---:|']
ca=Counter(r[12] for r in data[1:]);cbx=Counter(r[12] for r in new[1:])
for s in sorted(ca.keys()|cbx.keys()):doc.append(f'| {esc(s)} | {ca[s]} | {cbx[s]} |')
doc+=['','## Changed cells','','Each row number is the TSV line number, including the header at 1. The predecessor value is shown verbatim. Source columns may point to the evidence also used to derive the next-action wording.','',
 '| Row | Column | Field | PATH-7 | PATH-8 | Evidence |','|---|---|---|---|---|---|']
for rr in sorted(changes):doc.append('| '+' | '.join(map(esc,rr))+' |')

files={P:tsv(new),R:tsv(far),A:'\n'.join(doc)+'\n'}
assert all(not (O/x).exists() for x in files)
assert shutil.disk_usage('/').free>=1288490188
assert sum(x.stat().st_size for x in O.iterdir() if x.is_file())+sum(len(v.encode()) for v in files.values())<600000
for f,s in files.items():
 with (O/f).open('x') as q:q.write(s)
