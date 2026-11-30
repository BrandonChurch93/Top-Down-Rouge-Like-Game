"""One floor-only JOIN per desk-named strip-drift fault; no body or mark treatment."""
import hashlib
import json
import sys
from PIL import Image,ImageDraw
import numpy as np
from scipy.ndimage import distance_transform_edt
from takeover_strip_knight import S,ROOT,old,write_json

jobs={
"AT108-2":{"m10":(2,12.50),"m11":(2,12.73),"m11a":(3,14.43)},
"AT108-3":{"m5":(2,33.10),"m10":(2,15.17)},
"AT110-1":{"m4":(3,9.72)},
"AT110-2":{"m8":(2,17.33)},
"AT110-4":{"m5":(2,10.62)},
"AT111-1":{"m4":(1,16.80),"m5":(1,17.13)}}
donors={"AT108-2":"AT16-2","AT108-3":"AT16-3","AT110-1":"AT18-1","AT110-2":"AT18-2","AT110-4":"AT18-4","AT111-1":"AT19-1"}

# Coordinates from same-size 400-wide reads. Never copy any donor foreground or
# baked mark to another pose. Old source lines reaching the rim are protected
# even where that veto sacrifices a bit-for-bit border substitution.
common_donor_guard={
 "AT108-2":[[(105,9),(159,9),(172,70),(173,137),(187,193),(91,194),(52,141),(91,97)]],
 "AT108-3":[[(40,-6),(121,-6),(132,20),(142,44),(151,89),(146,113),(76,123),(38,107),(30,53)]],
 "AT110-1":[[(31,156),(67,75),(78,34),(106,32),(119,19),(148,19),(146,109),
             (132,155),(144,178),(101,188),(46,177)],
            [(119,145),(183,109),(204,117),(219,151),(214,174),(191,195),(149,172)]],
 "AT110-2":[[(241,10),(304,8),(308,31),(261,47),(230,33)],
             [(173,26),(248,25),(270,51),(270,162),(250,188),(150,190),(159,108)]],
 "AT110-4":[[(60,54),(114,54),(141,104),(148,146),(141,159),(62,158)],
            [(139,129),(257,66),(301,73),(343,123),(350,168),(320,204),(143,149)]],
 "AT111-1":[[(82,-4),(323,-4),(327,25),(299,41),(292,64),(227,64),(180,44),(166,65),(104,65),(78,25)],
            [(147,39),(250,45),(262,155),(142,158)]],
}
target_guard={
 "AT108-2_m10":[[(253,70),(339,70),(343,183),(244,187)]],
 "AT108-2_m11":[[(244,78),(337,79),(346,197),(246,199)]],
 "AT108-2_m11a":[[(245,25),(341,27),(349,196),(239,197)]],
 "AT108-3_m5":[[(23,79),(50,38),(216,36),(300,65),(332,135),(315,182),(56,166),(43,116)]],
 "AT108-3_m10":[[(108,87),(133,65),(175,41),(337,30),(354,62),(312,105),(309,156),(274,194),(108,184)]],
 "AT110-1_m4":[[(12,114),(38,102),(63,50),(122,42),(180,86),(141,166),(72,177),(16,156)]],
 "AT110-2_m8":[[(166,44),(263,44),(271,180),(163,183)]],
 "AT110-4_m5":[[(75,47),(176,46),(216,140),(207,154),(74,151)]],
 "AT111-1_m4":[[(82,-8),(323,-8),(326,25),(294,62),(273,66),(277,168),(151,168),(100,63),(78,23)]],
 "AT111-1_m5":[[(82,-8),(325,-8),(327,24),(302,62),(277,64),(262,164),(150,172),(93,95),(99,55),(79,25)]],
}

def read(p):return np.asarray(Image.open(p).convert("RGB"))
def mask(shape,polys):
    h,w=shape; v=Image.new("L",(w,h));d=ImageDraw.Draw(v)
    for p in polys:d.polygon([(round(x*w/400),round(y*w/400)) for x,y in p],fill=255)
    return np.asarray(v)>0
def smooth(t):
    x=np.clip(t,0,1)
    return x*x*(3-2*x)
def norm(a):
    return np.asarray(Image.fromarray(a).resize((1100,619),Image.Resampling.LANCZOS))
def mad(a,b):
    return float(np.abs(np.asarray(a,dtype=np.int16)-np.asarray(b,dtype=np.int16)).mean()) if a.size else 0.
def hashfile(p):return hashlib.sha256(p.read_bytes()).hexdigest()

