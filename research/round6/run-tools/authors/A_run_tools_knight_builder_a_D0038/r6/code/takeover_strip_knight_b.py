"""Additional takeover plates, using the same immutable rev 3 drawing path."""
import math
import numpy as np
from PIL import Image, ImageDraw
from takeover_strip_knight import (ROOT, S, ground, old, originals, land, lay, record, retain, result,
                                 portrait_plate, simple_phases, lane_pair, bolt_fan, cutout, paste_source)


def floor_plate(loc):
    # Native pixels of the named floor; no resampling of the ground itself.
    return land(loc,(285,155,1385,774))


def drown_toll():
    tile="AT117-1"; cap="Spawn spots sit 1.05 L from the raft (here drawn about 2 L)."
    m=simple_phases(tile,["Tell 1.20 s","Strike 0.22 s","Recovery 0.55 s"])
    record(tile,title="Coven Mire-Witch, Drowned Toll",moments=m,extra=[],passed=originals(tile,(1,2)),
           changes=cap,caption=cap,records={1:dict(reviewer=[f"Exact line under the strip: {cap}"] ,note="Caption only. Do not move bodies, spawn spots, or floor.")},rows=[])


def effect_window(im, polygon, colour):
    """Read an isolated pre-existing effect from a flattened source, not a new drawing."""
    a=np.asarray(im.convert("RGB")); h,w=a.shape[:2]; d=Image.new("L",(w,h)); ImageDraw.Draw(d).polygon(polygon,fill=255)
    return (np.asarray(d)>0)&colour(*a.astype(np.int16).transpose(2,0,1))


def translate_effect(src, hold, before, mask, dx, dy):
    yy,xx=np.nonzero(hold); x=xx+dx; y=yy+dy
    ok=(x>=0)&(x<before.shape[1])&(y>=0)&(y<before.shape[0]); x,y,xx,yy=x[ok],y[ok],xx[ok],yy[ok]
    inside=mask[y,x]; a=before.copy(); a[y[inside],x[inside]]=src[yy[inside],xx[inside]]
    return a,int(inside.sum()),int((~inside).sum())


def mire_grasp():
    tile="AT117-2"; floor,bg=land(3); P=208; K=.59; anchor=(404,490)
    src=Image.open(old("AT26-2_m2",2)); src_array=np.asarray(src.convert("RGB"))
    # Hands in the second ring only, identified on the actual source by their olive flesh against the pink ground.
    a_mask=effect_window(src,[(1110,509),(1150,462),(1200,433),(1261,376),(1396,366),(1500,433),(1580,516),(1455,559),(1210,548)],
                        lambda r,g,b:(g>r*.69)&(g>b*1.06)&(b<156)&(g>24))
    centres=[(anchor[0]+P*d,anchor[1]) for d in (.40,1.60)]; data=[]
    for j in (1,2):
        a=floor; masks=[]; qr=[]
        for index,xy in enumerate(centres,1):
            a,m,q=lay(a,"circle",xy,P,K,radius=1.35,motion="fill" if j==1 else "none",known_static=j==2,
                     progress=(.62 if index==1 else .36) if j==1 else 1,opaque_core=j==2 and index==2)
            masks.append(m); qr.append(q)
        cs=[z["center_px"] for z in qr]; ratio=math.dist(*cs)/((qr[1]["ground"]["span_L"][0]*P)/2)
        q=dict(rings=qr,ratio=ratio,overlap_px=int((masks[0]&masks[1]).sum()),projection=qr[0]["projection"],flags=[])
        if j==2:
            a,n,lost=translate_effect(src_array,a_mask,a,masks[1],round(centres[1][0])-1350,anchor[1]-478)
            q.update(hands_source_pixels_copied=n,source_pixels_clipped=lost,hands_outside_ring_2_px=0,decode_exact=None)
        data.append((a,q,"Both fixed 1.35 L ring footprints on the rider's bearing, centres at .40 and 1.60 L; "+("both locked at W1." if j==1 else "second strike sample, Ring 2 drawn over Ring 1 and isolated source hands only in Ring 2."),[bg],abs(ratio-1.2/1.35)<(1.2/1.35)/3))
    m=simple_phases(tile,["Tell: Ring 1 at 0.95 s; Ring 2 at 1.25 s","Strike: each beat 0.14 s","Recovery 0.54 s"],takes={2:2},affected=(1,2),
       oldfault="The old separated ring art remains visible; the measured plate shows the two overlapping locks and the second eruption.")
    portrait_plate(tile,"Coven Mire-Witch, Mire Grasp",m,data,originals(tile,(1,2),{2:2}),
        "Correct the two locked circles and show only the Ring 2 hands for m2. The same strike repeats at both locations on their own beats.")


