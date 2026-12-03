"""Job 3: bind checked takes and local page data; nothing is deployed."""
import csv, hashlib, io, json, shutil
from pathlib import Path
import numpy as np
from PIL import Image, JpegImagePlugin

O=Path(__file__).parent
OLD=O.parent/'pcd57/PHASE24-PATH-9.tsv'
PAGE=Path('rr6-deploy/data6.js')
HBA=Path('r6/marks/inbox/x_hba_PAINT3_CHECK/HBA-PAINT3-CHECK.tsv')
M0=Path('r6/marks/inbox/x_hba_M0_check_0240PM/M0-CHECK.tsv')
PAINT=Path('r6/marks/inbox/x_ldb_PAINT_3')
R5=Path('r5/clean')
NA='UNKNOWN'
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()

# Row, intended page tile and moment key, independent read line.
B={
 2:('AT93-1','1',2),11:('AT94-4','3',4),12:('AT94-4','4',5),
 55:('AT183-1','S2',2),56:('AT183-1','S3',3),57:('AT183-1','W1',4),
 58:('AT183-1','W2',5),60:('AT183-1','W3',7),62:('AT183-1','W3_hold',9),
 64:('AT184-1','W1',11),66:('AT184-1','W2',13),67:('AT184-1','W3',14),68:('AT184-1','W3_hold',15)
}

def image(p):
 with Image.open(p) as im:return im.convert('RGB')
def stat(p):
 with Image.open(p) as im: dims=f'{im.width}x{im.height}'
 return str(p),p.stat().st_size,sha(p),dims
def stats(a,b):
 diff=np.abs(np.array(a,dtype='int16')-np.array(b,dtype='int16'))
 return int(diff.max()),int(np.any(diff,axis=2).sum())
def jpg_like(a,page,sz):
 with Image.open(page) as ref:
  opts=dict(qtables=ref.quantization,subsampling=JpegImagePlugin.get_sampling(ref))
 b=io.BytesIO()
 a.resize(sz,Image.Resampling.LANCZOS).save(b,format='JPEG',optimize=True,**opts)
 return b.getvalue()
def adrift(a,b):
 # Diagnostics for dimension mismatch only. Not a substituted export proof.
 return a.resize(b.size,Image.Resampling.LANCZOS) if a.size!=b.size else a
def exact_comps(t,h):
 out=[]
 for i,e in enumerate(t.get('extra',[])):
  if not e.get('image'):continue
  p=PAGE.parent/e['image']
  if sha(p)==h:
   out.append((i,e,p))
 return out
def picture(p):
 return '; '.join(str(x) for x in stat(p))
def quote(path,ln):
 return f'{path}:{ln} “'+path.read_text().splitlines()[ln-1].replace('\t',' | ')+'” [tabs shown as separators]'
