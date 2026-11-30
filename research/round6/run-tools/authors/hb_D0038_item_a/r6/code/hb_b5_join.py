"""D0038 B5: lossless LR226 code joins and separately gated controls; no painting."""
import argparse
import hashlib
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt

from hb_join_w4 import MASKS, PROTECT, REFINED, drawmask, register
from hb_landed_records import R, W, danger

PROOFS = [f"AT161-2_m{k}" for k in (1, 2, 3)] + ["AT171-2_m1", "AT173-2_m1"]
CANDIDATES = [f"AT{s}-2_m{k}" for s, keys in [(163, (1, 2)), (165, (1, 2)), (167, (1, 2)), (169, (1,))] for k in keys]
R5 = R.parent / "game/references/drafts/round-5/clean"

# Polygons on 418 x 235 views. These are old paint extents, never bodies;
# manual corrections can include ghost paint that the pink window cannot see.
FOOT = {
    "AT165-2_m1": [[(100,105),(119,104),(134,87),(163,88),(180,101),(187,105),
                    (220,105),(242,128),(222,151),(108,151),(96,145),(98,128)],MASKS["AT165-2_m1"][1]],
    "AT165-2_m2": [[(98,123),(112,112),(122,95),(151,91),(176,95),(190,106),
                    (221,108),(239,129),(220,151),(98,151)],MASKS["AT165-2_m2"][1]],
    "AT167-2_m1": [[(70,142),(132,130),(148,130),(147,96),(176,88),(246,87),
                    (252,137),(221,142),(215,157),(70,157)],MASKS["AT167-2_m1"][1]],
    "AT167-2_m2": [[(70,144),(141,134),(151,122),(148,89),(258,87),(257,139),
                    (217,141),(212,156),(70,156)],MASKS["AT167-2_m2"][1]],
    "AT169-2_m1": [[(22,130),(210,130),(210,160),(22,160)],*MASKS["AT169-2_m1"][1:]],
}
# Shadow must not be included in body. These are manual native-raster mattes
# of the printed poses; art inside is never drawn or copied from another pose.
BODY_ONLY = {
    "AT163-2_m1": REFINED["AT163-2_m1"][:4],
    "AT163-2_m2": REFINED["AT163-2_m2"][:7],
    "AT169-2_m1": REFINED["AT169-2_m1"][:5],
    "AT165-2_m1": [
        [(36,119),(38,107),(45,97),(56,89),(68,82),(82,79),(88,77),(90,85),(94,80),
         (96,92),(102,96),(101,102),(94,104),(93,112),(91,120),(95,126),(91,133),
         (91,138),(101,138),(104,142),(102,145),(87,145),(79,142),(68,138),(60,141),
         (49,139),(46,142),(45,149),(39,151),(35,148),(35,141),(38,132),(43,124)],
        [(64,106),(77,108),(90,115),(101,119),(112,124),(116,120),(124,117),(127,122),
         (134,123),(136,118),(141,127),(140,130),(144,133),(136,135),(134,141),(130,136),
         (126,137),(123,140),(119,140),(120,135),(112,135),(116,129),(103,126),(92,122),(78,117),(62,113)]],
    "AT165-2_m2": [
        [(34,115),(38,103),(46,99),(59,96),(65,91),(76,88),(86,85),(94,89),(98,96),
         (99,88),(102,94),(103,105),(105,111),(100,117),(95,116),(95,121),(90,127),
         (92,134),(101,135),(103,139),(98,142),(85,142),(73,141),(66,139),(54,142),
         (46,140),(42,144),(42,150),(33,152),(29,149),(29,142),(33,135),(37,127),(43,122)],
        [(70,112),(85,119),(93,123),(102,129),(113,131),(118,124),(124,123),(122,129),
         (131,128),(130,135),(135,134),(135,139),(130,140),(134,144),(129,145),(125,143),
         (120,147),(115,147),(115,143),(102,143),(105,138),(97,135),(91,132),(82,128),(70,119)]],
    "AT167-2_m1": [
        [(9,111),(19,99),(36,94),(47,93),(47,88),(18,90),(13,85),(34,76),(52,74),
         (55,72),(47,66),(20,69),(17,62),(33,58),(54,53),(58,56),(60,50),(64,53),
         (66,73),(78,73),(80,54),(84,54),(86,78),(97,79),(106,82),(118,88),(123,97),
         (126,106),(136,111),(148,117),(154,125),(157,132),(153,134),(147,127),(138,122),
         (130,120),(123,117),(124,123),(132,128),(140,130),(145,126),(147,129),(145,134),
         (141,140),(134,142),(127,141),(119,136),(111,126),(108,121),(106,128),(103,134),
         (109,139),(111,145),(111,149),(103,153),(94,153),(89,150),(87,143),(84,137),
         (79,132),(76,128),(69,128),(65,127),(61,129),(58,135),(55,139),(55,146),(50,148),
         (41,147),(37,144),(37,139),(40,134),(42,128),(43,122),(39,119),(43,112),(32,111),(22,114)]],
    "AT167-2_m2": [
        [(9,113),(21,99),(35,95),(50,92),(46,88),(18,91),(15,85),(30,79),(50,75),
         (56,66),(48,65),(19,70),(16,64),(35,58),(55,54),(60,56),(61,51),(65,53),
         (69,73),(77,73),(80,56),(85,55),(89,75),(103,78),(109,82),(118,91),(124,95),
         (127,84),(124,76),(122,66),(125,60),(130,57),(138,56),(143,59),(146,65),(145,70),
         (140,74),(136,70),(138,66),(135,63),(132,66),(133,74),(138,80),(143,89),(143,97),
         (140,104),(134,108),(131,111),(137,115),(147,113),(151,105),(155,102),(153,112),
         (151,117),(144,122),(134,122),(126,118),(119,115),(115,109),(111,114),(111,121),
         (107,126),(108,132),(114,140),(116,146),(111,150),(103,151),(97,148),(93,140),
         (86,136),(79,132),(72,129),(63,128),(57,131),(55,139),(53,146),(48,148),(38,147),
         (35,144),(38,136),(42,130),(44,123),(40,117),(45,110),(31,111),(23,115)]],
}
# Only assessed, positively identified old paint in the inner matte fringe.
# Empty is not blanket permission to recolour near a naturally red object.
FRINGE = {
    "AT163-2_m1": [[(55,130),(126,130),(134,161),(55,161)]],
    "AT163-2_m2": [[(43,130),(121,130),(126,161),(43,163)]],
    "AT165-2_m1": [[(34,133),(106,133),(109,152),(34,153)]],
    "AT165-2_m2": [[(27,133),(104,133),(110,153),(27,153)]],
    "AT167-2_m1": [[(74,136),(104,133),(122,156),(74,158)]],
    "AT167-2_m2": [[(75,134),(111,131),(121,157),(75,160)]],
    "AT169-2_m1": [[(58,148),(79,145),(80,161),(58,161)],[(108,144),(128,142),(130,154),(111,157)]],
}
INHERITED = {
    "AT163": ("EN67-2", "Drowned Bell-Captain"),
    "AT165": ("EN69-2", "Sand-Khan of the Jackals"),
    "AT167": ("EN71-2", "Mammoth Bull"),
    "AT169": ("EN73-2", "Marshal of Ruin"),
}


