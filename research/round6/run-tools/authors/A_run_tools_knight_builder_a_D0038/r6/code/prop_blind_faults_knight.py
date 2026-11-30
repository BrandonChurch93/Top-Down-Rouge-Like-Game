"""One by-code response per desk blind fault. Legacy assets and successful cells are immutable."""
import json, math, sys
from hashlib import md5
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageOps
import dependent_props_knight as D
from dependent_props_knight import S,R,P,W,H,C,L,px,point,src,fit,asarr
from takeover_strip_knight_d import gargs, radial_px

assert md5((S/"tools/lay6.py").read_bytes()).hexdigest()=="fbc5b674f33fd13621bfd99b89ca615a"
G=D.G
assert L==96.4


def composite(v,im,xy=C):
    P.paste(v,im,*xy)
    return v


def material(im, tint, strength, opacity=1.):
    a=np.asarray(im.convert("RGBA")).astype(float)
    y=a@np.array([.2126,.7152,.0722,0])
    rgb=np.asarray(tint)[None,None,:]
    mapped=rgb+(y[...,None]-128)*strength
    a[...,:3]=np.clip(mapped,0,255); a[...,3]*=opacity
    return Image.fromarray(np.uint8(np.round(a)))


def rock_blend(v,mask,rgb,opacity):
    a=np.asarray(v).copy(); shade=np.asarray(rgb,dtype=float)
    a[mask,:3]=np.round(a[mask,:3]*(1-opacity)+shade*opacity).astype('uint8')
    return Image.fromarray(a)


def geometry_mask(v,shape,centre, K,**opts):
    args=gargs(shape,centre,L,K,**opts)
    m=np.asarray(G.ground_layers(args,v.size)[0].mask)>127
    return m


def compass(v):
    K=.581; R=3.50; rho=radial_px((H,W),C,K); centreline=R*L; ring=(np.abs(rho-centreline)<=px(.05)/2)
    # Inlaid flat bronze, appreciable but subdued against the existing marble. No warm halo or outlined red rim.
    view=rock_blend(v,ring,(118,111,94),.57); star_centres=[]
    shape=Image.new("L",v.size); d=ImageDraw.Draw(shape)
    for a in (0,90,180,270):
        th=math.radians(a); x=round(C[0]+centreline*math.cos(th)); y=round(C[1]+K*centreline*math.sin(th)); star_centres.append((x,y))
        d.polygon((x,y-8,x+4,y-2,x+12,y,x+4,y+2,x,y+8,x-4,y+2,x-12,y,x-4,y-2),fill=255)
    stars=np.asarray(shape)>0; view=rock_blend(view,stars,(115,101,77),.68)
    return view,dict(inverse_ring_diam_px=2*centreline,stroke_px=px(.05),star_centres_px=star_centres,star_diapx=24,legacy_source_kept=True,K=K)


def bearing(v):
    r=px(.925)-11; glint=[]; rr=px(.11)
    img=fit(src("PR20-4"),1.85)
    a=material(img,(137,122,91),.60,.49); v=composite(v,a)
    d=ImageDraw.Draw(v)
    # Distinct compass diamonds disengaged from intervening decorative metal. No tick words on the blind copy.
    for deg in range(0,360,45):
        t=math.radians(deg); x=round(C[0]+r*math.cos(t)); y=round(C[1]+r*math.sin(t)); glint.append((x,y))
        d.polygon([(x-rr,y),(x,y-rr),(x+rr,y),(x,y+rr)],fill=(194,166,112,255))
        d.polygon([(x-rr,y),(x,y-rr),(x,y)],fill=(224,209,174,255))
    return v,dict(art_width_px=img.width,bearing_centres_px=glint,nominal_bearing_degrees=list(range(0,360,45)),glint_envelope_px=rr*2,geometry="eight discrete diamonds 45° apart")


