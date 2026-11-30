"""Revised ordered plates. No generated bodies or paint on existing body cut-outs."""
import argparse
import json

import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt

from hb_r6_plates import R,W,E,SPEC,lay6,SIZE,X,Y,base,dims,use_actor,circle
import ground6
from hb_at112_fallbacks import clear_floor
from hb_strip_jobs import old_clean

def render(floor,mask,ppl,palette='default',progress=.5,*,cue=None,material=None,opaque=False):
    dark=max(1,round(6*ppl/96.4)); pale=max(1,round(3*ppl/96.4))
    out,d,p,over,_=lay6.paint(floor,mask,cue,palette,progress,width=dark,light_px=pale,material=material,opaque_core=opaque)
    return out,lay6.contrast(out,floor,d,p,np.s_[:,:],over)

def rally():
    # Use FX13-5's released ring segments. The named plate needs one visible pennant;
    # take its figure separately from the fixture, rather than painting its second flag.
    S=96.4; assets=[W/'r5/refs/cut3/EN3-1.png',W/'r5/refs/cut3/EN1-1.png',W/'r3/refs/LA1_pick.jpg']
    px,py=420,325
    fixture=lay6.build_fixture('FX13-5',0,*SIZE,px,py,ppl=S)
    full=np.asarray(fixture.mask)>127
    rr=np.hypot(X-px,Y-py)
    # Keep the locked 3 L outer radius at the gameplay scale.
    ring=full&(rr>2.5*S)&(rr<=3*S)
    base_f=np.asarray(base(1).convert('RGB'))
    out,score=render(base_f,ring,S,'neutral',material='#92744D')
    f=Image.fromarray(out).convert('RGBA')
    c,cn=use_actor(f,'EN3-1',420,325,130)
    linked,ln=use_actor(f,'EN1-1',556,371,72)
    use_actor(f,'EN1-1',838,416,72)
    # Take the first FX13-5 pennant silhouette, relocate it above the linked shoulders.
    marker=full&(X<px)&(rr<65)
    yy,xx=np.where(marker)
    flag=marker[yy.min():yy.max()+1,xx.min():xx.max()+1]
    mm=np.zeros_like(ring); mm[266:266+flag.shape[0],540:540+flag.shape[1]]=flag
    out,pen=render(np.asarray(f.convert('RGB')),mm,S,'neutral',material='#C3A478')
    dx,dy=dims(ring)
    proof=dict(arena_scale=S,ring_diameter_px=dx,ring_y_diameter_px=dy,captain_height_px=c[1],pennant_count=1,
               linked_inside=bool(np.hypot(556-px,371-py)<3*S),unlinked_out=bool(np.hypot(838-px,416-py)>3*S),
               edge=score,pennant_edge=pen,inherited_danger={'EN3-1':cn,'EN1-1':ln})
    passed=abs(dx-578)<=6 and abs(c[1]-130)<=4 and proof['linked_inside'] and proof['unlinked_out']
    return out,assets,proof,passed,'3.00 L locked bone-gold neutral segment ring; one pennant over the linked regular. FX13-5 recipe.',None

def hounds(take=2):
    source=old_clean('AT20-3_m3'); ground=clear_floor(source)
    result=ground; proof=[]; scale=152.
    # Read the approved FX13-4 fixture, then project the circle on the named floor camera.
    for x,y in [(312,427),(606,200),(779,315)]:
        f=lay6.build_fixture('FX13-4',0,144,144,72,72,ppl=scale,light_px=round(3*scale/96.4))
        if take>=3:
            # Lift the exact fixture's three angles/arrival notch into a thicker
            # *inward* screen annulus, not a larger gameplay circle. Its stock
            # narrow ring loses the off-white inside edge on the floor projection.
            yy,xx=np.indices((144,144)); dx=xx-72.; dy=yy-72.
            rr=np.hypot(dx,dy)
            aa=(np.degrees(np.arctan2(dy,dx))-(55 if take>=4 else 0))%360
            angle=(aa-8)%120
            notch=(rr>=.265*scale)&(np.abs(aa-44)<7*(rr-.265*scale)/(.095*scale))
            mask0=(rr<=.35*scale)&(rr>=(12 if take>=4 else 18))&(angle<70)&~notch
            a=Image.fromarray(np.uint8(mask0)*255).resize((144,95),Image.Resampling.NEAREST)
        else:
            a=f.mask.resize((144,95),Image.Resampling.NEAREST)
        dest=Image.new('L',SIZE); dest.paste(a,(x-72,y-47))
        m=np.asarray(dest)>127
        if take>=4:
            seed=distance_transform_edt(m)>10
            m=m&(distance_transform_edt(~seed)<=10)
        result,test=render(result,m,scale,'neutral')
        proof.append(dict(center_px=[x,y],diameter_px=dims(m)[0],nominal_diameter_px=.70*scale,notch_rotation_deg=55 if take>=4 else 0,narrow_mark_edge=False,edge=test,
            clipped=bool(m[:,0].any() or m[:,-1].any() or m[0,:].any() or m[-1,:].any())))
    return result,[source],dict(circles=proof),all(abs(z['diameter_px']-106)<=6 and not z['clipped'] for z in proof),\
           'Three harmless FX13-4 spawn circles; radius 0.35 L at each inherited m3 centre.',None

