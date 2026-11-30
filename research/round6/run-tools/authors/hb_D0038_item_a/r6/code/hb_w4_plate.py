"""One 4-state, full-scale Muster Line proof plate on the named land floor."""
import argparse,json
import numpy as np
from PIL import Image,ImageDraw,ImageOps
from scipy.ndimage import distance_transform_edt
from hb_r6_plates import lay6,body_path
from hb_landed_draw import W,R,E,SPEC,landed
from hb_landed_records import danger_px,read
import ground6

CONFIG={
 'AT161-2':(2,'EN65-2',('EN12-1','EN12-2','EN12-3','EN12-1','EN12-2','EN12-3'),['two Briar Thralls','two Dire Wolves','two Barkskin Treants']),
 'AT163-2':(3,'r6:EN119-2',('EN14-1','EN14-2','EN14-3','EN14-1','EN14-2','EN14-3'),['two Bog Drowned','two Marsh Leeches','two Mire Trolls']),
 'AT165-2':(4,'EN69-2',('EN16-2','EN16-3','EN16-2','EN16-3','EN16-2','EN16-3'),['three Jackal Raiders','three Sandstone Golems, alternating']),
 'AT167-2':(5,'EN71-2',('EN18-3',)*6,['six Icebound Huskarls']),
 'AT169-2':(6,'desk:EN125-2_t2',('EN20-3',)*6,['six Obsidian Knights']),
}
SIZE=(1259,1259); S=96.4; HALF=SIZE[0]//2; KN=629
Y,X=np.indices(SIZE[::-1]); RAD=np.hypot(X-HALF,Y-HALF); RING=RAD<=578.; WALL_EDGE=RING&(RAD>=576.5)
AISLE=(Y>=HALF-96)&(Y<=HALF+96); PATH=RING&~AISLE
KIT={'EN12-1':.55,'EN12-2':.70,'EN12-3':1.05,'EN14-1':.55,'EN14-2':.70,'EN14-3':1.05,'EN16-2':.70,'EN16-3':1.05,'EN18-3':1.05,'EN20-3':1.05}
KNIGHT=W/'r4/refs/cut/KN1-1.png'

def sprite(path,n,ghost=1.):
    a=Image.open(path).convert('RGBA'); alpha=a.getchannel('A'); box=alpha.point(lambda v:255 if v>127 else 0).getbbox()
    assert box and box!=(0,0,*a.size),(path,a.size)
    a=a.crop(box);a=a.resize((round(n*a.width/a.height),n),Image.Resampling.LANCZOS)
    if ghost<1:
        g=np.asarray(a).astype(float); grey=g[...,:3]@np.array([.21,.72,.07]); g[...,:3]=np.minimum(255,np.array([142,153,159])+grey[...,None]*.43);g[...,3]*=ghost
        a=Image.fromarray(np.uint8(np.rint(g)))
    return a

def place(a,b,x,y,clip=None):
    tmp=Image.new('RGBA',SIZE);sz=b.size;tmp.alpha_composite(b,(round(x-sz[0]/2),round(y-sz[1]/2)))
    aa=np.asarray(tmp.getchannel('A'))>0
    if clip is not None:
        tmp.putalpha(Image.fromarray(np.uint8(np.asarray(tmp.getchannel('A'))*clip)))
        aa&=clip
    a.alpha_composite(tmp)
    return aa

def show(base,mask,kind,progress=.5,band=None):
    cue=None; marks=None
    if band is not None:
        marks=np.uint8(band)
        cue=(mask & (X==int(np.max(X[band],initial=0))))
        cue|=(mask & (X==int(np.max(X[band],initial=0))-1))
        cue|=(mask & (X==int(np.max(X[band],initial=0))+1))
    return lay6.paint(base,mask,cue,kind,progress,width=6,light_px=3,markings=marks)[0]

