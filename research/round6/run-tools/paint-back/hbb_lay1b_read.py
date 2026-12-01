#!/usr/bin/env python3
"""Dusk Knight placement proxy: read native RGB; never imports a mark painter."""
from __future__ import annotations

import argparse
import csv
import io
import json
import math
import re
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

import hbb_lay1_read as a

OUT=a.OUT
P=Path('game/references/drafts/round-6')
LAY1_SHA='92cb44659ea50df43a6684aca4ab911f5b72bbb19a08297087e476c18c7c7c3a'
TARGETS=('AT1-2_m1_t1','AT1-2_m2_t1','AT1-2_m3_t1','AT10-2_m1_t1')
FONT=a.FONT_FILE
RECEIPT=Path('/home/user/.perplexity/attachments/81ba1b2113e1446aaa2e650b166c5a07')
QUAKE_CODE_SHA='f871cbc4d2a30d01cbbf961f1a9b94c3e5442b7a121c6515c41f7c506760a5ee'
G4_SHA='dcc17831524017121dfcfb93111c7de2ac2363cfcb4902f28b6aefd88f516e74'
LOCS={
    'AT1-2_m1_t1': ((98,555,206,645),(273,515,387,604)),
    'AT1-2_m2_t1': ((96,558,203,647),(296,520,405,605)),
    'AT1-2_m3_t1': ((99,527,205,618),(354,528,467,617)),
    'AT1-2_m4_t1': ((88,542,208,654),(287,529,395,617)),
    'AT10-2_m1_t1': ((647,528,752,626),(849,505,944,594)),
}
# Hand-traced *outsole bottom edges*, not sole centres: lowest 20% within
# each polyline sampled uniformly over x. Keep shoes separate from cast shadows
# and reject dust below the black outsole. These traces are a second reading of
# the native picture, not an engine pivot or a segmentation matte.
TRACES={
    'AT1-2_m1_t1': (((113,626),(129,631),(148,633),(169,631),(181,625)),
                    ((286,587),(308,591),(331,599),(351,599),(366,594))),
    'AT1-2_m2_t1': (((106,626),(121,633),(143,634),(166,631),(178,623)),
                    ((299,588),(331,592),(352,601),(377,598),(398,591))),
    'AT1-2_m3_t1': (((119,579),(132,588),(149,600),(163,598),(179,590)),
                    ((357,587),(392,591),(420,600),(437,599),(460,592))),
    'AT1-2_m4_t1': (((105,611),(121,621),(141,624),(164,621),(178,610)),
                    ((295,586),(319,589),(344,598),(368,599),(387,590))),
    'AT10-2_m1_t1': (((660,599),(679,609),(700,612),(722,608),(735,602)),
                     ((851,552),(873,557),(897,565),(918,565),(935,558))),
}


def lower_edge(ts):
    a1=np.asarray(ts,dtype=float)
    x=np.arange(a1[0,0],a1[-1,0]+1)
    y=np.interp(x,*a1.T)
    keep=y>=np.quantile(y,.8)
    return float(np.median(x[keep])),float(np.median(y[keep]))


def contact_point(ts):
    l,r=map(lower_edge,ts)
    return tuple(np.mean([l,r],axis=0)),l,r


def register_floor_alt(ref,im):
    # Independent from LAY1's top-centre phase correlation. Lower-right
    # unpainted strip; extract a normalised, 2D-subpixel RGB-luma alignment.
    r=np.asarray(ref.convert('L')); u=np.asarray(im.convert('L'))
    x,y=910,786; wide,high,m=400,96,10
    template=r[y:y+high,x:x+wide]
    search=u[y-m:y+high+m,x-m:x+wide+m]
    z=cv2.matchTemplate(search,template,cv2.TM_CCOEFF_NORMED)
    yy,xx=np.unravel_index(np.argmax(z),z.shape)
    if not (0<yy<z.shape[0]-1 and 0<xx<z.shape[1]-1):
        return None,float(z[yy,xx])
    mid=z[yy,xx]
    def peak(l,h):
        q=l+h-2*mid
        return float((l-h)/(2*q)) if q else 0
    return (xx-m+peak(z[yy,xx-1],z[yy,xx+1]),yy-m+peak(z[yy-1,xx],z[yy+1,xx])),float(mid)


