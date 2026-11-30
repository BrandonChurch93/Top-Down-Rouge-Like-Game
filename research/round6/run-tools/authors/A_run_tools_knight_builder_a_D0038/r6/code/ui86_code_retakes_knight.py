"""Written UI86 code retakes. Rebuild from immutable Round 5; no external synthesis."""
import hashlib
import json
from PIL import Image,ImageDraw,ImageFont
import numpy as np
from scipy.ndimage import binary_dilation, distance_transform_edt, gaussian_filter
from takeover_strip_knight import S,ROOT,old,lay,ground,write_json
from takeover_strip_knight_c import board
from ui86_ribbons_knight import B,labels,matrix,ref_targets

# Hand-tagged old-bracket boundaries (including the baked bracket shadow/furrow)
# against the exact 2x originals, followed by one nearest source-pixel registration.
scope={
1:((1170,380),[(207,72),(321,72),(338,91),(329,128),(308,132),(299,180),(302,227),(322,256),(329,275),(330,322),(197,328),(195,265),(224,250),(236,223),(229,193),(214,153),(199,125)]),
2:((772,270),[(145,149),(181,111),(238,111),(232,152),(260,171),(287,197),(320,223),(353,246),(393,250),(414,254),(427,282),(396,326),(345,322),(336,289),(310,270),(269,245),(233,215),(193,198),(172,215),(151,200)]),
3:((391,1084),[(129,165),(176,112),(235,132),(236,157),(259,171),(307,191),(355,212),(385,220),(411,215),(448,241),(446,270),(411,310),(377,303),(341,282),(336,263),(302,234),(269,223),(228,209),(196,186),(166,202),(134,187)]),
4:((1209,415),[(210,114),(305,112),(315,157),(302,172),(288,188),(288,212),(299,259),(313,319),(333,349),(348,383),(348,416),(236,416),(236,375),(252,350),(263,323),(267,302),(258,265),(246,231),(230,190),(213,171)]),
}
guard_tight={
1:((1170,380),[(-20,4),(156,4),(186,122),(199,164),(224,205),(224,215),(201,216),(188,207),(193,249),(-20,284)]),
2:((772,270),[(228,-4),(600,-4),(600,151),(444,146),(373,132),(296,138),(258,128),(225,88)]),
3:((391,1084),[(187,-10),(563,-10),(562,148),(437,140),(381,126),(311,127),(280,145),(241,145),(215,124),(186,82)]),
4:((1209,415),[(-30,81),(142,73),(174,145),(170,175),(188,220),(215,264),(245,295),(256,313),(245,317),(218,315),(225,352),(185,363),(-30,335)]),
}
donor_safety={
1:(1235,562,1475,800),2:(991,465,1240,690),3:(110,1345,370,1585),4:(1407,510,1668,770),
}
def points(v):
    origin,p=v
    return origin,[(round(x/2),round(y/2)) for x,y in p]

def coded_save(a,n,prov):
    png=S/f"gen/{n}.png"; wt=S/f"clean/{n}.webp"; prompt=S/f"prompts/{n}.txt"
    assert not any(f.exists() for f in (png,wt,prompt)),n
    im=Image.fromarray(a);im.save(png);im.save(wt,"WEBP",lossless=True,method=6,exact=True)
    diff=int(np.any(a!=np.asarray(Image.open(wt).convert("RGB")),axis=2).sum())
    assert not diff
    prov["decoded_RGB_mismatch_px"]=diff;prov["format"]="lossless-exact-palette"
    prompt.write_text("BY CODE: python3 r6/code/ui86_code_retakes_knight.py "+n+"\n"+json.dumps(prov,indent=2,ensure_ascii=False)+"\n")
    write_json(S/f"tmp/{n}_audit.json",prov)

