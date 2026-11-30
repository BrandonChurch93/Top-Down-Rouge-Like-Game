"""Desk-authorized JOIN retakes: keep old body and shadow, reuse only painted floor."""
import argparse,json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt
from hb_landed_records import W,R,G,E,SPEC,MASKS,danger_px,read

# Old silhouette, carried gear and shadow extended to also reject any visible
# regenerated body detail in the same local patch. Coordinates on the 418x235 proof.
PROTECT={
 'AT161-2_m1':[(14,158),(32,115),(50,84),(99,73),(106,50),(137,52),(132,91),(111,109),(105,119),(98,135),(95,141),(103,147),(112,153),(80,155),(53,158)],
 'AT161-2_m2':[(0,160),(10,116),(20,90),(63,77),(99,84),(109,82),(132,91),(118,119),(110,134),(118,153),(84,154),(37,157)],
 'AT161-2_m3':[(27,157),(35,109),(48,89),(94,66),(112,49),(138,55),(136,87),(119,121),(122,152),(88,155)],
 'AT163-2_m1':[(49,152),(60,141),(66,112),(69,82),(86,72),(100,66),(127,60),(152,63),(150,103),(131,109),(151,129),(147,145),(130,147),(126,158),(90,160),(60,159)],
 'AT163-2_m2':[(32,156),(40,136),(51,119),(62,95),(70,83),(95,76),(121,79),(143,91),(161,101),(164,121),(152,144),(134,146),(118,151),(88,157)],
 'AT163-2_m3':[(47,156),(61,141),(65,113),(64,85),(73,61),(100,57),(107,72),(103,94),(119,107),(140,121),(139,149),(127,158),(75,163)],
 'AT169-2_m1':[(22,163),(35,125),(43,107),(59,97),(66,83),(82,72),(100,74),(111,91),(161,94),(191,84),(203,94),(192,114),(162,130),(144,129),(138,115),(123,117),(126,136),(121,152),(112,163),(65,165)],
 'AT169-2_m3':[(34,163),(41,135),(55,108),(56,87),(72,69),(89,64),(103,69),(101,58),(98,48),(124,46),(135,52),(131,105),(119,120),(112,142),(124,156),(118,165),(79,165)],
 'AT165-2_m1':[(15,157),(25,112),(49,80),(88,72),(103,84),(101,98),(101,107),(112,113),(131,115),(141,124),(140,129),(134,137),(124,139),(103,140),(106,144),(102,148),(80,154)],
 'AT165-2_m2':[(14,159),(19,125),(39,88),(78,77),(98,82),(110,103),(106,115),(113,120),(130,121),(140,128),(144,137),(135,144),(106,146),(99,153),(57,157)],
 'AT165-2_m3':[(22,158),(27,102),(49,71),(80,53),(86,38),(114,35),(127,61),(113,81),(109,131),(111,153),(79,159)],
 'AT167-2_m1':[(1,155),(4,113),(12,81),(29,68),(29,50),(72,43),(106,65),(118,87),(130,100),(152,114),(164,132),(161,140),(144,142),(144,149),(116,153),(104,158),(60,159)],
 'AT167-2_m2':[(3,156),(6,124),(13,89),(28,69),(29,48),(69,41),(98,66),(116,71),(116,56),(130,48),(150,51),(156,78),(151,99),(159,99),(162,113),(153,125),(141,133),(122,139),(130,149),(113,159),(86,158),(65,151),(44,155)],
 'AT167-2_m3':[(1,159),(4,104),(20,74),(35,51),(55,38),(100,43),(110,59),(110,45),(130,41),(135,69),(132,89),(143,83),(149,103),(137,119),(122,125),(127,153),(115,161),(67,166),(27,157)],
}
FEATHER=12
REFINED={
 'AT163-2_m1':[
  [(66,125),(70,108),(73,89),(93,78),(100,68),(118,63),(126,72),(132,72),(129,61),(134,59),(141,63),(143,73),(149,77),(150,93),(141,99),(128,98),(124,88),(117,91),(114,110),(118,124),(122,133),(112,138),(109,142),(102,140),(99,133),(94,141),(86,147),(83,138),(75,136),(70,141),(67,136)],
  [(86,112),(101,114),(121,120),(141,124),(146,127),(149,132),(148,136),(144,140),(137,140),(135,136),(137,134),(140,136),(143,134),(143,130),(138,127),(119,124),(98,119),(84,118)],
  [(83,122),(89,125),(88,136),(78,145),(71,149),(71,151),(76,152),(79,155),(77,159),(66,160),(60,157),(58,153),(60,147),(65,141),(70,137),(75,131)],
  [(105,121),(113,124),(118,132),(118,141),(116,148),(120,149),(125,151),(126,154),(122,157),(108,157),(103,153),(103,148),(105,142),(103,136)],
  [(57,153),(67,149),(86,147),(100,143),(111,144),(125,148),(131,152),(124,157),(106,159),(75,160),(61,159)],
 ],
 'AT163-2_m2':[
  [(54,123),(59,115),(65,111),(66,95),(75,88),(80,83),(90,83),(99,80),(111,79),(122,79),(125,87),(129,94),(135,96),(149,98),(154,104),(153,110),(147,111),(141,108),(135,107),(130,106),(122,104),(113,110),(108,115),(112,124),(114,128),(108,139),(100,145),(94,139),(84,147),(76,143),(74,135),(69,139),(63,134),(59,138),(56,135)],
  [(69,108),(81,112),(99,116),(123,122),(133,128),(136,132),(136,138),(131,143),(125,144),(123,141),(127,140),(130,137),(131,133),(129,131),(123,128),(103,123),(80,118),(68,116)],
  [(70,122),(75,128),(73,137),(64,144),(57,149),(58,151),(61,153),(63,157),(61,160),(51,160),(47,155),(46,149),(53,142),(59,138),(61,131)],
  [(101,119),(108,122),(113,131),(111,140),(110,146),(116,147),(121,149),(121,153),(117,155),(104,155),(99,152),(98,147),(100,140),(99,133)],
  [(140,106),(146,108),(148,116),(148,124),(145,127),(139,126),(138,123),(139,118)],
  [(147,106),(151,108),(154,114),(157,123),(156,131),(152,136),(148,133),(148,125),(150,121),(148,117)],
  [(151,104),(156,106),(158,113),(162,116),(164,121),(161,125),(157,124),(154,118)],
  [(46,151),(53,148),(74,149),(92,145),(103,144),(120,146),(125,150),(118,155),(100,157),(78,157),(60,160),(49,160)],
 ],
 'AT169-2_m1':[
  [(45,128),(44,122),(53,117),(61,109),(69,103),(77,100),(75,94),(80,88),(87,83),(88,75),(91,72),(98,72),(102,80),(103,89),(111,95),(132,96),(145,97),(151,99),(151,104),(139,106),(123,106),(113,105),(110,111),(111,116),(115,121),(114,130),(107,134),(100,133),(96,138),(92,142),(87,141),(82,137),(77,139),(72,143),(67,146),(63,142),(58,146),(53,146),(53,140),(48,144),(41,147),(39,142),(40,136),(36,136),(38,131)],
  [(149,97),(181,97),(203,96),(202,102),(192,105),(186,113),(180,121),(172,127),(158,130),(151,127),(139,127),(131,124),(137,119),(145,114),(147,109),(150,106)],
  [(70,124),(82,124),(83,139),(78,149),(75,151),(74,154),(75,156),(73,160),(66,160),(62,157),(63,151),(68,146),(69,140),(67,136)],
  [(95,121),(111,124),(117,130),(118,140),(120,143),(125,145),(128,147),(128,151),(122,152),(113,150),(111,146),(109,139),(105,134),(100,130)],
  [(69,112),(77,119),(83,124),(90,130),(104,143),(112,155),(113,157),(106,154),(101,150),(96,145),(89,141),(82,134),(74,129),(67,124),(65,118)],
  [(42,150),(52,147),(67,146),(84,146),(104,145),(119,146),(126,149),(120,152),(109,154),(93,155),(75,158),(59,159),(49,157)],
  [(230,4),(250,4),(250,39),(245,46),(233,44),(231,36)],
  [(288,7),(309,6),(309,39),(305,48),(294,47),(289,40)],
 ],
}

