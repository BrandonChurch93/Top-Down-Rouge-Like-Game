"""Read-only registration and coverage audit until --emit is specified."""
import csv, hashlib, io, re, shutil, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

OUT=Path(__file__).parent
I=Path('r6/marks/inbox')
rows={
 32:('AT4-3_m1_t1','AT96-3',10,10,11,4658,4172,[(1110,416),(1212,399),(1340,406),(1434,440),(1470,477),(1370,502),(1250,498),(1127,493)]),
 33:('AT4-3_m2_t1','AT96-3',10,10,11,4660,4174,[(1110,416),(1212,399),(1340,406),(1434,440),(1470,477),(1370,502),(1250,498),(1127,493)]),
 34:('AT4-3_m3_t1','AT96-3',10,10,11,5479,4897,[(1110,416),(1212,399),(1340,406),(1434,440),(1470,477),(1370,502),(1250,498),(1127,493)]),
 38:('AT21-4_m1_t1','AT113-3',11,12,13,10493,10490,[(425,314),(602,317),(820,314),(1050,311),(1250,314),(1480,319),(1580,378),(1460,457),(1260,460),(1010,457),(720,455),(473,457)]),
 39:('AT22-4_m1_t1','AT114-2',11,12,13,47199,37994,[(707,432),(930,434),(1120,436),(1360,431),(1510,456),(1518,606),(1340,613),(1080,615),(890,614),(705,612)]),
}
def meta(p):
 return p.stat().st_size, hashlib.sha256(p.read_bytes()).hexdigest()
def decode(p):
 with Image.open(p) as im:return np.asarray(im.convert('RGB'))
def mask(p):return np.any(decode(p)!=0,axis=2)
def mm(stem,row,hand,n,k,suffix):
 return mask(I/f'x_{hand}_P24_{n}_row{row}'/f'{stem}_{k}_{suffix}.png')
def targets(row):
 stem,alias,w,f,r,s,t,_=rows[row]
 final=mm(stem,row,'hba',r,'old_mark','r1') & mm(stem,row,'hba',r,'unsupported_floor','r1')
 if row<38: final[:,:1170]=False
 prior=mm(stem,row,'hba',f,'old_mark','f1') & ~mm(stem,row,'lda',w,'old_mark','w1') & (
     mm(stem,row,'hba',f,'unsupported_floor','f1') | mm(stem,row,'lda',w,'unsupported_floor','w1'))
 if row<38: prior[:,:1170]=False
 assert np.count_nonzero(final)==t,(row,final.sum(),t)
 assert np.count_nonzero(prior)==s,(row,prior.sum(),s)
 return final,prior
def box(a):
 y,x=np.nonzero(a)
 return f'[{x.min()},{y.min()},{x.max()+1},{y.max()+1})' if len(x) else '-'
def gr(a,b=False):
 gray=cv2.GaussianBlur(cv2.cvtColor(a,cv2.COLOR_RGB2GRAY).astype(np.float32),(0,0) if b else (3,3),3 if b else 0)
 return cv2.magnitude(cv2.Sobel(gray,cv2.CV_32F,1,0),cv2.Sobel(gray,cv2.CV_32F,0,1))