def one(tile,key,srcn,fault,*,audit=False):
    stem=f"{tile}_{key}";pic=stem+"_t2"
    raw=S/f"gen/{stem}_t1.png"; shipped=S/f"clean/{stem}_t1.webp";donor=old(donors[tile]+"_m1")
    A=read(shipped); D=read(donor); h,w=A.shape[:2]
    assert read(raw).shape==A.shape
    assert D.shape[0] == h and D.shape[1] in [w,w+1]
    B=D[:,:w].copy()
    h,w=A.shape[:2]
    Y,X=np.indices((h,w)); edge=np.minimum.reduce((Y,X,h-1-Y,w-1-X))
    outline=mask((h,w),common_donor_guard[tile]+target_guard[stem])
    exact_donor=np.all(B==[205,36,73],axis=2)|np.all(B==[230,57,98],axis=2)
    exact_src=np.all(A==[205,36,73],axis=2)|np.all(A==[230,57,98],axis=2)
    # A mark as broad as AT16-3’s lane remains excluded by polygon, including
    # translucent fill. Exact colour veto adds coverage beyond these guards.
    guard=outline|exact_donor|exact_src
    if tile=="AT108-3":
        # Fitted from the released donor itself; translucent lane fill and
        # both antialias collars are excluded, not only saturated red pixels.
        guard |= ((Y >= .535*X-20)&(Y <= .535*X+112))|(np.abs(Y-(904-.539*X))<=15)
    pike_endcaps=tile=="AT110-2"
    if pike_endcaps:
        # Strong encoded red spans x13..495 and x1175..1657, y490..511.
        # Include surrounding compression effect; the native outer 8 is clear.
        guard |= ((Y>=482)&(Y<=520)&(((X>=9)&(X<=507))|((X>=1163)&(X<=w-10))))
    dz=distance_transform_edt(~guard)
    band=1-smooth((edge-32)/92)
    # 21 px guard feather reduces edge seams without carrying marked pixels over.
    relief=dz/21
    if pike_endcaps:
        # Preserve the valid 8 px floor rim before handoff; the two ends have
        # a shorter taper on their edge-facing side, never over the annotation.
        relief=np.maximum(relief,np.clip((16-edge)/8,0,1)*np.minimum(1,dz))
    wt=band*smooth(relief)
    inside=wt<=0
    full=wt>=1
    out=np.rint(A*(1-wt[...,None])+B*wt[...,None]).astype(np.uint8)
    change=np.any(out!=A,axis=2)
    assert not (change & (guard|inside)).any()
    assert np.array_equal(out[full],B[full])
    return_normal=norm(out);ref=norm(D); raw_normal=norm(A); rim=np.ones((619,1100),dtype=bool)
    rim[16:-16,16:-16]=False
    border=mad(return_normal[rim],ref[rim]);raw_mad=mad(raw_normal[rim],ref[rim])
    outer=edge<8
    author_gate="Numerics only. Desk 200% seam/ghost check and game-size art read still pending."
    t=dict(picture=pic,sect=srcn,source=str(shipped.relative_to(ROOT)),original_raw=str(raw.relative_to(ROOT)),
           donor=str(donor.relative_to(ROOT)),raw_t1_kept=True,source_sha256=hashfile(shipped),
           raw_sha256=hashfile(raw),donor_sha256=hashfile(donor),raw_size_px=[w,h],donor_size_px=list(D.shape[1::-1]),
           registration="Unshifted x/y; donor width 1672 is cropped by its rightmost 1 pixel where needed; no resampling, copied bodies, or object repaint.",
           working_pick="Written single strip-drift floor-only JOIN; 32 px donor perimeter, smooth 92 px inward handoff, sink feather 21 px to protected regions. No treatment inside protected shapes.",
           cited_desk_border_mad=fault,replayed_shipped_t1_border_mad=raw_mad,t2_normalized_border_mad=border,
           t2_outer8_mad_against_corresponding_donor=mad(out[outer],B[outer]),
           t2_outer8_on_full_weight_pixels_mad=mad(out[outer&full],B[outer&full]),
           exact_donor_pixels=int(full.sum()),unmodified_delivered_t1_interior_pixels=int(inside.sum()),changed_px=int(change.sum()),
           protected_px=int(guard.sum()),guard_incursion_px=0,changed_outside_declared_mask_px=0,
           new_exact_danger_px=int(((np.all(out==[205,36,73],axis=2)|np.all(out==[230,57,98],axis=2))&~exact_src).sum()),
           guard_veto_on_outer8_px=int(((wt<1)&outer).sum()),visual_status=author_gate,
           flags=["join-by-code","lossless-join"])
    if pike_endcaps:
        t["working_pick"] += " The clear native outer 8 follows the donor; pike-strip endcaps + compression collar are excluded, with shorter edge-facing taper."
    assert t["new_exact_danger_px"]==0,t
    if audit:
        return t
    assert t["guard_veto_on_outer8_px"]==0,("Full donor outer edge incompatible with protected anatomy, props or cues; no take written",t)
    png=S/f"gen/{pic}.png"; dst=S/f"clean/{pic}.webp"; pt=S/f"prompts/{pic}.txt"
    assert not any(p.exists() for p in (png,dst,pt)),pic
    im=Image.fromarray(out);im.save(png);im.save(dst,"WEBP",lossless=True,method=6,exact=True)
    diff=int(np.any(out!=read(dst),axis=2).sum());assert diff==0
    t["lossless_decode_RGB_diff_px"]=diff
    Image.fromarray(np.uint8(np.rint(wt*255))).save(S/f"tmp/{pic}_join_mask.png")
    pt.write_text("BY CODE: python3 r6/code/at_border_written_join_knight.py "+tile+"\n"
                  +json.dumps(t,ensure_ascii=False,indent=2)+"\n")
    return t