def target_points(key):
    _,im=a.read_rgb(key)
    ident=a.ident(key)
    p2,boot1,boot2=contact_point(TRACES[key])
    q=0
    if ident.startswith('AT1-2'):
        _,ref=a.read_rgb('AT1-2_m1_t1')
        p1,_,_=a.b1_lock(im)
        p0,*_=contact_point(TRACES['AT1-2_m1_t1'])
        t,q=register_floor_alt(ref,im)
        p_lock=tuple(i+j for i,j in zip(p0,t)) if t is not None and q>=.8 else None
    else:
        _,p1,_=a.body_read(ident,'AT10-2',im)
        p_lock=p2
    return im,p1,p2,p_lock,q,boot1,boot2


def legacy_rows():
    cases=[]
    for k in range(1,6):
        pic=f'AT93-2_m{k}_c'
        src,=sorted((P/'clean').glob(f'* {pic} - Clean - *.webp'))
        r=P/'prompts'/f'{pic}_t1.txt'
        assert 'start x 100, centre y 593' in r.read_text(),r
        im=Image.open(src).convert('RGB')
        # S1 in travel is a contrast case: still read W1 lock, never a moving foot.
        p1=a.b1_lock(im)[0]
        _,ref=a.read_rgb('AT1-2_m1_t1')
        alt,q=register_floor_alt(ref,im)
        p0=contact_point(TRACES['AT1-2_m1_t1'])[0]
        p2=tuple(i+j for i,j in zip(p0,alt)) if alt is not None and q>=.8 else None
        spec=((620,1450),(0,443,0),(0,743,0),(75,127,0),(1565,1617,0))
        paint=a.lane_read(a.paint_response(im),spec)
        cases.append(dict(id=pic+'_t1',src=src,ref=r,recorded=(100.,593.),read=paint.get('old'),p1=p1,p2=p2,im=im))
    return cases


def cap_excerpt(im):
    # Visible lower leading-corner region, y 655..760; no boot is present.
    # We read the exact same broad x search before and after the shift.
    return im.crop((18,655,255,764))


def cap_read(im):
    s=a.paint_response(im)
    sample=[]
    # On a near cap the coloured side is to the right. Sample gradient,
    # accept only clearly source-pink evidence, then retain median x cluster.
    for y in range(8,78):
        xx=np.arange(20,180)
        score=s[y,xx+2]-s[y,xx-2]
        j=np.argmax(score)
        if score[j]>=10 and s[y,xx[j]+3]>=4:
            sample.append(int(xx[j]))
    if len(sample)<40:
        return None,len(sample)
    v=np.asarray(sample)
    med=float(np.median(v))
    n=int((abs(v-med)<=2).sum())
    return (med+18) if n>=40 else None,n


def negative_legacy(legacy):
    results=[]
    amt=40
    for row in legacy:
        im=cap_excerpt(row['im'])
        x,n=cap_read(im)
        q=np.asarray(im)
        # No wrap and no model. Translate the copied mark excerpt, keeping
        # the source body anchor fixed in full-frame coordinates.
        moved=np.zeros_like(q)
        moved[:,amt:]=q[:,:-amt]
        moved[:,:amt]=q[:,:1]
        clip=Image.fromarray(moved)
        new,n2=cap_read(clip)
        if new is not None and x is not None:
            dp=new-x
            old=row['read']
            m1=row['p1']
            m2=row['p2']
            results.append((row['id'],amt,dp,n,n2,x,new,math.dist(m1,(old[0]+dp,old[1])),math.dist(m2,(old[0]+dp,old[1])) if m2 else None,im,clip))
        else:
            results.append((row['id'],amt,None,n,n2,x,new,None,None,im,clip))
    return results


