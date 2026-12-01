#!/usr/bin/env python3
"""HBB-LAY1 inventory and native old-paint placement reader. Never invokes a painter."""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import math
import re
import subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

OUT = Path('r6/out/m5c_hbb/hbb_lay1')
PIN = '0edb751fa077cf75cf45d4004d671b4319a4fb0c'
FILES = {
    'MARKS-LIST-M5b-stills.tsv': '465112e7b3ee248ae5d82417903ac1fad137e738b71ead38682e8fe91cd2dd8b',
    'MW-WHO-by-tile.tsv': 'a848e4a76a2fcca52bf628374884561d6781bde6f71c3929c2c34a78adff52e6',
}
ART = Path('game/references/drafts/round-5/clean')
M1 = Path('/home/user/.perplexity/attachments/b3c705c5cdd14c63a3a24142f4da7273/mark_paint7.py')
M1_SHA = 'f5674436c8168c209d59d83210937e1bc60d57247a1780551d84b635bb9ae9c0'
LAY = Path('r6/outbox/hb_m1_work/stacked_8b47bd19/lay7.py')
LAY_SHA = '9d3ad7c19f2448c0d89f08592e9baea65f53b8b2cfbd8841604b00362d0c7b85'
ART_REPO = 'e11161a'
FONT_FILE = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
# The lane ROIs and ring seeds only guide the search; fitted coordinates
# come from native source RGB, not from body anchors or authored dimensions.
# Lane: side sampling span, approximate top/bottom lines (x-ref,y,slope),
# near and far cap searches (low/high x at centre, assumed cap dx/dy).
# A missing cap is not replaced with the swept front, a cross-key cap or card size.
LANES = {
    'AT1-2_m1': ((560,1530),(0,542,0),(0,643,0),(72,125,-.15),(1565,1615,.16)),
    'AT1-2_m2': ((580,1530),(0,542,0),(0,643,0),(72,125,-.15),(1565,1615,.16)),
    'AT1-2_m3': ((670,1530),(0,542,0),(0,643,0),(72,125,-.15),(1565,1615,.16)),
    'AT1-2_m4': ((730,1430),(0,542,0),(0,643,0),None,(1565,1615,.16)),
    'AT1-2_m5': ((1000,1530),(0,542,0),(0,643,0),None,(1565,1615,.16)),
    'AT1-2_m6': None,
    'AT1-4_m1': ((650,1460),(0,402,0),(0,500,0),None,(1483,1523,0)),
    'AT1-4_m2': ((680,1430),(0,402,0),(0,500,0),None,(1483,1523,0)),
    'AT1-4_m3': ((780,1450),(0,402,0),(0,500,0),None,(1483,1523,0)),
    'AT1-4_m4': ((890,1440),(0,402,0),(0,500,0),None,(1483,1523,0)),
    'AT1-4_m5': ((1260,1470),(0,402,0),(0,500,0),None,(1483,1523,0)),
    'AT10-5_m10': ((145,445),(140,666,-.103),(140,741,-.103),None,(113,151,-.11)),
}
RINGS = {
    **{f'AT10-1_m{k}': ((990,550,386,200),False) for k in range(1,5)},
    **{f'AT10-2_m{k}': ((822,488,777,399),True) for k in range(1,4)},
    'AT10-2_m4': ((822,488,777,399),True),
}
# Visible painted arc ends, native screenshot grid; ±20 px selection error.
# These are not the card's authored aperture or endpoints projected from it.
GAP_TIPS = {
    'AT10-2_m1': ((649,101),(1093,122)),
    'AT10-2_m2': ((647,106),(1091,121)),
    'AT10-2_m3': ((650,104),(1092,124)),
}
# Native body-only readings: landmarks were read before fitting the paint.
# Sole midpoint is an image proxy, not a loaded spine/engine pivot.
BODY = {
    'AT1-2_m1': ((144,620),(327,582),'sole contacts, W1'),
    'AT1-2_m2': ((139,622),(349,584),'sole contacts, W2; W1 lock governs'),
    'AT1-2_m3': ((149,594),(411,590),'sole contacts, W3; W1 lock governs'),
    'AT1-2_m4': ((146,623),(345,589),'sole contacts, W4; W1 lock governs'),
    'AT1-2_m5': ((851,603),None,'front boot contact; W1 lock governs'),
    'AT1-2_m6': ((937,621),(1252,591),'sole contacts at impact; W1 lock governs'),
    'AT1-4_m1': ((469,336),(279,670),'front gauntlet and low heel, not projected'),
    'AT1-4_m2': ((399,381),(253,648),'front gauntlet and low heel; first-key lock governs'),
    'AT1-4_m3': ((486,423),(258,669),'front gauntlet and low heel; first-key lock governs'),
    'AT1-4_m4': ((566,420),(195,663),'front gauntlet and low heel; first-key lock governs'),
    'AT1-4_m5': ((699,420),(181,624),'front gauntlet and low heel; first-key lock governs'),
    'AT10-1_m1': ((369,661),(614,607),'sole contacts'),
    'AT10-1_m2': ((375,653),(616,607),'sole contacts'),
    'AT10-1_m3': ((378,654),(610,605),'sole contacts'),
    'AT10-1_m4': ((348,662),(576,610),'sole contacts; club head in dust'),
    'AT10-2_m1': ((698,601),(894,562),'sole contacts'),
    'AT10-2_m2': ((698,606),None,'support sole only; lifted foot is not ground'),
    'AT10-2_m3': ((761,602),None,'support sole only; lifted foot is not ground'),
    'AT10-2_m4': ((764,603),None,'support foot; other foot still lifted in published t2'),
    'AT10-5_m10': ((744,672),None,'lead boot in travel; second launch pivot is at preceding plant'),
}
EXCLUDED = {64,65,66,72,73,74}
SELECTED = list(range(48,54))+list(range(55,64))+[67,68,69,71,75]


