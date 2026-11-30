"""AT175-1 special root JOIN ruling, exact named R5 base outside local masks."""
import argparse,hashlib,json
import cv2
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage
from hb_landed_draw import R,W,old_clean
from hb_landed_records import danger_px,frame,strip_border,read

SCALE=(550,310);FEATHER=20
BASE={'m1':'AT85-1_m1','m15':'AT85-1_m5'}
WING=[(99,-2),(137,-2),(126,7),(113,17),(103,26),(95,33),(94,27),(97,16)]
GLYPH=[(48,119),(100,119),(100,141),(48,141)]
SHADOW5=[(96,49),(143,46),(188,48),(223,59),(236,54),(251,77),(247,97),(273,101),(296,121),(299,143),(277,154),(265,149),(247,152),(223,164),(226,171),(214,179),(219,199),(195,222),(174,227),(145,216),(140,189),(157,174),(174,165),(169,158),(146,160),(126,169),(111,181),(103,167),(113,151),(138,137),(114,140),(118,117),(92,122),(95,106),(121,92),(94,84),(105,69),(91,63)]
SHADOW6=[(164,85),(195,86),(218,89),(238,95),(253,101),(264,91),(273,93),(280,114),(286,119),(305,129),(309,146),(301,152),(291,153),(282,146),(274,155),(257,162),(250,174),(253,184),(244,195),(224,205),(209,200),(200,189),(198,173),(187,179),(179,175),(177,160),(189,147),(197,142),(177,146),(176,131),(185,125),(170,133),(166,124),(177,113),(168,108),(175,100),(164,99)]
GARGOYLE=[(165,13),(202,11),(239,13),(272,18),(286,16),(298,27),(307,48),(310,75),(332,74),(340,86),(347,102),(363,112),(362,131),(345,142),(330,132),(314,135),(307,148),(300,155),(288,161),(274,159),(271,176),(281,194),(274,216),(287,224),(302,222),(343,222),(351,229),(336,239),(346,246),(318,259),(288,258),(273,268),(233,279),(209,274),(198,264),(209,247),(220,231),(224,222),(210,209),(202,201),(208,191),(215,175),(219,163),(205,156),(192,151),(184,166),(168,177),(158,163),(159,149),(175,132),(169,127),(174,114),(185,102),(181,87),(160,92),(142,91),(157,73),(182,54),(202,41),(177,37)]
DUST=[(179,103),(325,102),(361,137),(354,224),(322,260),(229,275),(190,246),(164,188)]
M5_WING_TIP=[(158,37),(174,26),(184,32),(186,42),(169,48),(156,44)]
JOIN_NOTE="Painted back by the generator, joined by code inside the mask over the Round 5 picture (root's working pick: the generator takes no mask)"
LOSSLESS_NOTE='clean file is lossless: outside the mask it is the Round 5 picture pixel for pixel'

def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()

def to_poly(poly,wh):return np.float32([(x*wh[0]/SCALE[0],y*wh[1]/SCALE[1]) for x,y in poly])

def mask_from(polys,wh):
    s=Image.new('L',wh);d=ImageDraw.Draw(s)
    for q in polys:d.polygon(list(map(tuple,q)),fill=255)
    return np.asarray(s)>0