def cleave(take=2):
    refs=[old_clean('AT20-2_m2'),old_clean('AT20-2_m3')]
    result=clear_floor(refs[0]); proof=[]; scale=156.
    for k,x in enumerate((77,627),2):
        if take>=3:
            progress=.40 if k==2 else .60
            bearing=-55+110*progress
            a=ground6.make_parser().parse_args(['input','--shape','cone','--motion','none','--scale',str(scale),'--radius','2.50','--fan','110','--center',f'{x},307','--squash','.61','--out','output'])
            s,anc,bg=ground6.ground_layers(a,SIZE)
            rad=np.deg2rad(bearing)
            rd=2.50*scale
            cue=Image.new('L',SIZE)
            ImageDraw.Draw(cue).line([(x,307),(x+rd*np.cos(rad),307+.61*rd*np.sin(rad))],fill=255,width=ground6.edges(a)[1])
            s.tick=cue
            result,m,v=ground6.paint_ground(result,a,(s,anc,bg))
            # Verify the visible cue, excluding the rim and the acute apex.
            rx=X-x; ry=(Y-307)/.61; r=np.hypot(rx,ry)
            bright=(np.max(abs(result.astype(np.int16)-np.asarray(lay6.rgb(lay6.PALETTES['default'][1]),np.int16)),axis=-1)<4)
            cm=bright&(np.asarray(cue)>0)&m&(r>40)&(r<rd-22)
            actual=float(np.median(np.degrees(np.arctan2(ry[cm],rx[cm]))))
            proof.append(dict(moment=k,radius_max_px=int(np.max(rx[m])),angle_deg=110,expected_sweep=progress,
                  target_bearing_deg=bearing,actual_bearing_deg=round(actual,3),error_deg=round(abs(actual-bearing),3),
                  cue_width_px=ground6.edges(a)[1],cue_visible_px=int(cm.sum()),projection=v['projection'],edge=v['contrast'],
                  canvas_border_px=int(m[:,0].sum()+m[:,-1].sum()+m[0,:].sum()+m[-1,:].sum())))
            continue
        s=lay6.Shapes(*SIZE,x,307,ppl=scale,light_px=round(3*scale/96.4))
        # Arc-facing tell in this entry travels across angles, not radially like FX12-1.
        # Per root's missing-cue rule preserve its full valid static 110-degree footprint.
        ts=np.deg2rad(np.linspace(-55,55,221))
        s.poly([(0,0)]+[(2.5*np.cos(a),.61*2.5*np.sin(a)) for a in ts])
        m=np.asarray(s.mask)>127
        result,score=render(result,m,scale)
        proof.append(dict(moment=k,radius_max_px=int(np.max(X[m]-x)),angle_deg=110,expected_sweep=(.40 if k==2 else .60),
                          measured_sweep=None,edge=score,canvas_border_px=int(m[:,0].sum()+m[:,-1].sum()+m[0,:].sum()+m[-1,:].sum())))
    if take>=3:
        ok=all(abs(p['radius_max_px']-390)<=10 and p['error_deg']<=5 and not p['canvas_border_px'] and p['cue_visible_px']>0 for p in proof)
        return result,refs,dict(sectors=proof),ok,'Heavy Cleave: 390 px, 110° tell cone with a pale angular sweep at 40% (m2) and 60% (m3).',None
    flag='Across-angle crescent is absent: rev2 FX12-1 moves its crescent radially; this entry requires an angular sweep at 40% / 60%. Correct static plate only (motion none); sweep Test remains unproven.'
    return result,refs,dict(sectors=proof),False,'Heavy Cleave static 2.50 L cone; 110-degree footprint shown on both fallback panels.',flag