def drawmask(size,loops):
    w,h=size;m=Image.new('L',size);p=ImageDraw.Draw(m)
    for loop in loops:p.polygon([(round(x*w/418),round(y*h/235)) for x,y in loop],fill=255)
    return np.asarray(m)>0

def register(base,patch,mask):
    h,w=mask.shape
    if patch.shape[:2]!=(h,w):patch=np.asarray(Image.fromarray(patch).resize((w,h),Image.Resampling.LANCZOS))
    # Search integer translations on the unchanged floor and all static bodies;
    # report zero-shift and best full-resolution residuals for the chosen transform.
    rim=28; stride=5
    yy,xx=np.mgrid[rim:h-rim:stride,rim:w-rim:stride]; keep=~mask[yy,xx]; yy=yy[keep];xx=xx[keep]
    old=base[yy,xx].astype(np.int16)
    def err(dx,dy):return np.abs(old-patch[yy-dy,xx-dx]).mean()
    initial=min((err(dx,dy),abs(dx)+abs(dy),dx,dy) for dx in range(-24,25,4) for dy in range(-24,25,4))
    _,_,a,b=min((err(dx,dy),abs(dx)+abs(dy),dx,dy) for dx in range(initial[2]-3,initial[2]+4) for dy in range(initial[3]-3,initial[3]+4))
    fixed=cv2.warpAffine(patch,np.float32([[1,0,a],[0,1,b]]),(w,h),flags=cv2.INTER_NEAREST,borderMode=cv2.BORDER_REFLECT_101)
    exact=float(np.abs(base.astype(np.int16)-fixed)[~mask].mean()); before=float(np.abs(base.astype(np.int16)-patch)[~mask].mean())
    if exact>before:
        a,b,exact,fixed=0,0,before,patch
    return fixed,(a,b),before,exact

