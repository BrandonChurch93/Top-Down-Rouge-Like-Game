"""Record landed body keys and the W4 erase-patch tests without changing any image."""
import argparse,json,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from hb_landed_draw import W,R,G,E,SPEC,TASKS
from hb_strip_jobs import old_clean

sys.path.insert(0,str(G/'research/round6/tools'))
import danger_check as danger

# Old floor marks outlined on 418 x 235 previews, independently of the new pixels.
MASKS={
    'AT161-2_m1': [[(99,105),(234,105),(234,144),(99,144)],[(254,105),(367,105),(365,96),(405,125),(367,153),(368,144),(254,144)]],
    'AT161-2_m2': [[(111,106),(230,106),(230,145),(111,145)],[(270,106),(394,106),(394,145),(270,145)]],
    'AT161-2_m3': [[(340,73),(418,69),(418,112),(372,103)]],
    'AT163-2_m1': [[(31,123),(211,123),(211,165),(30,165)],[(273,124),(357,124),(357,111),(400,146),(356,174),(356,162),(273,162)],[(53,163),(384,163),(380,211),(54,208)]],
    'AT163-2_m2': [[(34,123),(212,124),(212,166),(32,166)],[(271,123),(358,123),(358,112),(400,146),(356,174),(356,163),(271,163)],[(54,163),(221,162),(222,210),(53,211)],[(251,165),(388,164),(385,211),(252,210)]],
    'AT163-2_m3': [[(277,172),(416,168),(416,202),(274,204)]],
    'AT169-2_m1': [[(23,129),(210,129),(210,161),(24,161)],[(257,130),(372,130),(372,118),(405,147),(372,174),(372,159),(257,159)],[(128,12),(247,17),(246,75),(128,67)],[(287,18),(411,30),(411,82),(286,73)]],
    'AT169-2_m3': [[(133,15),(247,27),(247,79),(132,66)],[(281,19),(413,29),(411,83),(280,74)]],
    'AT165-2_m1': [[(113,88),(169,90),(191,108),(221,108),(239,128),(220,151),(105,150),(104,131)],[(271,92),(321,90),(349,106),(389,106),(410,126),(390,151),(269,151)]],
    'AT165-2_m2': [[(109,108),(131,92),(176,90),(188,109),(215,110),(236,129),(219,151),(109,151)],[(271,109),(291,91),(340,92),(356,109),(389,109),(407,129),(390,151),(271,151)]],
    'AT165-2_m3': [[(111,87),(161,86),(226,111),(221,154),(118,152),(104,126)],[(274,87),(314,86),(388,108),(387,151),(285,152),(270,124)]],
    'AT167-2_m1': [[(87,130),(154,130),(150,91),(245,87),(251,138),(217,142),(214,156),(85,157)],[(282,88),(385,88),(385,124),(407,141),(382,161),(281,157)]],
    'AT167-2_m2': [[(84,133),(135,129),(148,89),(257,87),(255,136),(217,142),(212,155),(82,157)],[(278,88),(391,88),(394,126),(408,140),(383,162),(280,156)]],
    'AT167-2_m3': [[(143,86),(252,86),(252,139),(143,139)],[(273,85),(399,85),(399,140),(273,140)]],
}
BODY={
    'AT143-1_m3':(81,36,179,146),'AT144-1_m3':(37,25,184,159),'AT160-1_m1a':(75,65,251,153),
    'AT162-1_m1a':(78,69,228,159),'AT162-1_m3':(102,28,230,167),'AT162-2_m1a':(54,31,211,167),
    'AT161-1_m1a':(165,8,309,122),'AT161-1_m2':(147,46,401,213),'AT161-1_m3':(211,73,389,207),
    'AT161-2_m1':(33,52,130,155),'AT161-2_m2':(13,53,127,156),'AT161-2_m3':(31,54,133,156),
    'AT161-3_m1':(74,38,253,177),
    'AT163-2_m1':(56,59,153,158),'AT163-2_m2':(37,71,159,157),'AT163-2_m3':(58,56,138,161),
    'AT163-1_m1a':(189,30,358,151),
    'AT169-1_m1':(72,19,367,211),'AT169-1_m2':(32,31,294,164),
    'AT169-1_m1a':(42,52,373,187),
    'AT169-3_m1':(41,57,321,177),'AT169-3_m3':(66,19,340,166),
    'AT169-2_m1':(32,77,200,162),'AT169-2_m3':(41,44,123,163),
    'AT165-2_m1':(20,73,133,154),'AT165-2_m2':(21,75,134,155),'AT165-2_m3':(27,39,120,158),
    'AT167-2_m1':(4,47,164,160),'AT167-2_m2':(3,43,164,160),'AT167-2_m3':(4,39,158,163),
    'AT180-1_m1':(78,47,247,173),'AT180-1_m2':(78,47,251,171),'AT180-1_m3':(75,47,251,177),
    'AT164-1_m1a':(41,55,225,157),'AT164-1_m3':(93,37,274,174),
    'AT165-1_m1a':(140,23,375,145),'AT167-1_m1a':(72,27,398,174),'AT169-2_m2':(26,3,220,182),
    'AT166-1_m1a':(32,72,222,147),'AT166-1_m3':(37,38,205,172),
    'AT168-1_m1a':(223,78,358,150),'AT168-1_m3':(281,33,358,145),
    'AT180-3_m1':(99,59,270,150),'AT180-3_m3':(88,70,309,167),'AT180-4_m2':(15,59,125,155),
}
BODY_T2={'AT168-1_m1a':(233,64,389,151)}
REVIEW={
    'AT143-1': ['Tick anchor eye in front of grille, cape tucked, arm no longer reaching and no live red mark.'],
    'AT144-1': ['Compare m2 and m3: in m3 the anchor eye visibly points toward the drain and shaft and shoulders have rotated; it is not the fluke-bite pose reused.'],
    'AT160-1': ['First live frame aligns head and foreknuckles to the first warned lane; code pans no camera and second lane is invisible until first run ends.'],
    'AT161-3': ['Tick head-attached antlers, one candle shrine, visible attachment through all three frames and a tell silhouette distinct from the running recovery. Verify m2/m3 are the corrected take 2.'],
    'AT161-1': {1:["Check the owl's feet, heading and shadow on arm one; the next strike uses arm two at right angles in the ground plane and never overlaps its active time.", 'Keep ground marks separate; tell/strike lane documentation on the separate proof.'],2:['Trace the split-ended branch across all moments and tick left grip, right grip, four eyes, both talon guards and same southeast perch point.']},
    'AT163-1': {1:['Check first heading/needle and both wing pairs along arm one; compare with arm two used by m2 and preserve the same center lock.']},
    'AT165-1': {1:["Tick wing/talon aiming down the first arm and a planted branch grip retained; compare the diagonal against m2's other arm at the same lock center."]},
    'AT167-1': {1:['Check far-wall braking lift and rake are aligned to the first arm; m2 uses the other arm and m3 remains the open perch at its endpoint.']},
    'AT169-1': {1:['Tick airborne climb/shadow in m1 and airborne NW-to-SE dive in m2, aiming at the opposite perch. Approved artwork comes before separate NE/SE coded chevrons and nonactive neutral lane.'],2:['Tick airborne SW-to-NE dive; coded SW-to-NE lane and perpendicular neutral lane go on the desk-closed artwork.']},
    'AT169-2': {2:['The burning banner is in his off hand and points the way of the march; the greatsword is down in front of him; no lane, arrow or pale knight is painted; crown-helm, mantle, armour and size match m1.']},
    'AT169-3': ['Count exactly two rider arms in both images; no extra small hand-hook. Tell has left hand on reins, right on chain/catch-pole, strongbox swung out, no strike sparks. Recovery has shoulder-slung catch-pole, upright iron strongbox, exactly five separate gold coins, fresh Hellhound bound, and zero floor mark. #CD2449 tell is by code only after desk closure on m1.'],
    'AT162-1': {2:['Check the same bell and grip in both live frames, each bell rim on the leading edge of its own locked lane; no second lane before run one ends.'],3:['Silhouette side-by-side: check a visibly lifted/checked bell and feet at rest; no circular splash or bell still striking the ground.']},
    'AT162-2': ['Count six heads in both moments; exactly four outer mouths release first, six mouths release next. The same two empty slots stay clear for both volleys.'],
    'AT180-1': ["EN92-1's double rim round the body (LR70, LR202) is visible",'in m1 the blade sits on the low-left (shield) side rather than trailing behind the rear right leg','in m2 the backhand finishes toward his right flank'],
    'AT164-1': {2:['Check both pincher tips and forebody are aligned inside lane one, distinct from m2’s diagonal second run; no body parts move outside the full frame.'],3:['Compare m2 and m3: claw tips visibly separate and the tail tip rises relative to the crest. No front strike strip remains.','Check the small red stinger drip: no unlisted extra or reserved red on the body/carry shape.']},
    'AT166-1': {2:["Check both heads and identical club, with the first impact aligned to m1's horizontal tell and the next impact aligned to its second lane."],3:['See both heads, a visibly wider club angle across the body rather than down lane, one braking heel and no compact impact spray under the club.']},
    'AT168-1': {1:["Reviewer ticks Behemoth at the right end of m1’s horizontal lane with column forward. Second SW-to-NE #CD2449 Charge lane starting from its feet is laid by code after the pose takes its desk verdict."],2:['Upright braking column and steam, no forward magma strike burst.']},
    'AT180-3': ['Clean m1 has no briar root bush at the right lane end (x 760..980, y 250..390 matches flat LA2 turf).','Clean m3 has a closed/panting lowered head and planted splayed forepaws.'],
    'AT180-4': ['Elbows bend wide in recoil (wand tips closer to body or crossed inward compared with thrust pose, matching AT25-3 m2).','Wands are not firing continuous attached laser beams.'],
}
TIMES={
    'AT160-1':['Tell 1.10 s, first lock','Strike, second run','Recovery, second stop'],
    'AT162-1':['Tell 1.10 s, first lock','Strike, second run','Recovery, second stop'],
    'AT162-2':['Tell 1.20 s','Strike, second volley at +0.20 s','Recovery, necks lower'],
    'AT161-2':['Tell 1.20 s','Strike, muster release','Recovery, command lowers'],
    'AT161-3':['Tell 0.90 s, shrine held outward','Strike 0.30 s, shrine sweeps aft','Recovery 0.50 s, shrine settles'],
    'AT161-1':['First tell 1.20 s','Second dive after its own 1.20 s tell','Open perch, 1.50 s'],
    'AT163-1':['First tell 1.20 s','Second dive after its own 1.20 s tell','Open perch, 1.50 s'],
    'AT165-1':['First tell 1.20 s','Second dive after its own 1.20 s tell','Open perch, 1.50 s'],
    'AT167-1':['First tell 1.20 s','Second dive after its own 1.20 s tell','Open perch, 1.50 s'],
    'AT168-1':['Run 1 tell 1.10 s','Run 2, after its own 1.10 s tell; up to 1.00 s at 8 L/s','Recovery 0.90 s, column brakes'],
    'AT169-1':['First tell 1.0 s (LA6 card)','Second dive 0.55 s at 18 L/s (LA6 card)','Open perch, 1.50 s'],
    'AT169-2':['Tell 1.20 s','Strike: line leaves wall','Recovery 0.80 s, command lowers'],
    'AT169-3':['Tell 0.90 s; code warning over desk-closed key','Strike: R5 m2 unchanged (120 deg, 2.75 L)','Recovery 0.50 s; no danger'],
    'AT180-3':['Tell 0.82 s, fourth lock','Strike 0.28 s, fourth lunge','Recovery 0.75 s, panting at final stop'],
    'AT180-4':['Wave 2 tell 0.82 s','S1–S2 release and recoil 0.16 s','Recovery 0.56 s'],
}
INSERT={'AT160-1':('Strike: Split drives into first lane','Strike begins at 1.10 s, first entry'),
        'AT162-1':('Strike: Bell rim pushes into first lane','Strike begins at 1.10 s, first entry'),
        'AT162-2':('Strike: Four outer mouths release','First volley immediately after 1.20 s tell'),
        'AT164-1':('Strike: Pincer prow enters first lane','Strike begins at 1.10 s, first horizontal entry'),
        'AT166-1':('Strike: First horizontal charge enters','Strike begins at 1.10 s, first entry'),
        'AT161-1':('Strike: Talons punch into the first arm','Starts after 1.20 s tell, first dive'),
        'AT163-1':('Strike: Needle follows the first arm','Starts after 1.20 s tell, first dive'),
        'AT165-1':('Strike: Low bullet dive, talons leading','Starts after 1.20 s tell, first dive'),
        'AT167-1':('Strike: Wing flare and first talon rake','Starts after 1.20 s tell, first dive'),
        'AT168-1':('Strike: First stop, second bearing locks','End of first run, 1.10 s to at most 2.10 s; fresh second lock'),
        'AT169-1':('Strike: First low rake crosses SW to NE','First dive, 0.55 s at 18 L/s (LA6 card)')}