def watch(v):
    # Horizontal diameter keeps both wall contacts on the same row and looks like a laid compass hand,
    # not a diagonal warning line. Keep the actual old hand/boss face isolated for the central hub.
    y=C[1]+40; x0=C[0]-px(6); x1=C[0]+px(6)
    d=ImageDraw.Draw(v); d.line((x0,y,x1,y),fill="#969183",width=8)
    d.line((x0,y-2,x1,y-2),fill="#ada588",width=1)
    for x in (x0,x1): d.rectangle((x-2,y-9,x+2,y+9),fill="#ada588")
    raw=src("PR20-6"); hub=raw.crop((round(raw.width*.44),round(raw.height*.38),round(raw.width*.57),round(raw.height*.62)))
    hub=material(fit(hub,.42),(153,130,86),.62,.84)
    composite(v,hub,(C[0],y))
    return v,dict(axis_endpoints_px=[[x0,y],[x1,y]],axis_length_px=x1-x0,stroke_width_px=8,geometry="single span with contacts and neutral brass hub")


def shield_posts(v):
    d=ImageDraw.Draw(v); half=px(1.5); left,right=C[0]-half,C[0]+half; top,bot=C[1]-half,C[1]+half
    rail=[(left,bot),(left,top),(right,top),(right,bot)]
    d.line(rail,fill="#827a6d",width=4)
    d.line([(x+1,y) for x,y in rail],fill="#aa9e82",width=1)
    # Isolate the actual post (outer insignia stays intact). Larger contrast in the six posts, not the connecting rails.
    im=src("PR21-2"); ar=np.asarray(im); n,lab,stats,cent=cv2.connectedComponentsWithStats((ar[...,3]>=80).astype('uint8'),8)
    bottom=[i for i in range(1,n) if cent[i,1]>.65*im.height and 150<stats[i,-1]]
    if bottom:
        j=max(bottom,key=lambda i:stats[i,-1]); x,y,w,h,_=stats[j]; piece=ar[y:y+h,x:x+w].copy(); piece[...,3]=np.where(lab[y:y+h,x:x+w]==j,piece[...,3],0)
        glyph=fit(Image.fromarray(piece),.25)
    else:
        glyph=fit(im.crop((round(im.width*.20),round(im.height*.55),round(im.width*.43),im.height)),.25)
    posts=[]
    for y in (top,C[1],bot):
        for x in (left,right):
            posts.append((x,y)); d.rounded_rectangle((x-12,y-12,x+11,y+11),radius=4,fill="#514a41",outline="#b29b6c",width=2)
            composite(v,material(glyph,(167,143,94),.85), (x,y))
    return v,dict(square_axes_px=[right-left,bot-top],posts_px=posts,post_box_px=[24,24],lower_edge_open=True)


def rail(v,off):
    ctr=(C[0]+off,C[1]); rh=radial_px((H,W),ctr,1); a=asarr(v); yellow=(114,103,81); light=(218,194,147)
    mask=np.zeros((H,W),bool)
    for r in (3,6.5): mask|=np.abs(rh-r*L)<=px(.08)/2
    gg=np.zeros((H,W),bool); im=Image.new('L',v.size); d=ImageDraw.Draw(im)
    for deg in (0,90,180,270):
        angle=math.radians(deg)
        st=(round(ctr[0]+3*L*math.cos(angle)),round(ctr[1]+3*L*math.sin(angle)))
        end=(round(ctr[0]+6.5*L*math.cos(angle)),round(ctr[1]+6.5*L*math.sin(angle)))
        d.line([st,end],fill=255,width=px(.08))
        if deg==90: active=(st,end)
    gg|=np.asarray(im)>0; result=rock_blend(v,mask|gg,yellow,.66)
    # A muted inset track, with one local branch flash, not an outlined damage area.
    d=ImageDraw.Draw(result); y=(active[0][1]+active[1][1])//2
    d.line((ctr[0],y-21,ctr[0],y+20),fill=light,width=4)
    d.ellipse((ctr[0]-4,y-4,ctr[0]+4,y+4),fill=(225,210,175,255))
    return result,dict(pan_x_px=off,ring_diams_inverse_px=[2*px(6.5),2*px(3)],spoke_dirs_deg=[0,90,180,270],span_px=active[1][1]-active[0][1],glint_count=1)