def ident(key):
    return key.rsplit('_t',1)[0]


def selected():
    rows=[r for r in candidates() if r[0] not in EXCLUDED][:20]
    assert [r[0] for r in rows]==SELECTED
    return rows


def xy(p):
    return f'({p[0]:.1f},{p[1]:.1f})' if p is not None else 'unreadable'


def paint_response(im):
    a=np.asarray(im,dtype=np.int16)
    r,g,b=a.transpose(2,0,1)
    # Native red/blue surplus against green: rejects yellow ground as well as dark bodies.
    # This is not a segmentation matte or a mask for a lay.
    return ndi.gaussian_filter(np.minimum(r-g,b-g+24).astype(np.float32),1.0)


def linefit(samples):
    a=np.asarray(samples,dtype=float)
    if len(a)<8:
        return None
    use=np.ones(len(a),dtype=bool)
    for _ in range(3):
        x,y=a[use].T
        if len(x)<8:
            return None
        b,m=np.polynomial.polynomial.polyfit(x,y,1)
        err=np.abs(a[:,1]-(b+m*a[:,0]))
        tol=max(2.0,3.0*float(np.median(err[use])))
        use=err<=tol
    if use.sum()<8:
        return None
    return (b,m,float(np.sqrt(np.mean(err[use]**2))),int(use.sum()))


def lane_read(s, spec):
    if spec is None:
        return dict(text='UNKNOWN: only strike-end fragment; neither locked start nor two enough-length side rims can be read')
    (x0,x1),top,bot,near,far=spec
    sides=[]
    for seed,sign in [(top,1),(bot,-1)]:
        a,b,m=seed
        pts=[]
        for x in range(x0,x1,5):
            y0=round(b+(x-a)*m); ys=np.arange(y0-13,y0+14)
            # Use a signed, finite-width contrast; avoid chasing texture inside the wash.
            z=sign*(s[ys+2,x]-s[ys-2,x])
            j=int(np.argmax(z))
            if z[j]>=8 and s[int(ys[j]+sign*3),x]>2:
                pts.append((x,ys[j]))
        sides.append(linefit(pts))
    if any(v is None for v in sides):
        return dict(text='UNKNOWN: not enough chroma-supported points on both lateral edges')
    (tb,tm,tr,tn),(bb,bm,br,bn)=sides
    centre_b=(tb+bb)/2; centre_m=(tm+bm)/2
    caps=[]
    for spec1,sign in [(near,1),(far,-1)]:
        if spec1 is None:
            caps.append(None)
            continue
        l,r,skew=spec1
        vx=(l+r)/2
        cy=centre_b+centre_m*vx
        pts=[]
        for y in range(round(tb+tm*vx)+12,round(bb+bm*vx)-12,2):
            xx=np.arange(l,r)+round(skew*(y-cy))
            z=sign*(s[y,xx+2]-s[y,xx-2])
            j=int(np.argmax(z))
            if z[j]>=9 and s[y,int(xx[j]+sign*3)]>3:
                pts.append((y,xx[j]))
        ln=linefit(pts)
        # A supported subset cannot be only a tiny toe/edge fragment, nor a bright interior tick.
        if ln and np.ptp(np.asarray(pts)[:,0])>=24 and ln[2]<=3.0 and abs(ln[1])<.65:
            b,m,res,n=ln
            x=(b+m*centre_b)/(1-m*centre_m)
            if l-3<=x<=r+3:
                caps.append(((float(x),float(centre_b+centre_m*x)),res,n))
                continue
        caps.append(None)
    heading=math.degrees(math.atan(centre_m))
    if spec is LANES['AT10-5_m10']:
        heading=(heading+180)%360
    old=caps[0][0] if caps[0] else None
    txt=(f'MEASURED: painted axis {round(heading%360,2)%360:.2f} deg CW from +x; sides RMS {tr:.1f}/{br:.1f} px, n={tn}/{bn}; '
         + (f'MEASURED: near-cap apex {xy(old)} px, cap RMS {caps[0][1]:.1f}, n={caps[0][2]}' if old else
            'UNKNOWN: painted apex (launch cap occluded, spent or not separable from body); no substitution')
         + (f'; MEASURED: far-cap midpoint {xy(caps[1][0])} px' if caps[1] else '; UNKNOWN: far cap not independently separated'))
    return dict(text=txt,old=old,axis=heading,visual=[(x0,centre_b+centre_m*x0),(x1,centre_b+centre_m*x1)],
                err=max(tr,br,caps[0][1] if caps[0] else 0),far=caps[1][0] if caps[1] else None)