RENAMED={'AT143-1_m3':'Recovery: Anchor eye in front, cape folds',
         'AT144-1_m3':'Strike: Anchor eye points to the drain',
         'AT162-1_m3':'Recovery: Free wrist checks the lifted bell',
         'AT164-1_m3':'Recovery: Claws separate, tail hooks upward','AT166-1_m3':'Recovery: Heel brakes, club swings across',
         'AT161-3_m1':'Tell: Lead hoof plants and shrine holds outward','AT168-1_m3':'Recovery: Double column plants upright',
         'AT180-3_m1':'Tell: Coiled wolf, lane end clear','AT180-3_m3':'Recovery: Planted paws, lowered panting head',
         'AT180-4_m2':'Strike: Wrists snap inward and elbows recoil'}

DEPENDENCIES={
    'AT161-1':['EN118-1 take 2, desk pass before landing and exact clean from knight_builder_b; body authority.','AT71-1 m2 corrected take 2 passed into first dive as second-arm registration only.'],
    'AT161-3':['EN118-2 take 1, accepted Reliquary Hart cut-out','AT71-3 m2 and m3: Round 5 corrected take 2 for both; no substitution'],
    'AT163-1':['EN119-1 better take 2, terminal fault: far second wing cannot be separately traced. Desk closed it before landing; exact clean from knight_builder_b.'],
    'AT164-1':['EN120-1 take 2, passed Giant Dune Scorpion replacement body'],
    'AT166-1':['EN122-1 better take 2 (terminal fault): t2 raises the club and improves clearance. Roots and continuous chain are visible. The nearer/right horn cluster pinches into the club underside; not a clear 2×6 channel for both clusters.'],
    'AT165-1':['EN121-1 take 1, desk pass before landing; exact clean from knight_builder_b.'],
    'AT167-1':['EN123-1 take 1, desk pass before landing; exact clean from knight_builder_b.'],
    'AT168-1':['EN124-1 take 1, accepted stronger Basalt Behemoth cut-out with chain-bound double column','EN114-1 take 2, accepted base body prerequisite; only the stronger cut-out was passed into each draw','FX11-2 accepted Charge mark, separate from body'],
    'AT169-1':['EN125-1 take 2, desk pass before landing; exact clean from knight_builder_b. EN115-1 t2 landed passed base prerequisite; only stronger body passed in.','FX11-4 and FX11-5 shown mark shapes; no generation marks.'],
    'AT169-2':['EN125-2 take 2, desk pass before landing; exact clean from knight_builder_b.','AT169-2 m1 better take 2, 448 inherited danger pixels in protected overlap (terminal JOIN fault) and unchanged floor outside; sole pose/floor reference.'],
    'AT169-3':['EN125-3 take 2, desk pass before landing; exact clean from knight_builder_b.','FX12-1 accepted Arc/Cone shape, applied by code after desk-closed pose only. AT79-3 m2 retained.'],
    'AT180-3':['EN144-2 better take 2 (terminal fault): t2 part 0.007, added 0.146, lost 0.133. Four raised back spikes clear the fur. Retake still fails the outline Test.','FX11-2 accepted charge-lane mark'],
    'AT180-4':['EN144-3 better take 2 (terminal fault): t2 part 0.006, added 0.171, lost 0.181. Both forked wand prongs visible. Retake still fails the outline Test.'],
}

