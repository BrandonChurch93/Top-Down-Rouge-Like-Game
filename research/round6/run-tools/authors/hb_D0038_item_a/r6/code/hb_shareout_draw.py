"""Explicit untouched AT94–AT99 share-out firsts; AT102/103 are code only."""
import argparse,json,re
from pathlib import Path
import numpy as np
from PIL import Image
from hb_landed_draw import E,G,R,W,SPEC,landed,old_clean
from hb_landed_records import danger_px,frame,read,strip_border
from hb_handover_draw import caption_rows,landed_verdict
from hb_r6_plates import body_path

SHEETS=('AT94','AT96','AT97','AT98','AT99')
ATT=R/'inputs/hb_second_handover/horse'
# Manual conservative subject/FX exclusion at 1100×619, including the union
# of both pictures' actor, cast shadow, and any baked or changed cue. Whole
# frame side counts are diagnostic; protected edge bodies are checked by eye.
EXCLUDE={'AT94-3':(624,199,1065,543),'AT96-3':(35,164,970,443),
 'AT97-1':(135,129,735,470),'AT97-2':(188,124,876,475),'AT97-4':(145,110,1015,555),
 'AT98-2':(120,0,1085,541),'AT99-1':(100,54,930,570),'AT99-2':(65,20,1070,580),
 'AT99-3':(5,220,975,521),'AT99-4':(3,90,1059,551)}
LOOK={'AT94-3_m13':'Visually lower-right in long, spread pose. Ground-paw projection sampled separately.',
 'AT96-3_m7':'Mouth closed with slack folds; no detached glob observed.', 'AT96-3_m8':'Small hop and closed mouth, but visible red at existing downrange pool position (not above/toad mouth); throat still appears fuller than desired.',
 'AT97-1_m4':'Pointed and dramatically flared shell; cannot positively count four roots. Desk should apply pose Test.',
 'AT97-2_m3':'Retains baked floor box and tuft generally low; count tuft height from raw.', 'AT97-2_m4':'No isolated yellow comic arcs apparent; plate companion is not this picture.',
 'AT97-2_m5':'Bright yellow flare across forward shell; silhouette/root count to check, not asserted.',
 'AT97-4_m4':'Three neutral rings in-place, no white comic wiggles observed.', 'AT97-4_m12':'Check exact three existing Briarlings and new low dust/shadow against source at full size.'}