def ring_fit(s, seed, quake, win=27):
    cx,cy,a,b=seed
    angles=np.arange(0,360,1.5)
    if quake:
        # Fit outside the opening and away from its radial closing edges.
        angles=angles[(angles<224)|(angles>323)]
        if a<400:  # active inner rim: body occludes the upper arc
            angles=angles[(angles<193)|(angles>342)]
    cs=np.cos(np.deg2rad(angles)); sn=np.sin(np.deg2rad(angles))
    h,w=s.shape
    span=np.arange(-win,win+1,dtype=float)
    x=cx+cs[:,None]*(a+span)
    y=cy+sn[:,None]*(b+span)
    z=ndi.map_coordinates(s,[y,x],order=1,mode='constant',cval=-120)
    boundary=(z[:,:-4]-z[:,4:])
    if quake and a<400:
        boundary=np.abs(boundary)
    j=np.argmax(boundary,axis=1)
    dr=span[j]+2
    xs=cx+cs*(a+dr); ys=cy+sn*(b+dr)
    keep=(abs(dr)<win-4)&(boundary[np.arange(len(j)),j]>9)&(xs>4)&(xs<w-4)&(ys>4)&(ys<h-4)
    pts=np.column_stack([xs[keep],ys[keep]]).astype('float32')
    if len(pts)<55:
        return None
    for _ in range(3):
        (ex,ey),(d1,d2),ang=cv2.fitEllipse(pts)
        t=np.deg2rad(ang)
        u,v=(pts[:,0]-ex),(pts[:,1]-ey)
        radius=np.hypot((u*np.cos(t)+v*np.sin(t))/(d1/2),(-u*np.sin(t)+v*np.cos(t))/(d2/2))
        err=np.abs(radius-1)*min(d1,d2)/2
        accept=err<max(2.5,2.7*np.median(err))
        if accept.sum()<55:
            return None
        rms=float(np.sqrt(np.mean(err[accept]**2)))
        pts=pts[accept]
    if max(abs(ex-cx),abs(ey-cy))>20 or rms>5:
        return None
    return (ex,ey,d1,d2,ang,rms,len(pts))


def read_gap(g, ellipse):
    ex,ey,d1,d2,*_=ellipse
    a,b=max(d1,d2)/2,min(d1,d2)/2
    def bearing(x,y):
        return math.degrees(math.atan2(y,x))%360
    rays=[(x-ex,y-ey) for x,y in g]
    ns=[bearing(x/a,y/b) for x,y in rays]
    t=math.radians(np.mean(ns))
    return bearing(a*math.cos(t),b*math.sin(t)),(ns[1]-ns[0])%360,*(bearing(x,y) for x,y in rays)