def wolf_difference(path,source):
    # Normalize the frame to the entry's 1100×619 coordinate system. Register
    # the upper body on the shoulder ridge; include skull and guard hairs,
    # exclude the floor, paws, trailing tail and the amber root patch.
    def crop(p,xy):
        im=Image.open(p).convert('RGB').resize((1100,619),Image.Resampling.LANCZOS)
        x,y=xy
        return np.asarray(im.crop((x-29,y-13,x+133,y+79)),dtype=np.int16)
    a=crop(source,(726,360));b=crop(path,(556,350))
    old=crop(W/'r5/clean/AT90-3_m3_t1.webp',(726,360))
    y,x=np.mgrid[:92,:162];window=((x-81)/80)**2+((y-46)/46)**2<=1
    v=float(np.abs(a-b)[window].mean()); ref=float(np.abs(a-old)[window].mean())
    return dict(what='Wolf upper-body MAD versus retained m2, shoulder registered',tool='r6/code/hb_landed_records.py',
        command='python3 r6/code/hb_landed_records.py AT180 --phase second --test AT180-3_m3',
        value=dict(mad_255=round(v,4),old_same_window_mad_255=round(ref,4),entry_baseline_255=17.66,
                   normalized_frame_px=[1100,619],shoulder_m2_xy=[726,360],shoulder_m3_xy=[556,350],upper_body_window_px=[162,92],compared_pixels=int(window.sum())),
        limit='>35/255',**{'pass':bool(v>35)})

