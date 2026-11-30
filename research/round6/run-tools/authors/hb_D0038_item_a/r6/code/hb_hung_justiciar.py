"""AT152-3 / AT157-1: five named mark-layer overlays on exact retained poses."""
import argparse,json,math,sys
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,cv2
from scipy import ndimage as nd

W=Path('/home/user/workspace'); R=W/'r6'; I=R/'inputs/hb_third_handover'
sys.path.insert(0,str(R/'tools'))
import lay6 as lay,ground6 as g6

H,WID=941,1672; Y,X=np.indices((H,WID)); S=(WID,H)
AT={'AT152-3':('AT62-3',3,208.6,.604,'LA6'),'AT157-1':('AT67-1',2,205.45,.580,'LA8')}
BODY={
 ('AT152-3',1):[
 [(148,237),(155,213),(190,202),(187,187),(233,170),(237,150),(275,148),(284,118),(325,108),(331,87),(370,79),(376,98),(405,86),(427,52),(448,44),(466,53),(465,70),(450,84),(437,101),(423,116),(404,130),(398,153),(390,190),(383,217),(384,238),(399,256),(393,268),(360,271),(335,246),(320,285),(312,304),(276,304),(272,282),(249,296),(229,280),(197,287),(159,288),(133,300),(135,289),(175,254),(200,236),(181,241),(182,229)],
 [(449,60),(465,60),(470,161),(490,175),(497,199),(487,231),(464,239),(441,226),(431,213),(434,181),(450,165)],
 [(433,252),(450,247),(481,245),(499,254),(487,268),(459,272),(437,267)]],
 ('AT152-3',2):[
 [(141,218),(153,186),(184,177),(190,155),(204,130),(236,128),(242,114),(274,115),(290,101),(327,106),(349,112),(356,97),(384,97),(394,116),(391,131),(414,143),(445,135),(468,132),(478,151),(471,166),(449,171),(421,172),(400,175),(386,192),(380,219),(382,245),(398,255),(394,267),(357,268),(332,247),(317,281),(312,304),(273,305),(271,283),(246,293),(224,283),(190,291),(159,292),(130,299),(136,284),(174,252),(201,233),(173,238),(176,223)],
 [(454,151),(475,151),(475,214),(490,225),(501,244),(498,270),(480,285),(450,284),(435,270),(434,239),(447,223),(455,214)]],
 ('AT152-3',3):[
 [(117,149),(134,152),(166,164),(205,173),(239,184),(259,186),(286,174),(316,157),(331,128),(325,105),(333,91),(355,90),(366,105),(371,104),(389,82),(399,76),(378,65),(378,51),(392,45),(416,55),(447,40),(463,29),(481,29),(492,40),(521,43),(539,57),(545,76),(541,97),(520,110),(498,108),(482,95),(473,61),(471,45),(455,50),(430,67),(419,76),(434,97),(435,121),(422,140),(446,135),(462,131),(485,134),(511,153),(530,171),(533,200),(520,200),(508,193),(522,216),(512,237),(483,248),(453,247),(457,262),(450,272),(422,275),(397,269),(368,253),(337,275),(308,286),(291,308),(251,309),(244,302),(257,280),(275,250),(268,234),(238,225),(197,217),(161,202),(130,182),(120,167)],
 [(124,158),(167,186),(203,206),(270,219),(308,251),(366,252),(417,252),(458,256),(481,262),(500,252),(516,253),(504,276),(456,282),(421,276),(374,272),(325,279),(287,292),(252,295),(242,284),(258,257),(215,242),(179,219),(142,199)]],
 ('AT157-1',1):[
 [(34,309),(43,276),(35,277),(49,239),(47,232),(60,208),(55,205),(72,186),(65,182),(90,159),(104,150),(136,138),(163,129),(178,134),(181,154),(199,147),(213,143),(232,139),(244,142),(262,125),(272,142),(275,178),(273,199),(296,210),(309,216),(324,215),(348,208),(369,216),(410,228),(385,236),(347,244),(331,234),(306,232),(296,240),(272,240),(253,250),(254,273),(273,287),(275,304),(235,305),(229,285),(208,307),(197,303),(161,284),(145,303),(142,321),(113,324),(110,312),(114,286),(108,278),(87,291),(71,295),(56,303)],
 [(179,101),(200,95),(234,95),(254,102),(258,111),(250,119),(256,125),(253,138),(229,145),(204,142),(185,137),(182,126),(187,119),(179,111)],
 [(9,304),(29,287),(46,270),(88,263),(133,269),(160,299),(158,308),(115,329),(52,325),(23,322)]],
 ('AT157-1',2):[
 [(33,266),(55,225),(47,230),(59,204),(46,205),(75,182),(58,180),(86,157),(112,144),(151,142),(161,132),(207,135),(220,155),(240,159),(268,155),(286,148),(300,156),(298,183),(296,196),(322,198),(350,208),(359,214),(378,216),(397,208),(419,215),(460,230),(429,239),(400,243),(382,234),(359,234),(346,239),(315,238),(288,241),(285,262),(271,278),(284,287),(280,298),(239,297),(233,286),(213,306),(187,300),(170,274),(159,263),(140,280),(128,300),(111,307),(100,306),(96,293),(99,274),(123,260),(130,245),(114,245),(88,251),(72,252)],
 [(223,114),(238,105),(267,100),(287,107),(294,117),(291,126),(288,132),(296,142),(288,151),(260,154),(236,149),(220,141),(226,130),(221,123)],
 [(22,312),(35,299),(47,291),(61,280),(95,267),(133,272),(165,283),(185,301),(160,307),(123,313),(86,313),(49,322),(27,321)]],
}