def tether(v):
    raw=src("PR15-2"); d=ImageDraw.Draw(v); x0=C[0]-px(2); x1=C[0]+px(2); y=C[1]
    ss=np.linspace(0,1,101); points=[(round(x0+(x1-x0)*t),round(y+28*math.sin(math.pi*t)-12*math.sin(2*math.pi*t))) for t in ss]
    d.line(points,fill="#927e55",width=px(.07),joint='curve'); d.line([(x,y-2) for x,y in points],fill="#bca67c",width=2)
    flag=raw.crop((round(raw.width*.11),round(raw.height*.10),round(raw.width*.44),round(raw.height*.70)))
    pole=raw.crop((round(raw.width*.14),round(raw.height*.12),round(raw.width*.21),round(raw.height*.68)))
    composite(v,material(fit(flag,.30),(167,139,78),.86),(x0+3,y-7)); composite(v,material(fit(pole,.47,axis=1),(142,118,77),.70),(x1,y-7))
    return v,dict(endpoints_px=[[x0,y],[x1,y]],span_px=x1-x0,stroke_px=px(.07),pennant_width_px=px(.30),straight_warning_ray=False)


def sand_swirl(v):
    im=fit(src("PR15-4"),3); a=material(im,(167,145,105),.27,.76)
    # No dark hole outline; leave the imperfect drifting grains and three turns of the original.
    composite(v,a)
    return v,dict(nominal_diameter_px=px(3),placed_alpha_bbox_at_30_px=P.tight(a).size,warning_mask=False)


def downwash(v):
    raw=fit(src("PR15-5"),4); im=material(raw,(162,142,105),.33,.70)
    composite(v,im)
    return v,dict(radial_guide_px=px(4),angle_guide_deg=60,chord_px=px(4),source_aspect_kept=True,hard_warning_edges=False)


def thorn_patch(v,which,diam):
    name="PR19-2" if which==0 else "PR19-3"
    # The brighter original shared stripe lattice and gaps stay fixed. Raise distinguishing seed / forked-shoot contrast only inside bars.
    safe=np.asarray(v).copy(); orig=src(name); orig=P.tight(orig)
    if which==0:
        # Three large rounded burr seed heads from the source foreground, not the tiny whole tray.
        focal=orig.crop((round(.34*orig.width),round(.10*orig.height),round(.82*orig.width),round(.88*orig.height)))
        art=fit(focal,diam*.86); rgb=(209,185,117); curve=.75
    else:
        focal=orig.crop((round(.14*orig.width),round(.03*orig.height),round(.91*orig.width),round(.99*orig.height)))
        art=fit(focal,diam*.90); rgb=(162,171,152); curve=1.2
    art=material(art,rgb,curve,1.)
    placed=Image.new('RGBA',v.size); composite(placed,art,C)
    ar=np.asarray(placed).copy(); _,m,q,s=D.from_shape(v,["--shape","striped-patch","--radius",str(diam/2),"--motion","none","--palette","default","--progress","1"])
    k=q["dark_px"]+q["light_px"]; core=cv2.erode(m.astype("uint8"),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*k+1,2*k+1)))>0
    stripe=(np.asarray(s.decor)>0)&core; ar[...,3]=np.where(stripe,ar[...,3],0)
    v.alpha_composite(Image.fromarray(ar)); diff=np.any(np.asarray(v)!=safe,axis=-1)
    return v,dict(diameter_px=int(np.ptp(np.where(m[C[1]])[0])),material_alpha_px=int((ar[...,3]>0).sum()),gap_or_rim_changes_px=int((diff&~stripe).sum()),gap_floor_unchanged=True)


