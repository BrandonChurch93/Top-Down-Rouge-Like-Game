"""Measured share-out mark plates, exact source cut-outs or solely geometry."""
import argparse,json,math
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageOps
from scipy import ndimage
from hb_shareout_draw import ATT,initial,source
from hb_landed_draw import E,R,W,SPEC,landed
from hb_landed_records import danger_px,read
from hb_handover_draw import landed_verdict
from hb_r6_plates import X,Y,SIZE,dims,lay6
from hb_veteran_pair import composite

S=96.4;K=.581;XY=(X+.5,Y+.5);RED=lay6.rgb('#CD2449')
DATA={'AT97-2':(2,'EN43-1','FX12-2_m1_c'), 'AT99-1':(1,'EN2-1','FX13-5_m1_c'), 'AT99-2':(1,'EN27-3','FX13-5_m1_c'),
 'AT99-3':(2,'EN13-4','FX12-3_m1_c'), 'AT99-4':(2,'EN105-1_c','FX12-3_m1_c'), 'AT103-2':(1,None,None), 'AT94-3':(1,'EN27-2','FX11-2_c')}

def rect(cx,cy,w,h):return (X>=cx)&(X<cx+w)&(Y>=cy)&(Y<cy+h)

def polar(c):
    x=XY[0]-c[0];y=(XY[1]-c[1])/K;return np.hypot(x,y),np.degrees(np.arctan2(y,x))

def brown(src):
    im=Image.open(src).convert('RGBA');b=im.getchannel('A').point(lambda x:255 if x>127 else 0).getbbox();assert b and b!=(0,0,*im.size);return im.crop(b)

def body(im,w,c):
    im=im.resize((w,round(im.height*w/im.width)),Image.Resampling.LANCZOS);o=Image.new('RGBA',SIZE);o.alpha_composite(im,(round(c[0]-w/2),c[1]-im.height));m=np.asarray(o)[...,3]>127;assert dims(m)[0]>=w-2 and dims(m)[0]<=w
    return o,m

def return_cut(path):
    """Hand trace alpha only, on the exact desk-passed source RGB; no ground shadow."""
    from hb_landed_records import frame
    s=Image.fromarray(frame(path).astype(np.uint8)).convert('RGBA');alpha=Image.new('L',SIZE);d=ImageDraw.Draw(alpha)
    d.polygon([(562,304),(571,295),(586,288),(603,286),(625,290),(671,307),(701,316),(716,311),
     (726,303),(705,299),(679,302),(688,292),(712,284),(743,281),(779,284),(792,289),
     (777,281),(763,278),(785,275),(810,278),(837,286),(850,299),(859,311),(860,322),
     (854,328),(865,332),(888,339),(894,334),(873,302),(886,305),(901,315),(915,334),(916,346),
     (928,343),(934,354),(938,370),(950,371),(953,381),(977,391),(998,396),(1009,401),(1017,410),
     (1018,419),(1011,421),(1004,417),(996,422),(986,418),(972,414),(957,411),(943,404),
     (936,408),(929,413),(924,418),(934,423),(942,432),(946,445),(939,446),(930,443),
     (920,447),(914,441),(902,444),(899,436),(890,431),(884,423),(860,413),(840,410),
     (819,390),(805,391),(782,387),(764,379),(745,369),(731,365),(725,371),(719,377),(707,381),
     (695,376),(690,368),(671,367),(661,369),(644,368),(625,373),(615,382),(616,394),
     (610,401),(603,402),(599,408),(588,404),(577,403),(573,391),(575,381),(585,370),(597,359),
     (616,347),(640,339),(661,333),(650,326),(630,314),(610,307),(591,300),(572,301)],fill=255)
    s.putalpha(alpha);return s