def poly(parts):
    b=Image.new('1',S);d=ImageDraw.Draw(b)
    for p in parts:d.polygon([(2*x,2*y) for x,y in p],fill=1)
    return np.array(b,bool)

def rgba(p):return np.asarray(Image.open(p).convert('RGB'))
def src(tile,m):return next(I.glob(f'* {AT[tile][0]}_m{m} - Clean*'))
def box(x0,y0,x1,y1):return (X>=x0)&(X<x1)&(Y>=y0)&(Y<y1)
def rgb_window(a):
    p=a.astype(np.int16);r,g,b=p.transpose(2,0,1);return (r>52)&(r-g>28)&(b-g>3)

def regions(tile,m,a,take=1):
    b=poly(BODY[tile,m]);glow=np.zeros(b.shape,bool)
    if tile=='AT152-3':
        cone=poly([[(67,246),(73,201),(90,167),(115,132),(159,100),(198,80),(259,61),(271,65),(295,105),(335,145),(383,202),(385,263),(183,391),(155,377),(113,337),(86,293)]])
        disk=((X-981)/301)**2+((Y-498)/185)**2<=1 if m!=3 else np.zeros(b.shape,bool)
        if m==3:
            # Trace the edge of the actual lance and actual cast shadow; the
            # coarse keep contains a strip of the old flat magenta around them.
            edit=poly([[(116,146),(321,146),(321,177),(333,204),(316,232),(293,269),(278,283),(243,299),(230,282),(254,230),(220,235),(164,211),(116,177)]])
            solid=poly([[(119,154),(130,155),(159,164),(191,172),(224,179),(247,184),(265,185),(286,178),(304,167),(322,155),(337,160),(326,179),(312,190),(291,197),(274,208),(256,207),(236,203),(207,192),(179,183),(157,176),(137,169)],[(329,194),(339,209),(334,231),(313,247),(300,263),(297,285),(292,301),(281,309),(253,308),(248,304),(253,297),(267,287),(273,267),(282,245),(295,222),(312,207)]])
            shadow=poly([[(151,180),(174,193),(198,205),(220,215),(248,225),(280,234),(291,246),(277,250),(250,241),(222,234),(192,221),(167,207),(155,194)],[(277,255),(303,250),(346,248),(363,251),(369,259),(350,269),(317,271),(287,286),(277,282)]])
            r,g,bl=a.astype(np.int16).transpose(2,0,1)
            # Keep the dim cast shadow; medium red aprons above and below it
            # are from the old fill, not the lance or its silhouette.
            shadow &= (r<78)|(g<27)
            edit |= box(258,345,559,493)&shadow
            edit &= ~solid & ~shadow
            b &= ~edit
            cone |= edit
        elif m==1:
            # Under the lower point, separate preserved sword from pink soil.
            edit=poly([[(131,288),(168,257),(208,233),(223,232),(212,245),(191,264),(171,279),(148,295),(134,302)]])
            blade=poly([[(131,297),(150,278),(171,260),(190,246),(208,234),(227,221),(231,229),(212,247),(191,263),(169,277),(146,291),(134,300)]])
            b &= ~(edit&~blade)
        else:
            edit=poly([[(126,289),(170,253),(211,232),(226,229),(223,245),(202,261),(170,283),(140,300),(127,301)]])
            blade=poly([[(130,296),(150,277),(176,254),(202,236),(219,224),(229,223),(227,233),(206,251),(181,270),(156,283),(135,298)]])
            b &= ~(edit&~blade)
        pi=rgb_window(a)&(cone|disk)&~b
    else:
        pi=rgb_window(a)&box(543 if m==2 else 658,429,1655,508)&~b
        if m==2:
            r,g,bl=a.astype(np.int16).transpose(2,0,1)
            glow=box(1192,444,1273,490)&(r>206)&(g>155)&(r-g<93)&(g-bl>34)
            glow|=box(1196,460,1259,472)&(r>238)&(g>204)&(bl>130)
            pi|=box(1165,434,1318,495)
            b=b|glow
    pi=nd.binary_closing(pi,iterations=4);pi=nd.binary_fill_holes(pi)
    pi=nd.binary_dilation(pi,iterations=4)&~b
    if take==2:
        r,g,bl=a.astype(np.int16).transpose(2,0,1)
        # Desk fault only: discriminate old red-violet on exposed floor
        # from the orange weapon/armor highlights and dim cast shadows.
        chroma=(r>63)&(r-g>=22)&(bl-g>=4) if tile=='AT152-3' else (r>52)&(r-g>=18)&(bl-g>=3)&(bl*2>=r+g-5)
        if tile=='AT152-3' and m in (1,2):
            gaps=poly([[(127,304),(158,259),(170,242),(154,244),(141,224),(184,202),(194,178),(213,160),(231,146),(286,132),(308,113),(348,106),(355,146),(319,183),(258,208),(239,226),(219,249),(228,247),(264,263),(279,259),(277,293),(268,311),(227,309),(183,295),(150,310)],[(306,285),(323,257),(345,257),(379,251),(399,252),(406,272),(390,284),(363,278),(357,265),(338,275),(318,306),(302,312)],[(427,239),(499,239),(506,272),(493,274),(472,267),(445,273),(428,268)]])
            real_chain_or_shade=poly([[(441,253),(450,251),(474,247),(485,251),(490,256),(484,263),(473,266),(455,267),(443,264)]]) if m==1 else np.zeros(b.shape,bool)
        elif tile=='AT152-3':
            gaps=poly([[(114,160),(151,167),(192,184),(224,191),(273,203),(302,211),(331,238),(343,255),(332,270),(308,280),(286,299),(252,312),(235,305),(239,294),(255,272),(271,249),(243,251),(195,234),(158,214),(121,184)],[(281,290),(291,263),(327,242),(355,236),(391,232),(431,247),(422,272),(386,281),(351,290),(321,285),(302,300)]])
            real_chain_or_shade=(r<=73)&(g<=41)
        else:
            gaps=poly([[(278,229),(301,225),(321,224),(345,231),(369,235),(386,237),(407,237),(435,232),(459,229),(463,234),(441,243),(410,249),(375,250),(353,244),(327,244),(305,248),(286,248)]])
            real_chain_or_shade=(r<=64)&(g<=48)
            under=poly([[(346,233),(355,231),(366,232),(381,234),(394,241),(401,241),(419,238),(435,235),(459,230),(462,229),(462,233),(442,239),(420,245),(397,248),(379,245),(363,240),(344,244)]])
            chroma|=under&(r>70)&(r-g>=18)&(bl-g>=3)
        floor_exposed=gaps&chroma&~real_chain_or_shade&~glow
        b &= ~floor_exposed
        pi |= floor_exposed
    return b,pi,glow

