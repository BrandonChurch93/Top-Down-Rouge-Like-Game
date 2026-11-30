"""Written W4 lane-removal retake: original everywhere outside painted-back masks."""
from importlib.util import module_from_spec,spec_from_file_location
from pathlib import Path
import argparse,json,sys
import cv2,numpy as np
from PIL import Image,ImageDraw

r=Path(__file__).resolve().parents[2]
tmp=r/"r6/tmp"
s=spec_from_file_location("danger",r/"game/research/round6/tools/danger_check.py")
dc=module_from_spec(s);s.loader.exec_module(dc)

KEEP_L=[(.209,.550),(.259,.550),(.259,.540),(.480,.540),(.480,.510),
        (.534,.568),(.534,.607),(.480,.638),(.480,.614),(.259,.614),(.259,.600),(.209,.600)]
KEEP_L2=[(.254,.538),(.479,.538),(.479,.507),(.533,.562),(.533,.606),(.479,.642),(.479,.616),(.254,.616)]
KEEP_R=[(.702,.537),(.932,.537),(.932,.506),(.998,.566),(.998,.610),(.935,.643),(.935,.618),(.702,.618)]
KEEP_GUARD=[(.657,.545),(.673,.490),(.914,.474),(.981,.498),(.994,.568),(.991,.618),
            (.933,.640),(.933,.621),(.657,.619)]
GLADE=[(.226,.537),(.284,.537),(.284,.521),(.856,.521),(.856,.445),(.874,.448),(.979,.590),
       (.980,.626),(.868,.766),(.857,.762),(.857,.692),(.277,.690),(.277,.669),(.230,.663)]

def src_for(tile,m):
    if tile=="AT108-4":
        return f"AT16-4_m{m}_t1",[KEEP_L2 if m==2 else KEEP_L,KEEP_GUARD if m==5 else KEEP_R]
    assert tile=="AT171-2" and m==1
    return "AT81-2_m1_t1",[GLADE]

def withmask(shape,polygons):
    w,h=shape
    pil=Image.new("L",shape)
    dr=ImageDraw.Draw(pil)
    for poly in polygons:
        dr.polygon([(round(x*w),round(y*h)) for x,y in poly],fill=255)
    return np.asarray(pil)>0

def array(im): return np.asarray(im.convert("RGB"))

def process(tile,m,check):
    old,polygons=src_for(tile,m)
    one=f"{tile}_m{m}_t1"
    two=f"{tile}_m{m}_t2"
    io=Image.open(r/f"r5/clean/{old}.webp").convert("RGB")
    ix=Image.open(r/f"r6/gen/{one}.png").convert("RGB")
    assert io.size==ix.size
    data,repair=array(io),array(ix)
    mask=withmask(io.size,polygons)
    # Feather inside the authorized region only; the original remains
    # literally untouched outside each registered affected footprint.
    distance=cv2.distanceTransform(mask.astype(np.uint8),cv2.DIST_L2,5)
    blend=np.clip(distance/9,0,1)[...,None]
    out=np.round(data*(1-blend)+repair*blend).astype(np.uint8)
    assert np.array_equal(data[~mask],out[~mask])
    dest=r/f"r6/gen/{two}.png"
    if not check and not dest.exists(): Image.fromarray(out).save(dest)
    cleaned=r/f"r6/clean/{two}.webp"
    if check:
        color=array(Image.open(cleaned))
        original=array(io.resize((1100,619),Image.Resampling.LANCZOS))
        preview=array(Image.open(cleaned).resize((1100,619),Image.Resampling.LANCZOS))
        outer=np.ones((619,1100),bool);outer[285:441,208:1099]=False
        in_zone=~outer
        pixels=np.concatenate([color,np.uint8(mask[...,None])*255],axis=2)
        _,d,*_=dc.measure(pixels,())
        _,dd,*_=dc.measure(np.concatenate([preview,np.uint8(in_zone[...,None])*255],axis=2),())
        result={"pic":two,"retained_original_source":old,"reference_scope_mask_px":int(mask.sum()),
                "png_changed_outside":int(np.any(out!=data,axis=2)[~mask].sum()),
                "clean_exact_mask_exterior_mad":float(np.abs(color.astype(np.int16)-data)[~mask].mean()),
                "desk_1100_exterior_mad":float(np.abs(preview.astype(np.int16)-original)[outer].mean()),
                "danger_inside_exact_mask":int(d),"danger_inside_desk_1100_mask":int(dd)}
        (tmp/f"{two}_measure.json").write_text(json.dumps(result,indent=2)+"\n")
        print(json.dumps(result))

if __name__=="__main__":
    check="--check" in sys.argv
    for tile,ms in (("AT108-4",range(1,6)),("AT171-2",[1])):
        if tile in sys.argv:
            for m in ms: process(tile,m,check)