def ring_read(s,spec,i):
    seed,quake=spec
    main=ring_fit(s,seed,quake)
    if main is None:
        return dict(text='UNKNOWN: insufficient independent curved outer/active rim support')
    ex,ey,d1,d2,ang,rms,n=main
    old=(float(ex),float(ey))
    variant=ring_fit(s,seed,quake,win=22)
    shift=math.dist(old,variant[:2]) if variant else None
    err=max(rms,shift or 0)
    gap=read_gap(GAP_TIPS[i],main) if i in GAP_TIPS else None
    gap_txt=(f'MEASURED: painted gap bearing {gap[0]:.1f} deg native, edge bearings {gap[2]:.1f}/{gap[3]:.1f}, '
             f'ellipse-normalized opening {gap[1]:.1f} deg from grid-read tips +/-20 px (not floor-degree calibration)' if gap else
             ('UNKNOWN: gap axis; no verified contiguous outer sectors' if quake else
              'STATED: full disk has no directed axis; tick line is decoration, not aim'))
    active=ring_fit(s,(815,493,369,207),True,45) if i=='AT10-2_m4' else None
    txt=(f'MEASURED: painted {"faint warning guide" if i=="AT10-2_m4" else "outer rim"} centre {xy(old)} px, '
         f'ellipse semiaxes {max(d1,d2)/2:.1f}/{min(d1,d2)/2:.1f} px, n={n}, radial RMS {rms:.2f} px; '
         +(f'MEASURED: window-perturbation centre shift {shift:.2f} px; ' if shift is not None else
           'UNKNOWN: independent window perturbation failed; ')+gap_txt
         + (f'; MEASURED: separately fitted active-rim centre {xy(active[:2])} px, n={active[-1]}' if active else ''))
    return dict(text=txt,old=old,err=err,ellipse=main,gap=gap,active=active)


AT1_TIMES=Path('r5/refs/method/AT1.json')
BOSSES='game/game-plan/ENEMIES-bosses.md'
LORDS='game/game-plan/ENEMIES-lords.md'
PREVIEW='game/research/round6/PREVIEW-SPEC.md:29'
FAMILIES = {
    'AT1-2': ('B1 Breaker Charge',f'{BOSSES}:257–265 (geometry 260, live front 262)',
              'lane','8.00 L max or first wall × 1.60 L, live leading 1.00 L'),
    'AT1-4': ('V2 Gate Thrust',f'{LORDS}:72–81 (hand 75, lane 77, strike keys 79)',
              'lane','3.50 × 1.00 L, moving steel head only'),
    'AT10-1': ('B2 Overhead Smash',f'{BOSSES}:267–275 (centre and radius 270, live 272)',
               'ring (full disk)','2.00 L radius; 2.60 L forward of body centre or 1.80 L ahead of front edge'),
    'AT10-2': ('B3 Quake Stomp',f'{BOSSES}:277–285 (gap and warning 280, live 282)',
               'ring (gapped annulus)','warn from 1.00 L to ring wall; live front 0.60 L thick travels 1.00→6.00 L; 70° gap'),
    'AT10-5': ('B4 Twin Charge',f'{BOSSES}:289–298 (second launch 292, damage 294) and :260–262 (B1 geometry)',
               'lane','each 8.00 L max or first wall × 1.60 L, live leading 1.00 L'),
}


def moment(tile,k,key):
    p=f'game/references/drafts/round-5/prompts/{key}.txt'
    if tile.startswith('AT1-'):
        seq=json.loads(AT1_TIMES.read_text())['tiles'][tile]['moments']
        record=seq[k-1]
        a,b=map(float,re.findall(r'\d+\.\d+',record['time']))
        landing=1.10 if tile=='AT1-2' else 1.05
        timing=(f'STATED: {record["name"]} {a:.2f}–{b:.2f} s ({AT1_TIMES}, tile {tile}, moment {k}); '
                f'to attack onset [{max(0,landing-b):.2f},{max(0,landing-a):.2f}] s; UNKNOWN: exact native tick')
        if (tile=='AT1-2' and k>=5) or (tile=='AT1-4' and k==5):
            extra=('STATED: S1 first steel advance at 1.05 s authored by V2 line 79; broad sheet window is not a second selection'
                   if tile=='AT1-4' else 'UNKNOWN: time to land at a particular floor point without the live front tick or a rider pivot')
            return timing+'; '+extra,3,'STATED: active; 3 is a slot name, not supported as attack-specific live geometry'
        stage=[0,1,1,2][k-1]
        return timing,stage,f'STATED: tell {record["name"].split()[0]}, discrete fixture stage {stage} is a preview bin only; UNKNOWN: exact cue tick'
    if tile in ('AT10-1','AT10-2'):
        tick=['W1','W2','W3','S1'][k-1]
        timing=f'STATED: {tick} from {p}:{"13" if k==1 or key.endswith("_t2") else "11"}; 1.00 s baseline tell; '
        if k==4:
            timing+=('0.00 s to initial strike (named S1); UNKNOWN: native tick within the active picture; '
                     'UNKNOWN: time to wave reaching a particular radius' if tile=='AT10-2' else
                     '0.00 s to initial strike (named S1); UNKNOWN: native tick within the 0.15 s live window')
        elif tile=='AT10-1' and k==3:
            timing+='W3 holds in the final 0.30 s of the tell (card line 271); to onset 0–0.30 s; UNKNOWN: exact tick'
        else:
            timing+='to onset 0–1.00 s (tell bound, not a painted fill measurement); UNKNOWN: exact tick'
        stage=k-1
        stage_info=(f'STATED: active {tick}; stage 3 is a slot name, not supported as attack-specific live geometry'
                    if stage==3 else f'STATED: {tick} tell, discrete fixture stage {stage} only; UNKNOWN: exact cue tick')
        return timing,stage,stage_info
    return (f'STATED: T2 / second run, about halfway ({p}:13); 0.00 s to second-run onset, already live; '
            'UNKNOWN: exact tick, real lane length, or time to a target; second tell lasts 1.10 s',
            3,'STATED: active travel, no travel lay authorized; stage 3 is a slot name, not supported as live geometry')