def render(tile):
    land,boss,codes,extras=CONFIG[tile]; floor=W/f'r3/refs/LA{land}_pick.jpg'; mark=landed('FX13-1_m1_c')
    boss_path=landed(boss[3:]) if boss.startswith('r6:') else R/f'clean/{boss[5:]}.webp' if boss.startswith('desk:') else body_path(boss)
    f=np.asarray(ImageOps.fit(Image.open(floor).convert('RGB'),SIZE,Image.Resampling.LANCZOS))
    floor_own_window=danger_px(f)
    opt=ground6.make_parser().parse_args(['in','--shape','arena-wall','--radius','6','--scale',str(S),'--wall-width','.26','--center','629,629','--out','out'])
    floor_rgb,wm,score=ground6.paint_ground(f,opt)
    # The upright-phone bounds are a neutral 1179 px wide calibration box.
    bg=Image.fromarray(floor_rgb); d=ImageDraw.Draw(bg); d.rectangle((40,12,1218,1246),outline='#DEDAD1',width=2)
    common=np.asarray(bg).copy(); boss_b=sprite(boss_path,round(1.85*S)); knight_b=sprite(KNIGHT,round(S))
    proofs=[]; pieces=[]
    for stage,x in enumerate([284,325,629,974],1):
        guard_depth=round(1.20*S); row=PATH&(X>=x-guard_depth//2)&(X<x+(guard_depth+1)//2)
        if stage==1:
            prog=PATH&(X<=x+27); draw=show(common,PATH,'default',.15,prog)
            # Neutral twin start-wall end markers, outside the aisle only.
            ends=(Y>=HALF-355)&(Y<=HALF+355)&~AISLE&RING&(X<HALF-200)&(RAD>=566.)
            near=ends&((abs(Y-(HALF-257))<34)|(abs(Y-(HALF+257))<34))
            draw=show(draw,near,'neutral')
            damage=np.zeros_like(row)
        elif stage==2:
            draw=show(common,PATH,'default',1.,PATH);damage=np.zeros_like(row)
        elif stage==3:
            ahead=PATH&(X>=x+guard_depth//2); outline,ed,ep,_,_=lay6.paint(common,ahead,None,'neutral')
            draw=common.copy();draw[ed|ep]=outline[ed|ep];draw=show(draw,row,'default',1.,row)
            damage=row.copy()
        else:
            draw=common.copy();damage=np.zeros_like(row)
        # The spectral band connects both sets all the way to the wall, not through the aisle.
        band=[.28,.46,.52,.11][stage-1]; draw[row]=np.rint((1-band)*draw[row]+band*np.array([209,219,220])).astype('uint8')
        canvas=Image.fromarray(draw).convert('RGBA'); guards=[]; inside=0; bad=0
        for code,dy in zip(codes,[-408,-287,-166,166,287,408]):
            gh=round(KIT[code]*S); g=sprite(body_path(code),gh,[.49,.69,.76,.19][stage-1]);
            ar=place(canvas,g,x,HALF+dy,RING&~AISLE)
            guards.append(dict(code=code,height_px=gh,body_pixels=int(ar.sum()),center=[x,HALF+dy]));inside+=int((ar&AISLE).sum());
            gs=np.asarray(g); bad+=int(danger_px(gs[gs[...,3]>10,:3]).sum())
        place(canvas,boss_b,166,KN);place(canvas,knight_b,760,KN)
        rendered=np.asarray(canvas.convert('RGB')); diff=np.any(rendered!=common,axis=-1)
        boss_mask=place(Image.new('RGBA',SIZE),boss_b,166,KN); knight_mask=place(Image.new('RGBA',SIZE),knight_b,760,KN)
        danger=danger_px(rendered); natural=int(floor_own_window.sum()) if stage==4 else None
        proofs.append(dict(stage=stage,guard_count=sum(u['body_pixels']>0 for u in guards),guard_assets=guards,guard_aisle_px=inside,guard_palette_danger_px=bad,
            row_depth_px=int(np.ptp(X[row]))+1,aisle_width_px=int(np.ptp(Y[AISLE]))+1,
            row_wall_touch_upper_px=int((row&WALL_EDGE&(Y<HALF)).sum()),row_wall_touch_lower_px=int((row&WALL_EDGE&(Y>HALF)).sum()),
            active_behind_row_px=int((damage&(X<x-guard_depth//2)).sum()),
            visible_danger_behind_row_px=int((danger&(X<x-guard_depth//2)&~knight_mask&~floor_own_window).sum()) if stage==3 else None,
            active_danger_px=int(damage.sum()),delivered_full_danger_px=int(danger.sum()) if stage==4 else None,
            state4_flattened_danger_excluding_inherited_px=int((danger&~knight_mask&~floor_own_window).sum()) if stage==4 else None,
            state4_rider_own_danger_px=int((danger&knight_mask).sum()) if stage==4 else None,
            inherited_floor_danger_px=natural))
        pieces.append(canvas.convert('RGB'))
    result=Image.new('RGB',(SIZE[0]*2+12,SIZE[1]*2+12),'#141A1F')
    for i,im in enumerate(pieces):result.paste(im,((SIZE[0]+12)*(i%2),(SIZE[1]+12)*(i//2)))
    result_data=dict(scale=S,projection='plan-coordinate test plate: px per L 96.4, squash 1',phone_width_px=1179,ring_diameter_px=int(np.ptp(X[RING]))+1,
                     boss_px=boss_b.height,knight_px=knight_b.height,wall_pixels=int(wm.sum()),wall_contrast=score['contrast'],states=proofs)
    ok=all(v['guard_count']==6 and v['row_wall_touch_upper_px'] and v['row_wall_touch_lower_px'] and v['guard_aisle_px']==0 and
        v['guard_palette_danger_px']==0 and v['row_depth_px']==116 and v['aisle_width_px']==193 for v in proofs) and result_data['ring_diameter_px']==1157 and not proofs[2]['active_behind_row_px'] and not proofs[3]['active_danger_px']
    files=[boss_path,KNIGHT,*[body_path(c) for c in dict.fromkeys(codes)],floor,mark]
    return result,result_data,ok,files,extras

def run(tile,preview=False):
    art,proof,ok,paths,extra=render(tile);print(json.dumps(dict(geometry=proof,pass_local=ok)))
    if preview:art.thumbnail((1000,1000));art.save(f'/tmp/hb_{tile}_w4preview.png');return
    assert ok
    pic=f'{tile}_plate1';cmd=f'python3 r6/code/hb_w4_plate.py {tile}'
    out=R/f'gen/{pic}_t1.png';assert not out.exists();art.save(out)
    (R/f'prompts/{pic}_t1.txt').write_text(f'BY CODE\n{cmd}\nScript: r6/code/hb_w4_plate.py, FX13-1 and FX6-5 procedural paint; preserved R5 cut-outs, with permitted pale regular copies.\n'+'\n'.join('Input: '+str(p.relative_to(W)) for p in paths)+'\n')
    sheet=SPEC[tile]['sheet']; npth=R/f'notes/{sheet}.json';n=read(npth,{});t=n['tiles'][tile]
    pick='Muster Line 4-state plan-coordinate plate, 96.4 px/L (squash 1). In reading order: lock, filled at 1.2 s, mid-march, far-wall fade. Round 5 art originals unchanged: battle pose strip is not composited into this plate. Roster sizes 0.55 L Fodder, 0.70 L Light, 1.05 L for 1.4x Heavy; the sole aisle follows the mounted knight.'
    n['workingPicks'].append(f'{tile}: {pick}');n['passedIn'].append(f'{pic}: '+' | '.join(str(p.relative_to(W)) for p in paths)); t['visibleExtras']=extra+['one mounted knight called for by entry']
    t['extra'].append(dict(pic=pic,what=pick));t['restsOn'].append('FX13-1_m1_c shown as wall paint reference')
    if tile=='AT163-2':
        t['restsOn'].append('EN119-2 take 1, accepted Drowned Bell-Captain cut-out')
        t['restsOn'].extend(['AT163-2_m1 take 2, terminal better take: 225 legacy danger-window px in protected body/prop/shadow overlap.','AT163-2_m2 take 2, terminal better take: 6 legacy danger-window px in protected body/prop/shadow overlap.','AT163-2_m3 take 2, passed lossless join.'])
        t['moments'][0]['time']='Tell 1.20 s';t['moments'][1]['time']='Strike, line release'
    if tile=='AT169-2':
        t['restsOn'].append('EN125-2 take 2, desk passed before landing; exact clean supplied by knight_builder_b.')
        t['restsOn'].extend(['AT169-2 m1 take 2 terminal better: 448 inherited danger-window px remain in protected overlap, untouched.',
                           'AT169-2 m3 take 2, desk passed lossless JOIN.'])
    end=proof['states'][3]; t['inherited-danger-share']=f"State 4: KN1-1 kept unchanged ({end['state4_rider_own_danger_px']} inherited pixels at 96 px rider height); named floor kept unchanged ({end['inherited_floor_danger_px']} inherited in-window pixels). Measured on active and flattened plate mark/guards after these exclusions: zero. Root working pick for Project Planner."
    for m in t['moments']:
        if m['k'] in ('1','2') and 'Mark and row: see plate' not in m['time']:m['time']+='; Mark and row: see plate'
    npth.write_text(json.dumps(n,indent=2)+'\n')
    p=R/f'tests/{tile}.json';q=read(p,{});en=next(j for j in SPEC[tile]['entries'] if j['way']=='by code');e=E[en['idx']]
    q['entries']=[z for z in q['entries'] if z['n']!=en['n']]+[dict(n=en['n'],way='by code',follows=e['follows'],pics=[pic+'_t1'],
        code=[dict(what='Measure period bands, aisle, ring, walls and guards in plate',tool='r6/code/hb_w4_plate.py',command=cmd+' --preview',
                   value=proof,limit=e['test']+' State 4 under root ruling: the artist does not recolour or drop inherited KN1-1 or the bare floor; exclude only those named pixels on flattened plate, and the mark/guards still measure zero.',**{'pass':bool(ok and not proof['states'][2]['visible_danger_behind_row_px'] and not end['state4_flattened_danger_excluding_inherited_px'])})],
        reviewer=['No guard carries the danger colour or an elite rim.'],build=[],note=pick)]
    p.write_text(json.dumps(q,indent=2)+'\n')
    print(pic+'_t1')

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('tile',choices=CONFIG);a.add_argument('--preview',action='store_true');p=a.parse_args();run(p.tile,p.preview)