def lance_charge():
    lane_pair("AT117-3",title="Obsidian Scarab-Guard, Obsidian Lance-Charge",loc=4,P=230,K=.59,L=3.80,W=.90,
              direction=0,origin=(638,490),tell="Tell 0.95 s",strike="Strike 0.60 s",recovery="Recovery 0.68 s",tip=.95,cue="sweep",takes={3:2})


def horn_fissure():
    tile="AT117-4"; floor,bg=land(4); origin=(579,481); P=259; K=.59; data=[]
    src=Image.open(old("AT26-4_m2")); src_array=np.asarray(src.convert("RGB"))
    eff=effect_window(src,[(447,500),(456,378),(633,368),(808,359),(1069,354),(1395,381),(1515,453),(1515,532),(447,534)],
                     lambda r,g,b:(r>217)&(g>154)&(g-b>24)&(r-g<84))
    for j in (1,2):
        a,m,q=lay(floor,"fissure",origin,P,K,from_start=True,band=.85,length=2.60,width=.85,
                 motion="crack" if j==1 else "none",known_static=j==2,opaque_core=j==2,progress=.68)
        s=q["ground"]["span_L"]; q["ratio"]=s[0]/s[1]
        if j==2:
            core=ground.lay.edt2d(m)>q["dark_px"]+q["light_px"]
            a,n,lost=translate_effect(src_array,eff,a,core,85,-12)
            q.update(plume_source_pixels_copied=n,source_pixels_clipped=lost,plume_outside_fissure_px=0,decode_exact=None)
        data.append((a,q,("Tell: crack cue within the measured 2.60 × .85 L strip." if j==1 else "Strike: retain the isolated original sand plume only within the same 2.60 × .85 L strip."),[bg],abs(q["ratio"]-2.6/.85)<(2.6/.85)/3))
    m=simple_phases(tile,["Tell 0.90 s","Strike 0.18 s","Recovery 0.80 s"],affected=(1,2),oldfault="The narrow baked crack and its original sand remain; compare the separate measured fissure plate.")
    portrait_plate(tile,"Obsidian Scarab-Guard, Horn-Toss Fissure",m,data,originals(tile,(1,2)),
          "Show the corrected wider crack from the buried horn; the original plume is not erased from the posed strike.")