def b1_lock(im):
    _,ref=read_rgb('AT1-2_m1_t1')
    # Top-centre floor, far from body, danger paint and lane; use file-native grid.
    pg=[]
    for z in (ref,im):
        x=np.float32(z.convert('L'))[32:282,680:1200]
        pg.append(x-ndi.gaussian_filter(x,4))
    window=cv2.createHanningWindow((520,250),cv2.CV_32F)
    (dx,dy),score=cv2.phaseCorrelate(*pg,window)
    return (235.5+dx,601+dy),(dx,dy),score


def body_read(i,tile,im):
    a,b,label=BODY[i]
    landmarks=f'MEASURED: {label}: {xy(a)}'+(f' and {xy(b)}' if b else '')+' native px (grid-read rough, not subpixel)'
    midpoint=tuple((u+v)/2 for u,v in zip(a,b)) if b else None
    if tile=='AT1-2':
        p,delta,score=b1_lock(im)
        if score<.18 or max(abs(delta[0]),abs(delta[1]))>30:
            return (landmarks+f'; MEASURED: floor-registration response {score:.3f}; UNKNOWN: failed W1 native lock transfer; '
                    'STATED: facing right, approximate +x'),(235.5,601),False
        return (landmarks+f'; MEASURED: W1 sole-midpoint working launch {xy(p)} px, floor-only phase correlation '
                f'offset {xy(delta)} px, response {score:.3f}; STATED: locked from W1, facing right, approximate native +x; '
                'UNKNOWN: exact engine pivot and bearing'),p,True
    if tile=='AT1-4':
        return landmarks+('; MEASURED: first front-hand image point (469,336) px; STATED: card/prompt locks at front '
                          'hand toward right, frame facing +x coarse only; UNKNOWN: ground projection of hand and precise target bearing'),a,False
    if tile=='AT10-1':
        return landmarks+(f'; MEASURED: body ground proxy {xy(midpoint)} px; STATED: faces screen-right, centre is '
                          'body pivot + 2.60 L along floor facing; UNKNOWN: calibrated native centre and exact bearing'),midpoint,False
    if tile=='AT10-2':
        p=midpoint or a
        return landmarks+(f'; MEASURED: {("two-sole midpoint" if midpoint else "single grounded-foot proxy")} {xy(p)} px; '
                          'STATED: ring centre on Ogre; body faces screen-right in three-quarter view; '
                          'UNKNOWN: exact body pivot and gap bearing (rider, loop and way-out step absent)'),p,bool(midpoint)
    return landmarks+('; STATED: second launch at first-run plant, aimed at rider there; rotates lower-left in art; '
                      'UNKNOWN: exact turn pivot/axis in this coordinate frame without registering the plant and rider'),a,False


def placement(tile,q,p,readable):
    old=q.get('old')
    if old is None:
        return 'UNKNOWN: placement, painted apex not independently recoverable'
    if not readable:
        if tile=='AT10-1':
            return (f'UNKNOWN: placement distance; projected 2.60 L needed. MEASURED: transverse difference '
                    f'{abs(p[1]-old[1]):.1f} px from sole baseline if authored facing is exactly +x (conditional, not a finding)')
        if tile=='AT10-2':
            return (f'UNKNOWN: placement distance to exact body centre. MEASURED: {math.dist(old,p):.1f} px from '
                    'painted guide centre to visible support sole only, not a substitute for body centre')
        return 'UNKNOWN: placement, independent card ground origin missing'
    delta=math.dist(old,p)
    if delta<=21+q.get('err',0):
        return f'UNKNOWN: cannot resolve 1.0 px gate from rough body proxy; MEASURED: proxy separation {delta:.1f} px'
    return (f'MEASURED: FINDING {delta:.1f} px between visible body-foot midpoint at the card anchor and painted '
            'apex/centre, native; body landmark rough ~±20 px; not a calibrated runtime-pivot measurement')


