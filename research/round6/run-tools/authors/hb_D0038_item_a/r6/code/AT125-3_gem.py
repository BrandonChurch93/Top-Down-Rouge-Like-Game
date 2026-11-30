"""Patch only the named blue gem from the unmarked floor in the old m3."""
import argparse
import json

import numpy as np
from PIL import Image

from hb_strip_jobs import R,W,E,SPEC,old_clean

# In the original 1671x941 images. The ring diameter is between left/right stroke
# centerlines; the body width is the toad's horizontal rear-to-forward bounds.
READ={1:dict(xy=(1293,581),ring=(1084,1490),toad=(213,624)),
      2:dict(xy=(1318,597),ring=(1009,1495),toad=(1040,1454))}
DONOR=1349
LENGTH=1.85
RADIUS=1.2
RX,RY=18,24
CAPTIONS={1:('Tell: Lane and end ring','0.90 s plus first-loop extension'),
          2:('Strike: Belly-first touchdown','0.15 s end-ring impact'),
          3:('Opening: Inside-catch window','After end ring stops hurting'),
          4:('Reaction: Both hands on box','2.20 s total opening from end-ring impact if caught')}

def floorpatch(k):
    original=old_clean(f'AT34-3_m{k}')
    donor=old_clean('AT34-3_m3')
    im=np.array(Image.open(original).convert('RGB'))
    copy=im.copy()
    src=np.array(Image.open(donor).convert('RGB'))
    x,y=READ[k]['xy']
    ys,xs=np.ogrid[-RY:RY+1,-RX:RX+1]
    ellipse=np.hypot(xs/RX,ys/RY)
    weight=np.clip((1-ellipse)/.22,0,1)[...,None]
    # Match the existing interior tint without re-laying the footprint or edge.
    v=im[y-RY:y+RY+1,x-RX:x+RX+1].astype(float)
    patch=src[y-RY:y+RY+1,DONOR-RX:DONOR+RX+1].astype(float)
    tint=np.median(im[y-10:y+11,x+22:x+43,:],axis=(0,1))-np.median(patch,axis=(0,1))
    patch=np.clip(patch+tint,0,255)
    copy[y-RY:y+RY+1,x-RX:x+RX+1] = np.rint(v*(1-weight)+patch*weight).astype(np.uint8)
    pic=f'AT125-3_m{k}_c_t1'
    target=R/f'gen/{pic}.png'
    if not target.is_file(): Image.fromarray(copy).save(target)
    (R/f'prompts/{pic}.txt').write_text(f'BY CODE\npython3 r6/code/AT125-3_gem.py --make\nScript: r6/code/AT125-3_gem.py\nInput: {original.relative_to(W)}\nInput (same floor donor): {donor.relative_to(W)}\n')

def reads(k):
    coords=READ[k]
    im=np.asarray(Image.open(R/f'clean/AT125-3_m{k}_c_t1.webp').convert('RGB')).astype(int)
    original=np.asarray(Image.open(old_clean(f'AT34-3_m{k}')).convert('RGB')).astype(int)
    # Geometry is read from the untouched stroke centerlines and body bounds.
    px_per_L=(coords['toad'][1]-coords['toad'][0])/LENGTH
    radius_L=(coords['ring'][1]-coords['ring'][0])/2/px_per_L
    x,y=coords['xy']
    def cyans(rgb):
        a=rgb[y-24:y+25,x-18:x+19]
        return int(((a[:,:,2]-a[:,:,0]>35)&(a[:,:,1]-a[:,:,0]>35)).sum())
    def row(what,value,limit,passed):
        return dict(what=f'M{k}: {what}',value=value,limit=limit,**{'pass':bool(passed)},tool='r6/code/AT125-3_gem.py',command='python3 r6/code/AT125-3_gem.py --record')
    return [row('Preserved end-ring horizontal radius relative to body length',dict(landmarks=coords,px_per_L=round(px_per_L,2),radius_L=round(radius_L,3)),f'{RADIUS:.2f} L within a third (0.80–1.60 L)',2*RADIUS/3<=radius_L<=4*RADIUS/3),
            row('Cyan gem pixels in edited patch',dict(before=cyans(original),after=cyans(im)),'zero cyan gem pixels',cyans(im)==0)]

def record():
    tile='AT125-3'
    sheet='AT125'
    e=E[SPEC[tile]['entries'][0]['idx']]
    data=dict(tile=tile,by='horse_builder_b',entries=[dict(n=1,follows=e['follows'],way=e['action'],
        pics=[f'{tile}_m{k}_c_t1' for k in (1,2)],code=reads(1)+reads(2),reviewer=[],build=[],
        note='MEASURED by manual annotation and rerunnable image reading. Used the end-ring major axis as the horizontal diameter (the floor camera foreshortens the minor axis); 1.85 L toad length from the existing strip record. The live contour and its ring fill are untouched outside the gem patch.')])
    (R/f'tests/{tile}.json').write_text(json.dumps(data,indent=2)+'\n')
    path=R/f'notes/{sheet}.json'
    notes=json.loads(path.read_text()) if path.is_file() else dict(sheet=sheet,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn={},tiles={})
    old=json.loads((W/'r5/notes/AT34.json').read_text())['tiles']['AT34-3']
    moments=[dict(k=str(k),name=name,time=time,show=(f'{tile}_m{k}_c' if k in (1,2) else f'r5:AT34-3_m{k}'),**{'from':('by code: gem removed' if k in (1,2) else 'kept')}) for k,(name,time) in CAPTIONS.items()]
    notes['tiles'][tile]=dict(old,kind='strip',follows='AT34-3',moments=moments,extra=[],restsOn=[],change='Remove only the tiny blue gem from the two end-ring pictures, filling it with the same floor from m3.')
    notes['passedIn'][tile]=[str(old_clean(f'AT34-3_m{k}').relative_to(W)) for k in (1,2,3)]
    path.write_text(json.dumps(notes,indent=2)+'\n')
    print(json.dumps(data,indent=2))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    g=p.add_mutually_exclusive_group(required=True); g.add_argument('--make',action='store_true'); g.add_argument('--record',action='store_true')
    a=p.parse_args()
    if a.make:
        for k in (1,2): floorpatch(k)
    else: record()