def danger_px(rgb):
    lab=danger.to_lab(rgb)
    return np.any(np.sum((lab[...,None,:]-danger.DLAB)**2,axis=-1)<danger.DE_WINDOW**2,axis=-1)

def frame(p):return np.asarray(Image.open(p).convert('RGB').resize((1100,619),Image.Resampling.LANCZOS),np.int16)

def strip_border(im,ref):
    d=np.abs(im-ref)
    # Round 5 README's published Strip Tests method: the three least-changing
    # of the four outer 12% bands, excluding visible danger pixels in either key.
    y,x=np.indices((619,1100));nw,nh=round(.12*1100),round(.12*619)
    raw=(y<nh,y>=619-nh,x<nw,x>=1100-nw)
    valid=~(danger_px(im)|danger_px(ref))
    bands={a:float(d[r&valid].mean()) for a,r in zip(('top','bottom','left','right'),raw)}
    use=sorted(bands,key=bands.get)[:3];border=float(np.mean([bands[k] for k in use]))
    diagnostic=float(d[(x<31)|(x>=1069)|(y<31)|(y>=588)].mean())
    return border,dict(mae_255=round(border,4),frame_px=[1100,619],bands_px=[nw,nh],danger_mask='exclude either frame',
                       bands_255={a:round(b,4) for a,b in bands.items()},least_changing_three=use,all_edge_31px_mae_diagnostic=round(diagnostic,4))

