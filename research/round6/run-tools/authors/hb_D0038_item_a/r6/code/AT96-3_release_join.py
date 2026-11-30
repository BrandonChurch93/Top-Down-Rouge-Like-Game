"""Desk-authorized AT96-3 m4 code-only t2; copies registered pixels, no retint.

At the documented 1100x619 strip scale (exact t1 release raster), two donor
moments supply only bounded regions of the old painted Bolt line. A separate
full picture and `--mask-only` write are possible; the latter is test evidence,
not another take. Use `--preview` before recording the sole t2.
"""
import argparse,hashlib,json
import numpy as np
from PIL import Image
from scipy import ndimage
from hb_shareout_overlays import X,Y,XY,SIZE,rgba,red,rect,bbox
from hb_shareout_draw import source,initial
from hb_landed_draw import E,R,W,SPEC
from hb_landed_records import read
from hb_r6_plates import polygon

T='AT96-3';PIC=T+'_m4_c';BASE=R/f'clean/{PIC}_t1.webp';A=source('AT4-3_m4');D7=source('AT4-3_m7');D9=source('AT4-3_m9');OUT=R/f'gen/{PIC}_t2.png';CLEAN=R/f'clean/{PIC}_t2.webp'
CMD='python3 r6/code/AT96-3_release_join.py'

def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()