def quake_rows():
    # Read the provided historic program as text; never run it. Replicate
    # only the cut-out's crop/scale to independently verify the exact body in
    # the published image before using the recorded C and body transform.
    script=RECEIPT/'AT102-2_plate.py'
    assert a.sha(script)==QUAKE_CODE_SHA
    cen=(700,700)
    body=Image.open('r5/refs/cut3/EN4-1.png').convert('RGBA')
    al=np.asarray(body)[...,3]
    ys,xs=np.where(al>128)
    body=body.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
    h=round(1.85*96.4); w=round(body.width*h/body.height)
    art=np.asarray(body.resize((w,h),Image.Resampling.LANCZOS))
    x=round(cen[0]-w/2); y=round(cen[1]+.15*96.4-h)
    # First marker follows the original LAY1 visual sole-centre convention.
    # Alternate marker uses the bottom 20% of opaque outsole contour in each
    # of two disjoint native x windows, isolated using provisioned body alpha.
    first=((667,704),(725,687))
    alt=[]
    for l,r in [(648,688),(706,743)]:
        pts=[]
        for u in range(l,r):
            found=np.flatnonzero(art[132:,u-x,3]>190)
            if len(found):
                pts.append((u,int(found.max())+132+y))
        pts=np.asarray(pts)
        keep=pts[:,1]>=np.quantile(pts[:,1],.8)
        alt.append(tuple(np.median(pts[keep],axis=0)))
    p1=tuple(np.mean(first,axis=0));p2=tuple(np.mean(alt,axis=0))
    results=[]
    for n in range(1,6):
        pic=f'AT102-2_plate{n}'
        p,=sorted((P/'clean').glob(f'* {pic} - Clean - *.webp'))
        im=Image.open(p).convert('RGB')
        # Interior opaque pixels only; anti-aliasing and floors not used.
        hold=art[...,3]==255
        px=np.asarray(im)
        err=np.abs(np.int16(px[y:y+h,x:x+w])-art[...,:3])
        med=float(np.median(err[hold]))
        p95=float(np.percentile(err[hold],95))
        template=art[...,:3][hold].reshape(-1)
        def corr(dx,dy):
            return float(np.corrcoef(template,px[y+dy:y+h+dy,x+dx:x+w+dx][hold].reshape(-1))[0,1])
        ncc=corr(0,0)
        runner_up=max(corr(dx,dy) for dx in (-1,0,1) for dy in (-1,0,1) if dx or dy)
        rim=a.ring_fit(a.paint_response(im),(700,700,578,578),False)
        # Strong aligned correlation vs each one-pixel shift identifies the
        # compressed published cut-out; it does not assert byte equality.
        verified=(im.size==(1400,1400) and ncc>=.97 and ncc-runner_up>=.15 and rim is not None)
        results.append((pic,p,im,cen,p1,p2,alt,med,p95,verified,ncc,runner_up,rim))
    return results


def group4_summary():
    p=RECEIPT/'m5c_group4.jsonl'
    assert a.sha(p)==G4_SHA
    rows=[json.loads(line) for line in p.read_text().splitlines()]
    def held(z):
        return Path(z['new_file']).is_file()
    tells=[z for z in rows if re.search(r'_W\d',z['id'])]
    return rows,len(tells),sum(bool(z['recipe']['marks']) for z in rows),sum(map(held,rows))


def source_rows():
    p=OUT/'HBB-LAY1.tsv'
    assert a.sha(p)==LAY1_SHA
    with p.open() as f:
        rows=csv.DictReader(f,delimiter='\t')
        return {r['id'].split()[-1]:r for r in rows if r['id'].split()[-1] in TARGETS}