WIDTHS={'AT94-3':1.35,'AT96-3':.78,'AT97-1':.78,'AT97-2':1.35,'AT97-4':1.35,'AT98-2':.78,'AT99-1':.78,'AT99-2':1.35,'AT99-3':.78,'AT99-4':1.35,'AT102-1':1.85,'AT103-2':1.85}
PHASES={
 'AT94-3':((4,'Tell 0.85 s, first W'),(4,'Strike 0.26 s, first S'),(3,'Recovery 0.45 s, first R'),(1,'Tell 0.85 s, return W4'),(1,'Strike 0.26 s, return S2')),
 'AT96-3':((3,'Tell 0.75 s, W'),(3,'Strike 0.14 s, S; glob flight up to 0.65 s'),(2,'Recovery 0.54 s, R'),(1,'Recovery 0.54 s, R3 / puddle tell starts'),(1,'Puddle tell 0.60 s, inward fill'),(1,'Puddle live 2.50 s'),(1,'Puddle remains harmless; fade 0.30 s')),
 'AT97-1':((3,'Tell 0.75 s, W'),(3,'Strike 0.12 s, S'),(3,'Recovery 0.45 s, R')),
 'AT97-2':((4,'Tell 0.90 s, W'),(4,'Strike 0.12 s, S'),(3,'Recovery 0.45 s, R')),
 'AT97-4':((4,'First tell 0.60 s, W'),(4,'First rise 0.20 s, S'),(3,'First recovery 0.26 s, R'),(1,'Second tell 0.75 s; harmless'),(1,'Second rise 0.20 s; harmless')),
 'AT98-2':((4,'Tell 1.15 s, W'),(3,'Strike 0.18 s, S'),(3,'Recovery 0.52 s, R')),
 'AT99-1':((3,'Tell 0.70 s, W'),(3,'Strike 0.18 s, S (harmless aura)'),(3,'Recovery 0.55 s, R')),
 'AT99-2':((4,'Tell 0.92 s, W'),(4,'Strike 0.18 s, S (harmless aura)'),(3,'Recovery 0.55 s, R')),
 'AT99-3':((3,'Dig / underground travel; not a live mark'),(3,'Tell 0.95 s, W'),(3,'Strike 0.18 s, S'),(3,'Recovery 0.68 s, R')),
 'AT99-4':((3,'First dig / underground travel; not a live mark'),(4,'Tell 1.10 s, first W'),(4,'Strike 0.18 s, first S'),(3,'Recovery 0.68 s, first R'),(1,'Second tell 0.90 s'),(1,'Second strike 0.18 s')),
 'AT102-1':((3,'Tell 1.00 s'),(1,'Strike 0.15 s'),(3,'Recovery 1.20 s')),
 'AT103-2':((3,'Tell 0.90 s'),(1,'Travel 0.40 s, body; patches live 3.00 s'),(3,'Recovery 0.40 s, body; patches live 3.00 s')),
}
RECIPE={
'AT94-3_m13':(('AT2-4_m12','AT2-4_m1','AT2-4_m6','EN27-2'),'Strike 0.26 s, S2: Forward down-right','Same floor stones, unchanged locked return bearing. Shift the ENTIRE Hound silhouette distinctly forward and down-right from the first image’s crouched forefeet; not backward or merely stretching a nose. Keep both forelegs extended apart, chest drove low, body unusually long and stretched, same intact skin, wings, tail and head. Leave a margin on right so no body or wing meets the frame. Image 3 is reference for the long driving pose, not the camera. Do not move the old lane or paint a new ground line.'),
'AT96-3_m7':(('AT4-3_m6','AT4-3_m1','AT4-3_m9','EN14-4'),'Recovery R1: Throat drops slack','Immediately after release, planted Venom Toad sinks with jaws completely pressed together. Slack collapsed throat hangs UNDER the closed jaw, with no puffed round pale belly or fresh firing windup. All four legs and clean body anchor in the first swamp picture remain. No new detached projectile or pool; existing off-body floor unchanged.'),
'AT96-3_m8':(('AT4-3_m6','AT4-3_m1','AT4-3_m9','EN14-4'),'Recovery R2: Short in-place hop, no refill','An unmistakable tiny in-place recoil hop: all four toes briefly lift a little above the same compact shadow. Do NOT stretch into a fresh firing pose; gum line held completely closed, throat visibly deflated and small, chin tucked, no fresh projectile, dust ring or new FX. Preserve fixed floor and camera.'),
'AT97-1_m4':(('AT5-1_m3','EN13-1'),'Strike 0.12 s, S1: Both shell edges snap','Keep the exact round spiny chestnut shell, small green crown tuft and ALL FOUR separable root legs planted at the same spots. In the first strike both shell edges thrust forward into the little short box, with the front seam stressed shut and weight ahead. Do not flatten, narrow or stretch the sphere into a pointed cone. Same first image floor and distance. All seams/ground marks by code; do not add any white motion drawing.'),
'AT97-2_m3':(('AT5-2_m2','EN43-1'),'Tell 0.90 s, W3: Loaded shell','Keep FOUR grounded, distinct roots and the thin gold rim. Roll the two spiny shell halves slightly BACK to load tension. Green leaf tuft must remain the exact NORMAL height shown in first image, no taller leaves or ball swelling. No loose arcs, no floor edits, no added FX.'),
'AT97-2_m4':(('AT5-2_m2','EN43-1'),'Tell 0.90 s, W4: Shell edges quiver','One subtle quiver of edges conveyed solely by asymmetric shell-edge rotation and stress. Four rooted feet, round chestnut, same normal tuft, steady gold rim. Zero floating yellow comic arcs, shaking marks, or sound lines. Preserve first floor and exact camera.'),
'AT97-2_m5':(('AT5-2_m2','EN43-1'),'Strike 0.12 s, S1: Round shell snaps','Both front spiny shell edges punch forward in one crisp angle and compress the seam. The full shell remains ROUND and spiny, not a pointed cone, snout or elongated wedge. ALL FOUR roots remain visible, separate and grounded at their positions. Normal leaves, steady gold rim, exact floor and camera, no painted ground mark.'),
'AT97-4_m4':(('AT5-4_m3','EN43-1','FX13-4_m1_c'),'Tell 0.60 s, W4: Husk twitches','Parent husk twitches once with a tiny asymmetric shell edge shift while the existing exact three low child-shadow positions stay flat. Same thin gold rim, the three already placed neutral broken spawn circles of reference 1 unchanged, and the floor/camera held; image 3 identifies the mark only, not a layout. No white floating comic quiver curves, no bright arcs, no extra active creature, no crimson.'),
'AT97-4_m12':(('AT5-4_m11','FX13-4_m1_c'),'Tell 0.75 s: Second brood still hidden','Exactly THREE first-brood Briarlings remain standing in their original three places. At the upper-centre second-spawn spot there is only low dust and a flat quivering shadow on its neutral broken circle, NOT a fourth standing body, head or leaf. Hold the exact original husk, forest floor, camera, three established children and neutral circle location. Mark reference is not an extra floor or a new angle. No red mark.'),
'AT98-2_m3':(('AT6-3_m2','EN31-2'),'Tell 1.15 s, W3: Three high willow hoops align','Ring-Weaver raises and vertically groups exactly THREE separate tan willow hoops above her shoulders, all entirely INSIDE the image with a clear grass or tree background margin of over 24 native pixels below the top border. Each hoop trails one thin gold floor thread outward/down toward the existing ring. Same mask and open stance, exact zoom, body scale and LA7 camera. No extra ring or white strokes.'),
'AT98-2_m4':(('AT6-3_m2','EN31-2'),'Tell 1.15 s, W4: Three hoops stay high','Ring-Weaver holds exactly THREE willow hoops aloft and above shoulder height, all with clear top margin; do not drop any back near the waist. Fine taut gold threads reach toward their ground anchors and fingers show tension via POSE ONLY, no detached white comic shake strokes. Fixed floor, zoom, mask, camera and body scale.'),
'AT99-1_m8':(('AT7-1_m7','EN2-1'),'Recovery 0.55 s, R2: Rear heel loosens','Keep the same drooping banner, arm and stance. The warhorn remains lowered near the hip or waist, mouthpiece WELL BELOW the shoulder at approximately the same screen height as in image 1, never lifted to lips. Only lift the rear heel a little to shift for the next step; shoulders recover. Body/banner entirely in picture, exact courtyard floor.'),
'AT99-2_m8':(('AT7-2_m7','EN27-3'),'Strike 0.18 s, S4: Free-hand cutoff','Warhorn stays LOW by waist below shoulder as in the first image; never blow again. Free hand extends clearly OUTWARD in a wide cutoff sweep, away from closed lips. Keep the elite banner colours and recognizable form. No change to camera, heel anchors or courtyard. No new red cue.'),
'AT99-2_m10':(('AT7-2_m9','EN27-3'),'Recovery 0.55 s, R2: Rear heel loosens','Elite banner visibly DROOPS from the same pole, horn hangs low at waist or thigh, NEVER raised to lips. Lift just the rear heel slightly off its stone into next step; exact flag and camera, body and banner clear all frame edges.'),
'AT99-3_m5':(('AT7-5_m4','AT7-5_m6','EN13-4'),'Tell 0.95 s, W2: Snout tip breaks soil','ONLY a fattened ridge of earth with just a tiny blunt snout tip and a couple of front claw TIPS pricking its surface. Less than one third of standing silhouette, noticeably less than 75% of image 2’s curved head and back. No full head, raised body, back or upper forearm above soil. Preserve exact seam location, floor and camera.'),
'AT99-4_m5':(('AT7-6_m4','EN105-1_c'),'Tell 1.10 s, W2: Small snout and claw tips','A fattened low soil ridge with ONLY a small blunt nose and tiny paired claw tips at its surface. No arms, torso or raised head. Visible finished identity sliver below 30% of standing profile. Restrained thin gold elite contour on exposed part, same exact floor and camera. Keep the existing seam as-is and no new graphic.'),
'AT99-4_m7':(('AT7-6_m6','EN105-1_c'),'Tell 1.10 s, W4: Brow lifts slightly','Hold the same low curved back and head poking through the ridge as exact reference, only brow rises a touch, both forearms still buried and claws nearly absent. No full emerged silhouette or standing pose, less than 40% exposed. Same narrow steady gold elite rim and fixed floor/camera.'),
'AT99-4_m11':(('AT7-6_m10','EN105-1_c'),'Strike 0.18 s, S4: Ridge collapses under low crouch','Preserve the same LOW caught-feet crouch: both claws grounded, head no higher than in first image, backs and shoulders settled. Last low dirt ridge subsides. No rearing, raised arm, roar, renewed break, or marks. Same thin steady gold elite rim and camera.'),
'AT99-4_m13':(('AT7-6_m12','EN105-1_c'),'Recovery 0.68 s, R2: Hind roots pull clear','Pull the hind root limbs free to complete one visibly horizontal LOW all-fours pose. All claws touching floor, no raised arm, mouth closed, no rear-up or launch. Head no higher than the first image’s crouch. Thin gold elite rim follows exact shape, same camera and strata.'),
}