def join(sheet,pic,verify=False,preview=False):
    tile=pic.split('_')[0]; j=next(j for j in read(R/f'jobs/hb_landed_{sheet}_t1.json',[]) if j['pic']==pic)
    p_old=Path(j['images'][0]); p_new=R/f'gen/{pic}_t2_patch.png'; p_patch=p_new if p_new.exists() else R/f'gen/{pic}_t1.png'
    old=np.asarray(Image.open(p_old).convert('RGB')); patch=np.asarray(Image.open(p_patch).convert('RGB'))
    size=old.shape[1::-1]; roi=drawmask(size,MASKS[pic]); protect=drawmask(size,REFINED.get(pic,[PROTECT[pic]]))
    proposed=distance_transform_edt(~roi)<=FEATHER+2
    mask=proposed&~protect; dist=distance_transform_edt(mask); feather=np.clip(dist/FEATHER,0,1)
    aligned,shift,pre,post=register(old,patch,mask)
    joined=old.copy(); f=feather[mask,None]
    joined[mask]=np.rint(f*aligned[mask]+(1-f)*old[mask]).astype(np.uint8)
    # At an occlusion edge the old marked pixel is not "floor with floor".
    # Do not blend that old red back through the new patch. This band is
    # strictly inside the floor mask; the old silhouette/shadow stay intact.
    spill=mask&(dist<=FEATHER)
    xy=np.where(spill); remain=danger_px(joined[xy]); ry,rx=(v[remain] for v in xy)
    edited_floor_only=~danger_px(aligned[ry,rx]); ry,rx=ry[edited_floor_only],rx[edited_floor_only]
    joined[ry,rx]=aligned[ry,rx]
    rim=(distance_transform_edt(~mask)<=8)&~mask
    mad=lambda a,sel:float(np.abs(a.astype(np.int16)-old)[sel].mean())
    outside=mad(joined,~mask);seam=mad(joined,rim); danger=int(danger_px(joined[mask]).sum())
    # Only count protected original pixels in the originally marked region.
    inherited=int(danger_px(old[roi&protect]).sum()) if (roi&protect).any() else 0
    test_path=R/f'tests/{tile}.json'; record=read(test_path,{})
    entry=next(e for e in record['entries'] if e['n']==1)
    t1=next(c['value'] for c in entry['code'] if c['pic']==pic+'_t1' and 'mae' in c['value'])
    value=dict(take1_outside_mae=t1['mae'],input_size_px=patch.shape[1::-1],output_size_px=size,
        resized_for_registration=patch.shape[1::-1]!=size,registration_shift_xy_px=shift,mae_before_alignment=round(pre,5),
        mae_after_alignment=round(post,5),native_outside_mask_mae=outside,native_seam_ring_8px_mae=seam,
        feather_inside_px=FEATHER,feather_omitted_at_legacy_colour_pixels_inside_mask=len(rx),inside_danger_px=danger,protected_original_danger_in_overlap_px=inherited,
        joined_mask_pixels=int(mask.sum()),protected_pixels_changed=int(np.any(joined[protect]!=old[protect],axis=-1).sum()))
    print(pic,json.dumps(value))
    if preview:
        Image.fromarray(joined).resize((836,470)).save(f'/tmp/hb_{pic}_join_preview.png')
        if danger:
            dy,dx=(a[danger_px(joined[mask])] for a in np.where(mask))
            marked=joined.copy(); neighborhood=np.zeros(mask.shape,np.uint8);neighborhood[dy,dx]=1
            marked[cv2.dilate(neighborhood,np.ones((21,21),np.uint8))>0]=(36,234,85)
            Image.fromarray(marked).resize((836,470)).save(f'/tmp/hb_{pic}_danger_diagnostic.png')
            from collections import Counter
            print('Retained test hits by zone:', Counter(zip(dx//32,dy//32)),
                  'original/source/patch danger:', int(danger_px(old[dy,dx]).sum()),int(danger_px(aligned[dy,dx]).sum()))
        return
    if verify:return
    g=R/f'gen/{pic}_t2.png'; assert not g.exists(); Image.fromarray(joined).save(g)
    pf=R/f'code/{pic}_t2_join_mask.png'
    Image.fromarray(np.uint8(mask)*255).save(pf,optimize=True)
    cmd=f'python3 r6/code/hb_join_w4.py {sheet} --pic {pic}'
    inputs=[p_old,p_patch,pf]; src='\n'.join('Input: '+str(p.relative_to(W)) for p in inputs)
    if p_new.exists():
        gprompt=R/f'prompts/{pic}_t2_patch.txt';src+='\nGenerator edit (local patch only):\n'+gprompt.read_text().strip()
    pos='applies the recorded binary floor mask and inside feather; the new take-2 generator edit is only the patch' if p_new.exists() else 'applies the recorded binary floor mask and inside feather; no generator call on take 2'
    (R/f'prompts/{pic}_t2.txt').write_text(f'BY CODE\n{cmd}\nScript: r6/code/hb_join_w4.py ({pos}).\n{src}\n')
    if pic+'_t2' not in entry['pics']:entry['pics'].append(pic+'_t2')
    entry['code']=[x for x in entry['code'] if x.get('pic')!=pic+'_t2']
    entry['code'].append(dict(pic=pic+'_t2',what='Join, register, and seam/danger tests on native PNG',tool='r6/code/hb_join_w4.py',
        command=cmd+' --verify',value=value,limit='Outside MAE <= 6; outside and 8 px outer seam MAE 0 by construction; zero danger pixels inside; exact dimensions; zero changed protected pixels',
        **{'pass':outside==0 and seam==0 and danger==0 and value['protected_pixels_changed']==0}))
    if 'At 200%, no seam shows at the floor mask rim.' not in entry['reviewer']:entry['reviewer'].append('At 200%, no seam shows at the floor mask rim.')
    test_path.write_text(json.dumps(record,indent=2)+'\n')
    npth=R/f'notes/{sheet}.json'; notes=read(npth,{}); t=notes['tiles'][tile]
    line="Painted back by the generator, joined by code inside the mask over the Round 5 picture (root's working pick: the generator takes no mask)"
    t['join-by-code']=line
    if line not in notes['workingPicks']:notes['workingPicks'].append(line)
    if 'Project Planner' not in ' '.join(notes['planGaps']):notes['planGaps'].append('Plan gap for the exact-pixel edit: generate_image cannot take an edit mask. Root working pick JOIN to Project Planner.')
    if inherited:
        t['joinFaultLines']=[a for a in t.get('joinFaultLines',[]) if not a.startswith(pic+':')]
        t['joinFaultLines'].append(f'{pic}: {inherited} original danger-window pixels lie in a lane-overlap with the preserved body, gear or shadow protection region. No body-side pixels edited; desk checks if visible legacy stroke remains.')
    dep=f'{pic} take 2: '+' | '.join(str(x.relative_to(W)) for x in inputs)
    if dep not in notes['passedIn']:notes['passedIn'].append(dep)
    npth.write_text(json.dumps(notes,indent=2)+'\n')

def clean_lossless(sheet,pic):
    tile=pic.split('_')[0]; j=next(j for j in read(R/f'jobs/hb_landed_{sheet}_t1.json',[]) if j['pic']==pic)
    original=np.asarray(Image.open(j['images'][0]).convert('RGB'))
    png=R/f'gen/{pic}_t2.png'; web=R/f'clean/{pic}_t2.webp'
    mask=np.asarray(Image.open(R/f'code/{pic}_t2_join_mask.png'))>0
    a=Image.open(png).convert('RGB')
    if not web.exists():
        tmp=web.with_suffix('.webp.tmp');a.save(tmp,format='WEBP',lossless=True,method=6,exact=True);tmp.replace(web)
    delivered=np.asarray(Image.open(web).convert('RGB'))
    ring=(distance_transform_edt(~mask)<=8)&~mask
    diff=np.abs(delivered.astype(np.int16)-original)
    testvalue=dict(lossless_decode_exact_to_join=bool(np.array_equal(np.asarray(a),delivered)),dimensions_px=list(a.size),
        outside_mask_mae=float(diff[~mask].mean()),outside_8px_seam_ring_mae=float(diff[ring].mean()),inside_danger_px=int(danger_px(delivered[mask]).sum()))
    testpath=R/f'tests/{tile}.json'; test=read(testpath,{})
    entry=next(t for t in test['entries'] if t['n']==1)
    entry['code']=[t for t in entry['code'] if not (t.get('pic')==pic+'_t2' and t.get('what')=='Lossless delivered JOIN clean')]
    entry['code'].append(dict(pic=pic+'_t2',what='Lossless delivered JOIN clean',tool='r6/code/hb_join_w4.py',
        command=f'python3 r6/code/hb_join_w4.py {sheet} --pic {pic} --clean-lossless',value=testvalue,
        limit='clean file is lossless: outside the mask it is the Round 5 picture pixel for pixel. 0 outside and outer seam MAE, 0 danger mask pixels inside.',
        **{'pass':bool(testvalue['lossless_decode_exact_to_join'] and not any(testvalue[f] for f in ['outside_mask_mae','outside_8px_seam_ring_mae','inside_danger_px']))}))
    testpath.write_text(json.dumps(test,indent=2)+'\n')
    note=R/f'notes/{sheet}.json'; script=read(note,{})
    script['tiles'][tile]['lossless-join']='JOIN take 2 only; losslessly encodes the native join in WebP for exact-pixel measurement. Other clean images remain quality 92.'
    note.write_text(json.dumps(script,indent=2)+'\n')
    print(pic,json.dumps(testvalue))

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('sheet');a.add_argument('--pic');a.add_argument('--verify',action='store_true');a.add_argument('--preview',action='store_true');a.add_argument('--clean-lossless',action='store_true');p=a.parse_args()
    for n in ([p.pic] if p.pic else [q for q in MASKS if q.startswith(p.sheet+'-')]):
        if p.clean_lossless:clean_lossless(p.sheet,n)
        else:join(p.sheet,n,p.verify,p.preview)