def basalt_metrics(pic,path,take):
    im=frame(path);border,bands=strip_border(im,frame(old_clean('AT78-1_m1')))
    tool='r6/code/hb_landed_records.py';cmd=f'python3 {tool} AT168 --phase third --test {pic} --take {take}'
    results=[dict(what='Strip Tests perimeter mean absolute difference versus R5 AT78-1 m1',tool=tool,command=cmd,
                  value=bands,limit='<=9/255',**{'pass':border<=9})]
    if pic.endswith('_m3'):
        strike=frame(old_clean('AT78-1_m2')); p=np.abs(im-strike)
        box=[680,80,1020,435];x1,y1,x2,y2=box
        p99=float(np.percentile(p[y1:y2,x1:x2],99)); full=float(np.percentile(p,99))
        orig=np.asarray(Image.open(path).convert('RGB'))
        exact=int(np.all(orig==np.array([205,36,73]),axis=-1).sum())
        results.append(dict(what='R5 m2 versus new recovery p99 difference in combined silhouette window',tool=tool,command=cmd,
                            value=dict(silhouette_p99_255=p99,full_frame_p99_255=full,combined_window_px=box,frame_px=[1100,619]),limit='silhouette p99 >120/255',**{'pass':p99>120}))
        results.append(dict(what='Exact #CD2449 pixels in native clean recovery',tool=tool,command=cmd,value=exact,limit='0 px',**{'pass':exact==0}))
    return results