def d(a1,b):
    return 'UNKNOWN' if a1 is None or b is None else f'{math.dist(a1,b):.2f}'


def record(legacy,key,p1,p2,fit):
    return (f'MEASURED: LAY1 proxy {a.xy(p1)}; alternative {a.xy(p2)}; colour-edge fit {a.xy(fit)}; '
            f'proxy/record={d(p1,legacy)} px, alternate/record={d(p2,legacy)} px, fit/record={d(fit,legacy)} px')


def report_proof(target,neg,quake,output):
    p=Image.new('RGB',(965,888),(20,25,27))
    dd=ImageDraw.Draw(p); fs=ImageFont.truetype(FONT,13); fl=ImageFont.truetype(FONT,21)
    dd.text((12,8),'HBB-LAY1b | Repeatability and +40 px check',font=fl,fill='white')
    dd.text((12,35),'Cyan: first body proxy. Yellow: lowest outsole method. White: native fitted old apex.',font=fs,fill='white')
    src=source_rows()
    for j,key in enumerate(TARGETS):
        im,p1,p2,p_lock,q,b1,b2=target[key]
        i=a.ident(key)
        px1,px2=(63,476) if i.startswith('AT1-2') else (610,968)
        tr=im.crop((px1,478,px2,658))
        y=63+123*j
        scale=.65
        p.paste(tr.resize((round(tr.width*scale),round(tr.height*scale)),Image.Resampling.LANCZOS),(12,y))
        fit=str(src[key]['old_paint_apex_and_axis'])
        match=re.search(r'(?:near-cap apex|outer rim centre) \(([\d.]+),([\d.]+)\)',fit)
        apex=tuple(map(float,match.groups())) if match else None
        def cross(v,c):
            if v is None:
                return
            x=12+(v[0]-px1)*scale; yy=y+(v[1]-478)*scale
            if 12<=x<=12+tr.width*scale and y<=yy<=y+tr.height*scale:
                dd.line((x-5,yy,x+5,yy),fill=c,width=2)
                dd.line((x,yy-5,x,yy+5),fill=c,width=2)
        cross(apex,'#FFFFFF')
        cross(p1,'#43D6EC')
        for b in (b1,b2,p_lock):
            cross(b,'#FFD958')
        dd.text((301,y+5),f'{key} | old placement reading kept | bin UNKNOWN',font=fl,fill='white')
        dd.text((301,y+33),f'First {a.xy(p1)}; alternate lock {a.xy(p_lock)}; between methods {d(p1,p_lock)} px.',font=fs,fill='white')
        dd.text((301,y+55),f'Visible current sole contacts {a.xy(b1)} and {a.xy(b2)}.',font=fs,fill='white')
        if i.startswith('AT1-2'):
            dd.text((301,y+77),'The alternate W1 contact is registered from unpainted lower-right floor.',font=fs,fill='white')
    base=555
    dd.text((12,base),'Five native cap excerpts, original at left and copied +40 px at right',font=fl,fill='white')
    for j,r in enumerate(neg):
        x=12+190*j
        dd.text((x,base+29),r[0].replace('AT93-2_','').replace('_c_t1',''),font=fs,fill='white')
        for idx,crop in enumerate(r[-2:]):
            tile=crop.crop((18,0,166,109)).resize((86,63),Image.Resampling.LANCZOS)
            p.paste(tile,(x+idx*88,base+48))
        label=f'{r[5]:.0f}→{r[6]:.0f} px; read {r[7]:.1f} px' if r[2] is not None else 'cap unreadable'
        dd.text((x,base+116),label,font=fs,fill='white')
    pk=quake[0]
    z=pk[2].crop((619,645,778,722))
    p.paste(z,(12,710))
    def mark(v,co):
        xx,yy=12+v[0]-619,710+v[1]-645
        dd.line((xx-5,yy,xx+5,yy),fill=co,width=2)
        dd.line((xx,yy-5,xx,yy+5),fill=co,width=2)
    mark(pk[3],'white');mark(pk[4],'#43D6EC');mark(pk[5],'#FFD958')
    dd.text((189,710),'AT102-2 scripted Quake fixture: white registration point is (700,700).',font=fl,fill='white')
    dd.text((189,744),f'First proxy error {d(pk[3],pk[4])} px; alternate {d(pk[3],pk[5])} px; same EN4-1 pose on all five plates.',font=fs,fill='white')
    dd.text((189,767),'The scripted synthetic anchor was not copied from old paint. It does not calibrate painted model shots.',font=fs,fill='white')
    dd.text((12,844),'No paintback or lay. The 40 px test is geometric sensitivity on coded RGB excerpts, not a valid placement rejection gate.',font=fs,fill='white')
    buf=io.BytesIO()
    p.save(buf,'JPEG',quality=89,optimize=True)
    assert buf.tell()<400000
    with output.open('xb') as f:
        f.write(buf.getvalue())