RETAKE={
 'AT96-3_m8':('Throat sac reads fuller/rounded than m7 and a pink/red splatter appears downrange.', 'A tiny in-place recoil hop, all FOUR toes briefly above their one close dark shadow. Mouth welded SHUT. Under it the deflated throat hangs as narrow folded skin only, no round beige bulge at all. All ground from the front feet onward is bare swamp texture: no pink residue, splash, pool, glob, projectile, particle, dust or line. Same old m6 camera and exact swamp, a clean closed-mouth frog about to land, not starting a new tell.'),
 'AT97-1_m4':('Flared/pointed front and orange-gold burst obscure the round spiny shell and 4 separate root legs.', 'Treat image 1 as an edit base. EXACT round closed spiny chestnut silhouette as image 2, with FOUR clearly distinct short root feet, each planted separately and unobscured. The only visual change is a minute forward tip of the already existing two solid chestnut shell halves with the seam still joined. Not a new dynamic pose, no explosion, flash, spark, flame, glow, orange burst, point, cone, extra dirt or motion streak. Do not paint any new cue, animate with a tiny physical lean only.'),
 'AT97-2_m5':('A yellow starburst obscures the shell and 4 root legs.', 'Physically tip the two solid spiny chestnut shell halves minimally forward while pinching their seam together. Exact same round silhouette and FOUR separate unobstructed root feet. Nothing emits from the seam. Zero yellow rays, flashes, sparks, golden flare, lightning, effects, dust or motion lines. Gold is ONLY a hairline close-fitting rim around the solid body like image 1, never detached and never lighting the ground. Keep fern top short. Straight still camera and intact old floor.'),
 'AT99-4_m7':('The head and upper torso rise too high; over 40% exposure and both forearms not buried; fiery streams.', 'Edit image 1 by moving ONLY the top of the brow UP BY A FEW PIXELS. Copy the dirt height, the little low back arc and the rest of the floor exact. Body absolutely never stands, no visible neck, shoulder, arms, claws or torso above soil. At least 70 percent of full silhouette in image 2 stays below the original dirt; only a LOW small sliver of brow and curved shell-back in frame. All olive woody material and natural shadow, fine innate gold rim at most. No glowing ground trail, fiery streams, sparks, flame or new mark.'),
}