def scale_read(tile):
    return ('UNKNOWN: native floor px/L and vertical squash; no verified independent authored ground baseline in this model-painted frame. '
            f'MEASURED: native canvas in source column. STATED: {PREVIEW} gives 96.4 px/L only for its coded preview, not this image; '
            'no fit to old paint, body-height shortcut or use of the prompt camera as calibration.')


def lay_call(tile,k,key,stage):
    # Text only. A fully pinned command is supplied at the exact CLI boundary,
    # with shell required-variable guards for inputs this reading cannot assert.
    # The report also states places where this CLI cannot express the authored mark.
    mark={'AT1-2':'FX6-3','AT1-4':'FX6-2','AT10-1':'FX6-7','AT10-2':'FX6-8','AT10-5':'FX6-3'}[tile]
    dim={'AT1-2':'--length "${CARD_LEN_L:?8 L or nearer wall}" --width 1.6',
         'AT1-4':'--length 3.5 --width 1.0',
         'AT10-1':'--radius 2.0',
         'AT10-2':'--inner-radius 1.0 --radius "${RING_WALL_L:?from verified arena}" --gap-deg 70 --gap-heading "${GAP_DEG:?from LR29 rider and loop}"',
         'AT10-5':'--length "${CARD_LEN_L:?second charge or nearer wall}" --width 1.6'}[tile]
    angle=(' --angle "${HEADING_DEG:?from card bearing}"' if tile in {'AT1-2','AT1-4','AT10-5'} else '')
    cmd=(f'${{APPROVED_LAY7_ADAPTER:?stock CLI not released}} "${{PINNED_PAIR:?lay7.py and f5674436 mark_paint7.py}}/lay7.py" lay '
         f'"${{BARE_FLOOR:?not released: {key}}}" --mark {mark} --stage {stage} {dim}{angle} '
         '--center "${CARD_CENTER_XY:?adapter computes from body anchor, never old paint}" '
         '--scale "${FLOOR_PX_PER_L:?independent calibration}" --outset-L 0.47 '
         '--wall-mask "${WALL_MASK:?verified at the correct projection}" '
         f'--out r6/out/m5c_hbb/hbb_lay1/UNRUN_{key}.png')
    return 'STATED: candidate argv only, guarded and UNRUN; UNKNOWN: adapter executable/required measured arguments: '+cmd


def conflicts(tile,k):
    base=('STATED: MW1.1 keeps this boss/lord attack; MW2–8 regular/helper removal does not apply; '
          'UNKNOWN: MW9 way-out and runtime checks without play; M3 R5 Hook-only 1.07/1.62 L is not this card, '
          'no rider or rider pivot in these source frames. STATED: M1 0.47 L floor-space grow, project, then clip to wall; '
          'no Bolt/BD7 rows. The stock CLI has no native squash control; its rotated branch drops custom card dimensions. ')
    details={
        'AT1-2': 'STATED: full B1 warning during tell, only leading 1 L live. Active-front tick, real wall distance and same-aim registration unresolved; travel remains held.',
        'AT1-4': 'STATED: stock FX6-2 produces two chevrons, V2 requires one; hand projection and moving-only steel are not expressed by stock CLI. W2–S1 hand moves but first aim is locked.',
        'AT10-1': 'STATED: Round 5 plan/paint is FX6-6 way A (Round 5 README:1009,1013); boss card FX6-7 way B governs. Pinned stock FX6-7 cue radius increases with stage (mark_paint7.py:989–1001), opposite this card’s inward fill; active full disk needs card-specific semantics.',
        'AT10-2': 'STATED: stock honest CLI collects neither gap bearing nor gap width into card_dict, and stage 3 does not express a travelling 0.60 L band. Gap depends on rider, loop and way-out check; art gap is not the card angle.',
        'AT10-5': 'STATED: card second tell is from first stop, current row is travel. First-wall hit cancels second run; card route and leading 1 L tick are unresolved; travel remains held.',
    }[tile]
    if tile=='AT10-2' and k==4:
        details+=' STATED: shown t2 repeats the lifted stomp foot (Round 5 README:1016); do not change the body.'
    return base+details