def reg(ga,gb,anchors,target,row,b=False):
 px=30 if b else 13; lim=36; edge=px+lim
 w1=ga.shape[1]; w2=gb.shape[1]; h1=ga.shape[0]; h2=gb.shape[0]
 raw=[]; high=[]
 for x,y in anchors:
  if not (edge<=x<min(w1,w2)-edge and edge<=y<min(h1,h2)-edge): continue
  ref=ga[y-px:y+px+1,x-px:x+px+1]
  query=gb[y-edge:y+edge+1,x-edge:x+edge+1]
  z=cv2.matchTemplate(query,ref,cv2.TM_CCOEFF_NORMED)
  _,q,_,(u,v)=cv2.minMaxLoc(z)
  raw.append((x,y,u-lim,v-lim,q))
  if q>=.90:
   high.append(raw[-1])
 if not high: return 'UNKNOWN','UNKNOWN',raw,False
 med=np.median(np.asarray([p[2:4] for p in high]),axis=0)
 residual=max(max(abs(p[2]-med[0]),abs(p[3]-med[1])) for p in high)
 yy,xx=np.nonzero(target); xa,xb,ya,yb=xx.min(),xx.max(),yy.min(),yy.max()
 xcenter,ycenter=(xa+xb)/2,(ya+yb)/2
 enough=(any(p[0]<xcenter and p[1]<ya for p in high) and any(p[0]>xcenter and p[1]>yb for p in high)) or (
         any(p[0]<xcenter and p[1]>yb for p in high) and any(p[0]>xcenter and p[1]<ya for p in high))
 if row==38:
  # Far tip and near isolated hold are separated: bracket the broad held area, not only its midpoint.
  enough=enough and min(p[0] for p in high)<550 and max(p[0] for p in high)>1450
 if row==39:
  enough=enough and min(p[0] for p in high)<800 and max(p[0] for p in high)>1400
 return tuple(float(x) for x in med),float(residual),raw,bool(len(high)>=3 and residual<=1 and enough)
def candidate_files(row):
 stem,alias,*_=rows[row]; strip=stem.split('_')[0]
 groups=[
  ('native',Path('r5/clean'),strip+'_*.webp'),
  ('round6',Path('r6/clean'),alias+'_*.webp'),
  ('older display',Path('rr6-deploy/assets6/older'),strip+'_*.jpg'),
  ('round5 display',Path('rr5-deploy/r5/m'),strip+'_*.jpg'),
  ('round5 display alternate',Path('rr5-deploy/r5/l'),strip+'_m*.jpg'),
  ('round6 shown re-encode',Path('rr6-deploy/assets6/shown'),alias+'_*.jpg'),
 ]
 for role,d,wild in groups:
  for p in sorted(d.glob(wild)):yield role,p
alt={
 32: [(1050,365),(1160,360),(1270,356),(1416,357),(1493,429),(1515,523),(1370,553),(1210,547),(1090,556)],
 33: [(1050,365),(1160,360),(1270,356),(1416,357),(1493,429),(1515,523),(1370,553),(1210,547),(1090,556)],
 34: [(1050,365),(1160,360),(1270,356),(1416,357),(1493,429),(1515,523),(1370,553),(1210,547),(1090,556)],
 38: [(495,257),(680,250),(875,255),(1110,242),(1310,257),(1505,252),(1570,501),(1455,556),(1260,510),(1060,521),(760,505),(480,507)],
 39: [(740,361),(920,374),(1110,375),(1330,359),(1510,415),(1520,668),(1340,669),(1110,669),(890,666),(723,667)],
}
def scan(row,b=False):
 stem,_,_,_,_,_,_,anchors=rows[row]
 parent=Path('r5/clean')/(stem+'.webp')
 target,comparison=targets(row)
 if b: anchors=alt[row]
 ga=gr(decode(parent),b)
 # Registration controls are planted in memory; no files or pixels are written to disk.
 roll=np.roll(ga, (2,3), axis=(0,1))
 assert reg(ga,ga,anchors,target,row,b)[:2]==((0.,0.),0.)
 assert reg(ga,roll,anchors,target,row,b)[:2]==((3.,2.),0.)
 for role,p in candidate_files(row):
  a=decode(p); shift,res,points,passing=reg(ga,gr(a,b),anchors,target,row,b)
  yield role,p,meta(p),a.shape,shift,res,points,passing

def regs(x):
 sh,res,pts,ok=x[-4:]
 supported=[(a,b,u,v,q) for a,b,u,v,q in pts if q>=.9]
 # Keep all geometrically supported points at machine precision. Unqualified peaks
 # do not denote shared points. Record their count and the maximum, not a shift map.
 s=';'.join(f'{a},{b}:{u},{v}:{q!r}' for a,b,u,v,q in supported) or '-'
 peak=repr(max(p[-1] for p in pts)) if pts else 'not in native bounds'
 return ['PASS' if ok else 'NOT QUALIFIED',str(sh),str(res),f'{s} | tested {len(pts)}; max NCC {peak}']