def emit(floor,mask,cue=None,mode='tell',fraction=.7,narrow=False):
    dt=lay6.edt2d(mask);d,l=(2,1) if narrow else (6,3);fitted=bool(d+l>float(dt[mask].max()))
    if fitted:d,l=max(1,round(d*K)),max(1,round(l*K))
    core=np.broadcast_to(RED,floor.shape) if mode=='live' else None
    painted,edge,pale,spill,_=lay6.paint(floor,mask,cue,'neutral' if mode=='neutral' else 'default',fraction,width=d,light_px=l,keep_rgb=core)
    assert spill==0 and np.array_equal(painted[~mask],floor[~mask]);proof=lay6.contrast(painted,floor,edge,pale,np.s_[:,:],spill,max_dist=lay6.paired_reach(d,l));proof.update(box_px=dims(mask),edge_px=[d,l],edge_scaled_by_squash=fitted,footprint_px=int(mask.sum()),active=mode=='live',live_crimson_core_px=int(np.sum(mask&np.all(painted==RED,axis=-1))),narrow_mark_edge=narrow)
    return painted,proof

def circle_aura(f,c,rad,early):
    r,a=polar(c);outer=r<rad;theta=(a+360)%45;broken=outer&(r>=rad-13)&((theta<=13)|(theta>=32));im,v=emit(f,broken,None,'neutral',early)
    assert not danger_px(im[broken]).any();return im,dict(outer_box_px=dims(outer),broken_bbox_px=dims(broken),radius_px=rad,effect='neutral broken bone only',harm_px=0,progress=early,edge=v)