def proof_record(records,path):
    width,rowh=1000,164
    page=Image.new('RGB',(width,43+rowh*len(records)),(19,25,29))
    d=ImageDraw.Draw(page)
    f=ImageFont.truetype(FONT_FILE,13); big=ImageFont.truetype(FONT_FILE,17)
    d.text((10,7),'HBB-LAY1   Native placement reading only (no lay / no paint)',font=big,fill='white')
    d.text((10,27),'Cyan = source body feature/proxy; yellow = independent old paint fit; plotted marks are annotations.',font=f,fill='white')
    for j,(im,key,row,p,q) in enumerate(records):
        y=43+j*rowh
        h=156;k=h/im.height; w=round(im.width*k)
        page.paste(im.resize((w,h),Image.Resampling.LANCZOS),(8,y))
        def qxy(p1): return (8+float(p1[0])*k,y+float(p1[1])*k)
        def cross(p1,c):
            u,v=qxy(p1)
            d.line((u-5,v,u+5,v),fill=c,width=2)
            d.line((u,v-5,u,v+5),fill=c,width=2)
        cross(p,'#49E1F7')
        if q.get('old') is not None:
            cross(q['old'],'#FFE95A')
        if q.get('visual'):
            d.line([qxy(z) for z in q['visual']],fill='#FFE95A',width=1)
        if q.get('ellipse'):
            cx,cy,a,b,ang,*_=q['ellipse']; ca,sa=math.cos(math.radians(ang)),math.sin(math.radians(ang))
            samples=[]
            for t in np.linspace(0,2*np.pi,80):
                u,v=a/2*np.cos(t),b/2*np.sin(t)
                samples.append(qxy((cx+ca*u-sa*v,cy+sa*u+ca*v)))
            for n in range(0,len(samples)-1,4):
                d.line(samples[n:n+2],fill='#FFE95A',width=1)
        i=ident(key)
        if i in GAP_TIPS:
            for g in GAP_TIPS[i]: cross(g,'#FFE95A')
        status='FINDING' if 'FINDING' in row['placement'] else 'UNKNOWN'
        d.text((310,y+5),f'{key}  |  rank {row["rank"].split()[-1]}  |  {status}',font=big,fill='white')
        d.text((310,y+27),f'Native body feature/proxy {xy(p)}; painted apex/centre {xy(q.get("old"))}.',font=f,fill='#D2E8ED')
        import textwrap
        lines=textwrap.wrap(row['placement'],width=90)
        for n,line in enumerate(lines[:5]):
            d.text((310,y+48+16*n),line,font=f,fill='#E9E9E4')
    for quality in (90,84,78,72):
        b=io.BytesIO()
        page.save(b,'JPEG',quality=quality,optimize=True)
        if b.tell()<400000:
            with path.open('xb') as f:
                f.write(b.getvalue())
            return
    raise ValueError(f'Cannot meet byte limit {path}')