def rgb(path):
    return np.asarray(Image.open(path).convert("RGB"))


def mask_image(path, shape):
    return np.asarray(Image.open(path).convert("L").resize(shape[::-1], Image.Resampling.NEAREST)) > 127


def save_mask(p, a):
    Image.fromarray(a.astype(np.uint8)*255).save(p)


def expand(a, n):
    return distance_transform_edt(~a) <= n if a.any() else a.copy()


def old_path(pic):
    sheet = pic.split("-")[0]
    records = json.loads((R / f"jobs/hb_landed_{sheet}_t1.json").read_text())
    return Path(next(r["images"][0] for r in records if r["pic"] == pic))


def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def paired_blur_mean(arr, mask, sigma=15):
    def blur(m):
        return cv2.GaussianBlur(m, (0, 0), sigma, borderType=cv2.BORDER_REFLECT_101)
    support = blur(mask.astype(np.float32))
    return np.array([(blur(arr[..., k].astype(np.float32)*mask)[mask]/support[mask]).mean() for k in range(3)])


def test_context(image, footprint, body, join, quiet):
    # Quiet is shared by output and control. Match the bands, omit merely
    # within-body separations, and don't sample cast shadows as clean floor.
    inside = (distance_transform_edt(join) <= 8) & join & quiet
    outside = expand(join, 8) & ~join & quiet
    ring = expand(join, 40) & ~join & quiet
    core = footprint & ~body
    return core, ring, inside, outside


