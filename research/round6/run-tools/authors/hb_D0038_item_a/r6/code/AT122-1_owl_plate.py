"""AT122-1: full-arena Bare-Wing Volley plate, original owl pixels and static marks only."""
import json
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from hb_r6_plates import R,W,E,SPEC,SIZE,X,Y,base,lay6_legacy as lay6,danger_measure

TILE='AT122-1'
PIC=TILE+'_plate1'
BODY=R/'clean/EN106-2_t2.webp'
FLOOR=W/'r3/refs/LA2_pick.jpg'
REST='EN106-2 take 2, the better take, shown with its fault (grey 0.479 under 0.50, camouflage 17.4% over 10%)'
PPL=60.
CX,CY=550.,303.
SQUASH=.55
# Bare-Wing Volley old shot bearings: narrow lateral groups, preserving the open foreground flank.
ANGLES=(-23,0,23,157,180,203)

def make():
    src=Image.open(BODY).convert('RGBA')
    src_pct=round(float(danger_measure(np.asarray(src),[])[2]),3)
    bounds=src.getchannel('A').point(lambda v:255 if v>127 else 0).getbbox()
    owl=src.crop(bounds)
    owl=owl.resize((111,round(111*owl.height/owl.width)),Image.Resampling.LANCZOS)
    aa=np.asarray(owl.getchannel('A'))>127
    animal_w=int(np.count_nonzero(aa.any(axis=0)))
    plate_pct=round(float(danger_measure(np.asarray(owl),[])[2]),3)

    dx=X-CX+.5; dy=Y-CY+.5
    rho=np.hypot(dx,dy/SQUASH)
    wall=(rho<=480)&(rho>=465)
    f=np.asarray(base(2).convert('RGB')).copy()
    f,_,_,over=lay6.paint_mark(f,wall,PPL,'cue','neutral',motion_mask=None)
    assert over==0
    paths=[]; mask_all=np.zeros_like(wall)
    for a in ANGLES:
        a_rad=math.radians(a)
        v=np.array([math.cos(a_rad),math.sin(a_rad)*SQUASH]); v/=np.linalg.norm(v)
        onward=dx*v[0]+dy*v[1]
        across=-dx*v[1]+dy*v[0]
        mask=(onward>=29)&(np.abs(across)<=7.5)&(rho<=478)
        before=f
        f,_,_,over=lay6.paint_mark(before,mask,PPL,'danger','default',motion_mask=None,opaque_core=True)
        mid=across[mask&(onward>=220)&(onward<224)]
        width=round(float(mid.max()-mid.min()+1),3)
        edge=min(float(onward[mask&wall].min()),float(onward[mask].max()))
        paths.append(dict(aim_deg=a,display_width_px=width,wall_overlap_px=int(np.sum(mask&wall)),
                          wall_start_screen_px=round(edge,2),rim_radius_px=round(float(rho[mask].max()),2),
                          paint_overflow_px=int(over),canvas_border_pixels=int(mask[0].sum()+mask[-1].sum()+mask[:,0].sum()+mask[:,-1].sum())))
        mask_all |= mask
    # Outside both banks of bolts there is a genuine unpainted foreground wedge.
    gap=(dy>0)&(np.abs(dx)<(dy/SQUASH)*math.tan(math.radians(30)))&(rho>75)&(rho<465)
    f=Image.fromarray(f).convert('RGBA')
    f.alpha_composite(owl,(round(CX)-owl.width//2,round(CY)-owl.height//2))
    d=ImageDraw.Draw(f)
    font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18)
    d.text((550,587),'60 px/L   |   Arena diameter: 16 L (960 px)',fill='#fff1d9',stroke_width=2,stroke_fill='#202428',anchor='mm',font=font)

    proof=dict(arena_diameter_px=int(wall.any(axis=0).sum()),ground_projection_y=SQUASH,scale_px_per_L=PPL,
               owl_visible_length_px=animal_w,owl_length_axis='horizontal alpha silhouette extent, unchanged aspect ratio',
               owl_scale_box=list(owl.size),fore_flank_gap_danger_px=int(np.sum(gap&mask_all)),lines=paths,
               inherited_danger=dict(source_pct=src_pct,plate_body_pct=plate_pct))
    ok=(len(paths)==6 and proof['arena_diameter_px']==960 and abs(animal_w-111)<=5.55 and not proof['fore_flank_gap_danger_px']
        and all(12<=p['display_width_px']<=18 and p['wall_overlap_px'] and not p['canvas_border_pixels'] and not p['paint_overflow_px'] for p in paths))
    assert ok,proof
    return f.convert('RGB'),proof

def write(take=1):
    img,proof=make()
    pic=f'{PIC}_t{take}'
    cmd='python3 r6/code/AT122-1_owl_plate.py --motion none'
    refs=[str(x.relative_to(W)) for x in (BODY,FLOOR)]
    file=R/f'gen/{pic}.png'
    if not file.exists(): img.save(file)
    (R/f'prompts/{pic}.txt').write_text('BY CODE\n'+cmd+'\nScript: r6/code/AT122-1_owl_plate.py (lay6 rev1, motion none)\n'+'\n'.join('Input: '+x for x in refs)+'\n')
    e=E[SPEC[TILE]['entries'][0]['idx']]
    q=dict(what='Six 0.25 L bolts meet the arena wall; centered boss, clear flank and no clipping',tool='r6/code/AT122-1_owl_plate.py',command=cmd,value=proof,limit=e['test'],**{'pass':True})
    t=dict(tile=TILE,by='horse_builder_b',entries=[dict(n=1,follows=e['follows'],way=e['action'],pics=[pic],code=[q],reviewer=['Every quill line visibly ends at the wall.','The flank approach remains open.'],build=[],note=REST)])
    (R/f'tests/{TILE}.json').write_text(json.dumps(t,indent=2)+'\n')

    prior=json.loads((W/'r5/notes/AT31.json').read_text())['tiles']['AT31-1']
    p=R/'notes/AT122.json'
    notes=json.loads(p.read_text())
    notes['passedIn'][TILE]=refs
    notes['tiles'][TILE]=dict(kind='strip',name=e['name'],follows='AT31-1',card=prior['card'],sizeClass='Boss',lengthL=1.85,
        moments=[dict(k=str(m['k']),name=m['name'],time=m['time'],show=f'r5:AT31-1_m{m["k"]}',**{'from':'kept'}) for m in prior['moments']],
        extra=[dict(pic=PIC,what='Full 16 L arena, six 0.25 L quill Bolts and clear approach flank, 60 px/L')],
        change=e['change'],restsOn=[REST])
    if proof['inherited_danger']['source_pct']>.1 or proof['inherited_danger']['plate_body_pct']>.1:
        notes['tiles'][TILE]['inherited-danger-share']=dict(body='EN106-2 take 2',**proof['inherited_danger'])
    p.write_text(json.dumps(notes,indent=2)+'\n')
    print(json.dumps(proof,indent=2))

if __name__=='__main__':
    import argparse
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--motion',choices=['none'],default='none')
    ap.parse_args()
    write()
