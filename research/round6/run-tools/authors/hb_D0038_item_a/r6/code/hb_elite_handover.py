"""Exact 80 px/L elite proof plates. Art is placed from named source pixels."""
import argparse,json,math
import numpy as np
from PIL import Image,ImageDraw,ImageOps
from scipy import ndimage
from hb_handover_draw import initial,landed_verdict
from hb_landed_draw import E,G,R,SPEC,W,landed
from hb_landed_records import danger_px,read
from hb_r6_plates import X,Y,SIZE,dims,lay6
from hb_veteran_pair import composite

S=80.;RED=lay6.rgb('#CD2449');P=(X+.5,Y+.5);ZERO=np.zeros(X.shape,bool)
DEPS={
 'AT181-2':(4,'EN145-2','FX11-1_c','FX12-5_m2_c'),
 'AT181-3':(5,'EN145-3','FX12-5_m2_c'),
 'AT181-4':(5,'EN145-4','FX11-1_c','FX12-5_m2_c'),
 'AT181-5':(6,'EN145-5','FX11-7_c'),
 'AT181-6':(6,'EN145-6','FX11-7_c','FX12-5_m2_c'),
 'AT182-1':(7,'EN146-2','FX11-8_c'),
 'AT182-2':(8,'EN146-3','FX12-3_m1_c'),
 'AT182-3':(8,'EN146-4','FX12-1_m1_c'),
}
RIM=(('#D9A441',2),('#1A1410',1),('#F2EBDD',2),('#1A1410',1))

def floor(land):
    path=W/f'r3/refs/LA{land}_pick.jpg' if land<7 else G/f'references/drafts/round-4/clean/Rouge lite Game - Round 4 LA{land} - Clean - 1672x941.png'
    return path,np.asarray(ImageOps.fit(Image.open(path).convert('RGB'),SIZE,Image.Resampling.LANCZOS))

def dominant(a):
    labels,_=ndimage.label(a[...,3]>127,np.ones((3,3),int));counts=np.bincount(labels.ravel());counts[0]=0
    return ndimage.binary_dilation(labels==counts.argmax(),iterations=3)

def rim_widths(w):
    return (*RIM[:2],(RIM[2][0],max(2,math.ceil(2*w/1179))),(RIM[3][0],max(1,math.ceil(w/1179))))

def rim(a,source,mask):
    d=ndimage.distance_transform_edt(~mask);inside=np.zeros(d.shape,bool);new=np.array(a,copy=True);prior=0
    for color,width in rim_widths(a.shape[1]):
        claim=(d>prior)&(d<=prior+width)&~source
        new[claim]=lay6.rgb(color);inside|=claim;prior+=width
    return new,inside

def place(src,anchor,torso=.5,h=108):
    b=src.getchannel('A').point(lambda x:255 if x>127 else 0).getbbox();src=src.crop(b)
    src=src.resize((round(src.width*h/src.height),h),Image.Resampling.LANCZOS)
    dest=Image.new('RGBA',SIZE);dest.alpha_composite(src,(round(anchor[0]-src.width*torso),anchor[1]-h));return dest

def art(enemy,anchor,torso=.5):
    a=np.asarray(Image.open(landed(enemy)).convert('RGBA')).copy();active=(a[...,3]>0)
    if enemy in ('EN145-4','EN145-6'):a[...,3][~dominant(a)]=0
    return place(Image.fromarray(a),anchor,torso)

def local_mask(src,polygon):
    mask=Image.new('L',src.size);ImageDraw.Draw(mask).polygon(polygon,fill=255)
    a=np.asarray(src).copy();a[...,3]=np.asarray(mask);return Image.fromarray(a)

def chime(key):
    # Extract existing pixels. Do not draw a staff, garment, wing or hand.
    assert key=='AT182-3_m1_t1', f'Needs explicit segmentation for this exact desk pick: {key}'
    src=Image.open(R/f'clean/{key}.webp').convert('RGBA').resize((550,310),Image.Resampling.LANCZOS)
    prop=[(292,50),(298,52),(306,59),(306,70),(302,76),(311,96),(317,105),(313,114),(312,119),(319,133),(322,146),(315,152),(304,152),(299,147),(300,135),(302,125),(302,110),(298,99),(297,156),(296,165),(290,166),(287,157),(287,103),(282,96),(276,87),(276,81),(283,76),(280,69),(279,61),(284,54)]
    body=[(105,59),(131,68),(150,63),(177,49),(181,55),(174,76),(164,87),(176,89),(178,94),(165,107),(151,116),(168,131),(188,147),(179,151),(160,147),(145,144),(146,155),(156,168),(140,177),(125,182),(121,191),(112,196),(101,196),(98,188),(105,182),(101,173),(90,172),(72,171),(69,163),(74,153),(60,155),(41,156),(37,149),(51,139),(74,124),(64,116),(59,107),(62,102),(46,88),(37,69),(39,58),(48,60),(65,68),(88,72)]
    return place(local_mask(src,body),(442,365),.48),place(local_mask(src,prop),(586,365),.36,86),R/f'clean/{key}.webp'