def look(row,role,p,target,prior,qualified):
 stem=rows[row][0]
 if role not in ('native','round6'):
  return 0,0,'-', 'SET ASIDE',display_note(role,p)
 if p.stem==stem:
  return 0,0,'-','PARENT CONTROL','Same picture; the old mark is still visible.'
 case=p.stem
 # Regions below are exclusive boxes read conservatively in the candidate itself.
 # Translate by the chosen method B dx/dy to test both selectors in the parent.
 exposures={
   'AT96-3_m7_t1':None,
   'AT96-3_m8_t2':None,
   'AT21-4_m3_t1':(1305,349,1318,405),
   'AT22-4_m3_t1':(1020,544,1420,552),
 }
 if case in exposures:
  if qualified[-1]:
   ex=exposures[case]
   if ex:
    dx,dy=qualified[-4]
    assert dx==int(dx) and dy==int(dy)
    a,b,c,d=ex
    a,b,c,d=int(a-dx),int(b-dy),int(c-dx),int(d-dy)
    cov=target[b:d,a:c]; comp=prior[b:d,a:c]
    why={
      'AT21-4_m3_t1':'Existing witness, new conservative proposal only: plain grass/earth at the left of the ellipse, with a buffer from its colored rim. HBA-P24-13 witness-clear FAILED; no claim borrowing that failed proof. Frog edge and all nearer-to-hatch pixels stay.',
      'AT22-4_m3_t1':'Existing witness, new conservative proposal only: visible snowy ground below its central pink arrow, away from wash, branch and tip. Original HBA stage-two supported footprint is not included in this count.',
    }[case]
    return int(cov.sum()),int(comp.sum()),f'candidate [{ex[0]},{ex[1]},{ex[2]},{ex[3]}); parent [{a},{b},{c},{d})','PROPOSE PARTIAL',why
   return int(target.sum()),int(prior.sum()),'entire exact sampled regions','PROPOSE FULL','Visible continuous floor across far end; no lane, glob, splash, or staying cue there in this source. Proposal only.'
  return 0,0,'-','UNKNOWN / NOT QUALIFIED','Target crop looks like open ground, but the tested shared floor points fail the predeclared spatial registration gate. Not mapped to target.'
 if case.startswith('AT4-3_'):
  m=int(case.split('_')[1][1:])
  why={1:'Retains muted lane outline and fill.',2:'Retains muted lane outline and fill.',3:'Hot bright lane and arrow.',
    4:'Bright rectangular lane remains.',5:'Bright line and arrow remain.',6:'Bright line and arrow remain.',
    7:'Muted lane outline and fill remain.',8:'Moving glob and remaining lane.',
    9:'Existing witness; impact/spray and tint across far target. HBA records some bare floor near left end, not a new per-pixel proof for the held target.',
    10:'Large pink impact-ring fill and splash.',11:'Striped impact area and glob/splash.',12:'Existing witness; its old elliptical/hatch effect covers the far target.'}[m]
 elif case.startswith('AT96-3_'):
  why='Splash/impact in far target.' if case=='AT96-3_m8_t1' else '1100-wide composited comparison or edited stage; no native coordinate correspondence established and native target x is out of frame.'
 else:
  why={
   'AT21-4_m2_t1':'Pink lane remains, with acid projectile/shadow near target.',
   'AT22-4_m2_t1':'Faint magenta line and retained wash, plus body and snow spray over right. No exact clear patch assigned.',
   'AT22-4_m3_t2':'Existing primary witness; broad body and spray followed by pink crossing lines. Long-target bracket failed in method B. Prior HBA acceptance for parts of old footprint is not new coverage.',
  }.get(case,'Different-scale and different composition plate. No native floor registration established.')
 return 0,0,'-','SET ASIDE',why