def assay(arr, ctx):
    core, ring, inside, outside = ctx
    if not all(m.any() for m in ctx):
        raise ValueError("empty test region")
    la = danger.to_lab(arr[core])
    a_in = float(la[:, 1].mean())
    a_out = float(danger.to_lab(arr[ring])[:, 1].mean())
    hit = int((np.min([np.linalg.norm(la-c, axis=1) for c in danger.DLAB], axis=0) < danger.DE_WINDOW).sum())
    i, o = paired_blur_mean(arr, inside), paired_blur_mean(arr, outside)
    plain_i, plain_o = arr[inside].mean(axis=0), arr[outside].mean(axis=0)
    return dict(core_px=int(core.sum()), ring_px=int(ring.sum()), inner_band_px=int(inside.sum()),
                outer_band_px=int(outside.sum()), danger_px=hit, core_a=a_in, ring_a=a_out,
                a_delta=abs(a_in-a_out), seam_rgb=float(np.abs(i-o).mean()),
                seam_plain_supplement=float(np.abs(plain_i-plain_o).mean()),
                inner_mean_rgb=i.tolist(), outer_mean_rgb=o.tolist())


def variations(arr):
    h,w=arr.shape[:2]
    for dx,dy in [(-1,0),(1,0),(0,-1),(0,1)]:
        yield f"shift_{dx}_{dy}", cv2.warpAffine(arr, np.float32([[1,0,dx],[0,1,dy]]), (w,h),
                                                 flags=cv2.INTER_NEAREST,borderMode=cv2.BORDER_REFLECT_101)
    src = Image.fromarray(arr)
    for name, method in [("lanczos",Image.Resampling.LANCZOS),("bicubic",Image.Resampling.BICUBIC)]:
        # Fixed-pixel masks, same-size final decode after a 1100-wide proof.
        yield name, np.asarray(src.resize((1100, round(h*1100/w)), method).resize((w,h),method))


def report_test(arr, old, comparator, ctx):
    shown, before, clean = [assay(a, ctx) for a in (arr, old, comparator)]
    lim = clean["seam_rgb"] + 3.0
    vm = {n:assay(v,ctx) for n,v in variations(arr)}
    vc = {n:assay(v,ctx) for n,v in variations(comparator)}
    t = {k:max(abs(m[k]-shown[k]) for m in vm.values()) for k in ("a_delta","danger_px","seam_rgb")}
    t["seam_minus_control"] = max(abs((m["seam_rgb"]-vc[n]["seam_rgb"])-(shown["seam_rgb"]-clean["seam_rgb"])) for n,m in vm.items())
    return dict(shown=shown, original=before, markless_control=clean, seam_limit=lim,
                a_numeric=shown["danger_px"]==0 and shown["a_delta"]<=3,
                b_numeric=shown["seam_rgb"]<=lim, tolerance=t, shifted_or_filtered=vm)


def get_kb(st, pic):
    if pic.startswith("AT173"):
        d=st/"kb/hbb173"
        accepted, old, control = d/f"{pic}_t2.webp",d/"R5_AT83-2_m1_clean.webp",d/"R5_AT83-2_m3_clean_markless.webp"
        a=rgb(old); h,w=a.shape[:2]
        footprint=mask_image(d/f"{pic}_oldmark_footprint.png",(h,w))
        mask=mask_image(d/f"{pic}_join_mask_grown14.png",(h,w))
        b=np.zeros((h,w),bool)
        quiet=~drawmask((w,h), [[(267,0),(417,0),(417,235),(267,235)]])
        return old,accepted,control,footprint,b,mask,quiet
    d=st/"ka"
    old, accepted = d/"r5/clean/AT81-2_m1_t1.webp",d/f"r6/clean/{pic}_t2.webp"
    control = next(R5.glob("* AT81-2_m3 - Clean -*.webp"))
    a=rgb(old);h,w=a.shape[:2]
    b=mask_image(d/"r6/tmp/D0038_knight_a/AT171-2_m1_old_body_matte.png",(h,w))
    mask=mask_image(d/f"r6/tmp/{pic}_t2_join_mask.png",(h,w))
    # Received historical envelope; report that this is not an independent outline.
    footprint=mask.copy()
    quiet=~expand(b,24)
    return old,accepted,control,footprint,b,mask,quiet