def tile_run(tile):
    r=[one(tile,key,n,fault) for key,(n,fault) in jobs[tile].items()]
    p=S/f"tests/{tile}.json";j=json.loads(p.read_text())
    for q in r:
        e=next(e for e in j["entries"] if e["n"]==q["sect"])
        e["pics"]=list(dict.fromkeys(e.get("pics",[])+[q["picture"]]))
        e.setdefault("code",[]).append(dict(what=f"{q['picture']} floor-only retake",tool="Native donor replay / declared mask",
                        command=f"python3 r6/code/at_border_written_join_knight.py {tile}",
                        value=q,limit="Border MAD ≤9.0/255, 0 guard changes, decode diff 0; author does not tick 200% visual seam.",
                        **{"pass":q["t2_normalized_border_mad"]<=9.0}))
        e.setdefault("written_join_retakes",[]).append(q["picture"])
    write_json(p,j)
    p=S/f"notes/{tile.split('-')[0]}.json";j=json.loads(p.read_text())
    x=j["tiles"][tile]
    x["floorJOINWrittenRetakes"]=[dict(picture=q["picture"],from_m1=q["donor"],normalized_border=q["t2_normalized_border_mad"],
                                      floor_only=True,**{"from":"single written retake, desk choice pending"}) for q in r]
    write_json(p,j)
    for q in r:
        print(q["picture"],round(q["replayed_shipped_t1_border_mad"],2),round(q["t2_normalized_border_mad"],2),
              round(q["t2_outer8_mad_against_corresponding_donor"],2),q["guard_veto_on_outer8_px"],"guard/extra/decode",
              q["guard_incursion_px"],q["new_exact_danger_px"],q["lossless_decode_RGB_diff_px"],flush=True)

def record_terminal(tile):
    """Latest lead ruling, four retained t1s only. No pictures are materialized."""
    reason={
        "AT108-3":"Both baked diagonals touch the specified Round 5 donor edge. Substituting its full outer eight would transplant marks.",
        "AT111-1":"The gate touches the top edge. Substituting the full donor outer eight changes the kept gate.",
    }[tile]
    tp=S/f"tests/{tile}.json"; tj=json.loads(tp.read_text())
    npth=S/f"notes/{tile.split('-')[0]}.json"; nj=json.loads(npth.read_text())
    nt=nj["tiles"][tile]
    terminal=[]
    for key,(n,fault) in jobs[tile].items():
        pic=f"{tile}_{key}_t1"; never=f"{tile}_{key}_t2"
        assert (S/f"clean/{pic}.webp").exists()
        assert not any(p.exists() for p in (S/f"clean/{never}.webp",S/f"gen/{never}.png",S/f"prompts/{never}.txt"))
        audit=one(tile,key,n,fault,audit=True)
        protected=audit["t2_normalized_border_mad"]
        outer=audit["t2_outer8_mad_against_corresponding_donor"]
        entry=next(e for e in tj["entries"] if e["n"]==n)
        note=(f"MEASURED desk border fault {fault:.2f}/255 (limit 9). No-file protected-floor audit: "
              f"border {protected:.2f}/255, native outer-eight MAD {outer:.2f}/255. "
              f"STATED Root: class 3 floor drift; show t1, no JOIN. {reason}")
        entry["code"]=[e for e in entry["code"] if e["what"] != f"{pic} terminal listed border drift"]
        entry["code"].append(dict(what=f"{pic} terminal listed border drift",tool="Desk normalized border; native donor and protected no-file audit",
                            command=f"python3 r6/code/at_border_written_join_knight.py --audit {tile}",
                            value=note,limit="Border MAD ≤9.0/255, native outer eight exact, floor-only",
                            **{"pass":False}))
        moment=next(m for m in nt["moments"] if str(m["k"])==key[1:])
        marker=f"Class 3 floor drift: border MAD {fault:.2f}/255 (limit 9); show t1."
        prior=moment.get("captionExtra","")
        if marker not in prior:
            moment["captionExtra"]=(prior+" " if prior else "")+marker
        terminal.append(dict(picture=pic,classification=3,decision="terminal shown t1, no JOIN",
                             desk_border_mad=fault,protected_no_file_border_mad=round(protected,2),
                             protected_no_file_outer8_mad=round(outer,2),note=note))
    nt["terminalFloorDrift"]=terminal
    write_json(tp,tj)
    write_json(npth,nj)
    print(tile,*[e["picture"] for e in terminal],flush=True)

if __name__=="__main__":
    if sys.argv[1]=="--audit":
        for tile in sys.argv[2:]:
            for key,(n,fault) in jobs[tile].items():
                print(json.dumps(one(tile,key,n,fault,audit=True)))
    elif sys.argv[1]=="--record-terminal":
        for tile in sys.argv[2:]:record_terminal(tile)
    else:
        for tile in sys.argv[1:]:tile_run(tile)