def clipped_patch(a,d):
    origin,poly=points(scope[d])
    mask=matrix(a,origin,poly)
    origg,poly1,gb,bearing=B[d]
    body=matrix(a,*points(guard_tight[d]))|matrix(a,origg,gb)
    hud=np.zeros(mask.shape,dtype=bool); hud[:round(a.shape[0]*.26)]=True
    cnt_body=int((mask&body).sum());cnt_hud=int((mask&hud).sum())
    yy,xx=np.where(mask)
    # On D4 do not touch body/control even by one pixel. Any intersection anywhere
    # else also stops the alteration and yields a separate comparison only.
    rep=dict(removal_mask_px=int(mask.sum()),body_overlap_px=cnt_body,hud_text_overlap_px=cnt_hud,
             old_bracket_polygon_px=[[origin[0]+x,origin[1]+y] for x,y in poly])
    l,t,r,b=map(int,(xx.min()-7,yy.min()-7,xx.max()+8,yy.max()+8))
    s=a[t:b,l:r].astype(np.float32); mm=mask[t:b,l:r]
    outer=binary_dilation(mm,iterations=2)&~mm
    internal=mm&(distance_transform_edt(mm)<=2)
    blend_dist=distance_transform_edt(mm)
    s_lo=gaussian_filter(s,[2.3,2.3,0])
    df=donor_safety[d]
    hh,ww=s.shape[:2]
    candidates=[]
    ranges=[(max(0,l-190),max(0,t-185),min(a.shape[1],r+190),min(a.shape[0],b+185)),df]
    for k,(x0,y0,x1,y1) in enumerate(ranges):
        for y in range(y0,y1-hh,6):
            for x in range(x0,x1-ww,6):
                if float(np.hypot(x-l,y-t))<47:continue
                maskcheck=(mask|body|hud)[y:y+hh,x:x+ww]
                if (maskcheck & binary_dilation(mm,iterations=2)).any():continue
                donor=a[y:y+hh,x:x+ww].astype(np.float32)
                gray=donor.mean(axis=2)
                if float((gray[mm]<88).mean())>.008:continue
                if float((gray[mm]>196).mean())>.12:continue
                # Planar sand is amber, not creature, tile, stone, shrub, shine, or UI.
                bad=((donor[:,:,0]-donor[:,:,1]<22)|(donor[:,:,1]-donor[:,:,2]<17))
                if float(bad[mm].mean())>.032:continue
                raw=float(np.abs(donor[outer]-s[outer]).mean())
                soft=gaussian_filter(donor,[2.3,2.3,0])
                delta=(s_lo-soft)[outer]
                offset=np.clip(np.median(delta,axis=0),-10,10)
                residual=float(np.abs(delta-offset).mean())
                candidates.append((residual+.18*raw+.03*float(abs(offset).sum())+(0 if k else 1),x,y,donor,raw,offset))
    if not candidates:
        raise RuntimeError(f"No same-frame clean sand candidate {d}")
    _,x,y,donor,raw,base=min(candidates,key=lambda q:q[0])
    # Match the local floor gradient with a bounded handoff, spreading the nearby
    # outside-vs-donor low-frequency offset into the inside over eight source px.
    # Exterior remains bit-exact. The texture and all fine detail are same-frame donor.
    d_lo=gaussian_filter(donor,[2.3,2.3,0])
    ds=s_lo-d_lo
    _,ix=distance_transform_edt(~outer,return_indices=True)
    nearby=ds[ix[0],ix[1],:]
    offs=np.clip(gaussian_filter(nearby,[1,1,0]),-12,12)
    correction=offs*np.exp(-blend_dist[...,None]/8)+base*(1-np.exp(-blend_dist[...,None]/8))
    matched=np.clip(np.rint(donor+correction),0,255).astype(np.uint8)
    # Tiny inward-only 1 px join acts just on the visually clean rim of selected polygon,
    # not the bracket pixels. Emphasize donor quickly to avoid the prior ghost.
    alpha=np.minimum(blend_dist/1.5,1)[...,None]
    patch=np.rint(s*(1-alpha)+matched*alpha).astype(np.uint8)
    after=a.copy()
    if not cnt_body and not cnt_hud:
        after[t:b,l:r][mm]=patch[mm]
    changed=np.any(a!=after,axis=2)
    rep.update(method="Same-frame translated sand; brightness/colour matched to 2 px receiving rim; at most 1 px inward only blend; no body cloning.",
               recipient_window_px=[l,t,r,b],donor_window_px=[x,y,x+ww,y+hh],
               raw_exterior_2px_MAD=raw,applied_edge_MAD_from_corrected_donor=float(np.abs(patch.astype(np.float32)-matched)[internal].mean()),
               applied_edge_MAD_from_unadapted_donor=float(np.abs(patch.astype(np.float32)-donor)[internal].mean()),
               applied_inside_MAD_from_unadapted_donor=float(np.abs(patch.astype(np.float32)-donor)[mm].mean()),
               recipient_vs_matched_donor_exterior_2px_MAD=float(np.abs(s[outer]-matched[outer]).mean()),
               changed_outside_removal_px=int((changed&~mask).sum()))
    P=ref_targets[d][1]*a.shape[1]/ref_targets[d][0]
    y1,x1=np.where(matrix(a,origg,poly1))
    basepivot=(int(round(np.median(x1))),int(round(np.median(y1))))
    # Register at the annotated center, unless the nearest clearance within +6 px
    # across the same bracket axis is needed on the very close sideways carrier.
    candidates=[basepivot] if d!=4 else [(basepivot[0]+n,basepivot[1]) for n in [0,2,4,6]]
    keep=None
    evaluated=[]
    for pivot in candidates:
        nhit,new,q=lay(after,"sand-brackets",pivot,P,.60,bearing,palette="neutral",band=.45,known_static=True,material="#c7a46c",progress=1)
        hits=int((new&body).sum())+int((new&hud).sum())
        evaluated.append(dict(pivot=list(pivot),guard_intersection_px=hits))
        if hits==0:
            keep=(nhit,new,q);break
    accepted=(not cnt_body and not cnt_hud and keep is not None and not rep["changed_outside_removal_px"]
              and rep["applied_edge_MAD_from_unadapted_donor"]<=9
              and rep["recipient_vs_matched_donor_exterior_2px_MAD"]<=9)
    rep["placement_candidates"]=evaluated
    if accepted:
        touched,new,q=keep
        output=touched
    else:
        # Terminal/remaining fault: do not present a failed replacement as working gameplay.
        output=a
        demo=a[y:y+hh,x:x+ww].copy()
        demo,new,q=lay(demo,"sand-brackets",(demo.shape[1]//2,demo.shape[0]//2),P,.60,bearing,palette="neutral",band=.45,known_static=True,material="#c7a46c",progress=1)
    q["paired_sample_reach_px"]=ground.lay.paired_reach(q["dark_px"],q["light_px"])
    q["dark_colour_on_neutral_mark_px"]=0
    rep["mark"]=q
    rep["replace_screen"]=accepted
    rep["fault"]=None if accepted else (
         f"entry asks for the bracket to be replaced; removal by code would touch carrier or HUD, {cnt_body+cnt_hud} px"
         if cnt_body or cnt_hud else
         f"entry asks for the bracket to be replaced; new registration would touch carrier or HUD, {min(z['guard_intersection_px'] for z in evaluated)} px"
         if keep is None else
         f"seam above 9/255; raw donor {rep['applied_edge_MAD_from_unadapted_donor']:.2f}, corrected exterior {rep['recipient_vs_matched_donor_exterior_2px_MAD']:.2f}")
    ssl=(slice(t,b),slice(l,r))
    tiles=[a[ssl],after[ssl],output[ssl] if accepted else demo]
    return output,rep,tiles

def d3_ribbon(a,i):
    # 852x1846 slots bottom (including stroke) ends before y=247. Covers only the
    # caption column; all body geometry elsewhere remains the Round 5 source.
    im=Image.fromarray(a);w,h=im.size
    g=ImageDraw.Draw(im)
    x0,x1=round(w*.048),round(w*.952)
    y0,y1=round(h*.137),round(h*.226)
    # The tip of the old slanted Shards ribbon rises above that horizontal region.
    # Copy a tiny same-frame ice strip within its measured palette footprint only.
    if i==4:
        target=a[229:y0,578:674].copy()
        Y,X=np.mgrid[229:y0,578:674]
        edge=((target[:,:,0]<96)&(target[:,:,1]<88)&(target[:,:,2]<72))|((target[:,:,0]>118)&(target[:,:,0]>target[:,:,2]+23.0)&(target[:,:,1]>target[:,:,2]+12.0))
        edge &= (Y>(245-.14*(X-601))) & (X>590) & (X<670)
        sample=a[244:244+len(Y),689:785].copy()
        target[edge]=sample[edge]
        im.paste(Image.fromarray(target),(578,229))
    g.rounded_rectangle((x0,y0,x1,y1),radius=8,fill="#272321",outline="#ba8f54",width=3)
    g.rounded_rectangle((x0+5,y0+5,x1-5,y1-5),radius=5,outline="#745d40",width=1)
    face=ImageFont.truetype("DejaVuSerif.ttf",34)
    words=labels[i].split()
    j=min(range(1,len(words)),key=lambda u:abs(face.getlength(" ".join(words[:u]))-face.getlength(" ".join(words[u:]))))
    words=[" ".join(words[:j])," ".join(words[j:])]
    bxs=[]
    for j,line in enumerate(words):
        xy=(w//2,round((y0+y1)/2+(j-.5)*43))
        g.text(xy,line,font=face,fill="#fbebd1",anchor="mm")
        bxs.append(list(g.textbbox(xy,line,font=face,anchor="mm")))
    return np.asarray(im),dict(ribbon_box=[x0,y0,x1,y1],slot_max_y=247,
                               slot_clearance_px=y0-247,baselines_deg=0,
                               text_ink_boxes=bxs,announced_copy=labels[i],
                               old_slanted_ribbon_tip_adjusted=i==4)

def main():
    for d in range(1,5):
        for i in ([3,4,5] if d==3 else [3]):
            orig=old(f"UI54-{d}_m{i}")
            a=np.asarray(Image.open(orig).convert("RGB"))
            nm=f"UI86-{d}_m{i}_c_t2"
            t1=np.asarray(Image.open(S/f"clean/{nm[:-1]}1.webp").convert("RGB"))
            prov=dict(original=str(orig.relative_to(ROOT)),fixture="Layout fixture: values not modelled",
                      runtime="UNKNOWN",independently_written_fault=True,unchanged_original_sha256=hashlib.sha256(a.tobytes()).hexdigest())
            if i==3:
                output,rep,samples=clipped_patch(a,d)
                prov["sand"]=rep
                if d==4 and (rep["body_overlap_px"] or rep["hud_text_overlap_px"] or
                              all(z["guard_intersection_px"] for z in rep["placement_candidates"])):
                    prov["terminal_stop"]="No new altered screen; retained t1 original Bracket. Comparator only."
                txt=["Original","Donor patch" if rep["replace_screen"] else "Patch diagnostic only",
                     "1.50 × 0.45 L on scene" if rep["replace_screen"] else "Exact check, not on scene"]
                proof=board(samples,txt,cols=3)
                im=Image.fromarray(proof)
                im.resize((im.width*2,im.height*2),Image.Resampling.NEAREST).save(S/f"tmp/UI86-{d}-sand-at200_t2.png")
                coded_save(proof,f"UI86-{d}_plate2_t2",dict(prov))
                # Existing non-phone ribbons are unchanged by the named Sand retake.
                if d!=3:
                    box=json.loads((S/f"tmp/{nm[:-1]}1_audit.json").read_text())["box"]
                    x0,y0,x1,y1=box
                    output=output.copy();output[y0:y1+1,x0:x1+1]=t1[y0:y1+1,x0:x1+1]
                    prov["ribbon_retained"]=box
            else:
                output=a
            if d==3:
                output,r=d3_ribbon(output,i);prov.update(r)
            if "terminal_stop" not in prov:
                coded_save(output,nm,prov)
            print(nm,json.dumps({k:v for k,v in prov.items() if k in {"sand","terminal_stop","slot_clearance_px"}}),flush=True)

if __name__=="__main__": main()