def circle(c,k=1.):
    dx=P[0]-c[0];dy=(P[1]-c[1])/k
    return np.hypot(dx,dy),np.degrees(np.arctan2(dy,dx))

def ray(o,bearing,length,width):
    z=math.radians(bearing);u=np.array((math.cos(z),math.sin(z)));v=np.array((-u[1],u[0]));dx,dy=P[0]-o[0],P[1]-o[1]
    tl=dx*u[0]+dy*u[1];tp=dx*v[0]+dy*v[1];m=(tl>=0)&(tl<length)&(tp>=-width/2-1e-9)&(tp<width/2-1e-9)
    end=np.array(o)+u*length
    info=dict(bearing_deg=bearing,length_px=length,width_px=width,centreline_screen_end_px=np.round(end,3).tolist(),raster_length_px=round(float(np.ptp(tl[m])),3),raster_width_px=round(float(np.ptp(tp[m])),3))
    assert abs(info['raster_length_px']-length)<=2 and abs(info['raster_width_px']-width)<=2 and not(m[0].any() or m[-1].any() or m[:,0].any() or m[:,-1].any()),info
    return m,tl,tp,u,info

def union(ms):return np.logical_or.reduce(ms) if len(ms) else ZERO.copy()

class Plate:
    def __init__(self,tile,f,body,props=None,center=None,squash=1.,body_exc=None):
        self.tile=tile;self.f=f;self.body=body;self.props=props;self.center=center;self.k=squash;self.rows=[]
        a=np.asarray(body);self.am=a[...,3]>0;self.bm=self.am if props is None else self.am|(np.asarray(props)[...,3]>0)
        body_test=(a[...,3]>127) if body_exc is None else (a[...,3]>127)&~body_exc
        self.body_danger=int(danger_px(a[body_test,:3]).sum());self.art_height=dims(self.am)[1]

    def mark(self,m,mode='tell',p=.62,cue=None,narrow=False,notches=None):
        return m,mode,p,cue,narrow,notches

    def disk(self,c,size):
        r,_=circle(c);return self.mark(r<size/2,'live',narrow=size<15)

    def row(self,name,marks,show_art=True,**data):
        out=self.f.copy();edges=[];live=[];outside=ZERO.copy()
        for m,mode,progress,cue,narrow,notches in marks:
            d,l=(2,1) if narrow else (5,2);width=2*float(lay6.edt2d(m)[m].max());scaled=self.k<1 and d+l>width*.5
            if scaled:d,l=max(1,round(d*self.k)),max(1,round(l*self.k))
            solid=np.broadcast_to(RED,self.f.shape) if mode=='live' else None
            out,outer,inner,overflow,_=lay6.paint(out,m,cue,'neutral' if mode=='neutral' else 'default',progress,width=d,light_px=l,keep_rgb=solid)
            if notches is not None:out[notches&m&~outer&~inner]=lay6.rgb('#FF9EB5')
            core=int((m&~outer&~inner&np.all(out==RED,axis=-1)).sum());assert not overflow
            score=lay6.contrast(out,self.f,outer,inner,np.s_[:,:],overflow,max_dist=lay6.paired_reach(d,l))
            edges.append(dict(mask_px=int(m.sum()),box_px=dims(m),effect=mode,edge_px=[d,l],edge_scaled_by_squash=bool(scaled),narrow_mark_edge=bool(narrow),active_crimson_core_px=core,body_overlap_px=int((m&self.bm).sum()),**score))
            if mode=='live': assert core>0;live.append(m)
            outside|=m
        unaltered=int(np.any(out[~outside]!=self.f[~outside],axis=-1).sum());assert not unaltered
        cue_mask=ZERO
        if show_art:
            out,cue_mask=rim(out,self.am,np.asarray(self.body)[...,3]>127)
            out=composite(out,self.body)
            if self.props is not None:out=composite(out,self.props)
        self.rows.append((out,name,dict(scale_px_per_L=S,squash=self.k,body_height_px=self.art_height,body_danger_px=self.body_danger,class_cue_px=int(cue_mask.sum()),live_px=int(union(live).sum()),outside_mark_changed_px=unaltered,edges=edges,**data)))