def reg(a,b,m):
    a=np.asarray(Image.fromarray(a).resize(SCALE,Image.Resampling.LANCZOS));b=np.asarray(Image.fromarray(b).resize(SCALE,Image.Resampling.LANCZOS))
    s=cv2.SIFT_create();aa,ad=s.detectAndCompute(cv2.cvtColor(a,cv2.COLOR_RGB2GRAY),None);bb,bd=s.detectAndCompute(cv2.cvtColor(b,cv2.COLOR_RGB2GRAY),None)
    f=[u for u,v in cv2.BFMatcher().knnMatch(ad,bd,k=2) if u.distance<.74*v.distance]
    p=np.float32([aa[q.queryIdx].pt for q in f]);q=np.float32([bb[q.trainIdx].pt for q in f]);cv2.setRNGSeed(919)
    est,inside=cv2.estimateAffinePartial2D(p,q,method=cv2.RANSAC,ransacReprojThreshold=2,maxIters=20000)
    assert est is not None and inside.sum()>=8
    s=inside.ravel()>0;err=float(np.linalg.norm(p[s]@est[:,:2].T+est[:,2]-q[s],axis=-1).mean());dx,dy=0,0
    if m=='m15' and np.allclose(est,np.eye(2,3),atol=.5):
        # Matched features agree with the identity. Prefer no interpolation.
        est=np.eye(2,3);err=float(np.linalg.norm(p[s]-q[s],axis=-1).mean())
    elif m=='m1':
        # Scale/translation about same explicitly named silhouette, no
        # rotation or reflection. Rotation from SIFT is ~0.1 degrees.
        scale=float(np.mean(est.diagonal()[:2]));trans=np.median(q[s]-scale*p[s],axis=0)
        est=np.array([[scale,0.,trans[0]],[0.,scale,trans[1]]]);err=float(np.linalg.norm(p[s]*scale+trans-q[s],axis=-1).mean())
    return est,len(f),int(s.sum()),err