def shadow(v):
    im=P.tight(src("PR19-4")); im=im.resize((px(3),px(1)),Image.Resampling.LANCZOS)
    # Deep, readable head and a fine worn silver rim come from the existing original, not a danger outline.
    im=material(im,(82,88,101),1.45,.97); composite(v,im)
    return v,dict(placed_span_px=im.width,head_guide_px=im.height,head_end="left",silver_rim_retained=True)


def lava(who,v):
    if who==0:
        raw=D.sliced(src("PR17-2"),0,2); im=fit(raw,6); vest=material(im,(134,113,97),.34,.58); composite(v,vest)
        return v,dict(reach_px=im.width,angle_guide_deg=20,chord_guide_px=round(2*6*L*math.sin(math.radians(10))),hard_warning_edges=False)
    if who==1:
        raw=D.sliced(src("PR17-2"),1,2); im=fit(raw,1.35); composite(v,material(im,(128,111,93),.76));
        d=ImageDraw.Draw(v); x=C[0]-px(.93)/2; y=C[1]-2
        d.rounded_rectangle((round(x),y-9,round(x)+px(.93)-1,y+8),radius=4,fill="#775b3b",outline="#ac8960",width=2)
        d.line((round(x)+8,y-2,round(x)+px(.93)-9,y-2),fill="#c2a070",width=2)
        return v,dict(jammed_slot_px=[px(.93),18],lowered_highlight=True,source_arbalest_as_mount=True)
    if who==2:
        im=fit(src("PR17-3"),1.85); composite(v,material(im,(175,157,124),.37,.83)); return v,dict(foot_rim_diam_px=im.width,retained_material="matte pale gold")
    if who==3:
        im=fit(src("PR17-4"),1.); composite(v,material(im,(112,101,94),.89)); return v,dict(slab_width_px=im.width,vent_guide_px=px(.3),smoke_not_in_footprint=True)
    if who==4:
        im,_=D.component_pair(src("PR17-5")); im=fit(im,6.0)
        composite(v,material(im,(137,116,94),.36,.72)); return v,dict(aura_dia_px=im.width,rift_component_retained_elsewhere=True)
    p=D.sliced(src("PR17-6"),who-5,5); im=fit(p,.28 if who==9 else 1.20)
    color=(126,114,89) if who==9 else (115,103,90)
    composite(v,material(im,color,.74,1))
    return v,dict(placed_width_px=im.width,cooled_state_index=who-5,stripe_added=False)


KINDS={
    "PR20":(8,5,{0:compass,3:bearing,4:watch}),
    "PR21":(8,8,{0:shield_posts,2:lambda v:rail(v,85),3:lambda v:rail(v,-85)}),
    "PR15":(4,5,{1:tether,3:sand_swirl,4:downwash}),
    "PR19":(7,3,{0:lambda v:thorn_patch(v,0,1.2),1:lambda v:thorn_patch(v,1,1.4),2:shadow}),
    "PR17":(6,11,{i:(lambda v,i=i:lava(i if i<5 else i-1,v)) for i in (0,1,2,3,4,7,8,9,10)}),
}