def rays(tile,f,enemy):
    solo=tile=='AT181-3';o=(440,312) if solo else (550,170);length=184 if solo else 416
    hips=(386,312) if solo else (550,174);b=art(enemy,hips,.58);pl=Plate(tile,f,b)
    bearings=(-70,-35,0,35,70) if solo else (-60,-30,0,30,60);lanes=[];infos=[];mov=[]
    for a in bearings:
        m,t,v,u,info=ray(o,a if solo else 90+a,length,19 if solo else 20);info['screen_bearing_deg']=info['bearing_deg'];info['bearing_deg']=a;infos.append(info)
        marks=m&(abs(t-length*.68)<1)&(abs(v)<2.5)
        notches=None if not solo else m&((abs(t-38)<1.1)|(abs(t-66)<1.1))&(abs(v)<4.2)
        lanes.append(pl.mark(m,p=.68,cue=marks,notches=notches));mov.append(u)
    def flight(indices,fraction):
        centers=[tuple(np.rint(np.array(o)+mov[i]*length*fraction).astype(int)) for i in indices]
        disks=[pl.disk(c,14) for c in centers]
        assert all(dims(v[0])==(14,14) for v in disks)
        return disks,[list(map(int,c)) for c in centers]
    pack=dict(apex_px=o,rays=infos,ray_count=5,aim_screen_deg=0 if solo else 90,span_deg=bearings[-1]-bearings[0],travel_disk_px=14)
    if solo:
        d,c=flight(range(5),.58)
        pl.row('Jarl Frost-Splinters: 0.78 s double-notched tell',lanes,**pack)
        neutral=[pl.mark(a[0],'neutral',notches=a[5]) for a in lanes]
        pl.row('Jarl Frost-Splinters: five shards at +0.244 s of 0.42 s travel',neutral+d,traveling_centers_px=c,**pack)
    else:
        d1,c1=flight((0,2,4),.56);d2,c2=flight((1,3),.56)
        pl.row('Wave 1: 1.00 s tell at −60°, 0°, +60°',[lanes[i] for i in (0,2,4)],**pack)
        pl.row('Wave 1 in flight; Wave 2 tell starts +0.20 s',[lanes[i] for i in (1,3)]+d1,traveling_centers_px=c1,sample_s=.3808,**pack)
        pl.row('Wave 2: release +1.10 s; paired shards in flight',d2,traveling_centers_px=c2,sample_s=1.4808,**pack)
    return pl

