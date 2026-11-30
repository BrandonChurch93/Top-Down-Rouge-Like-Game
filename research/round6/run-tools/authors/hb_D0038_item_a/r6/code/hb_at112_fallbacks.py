"""The exact AT112-2/-3 conditional plate fallbacks; old painted badges remain pose references."""
import json
import math

from PIL import Image, ImageOps
import numpy as np

from hb_r6_plates import dims, X, Y, SIZE, lay6
from hb_strip_jobs import R,W,E,SPEC,old_clean

def clear_floor(old_moment):
    # Use the named input's unmarked grass, sampled beyond the body and marks.
    p=ImageOps.fit(Image.open(old_moment).convert('RGB'),SIZE,Image.Resampling.LANCZOS)
    rgb=np.array(p)[192:380,910:1070]
    return np.broadcast_to(np.median(rgb.reshape(-1,3),axis=0).astype(np.uint8),(619,1100,3)).copy()

def cleave_floor():
    # The same painted footprint is in both named originals. Its two white arcs
    # sit inside the new translucent core and would read through (not at its edge).
    refs=[old_clean('AT20-2_m2'),old_clean('AT20-2_m3')]
    floor=clear_floor(refs[0]); fill=floor.copy(); reads=[]
    for k,(x,share) in enumerate([(77,.40),(627,.60)],2):
        y=307
        dx=X-x; dy=(Y-y)/.61
        a=np.degrees(np.arctan2(dy,dx)); rad=np.hypot(dx,dy)
        mask=(rad<=390)&(np.abs(a)<=55)
        aim=-55+110*share
        # Curved live strip sweeping by angle, not a second concentric radius.
        current=aim-8*(rad/390-0.5)**2
        sweep=mask&(np.abs(a-current)<=2.8)&(rad>=105)&(rad<=367)
        fill,_,_,overflow=lay6.paint_mark(fill,mask,ppl=156.,motion_mask=sweep,progress=share)
        # Old intense arc at the named moments' actual position survives a translucent paint.
        old=ImageOps.fit(Image.open(refs[k-2]).convert('RGB'),SIZE,Image.Resampling.LANCZOS)
        pixels=np.asarray(old)[290:505,529:681]
        old_bracket=int(((pixels[:,:,0]>245)&(pixels[:,:,1]>180)&(pixels[:,:,2]>180)).sum())
        band=np.degrees(np.arctan2((Y[sweep]-y)/.61,X[sweep]-x))
        reads.append(dict(moment=k,range_px=int(dx[mask].max()),wedge_deg=110,lane_bounds_px=dims(mask),
             target_angle_deg=aim,actual_band_median_deg=round(float(np.median(band)),2),outside_paint_px=overflow,
             old_bright_arc_samples=old_bracket,within_frame=bool(mask[0].sum()+mask[-1].sum()+mask[:,0].sum()+mask[:,-1].sum()==0)))
    return fill,refs,reads, 'Heavy Cleave: W2 left, W3 right, same 2.50 L cone, crescent crosses from 40% to 60%.', \
        'Fallback specified by entry: the existing bright hot arc lies in the new translucent core and would still be visible through it. Keep original bodies as pose references.'

def hound_floor():
    refs=[old_clean('AT20-3_m3')]
    floor=clear_floor(refs[0]); read=[]
    for x,y in [(312,427),(606,200),(779,315)]:
        dx=X-x+.5; dy=(Y-y+.5)/.66
        r=np.hypot(dx,dy); a=np.degrees(np.arctan2(dy,dx))
        ring=(r<53)&(r>=28)&(np.abs((a+60)%120-60)<51)
        floor,_,_,overflow=lay6.paint_mark(floor,ring,ppl=152.,kind='cue',palette='neutral')
        read.append(dict(center_px=[x,y],major_diameter_px=dims(ring)[0],bounds_px=dims(ring),within_frame=bool(x-53>0 and x+53<1100 and y-35>0 and y+35<619),outside_paint_px=overflow))
    return floor,refs,read,'Kennel Call: three harmless broken circles, each 0.35 L radius, at the three m3 centres.', \
        'Fallback specified by entry: the original rings are about 55 px across, wholly in the interior of the larger broken rim, so they remain visible through an overlay. Ground geometry only; all original bodies remain pose references.'

def make(tile):
    art,refs,geometry,what,note={'AT112-2':cleave_floor,'AT112-3':hound_floor}[tile]()
    pic=tile+'_plate1'
    command=f'python3 r6/code/hb_at112_fallbacks.py {tile}'
    if tile=='AT112-2':
        ok=all(380<=r['range_px']<=400 and abs(r['target_angle_deg']-r['actual_band_median_deg'])<=5 and r['within_frame'] and r['outside_paint_px']==0 for r in geometry)
        limits='390±10 px; band within 5° of 40% and 60%; within frame; no old arc on the plate'
    else:
        ok=len(geometry)==3 and all(100<=r['major_diameter_px']<=112 and r['within_frame'] and r['outside_paint_px']==0 for r in geometry)
        limits='three circles, each 106±6 px and inside frame; old m1/m2/m4 sizes are stated as 114–120 px in entry'
    assert ok,(tile,geometry)
    path=R/f'gen/{pic}_t1.png'
    if not path.exists(): Image.fromarray(art).save(path)
    (R/f'prompts/{pic}_t1.txt').write_text('BY CODE\n'+command+'\nScript: r6/code/hb_at112_fallbacks.py using desk r6/tools/lay6.py\n'+'\n'.join('Input: '+str(a.relative_to(W)) for a in refs)+'\n')
    ns=R/'notes/AT112.json'; notes=json.loads(ns.read_text())
    t=notes['tiles'][tile]; t['extra']=[x for x in t['extra'] if x.get('pic')!=pic]+[dict(pic=pic,what=what)]
    for m in t['moments']:
        k=str(m['k']); changed=k in ('2','3') if tile=='AT112-2' else k=='3'
        if changed:
            m['from']='kept pose; code mark on plate'
            if 'see plate' not in m['time']: m['time']+='; mark not to scale, see plate'
    if note not in notes['workingPicks']:notes['workingPicks'].append(tile+': '+note) if tile+': '+note not in notes['workingPicks'] else None
    ns.write_text(json.dumps(notes,indent=2)+'\n')
    red=R/f'tests/{tile}.json'; t=json.loads(red.read_text())
    r=SPEC[tile]['entries'][0]; e=E[r['idx']]
    proof=dict(what=what,tool='r6/code/hb_at112_fallbacks.py',command=command,value=geometry,limit=limits,**{'pass':bool(ok)})
    t['entries']=[dict(n=1,follows=e['follows'],way=e['action'],pics=[pic+'_t1'],code=[proof],reviewer=[],build=[],note=note)]+[i for i in t['entries'] if i['n']!=1]
    red.write_text(json.dumps(t,indent=2)+'\n')
    print(json.dumps(proof,indent=2))

if __name__=='__main__':
    import sys
    for tile in sys.argv[1:]:make(tile)