def run(name):
    loc,n,mod=KINDS[name]; tile="PL-"+name
    src0=Image.open(S/f"gen/{tile}_t1.png").convert("RGBA"); bg=P.floor(loc); views=[]; m=[]
    for i in range(n):
        x=(i%3)*W; y=(i//3)*H; old=src0.crop((x,y,x+W,y+H)); v=old
        if i in mod:
            v,q=mod[i](old.copy() if name=="PR19" and i in (0,1) else bg.copy())
            a=np.asarray(v); before=np.asarray(old)
            residue=((a[...,:3]==[205,36,73]).all(-1)|(a[...,:3]==[230,57,98]).all(-1))
            q["exact_reserved_pixels_in_composite"]=int(residue.sum()); q["old_cell_rgb_changed_pixels"]=int(np.any(a[...,:3]!=before[...,:3],axis=-1).sum()); q["cell_index_1_based"]=i+1
            if not (name=="PR19" and i in (0,1)): assert not residue.any(),(name,i,q)
            m.append(q)
        views.append(v)
    ext=W//2 if name in ("PR20","PR21") else 422
    grey_box=(C[0]-ext,C[1]-340,C[0]+ext+(1 if ext==W//2 else 0),C[1]+340)
    grey=[ImageOps.grayscale(v.crop(grey_box)).convert('RGB') for v in views]
    for suf,lst in (("",views),("_plate1",grey)):
        filename=f"{tile}{suf}_t2"
        if not (S/f"gen/{filename}.png").exists(): P.sheet(lst,filename+".png",3)
        (S/f"prompts/{filename}.txt").write_text(f"BY CODE: python3 r6/code/prop_blind_faults_knight.py {name}\nOnly the cells in the desk's literal blind-test faults are changed. Same native scale 96.4 px per L; no labels, same cue order, original t1 assets intact. Named Round 5 clean cut-outs, LA{loc} floor, recorded existing t1 plate cells and existing landed dependencies.\n"+json.dumps(m))
    note0=S/f"notes/{tile}.json"; notes=json.loads(note0.read_text()); note=notes['tiles'][tile]
    note['change'] += f". Written blind correction t2 on cells {[i+1 for i in mod]}; unchanged original take and successful cells retained."
    note0.write_text(json.dumps(notes,indent=2)+"\n")
    test0=S/f"tests/{tile}.json"; tests=json.loads(test0.read_text()); entry=tests['entries'][0]
    entry['pics']=list(dict.fromkeys(entry['pics']+[tile+'_t2',tile+'_plate1_t2']))
    entry['code']=[x for x in entry['code'] if not x['what'].startswith('Written t2')]+[
        dict(what=f"Written t2 blind fault, native cell {q['cell_index_1_based']}",tool="r6/code/prop_blind_faults_knight.py",command=f"python3 r6/code/prop_blind_faults_knight.py {name}",value="MEASURED: "+json.dumps(q),limit="Same geometry targets; visual re-sort is desk only",**{"pass":None}) for q in m]
    entry['note']+=f" Native t2 copied unmodified cell indices {[i+1 for i in range(n) if i not in mod]} directly from immutable t1. Blind verdict pending."
    test0.write_text(json.dumps(tests,indent=2)+"\n")
    print(tile, json.dumps(m), flush=True)


def exact_pr20():
    tile="PL-PR20"; name=tile+"_t2"
    src=S/f"gen/{name}.png"; dst=S/f"clean/{name}.webp"
    im=Image.open(src).convert("RGB")
    if not dst.exists(): im.save(dst,"WEBP",lossless=True,method=4,exact=True)
    rgb=np.asarray(im); same=np.asarray(Image.open(dst).convert("RGB")); changed=int(np.any(rgb!=same,axis=-1).sum())
    stroke=int(np.all(same==[205,36,73],axis=-1).sum()); fill=int(np.all(same==[230,57,98],axis=-1).sum())
    assert changed==0 and fill>0
    p=S/f"notes/{tile}.json"; d=json.loads(p.read_text()); d['tiles'][tile]['flags']=['lossless-exact-palette']; p.write_text(json.dumps(d,indent=2)+"\n")
    p=S/f"tests/{tile}.json"; d=json.loads(p.read_text()); en=d['entries'][0]
    en['code']=[x for x in en['code'] if x['what']!='Exact-palette PR20 t2']
    en['code'].append(dict(what="Exact-palette PR20 t2",tool="Pillow decode and NumPy RGB equality",command="python3 r6/code/prop_blind_faults_knight.py --encode-PR20",value=f"MEASURED: PNG vs WebP RGB differing pixels {changed}; exact stroke {stroke}, exact fill {fill}; retained Quake pixels not re-encoded lossy.", limit="0 RGB differing pixels in the lossless exact-palette board", **{"pass":changed==0}))
    p.write_text(json.dumps(d,indent=2)+"\n"); print(name,changed,stroke,fill)


if __name__=="__main__":
    for x in sys.argv[1:]: exact_pr20() if x=="--encode-PR20" else run(x)