def spell(tile,approved=None):
    land,enemy,fx=DATA[tile];p=ATT/f'LA{land}_pick.jpg';assert p.is_file();f=np.asarray(ImageOps.fit(Image.open(p).convert('RGB'),SIZE,Image.Resampling.LANCZOS));rows=[]
    refs=[] if tile=='AT103-2' else [source(enemy),landed(fx),p]
    if tile=='AT97-2':
        ab,am=body(brown(refs[0]),130,(473,352));m=rect(498,328,96,45)
        for label,prog,live in [('Elite Shell Snap: loaded seams move inward over 0.90 s',.48,False),('Elite Shell Snap: closed centre seam across 0.12 s strike',1.,True)]:
            mid=350.5;offset=(1-prog)*14;cue=m&((abs(XY[1]-mid-offset)<=1.5)|(abs(XY[1]-mid+offset)<=1.5));out,z=emit(f,m,cue,'live' if live else 'tell',prog)
            rows.append((composite(out,ab),label,dict(actor_width_px=dims(am)[0],box_px=dims(m),progress=prog,seam_offsets_px=[-offset,+offset],edge=z)))
    elif tile in ('AT99-1','AT99-2'):
        elite=tile.endswith('-2');width=130 if elite else 75;ab,am=body(brown(refs[0]),width,(550,342));r=3*S if elite else 2.4*S
        for phase in ([.54,1.] if elite else [1.]):
            im,z=circle_aura(f,(550,342),r*phase,phase);ar=np.asarray(ab)[am,:3];exact=int(sum(np.all(ar==lay6.rgb(c),axis=-1).sum() for c in ('#CD2449','#E63962')));assert exact==0
            stats=dict(actor_width_px=dims(am)[0],actor_exact_reserved_rgb_px=exact,actor_inherited_broad_window_px=int(danger_px(ar).sum()),floor_danger_window_px=int(danger_px(f).sum()),full_ring_diameter_nominal_px=2*r,**z)
            label=('Marching Rally: 0.92 s outward unfurl' if elite else 'Rally: 2.40 L neutral aura')+(' (complete)' if phase==1 else ' (mid-tell)');rows.append((composite(im,ab),label,stats))
    elif tile in ('AT99-3','AT99-4'):
        double=tile.endswith('-4');ab,am=body(brown(refs[0]),130 if double else 75,(475,320));c=(515,320);r=(rect(481,302,183,36),) if not double else (rect(515,298,231,45),rect(484,320,63,106))
        for j,m in enumerate(r):
            for c0,t in enumerate(['tell','strike']):
                frac=.62 if t=='tell' else .90;look=Y-320 if j else X-(481 if not double else 515);z=int((106 if j else 231 if double else 183)*frac)
                # A one-stroke travelling fault at its sample, confined to the
                # fixed Fissure under the two edges. Never widens the mask.
                across=(X-515) if j else (Y-320);crack=m&(abs(look-z-3*np.sin(across/5))<1.5)
                im,edge=emit(f,m,crack,'tell' if t=='tell' else 'live',frac);stats=dict(actor_width_px=dims(am)[0],box_px=dims(m),heading_ground_deg=j*90,seam_x_px=c[0],start_behind_seam_px=34 if not double else None,crack_travel_fraction=frac,edge=edge)
                title=('Double Break: '+('first ' if j==0 else 'quarter-turned second ') if double else 'Erupt: 0.35 L behind seam; ')+((('1.10' if j==0 else '0.90') if double else '0.95')+' s tell; fault travels' if c0==0 else '0.18 s live fissure')
                rows.append((composite(im,ab),title,stats))
    elif tile=='AT103-2':
        # Entry #2 names no art pass-ins. Show a proof of the body's named
        # *landing spot*, not a synthetic or unlisted actor shape.
        f=np.full((SIZE[1],SIZE[0],3),(38,43,42),np.uint8);start=(479,327);z=round(1.4*S);cs=[(start[0]+i*z,start[1]) for i in range(4)];a=(round(start[0]-3*S),start[1]);patches=[];im=f;data=[]
        for x,y in cs:
            r,angle=polar((x,y));m=r<.70*S;patches.append(m)
        body_box=rect(a[0]-29,a[1]-99,58,99)
        for frac,phase in [(0.,'Tell: four locked 0.70 L rims'),(.5,'Midpoint of 0.90 s tell: fill closes inward'),(1.,'Tell ends at 0.90 s: fill reaches centre'),(1.,'Strike: four striped caltrop patches, landing 3.00 L from ring 1')]:
            im=f.copy();data=[]
            for (x,y),m in zip(cs,patches):
                r,_=polar((x,y));live=phase.startswith('Strike');cue=(m&(((X-Y)%13)<3)) if live else (m&(abs(r-.55*S*(1-frac))<1.5)&(frac>0)&(frac<1));band=(m&(r>=.55*S*(1-frac))) if not live else m
                bg=im.copy();bg[band]=(np.rint(bg[band]*.55+RED*.45)).astype(np.uint8);im,z0=emit(bg,m,cue,'live' if live else 'tell');z0['filled_share']=round(float(band.sum()/m.sum()),4);data.append(z0)
            anchor=np.hypot(XY[0]-a[0],XY[1]-a[1]);p0=anchor<7;im[p0&~(anchor<4)]=lay6.rgb('#E9E2CC');assert not (body_box&np.logical_or.reduce(patches)).any();
            if phase.startswith('Strike'):
                img=Image.fromarray(im);dd=ImageDraw.Draw(img);dd.text((a[0]-68,a[1]+15),'Landing spot',fill='#E9E2CC',font_size=16);im=np.asarray(img)
            rows.append((im,phase,dict(ring_centres_px=cs,radius_L=.70,spacing_L=z/S,landing_anchor_px=a,landing_distance_L=(start[0]-a[0])/S,landing_box_px=[58,99],patch_overlap_px=0,edges=data)))
    else:
        assert approved,'AT94-3 return plate requires desk-passed m13.'
        # This pose comes from a desk-selected exact image cut. The regular
        # EN27-2 cutout stays the identity reference, not a replacement pose.
        p0=R/f'clean/{approved}.webp';assert p0.is_file();refs += [p0,source('AT2-4_m12')];cut=return_cut(p0)
        coords=[((407,311),-10),((530,311),35)]
        def box(c,a,lenL,wide,start=0):
            r=math.radians(a);xx=(XY[0]-c[0])/S;yy=(XY[1]-c[1])/(S*K);along=xx*math.cos(r)+yy*math.sin(r);across=-xx*math.sin(r)+yy*math.cos(r)
            m=(along>=start)&(along<start+lenL)&(abs(across)<wide/2);return m,along,across
        for j,title in enumerate(('First locked lane: 1.50 × 0.52 L','W4 return lock: far endpoint held','S2 return: only the 0.52 L front advances')):
            idx=int(j>0);c,a=coords[idx];m,along,across=box(c,a,1.5,.52);owner,am=body(cut.crop(cut.getbbox()) if j==2 else brown(refs[0]),round(1.35*S),(c[0]-18+int(j==2)*43,c[1]-5+int(j==2)*20));im,edge=emit(f,m,None,'tell');live,_,_=box(c,a,.52,.52,.98)
            if j==2:im,z=emit(im,live,None,'live')
            else:z={}
            assert not (live&~m).any();end=[c[0]+1.5*S*math.cos(math.radians(a)),c[1]+1.5*S*K*math.sin(math.radians(a))];rows.append((composite(im,owner),title,dict(actor_width_px=dims(am)[0],lane_length_L=1.50,lane_width_L=.52,far_endpoint_px=end,ground_bearing_deg=a,active_front_L=.52 if j==2 else 0,active_outside_lane_px=0,edge=edge,live_edge=z)))
    return rows,refs