def source(s):
    if s.startswith('AT'):return old_clean(s)
    if s.startswith('FX') or s=='EN105-1_c':return landed(s)
    p=ATT/f'{s}.png';return p if p.is_file() else body_path(s)

def initial(tile):
    sh=tile.split('-')[0];p=R/f'notes/{sh}.json';notes=read(p,dict(sheet=sh,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn=[],tiles={}))
    if tile in notes['tiles']:return p,notes,notes['tiles'][tile]
    z=SPEC[tile];old=z['follows5'];e=E[z['entries'][0]['idx']];caps=caption_rows(old);folder=G/'references/drafts/round-5/clean';moves=[]
    seen=sorted({int(m[1]) for f in folder.glob(f'*{old}_m* - Clean -*') if (m:=re.search(r'_m(\d+) - Clean -',f.name))})
    assert len(seen)>=6,(tile,seen)
    for k in seen:
        title=RECIPE.get(f'{tile}_m{k}',('',f'Original Round 5 moment {k}',''))[1]
        # Don't invent a timing if there is no caption-table line for a keep.
        when=caps.get(str(k),'Exact Round 5 pose key and its phase retained')
        if f'{tile}_m{k}' in RECIPE:when=title
        moves.append(dict(k=str(k),name=title,time=when,show=f'r5:{old}_m{k}',**{'from':'kept unchanged'}))
    card=re.match(r'^([^ ,]+\.md)(?:[, ]+)?(.*)$',e['source']);file,head=card.groups() if card else (e['source'],'');l=WIDTHS[tile]
    t=dict(kind='strip',name=e['name'],follows=old,card=dict(name=e['name'],file=file,heading=head),sizeClass='Elite' if l==1.35 else 'Boss' if l==1.85 else 'Medium',lengthL=l,moments=moves,change=' '.join(E[v['idx']]['change'] for v in z['entries']),extra=[],restsOn=[],visibleExtras=[])
    notes['tiles'][tile]=t;return p,notes,t