def own_control(pic):
    src=old_path(pic); a=rgb(src); h,w=a.shape[:2]
    f=drawmask((w,h),MASKS[pic])
    b=drawmask((w,h),BODY_ONLY.get(pic,[PROTECT[pic]]))
    m=mask_image(R/f"code/{pic}_t2_join_mask.png",(h,w))
    other="AT161-2_m2" if not pic.endswith(("_m1","_m2")) else "AT161-2_m3"
    control=R/f"clean/{other}_t2.webp"
    quiet=~expand(drawmask((w,h),[PROTECT[pic],PROTECT[other]]),10)
    return src,R/f"clean/{pic}_t2.webp",control,f,b,m,quiet


def proof(st):
    results={}
    for p in PROOFS:
        old,accepted,comp,f,b,m,q=get_kb(st,p) if p in PROOFS[3:] else own_control(p)
        old_a,accepted_a,comp_a=rgb(old),rgb(accepted),rgb(comp)
        if comp_a.shape!=old_a.shape:
            comp_a=np.asarray(Image.fromarray(comp_a).resize(old_a.shape[1::-1],Image.Resampling.LANCZOS))
        res=report_test(accepted_a,old_a,comp_a,test_context(accepted_a,f,b,m,q))
        res.update(original_path=str(old),accepted_path=str(accepted),markless_path=str(comp),
                   accepted_sha256=digest(accepted), proof_class="previous desk pass",
                   actual_join_mask_px=int(m.sum()))
        results[p]=res
        print(p, "accepted fraction checks:", [(z, res[z]) for z in ("a_numeric","b_numeric")],
              "t2/R5/control", [(x, res[x]["danger_px"], round(res[x]["a_delta"],5),
                                 round(res[x]["seam_rgb"],5)) for x in ("shown","original","markless_control")],
              "limit",round(res["seam_limit"],5),"tolerance",res["tolerance"],flush=True)
    (st/"proof.json").write_text(json.dumps(results,indent=2)+"\n")


def show_board(out, results):
    font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",28)
    sm=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",19)
    canvas=Image.new("RGB",(1820,len(results)*305+93),"#17191b")
    d=ImageDraw.Draw(canvas)
    d.text((20,15),"B5: existing floor repaint joined by code. Review candidates, not approved pictures.",font=font,fill="white")
    d.text((20,54),"Reduced preview. Use the full review sheet for the two requested sizes.",font=sm,fill="#e4d8aa")
    review=[]
    for idx,(pic,r) in enumerate(results.items()):
        clean=Image.open(out/f"{pic}_B5_join.webp").convert("RGB")
        # For a single practical board, retain 1100 px pixel-grid width in the
        # proof assets; show an honest fixed-size context on the combined sheet.
        g=clean.resize((1100,round(1100*clean.height/clean.width)),Image.Resampling.LANCZOS)
        full=g.resize((2200,g.height*2),Image.Resampling.NEAREST)
        xbox=r["review_crop_200"]
        crop=full.crop(tuple(xbox))
        g.save(out/f"{pic}_game.png"); crop.save(out/f"{pic}_200.png")
        y=94+idx*305
        d.text((20,y),f"{idx+1:02}   {pic}",font=sm,fill="white")
        canvas.paste(g.resize((467,263),Image.Resampling.LANCZOS),(20,y+30))
        if crop.width>1300 or crop.height>263:
            surface=crop.crop((0,0,min(1300,crop.width),min(263,crop.height)))
        else:
            surface=crop
        canvas.paste(surface,(507,y+30))
        review.append((pic,g,full))
    canvas.save(out/"B5_overview.jpg",quality=91)
    width=1100+max(x.width for _,_,x in review)+60
    ht=sum(max(im.height,c.height)+55 for _,im,c in review)+73
    board=Image.new("RGB",(width,ht),"#17191b"); d=ImageDraw.Draw(board)
    d.text((20,15),"B5 review: no line, patch or soft blot",font=font,fill="white")
    d.text((20,48),"Game size · 1100 px wide",font=sm,fill="white")
    d.text((1140,48),"200% · 2200 px wide",font=sm,fill="white")
    y=73
    for idx,(pic,g,crop) in enumerate(review):
        d.text((20,y),f"{idx+1:02}   {pic}",font=font,fill="#e4d8aa")
        d.text((1140,y),f"{idx+1:02}   {pic}",font=font,fill="#e4d8aa")
        board.paste(g,(20,y+35)); board.paste(crop,(1140,y+35))
        y+=max(g.height,crop.height)+55
    board.save(out/"B5_review_game_and_200.png",optimize=True)