def make():
 d=json.loads(PAGE.read_text().split('=',1)[1].strip().rstrip(';'))
 paths=OLD.read_text().splitlines()
 table=[]
 for r,(tile,key,line) in B.items():
  tell=r>12
  old=paths[r-1].split('\t')
  new='tellKeys.tiles' if tell else 'tiles'
  t=next(t for t in (d['tellKeys']['tiles'] if tell else d['tiles']) if t['id']==tile)
  proof=M0 if tell else HBA
  f=proof.read_text().splitlines()[line-1].split('\t')
  if tell:
   assert f[1]==old[4]
   take=Path(f[2]); h=f[3]; assert f[4]=='true' and f[30]=='pass'
  else:
   assert old[4]==f[0] and f[2]=='passed'
   take=PAINT/f'{f[0]}_{f[1]}.webp'; h=f[4]
  assert sha(take)==h
  a=image(take)
  current=[(j,m) for j,m in enumerate(t['moments']) if m['k']==key]
  assert len(current)<=1
  base=f'rr6-deploy/data6.js:1 {new}[{tile}]'
  comps=exact_comps(t,h) if tell else []
  alt='; '.join(f'{base}.extra[{i}], code={e["code"]}, comparisonOnly={e.get("comparisonOnly")}, {picture(p)}, max=0 (byte identity)' for i,e,p in comps)
  if r==62:
   i,e=next((i,e) for i,e in enumerate(t['extra']) if e['code']=='AT183-1_W3_hold_c_reviewed_M0')
   p=PAGE.parent/e['image']; mm,nn=stats(adrift(a,image(p)),image(p))
   alt=f'{base}.extra[{i}] is differently checked reviewed comparison only: {picture(p)}; diagnostic max {mm}, {nn} changed px (candidate resized to its grid).'
  old_note=''
  if current:
   j,m=current[0]; slot=f'{base}.moments[{j}] k={key} code={m.get("code",NA)}'
   pp=PAGE.parent/m['image']; bb=image(pp)
   assert str(pp)==old[7] and sha(pp)==old[8],(r,str(pp),old[7:9])
   if old[5]!=m['code']:
    old_note=f'STATED PATH-9:{r} code {old[5]}; MEASURED local code {m["code"]}. Same local file/hash as PATH-9. Preserve both.'
   if not tell:
    parent=R5/f'{f[0]}.webp'
    assert pp.read_bytes()==(Path('rr5-deploy/r5/m')/pp.name).read_bytes()
    assert jpg_like(image(parent),pp,bb.size)==pp.read_bytes()
    direct=Image.open(io.BytesIO(jpg_like(a,pp,bb.size))).convert('RGB')
    mm,nn=stats(direct,bb)
    test=f'Full-frame LANCZOS to {bb.width}x{bb.height}, then JPEG with shown file quantizers/subsampling, optimize. Recreates shown JPEG byte for byte from {parent}; replaces source with checked take for this comparison. CSS contain; no crop.'
   elif a.size==bb.size:
    mm,nn=stats(a,bb);test='Full native grid; page references file directly and uses CSS contain, no source crop.'
   else:
    mm,nn=stats(adrift(a,bb),bb)
    test='Different native grids. Diagnostic only: full-frame LANCZOS checked take to actual page-file dimensions, then decoded RGB compare. Page points to separately identified kept still and uses contain; no evidenced baked transform of the checked take.'
   rel='SAME PX' if mm==0 else 'ANOTHER PICTURE'
   page=stat(pp)
   # These are hypothetical effects only, not a local page edit.
   asset=f'assets6/shown/{take.name}' if not tell else f'assets6/tell/m5c/{take.name}'
   if r==64:
    assert comps
    asset=comps[0][1]['image']
   consequence=f'If admitted into the named primary slot: {slot}; point image to rr6-deploy/{asset} (add exact asset if absent), bind code/stamp to the checked variant; old asset not deleted.'
   if rel=='SAME PX':
    consequence=f'No pixel change in {slot}; admission can be disposition/binding only. If the exact checked encoded asset is required, point that slot to rr6-deploy/{asset}, retaining the old asset and recording the checked code/stamp; decoded pixels stay identical.'
   if r==64:consequence+=' Exact same bytes are already present in the comparison asset; no image copy is needed if reusing it. Independently preserve the comparison status of the extra entry.'
  else:
   slot=f'{base}: no moments[{key!r}] key'
   assert not comps and old[7]==NA
   page=(NA,)*4
   rel=NA; mm=nn=NA
   test='No deployed row-specific primary slot to compare. Parent W3 is a different slot; do not borrow it.'
   consequence=f'No existing file/slot to replace. If root admits a distinct hold slot, add only a root-designated placement in {base}, and bind its image to rr6-deploy/assets6/tell/m5c/{take.name}; exact placement UNKNOWN, preserve existing W3.'
  table.append((r,old[4],*stat(take),quote(proof,line),slot,*page,rel,mm,nn,test,alt or 'None established',old_note or 'None noted',consequence))
 assert len(table)==13 and list(B)==[i[0] for i in table]
 header=('row','named still','checked file (MEASURED)','checked bytes','checked SHA-256','checked width x height','second reader record (STATED verbatim fields)','current slot in local page data (MEASURED)','page file (MEASURED)','page bytes','page SHA-256','page width x height','page primary vs checked (MEASURED)','largest absolute RGB channel diff (0–255)','changed px','comparison method','separate comparison evidence','record conflict','conditional page effect (not approval)')
 buf=io.StringIO(); w=csv.writer(buf,delimiter='\t',lineterminator='\n'); w.writerow(header); w.writerows(table)
 s=buf.getvalue().encode()
 assert 0<len(s)<2000000 and shutil.disk_usage('/').free>=1288490188
 path=O/'ADMIT-BINDINGS.tsv'
 if path.exists():
  prior=list(csv.reader(io.StringIO(path.read_text()),delimiter='\t'))
  now=list(csv.reader(io.StringIO(s.decode()),delimiter='\t'))
  assert prior[0]==now[0] and len(prior)==len(now) and all(x[:-1]==y[:-1] for x,y in zip(prior,now))
  path.write_bytes(s)
 else:
  with path.open('xb') as f:f.write(s)
 for rr in table:print(rr[0],rr[12:15],rr[17])
if __name__=='__main__':make()