def registered_pixels(p):
    """Map normalized raster pixel centres to existing native donor pixels.

    Integer lookup only: never mix four neighbours or run a colour transform.
    """
    with Image.open(p) as im:
        assert im.mode=='RGB',im.mode
        native=np.asarray(im)
    h,w=native.shape[:2]
    return native[((2*Y+1)*h)//(2*SIZE[1]),((2*X+1)*w)//(2*SIZE[0])]

def line_and_protection():
    # Hand-traced, including the curved right outline of the original Toad
    # and the intact toes below it. Glob and its soft shadow have their own masks.
    actor=polygon([(0,174),(171,174),(214,203),(232,226),(220,244),(230,261),(227,278),(229,289),
       (228,302),(227,305),(225,310),(235,315),(249,316),(261,327),(264,338),(247,349),(0,384)])
    glob=polygon([(177,239),(220,235),(249,229),(280,233),(302,242),(308,268),(302,283),(278,288),(242,277),(183,265)])
    shadow=polygon([(274,301),(276,298),(283,298),(287,299),(291,301),(291,303),(286,305),(278,305),(274,304)])
    none=np.zeros_like(actor);protected=actor|glob|shadow
    # The extra one-pixel fringe is still part of the line's webp edge.
    line=rect(227,293,676,18)&~protected
    return line,actor,glob,shadow,none

def q_mad(a,b,m):
    return round(float(np.abs(a.astype(np.int16)[m]-b.astype(np.int16)[m]).mean()),4) if m.any() else None

def measure():
    a=registered_pixels(BASE);o=rgba(A);assert np.array_equal(a,o),'Retained release t1 must be exact 1100 raster of original m4';b,c=registered_pixels(D7),registered_pixels(D9);line,body,g,gs,nm=line_and_protection();out=a.copy();used=np.zeros(line.shape,bool)
    clearance=ndimage.binary_dilation(body|g|gs,iterations=2)
    # Exclude old artwork from the seam-fit statistic, as it is the content
    # being removed. Test each near/far left, large mid and right seam separately.
    off=ndimage.binary_dilation(line,iterations=8)&~line&~clearance&~(red(a)&rect(225,291,681,20))
    # Every contiguous block gets one exact source pixel donor, or keeps t1.
    # Subdivision at left lets the high-residual neck occlusion stay untouched.
    plan=[('m7',227,267,b),('m7',267,294,b),('m9',294,645,c),('m7',645,903,b)]
    table=[];chosen=[]
    for tag,x0,x1,don in plan:
        box=(X>=x0)&(X<x1);target=line&box;sample=off&box;fit=q_mad(a,don,sample)
        top=q_mad(a,don,sample&(Y<293));bottom=q_mad(a,don,sample&(Y>=311));ok=all(v is not None and v<=9 for v in (fit,top,bottom))
        row=dict(donor=tag,x=[x0,x1],registration_shift_xy_px=[0,0],outer_seam_MAD_255=fit,above_MAD_255=top,below_MAD_255=bottom,seam_sample_px=int(sample.sum()),used=ok,copy_px=int(target.sum()) if ok else 0,
                 donor_broad_tint_candidate_px=int((red(don)&target).sum()))
        if ok:
            out[target]=don[target];used|=target
        chosen.append((tag if ok else 'm4',x0,x1,don if ok else a,ok));table.append(row)
    junction=[]
    for (ta,x0,x1,da,oka),(tb,y0,y1,db,okb) in zip(chosen,chosen[1:]):
        if ta==tb:continue
        band=(abs(X-x1)<=5)&off if not (oka and okb) else (abs(X-x1)<=5)&(off|line)&~clearance
        j=q_mad(da,db,band);junction.append(dict(at_x=x1,left=ta,right=tb,MAE_255=j,compared_px=int(band.sum())))
    bad=[v for v in junction if v['MAE_255'] is not None and v['MAE_255']>9]
    # At any boundary with no qualified seam, do not mint a take. The
    # threshold gets applied before the output files can be written.
    edges=ndimage.binary_dilation(used,iterations=8)&~used;delta=np.any(a!=out,axis=-1)
    counts=dict(toad=int((body&used).sum()),glob=int((g&used).sum()),glob_shadow=int((gs&used).sum()),new_mark=int((nm&used).sum()))
    inband=rect(316,283,602,35);legacy=red(out)&inband;original=red(a)&inband;right=legacy&line&(X>=645)
    right_region=line&(X>=645);assert int(right.sum())<int((original&right_region).sum())
    for tag,x0,x1,don,ok in chosen:
        span=line&(X>=x0)&(X<x1)
        assert np.array_equal(out[span],don[span])
        if tag=='m9':assert x0>=294 and x1<=800
        if not ok:assert not (span&used).any()
    stats=dict(mask_box_px=bbox(used),mask_pixels=int(used.sum()),changed_px=int(delta.sum()),orig_selected_old_line_px=int(original.sum()),
       remaining_selected_old_line_px=int(legacy.sum()),right_band_faint_selected_px=int(right.sum()),orig_right_band_selected_px=int((original&right_region).sum()),left_contact_selected_px=int((red(a)&line&~used&(X<294)).sum()),
       donor_table=table,junctions=junction,seams_over_9=bad,overlap_px=counts,protected_changed_px=int((delta&(body|g|gs)).sum()),
       outside_mask_MAE_255=q_mad(a,out,~used),outer8_MAE_255=q_mad(a,out,edges),donor_inputs=[str(p.relative_to(W)) for p in (D7,D9)],
       source_sha256={p.name:sha(p) for p in (A,BASE,D7,D9)},flags=['join-by-code','lossless-join'],validation='Direct nearest-pixel indexing into each native donor RGB raster; no interpolation, synthesis, or recolour. Both donors use the same normalized registration origin as retained m4.')
    assert not any(counts.values()) and not stats['protected_changed_px'] and stats['outside_mask_MAE_255']==stats['outer8_MAE_255']==0
    return out,used,stats

def run(preview=False,mask_only=False):
    out,m,z=measure();print(json.dumps(z,indent=2));k=PIC+'_t2';e=E[SPEC[T]['entries'][0]['idx']]
    if mask_only:
        Image.fromarray((m*255).astype(np.uint8)).save(R/f'code/{k}_join_mask.png');return
    if preview:
        Image.fromarray(out).save('/tmp/hb_AT96m4_join_preview.png');return
    assert (R/f'code/{k}_join_mask.png').is_file(),'Run --mask-only to preserve graduated proof before recording'
    assert not z['seams_over_9'],z['seams_over_9'];assert not OUT.exists() and not CLEAN.exists();Image.fromarray(out).save(OUT);Image.fromarray(out).save(CLEAN,lossless=True,exact=True,method=6)
    assert np.array_equal(np.array(Image.open(CLEAN)),out)
    p,n,t=initial(T);m0=next(v for v in t['moments'] if v['k']=='4');m0['joinRetakeUnderReview']=k
    foot=f"Faint Round 5 line left on the right band, {z['right_band_faint_selected_px']:,} px, no clean donor: best clean shifted fit 16.65 of 255. Pixel count uses the same broad tint selector as t1; the faint strand is visible beyond those selected pixels. {z['left_contact_selected_px']:,} selected t1 pixels remain by the glob shadow at the left contact where no qualified donor was used. Better by eye at 200%: the old bright tip and the uninterrupted line across the frame are gone; the short bright stub and faint right strand are still visible."
    ruling='Root working pick, not Brandon’s: same-strip m7/m9 registered joins, only exact floor pixel copies. Old-line mask does not touch Toad, glob or its shadow or any new mark; no synthesized or recoloured pixels. Outside the mask the clean file is exact retained m4, lossless.'
    n['workingPicks'].append(T+': '+ruling+' '+foot);t['restsOn'].append('AT4-3 m4 release, exact t1; m7 and m9 floor only; single desk-authorized code t2.')
    files=[str(v.relative_to(W)) for v in (A,BASE,D7,D9,R/f'code/{k}_join_mask.png')];n['passedIn'].append(PIC+': '+ ' | '.join(files))
    test=R/f'tests/{T}.json';q=read(test,{});row=q['entries'][0];row['pics'].append(k);row['code'].append(dict(pic=k,what='Registered floor-only join; same entry Test on sole t2',command=CMD+' --mask-only',tool='r6/code/AT96-3_release_join.py',value=z,limit=e['test'],**{'pass': not (z['remaining_selected_old_line_px'] or z['left_contact_selected_px'])},note=ruling+' '+foot));row['reviewer'].append(PIC+'_t1: fails-test; 7,869 baked Round 5 warning-line pixels remain after release; sole code take 2 authorized.');
    p.write_text(json.dumps(n,indent=2)+'\n');test.write_text(json.dumps(q,indent=2)+'\n');(R/f'prompts/{k}.txt').write_text('BY CODE\n'+CMD+'\nMask proof: '+CMD+' --mask-only\n'+ruling+'\n'+foot+'\nExact entry Test: '+e['test']+'\n'+'\n'.join('Input: '+v for v in files)+'\n');print(k)

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--preview',action='store_true');p.add_argument('--mask-only',action='store_true');a=p.parse_args();run(a.preview,a.mask_only)