def sun_split():
    tile="AT117-5"; floor,bg=land(4); P=255; K=.59; origin=(979,422)
    a,mm,q=bolt_fan(floor,origin,P,K,[2.20]*2,(-90,90),.18,motion="sweep")
    _,_,base=bolt_fan(floor,(origin[0]-3*P,origin[1]),P,K,[3.00],(0,),.18,motion="none")
    # Copy only the old stopped-orb button at the joining point, not a new prop.
    original=np.asarray(Image.open(old("AT26-6_m3")).convert("RGB")); yy,xx=np.ogrid[:a.shape[0],:a.shape[1]]
    orb=(xx-origin[0])**2+(yy-origin[1])**2<=23**2
    oy,ox=np.nonzero(orb); a[oy,ox]=original[oy,ox]; q["original_orb_sample_px"]=int(orb.sum())
    # The first-stage trial is measured on a separate, fully contained mask, then omitted from the second-stage picture.
    q["comparison_stage1_span_L"]=base["rays"][0]["span_L"][0]
    q["split_over_stage1"]=ratios=[r["span_L"][0]/q["comparison_stage1_span_L"] for r in q["rays"]]
    m=simple_phases(tile,["Stage 1 tell 0.90 s","Stage 1 flight 0.62 s","Stage 2 tell 0.76 s"],affected=(3,),oldfault="The short baked crossbar stays on m3; compare the two corrected arms.")
    m[2]["name"]="Stage 2 tell"
    portrait_plate(tile,"Sun-Priestess, Sunburst Split-Orb",m,[(a,q,"Stage 2: two 2.20 L Bolt arms, perpendicular to the 3.00 L Stage 1 flight and meeting at the stopped orb.",[bg],all(abs(v-2.2/3)<(2.2/3)/3 for v in ratios))],originals(tile,(3,)),
        "Keep the stopped orb and short baked lines in the original; show the corrected perpendicular reaches separately.",revision=2)


JOBS={"AT117-1":drown_toll,"AT117-2":mire_grasp,"AT117-3":lance_charge,"AT117-4":horn_fissure,"AT117-5":sun_split}


def neutral_lay(floor, shape, origin, P, K, *, tint, **kw):
    pal=ground.lay.PALETTES["neutral"]
    try:
        ground.lay.PALETTES["neutral"]=tint
        return lay(floor,shape,origin,P,K,palette="neutral",**kw)
    finally:
        ground.lay.PALETTES["neutral"]=pal