def test(pic,source=None,take=1):
    path=R/f'clean/{pic}_t{take}.webp'
    im=Image.open(path).convert('RGB'); rgb=np.asarray(im)
    wh=np.array([im.width/418,im.height/235]*2)
    coords=BODY_T2.get(pic,BODY[pic]) if take==2 else BODY[pic]
    box=','.join(str(x) for x in np.rint(wh*coords).astype(int))
    spec=str(path)+'@'+box
    n,h,q,*_=danger.measure(danger.load(spec),[])
    results=[dict(what='Danger colour window in isolated body crop (reserved paint)',tool='game/research/round6/tools/danger_check.py',
        command=f'python3 game/research/round6/tools/danger_check.py "{spec}"',value=dict(count=n,hits=h,share_percent=round(float(q),5),body_crop_px=box),limit='<=0.10%',**{'pass':bool(q<=.10)})]
    if pic=='AT164-1_m3':
        sub=f'{path}@720,255,795,360'
        total,hits,pct,*_=danger.measure(danger.load(sub),[])
        results.append(dict(what='Reserved danger mask localized on red stinger and attached/dripping spot',tool='game/research/round6/tools/danger_check.py',
            command=f'python3 game/research/round6/tools/danger_check.py "{sub}"',value=dict(box_px=[720,255,795,360],hits=hits,share_percent=round(float(pct),5)),
            limit='Zero danger pixels on the body or anything it carries (Round 6 contract §5); no unnamed extra in recovery',**{'pass':hits==0}))
    if pic=='AT180-3_m3':
        results.append(wolf_difference(path,W/'r5/clean/AT90-3_m2_t1.webp'))
    if pic.startswith('AT168-1_'):
        results.extend(basalt_metrics(pic,path,take))
    if pic.startswith('AT169-1_'):
        v,m=strip_border(frame(path),frame(old_clean('AT79-1_m3')))
        results.append(dict(what='Strip Tests floor MAE vs unchanged Round 5 AT79-1 m3',tool='r6/code/hb_landed_records.py',
            command=f'python3 r6/code/hb_landed_records.py AT169 --phase {"fourth" if pic.endswith("m1a") else "third_follow"} --test {pic} --take {take}',value=m,limit='<=9/255',**{'pass':v<=9}))
    if pic.startswith('AT169-3_'):
        ref=frame(old_clean('AT79-3_m2'));a=frame(path);v,m=strip_border(a,ref)
        tool='r6/code/hb_landed_records.py'; cmd=f'python3 {tool} AT169 --phase fourth --test {pic} --take {take}'
        results.append(dict(what='Strip Tests floor MAE vs unchanged Round 5 AT79-3 m2',tool=tool,command=cmd,value=m,limit='<=9/255',**{'pass':v<=9}))
        if pic.endswith('_m3'):
            # Hound head, barrel and stride swept by both frames; rider
            # torso, box and the distant arena edges are outside this window.
            hound=Image.new('L',(1100,619)); ImageDraw.Draw(hound).polygon([(187,388),(412,355),(563,335),(680,304),(799,215),(841,226),(860,287),(886,357),(869,409),(799,413),(645,390),(530,427),(357,439),(181,454)],fill=255)
            mask=np.asarray(hound)>0; value=float(np.percentile(np.abs(a-ref)[mask],99)); exact=int(np.all(rgb==np.array([205,36,73]),axis=-1).sum())
            results.extend([dict(what='Hound silhouette-local p99 RGB difference vs retained strike',tool=tool,command=cmd,value=dict(p99_255=value,normalized_frame_px=[1100,619],window_px=int(mask.sum())),limit='>100/255',**{'pass':value>100}),dict(what='Exact #CD2449 in native recovery clean',tool=tool,command=cmd,value=exact,limit='0 px',**{'pass':exact==0})])
    if source:
        b=Image.open(source).convert('RGB'); exact=im.size==b.size
        w,h=min(im.width,b.width),min(im.height,b.height)
        mm=Image.new('L',(w,h)); dr=ImageDraw.Draw(mm)
        for loop in MASKS[pic]:dr.polygon([(round(x*w/418),round(y*h/235)) for x,y in loop],fill=255)
        m=np.asarray(mm)>0
        dst=rgb[:h,:w]; src=np.asarray(b)[:h,:w]
        mae=float(np.abs(dst.astype(np.int16)-src)[~m].mean())
        danger_count=int(danger_px(dst[m]).sum())
        results.append(dict(what='Original dimensions, outside-patch mean absolute difference and danger inside patch',
            tool='r6/code/hb_landed_records.py',command=f'python3 r6/code/hb_landed_records.py {pic.split("-")[0]} --test {pic}',
            value=dict(mae=round(mae,5),danger_px_inside=danger_count,source_px=b.size,current_px=im.size,
                       equal_size=exact,mask_px=int(m.sum()),comparison='native coordinates clipped to common pixel extent; no rescale'),
            limit='same dimensions; outside mean absolute difference <=6/255; zero danger-mask pixels inside patch',
            **{'pass':exact and mae<=6 and danger_count==0}))
    return results

def read(p,default):
    return json.loads(p.read_text()) if p.is_file() else default