def refresh_notes():
    for tile,ph in PHASES.items():
        sheet=tile.split('-')[0];p,n,t=initial(tile);caps=caption_rows(t['follows']);times=[]
        for ct,tag in ph:
            times.extend(f'{tag}{i if tag.endswith((" W"," S"," R")) else ""}' for i in range(1,ct+1))
        for m in t['moments']:
            k=m['k'];v=RECIPE.get(tile+'_m'+k);warn='mark not to scale, see plate' in m['time'];i=int(k)-1
            a=v[1] if v else caps.get(k,times[i] if i<len(times) else 'Phase duration not stated for this kept key')
            if tile=='AT96-3' and k in ('7','8'):a=a.replace('Recovery','Recovery 0.54 s')
            m['time']=a+('; mark not to scale, see plate' if warn else '');m['name']=v[1].split(': ',1)[-1] if v else a
            if 'retakeUnderReview' in m:
                chosen=m.pop('retakeUnderReview');m['acceptedTake']=chosen;t['restsOn'].append(chosen+' desk PASS, sole authorized t2; t1 retained.')
        if tile=='AT103-2':t['visibleExtras']=['Caltrop bag carried by Quarrelmaster; geometry-only separate plate shows a landing anchor, no actor.']
        if tile=='AT102-1':t['visibleExtras']=['Ogre carries his club; original dust stays on the strike key.']
        t['restsOn']=list(dict.fromkeys(t['restsOn']));p.write_text(json.dumps(n,indent=2)+'\n')

def stage(sheet,take=1):
    jobs=[]
    for pic,(refs,caption,edit) in RECIPE.items():
        if sheet!=pic.split('-')[0] or (take==2 and pic not in RETAKE):continue
        k=pic+f'_t{take}';dest=R/f'prompts/{k}.txt';assert not dest.exists() and not (R/f'gen/{k}.png').exists()
        fs=[source(x) for x in refs];assert all(f.is_file() for f in fs) and len(fs)<=5
        tile=pic.split('_')[0];entry=next(q for q in SPEC[tile]['entries'] if pic in q['draw']);name=E[entry['idx']]['name']
        if take==2:edit=RETAKE[pic][1]
        dest.write_text('Single opaque 16:9 action moment, '+name+'. DIRECT edit of image 1: that exact floor, camera, body size and pose anchor stay. Other references are pose/identity authority only, never a panel or new framing.\n'+edit+'\nOne arena picture, no borders, lettering, inset, collage, knight or extras not named here. No #CD2449 or #E63962 on any body or carried gear.\n')
        jobs.append(dict(pic=pic,take=take,prompt_file=str(dest.relative_to(W)),filename=f'r6/gen/{k}',aspect_ratio='16:9',background='opaque',images=list(map(str,fs))))
    assert jobs
    p=R/f'jobs/hb_shareout_{sheet}_t{take}.json';assert not p.exists();p.write_text(json.dumps(jobs,indent=2)+'\n');print(p.relative_to(W))

