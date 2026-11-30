"""Exact plan-scale M4 Bolt Wall layout on LA6. No generated body pose."""
import argparse,json,math
import numpy as np
from PIL import Image,ImageOps
from hb_landed_draw import W,R,E,SPEC,old_clean
from hb_landed_records import danger_px,read
from hb_r6_plates import lay6

T='AT168-2';S=80.;SIZE=(1120,1040);A=(560,520);RING=480.
YY,XX=np.indices(SIZE[::-1]);X,Y=XX-A[0],YY-A[1];D=np.hypot(X,Y)
FLOOR=W/'r3/refs/LA6_pick.jpg';BODY=R/'clean/EN124-2_t2.webp'
ANGLES=np.linspace(-60,60,12);EMPTY=(4,7);RED=np.array((205,36,73),np.uint8)

def ray(a):
    c,s=np.cos(np.deg2rad(a)),np.sin(np.deg2rad(a));return X*c+Y*s,-X*s+Y*c

def render():
    f=np.asarray(ImageOps.fit(Image.open(FLOOR).convert('RGB'),SIZE,Image.Resampling.LANCZOS))
    wall=(D<=RING)&(D>=RING-7.)
    arena=lay6.paint(f,wall,None,'neutral',width=3,light_px=2,material='#6B665F')[0]
    art=arena.copy();masks={};proof={};axes={};full=np.zeros(D.shape,bool)
    for i,a in enumerate(ANGLES):
        u,v=ray(a);axes[i]=(u,v)
        m=(u>=0)&(abs(v)<=10)&(D<=RING);masks[i]=m
        if i in EMPTY:continue
        full|=m
        pick=np.logical_and(m,(u>150)&(u<430)); width=float(np.ptp(v[pick]));reach=float(D[m].max())
        proof[i]=dict(slot=i+1,ground_bearing_deg=float(a),target_width_px=20.,measured_raster_width_px=width,
                      width_L=width/S,wall_outer_contact_px=int((m&wall).sum()),furthest_radius_px=reach)
    # Paint the approved #CD2449 inside the 20-pixel authored mask, with the
    # standard edges reserved inside it. The one common muzzle is not a gap.
    keep=np.broadcast_to(RED,(*D.shape,3));art,outer,pale,spill,dt=lay6.paint(arena,full,None,'default',1.,width=5,light_px=2,keep_rgb=keep)
    red=np.all(art==RED,axis=-1)&full
    for i,k in proof.items():
        u,v=axes[i];k['exact_stroke_pixels_after_muzzle']=int((masks[i]&red&(u>165)).sum())
        k['exact_stroke_touches_inner_wall_px']=int((masks[i]&red&(D>=RING-9)).sum())
    gaps=[];rider=5.25
    for i in EMPTY:
        u,v=axes[i];q=masks[i]&(u>=160)
        half=rider*math.tan(math.radians(ANGLES[1]-ANGLES[0]))-.125/math.cos(math.radians(ANGLES[1]-ANGLES[0]))
        gaps.append(dict(slot=i+1,measured_gap_L=2*half,rider_range_L=rider,exact_stroke_px=int((q&red).sum()),
                         sampled_beyond_shared_muzzle_L=2.,gap_center_distance_from_rider_L=rider*abs(math.radians(ANGLES[i]))))
    spr=Image.open(BODY).convert('RGBA');box=spr.getchannel('A').point(lambda n:255 if n>127 else 0).getbbox();assert box and box!=(0,0,*spr.size),box
    spr=spr.crop(box);h=round(S*1.85);spr=spr.resize((round(spr.width*h/spr.height),h),Image.Resampling.LANCZOS)
    # Rightmost crossbow bolt points just touch the common fan origin at
    # 37% of its visible height. The cut-out itself is not modified.
    offset=(A[0]-spr.width+2,A[1]-round(.37*h))
    actor=Image.new('RGBA',SIZE);actor.alpha_composite(spr,offset)
    img=Image.fromarray(art).convert('RGBA');img.alpha_composite(actor);op=np.asarray(actor.getchannel('A'))>=128
    raster=np.asarray(img.convert('RGB'));source_danger=int(danger_px(raster[op]).sum())
    existing_outside=int((np.all(raster==RED,axis=-1)&~full).sum())
    edge=lay6.contrast(art,arena,outer,pale,np.s_[:,:],spill,max_dist=lay6.paired_reach(5,2))
    g=dict(scale_px_per_L=S,squash=1.,ring_wall_radius_px=RING,origin_px=A,fan_deg=float(np.ptp(ANGLES)),slots=12,
           spacing_deg=float(ANGLES[1]-ANGLES[0]),lit_slots=10,body_height_px=h,body_height_L=h/S,
           lines=list(proof.values()),safe_gaps=gaps,body_danger_window_px=source_danger,exact_red_outside_mark_px=existing_outside,
           edges=edge)
    ok=h==148 and source_danger==0 and not existing_outside and not spill and all(k['measured_raster_width_px']>19.5 and k['wall_outer_contact_px'] and k['exact_stroke_touches_inner_wall_px'] for k in proof.values()) and all(z['measured_gap_L']>=1.6 and z['exact_stroke_px']==0 for z in gaps)
    return img.convert('RGB'),g,bool(ok)