def prepare(m,preview):
    pic='AT175-1_'+m;key=pic+'_t2';bp=old_clean(BASE[m]);pp=R/f'clean/{pic}_t1.webp'
    old=np.asarray(Image.open(bp).convert('RGB'));p0=Image.open(pp).convert('RGB');wh=old.shape[1::-1];patch=np.asarray(p0.resize(wh,Image.Resampling.LANCZOS));h,w=old.shape[:2]
    A,n,inliers,res=reg(patch,old,m);D=np.diag((w/SCALE[0],h/SCALE[1],1));native=(D@np.vstack((A,[0,0,1]))@np.linalg.inv(D))[:2];aligned=cv2.warpAffine(patch,native,wh,flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    old_shapes=(WING,GLYPH,SHADOW5) if m=='m1' else (GARGOYLE,M5_WING_TIP)
    local=[to_poly(poly,wh) for poly in old_shapes]
    for poly in ((SHADOW6,) if m=='m1' else (DUST,)):
        p=to_poly(poly,wh);local.append(p@native[:,:2].T+native[:,2])
    core=mask_from(local,wh);mask=ndimage.distance_transform_edt(~core)<=FEATHER+4
    dt=ndimage.distance_transform_edt(mask);f=np.minimum(1.,dt[mask]/FEATHER);f=f*f*(3-2*f)
    joined=old.copy();joined[mask]=np.rint((1-f[:,None])*old[mask]+f[:,None]*aligned[mask]).astype('uint8')
    ring=(ndimage.distance_transform_edt(~mask)<=8)&~mask
    diff=np.abs(joined.astype(np.int16)-old);outside=float(diff[~mask].mean());seam=float(diff[ring].mean());inside=int(danger_px(joined[mask]).sum());assert outside==seam==0
    old1100=frame(bp);new1100=np.asarray(Image.fromarray(joined).resize((1100,619),Image.Resampling.LANCZOS),np.int16);bord,detail=strip_border(new1100,old1100)
    select=(ndimage.distance_transform_edt(~mask)<30)&~mask
    meta=dict(base=str(bp.relative_to(W)),base_sha256=sha(bp),patch=str(pp.relative_to(W)),patch_sha256=sha(pp),source_native_size=p0.size,output_native_size=wh,mask_px=int(mask.sum()),mask_share=float(mask.mean()),feather_inside_px=FEATHER,
        registration_affine=native.tolist(),registration_shift_xy_px=native[:,2].tolist(),registration_feature_matches=n,registration_fit_inliers=inliers,registration_residual_at_550_px=res,
        unjoined_source_mae_outside_mask=float(np.abs(patch.astype(np.int16)-old)[~mask].mean()),aligned_source_mae_outside_mask=float(np.abs(aligned.astype(np.int16)-old)[~mask].mean()),aligned_sources_in_local_outer_ring_rgb_mae=float(np.abs(aligned.astype(np.int16)-old)[select].mean()),
        outside_mask_mae=outside,outside_8px_seam_ring_mae=seam,inside_danger_px=inside,strip_border=detail)
    print(json.dumps(meta))
    if preview:
        dst=Image.fromarray(joined);dst.resize((660,371),Image.Resampling.LANCZOS).save(f'/tmp/hb_gargoyle_join_{m}.jpg',quality=94)
        for j,box in enumerate(([(82,0,153,46),(46,86,159,147),(172,128,307,211)] if m=='m1' else [(139,3,367,85),(152,116,370,195),(185,204,356,286)])):
            p=to_poly([(box[0],box[1]),(box[2],box[3])],wh).round().astype(int);out=dst.crop((*p[0],*p[1]));out.resize((out.width*2,out.height*2),Image.Resampling.NEAREST).save(f'/tmp/hb_gargoyle_join_{m}_200_{j+1}.png')
        return
    return key,joined,mask,meta,old,ring,bord,inside

def write(m,decision):
    key,joined,mask,meta,old,ring,border,danger=prepare(m,False);pic=key.rsplit('_t',1)[0]
    png=R/f'gen/{key}.png';web=R/f'clean/{key}.webp';pm=R/f'code/{key}_join_mask.png';assert not png.exists() and not web.exists()
    if decision=='pass':assert border<=9 and danger==0
    im=Image.fromarray(joined);im.save(png);im.save(web,lossless=True,method=6,exact=True);Image.fromarray(np.uint8(mask)*255).save(pm,optimize=True)
    real=np.asarray(Image.open(web).convert('RGB'));assert np.array_equal(real,joined);md=np.abs(real.astype(np.int16)-old);assert md[~mask].sum()==md[ring].sum()==0
    meta.update(lossless_decode_pixel_exact=True,inspection_200_percent=decision,tech_join_pass=border<=9 and danger==0,mask_sha256=sha(pm));cmd=f'python3 r6/code/hb_gargoyle_join.py {m} --preview'
    (R/f'prompts/{key}.txt').write_text('BY CODE\n'+cmd+'\n'+JOIN_NOTE+'\n'+LOSSLESS_NOTE+'\nInputs: '+meta['base']+' | '+meta['patch']+' | '+str(pm.relative_to(W))+'\n')
    npth=R/'notes/AT175.json';n=read(npth,{});t=n['tiles']['AT175-1'];t.setdefault('joins',{})[m]=dict(base=BASE[m],patch=pic+'_t1',decision=decision,notes=[JOIN_NOTE,LOSSLESS_NOTE]);flags=t.setdefault('flags',[])
    for f in ('join-by-code','lossless-join'):
        if f not in flags:flags.append(f)
    gap='ROUND6-strips-AT70-AT92.md, AT175-1, Test: the border line for m1 measures against old AT85-1 m1, whose top border carries the wingtip the same entry removes.'
    if gap not in n['planGaps']:n['planGaps'].append(gap)
    if isinstance(n['passedIn'],dict):n['passedIn'][key]=[meta['base'],meta['patch'],str(pm.relative_to(W))]
    else:n['passedIn'].append(key+': '+' | '.join((meta['base'],meta['patch'],str(pm.relative_to(W)))))
    if decision=='seam-fail':t.setdefault('joinFaultLines',[]).append(f'{m}: patch visible at 200%; transplanted stake spur is visible by the old wingtip. Show the better plain t1 with its original border fault, no further try.')
    npth.write_text(json.dumps(n,indent=2)+'\n');p=R/'tests/AT175-1.json';q=read(p,{});draw=next(e for e in q['entries'] if e['way']=='draw again');draw['pics'].append(key)
    draw['code'].append(dict(pic=key,what='Exact R5 base lossless JOIN with source and mask hashes',tool='r6/code/hb_gargoyle_join.py',command=cmd,value=meta,limit='0 RGB MAE outside and 8px outer ring, 0 inside danger, ≤9/255 Strip Tests border, no visible seam at 200%',**{'pass':decision=='pass'}));p.write_text(json.dumps(q,indent=2)+'\n');print(key)

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('moment',choices=BASE);p.add_argument('--preview',action='store_true');p.add_argument('--write',choices=['pass','seam-fail']);a=p.parse_args()
    if a.preview:prepare(a.moment,True)
    else:write(a.moment,a.write)