def nosrc(tile):
    if tile=='AT152-3':
        return (Y<155)|((X<158)&(Y>515))|((X>1530)&(Y<300))|((Y>710)&((X<358)|(X>1095)))|((X>1435)&(Y>540))
    return (Y<149)|((X>1475)&(Y<340))|((X<192)&(Y<325))|((X<310)&(Y>745))|((X>1490)&(Y>625))|(Y>845)

def copy_floor(tile,m,a,mask,body,others):
    out=a.copy();known=~mask.copy();donors=[]; used=np.zeros(mask.shape,bool)
    # The other Monarch key exposes the locked disk's floor; (0,0) is a
    # verified registered origin. Do not take old tint, a pose or its shadow.
    if tile=='AT152-3' and m<3:
        j,bb,oo=others[3];bad=nd.binary_dilation(bb|oo,iterations=5)
        hit=mask&~bad&(X>660)&(Y>306)&(Y<691)
        off=nd.binary_dilation(hit,iterations=6)&~mask&~bad&~body
        err=round(float(np.abs(j[off].astype(np.int16)-a[off].astype(np.int16)).mean()),4)
        if err<=9:
            out[hit]=j[hit];known[hit]=True;used|=hit
            donors.append(dict(type='registered m3',dx=0,dy=0,px=int(hit.sum()),seam_MAE=err))
    targets=mask&~used
    if not targets.any():return out,used,donors
    bad=nd.binary_dilation(mask|body|nosrc(tile)|rgb_window(a),iterations=4)
    integ=cv2.integral(bad.astype(np.uint8)); ai=a.astype(np.float32)
    th,tw=(70,94) if tile=='AT152-3' else (52,121); pad=6
    ym,xm=np.where(targets)
    for y in range(max(0,int(ym.min())-1),int(ym.max())+1,th):
        for x in range(max(0,int(xm.min())-1),int(xm.max())+1,tw):
            y1=min(H,y+th); x1=min(WID,x+tw); ly,lx=np.where(targets[y:y1,x:x1]);
            if not ly.size:continue
            ly,lx=ly+y,lx+x; py0=max(0,y-pad);px0=max(0,x-pad);py1=min(H,y1+pad);px1=min(WID,x1+pad)
            h,w=py1-py0,px1-px0; yy,xx=np.indices((h,w)); yy+=py0;xx+=px0
            q=known[yy,xx]&~body[yy,xx]
            # A little texture context gives the next patch its existing tile
            # joint, but never sample retained actor, gold prop light or wall.
            sy,sx=np.mgrid[75:H-h-1:5,18:WID-w-1:5]; sx=sx.ravel();sy=sy.ravel()
            ok=(integ[sy+h,sx+w]-integ[sy,sx+w]-integ[sy+h,sx]+integ[sy,sx])==0
            sy,sx=sy[ok],sx[ok]
            if not sy.size:continue
            qr,qc=np.where(q); qref=out[py0+qr,px0+qc].astype(np.float32)
            take=max(1,int(np.ceil(qr.size/125))); qr,qc,qref=qr[::take],qc[::take],qref[::take]
            near=(np.abs(sx-px0)*.0007+np.abs(sy-py0)*(.005 if tile=='AT157-1' else .0015))
            if qr.size:
                z=ai[sy[:,None]+qr,sx[:,None]+qc]; dif=np.abs(z-qref).mean(axis=(1,2)); cost=dif+near
            else:
                ss=ai[sy+h//2,sx+w//2];reference=out[max(0,py0-8),px0].astype(np.float32);dif=np.abs(ss-reference).mean(-1);cost=dif+near
            k=int(np.argmin(cost));dx=int(sx[k]-px0);dy=int(sy[k]-py0)
            out[ly,lx]=a[ly+dy,lx+dx];known[ly,lx]=True;used[ly,lx]=True
            donors.append(dict(type='local RGB copy',xy=[x,y],dx=dx,dy=dy,px=int(ly.size),seam_MAE=round(float(dif[k]),4)))
    return out,used,donors

def shape(tile,sh,centre,**kw):
    _,_,p,sq,_=AT[tile];heading=kw.pop('heading',0); parser=g6.make_parser()
    keys={'shape':sh,'center':f'{centre[0]},{centre[1]}','scale':p,'squash':sq,'heading':heading,'palette':'default','motion':'none',**kw}
    args=parser.parse_args(['input','--out','unused',*[v for k,a in keys.items() for v in ('--'+k.replace('_','-'),str(a))]])
    ss,anchor,_=g6.ground_layers(args,S)
    return np.asarray(ss.mask)>127,np.asarray(ss.tick)>127,args

def notch(tick,centre,p,sq,angles,r,lpx):
    im=Image.fromarray(tick.astype(np.uint8)*255);d=ImageDraw.Draw(im)
    for a in angles:
        u=math.radians(a);xy=lambda v:(round(centre[0]+p*v*math.cos(u)),round(centre[1]+p*sq*v*math.sin(u)))
        d.line([xy(r-.24),xy(r-.15)],fill=255,width=lpx)
    return np.asarray(im)>127

def geometry(tile,m):
    _,_,p,k,_=AT[tile]; dk,lt=round(6*p/96.4),round(3*p/96.4)
    if tile=='AT152-3':
        dc,cc=(981,498),(791,495);disk,d0,da=shape(tile,'circle',dc,radius=1.4,motion='fill',progress=.66)
        cone,c0,ca=shape(tile,'cone',cc,radius=3.1,fan=100,heading=180,motion='crescent',progress=.65)
        d0=notch(d0,dc,p,k,[0],1.4,lt);c0=notch(c0,cc,p,k,[148,194],3.1,lt)
        if m==1:return [('disk, one notch',disk,d0,False,da),('reverse cone, two notches',cone,c0,False,ca)],dict(phase='tell 1.50 s: lock',active_s=None,active_window_s=[None,None])
        if m==2:return [('reverse cone still harmless',cone&~disk,c0,False,ca),('disk only, live',disk,d0,True,da)],dict(phase='Strike 0.00 s: censer contact',active_s=0.0,active_window_s=[0.0,.40])
        angle=209; wedge,_,wa=shape(tile,'cone',cc,radius=3.1,fan=14,heading=angle);inner,_,_=shape(tile,'circle',cc,radius=2.55)
        head=wedge&~inner&cone
        return [('fan footprint only, disk gone',cone&~head,np.zeros_like(cone),False,ca),('only advancing lance head',head,np.zeros_like(head),True,wa)],dict(phase='Strike 1.245 s: lance head mid-sweep',active_s=1.245,active_window_s=[.85,1.35],head_angle_deg=angle,head_radial_L=[2.55,3.1])
    f0=(520,590);cx=round(f0[0]+2.6*p); lane,tick,la=shape(tile,'lane',(cx,f0[1]),length=5.2,width=1.1,motion='chevrons',progress=.64)
    step=math.hypot(16,(-8)/k)/p
    r=dict(phase='Tell 1.60 s: locked from the front foot',locked_front_foot=list(f0),step_L=round(step,4),front_foot_strike=[536,582],active_window_s=[0,.45])
    if m==1:return [('locked Bolt line; harmless, paired arrows are the cue',lane,tick,False,la)],r
    lead=3.52;hx=round(f0[0]+(lead-.30)*p); head,_,ha=shape(tile,'lane',(hx,f0[1]),length=.60,width=1.1);head&=lane
    r.update(phase='Strike 0.305 s: head only',head_lead_L=lead,head_depth_L=.6,time_s=round(.45*lead/5.2,4))
    return [('Bolt line footprint (not live)',lane&~head,np.zeros_like(lane),False,la),('Only moving head is live',head,np.zeros_like(head),True,ha)],r

def preview(tile,m,take=1):
    orig=rgba(src(tile,m));b,h,glow=regions(tile,m,orig,take);others={}
    if tile=='AT152-3' and m<3:
        a3=rgba(src(tile,3));b3,o3,_=regions(tile,3,a3);others[3]=(a3,b3,o3)
    floor,used,don=copy_floor(tile,m,orig,h,b,others);out=floor.copy();rows=[];union=np.zeros_like(b);live=np.zeros_like(b)
    masks,timing=geometry(tile,m);_,_,p,sq,_=AT[tile];dk,lt=round(6*p/96.4),round(3*p/96.4);flags=['join-by-code','lossless-join']
    for name,mask,cue,active,args in masks:
        d,l=dk,lt;allowed=mask
        span=g6.measure_geometry(mask,tuple(map(int,args.center.split(','))),p,sq,args.heading)
        band=args.width*p*sq if args.width else min(span['span_L'])*p*sq
        if 2*(d+l)>band/2:d,l=max(1,round(d*sq)),max(1,round(l*sq));flags.append('edge-scaled-by-squash')
        if band<15:flags.append('narrow-mark-edge')
        nxt,outer,pale,ov,_=lay.paint(out,mask,cue&mask,'default',0 if not active else 1,d,l,keep_rgb=None if active else out,opaque_core=active)
        vis=~b; score=lay.contrast(nxt,out,outer&vis,pale&vis,np.s_[:,:],ov,max_dist=lay.paired_reach(d,l))
        out=nxt;union|=mask
        if active:live|=mask
        mesh=dict(name=name,active=active,anchor_px=list(map(int,args.center.split(','))),heading_deg=float(args.heading),geometry=span,nominal_L=dict(radius=args.radius,fan_deg=args.fan if args.shape=='cone' else None,length=args.length,width=args.width),mask_px=int(mask.sum()),visible_mask_px=int((mask&~b).sum()),cue_stroke_px=l,cue_px=int((cue&mask&~b).sum()),dark_px=d,light_px=l,contrast=score)
        rows.append(mesh)
    out[b]=orig[b];changes=np.any(out!=orig,axis=-1);domain=used|(union&~b);outside=~domain;ring=nd.binary_dilation(domain,iterations=8)&outside
    red_prev=rgb_window(orig);red_after=rgb_window(out)
    st=dict(tile=tile,m=m,source=str(src(tile,m).relative_to(W)),projection=f'mark projected onto the strip\'s ground: px per L {p:g}, squash {sq:g}',
        basis='Old disk’s fitted 584×353 px ground ellipse / 2.8 L, with width as scale and its height:width as squash.' if tile=='AT152-3' else 'Retained Archon height from top of halo to planted boot 452 px / 2.20 L, excluding held spear; squat .580 from the far/near spans of the central gold ground ellipse. East heading set by locked spear axis.',
        timing=timing,layers=rows,active_visible_px=int((live&~b).sum()),legacy_mask_px=int(h.sum()),floor_copy_px=int(used.sum()),unfilled_px=int((h&~used).sum()),
        donor_regions=don,old_tint_remains_beyond_new_mark_px=int((red_after&h&~union).sum()),copied_tint_px=int((rgb_window(floor)&used).sum()),
        changed_body_px=int((changes&b).sum()),old_tint_on_preserved_actor_or_prop_px=int((red_prev&b).sum()),preserved_prop_glow_px=int(glow.sum()),
        outside_mask_MAE_255=round(float(np.abs(out[outside].astype(np.int16)-orig[outside].astype(np.int16)).mean()),5),outer_8_MAE_255=round(float(np.abs(out[ring].astype(np.int16)-orig[ring].astype(np.int16)).mean()),5),flags=sorted(set(flags)))
    assert not st['changed_body_px'] and not st['outside_mask_MAE_255'] and not st['outer_8_MAE_255']
    if st['old_tint_on_preserved_actor_or_prop_px']:st['flags'].append('inherited-danger-share')
    return out,b,h,st

def records(tile,recs,take=1):
    e=next(e for e in json.loads((W/'game/references/ROUND6-ENTRIES.json').read_text()) if e['new']==tile)
    t=R/f'tests/{tile}.json'; q=json.loads((t if t.exists() else I/f'{tile}.json').read_text())
    p=R/f'notes/{tile.split("-")[0]}.json';n=json.loads(p.read_text()) if p.exists() else dict(sheet=tile.split('-')[0],author='horse_builder_b',workingPicks=[],planGaps=[],passedIn=[],tiles={})
    v=n['tiles'].setdefault(tile,dict(kind='strip',name=e['name'],follows=AT[tile][0],card=dict(name=e['name'],file='game-plan/ENEMIES-lords.md',heading=e['source'].split(' ### ')[-1]),moments=[],extra=[],restsOn=[]))
    if take==2:
        row=next(x for x in q['entries'] if x['n']==1)
        row['note']+=' Desk fault, t2 only on named keys: tighten retained body matte around old painted floor; no change to shape, timing, body, gear, cast shadow or plate. The prior record and all first looks are kept.'
        for tag,rec in recs:
            m=rec['m'];cmd=f'python3 r6/code/hb_hung_justiciar.py {tile} --take 2 --moment {m}'
            row['pics'].append(tag)
            row['code'].append(dict(pic=tag,what='Original projection and timings, tighter holdout around inherited painted floor',tool='r6/code/hb_hung_justiciar.py',command=cmd,value=rec,limit='No unfilled selected pixels; preserved pixels/exterior/outer 8 px ring exact; rev3 contrast on added strokes.',**{'pass':rec['unfilled_px']==0 and not rec['changed_body_px'] and all(l['contrast']['passed'] for l in rec['layers'])}))
            prior=tag.removesuffix('_t2')+'_t1'
            first=(R/f'prompts/{prior}.txt').read_text()
            n['passedIn'].append(tag+': same named native inputs as '+prior+'; see BY CODE record.')
            (R/f'prompts/{tag}.txt').write_text('BY CODE\n'+cmd+'\nSole desk-authorized visual Test correction of inherited mark remnants.\n'+'\n'.join(s for s in first.splitlines() if s.startswith(('Input:', 'Test:')))+'\n')
        v['retakesUnderReview']=[tag for tag,_ in recs]
        t.write_text(json.dumps(q,indent=2,ensure_ascii=False)+'\n');p.write_text(json.dumps(n,indent=2,ensure_ascii=False)+'\n')
        return
    row=dict(n=1,follows=e['follows'],way='by code',author='horse_builder_b',pics=[],code=[],reviewer=[e['test'],'No changes to accepted body, prop or shadows. Inspect local floor-copy joins and any retained old tint.'],build=[],note='Entry 1 only. Original entries 2+ and the companion plate are retained from knight_builder_b.')
    for tag,rec in recs:
        row['pics'].append(tag);res=rec['unfilled_px']==0 and rec['changed_body_px']==0 and all(l['contrast']['passed'] for l in rec['layers'])
        cmd=f'python3 r6/code/hb_hung_justiciar.py {tile} --moment {rec["m"]}'
        row['code'].append(dict(pic=tag,what='Procedural projected layers, staged marks and floor-copy protection (not a visual verdict)',tool='r6/code/hb_hung_justiciar.py',command=cmd,value=rec,limit='No unfilled selected floor pixels; no changed protected pixels; LR160/rev3 contrast on added strokes.',**{'pass':res}))
        inputs=[rec['source']]+[str(z.relative_to(W)) for z in sorted(I.glob('*Round 6 FX*')) if ('FX11-1_c' in z.name if tile=='AT157-1' else ('FX11-7_c' in z.name or 'FX12-1_' in z.name))]
        inputs+=[str(next(I.glob(f'* {AT[tile][4]} - Clean*')).relative_to(W))]
        if tile=='AT152-3' and rec['m']<3:inputs.append(str(src(tile,3).relative_to(W)))
        inputs=list(dict.fromkeys(inputs)); n['passedIn'].append(f'{tag}: '+' | '.join(inputs))
        v['moments'].append(dict(k=str(rec['m']),name=rec['timing']['phase'],time=rec['timing']['phase'],show=tag.removesuffix('_t1'),**{'from':'Kept Round 5 body; mark laid by code'}))
        (R/f'prompts/{tag}.txt').write_text('BY CODE\n'+cmd+'\nProjected ground/lay6 rev3; closed body and prop pixels held exactly.\n'+rec['projection']+'; '+rec['basis']+'\nTest: '+e['test']+'\n'+'\n'.join('Input: '+a for a in inputs)+'\n')
    v['change']=e['change'];n['workingPicks'].append(tile+': '+recs[0][1]['projection']+'. '+recs[0][1]['basis']+' Phase points and local copies are working fixtures, not a Brandon pick. The hand-over floor crops served as comparison references, not as registered donor RGB.')
    v.setdefault('flags',[]).extend(['inherited-danger-share','floor-join-visible-at-200'])
    n['planGaps'].append(tile+': Exact pose, prop and shadow are kept. No clean reference registered across the whole replaced area. MEASURED at 200%: local patch transitions and source tint at the protected contour remain visible. No claim that the visual Keep or no-trail test passes; independent desk verdict required.')
    if tile=='AT152-3':
        v['moments'].append(dict(k='4',name='Recovery: slack chain',time='0.56 s',show='AT152-3_m4',**{'from':'Knight builder desk PASS take 2'}));v['extra'].append(dict(pic='AT152-3_plate1',what='Existing arena proof, take 2.'))
    else:v['extra'].append(dict(pic='AT157-1_plate1',what='Existing arena proof.'))
    existing=dict(q['entries'][0]) if q.get('entries') and q['entries'][0].get('n')==1 else None
    row['note']+=' At 200%, local floor transitions and an inherited tinted pose perimeter remain. Same-strip donor was tested but its common clear crop did not meet the 9/255 precheck; local RGB only. As shown, consult the desk about the visual no-trail / Keep checks.'
    if existing and existing.get('pics'):
        row['priorRecord']=existing
    q['entries']=[row]+[x for x in q['entries'] if x['n']!=1]
    t.write_text(json.dumps(q,indent=2,ensure_ascii=False)+'\n');p.write_text(json.dumps(n,indent=2,ensure_ascii=False)+'\n')

def main():
    a=argparse.ArgumentParser(); a.add_argument('tile',choices=AT);a.add_argument('--moment',type=int);a.add_argument('--preview',action='store_true');a.add_argument('--take',type=int,choices=(1,2),default=1);j=a.parse_args(); recs=[]
    moments=[j.moment] if j.moment else ([2] if j.take==2 and j.tile=='AT157-1' else range(1,AT[j.tile][1]+1))
    for m in moments:
        assert j.take==1 or j.tile=='AT152-3' or m==2
        out,b,h,s=preview(j.tile,m,j.take); pic=f'{j.tile}_m{m}_c_t{j.take}'
        path=Path('/tmp') if j.preview else R/'gen';f=path/f'{pic}.png';assert j.preview or not f.exists();Image.fromarray(out).save(f)
        pr=dict(m=m,remaining=s['old_tint_remains_beyond_new_mark_px'],copy=s['floor_copy_px'],unfilled=s['unfilled_px'],worst_floor_copy_MAE=max((v['seam_MAE'] for v in s['donor_regions']),default=0),proof=[(v['name'],v['contrast']['passed'],round(v['contrast']['p10_grey'],3),round(v['contrast']['paired'],4)) for v in s['layers']]);print(json.dumps(pr),flush=True)
        if j.preview:
            Image.fromarray((b*255).astype(np.uint8)).save(path/f'{pic}_keep.png');Image.fromarray((h*255).astype(np.uint8)).save(path/f'{pic}_old.png')
            (path/f'{pic}_stats.json').write_text(json.dumps(s,indent=2)+'\n')
        else:
            cl=R/f'clean/{pic}.webp';Image.fromarray(out).save(cl,lossless=True,exact=True,method=6)
            assert np.array_equal(rgba(cl),out);recs.append((pic,s))
    if recs:records(j.tile,recs,j.take)

if __name__=='__main__':main()