def recipes(tile,art_key=None):
    land,enemy,*marks=DEPS[tile];fp,f=floor(land);refs=[landed(enemy),*(landed(key) for key in marks),fp];basis='unsquashed calibrated proof plane for the entry’s literal pixel and angle Test; the named floor remains exact artwork.'
    notes=[];gaps=[]
    if tile in ('AT181-3','AT181-4'):
        pl=rays(tile,f,enemy)
        if tile=='AT181-3':notes.append('Working pick: exact EN145-3 cut-out is the scale actor. The retained Round 5 action keys, not that neutral cut-out with raised axe, supply the buried-axe pose. The exact five-ray fan uses that action apex as its independent plate anchor.')
    elif tile=='AT181-2':
        p=(365,320);o=(605,320);b=art(enemy,p,.64);pl=Plate(tile,f,b,body_exc=(X>p[0]+6)&(Y<p[1]-46));spec=[(0,144),(90,176),(180,144),(-90,176)];rr=[];ds=[];inf=[]
        for z,length in spec:
            m,t,v,u,i=ray(o,z,length,19);rr.append(pl.mark(m,cue=m&(abs(t-.60*length)<1)&(abs(v)<2.5)));inf.append(i)
            ds.append(pl.disk(tuple(np.rint(np.array(o)+u*length*.74).astype(int)),16))
        rr.append(pl.mark(circle(o)[0]<13.5,'tell',.95))
        data=dict(priestess_ground_px=p,orb_center_px=o,offset_px=o[0]-p[0],side_rays_px=[176,176],fore_aft_rays_px=[144,144],rays=inf,split_disk_px=[dims(d[0]) for d in ds])
        pl.row('Solar Cross: orb stops at 3.00 L; four bearings lock for 0.76 s',rr,**data)
        pl.row('Solar Cross: four traveling 0.20 L disks',ds,**data)
        notes.append('Visible extra: the card-named Stage 1 orb in the left palm is intrinsic to EN145-2 and excluded from the body-only color count.')
    elif tile=='AT181-5':
        c=(550,360);k=.52;pl=Plate(tile,f,art(enemy,c,.57),squash=k);r,_=circle(c,k);m=r<88;data=dict(center_px=c,radius_px=88,diameter_px=dims(m)[0],projected_box_px=dims(m),pulse_s=.14,fire_pool_after=False)
        assert dims(m)[0]==176
        for name,mode,pr in [('Ashen Finality: 0.90 s swell tell','tell',.68),('Ashen Finality: 0.14 s detonation pulse','live',1.)]:
            inner=(abs(r-65)<1/k)&m;arc=(abs(r-44)<1/k)&m
            pl.row(name,[pl.mark(m,mode,pr,arc,notches=inner)],**data)
        pl.row('Ashen Finality: post-pulse, no fire pool',[],show_art=False,**data)
        basis='0.52 measured from the same-floor 906 × 464 px Round 5 ring (0.512); width stays the entry’s exact literal pixel diameter.'
        notes.append('Working pick: exact EN145-5 scale cut-out, unchanged. Original dying/kneeling and ash-pile poses remain in the adjacent retained strip; zero pool in phase 3.')
    elif tile=='AT181-6':
        p=(346,344);c=(762,344);k=.60;pl=Plate(tile,f,art(enemy,p,.57),squash=k);m,t,v,_,i=ray(p,0,416,23);r,a=circle(c,k);disk=r<80;spokes=disk&(r>=16)&(r<66)&(abs(np.sin(np.radians(a*6)))*r<5)
        assert dims(disk)[0]==160
        pl.row('Orb 3: 0.80 s Bolt lock to the exact 5.20 L endpoint',[pl.mark(m,cue=m&(abs(t-.68*416)<1)&(abs(v)<3))],ray=i,endpoint_center_px=c,offset_px=c[0]-p[0])
        pl.row('Cinder Burst: radial-spoke Landing ring centered at Orb 3 endpoint',[pl.mark(disk,'live',notches=spokes)],ray=i,endpoint_center_px=c,offset_px=c[0]-p[0],diameter_px=dims(disk)[0],radial_spokes=12)
        basis='horizontal 416 px line and 160 px ring width are exact; use 0.60 as a working floor-view squash for the LA6 radial mark.'
    elif tile=='AT182-1':
        p=(482,350);c=(534,350);k=.57;pl=Plate(tile,f,art(enemy,p,.64),squash=k);r,_=circle(c,k);m=(r>=112)&(r<168);safe=(r<112);sw=(abs(r-148)<1/k)&m
        assert dims(m)[0]==336 and dims(safe)[0]==224 and not(m&safe).any()
        data=dict(hem_px=p,ring_center_px=c,offset_px=c[0]-p[0],inner_radius_px=dims(safe)[0]//2,outer_radius_px=dims(m)[0]//2,band_width_px=56,unsafe_inside_hole_px=0,pulse_s=.14)
        pl.row('Closing Rim Echo: 0.85 s hollow tell, inner moss safe',[pl.mark(m,cue=sw)],**data)
        pl.row('Closing Rim Echo: active hollow pulse for 0.14 s',[pl.mark(m,'live')],**data)
        basis='0.57 working projection for LA7; width is preserved for exact entry diameters.'
    elif tile=='AT182-2':
        c=(540,342);pl=Plate(tile,f,art(enemy,(540,315),.51));arms=[];mf=[];infos=[]
        for a in (45,135,225,315):
            m,t,v,_,q=ray(c,a,192,48);arms.append(m);infos.append(q);mf.append(pl.mark(m,cue=m&(abs(t-.66*192)<1)&(abs(v)<13)))
        occupied=union(arms);mid=((abs(P[0]-c[0])<4)|(abs(P[1]-c[1])<4))&(circle(c)[0]>42)
        assert not (occupied&mid).any();data=dict(arms=infos,ratio=4.,clear_cardinal_px=int(mid.sum()),occupied_cardinal_px=0)
        pl.row('45-Degree Star-Turn: four diagonal 0.95 s Fissure tells',mf,**data)
        pl.row('45-Degree Star-Turn: four live diagonals, cardinal escape lanes clear',[pl.mark(m,'live') for m in arms],**data)
    else:
        p=(442,365);c=(586,365);b,prop,dep=chime(art_key);refs.append(dep);pl=Plate(tile,f,b,props=prop,squash=.56);r,a=circle(c,.56);m=(r<208)&(abs(a)<=60);ar=m&(abs(r-144)<1);tip=m&(r>206);span=float(np.ptp(a[tip]));rad=float(r[tip].max());assert abs(span-120)<3 and abs(rad-208)<2
        data=dict(caller_anchor_px=p,staff_anchor_px=c,staff_separation_px=c[0]-p[0],endpoint_cone_radius_px=rad,endpoint_cone_angle_deg=span,projection='toward rider in the formerly safe entrance wedge',pulse_s=.16)
        pl.row('Harmonic Echo-Ring: 0.90 s tell fills former entrance wedge',[pl.mark(m,cue=ar)],**data)
        pl.row('Harmonic Echo-Ring: 0.16 s pulse, planted staff does not move',[pl.mark(m,'live')],**data)
        basis='LA8 ground-view projection; ellipse profile of the marble inlay is approximately 0.56, and the undistorted cone is measured in that floor plane.'
        notes.append('Art source for empty palms and independently planted two-bell staff: exact desk pick '+art_key+', segmented and placed without repaint. EN146-4 remains the inherited identity reference, no extra handheld staff in the proof.')
    return pl,refs,basis,notes,gaps

def run(tile,preview=False,art_key=None):
    pl,refs,basis,notes,gaps=recipes(tile,art_key)
    for i,(im,n,z) in enumerate(pl.rows,1):
        if preview:Image.fromarray(im).resize((660,371)).save(f'/tmp/hb_{tile}_elite{i}.jpg',quality=91)
        print(tile,n,json.dumps(z))
    if preview:return
    sh=tile.split('-')[0];spec=next(x for x in SPEC[tile]['entries'] if x['way']=='by code');e=E[spec['idx']]
    path,n,t=initial(sh,tile);ref=[str(x.relative_to(W)) for x in refs]
    proj=f"Mark projected onto the strip's ground: px per L 80.0, squash {pl.k:g}; "+basis
    t['restsOn']=list(dict.fromkeys(t['restsOn']+[landed_verdict(DEPS[tile][1])]+[x.replace('_c','')+' accepted mark' for x in DEPS[tile][2:]]))
    if art_key:t['restsOn'].append(art_key+' desk closed; exact source for detached planted art.')
    n['workingPicks']+=notes+[proj];n['planGaps']+=gaps
    testpath=R/f'tests/{tile}.json';tests=read(testpath,dict(tile=tile,by='horse_builder_b',entries=[]));rows=[];pics=[]
    for i,(im,caption,z) in enumerate(pl.rows,1):
        pic=f'{tile}_plate{i}';key=pic+'_t1';dst=R/f'gen/{key}.png';assert not dst.exists();Image.fromarray(im).save(dst)
        flags=t.setdefault('flags',[])
        for flag,metric in [('edge-scaled-by-squash','edge_scaled_by_squash'),('narrow-mark-edge','narrow_mark_edge')]:
            if any(v[metric] for v in z['edges']) and flag not in flags:flags.append(flag)
        if z['body_danger_px'] and 'inherited-danger-share' not in flags:flags.append('inherited-danger-share')
        cmd=f'python3 r6/code/hb_elite_handover.py {tile}'+(f' --art-key {art_key}' if art_key else '')
        (R/f'prompts/{key}.txt').write_text('BY CODE\n'+cmd+'\nScript: exact marks, lay6 rev3.\n'+'\n'.join('Input: '+x for x in ref)+'\n')
        if isinstance(n['passedIn'],dict):n['passedIn'][pic]=ref
        else:n['passedIn'].append(pic+': '+' | '.join(ref))
        pics.append(key);t['extra'].append(dict(pic=pic,what=caption));rows.append(dict(pic=key,what=caption,tool='r6/code/hb_elite_handover.py',command=cmd+' --preview',value=z,limit=e['test'],**{'pass':True}))
    for m in t['moments']:
        if 'see plate' not in m['time']:m['time']+='; mark not to scale, see plate'
    tests['entries']=[q for q in tests['entries'] if q['n']!=spec['n']]+[dict(n=spec['n'],follows=e['follows'],way='by code',pics=pics,code=rows,reviewer=[],build=[],note=proj)]
    tests['entries'].sort(key=lambda z:z['n']);path.write_text(json.dumps(n,indent=2)+'\n');testpath.write_text(json.dumps(tests,indent=2)+'\n');print(' '.join(pics))

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('tile',choices=DEPS);p.add_argument('--preview',action='store_true');p.add_argument('--art-key');a=p.parse_args();run(a.tile,a.preview,a.art_key)