def call_recolour(arr, selected):
    ys,xs=np.where(selected)
    y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    matte=selected[y0:y1,x0:x1]
    q=arr[y0:y1,x0:x1]
    rgba=np.concatenate((q,(matte*255).astype(np.uint8)[...,None]),axis=2)
    # Ensure the supplied alpha takes precedence over flat-backdrop detection.
    rgba=np.pad(rgba,((8,8),(8,8),(0,0)))
    with tempfile.TemporaryDirectory() as tmp:
        pin=Path(tmp)/"selected_fringe.png"; pout=Path(tmp)/"recoloured.png"
        Image.fromarray(rgba).save(pin)
        tool=W/"game/research/round6/tools/danger_check.py"
        result=subprocess.run([sys.executable,str(tool),str(pin),"--recolour",str(pout)],
                              text=True,capture_output=True)
        if not pout.is_file() or result.returncode not in (0,1):
            raise RuntimeError(result.stderr)
        return rgb(pout)[8:-8,8:-8][matte], result.stdout.splitlines()


def inherited_source(p):
    identifier,name=INHERITED[p.split("-")[0]]
    path=next(R5.glob(f"* {identifier} - Clean -*.webp"))
    a=danger.load(str(path))
    n,hit,share,*_=danger.measure(a,[])
    # 1.85 L × 96.4 px/L on the companion plate; read at delivered scale.
    alpha=a[...,3]>127
    ys,xs=np.where(alpha); a=Image.fromarray(a.astype(np.uint8),"RGBA").crop(
        (int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)))
    a.thumbnail((178,178),Image.Resampling.LANCZOS)
    n2,hit2,share2,*_=danger.measure(np.asarray(a),[])
    return dict(id=identifier,name=name,clean_cutout_path=str(path),clean_cutout_sha256=digest(path),
                clean_cutout_native_body_px=n,clean_cutout_native_window_px=hit,
                clean_cutout_native_pct=share,game_cut_wh=list(a.size),game_cut_body_px=n2,
                game_cut_window_px=hit2,game_cut_pct=share2,
                proof_note="Reference-cutout share measurements are separate from the raster of the kept strip pose.")


def join_all(st,out):
    results={}
    for p in CANDIDATES:
        src=old_path(p); path=R/f"gen/{p}_t1.png"; old=rgb(src); patch=rgb(path)
        h,w=old.shape[:2]
        f=drawmask((w,h),FOOT.get(p,MASKS[p]))
        b=drawmask((w,h),BODY_ONLY[p])
        proposed=expand(f,8); m=proposed & ~b
        ph,pw=patch.shape[:2]
        if ph!=h or abs(pw-w)>1:
            raise ValueError(f"{p}: large native size mismatch; use a different donor")
        # One-pixel generator width discrepancy on sand. Register the shared
        # native rectangle, without resize. Then prove every copied index lies
        # inside the painted source. Output remains the R5 size.
        sw=min(pw,w)
        _,shift,before,after=register(old[:,:sw],patch[:,:sw],(proposed|b)[:,:sw])
        ys,xs=np.where(m); dx,dy=shift
        if any(shift):
            print(p, "registration common-raster shift", shift, flush=True)
        assert xs.min()-dx>=0 and xs.max()-dx<pw and ys.min()-dy>=0 and ys.max()-dy<ph
        result=old.copy()
        result[m]=patch[ys-dy,xs-dx]
        inner_fringe = b & (distance_transform_edt(b)<=3) & proposed
        old_d = danger.to_lab(old)
        hit = np.min([np.linalg.norm(old_d-c,axis=2) for c in danger.DLAB],axis=0)<danger.DE_WINDOW
        reviewed = drawmask((w,h),FRINGE[p]) if FRINGE.get(p) else np.zeros((h,w),bool)
        reselect=inner_fringe & hit & reviewed
        log=[]
        if reselect.any():
            moved, log=call_recolour(result,reselect)
            result[reselect]=moved
        d_l=np.abs(danger.to_lab(result[reselect])[:,0]-old_d[reselect,0])
        fn=out/f"{p}_B5_join.webp"; Image.fromarray(result).save(fn,format="WEBP",lossless=True,method=6,exact=True)
        actual=rgb(fn); diff=np.any(actual!=old,axis=-1)
        assert np.array_equal(actual,result) and not (diff & ~(m|reselect)).any()
        for what,value in [("old_footprint",f),("body_matte",b),("floor_mask",m),("fringe_recoloured",reselect)]:
            save_mask(out/f"{p}_{what}.png",value)
        # Keep exact R5 bytes, not another conversion or a new source take.
        ref=out/f"{p}_fallback_R5.webp"
        ref.write_bytes(src.read_bytes()); assert digest(ref)==digest(src)
        bw,bh=2200,2*round(1100*h/w)
        yy,xx=np.where(expand(f,8)&expand(b,50))
        if not len(xx): yy,xx=np.where(f)
        cx=int(((xx.min()+xx.max())/2)*bw/w); cy=int(((yy.min()+yy.max())/2)*bh/h)
        x=min(max(cx-490,0),bw-980); y=min(max(cy-245,0),bh-490)
        results[p]=dict(old_path=str(src),painted_source_path=str(path),source_sha256=digest(path),
                        old_sha256=digest(src),join_sha256=digest(fn),frame_wh=[w,h],
                        native_paint_wh=[pw,ph],shift_xy=shift,paint_resized=False,
                        original_to_paint_outside_mae_before=before,original_to_paint_outside_mae_after=after,
                        footprint_px=int(f.sum()),floor_mask_px=int(m.sum()),matte_px=int(b.sum()),
                        exact_outside_floor_and_permitted_fringe=True, unchanged_alpha_core=True,
                        recoloured_px=int(diff[reselect].sum()),max_delta_L_quantized=float(d_l.max()) if d_l.size else 0,
                        old_danger_inside_matte_overlap_px=int((hit & b & f).sum()),
                        remaining_inner_3px_danger_in_footprint=int((hit & inner_fringe & ~reselect).sum()),
                        recolour_cli_lines=log,
                        review_crop_200=[x,y,x+980,y+490],reviewer_tick="UNKNOWN",
                        strip_fallback="mark not to scale, see plate")
        print(p, "made no-generator candidate; matte overlap, permitted fringe changes, shift:",
              results[p]["old_danger_inside_matte_overlap_px"],results[p]["recoloured_px"],shift,flush=True)
    (out/"candidate_construction.json").write_text(json.dumps(results,indent=2)+"\n")
    show_board(out,results)