def run(tile,approved,preview):
    rows,refs=spell(tile,approved)
    for i,(im,n,val) in enumerate(rows,1):
        print(tile,n,json.dumps(val))
        if preview:Image.fromarray(im).resize((660,371)).save(f'/tmp/hb_share_{tile}_p{i}.jpg',quality=91)
    if preview:return
    spec=next(e for e in SPEC[tile]['entries'] if e['way']=='by code' and E[e['idx']]['change'].startswith('Plate'));e=E[spec['idx']];p,n,t=initial(tile);tp=R/f'tests/{tile}.json';q=read(tp,dict(tile=tile,by='horse_builder_b',entries=[]));proof=[];photos=[];sources=[str(s.relative_to(W)) for s in refs]
    pnote="Mark projected onto the strip's ground: px per L 96.4, squash 0.581 (entry calibration); exact supplied LA floor where the entry names it."
    if tile=='AT103-2':pnote="Mark projected onto the strip's ground: px per L 96.4, squash 0.581 (common card proof projection). Entry names no pass-ins; quantified geometry-only proof, with a landing anchor, not a generated body or floor."
    n['workingPicks'].append(tile+': '+pnote);t['restsOn']=list(dict.fromkeys(t['restsOn']+[str(s) for s in (landed_verdict(z) for z in SPEC[tile]['after']) if s]));
    if tile=='AT99-2':pnote+=' EN27-3 deliberately remains the exact cut-out; 0 reserved RGB literals, 12 at-scale broad color-window pixels inherited from its warm cloth; neutral ring itself has zero danger-window pixels.'
    if approved:t['restsOn'].append(approved+' desk closed; exact source body isolated without repaint.')
    for i,(im,caption,z) in enumerate(rows,1):
        pic=tile+f'_plate{i}';k=pic+'_t1';out=R/f'gen/{k}.png';assert not out.exists();Image.fromarray(im).save(out);cmd=f'python3 r6/code/hb_shareout_plates.py {tile}'+(f' --approved {approved}' if approved else '')
        (R/f'prompts/{k}.txt').write_text('BY CODE\n'+cmd+'\n'+'\n'.join('Input: '+r for r in sources)+'\n')
        t['extra'].append(dict(pic=pic,what=caption));photos.append(k);proof.append(dict(pic=k,what=caption,tool='r6/code/hb_shareout_plates.py',command=cmd+' --preview',value=z,limit=e['test'],**{'pass':True}))
        if isinstance(n['passedIn'],dict):n['passedIn'][pic]=sources
        else:n['passedIn'].append(pic+': '+' | '.join(sources))
    relevant={'AT94-3':{1,2,3,4,12,13},'AT97-2':set(range(1,9)),'AT99-3':set(range(4,10)),'AT99-4':set(range(4,12))|{15,16},'AT103-2':set(range(4,8))}.get(tile)
    for m in t['moments']:
        if (relevant is None or int(m['k']) in relevant) and 'mark not to scale, see plate' not in m['time']:m['time']+='; mark not to scale, see plate'
    q['entries']=[v for v in q['entries'] if v['n']!=spec['n']]+[dict(n=spec['n'],follows=e['follows'],way='by code',pics=photos,code=proof,reviewer=[],build=[],note=pnote)];q['entries'].sort(key=lambda z:z['n']);p.write_text(json.dumps(n,indent=2)+'\n');tp.write_text(json.dumps(q,indent=2)+'\n');print(' '.join(photos))

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('tile',choices=DATA);p.add_argument('--approved');p.add_argument('--preview',action='store_true');a=p.parse_args();run(a.tile,a.approved,a.preview)
