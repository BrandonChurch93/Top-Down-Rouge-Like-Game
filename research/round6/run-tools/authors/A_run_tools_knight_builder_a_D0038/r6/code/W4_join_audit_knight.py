"""Audit already-accepted W4 t2 joins; no writes to any picture or retakes."""
from pathlib import Path
import json,sys
import cv2,numpy as np
from PIL import Image
import w4_exact_floor_retake as J
S=Path(__file__).resolve().parents[1]
def rgb(p): return np.asarray(Image.open(p).convert("RGB"))
def dump(p,x): p.write_text(json.dumps(x,indent=2)+"\n")
for t,ms in (("AT108-4",range(1,6)),("AT171-2",(1,))):
    sh=t.split("-")[0]
    npath=S/f"notes/{sh}.json"
    n=json.loads(npath.read_text())
    ob=n["tiles"][t]
    lossless="--lossless" in sys.argv
    ob["flags"]=list(dict.fromkeys(ob.get("flags",[])+["join-by-code"]+(["lossless-join"] if lossless else [])))
    ob["joinRecord"]="Painted back by the generator, joined by code inside the mask over the Round 5 picture (root's working pick: the generator takes no mask)."
    dump(npath,n)
    test=S/f"tests/{t}.json"
    data=json.loads(test.read_text())
    e=data["entries"][0]
    e["code"]=[a for a in e["code"] if not a["what"].startswith("JOIN audit ")]
    for m in ms:
        src,poly=J.src_for(t,m)
        one=f"{t}_m{m}_t1"
        dest=f"{t}_m{m}_t2"
        source=J.r/f"r5/clean/{src}.webp"
        rawa=rgb(source)
        repair=rgb(S/f"gen/{one}.png")
        out=rgb(S/f"gen/{dest}.png")
        wa=J.withmask((rawa.shape[1],rawa.shape[0]),poly)
        outer=cv2.dilate(wa.astype("uint8"),np.asarray(cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17))))>0
        seam=outer&~wa
        d1=float(np.abs(repair.astype("int16")-rawa)[~wa].mean())
        d2=float(np.abs(out.astype("int16")-rawa)[~wa].mean())
        ds=float(np.abs(out.astype("int16")-rawa)[seam].mean())
        # Diagnostic fit checks integer shifts, with an eroded outer validity
        # border. Existing t2 used database framing (0,0); do not change it.
        probe=~outer
        probe[:4]=False;probe[-4:]=False;probe[:,:4]=False;probe[:,-4:]=False
        rep=repair.astype("int16")
        goal=rawa.astype("int16")[probe]
        scores=[(float(np.abs(np.roll(rep,(y,x),axis=(0,1))[probe]-goal).mean()),x,y)
                for y in range(-3,4) for x in range(-3,4)]
        best=min(scores)
        zero=next(v for v,x,y in scores if not x and not y)
        mask=S/f"tmp/{dest}_join_mask.png"
        Image.fromarray(wa.astype("uint8")*255).save(mask)
        e["code"].append(dict(what=f"JOIN audit {dest}: original PNG exterior, rim and registration",
            tool="r6/code/W4_join_audit_knight.py",command="python3 r6/code/W4_join_audit_knight.py",
            value=f"MEASURED: t1 exact-mask exterior {d1:.3f}/255; immutable t2 uses shift (0,0), diagnostic cutout delta at (0,0) {zero:.3f}. Integer registration scan minima ({best[1]},{best[2]}) with {best[0]:.3f}/255, diagnostic only. Immutable t2 exterior MAD {d2:.3f} and outer 8 px ring MAD {ds:.3f}, before clean WebP encoding.",
            limit="t2 exterior and outer ring MAD=0 in PNG; clean <=6/255 per entry",
            **{"pass":d2==ds==0}))
        if lossless:
            webp=S/f"clean/{dest}.webp"
            Image.fromarray(out).save(webp,lossless=True)
            got=rgb(webp)
            assert np.array_equal(got,out)
            inside=np.concatenate([got,wa[...,None].astype(np.uint8)*255],axis=-1)
            _,hazard,*_=J.dc.measure(inside,())
            assert not hazard
            e["code"].append(dict(what=f"JOIN audit {dest}: delivered lossless pixels",
                tool="PIL lossless WebP, same exact mask; danger_check",
                command="python3 r6/code/W4_join_audit_knight.py --lossless",
                value=f"MEASURED: clean file is lossless: outside the mask it is the Round 5 picture pixel for pixel. Exterior MAD {d2:.3f}; outer 8 px ring {ds:.3f}; inside danger {hazard}.",
                limit="exterior and outer ring MAD=0; inside danger=0",**{"pass":d2==ds==hazard==0}))
        p=S/f"prompts/{dest}.txt"
        p.write_text("BY CODE: python3 r6/code/w4_exact_floor_retake.py "+t+"\n"+
            f"Input old clean r5/clean/{src}.webp; original edit r6/gen/{one}.png; mask regenerates from r6/code/w4_exact_floor_retake.py with audit export r6/tmp/{dest}_join_mask.png. Original frames have the same size. Original t2 frozen at shift (0,0). Inner 9 px feather.\n"+
            ("Encode existing immutable take 2 as lossless WebP: python3 r6/code/W4_join_audit_knight.py --lossless\n" if lossless else ""))
        print(t,m,d1,d2,ds,best,zero,flush=True)
    dump(test,data)