def barrel():
    S=80.; cx,cy=664,310
    f=np.asarray(base(6).convert('RGB'))
    # FX11-6: three advancing radial tick strokes. Its supported tick spread
    # overrides the fixture's 17-degree triplet to the entry's 120 degrees.
    stage_progress=2/3
    angles=[270+360*stage_progress+k for k in (-120,0,120)]
    s=lay6.Shapes(*SIZE,cx,cy,ppl=S,light_px=round(3*S/96.4))
    for a in angles:
        s.line([s.radius(2.91,a),s.radius(3.42,a)],s.light_px,s.td)
    mask=circle(cx,cy,560,226)
    cue=(np.asarray(s.tick)>0)&mask
    out,score=render(f,mask,S,'default',stage_progress,cue=cue,opaque=True)
    plate=Image.fromarray(out).convert('RGBA')
    src=W/'r5/refs/cut3/EN72-3.png'
    if not src.is_file():src=old_clean('EN72-3')
    body,shares=use_actor(plate,'EN72-3',255,400,148,by='width')
    proof=dict(diameter_px=dims(mask)[0],radius_px=dims(mask)[0]/2,scale=S,body_length_px=body[0],
               count=3,spacing_deg=120,fuse_ticks_px=int(cue.sum()),edge=score,inherited_danger={'EN72-3':shares})
    return np.asarray(plate.convert('RGB')),[old_clean('AT78-3_m1'),old_clean('AT78-3_m2'),src,W/'r3/refs/LA6_pick.jpg'],proof,\
           proof['diameter_px']==560 and body[0]==148,'560 px FX11-6 Landing ring and three evenly spaced rim fuse strokes, 0.8 s per division.',None

JOBS={'AT112-1':rally,'AT112-2':cleave,'AT112-3':hounds,'AT168-3':barrel}

def write(tile,take):
    pic=tile+'_plate1'; key=f'{pic}_t{take}'
    image,refs,proof,ok,what,flag=JOBS[tile](take) if tile in ('AT112-2','AT112-3') else JOBS[tile]()
    assert ok or flag,proof
    cmd=f'python3 r6/code/hb_rev2_plates.py {tile} --take {take}'
    path=R/f'gen/{key}.png'
    if not path.exists():Image.fromarray(image).save(path)
    inputs=[str(r.relative_to(W)) for r in refs]
    (R/f'prompts/{key}.txt').write_text('BY CODE\n'+cmd+'\nScript: r6/code/hb_rev2_plates.py, lay6 revision 2 released recipe\n'+'\n'.join('Input: '+p for p in inputs)+'\n')
    r=SPEC[tile]['entries'][0]; e=E[r['idx']]
    p=R/f'tests/{tile}.json'; tests=json.loads(p.read_text()); prior=[i for i in tests['entries'] if i['n']==1]; h=tests.setdefault('priorTakes',[])
    if not any(x['pics']==prior[0]['pics'] for x in h) and prior[0]['pics']!=[key]:h.extend(prior)
    data=dict(what=what,tool='r6/code/hb_rev2_plates.py',command=cmd,value=proof,limit=e['test'],**{'pass':bool(ok)})
    entry=dict(n=1,follows=e['follows'],way=e['action'],pics=[key],code=[data],reviewer=[],build=[],note=flag or 'MEASURED, released revision 2 mark geometry.')
    tests['entries']=[entry]+[i for i in tests['entries'] if i['n']!=1]
    p.write_text(json.dumps(tests,indent=2)+'\n')
    q=R/f'notes/{tile.split("-")[0]}.json'; notes=json.loads(q.read_text()); t=notes['tiles'][tile]
    t['extra']=[e for e in t['extra'] if e.get('pic')!=pic]+[dict(pic=pic,what=what)]
    if isinstance(notes['passedIn'],dict):notes['passedIn'][pic]=inputs
    if flag:t['cue-not-in-tool']=flag
    elif tile=='AT112-2':
        t.pop('cue-not-in-tool',None)
        cue_rules='AT112-2: lead working pick, not Brandon’s: use one projected pale cue-width stroke from the tip to rim, angular bearing 40% or 60% measured from the falchion-side edge. Ground scale 156 px/L from ~210 px Captain crown-to-sole / 1.35 L in the entry; .61 squash from the inherited floor ellipse. Rev2 cone mask, ground6 projection, entry-defined motion.'
        if cue_rules not in notes['workingPicks']: notes['workingPicks'].append(cue_rules)
    if 'inherited_danger' in proof:
        inherited=t.setdefault('inherited-danger-share',{})
        inherited['bodies']=proof['inherited_danger']
        inherited['basis']='Unchanged cut-outs: source and plate-scale diagnostic; informational, not a retake.'
    q.write_text(json.dumps(notes,indent=2)+'\n')
    print(json.dumps(data,indent=2))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('tiles',nargs='+',choices=JOBS)
    p.add_argument('--take',type=int,choices=(2,3,4),default=2)
    a=p.parse_args()
    for t in a.tiles:write(t,a.take)