def record_retake(sheet):
    if sheet=='AT161':
        pic='AT161-1_m1a'; key=pic+'_t2'; pp=R/'tests/AT161-1.json'; d=read(pp,{})
        en=next(z for z in d['entries'] if z['n']==1);en['pics']=list(dict.fromkeys(en['pics']+[key]));en['code']=[z for z in en['code'] if z.get('pic')!=key]+[dict(z,pic=key) for z in test(pic,take=2)]
        en['reviewer']+=['Desk fault on this exact m1a: remove both painted X bars, arrowheads, glowing rims and ghost lanes. Preserve talons, contact shadow, branch, guards and four eyes.']
        en['note']='One authorized t2 only for painted pale X on AT161-1_m1a_t1. Ground marks separate. Both takes retained. The canonical add-moment entry is 1; the desk mail numbered the same faulted PIC as 2.'
        pp.write_text(json.dumps(d,indent=2)+'\n'); p=R/'notes/AT161.json'; d=read(p,{})
        j=read(R/'jobs/hb_AT161-1_m1a_t2.json',[])[0]; refs=[str(Path(x).relative_to(W)) for x in j['images']]
        if isinstance(d['passedIn'],dict):d['passedIn'][key]=refs
        else:d['passedIn'].append(key+': '+' | '.join(refs))
        d['tiles']['AT161-1']['firstDiveRetake']=en['note'];p.write_text(json.dumps(d,indent=2)+'\n');print(key);return
    if sheet=='AT168':
        pic='AT168-1_m1a';key=pic+'_t2';pp=R/'tests/AT168-1.json';d=read(pp,{})
        en=d['entries'][0];en['pics']=list(dict.fromkeys(en['pics']+[key]));en['code']=[q for q in en['code'] if q['pic']!=key]+[dict(q,pic=key) for q in test(pic,take=2)]
        en['note']='Desk-authorized single t2 only for 9.7722/255 border drift. Both takes preserved. SW-to-NE lane after desk-closed pose; no warning graphic drawn.'
        pp.write_text(json.dumps(d,indent=2)+'\n')
        p=R/'notes/AT168.json';d=read(p,{});d['passedIn'][key]=[str(Path(x).relative_to(W)) for x in read(R/'jobs/hb_AT168_retakes_t2.json',[])[0]['images']]
        d['tiles']['AT168-1']['retake']='Desk faulted m1a take 1 on outer 12% RGB floor border, 9.7722 over 9/255. One retake, original exact floor as edit anchor. Reviewed m3 unchanged.'
        p.write_text(json.dumps(d,indent=2)+'\n');print(key);return
    assert sheet=='AT164',sheet
    pic='AT164-1_m3'; j=read(R/'jobs/hb_AT164_recovery_t2.json',[])[0]
    key=pic+'_t2'; pp=R/'tests/AT164-1.json'; tests=read(pp,{})
    ent=next(v for v in tests['entries'] if v['n']==3)
    if key not in ent['pics']:ent['pics'].append(key)
    previous=read(pp,{});t1=next(q for q in previous['entries'] if q['n']==3)['code']
    ent['code']=[c for c in t1 if c.get('pic')!=key]+[dict(c,pic=key) for c in test(pic,take=2)]
    ent['note']='Desk-authorized single stinger repair. Both takes kept. Evaluate the exact same localized stinger-and-drip box on both takes. Separate plate and first charge key unchanged.'
    pp.write_text(json.dumps(tests,indent=2)+'\n')
    pn=R/'notes/AT164.json'; notes=read(pn,{})
    line=key+': '+' | '.join(str(Path(x).relative_to(W)) for x in j['images'])
    if line not in notes['passedIn']:notes['passedIn'].append(line)
    notes['tiles']['AT164-1']['stingerRetake']='Desk faulted m3 first take on reserved-red stinger and hanging drip. One replacement requested: dry dark ochre stinger, no drip; recovery pose and floor remain as in the accepted composition.'
    pn.write_text(json.dumps(notes,indent=2)+'\n')
    print(key)