def display_note(role,p):
 w=decode(p).shape[1]
 if role in ('older display','round5 display','round5 display alternate'):
  if p.stem=='AT22-4_m3': n='AT22-4_m3_t2'
  elif role=='round5 display alternate':n=p.stem
  else:n=p.stem+'_t1'
  n=Path('r5/clean')/(n+'.webp')
  small=lambda p: np.asarray(Image.open(p).convert('RGB').resize((256,144)),dtype='int16')
  dist=int(np.abs(small(p)-small(n)).sum())
  mirror=Path('rr5-deploy/r5/m')/p.name
  duplicate=' Byte-identical to '+str(mirror)+'.' if role=='older display' and mirror.exists() and meta(p)==meta(mirror) else ''
  return f'{w}-wide display, presentation counterpart of {n}; abs RGB difference sum {dist}/110592 at common 256x144 comparison, not native registration.{duplicate} No independent floor.'
 return f'{w}-wide Round 6 display counterpart of r6/clean/{p.stem}.webp; no fresh native witness or rescaling to parent.'

def tabulate():
 header=['PATH row','native parent / coordinate frame','candidate','path','bytes','SHA-256','dimensions',
         'step-04 exact selector px / native half-open box','final held target px / native half-open box',
         'verified final held px (proposal)','verified step-04 px (proposal)','conservative region before target intersection',
         'rank within row','decision','reason / scope',
         'A status','A median dx,dy','A max Chebyshev residual px','A shared points x,y:dx,dy:NCC',
         'B status','B median dx,dy','B max Chebyshev residual px','B shared points x,y:dx,dy:NCC']
 out=[header]
 for row,info in rows.items():
  t,s=targets(row)
  rankables=[]
  choices=[]
  for a,b in zip(scan(row),scan(row,True),strict=True):
   role,p,(size,h),(ht,w,_),*_=a
   assert p==b[1]
   cover,step,where,decision,why=look(row,role,p,t,s,b)
   ent=[row,info[0],p.stem,str(p),size,h,f'{w}x{ht}',f'{s.sum()} {box(s)}',f'{t.sum()} {box(t)}',
        cover,step,where,'-',decision,why,*regs(a),*regs(b)]
   choices.append(ent)
   if cover:
    rankables.append((-cover,b[-3],0 if role in ('native','round6') else 1,str(p),ent,where,b[-4]))
  anycoverage=np.zeros_like(t); anycomp=np.zeros_like(s)
  for i,(_,_,_,_,ent,w,xy) in enumerate(sorted(rankables),1):
   ent[12]=i
   if w.startswith('entire'):
    anycoverage|=t; anycomp|=s
   else:
    l=re.search(r'parent \[(\d+),(\d+),(\d+),(\d+)\)',w)
    x0,y0,x1,y1=map(int,l.groups())
    anycoverage[y0:y1,x0:x1]|=t[y0:y1,x0:x1]
    anycomp[y0:y1,x0:x1]|=s[y0:y1,x0:x1]
  remaining=int((t&~anycoverage).sum())
  decision=f'{remaining} final held px have no qualified visible bare-floor proposal in this search. All {t.sum()} final held px stay on the shown parent until both mask hands qualify any proposal.'
  out.append([row,info[0],'SUMMARY','-', '-', '-', '1672x941',f'{s.sum()} {box(s)}',f'{t.sum()} {box(t)}',
              int(anycoverage.sum()),int(anycomp.sum()),'union, no double count','-',f'{len(rankables)} qualified / {len(choices)} examined',decision]+['-']*8)
  out.extend(choices)
 b=io.StringIO()
 csv.writer(b,delimiter='\t',lineterminator='\n').writerows(out)
 return b.getvalue()

if __name__=='__main__' and '--emit' in sys.argv:
 report=tabulate()
 assert shutil.disk_usage('/').free>=1288490188
 current=sum(p.stat().st_size for p in OUT.iterdir() if p.is_file())
 assert current+len(report.encode())<400000,(current,len(report.encode()))
 with (OUT/'WITNESS-SEARCH.tsv').open('x') as q:q.write(report)
if __name__=='__main__' and '--emit' not in sys.argv:
 for row in rows:
  t,s=targets(row); print(row,t.sum(),box(t),s.sum(),box(s))
  for role,p,_,dims,sh,r,pts,ok in scan(row,'--b' in sys.argv):
   if role in ('native','round6'):
    print(row,p,dims,sh,r,ok,len([q for x,y,u,v,q in pts if q>=.9]),max((q for x,y,u,v,q in pts),default='no anchors'))
