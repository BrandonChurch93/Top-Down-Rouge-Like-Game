"""Mask geometry for the ordered Round 6 plates; paint adapter uses desk lay6."""
import json
import argparse
from pathlib import Path
import sys
import importlib.util

import numpy as np
from PIL import Image, ImageDraw, ImageOps

from hb_strip_jobs import R,W,E,SPEC,old_clean
sys.path.insert(0,str(R/'tools'))
import lay6
_v1=importlib.util.spec_from_file_location('lay6_v1',R/'tools/lay6.rev1.py') if (R/'tools/lay6.rev1.py').is_file() else None
if _v1 is not None:
    lay6_legacy=importlib.util.module_from_spec(_v1)
    _v1.loader.exec_module(lay6_legacy)
else:
    lay6_legacy=lay6
sys.path.insert(0,str(W/'game/research/round6/tools'))
from danger_check import measure as danger_measure

SIZE=(1100,619)
X,Y=np.meshgrid(np.arange(SIZE[0]),np.arange(SIZE[1]))

def box(x,y,w,h):
    return (X>=x)&(X<x+w)&(Y>=y)&(Y<y+h)

def circle(cx,cy,diam,inside=0,sectors=None):
    # Even-diameter disk uses a half-pixel geometric centre, for exact pixel extent.
    dx,dy=X-cx+.5,Y-cy+.5
    r=np.hypot(dx,dy)
    angle=np.degrees(np.arctan2(dy,dx))%360
    m=(r<diam/2)&(r>=inside)
    if sectors:
        m &= np.logical_or.reduce([((angle-mid+180)%360-180)**2<=half**2 for mid,half in sectors])
    return m

def polygon(points):
    m=Image.new('1',SIZE)
    ImageDraw.Draw(m).polygon(points,fill=1)
    return np.asarray(m)

def dims(m):
    yy,xx=np.where(m)
    return int(xx.max()-xx.min()+1),int(yy.max()-yy.min()+1)

def body_path(code):
    x=W/f'r5/refs/cut3/{code}.png'
    return x if x.is_file() else old_clean(code)