def emit():
    targets={k:target_points(k) for k in TARGETS}
    old=source_rows()
    legacy=legacy_rows()
    neg=negative_legacy(legacy)
    quake=quake_rows()
    g4,g4t,g4m,g4held=group4_summary()
    stamp=a.clock()
    out=[]
    rep=[math.dist(v[1],v[3]) for v in targets.values() if v[3] is not None]
    provision=f'MEASURED: repeatability envelope {max(rep):.2f} px on four paired reads; STATED: round up to {math.ceil(max(rep))} px as observed repeatability only. UNKNOWN: validated acceptance tolerance on model-painted originals'
    for k in TARGETS:
        _,p1,raw,lock,q,one,two=targets[k]
        ld=('MEASURED: alternate W1 transfer using lower-right template, match '+f'{q:.3f}'
            if k.startswith('AT1-2') else 'MEASURED: same-frame two outsoles, no transfer')
        out.append(dict(kind='MEASURED: target repeat',id='MEASURED: '+k,
                        source='MEASURED: exact previous LAY1 source/pinned SHA; '+old[k]['source'][10:],
                        prior_placement_unchanged=old[k]['placement'],
                        first_proxy='MEASURED: '+a.xy(p1)+' px; original LAY1 method',
                        second_proxy=f'MEASURED: lowest 20% within each traced native boot outsole, midpoint {a.xy(raw)} px; contacts {a.xy(one)} / {a.xy(two)}; use {a.xy(lock)} px at authored ground anchor; {ld}',
                        proxy_delta=f'MEASURED: {d(p1,lock)} native px at authored anchor; same-frame, unregistered diagnostic {d(p1,raw)} px',
                        apex_and_control_result='UNKNOWN: independent coded ground-pivot control for the same model-painted pose/scale absent; Quake has a positive synthetic fixture only',
                        tolerance=provision,bin='UNKNOWN: no enforced acceptance tolerance; do not treat lower bound as acceptance',
                        clock='MEASURED: '+stamp))
    for c in legacy:
        out.append(dict(kind='MEASURED: coded legacy contrast (not must-pass)',id='MEASURED: '+c['id'],
                        source=f'MEASURED: {c["src"]}, SHA {a.sha(c["src"])}; STATED: {c["ref"]}:5–7',
                        prior_placement_unchanged='STATED: not a target reading',
                        first_proxy=f'MEASURED: {a.xy(c["p1"])} px, same native W1 proxy',
                        second_proxy=f'MEASURED: {a.xy(c["p2"])} px, lowest outsole W1 and lower-right registration',
                        proxy_delta='MEASURED: '+d(c['p1'],c['p2'])+' px',
                        apex_and_control_result=record(c['recorded'],c['id'],c['p1'],c['p2'],c['read'])+
                        '; STATED: (100,593) is the recorded pre-M1 apex copied from old paint, not independent body truth',
                        tolerance='UNKNOWN: invalid baseline for proxy error; cannot calibrate against an inherited apex',
                        bin='STATED: diagnostic only (m5 is travel on locked W1)',clock='MEASURED: '+stamp))
    for pic,p,_,center,p1,p2,alt,med,p95,verified,ncc,runner_up,rim in quake:
        out.append(dict(kind='MEASURED: coded Quake fixture, independent of old paint',
                        id=f'MEASURED: {pic}_t1',
                        source=f'MEASURED: {p}, SHA {a.sha(p)}; STATED: attached AT102-2_plate.py SHA {QUAKE_CODE_SHA}, lines 21,23,42–53',
                        prior_placement_unchanged='STATED: not a target reading',
                        first_proxy=f'MEASURED: visual two-sole contact midpoint {a.xy(p1)}; error to recorded fixture apex {d(p1,center)} px',
                        second_proxy=f'MEASURED: lowest opaque outsole midpoint, contacts {a.xy(alt[0])}/{a.xy(alt[1])}, midpoint {a.xy(p2)}; error {d(p2,center)} px',
                        proxy_delta=f'MEASURED: {d(p1,p2)} px',
                        apex_and_control_result=(f'STATED: scripted ground point and mark centre (700,700), 96.4 px/L, cut-out box bottom +0.15 L; '
                                                 f'MEASURED: opaque RGB NCC {ncc:.4f}, largest 1 px shift alternative {runner_up:.4f}, median/p95 RGB error {med:.1f}/{p95:.1f} of 255; {"registration supported" if verified else "NOT VERIFIED"} (not identical); '
                                                 f'MEASURED: old coded rim fit centre {a.xy(rim[:2])}, delta {d(center,rim[:2])} px; UNKNOWN: original runtime JSON'),
                        tolerance='STATED: positive scripted fixture only, identical cut-out repeated; locally measured bias is not enough to transfer a threshold to model-painted ground pivots',
                        bin='STATED: fixture evidence, not an independent photographed/painted pose control',clock='MEASURED: '+stamp))
    for row in g4:
        mid=row['recipe']['marks'][0]['place'] if row['recipe']['marks'] else None
        out.append(dict(kind='MEASURED: additional coded-lay receipt, nonmatching scope',
                        id='MEASURED: '+row['id'],
                        source=f'MEASURED: m5c_group4.jsonl SHA {G4_SHA}; {len(g4)} records ({g4t} W keys, {g4m} with a mark, {g4held} exact new images locally)',
                        prior_placement_unchanged='STATED: not a target reading',first_proxy='UNKNOWN: no equivalent B1 or B3 foot-anchor body pair',
                        second_proxy='UNKNOWN: unrelated family/body, no comparable placement test',
                        proxy_delta='UNKNOWN',
                        apex_and_control_result=f'STATED: mark recipe place {mid} (lane centre if present); no separately recorded body ground pivot or provenance establishing independent anchor',
                        tolerance='UNKNOWN: not must-pass calibration',bin='STATED: inventory only',clock='MEASURED: '+stamp))
    for key,amt,dp,n,n2,x,x2,p1,p2,_,_ in neg:
        out.append(dict(kind='MEASURED: translated native raster excerpt (negative sensitivity)',id=f'MEASURED: {key} copy dx={amt:+}',
                        source='MEASURED: native coded RGB source excerpt axes x18..254, y655..763; translate with no wrap. Original untouched',
                        prior_placement_unchanged='STATED: not a target reading',
                        first_proxy=f'MEASURED: fixed body first read to shifted full-apex estimate {p1:.2f} px',
                        second_proxy=(f'MEASURED: fixed alternate read to shifted full-apex estimate {p2:.2f} px' if p2 is not None else 'UNKNOWN: coded floor alternate registration weak'),
                        proxy_delta=f'MEASURED: recovered horizontal translation {dp:+.2f} px; same y by construction',
                        apex_and_control_result=f'MEASURED: cap x {x:.1f} -> {x2:.1f} px; {n}/{n2} supporting rows; unchanged body reference; legacy rather than clean must-pass baseline',
                        tolerance='UNKNOWN: signed shift detected but inherited systematic error not calibrated',
                        bin='STATED: motion sensitivity only, not a proved binary must-fail gate',clock='MEASURED: '+stamp))
    out.extend([
        dict(kind='STATED: planner gap',id='STATED: independent control record, geometry',
             source='STATED: no independent must-pass for the model-painted original target population on file: UNKNOWN',
             prior_placement_unchanged='STATED: unchanged',first_proxy='UNKNOWN',second_proxy='UNKNOWN',proxy_delta='UNKNOWN',
             apex_and_control_result='STATED: Keep exact native pre-lay/bare frame and body/gear/shadow alpha, its independently authored body-foot/ground anchor coordinates and pose/lock registration, with px/L, floor projection, bearing and native origin.',
             tolerance='UNKNOWN',bin='UNKNOWN',clock='MEASURED: '+stamp),
        dict(kind='STATED: planner gap',id='STATED: independent control record, readout',
             source='STATED: no independent must-pass for the model-painted original target population on file: UNKNOWN',
             prior_placement_unchanged='STATED: unchanged',first_proxy='UNKNOWN',second_proxy='UNKNOWN',proxy_delta='UNKNOWN',
             apex_and_control_result='STATED: Pair that truth with exact coded mark-only layer and final picture hashes, route/phase, pre-grow apex versus projected apex, with unshifted and +40 px controls across matching poses/scales, and an independent reviewer.',
             tolerance='UNKNOWN',bin='UNKNOWN',clock='MEASURED: '+stamp),
    ])
    tsv=OUT/'HBB-LAY1b.tsv'
    with tsv.open('x') as f:
        w=csv.DictWriter(f,fieldnames=list(out[0]),delimiter='\t',lineterminator='\n')
        w.writeheader();w.writerows(out)
    pp=OUT/'HBB-LAY1b-proof.jpg'
    report_proof(targets,neg,quake,pp)
    for x in (tsv,Path(__file__),pp):
        print(x.stat().st_size,a.sha(x),x)
    print(a.clock())