def record(sheet,phase):
    jobs=read(R/f'jobs/hb_{phase}_{sheet}_t1.json',[])
    p=R/f'notes/{sheet}.json'; notes=read(p,dict(sheet=sheet,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn=[],tiles={}))
    pics=[]
    for tile in dict.fromkeys(j['pic'].split('_')[0] for j in jobs):
        ts=SPEC[tile]; old=ts['follows5']; src=read(W/f'r5/notes/{old.split("-")[0]}.json',{})['tiles'][old]
        tj=[j for j in jobs if j['pic'].split('_')[0]==tile]; clean={j['pic']:j for j in tj if (R/f'clean/{j["pic"]}_t1.webp').is_file()}
        if len(clean)!=len(tj):continue
        pp=R/f'tests/{tile}.json'; report=read(pp,dict(tile=tile,by='horse_builder_b',entries=[]))
        for j in tj:
            paths=[str(Path(x).relative_to(W)) for x in j['images']]
            if isinstance(notes['passedIn'],dict):notes['passedIn'][j['pic']]=paths
            else:
                line=j['pic']+': '+' | '.join(paths)
                if line not in notes['passedIn']:notes['passedIn'].append(line)
        for s in ts['entries']:
            these=[q for q in s['draw'] if q in clean]
            if not these:continue
            e=E[s['idx']]; rv=REVIEW.get(tile,['inside it no pixel is in the danger-colour mask (`research/round6/tools/danger_check.py`) and no pale see-through figure remains (a reviewer ticks).'])
            report['entries']=[x for x in report['entries'] if x['n']!=s['n']]+[dict(n=s['n'],follows=e['follows'],way=s['way'],pics=[f'{q}_t1' for q in these],code=[dict(x,pic=f'{q}_t1') for q in these for x in test(q,clean[q]['images'][0] if q in MASKS else None)],reviewer=rv[s['n']] if isinstance(rv,dict) else rv,build=[],note='By-code marks reviewed separately; generated pose keys are original takes.')]
        report['entries'].sort(key=lambda x:x['n']); pp.write_text(json.dumps(report,indent=2)+'\n')
        moments=[]
        for m in src['moments']:
            k=int(m['k']); pic=f'{tile}_m{k}'
            t=TIMES.get(tile,[x['time'] for x in src['moments']])[k-1]
            moments.append(dict(k=str(k),name=RENAMED.get(pic,m['name']),time=t,show=pic if pic in clean else f'r5:{old}_m{k}',**{'from':'edit' if pic in MASKS else 'draw again' if pic in clean else 'kept; code mark separate'}))
            if k==1 and tile in INSERT and (f'{tile}_m1a' in clean or (R/f'clean/{tile}_m1a_t1.webp').is_file()):
                n,t=INSERT[tile]; moments.append(dict(k='1a',name=n,time=t,show=f'{tile}_m1a',**{'from':'new moment'}))
        if tile=='AT161-3':
            for m in moments:
                if m['k'] in ('2','3'):
                    chosen=old_clean(f'AT71-3_m{m["k"]} take 2')
                    m.update(take5=2,cleanSource=str(chosen.relative_to(W)),**{'from':'kept Round 5 corrected take 2; no take 1'})
        e=E[ts['entries'][0]['idx']]
        prior=notes['tiles'].get(tile,{})
        cp={str(m['k']):m for m in prior.get('moments',[])}
        for m in moments:
            old_m=cp.get(m['k'],{})
            if 'see plate' in old_m.get('time','') and 'see plate' not in m['time']:m['time']+='; mark not to scale, see plate'
            if m['show'].startswith('r5:') and old_m.get('show','').endswith('_c'):m.update(show=old_m['show'],**{'from':old_m['from']})
            if tile=='AT169-2' and m['k'] in ('1','3'):
                m.update(show=old_m['show'],**{'from':old_m['from']});m['time']=m['time'].replace('mark not to scale, see plate','Mark and row: see plate')
            if tile=='AT169-1' and m['k']=='1' and f'{tile}_m1' not in clean and old_m:m.update(old_m)
            if tile=='AT169-1' and m['k']=='2' and f'{tile}_m2' not in clean and old_m:m.update(old_m)
        named=['AT112-2_m8 take 1, passed low-left body key','FX12-1_m1_c, shown mark reference'] if tile=='AT180-1' else DEPENDENCIES.get(tile,[])
        notes['tiles'][tile]={**prior,**dict(kind='strip',name=e['name'],follows=old,card=src['card'],sizeClass=src['sizeClass'],lengthL=src['lengthL'],moments=moments,
            extra=prior.get('extra',[]),change=' '.join(E[s['idx']]['change'] for s in ts['entries']),
            restsOn=list(dict.fromkeys(prior.get('restsOn',[])+named)),
            visibleExtras=['four acid globs first release; six in the retained second release'] if tile=='AT162-2' else ['m3: one amber Briar Snags root patch; none in m1'] if tile=='AT180-3' else ['m3: five gold coins scattered by the upright strongbox'] if tile=='AT169-3' else prior.get('visibleExtras',[]))}
        pics+=list(clean)
    if pics:p.write_text(json.dumps(notes,indent=2)+'\n')
    print(' '.join(f'{x}_t1' for x in pics))

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__); a.add_argument('sheets',nargs='+'); a.add_argument('--test'); a.add_argument('--phase',default='landed'); a.add_argument('--take',type=int,choices=(1,2),default=1); o=a.parse_args()
    if o.test:
        source=None
        if o.test in MASKS:
            j=next(j for s in o.sheets for j in read(R/f'jobs/hb_{o.phase}_{s}_t1.json',[]) if j['pic']==o.test);source=j['images'][0]
        print(json.dumps(test(o.test,source,o.take),indent=2))
    elif o.take==2:
        for s in o.sheets:record_retake(s)
    else:
        for s in o.sheets: record(s,o.phase)