def run(preview):
    img,g,ok=render();print(json.dumps(dict(pass_local=ok,measured=g)))
    if preview:img.thumbnail((800,850));img.save('/tmp/hb_AT168-2_bolt_preview.png');return
    assert ok,g
    pic=T+'_plate1';key=pic+'_t1';out=R/f'gen/{key}.png';assert not out.exists();img.save(out)
    command='python3 r6/code/AT168-2_bolt_wall.py'; paths=[old_clean('AT78-2_m1'),old_clean('AT78-2_m2'),BODY,FLOOR];inputs=[str(p.relative_to(W)) for p in paths]
    (R/f'prompts/{key}.txt').write_text('BY CODE\n'+command+'\nScript: r6/code/AT168-2_bolt_wall.py, lay6 rev3.\n'+'\n'.join('Input: '+p for p in inputs)+'\n')
    pp=R/'notes/AT168.json';notes=read(pp,{});old=read(W/'r5/notes/AT78.json',{})['tiles']['AT78-2'];e=E[SPEC[T]['entries'][0]['idx']]
    caption=['Tell 1.20 s, mark not to scale, see plate','Strike 0.40 s, mark not to scale, see plate','Recovery, open 0.90 s']
    note="Mark projected onto the plate's ground: px per L 80, squash 1. Entry sets 480 px/6 L from the shared bow muzzle/ring centre and body 1.85 L. Two disjoint open slots at the 5.25 L rider range; rays never extend outside the arena."
    notes['passedIn'][pic]=inputs
    notes['tiles'][T]=dict(kind='strip',name=e['name'],card=old['card'],sizeClass=old['sizeClass'],lengthL=old['lengthL'],follows='AT78-2',change=e['change'],
        restsOn=['EN124-2 take 2, desk PASS before landing; exact desk-closed WebP supplied by knight_builder_b.'],
        moments=[dict(k=str(i+1),name=m['name'],time=caption[i],show=f'r5:AT78-2_m{i+1}',**{'from':'kept unchanged'}) for i,m in enumerate(old['moments'])],
        extra=[dict(pic=pic,what=note)],projection=note)
    notes['workingPicks'].append(T+': apex centred on the arena; exact target width, two disjoint gaps equidistant from centre; the rider is not pictured.')
    pp.write_text(json.dumps(notes,indent=2)+'\n')
    p=R/f'tests/{T}.json';p.write_text(json.dumps(dict(tile=T,by='horse_builder_b',entries=[dict(n=1,follows=e['follows'],way='by code',pics=[key],
        code=[dict(pic=key,what='Measure twelve slots, ten 20 px strokes and two empty gaps, rim and approved body',tool='r6/code/AT168-2_bolt_wall.py',command=command+' --preview',value=g,limit=e['test'],**{'pass':ok})],
        reviewer=[],build=[],note=note)]),indent=2)+'\n');print(key)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--preview',action='store_true');run(p.parse_args().preview)