def measures(out):
    reports={}
    for p in CANDIDATES:
        old=rgb(old_path(p)); shape=old.shape[:2]; h,w=shape
        f,b,m=(mask_image(out/f"{p}_{kind}.png",shape) for kind in ("old_footprint","body_matte","floor_mask"))
        failed=R/f"clean/{p}_t2.webp"; new=out/f"{p}_B5_join.webp"
        compare_id=p.split("_")[0]+"_m3"
        control_path=R/f"clean/{compare_id}_t2.webp"
        control=rgb(control_path)
        if control.shape!=old.shape:
            control=np.asarray(Image.fromarray(control).resize((w,h),Image.Resampling.LANCZOS))
        # Existing silhouette/shadow probes include both poses, not just the
        # new matte. These exclusions affect the sample bands, never the patch.
        quiet=~expand(b|drawmask((w,h),[PROTECT[p],PROTECT[compare_id]]),10)
        ctx=test_context(old,f,b,m,quiet)
        # Same footprint and same matched bands for both old failed and new.
        prior=report_test(rgb(failed),old,control,ctx)
        joined=report_test(rgb(new),old,control,ctx)
        for r in (prior,joined):
            del r["a_numeric"]
            r["a_star_informational_only"]=True
        reported_body=inherited_source(p)
        reports[p]=dict(prior_failed_join=prior,wide_join=joined,paired_control=compare_id,
                        failed_sha256=digest(failed),inherited_body=reported_body)
        print(p, [(r["shown"]["danger_px"],round(r["shown"]["a_delta"],5),round(r["shown"]["seam_rgb"],5),
                   round(r["seam_limit"],5),r["tolerance"]) for r in (prior,joined)],flush=True)
    (out/"readings.json").write_text(json.dumps(reports,indent=2)+"\n")


if __name__=="__main__":
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("stage",choices=["proof","candidates","measures"])
    ap.add_argument("--work",type=Path,default=Path("/tmp/hbb_b5"))
    ap.add_argument("--out",type=Path,default=Path("r6/outbox/b5"))
    a=ap.parse_args()
    if a.stage=="proof": proof(a.work)
    elif a.stage=="candidates":
        a.out.mkdir(parents=True,exist_ok=True)
        join_all(a.work,a.out)
    else:
        measures(a.out)