def record(sheet,take=1):
    alljobs=read(R/f'jobs/hb_shareout_{sheet}_t{take}.json',[]);keys=[]
    for tile in dict.fromkeys(j['pic'].split('_')[0] for j in alljobs):
        jobs=[j for j in alljobs if j['pic'].startswith(tile+'_') and (R/f'clean/{j["pic"]}_t{take}.webp').is_file()]
        if not jobs:continue
        p,n,t=initial(tile);s=SPEC[tile];row=next(q for q in s['entries'] if q['way']=='draw again');e=E[row['idx']];checks=[];pics=[];tp=R/f'tests/{tile}.json';q=read(tp,dict(tile=tile,by='horse_builder_b',entries=[]));before=next((v for v in q['entries'] if v['n']==row['n']),{}) if take==2 else {};faults=list(before.get('reviewer',[]))
        for j in jobs:
            pic=j['pic'];key=pic+f'_t{take}';num=pic.rsplit('_m',1)[1];m=next(m for m in t['moments'] if m['k']==num);name=RECIPE[pic][1];bad=take==2
            if not bad:m.update(show=pic,name=name,time=name,**{'from':'draw again'})
            else:faults.append(pic+'_t1: fails-test, sole desk-authorized t2. '+RETAKE[pic][0]);m['retakeUnderReview']=key
            pics.append(key)
            f=R/f'clean/{key}.webp';a=frame(f);b=frame(j['images'][0]);_,d=strip_border(a,b);source_rgb=np.asarray(Image.open(f).convert('RGB'));hits=int(danger_px(source_rgb).sum());inset=int(min(a.shape[:2])*.08)
            x0,y0,x1,y1=EXCLUDE[tile];subject=np.zeros(a.shape[:2],bool);subject[y0:y1,x0:x1]=True;mad=float(np.abs(a-b)[~subject].mean())
            # The box gives a repeatable outside-region readback, not a claim
            # that any body pose is acceptable or that all cuts were traced.
            val=dict(exclusion_box_1100px=[x0,y0,x1,y1],outside_box_MAD_255=round(mad,4),outside_px=int((~subject).sum()),border_diagnostic=d,full_frame_danger_window_px=hits,visual=('Sole redrawn t2; desk reapplies entry Test.' if bad else LOOK.get(pic,'Visual pose check belongs with full-size picture and named old references; no automatic pose claim.')))
            if pic=='AT94-3_m13':
                u=np.array([.82,.57]);old=np.array([928,379]);new=np.array([943,441]);val.update(approx_near_forepaw_m12_px=old.tolist(),approx_near_forepaw_m13_px=new.tolist(),floor_locked_axis=u.tolist(),estimated_forward_projection_px=round(float((new-old)@u),2))
            checks.append(dict(pic=key,what='Floor drift on manually boxed clean floor outside actor and all marks, 1100 px; pose to reviewer',tool='r6/code/hb_shareout_draw.py',command=f'python3 r6/code/hb_shareout_draw.py {sheet} --record',value=val,limit=('Report only; official test is registered ground-anchor projection.' if tile=='AT94-3' else 'Manual sample. Explicit <=9 where the entry uses masked MAD; body pose unscored here.'),**{'pass': (val['estimated_forward_projection_px']>0 if tile=='AT94-3' else mad<=9)}))
            refs=[str(Path(x).relative_to(W)) for x in j['images']]
            if isinstance(n['passedIn'],dict):n['passedIn'][pic]=refs
            else:
                msg=pic+': '+' | '.join(refs)
                if msg not in n['passedIn']:n['passedIn'].append(msg)
        t['restsOn']=list(dict.fromkeys(t['restsOn']+[v for v in (landed_verdict(k) for k in s['after']) if v]));note='One picture per key. Whole-art colour diagnostic may read baked marks; do not score it as body danger. Manual excluded box is conservative, not a tight traced silhouette.'
        if tile=='AT97-4':t['visibleExtras']=['m4: parent and three low child shadows on neutral rings','m12: existing three first-brood Briarlings and one separate neutral broken circle with dust/shadow; no new creature intended']
        q['entries']=[v for v in q['entries'] if v['n']!=row['n']]+[dict(n=row['n'],follows=e['follows'],way=row['way'],pics=before.get('pics',[])+pics,code=before.get('code',[])+checks,reviewer=faults or [e['test']],build=[],note=note)];q['entries'].sort(key=lambda z:z['n']);p.write_text(json.dumps(n,indent=2)+'\n');tp.write_text(json.dumps(q,indent=2)+'\n');keys+=pics
    print(' '.join(keys))

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('sheet',choices=(*SHEETS,'all'));p.add_argument('--record',action='store_true');p.add_argument('--refresh-notes',action='store_true');p.add_argument('--take',type=int,choices=(1,2),default=1);a=p.parse_args();refresh_notes() if a.refresh_notes else (record if a.record else stage)(a.sheet,a.take)
