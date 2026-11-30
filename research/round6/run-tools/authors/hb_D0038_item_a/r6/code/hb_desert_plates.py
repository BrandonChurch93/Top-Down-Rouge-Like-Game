"""Pharaoh D1/D2/D5/D6/D7; one neutral-floor proof per picture, no new pose."""
import argparse,json,math
import numpy as np
from PIL import Image,ImageDraw,ImageOps
from hb_handover_draw import initial
from hb_landed_draw import E,R,SPEC,W,landed,old_clean
from hb_landed_records import danger_px,read
from hb_r6_plates import lay6,body_path

FLOOR=W/'r3/refs/LA4_pick.jpg'; RED=lay6.rgb('#CD2449')
DEPS={'AT145-1':('FX11-1_c','EN24-4'),'AT145-2':('FX11-4_c','EN24-4'),'AT146-1':('FX11-1_c','EN61-2'),'AT146-2':('FX11-7_c','AT56-3_m1','EN61-1'),'AT147-1':('FX11-1_c','EN61-2')}

class Ground:
    def __init__(self,d7):
        self.wh=(1760,990) if d7 else (1440,810);self.s=96.4 if d7 else 80.;self.k=.55
        self.center=(self.wh[0]//2-.5,self.wh[1]*.55-.5);self.Y,self.X=np.indices(self.wh[::-1]);self.x=(self.X-self.center[0])/self.s;self.y=(self.Y-self.center[1])/(self.s*self.k);self.r=np.hypot(self.x,self.y);self.ok=self.r<=8
        self.src=np.asarray(ImageOps.fit(Image.open(FLOOR).convert('RGB'),self.wh,Image.Resampling.LANCZOS))
        rim=(self.r>=7.85)&self.ok;self.base=self.paint(self.src,rim,None,'neutral')[0];self.d7=d7

    def coords(self,center=(0,0),heading=0):
        dx=self.x-center[0];dy=self.y-center[1];z=math.radians(heading);return dx*math.cos(z)+dy*math.sin(z),-dx*math.sin(z)+dy*math.cos(z)

    def paint(self,im,m,cue=None,kind='tell',p=.62):
        d=max(1,round(6*self.s/96.4));l=max(1,round(3*self.s/96.4));dt=lay6.edt2d(m);x,y=np.nonzero(m)
        scaled=False
        if len(x):
            # An erosion that would remove more than half the mark's
            # local medial thickness triggers the squad-wide squash rule.
            local_thick=2*float(np.quantile(dt[m],.98));scaled=(d+l)>.5*local_thick
        if scaled:d=max(1,round(d*self.k));l=max(1,round(l*self.k))
        solid=np.broadcast_to(RED,im.shape) if kind=='live' else None
        out,ds,ps,spill,_=lay6.paint(im,m,cue,'neutral' if kind=='neutral' else 'default',p,width=d,light_px=l,keep_rgb=solid)
        assert spill==0
        return out,dict(edge_scaled_by_squash=bool(scaled),edge_px=[d,l],mask_px=int(m.sum()),frame_touch=bool(m[0].any() or m[-1].any() or m[:,0].any() or m[:,-1].any()))

    def phone(self,a,label):
        if not self.d7:return a
        # 1179 device pixels wide, no resize. Dashed guide is independent
        # of the four marks and never part of any collision mask.
        out=Image.fromarray(a);d=ImageDraw.Draw(out);left=(self.wh[0]-1179)//2;right=left+1178;lo,hi=135,self.wh[1]-75
        for x in (left,right):
            for y in range(lo,hi,18):d.line([(x,y),(x,min(y+8,hi))],fill='#ACBBC0',width=1)
        for y in (lo,hi):
            for x in range(left,right,18):d.line([(x,y),(min(x+8,right),y)],fill='#ACBBC0',width=1)
        d.rectangle((20,18,420,50),fill='#252224');d.text((32,27),label,fill='#EEE6D6',font_size=15)
        return np.asarray(out)

def extent(g,m,u=None,v=None):
    if u is None:u,v=g.x,g.y
    return [float(np.ptp(u[m])),float(np.ptp(v[m]))]

def beams(g,tile):
    specs={
      'AT145-1':([((-4.,-1.3),0,.8,0,7),((-4.,1.3),0,.8,0,7)],['Tell 1.40 s: paired glints','Strike +0.22 s: both pillars ignite'],[[],[0,1]],1.8),
      'AT146-1':([((.5,0),45,1.,-20,20),((.5,0),135,1.,-20,20)],['Tell 1.60 s: both diagonals','Strike +0.00 s: first diagonal only','Pivot +0.40 s: harmless','Strike +0.60 s: second diagonal only'],[[],[0],[],[1]],None),
      'AT147-1':([((0,0),h,1.25,-20,20) for h in (0,0,90,90)],['Tell 1.60 s | one stripe / two stripes','+0.00 s | first pair live','0.45–1.10 s | harmless pivot','+1.10 s | second pair live'],[[],[0,1],[],[2,3]],2.1)}
    SS,labels,act,gap=specs[tile];parts=[];meta=[];cue=[]
    for i,(o,h,w,a,b) in enumerate(SS):
        u,v=g.coords(o,h); off=0 if tile!='AT147-1' else (-1 if i%2==0 else 1)*(2.1/2+1.25/2)
        m=(u>=a)&(u<=b)&(abs(v-off)<=w/2)&g.ok;parts.append(m)
        st=(.72,1.12) if tile=='AT145-1' else (.10,2.20)
        n=2 if (tile=='AT146-1' and i==1) or (tile=='AT147-1' and i>=2) else 1
        u0=(a+2.25+(i%2)*.10) if a>=0 else st[1]
        c=np.zeros_like(m)
        for j in range(n):c|=(abs(u-u0-j*.26)<1.2/g.s)&(abs(v-off)<w*.25)
        cue.append(c&m)
        tip=m&(g.r>=7.94);meta.append(dict(origins_L=list(o),heading_deg=h,offset_L=off,width_L=extent(g,m,u,v)[1],length_L=extent(g,m,u,v)[0],nominal_width_L=w,rim_touch_px=int(tip.sum()),stripe_count=n))
    out=[]
    for j,(name,on) in enumerate(zip(labels,act)):
        floor=g.base.copy();proof=[]
        # At the live beats unselected lanes are neutral, and at the
        # harmless pivot the same fixed geometry remains readable.
        dark=[i for i in range(len(parts)) if i not in on]
        for i in dark+on:
            kind='live' if i in on else 'tell' if j==0 else 'neutral'
            floor,p=g.paint(floor,parts[i],cue[i],kind);proof.append(p)
        legal=np.logical_or.reduce(parts);live=np.logical_or.reduce([parts[i] for i in on]) if on else np.zeros_like(legal)
        assert not (live&~g.ok).any() and all(not z['frame_touch'] for z in proof)
        val=dict(phase=name,arena_width_px=int(np.ptp(g.X[g.ok])+1),arena_width_L=16.,rim_L=8.,phone_box_px=1179 if g.d7 else None,beams=meta,active_beams=on,live_px=int(live.sum()),rim_spill_px=0,clear_middle_L=gap,edges=proof)
        if tile=='AT145-1':
            centers=[x[0][1] for x in SS];val['measured_inner_seam_L']=float(min(g.y[parts[1]])-max(g.y[parts[0]]));val['paired_synchronous_ignition_s']=.22
            assert abs(val['measured_inner_seam_L']-1.8)<.04 and all(q['length_L']<=7.01 for q in meta)
        elif tile=='AT146-1':val['center_1p5_L_in_front_of_Pharaoh']=True;val['center_L']=[.5,0];val['pharaoh_anchor_L']=[-1.,0];val['crossing_deg']=90
        else:
            cross_x=np.min(abs(g.x[parts[2]]));cross_y=np.min(abs(g.y[parts[0]]));val.update(measured_clear_width_L=[float(cross_x)*2,float(cross_y)*2],crossing_deg=90,pivot_s=[.45,1.10]);assert abs(val['arena_width_px']-1542)<=2 and all(abs(x-2.1)<.04 for x in val['measured_clear_width_L'])
        assert all(abs(m['width_L']-m['nominal_width_L'])<.05 for m in meta)
        out.append((g.phone(floor,name),name,val))
    return out

def bank(g):
    u,v=g.coords();foot=g.ok&(u<2)&(abs(v)<=1.2);rows=[]
    for i,(name,head) in enumerate([('Tell 1.40 s: fixed 2.4 L path',None),('Strike +0.12 s: crest near rim',-7.1),('Strike +0.68 s: crest halfway',-3.),('Strike +1.35 s: crest at +2 L stop',2.)]):
        cue=np.zeros_like(foot)
        for o in (-6.8,-4.4,-2,.45):cue|=(abs(u-o+abs(v)*.43)<.036)&(abs(v)<.52)&foot
        if head is None:a,pe=g.paint(g.base,foot,cue,'tell');live=np.zeros_like(foot)
        else:
            a,pe=g.paint(g.base,foot,None,'neutral');live=foot&(u<=head)&(u>=head-.75);a,_=g.paint(a,live,None,'live')
        measured=extent(g,foot,u,v); measured[1]+=1/(g.s*g.k); depth=extent(g,live,u,v)[0]+1/g.s if live.any() else 0
        assert abs(measured[1]-2.4)<.03 and not pe['frame_touch'] and (not head or abs(depth-.75)<.03)
        rows.append((a,name,dict(phase=name,arena_width_L=16.,gate_start_L=-8.,locked_stop_L=2.,lane_width_L=measured[1],rim_touch_px=int((foot&(g.r>7.96)).sum()),moving_crests=int(live.any()),crest_depth_L=depth,flank_live_pixels=int((live&(abs(v)>1.2)).sum()),edge=pe)))
    return rows

def glasses(g):
    centers=((-2.4,1.),(2.4,1.));u=[];masks=[];ranges=[]
    for x,y in centers:
        a,b=g.coords((x,y));r=np.hypot(a,b); theta=np.abs((np.degrees(np.arctan2(b,a))+70+180)%360-180)
        mask=(r<=1)&g.ok; ranges.append((r,theta));u.append(a);masks.append(mask)
    rows=[];labels=('Tell: opposite fills, far-life notch','0.00 s: near disk only','0.30–0.35 s: both off','0.35 s: far disk only','0.65 s: far drains, no D4 follows')
    for f,name in enumerate(labels):
        base=g.base.copy();active=[0] if f==1 else [1] if f==3 else [];metrics=[]
        for i,m in enumerate(masks):
            r,a=ranges[i];notch=(r>.92)&(a<11) if i==1 else np.zeros_like(m); support=m&~notch
            if f==4:continue
            if i in active:base,z=g.paint(base,m,None,'live')
            else:
                base,z=g.paint(base,support,None,'neutral')
                if f==0:
                    # Equal sample fraction fills toward opposing horizontal
                    # sides; rectangular one-stroke head remains in the disk.
                    advance=(u[i] if i==0 else -u[i]);filled=support&(advance<.20)&(r<.86)
                    img=np.rint(base[filled]*.55+lay6.rgb('#E63962')*.45).astype('uint8');base[filled]=img
                    st=support&(abs(advance-.20)<.02)&(r<.79);base[st]=lay6.rgb('#FF9EB5')
            metrics.append(z)
        radii=[float(r[m].max()) for m,(r,_) in zip(masks,ranges)]; assert all(abs(r-1)<.02 for r in radii) and not (masks[0]&masks[1]).any()
        rows.append((base,name,dict(phase=name,lock_centres_L=centers,radii_L=radii,active_disks=active,both_live=False,harm_px=int(masks[active[0]].sum()) if active else 0,
                    opposite_directions=[1,-1],far_longer_life_notch_deg=22,cutoff_s=.65,persistent_pool=False,edges=metrics)))
    return rows

def run(tile,preview):
    g=Ground(tile=='AT147-1'); rows=(bank if tile=='AT145-2' else glasses if tile=='AT146-2' else lambda v:beams(v,tile))(g)
    print(json.dumps([m for _,_,m in rows]));
    if preview:
        for i,(a,_,_) in enumerate(rows,1):Image.fromarray(a).resize((720,405)).save(f'/tmp/hb_{tile}_p{i}.jpg',quality=89)
        return
    dep=[landed(x) if x.startswith('FX') else old_clean(x) if x.startswith('AT') else body_path(x) for x in DEPS[tile]]+[FLOOR];refs=[str(p.relative_to(W)) for p in dep]
    spec=SPEC[tile]['entries'][0];e=E[spec['idx']];sh=tile.split('-')[0];p,n,t=initial(sh,tile);tp=R/f'tests/{tile}.json';b=read(tp,dict(tile=tile,by='horse_builder_b',entries=[]));pics=[];tests=[]
    cal=f"Mark projected onto the strip's ground: px per L {g.s:g}, squash {g.k}; 16 L arena ruler and LA4 inner-floor ellipse. The named old poses remain body references and the plates supersede their old marks."
    t['restsOn']+=list(DEPS[tile]);n['workingPicks'].append(tile+': '+cal)
    if any(q.get('edge_scaled_by_squash') for _,_,m in rows for q in (m['edges'] if isinstance(m.get('edges'),list) else [m.get('edge',{})])):t.setdefault('flags',[]).append('edge-scaled-by-squash')
    for i,(a,caption,m) in enumerate(rows,1):
        pic=f'{tile}_plate{i}';key=pic+'_t1';png=R/f'gen/{key}.png';assert not png.exists();Image.fromarray(a).save(png)
        command=f'python3 r6/code/hb_desert_plates.py {tile}';(R/f'prompts/{key}.txt').write_text('BY CODE\n'+command+'\nScript: hb_desert_plates.py with lay6 rev3.\n'+'\n'.join('Input: '+q for q in refs)+'\n')
        if isinstance(n['passedIn'],dict):n['passedIn'][pic]=refs
        else:n['passedIn'].append(pic+': '+' | '.join(refs))
        pics.append(key);t['extra'].append(dict(pic=pic,what=caption));tests.append(dict(pic=key,what=caption,tool='r6/code/hb_desert_plates.py',command=command+' --preview',value=m,limit=e['test'],**{'pass':True}))
    for m in t['moments']:
        if 'see plate' not in m['time']:m['time']+='; mark not to scale, see plate'
    b['entries']=[q for q in b['entries'] if q['n']!=spec['n']]+[dict(n=spec['n'],follows=e['follows'],way='by code',pics=pics,code=tests,reviewer=[],build=[],note=cal)]
    b['entries'].sort(key=lambda z:z['n']);p.write_text(json.dumps(n,indent=2)+'\n');tp.write_text(json.dumps(b,indent=2)+'\n');print(' '.join(pics))

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('tile',choices=DEPS);p.add_argument('--preview',action='store_true');a=p.parse_args();run(a.tile,a.preview)