def emit():
    assert sha(LAY)==LAY_SHA and sha(M1)==M1_SHA
    rows=[];proofs=[]
    stamp=clock()
    for rank,who,key,w,m in selected():
        i=ident(key); tile,k0=i.split('_m'); k=int(k0)
        card,line,family,dimensions=FAMILIES[tile]
        path,im=read_rgb(key); response=paint_response(im)
        q=lane_read(response,LANES[i]) if i in LANES else ring_read(response,RINGS[i],i)
        before,p,ok=body_read(i,tile,im)
        t,stage,s=moment(tile,k,key)
        row=dict(rank=f'MEASURED: {rank}',id='MEASURED: '+key,
                 membership=f'MEASURED: pinned {PIN} still {rank}, physical TSV line {rank+1}, MW-WHO line {who}; STATED: shown {w["user class"]}, model-painted mark stays',
                 source=f'MEASURED: {path} (local checkout {ART_REPO}), {im.width}x{im.height} px, {path.stat().st_size} B, sha256 {sha(path)}',
                 card=f'STATED: {card}, {line}',family='STATED: '+family,card_dimensions='STATED: '+dimensions,
                 time_to_land=t,m1_stage=s,scale=scale_read(tile),body_anchor_and_facing=before,
                 old_paint_apex_and_axis=q['text'],placement=placement(tile,q,p,ok),
                 lay7_argv_unrun=lay_call(tile,k,key,stage),conflicts=conflicts(tile,k),
                 ruling_tool=f'MEASURED: lay7.py {LAY_SHA}; mark_paint7.py {M1_SHA}; STATED: co-stage exact files; no published runner edited',
                 produced_clock='MEASURED: '+stamp+' America/Boise (read at emit start)')
        rows.append(row);proofs.append((im,key,row,p,q))
    for j in range(4):
        proof_record(proofs[j*5:j*5+5],OUT/f'HBB-LAY1-proof-{j+1}.jpg')
    with (OUT/'HBB-LAY1.tsv').open('x') as f:
        writer=csv.DictWriter(f,fieldnames=list(rows[0]),delimiter='\t',lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    for path in [OUT/'HBB-LAY1.tsv',Path(__file__),*sorted(OUT.glob('HBB-LAY1-proof-*.jpg'))]:
        print(f'{path.stat().st_size} B\t{sha(path)}\t{path}')
    print('MEASURED: finish clock '+clock())


def sha(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()


def clock():
    return subprocess.check_output(['env','TZ=America/Boise','date','+%Y-%m-%d %H:%M:%S %Z'],text=True).strip()


def read(name):
    p=OUT/'receipt'/name
    assert sha(p)==FILES[name]
    with p.open() as f:
        return list(csv.DictReader(f,delimiter='\t'))


def candidates():
    stills,who=map(read,FILES)
    assert len(stills)==1228 and len(who)==418
    keep={}
    for physical,r in enumerate(who,2):
        if r['round']!='5' or r['surface']!='attack strip' or r['origin']!='painted' or not r['MW1 outcome'].startswith('mark stays'):
            continue
        if r['user class'] not in {'boss','lord','elite','giant','regular'}:
            continue
        selected=r['shown marked moment IDs or provenance notes']
        for key in re.findall(r'AT\d+-\d+_m\d+_t\d+',selected):
            assert key.split('_')[0]==r['tile'] and key not in keep
            keep[key]=(physical,r)
    seen=set();rows=[]
    for rank,m in enumerate(stills,1):
        key=m['ID'].split(': ',1)[1]
        if key not in keep or key in seen or 'model paint' not in m['Mark origin and evidence (desk)'].lower():
            continue
        n,w=keep[key]
        rows.append((rank,n,key,w,m))
        seen.add(key)
    return rows


def find_art(key):
    m=re.fullmatch(r'(AT\d+-\d+_m\d+)_t(\d+)',key)
    assert m,key
    stem,number=m.groups()
    compact=Path(f'r5/clean/{key}.webp')
    matches=list(ART.glob(f'* {stem}'+(f' take {number}' if number!='1' else '')+' - Clean - *.webp'))
    assert len(matches)==1,(key,matches)
    if compact.is_file():
        assert sha(compact)==sha(matches[0])
    return matches[0]


def read_rgb(key):
    p=find_art(key)
    with Image.open(p) as im:
        return p, im.convert('RGB')


def locator(sets, start=0):
    f=ImageFont.truetype(FONT_FILE,14)
    ww=650;hh=408
    for ordinal in sets:
        batch=candidates()[start+(ordinal-1)*5:start+ordinal*5]
        page=Image.new('RGB',(2*ww,3*hh),(17,22,25))
        for j,(_,_,key,_,_) in enumerate(batch):
            path,im=read_rgb(key);w,h=im.size
            x,y=ww*(j%2),hh*(j//2)
            k=612/w
            page.paste(im.resize((612,round(h*k)),Image.Resampling.LANCZOS),(x+34,y+33))
            d=ImageDraw.Draw(page)
            d.text((x+34,y),f'{key}  native {w} × {h}',font=f,fill='white')
            for h0 in range(0,h,100):
                q=round(y+33+h0*k)
                d.line([(x+34,q),(x+645,q)],fill='#95AEB4',width=1)
                d.text((x,q),str(h0),font=f,fill='white')
            for w0 in range(0,w,100):
                q=round(x+34+w0*k)
                d.line([(q,y+33),(q,y+33+round(h*k))],fill='#95AEB4',width=1)
                if w0%200==0:
                    d.text((q,y+16),str(w0),font=f,fill='white')
        fpath=OUT/f'inspect_{ordinal+(100 if start else 0):02}.jpg'
        with fpath.open('xb') as fobj:
            page.save(fobj,'JPEG',quality=92,optimize=True)
        print(fpath)


def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('action',choices=['list','inspect','extend','emit'])
    ap.add_argument('set',type=int,nargs='*')
    args=ap.parse_args()
    if args.action=='list':
        for rank,n,k,w,m in candidates()[:30]:
            print(rank,n,k,w['attack'],find_art(k),sep='\t')
    elif args.action=='emit':
        assert not args.set
        emit()
    else:
        assert args.set and all(1<=n<=4 for n in args.set)
        locator(args.set,start=20 if args.action=='extend' else 0)


if __name__=='__main__':
    main()