def zooms():
    page=Image.new('RGB',(960,860),(20,24,26))
    f=ImageFont.truetype(FONT,12)
    d=ImageDraw.Draw(page)
    for r,key in enumerate(LOCS):
        _,im=a.read_rgb(key)
        for j,(l,t,rr,bb) in enumerate(LOCS[key]):
            crop=im.crop((l,t,rr,bb))
            scale=1.48
            x=480*j+40;y=172*r+23
            page.paste(crop.resize((round(crop.width*scale),round(crop.height*scale)),Image.Resampling.NEAREST),(x,y))
            d.text((x,y-17),f'{key} boot {j+1} {l},{t}',font=f,fill='white')
            for u in range((l//10+1)*10,rr,10):
                q=round(x+(u-l)*scale)
                d.line((q,y-1,q,y+3),fill='white')
                d.text((q-5,y+crop.height*scale),str(u),font=f,fill='white')
            for v in range((t//10+1)*10,bb,10):
                q=round(y+(v-t)*scale)
                d.line((x-2,q,x+3,q),fill='white')
                d.text((x-29,q-6),str(v),font=f,fill='white')
    with (OUT/'HBB-LAY1b-reader-locators.jpg').open('xb') as fobj:
        page.save(fobj,'JPEG',quality=92,optimize=True)


def main():
    p=argparse.ArgumentParser()
    p.add_argument('action',choices=['zoom','emit'])
    args=p.parse_args()
    if args.action=='zoom':
        zooms()
    elif args.action=='emit':
        emit()


if __name__=='__main__':
    main()