def use_actor(floor,code,x,boots,d,by='height'):
    p=body_path(code)
    body=Image.open(p).convert('RGBA')
    src=round(float(danger_measure(np.asarray(body),[])[2]),3)
    alpha=body.getchannel('A').point(lambda x: 255 if x>127 else 0)
    b=alpha.getbbox()
    assert b is not None and b!=(0,0,*body.size), f'{p} needs single transparent body asset'
    body=body.crop(b)
    f=d/(body.height if by=='height' else body.width)
    wh=(round(body.width*f),round(body.height*f))
    body=body.resize(wh,Image.Resampling.LANCZOS)
    plate=round(float(danger_measure(np.asarray(body),[])[2]),3)
    floor.alpha_composite(body,(x-wh[0]//2,boots-wh[1]))
    return wh,dict(source_pct=src,plate_body_pct=plate)

def base(land):
    floor=W/f'r3/refs/LA{land}_pick.jpg'
    return ImageOps.fit(Image.open(floor).convert('RGBA'),SIZE,Image.Resampling.LANCZOS)

def w1(paint):
    f=base(2)
    # Separate views on a shared plain LA2 floor: start at left, terminal at right.
    x1,x2,y=65,601,313
    lane,main,term,tip,notch=(round(v*96.4) for v in (4.5,1.8,1.25,.45,1.5))
    open_t=lane-term
    def standard(x): return box(x,y-main//2,open_t,main)
    def fork(x):
        return box(x+open_t,y-notch//2-tip,term,tip)|box(x+open_t,y+(notch+1)//2,term,tip)
    def outline(x):
        a=standard(x)|fork(x)
        inner=box(x+17,y-main//2+17,open_t-34,main-34)|box(x+open_t+17,y-notch//2-tip+17,term-34,tip-34)|box(x+open_t+17,y+(notch+1)//2+17,term-34,tip-34)
        return a&~inner
    start=box(x1,y-main//2,20,main)
    end=fork(x2)
    f=paint(f,outline(x1)&~start,'neutral',False,96.4)
    f=paint(f,outline(x2)&~end,'neutral',False,96.4)
    f=paint(f,start,'default',True,96.4)
    f=paint(f,end,'default',True,96.4)
    dry=box(x2+open_t,y-notch//2,term,notch)
    return f,dict(scale=96.4,lane_px=dims(standard(x1)|fork(x1))[0],start_width_px=dims(start)[1],start_display_depth_px=20,
        tips_depth_px=dims(end)[0],tip1_width_px=dims(end&(Y<y))[1],tip2_width_px=dims(end&(Y>y))[1],notch_width_px=notch,live_notch_pixels=int((end&dry).sum()))

def rally(paint):
    f=base(1)
    mask=circle(420,325,578,266,[(a,37) for a in (0,90,180,270)])
    f=paint(f,mask,'neutral',False,96.4)
    captain,captain_danger=use_actor(f,'EN3-1',420,325,130)
    ally,ally_danger=use_actor(f,'EN1-1',556,371,72)
    use_actor(f,'EN1-1',838,416,72)
    pennant=polygon([(539,265),(566,265),(567,284),(553,299),(540,284)])
    f=paint(f,pennant,'amber',True,96.4)
    return f,dict(scale=96.4,ring_px=dims(mask)[0],captain_height_px=captain[1],
        linked_in=bool(np.hypot(556-420,371-325)<289),unlinked_out=bool(np.hypot(838-420,416-325)>289),pennant_count=1,
        inherited_danger={'EN3-1':captain_danger,'EN1-1':ally_danger})

def lash(paint):
    f=base(1)
    mask=box(367,331,308,53)
    f=paint(f,mask,'default',False,96.4)
    # Separate non-danger chain layer; does not modify or generate a body.
    d=ImageDraw.Draw(f)
    for x in range(367,667,12):
        d.ellipse((x,353,x+15,360),outline='#251D16',width=3)
        d.arc((x+1,353,x+14,359),190,338,fill='#C2AC87',width=2)
    d.ellipse((659,346,674,366),outline='#1E1510',width=4)
    d.arc((660,346,673,364),180,356,fill='#D7C29B',width=2)
    body,danger=use_actor(f,'EN3-2',367,357,130)
    return f,dict(scale=96.4,lane_px=dims(mask),body_height_px=body[1],boots=[367,357],lane_origin=[367,357],inherited_danger={'EN3-2':danger})

def barrel(paint):
    f=base(6)
    ring=circle(663,310,560,257)
    f=paint(f,ring,'danger-stroke',True,80.)
    # Ticks stay inside the exact 280 px radius. Three phases spaced by 120°.
    ticks=circle(663,310,560,252,[(a,3) for a in (30,150,270)])
    f=paint(f,ticks,'default',True,80.)
    body,danger=use_actor(f,'EN72-3',255,400,148,by='width')
    return f,dict(scale=80,ring_diameter_px=dims(ring)[0],ring_radius_px=dims(ring)[0]/2,
        tick_count=3,tick_centers_deg=[30,150,270],tick_spacing_deg=120,body_width_px=body[0],inherited_danger={'EN72-3':danger})

PLATES={
    'AT141-1':(w1,['r3/refs/LA2_pick.jpg']),
    'AT112-1':(rally,['r5/refs/cut3/EN3-1.png','r5/refs/cut3/EN1-1.png','r3/refs/LA1_pick.jpg']),
    'AT112-4':(lash,['r5/refs/cut3/EN3-2.png','r3/refs/LA1_pick.jpg']),
    'AT168-3':(barrel,[str(old_clean('AT78-3_m1').relative_to(W)),str(old_clean('AT78-3_m2').relative_to(W)),str(body_path('EN72-3').relative_to(W)),'r3/refs/LA6_pick.jpg']),
}

INFO={
    'AT141-1':('AT51-1','W1 Antler Rush, 0.00 s at left and terminal strike at right. Full 1.8 L active front at the origin; the far 1.25 L holds only the 0.45 L fork tips around a clear 1.5 L notch.', []),
    'AT112-1':('AT20-1','Shield-Wall Rally at phone scale, with one pennant over the linked Boar Raider and none over the unlinked Boar Raider.',list(range(3,12))),
    'AT112-4':('AT20-4','Chain-Collar Lash at phone scale, with the chain stretched to the far end of the lane.',list(range(1,7))),
    'AT168-3':('AT78-3','Molten Crucible tell (2.40 s, three 0.80 s phases) and 3.50 L radius Landing ring; strike lasts 0.20 s.',[1,2]),
}

lay6.PALETTES['danger-stroke']=('#240812','#FF9EB5','#CD2449','#CD2449')

def main(tile):
    recipe,inputs=PLATES[tile]
    old,what,captions=INFO[tile]
    pic=tile+'_plate1'
    elements=[]
    def paint(img,mask,palette,active,ppl):
        under=np.array(img.convert('RGB'))
        kind='danger' if palette in ('default','danger-stroke') else 'cue'
        out,dark,pale,overflow=lay6_legacy.paint_mark(under,mask,ppl,kind,palette,progress=1. if active else .45,opaque_core=active)
        elements.append(dict(palette=palette,bounds_px=dims(mask),layer_px=int(mask.sum()),outer_pixels=int(dark.sum()),inner_pixels=int(pale.sum()),overflow=overflow))
        return Image.fromarray(out).convert('RGBA')
    plate,result=recipe(paint)
    result['paint_layers']=elements
    result['outside_mask_changed_px']=sum(l['overflow'] for l in elements)
    validations={
       'AT141-1': lambda d: d['lane_px']==434 and d['start_width_px']==174 and d['tips_depth_px']==120 and d['tip1_width_px']==d['tip2_width_px']==43 and d['notch_width_px']==145 and d['live_notch_pixels']==0,
       'AT112-1': lambda d: abs(d['ring_px']-578)<=6 and abs(d['captain_height_px']-130)<=4 and d['linked_in'] and d['unlinked_out'] and d['pennant_count']==1,
       'AT112-4': lambda d: all(abs(a-b)<=4 for a,b in zip(d['lane_px'],(308,53))) and abs(d['body_height_px']-130)<=4 and d['boots']==d['lane_origin'],
       'AT168-3': lambda d: d['ring_diameter_px']==560 and d['ring_radius_px']==280 and d['tick_count']==3 and d['tick_spacing_deg']==120 and d['body_width_px']==148,
    }
    cmd=f'python3 r6/code/hb_r6_plates.py {tile}'
    test=dict(what=what,tool='r6/code/hb_r6_plates.py and r6/tools/lay6.py',command=cmd,value=result,limit='entry card dimensions and zero paint outside authored masks',**{'pass':bool(validations[tile](result) and result['outside_mask_changed_px']==0)})
    if not test['pass']:
        raise RuntimeError(json.dumps(result,indent=2))
    target=R/f'gen/{pic}_t1.png'
    if not target.is_file(): plate.convert('RGB').save(target)
    (R/f'prompts/{pic}_t1.txt').write_text(f'BY CODE\n{cmd}\nScript: r6/code/hb_r6_plates.py; released r6/tools/lay6.py painter\n'+'\n'.join('Input: '+a for a in inputs)+'\n')
    sheet=tile.split('-')[0]
    notes_path=R/f'notes/{sheet}.json'
    notes=json.loads(notes_path.read_text()) if notes_path.is_file() else dict(sheet=sheet,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn={},tiles={})
    old_tile=json.loads((W/f'r5/notes/{old.split("-")[0]}.json').read_text())['tiles'][old]
    r=next(iter(SPEC[tile]['entries']))
    e=E[r['idx']]
    times={1:'2.40 s tell, final 0.80 s fuse',2:'0.20 s strike',3:'2.00 s opening'}
    if tile not in notes['tiles']:
        notes['tiles'][tile]=dict(kind='strip',follows=old,name=e['name'],card=old_tile['card'],sizeClass=old_tile['sizeClass'],lengthL=old_tile['lengthL'],
             moments=[dict(k=str(m['k']),name=m['name'],time=times[m['k']],show=f'r5:{old}_m{m["k"]}',**{'from':'kept'}) for m in old_tile['moments']],extra=[],change=e['change'],restsOn=[])
    rec=notes['tiles'][tile]
    if 'inherited_danger' in result:
        flag=dict(basis='MEASURED on unchanged source and plate-scale cut-outs; inherited body flag only, not a plate test under lead working pick.',bodies=result['inherited_danger'])
        if tile=='AT112-1': flag['initial_measure_at_scale_pct']={'EN3-1':0.130,'EN1-1':0.243}
        rec['inherited-danger-share']=flag
    rec['extra']=[x for x in rec['extra'] if x.get('pic')!=pic]+[dict(pic=pic,what=what)]
    for moment in rec['moments']:
        if str(moment['k']).isdigit() and int(moment['k']) in captions and 'mark not to scale, see plate' not in moment['time']:
            moment['time']+='; mark not to scale, see plate'
    if tile=='AT141-1':
        pick='AT141-1 test plate: left front runs across the full 1.8 L width; its 20 px axial display depth is a legibility choice only, not a gameplay measurement. Two static test views, not frames.'
        if pick not in notes['workingPicks']: notes['workingPicks'].append(pick)
    if isinstance(notes['passedIn'],dict): notes['passedIn'][pic]=inputs
    else:
        ref=pic+': '+' | '.join(inputs)
        if ref not in notes['passedIn']: notes['passedIn'].append(ref)
    notes_path.write_text(json.dumps(notes,indent=2)+'\n')
    tests_path=R/f'tests/{tile}.json'
    tests=json.loads(tests_path.read_text()) if tests_path.is_file() else dict(tile=tile,by='horse_builder_b',entries=[])
    existing=next((i for i in tests['entries'] if i['n']==1),None)
    if existing:
        existing['pics']=[p for p in existing['pics'] if p!=pic+'_t1']+[pic+'_t1']
        existing['code']=[t for t in existing['code'] if t.get('command')!=cmd]+[test]
        if tile=='AT141-1': existing['note']='Lead-authorized test companion delivered; not a separate card entry.'
    else:
        tests['entries'].append(dict(n=1,follows=e['follows'],way=e['action'],pics=[pic+'_t1'],code=[test],reviewer=[],build=[],note='MEASURED: card geometry on the authored masks. Code composites unchanged existing transparent cut-outs where named.'))
        tests['entries'].sort(key=lambda i:i['n'])
    tests_path.write_text(json.dumps(tests,indent=2)+'\n')
    print(json.dumps(test,indent=2))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('tiles',nargs='+',choices=PLATES)
    for t in p.parse_args().tiles: main(t)