def pack_snarl():
    tile="AT116-2"; P=96.4; floor,bg=land(2,(285,90,1385,850)); x,y=550,375
    ivory=("#302A24","#F2E3BC","#B1A17D","#CFC095")
    a,m,q=neutral_lay(floor,"broken-circle",(x,y),P,1,tint=ivory,radius=3.20,motion="none",known_static=True,material="#EBDBB4")
    alpha,p=cutout("EN22-1",130); wolf,wp=cutout("EN12-2",67)
    placement=[(alpha,(x-alpha.width//2,y-alpha.height+6)),(wolf,(x-175,y+46)),(wolf,(x+112,y-51))]
    for im,xy in placement: a=paste_source(a,im,xy)
    yy,xx=np.where(m); bound=int(np.ptp(xx)+1)
    q.update(outer_ring_width_px=bound,alpha_length_px=alpha.width,pack_lengths_px=[wolf.width,wolf.width],
             all_pack_extreme_corners_inside=all(math.hypot(dx-x,dy-y)<3.2*P for im,(px,py) in placement[1:] for dx in (px,px+im.width) for dy in (py,py+im.height)))
    q["flags"].append("cue-not-in-tool")
    moments=simple_phases(tile,["Tell 0.80 s","Strike 0.18 s","Recovery 0.45 s"],takes={1:2,2:2},affected=(1,2))
    portrait_plate(tile,"Alpha Dire Wolf, Pack Snarl",moments,[(a,q,"Warm-ivory 3.20 L broken ring at upright-phone scale, Alpha 1.35 L, two Dire Wolves fully inside.",[p,wp,bg],abs(bound-617)<=6 and abs(alpha.width-130)<=4)],[],
      "Keep posed moments, with the exact scale note on m1 and m2.",revision=2,caption="The howl ring is 3.20 L in radius, 2.4 wolf lengths from his feet.",
      note="The standard Dire Wolf design referenced on the original strip is EN12-2. Broken outline has its standard notch; original jagged fang details remain on the posed strip.")


def olive_pool(floor, origin, P, K, *, pair=False):
    a,m,q=lay(floor,"circle",origin,P,K,radius=.50,motion="none",known_static=True,opaque_core=True)
    dt=ground.lay.edt2d(m); edge=q["dark_px"]+q["light_px"]; width=max(2,round(P*.023*K)); core=dt>edge+width
    red_px=(dt>edge)&~core
    a[red_px]=[205,36,73]
    a[core]=np.rint(floor[core].astype(np.float32)*.15+np.array([105,110,44])*.85).astype(np.uint8)
    if pair:
        _,g,p=lay(a,"ring",origin,P,K,radius=.34,inner_radius=.30,motion="none",known_static=True,opaque_core=True)
        a[g]=[205,36,73]; core=core&~g; q["second_rim"]=p
    red=np.all(a==[205,36,73],axis=-1)|np.all(a==[230,57,98],axis=-1)
    q.update(liquid_reserved_rgb_px=int((red&core).sum()),liquid_pixels=int(core.sum()),diameter_px=int(np.ptp(np.where(m)[1])),exact_rim_px=int((red&m).sum()),decode_exact=None)
    return a,m,q


def acid_stampede():
    tile="AT116-4"; floor,bg=floor_plate(3); P=96.4; origin=(730,362)
    # The named troll cutout includes a little independent splash at its heel; exclude that effect, not the troll.
    cut=Image.open(ROOT/"r5/refs/cut3/EN23-1.png"); w,h=cut.size
    troll,p=cutout("EN23-1",130,"height",exclude=[[(0,round(h*.65)),(round(w*.19),round(h*.65)),(round(w*.27),h),(0,h)]])
    a,lane,q=lay(floor,"lane",(origin[0]-3.60*P,origin[1]),P,1,from_start=True,length=3.60,width=.95,band=.95,
        progress=.95,motion="sweep")
    a,pool,r=olive_pool(a,origin,P,1,pair=True)
    a=paste_source(a,troll,(origin[0]-40,origin[1]-troll.height-13))
    lx=np.where(lane)[1]; ly=np.where(lane)[0]; width,height=int(np.ptp(lx)),int(np.ptp(ly)); size=(width,height)
    t=dict(lane=q,pool=r,lane_size_px=size,troll_height_px=troll.height,projection=q["projection"],flags=[],decode_exact=None)
    moments=simple_phases(tile,["Tell 0.95 s","Strike 0.58 s","Recovery 0.72 s"],affected=(2,3))
    ok=abs(width-347)<=4 and abs(height-92)<=4 and abs(r["diameter_px"]-96)<=3 and abs(troll.height-130)<=4 and r["liquid_reserved_rgb_px"]==0
    portrait_plate(tile,"Bile-Belly Troll, Acid Stampede",moments,[(a,t,"Troll at the completed stop, .95 L wide approach lane behind, 1.00 L olive Troll Bile Pool with a double rim at the stop.",[p,bg],ok)],[],
        "Do not shrink or erase the baked pools. Add separate upright-phone scale proof.",revision=2,caption="The Troll Bile Pool is 1.00 L across, three quarters of his height.")


def snow_shards():
    tile="AT114-2"; floor,bg=floor_plate(5); P=96.4; origin=(550,318)
    wolf,p=cutout("EN18-2",67); a,m,q=bolt_fan(floor,origin,P,1,[2.30]*3,(-35,0,35),.18,motion="sweep")
    a=paste_source(a,wolf,(origin[0]-wolf.width+1,origin[1]-wolf.height//2))
    q.update(lengths_px=[r["span_L"][0]*P for r in q["rays"]],wolf_length_px=wolf.width)
    moments=simple_phases(tile,["Cut-in tell","Cut-in strike / stop","Shatter Shards tell 0.75 s"],takes={3:2},affected=(3,))
    moments[2]["name"]="Shatter Shards tell"
    ok=all(abs(v-222)<=4 for v in q["lengths_px"]) and all(abs(r["heading_deg"]-h)<=2 for r,h in zip(q["rays"],(-35,0,35)))
    portrait_plate(tile,"Snow Stalker, Shatter Shards",moments,[(a,q,"At .70 L body scale, three 2.30 L paths start at the same stopped muzzle, at 0° and ±35°.",[p,bg],ok)],[],
        "The whole rays remain visible on the plate; old m3 is kept as a pose reference.",
        caption="Three lines, each 2.30 L long (more than three wolf lengths), from the place the wolf stopped in moment 2.")


def briar_snags():
    tile="AT113-1"; floor,bg=floor_plate(2); P=300; K=.59; origin=(930,305)
    amber=("#38271D","#EFCA82","#9B743F","#AD8246")
    a,m,q=neutral_lay(floor,"root-circle",origin,P,K,tint=amber,radius=.45,band=.20,motion="none",known_static=True,material="#9B743F")
    yy,xx=np.where(m); width=int(np.ptp(xx)); q.update(width_px=width,exact_danger_px=int((np.all(a==[205,36,73],axis=-1)|np.all(a==[230,57,98],axis=-1))[m].sum()))
    moments=simple_phases(tile,["Bolt tell","Bolt strike","Briar Snags tell 0.60 s"],affected=(3,),oldfault="The painted inner roots show through a larger broken ring, so the original is kept alongside a separate plate.")
    moments[2]["name"]="Briar Snags tell"
    portrait_plate(tile,"Thorn Archer, Briar Snags",moments,[(a,q,"Broken neutral-amber root circle at 0.90 L across. The original body and painted roots remain visibly separate from this plate.",[bg],abs(width-270)<=10 and q["exact_danger_px"]==0)],originals(tile,(3,)),
        "Separate plate: old painted roots would still show through the unfilled centre and open breaks.",revision=2,caption="The root circle is 0.90 L across, 1.3 times the archer's height.")


def leech_bile():
    tile="AT113-2"; floor,bg=floor_plate(3); P=96.4; origin=(550,354)
    u,p=cutout("EN14-2",67); a,m,q=olive_pool(floor,origin,P,1)
    a=paste_source(a,u,(origin[0]-u.width+3,origin[1]-u.height-8))
    q["leech_length_px"]=u.width
    moments=simple_phases(tile,["Cut-in tell","Cut-in strike / stop","Lingering Bile tell 0.60 s"],takes={3:2},affected=(3,))
    moments[2]["name"]="Lingering Bile"
    portrait_plate(tile,"Marsh Leech, Lingering Bile",moments,[(a,q,"One olive patch 1.00 L across at the .70 L leech's Cut-in landing point.",[p,bg],abs(q["diameter_px"]-96)<=3 and abs(u.width-67)<=3)],[],
        "Keep m3 as a pose reference and add separate upright-phone scale proof.",revision=2,caption="The bile patch is 1.00 L across, wider than the leech is long.")


def toad_bile():
    tile="AT113-3"; floor,bg=floor_plate(3); P=301; origin=(885,335)
    a,m,q=olive_pool(floor,origin,P,.59)
    q["baked_centre_estimate_x_on_1100_px_original"]=950
    moments=simple_phases(tile,["Acid Glob tell","Acid Glob strike","Lingering Bile tell 0.60 s"],affected=(3,),
        oldfault="The baked small olive patch stays unchanged. The true 1.00 L patch is on the separate inset; on this pose its right rim would be at the crop edge.")
    moments[2]["name"]="Lingering Bile"
    portrait_plate(tile,"Venom Toad, Lingering Bile",moments,[(a,q,"A whole 1.00 L olive patch, measured at the source close-up's drawn scale. The existing patch is not painted over.",[bg],abs(q["diameter_px"]-300)<=10 and q["liquid_reserved_rgb_px"]==0)],originals(tile,(3,)),
        "Separate plate at the same scale avoids concealing the old paint or risking a clipped rim.",revision=2,caption="The bile patch is 1.00 L across, 1.4 times the toad's height.",
        note="The named centre is about x=900 in the entry. Hand registration on the full unchanged 1,100 px-equivalent clean is about x=950; a 300 px full disk has no safe margin there. On the separate plate only, shift x left to show the full rim.")


JOBS.update({"AT116-2":pack_snarl,"AT116-4":acid_stampede,"AT114-2":snow_shards,"AT113-1":briar_snags,"AT113-2":leech_bile,"AT113-3":toad_bile})
