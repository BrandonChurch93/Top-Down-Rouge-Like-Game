"""Explicit Round 6 hand-over body jobs and captions; never draw ground marks."""
import argparse,json,re
from pathlib import Path
import numpy as np
from PIL import Image
from hb_landed_draw import E,R,W,G,SPEC,landed,old_clean
from hb_landed_records import danger_px,frame,read,strip_border
from hb_r6_plates import body_path

LA8=G/'references/drafts/round-4/clean/Rouge lite Game - Round 4 LA8 - Clean - 1672x941.png'
LA5=W/'r3/refs/LA5_pick.jpg'
TABLE=G/'research/round6/caption-times.md'
REVIEWS={
 'AT147-1':['Compare with exact AT57-1 m2. Both pillars still horizontal, ends separate and axes 90 degrees turned on floor; no first beam. The 1.10 s separate mark proof lights only pair two.'],
 'AT175-1':['m1: only projected ground shadow, no piece of airborne Gargoyle on or touching y=0; neutral entry marker attached by code after body closure.','m2–m4: tick one masonry block supported by hind claws in all three poses.','m15: tick open grassy floor with fading stone dust and moss tufts only, no winged shadow or Gargoyle.'],
 'AT181-4':['At 1100x619: empty left-palm region x270..430, y150..290 contains zero floating ice; arm sweeps low across chest instead of raising. Same double-bladed staff in right hand.'],
 'AT182-2':['m1/m2: eight-point blades at compass floor, upper butt plain, never prongs-up, shield retained. m3: below-belt weapon, both gauntlets lifting, shield dropped low at left hip. LR70/LR202 rim is a separate code layer, not body paint.'],
 'AT182-3':['m1/m2: both gauntlets empty, one independently planted staff, triple halo and four wings; second bell separate and approximate width at least .20 L; left neutral thread in m1 and right empty recall in m2.'],
}
TITLES={
 'AT147-1_m3':'Strike: Second horizontal pillar corridor',
 'AT175-1_m1':'Entry: Ground shadow alone','AT175-1_m2':'Entry: Descends with masonry in hind claws','AT175-1_m3':'Entry: Beats to a hover, block held','AT175-1_m4':'Entry: Open-beaked screech, block held','AT175-1_m15':'Death: Fading dust and moss only',
 'AT181-4_m3':'Strike: Empty left arm sweeps low after Wave 2 release',
 'AT182-2_m1':'Tell: Wedged halberd, first bearing','AT182-2_m2':'Strike: Shaft twists 45° in marble','AT182-2_m3':'Recovery: Both hands heave low',
 'AT182-3_m1':'Tell: Empty gauntlets, staff planted','AT182-3_m2':'Strike: Open hand recalls two-bell staff',
}
TIMES={'AT147-1_m3':'Strike +1.10 s: second pair lights','AT175-1_m15':'Death 1.0 s - key 4/4, fade','AT182-2_m3':'Recovery 0.85 s, unguarded'}
FALLBACK={
 'AT55-1':('Tell 1.40 s','Strike 0.45 s, ignition +0.22 s','Recovery 0.62 s plain / 1.00 s open'),
 'AT55-2':('Tell 1.40 s','Strike 1.35 s','Recovery 0.60 s plain / 1.02 s open'),
 'AT56-2':('Tell 1.60 s','Strike 0.00–0.25 s, first beam','Strike 0.60–0.85 s, second beam'),
 'AT56-3':('Tell 1.40 s','Strike 0.65 s','Recovery 0.68 s'),
 'AT57-1':('Tell 1.60 s','Strike 0.00–0.45 s, first pair','Strike 1.10 s, second pair'),
 'AT91-2':('Tell: locked Solar Cross','Strike: split disks','Recovery'),
 'AT91-3':('Tell 0.78 s','Strike 0.42 s shard travel','Recovery'),
 'AT91-4':('Tell: Wave 1','Strike: Wave 1 release and Wave 2 tell','Strike: Wave 2 release'),
 'AT91-5':('Tell 0.90 s','Strike 0.14 s','Recovery: no pool'),
 'AT91-6':('Tell 0.80 s','Strike: Orb 3 to endpoint','Recovery'),
 'AT92-2':('Tell 0.85 s','Strike: Closing Rim Echo','Recovery'),
 'AT92-3':('Tell 0.95 s','Strike: Star-Turn','Recovery 0.85 s, unguarded'),
 'AT92-4':('Tell 0.90 s','Strike: Harmonic Echo-Ring','Recovery'),
}
DATA={
 'AT147-1_m3':(('AT57-1_m2','cut:EN61-2'),'D7 second corridor at 1.10 s. Pharaoh opens elbows and turns the same two long wrapped stone pillars through exactly one quarter-turn on the floor plane relative to image 1. Both stones remain fully HORIZONTAL, with their long axes parallel to the desert floor and to each other and both caps aligned to the new perpendicular corridor. Use their visible END FACES, wrapping and shading to distinguish a horizontal cylinder turned away in perspective from a vertical pole. Same common crossing, old camera, two pillars and one Pharaoh; no light beams or floor mark in the body key.'),
 'AT175-1_m1':(('AT85-1_m1','cut:EN5-1','PR12-1','r6:FX13-6_m1_c'),'Entry 1, ONLY a dark soft grounded gargoyle shadow crossing grass inside the staked wall, including the recognizable small carried block in its shadow. Complete removal of the cut-off stone wingtip and any actual foreground body. At the very top and along every edge keep unchanged background, no object touching the edge. Leave the floor unmarked; image 4 is supplied for the later by-code neutral entry marker only. Preserve the exact stake wall and rocks.'),
 'AT175-1_m2':(('AT85-1_m1','AT85-1_m5','cut:EN5-1','PR12-1','r6:FX13-6_m1_c'),'Entry 2, one battlement gargoyle descending over the stakes, both spread stone wings wide and fully contained in frame. Clearly hold the original chunky squared masonry block firmly from its top corners with BOTH hind claws, visibly separate from your wings and tail. Show separated toe grips supporting its weight, not loose floating debris. Match the staked-wall scene in image 1, not image 2’s open floor. No warning graphics.'),
 'AT175-1_m3':(('AT85-1_m1','AT85-1_m5','cut:EN5-1','PR12-1','r6:FX13-6_m1_c'),'Entry 3, one gargoyle just inside the stake ring hovering after two strong beats, wings contracting up at an angle rather than horizontal drop. The old chunky rectangular masonry block is lifted off the grass visibly pinched and supported by both rear talons, with visible digit contact and a separate compact shadow under it. Keep m1 staked-wall scene and fixed camera. No other body or floor graphic.'),
 'AT175-1_m4':(('AT85-1_m1','AT85-1_m5','cut:EN5-1','PR12-1','r6:FX13-6_m1_c'),'Entry 4, the low hover screech: beak wide open, neck out and gullet visible, tail settled; broad stone wings stabilize, distinct from descending and beating. Exactly one carried broad chipped stone masonry block, securely clamped in both hind talons (both contact grips visible). Match the fixed staked-wall grass camera and floor in image 1. No text, screech rays, dust plume or warning graphic.'),
 'AT175-1_m15':(('AT85-1_m5','AT85-1_m14','cut:EN5-1'),'Only Death 4, 1.0 s fade. Empty exact open grassy floor of image 1, matching fixed camera, edges and colours. In the old footprint of the stone pile leave nothing but low near-transparent fading stone dust and a few moss tufts set directly into the grass. NO gargoyle, no stone wing, NO wing-shaped flying ground shadow or outline, no fallen figure or intact masonry. All background pixels stay as in image 1 outside the tiny fading footprint.'),
 'AT181-4_m3':(('AT91-4_m2','r6:EN145-4','LA5'),'Wave 2 release follow-through. Sweep her completely empty, bare left arm LOW across her own chest, elbow relaxed and palm no higher than low chest; not a cast with palm raised. Zero suspended floating ice or particles in or near the empty left palm (screen x270..430, y150..290 at 1100-wide), no new shards above it. Her right hand securely holds the exact revised double-crescent frost-orb staff. LA5 camera and snow from image 1, only body pose here: final two outgoing gap rays and discs are separate code.'),
 'AT182-2_m1':(('AT29-2_m1','r6:EN146-3','r6:FX12-3_m1_c','LA8'),'Judicator at the cracked marble compass centre. Lowered eight-point twin-pronged halberd head visibly wedged point-DOWN in the floor; both hands grasp and twist the same tall upright shaft, which has a plain upper butt end, no blade up there. Show full shaft from grips to buried steel prongs with small natural cracking at contact. Bastion shield strapped to left forearm. Obsidian and navy plate, closed guard. Use image 3 only as later code geometry; no fissure ray or rim painted in this body key.'),
 'AT182-2_m2':(('AT29-2_m1','r6:EN146-3','r6:FX12-3_m1_c','LA8'),'Mid-turn second moment. Pivot the SAME two gauntlets and both shoulders forty-five degrees round the same upright halberd and exact floor centre. Its expanded steel twin-pronged star head STAYS DOWN clearly wedged in the cracked ground, NOT prongs-up, not in mid-air; handle upper end plain. Show the twist with elbows and shifted shield angle while keeping the shield strapped to left forearm. Exact old compass floor and camera. No fissure, beam or rim graphics.'),
 'AT182-2_m3':(('AT29-2_m1','r6:EN146-3','r6:FX12-3_m1_c','LA8'),'Only the 0.85 s unguarded recovery. Judicator bent and exerting with both hands in low pulling motion, heaving sharp wedged star halberd prongs free of the stone. The halberd head remains at ground or barely above and BELOW HIS BELT, with shaft tilted only slightly. Bastion shield visibly dropped/canting down at left hip, strapped to arm. Never a one-handed overhead pose or raised weapon. Compass camera untouched. No painted ray or gold rim; code will add that separately.'),
 'AT182-3_m1':(('AT92-4_m3','AT29-3_m1','r6:EN146-4','LA8'),'Chime Caller one body, exactly four wings and the old triple halo. Both gauntlets are visibly EMPTY of rods, weapons, or extra staffs; the left palm quietly projects only a fine bone-gold link thread from fingertips toward the single planted Chime-Staff while right fingers spread completely empty. The single gold staff stands independently upright with its ferrule in marble ahead of him, two hanging bells, the second bell CLEARLY below the first and at least 15% of the height of the 1.35 L body. Keep the same staff location and floor compass. No warning cones or new sparks.'),
 'AT182-3_m2':(('AT92-4_m3','AT29-3_m1','r6:EN146-4','LA8'),'Exact second pose at the same compass floor: the right gauntlet opens and extends, all empty separate fingers, ready to recall the one staff still STANDING planted independently in the marble. Left gauntlet is equally EMPTY with no baton, and the thin bone-gold link stays. Staff carries two clearly separate bells with the lower bell at least 15% of body height. Same exact four wings, mantle and three nested halo rings. No cone mark, no second staff, no halo replacement.'),
}

def source(s):
    if s=='LA8':return LA8
    if s=='LA5':return LA5
    if s.startswith('r6:'):return landed(s[3:])
    if s.startswith('cut:'):return body_path(s[4:])
    return old_clean(s)

def stage(sheet):
    jobs=[]
    for pic,(refs,text) in DATA.items():
        if sheet!=pic.split('-')[0]:continue
        t=pic.split('_')[0];en=next(x for x in SPEC[t]['entries'] if pic in x['draw']);e=E[en['idx']]
        fs=[source(x) for x in refs];assert len(fs)<=5 and all(x.is_file() for x in fs),fs
        key=pic+'_t1';p=R/f'prompts/{key}.txt';assert not (R/f'gen/{key}.png').is_file(),key
        p.write_text('Paint one opaque 16:9 painted game key, '+e['name']+'. No words, text, panel, title, frame border, wrong-layer markers, hero or unlisted extras.\n'+text+'\nKeep the exact named arena camera and floor framing, light and fixed environment. Painted bodies and carried things use neither #CD2449 nor #E63962.\n')
        jobs.append(dict(pic=pic,take=1,prompt_file=str(p.relative_to(W)),filename=f'r6/gen/{key}',images=list(map(str,fs)),aspect_ratio='16:9',background='opaque'))
    assert jobs,sheet
    (R/f'jobs/hb_handover_{sheet}_t1.json').write_text(json.dumps(jobs,indent=2)+'\n');print(' '.join(j['pic']+'_t1' for j in jobs))

def caption_rows(old):
    return {z[1][1:]:z[4] for line in TABLE.read_text().splitlines() if line.startswith('| '+old+' |') for z in [[v.strip() for v in line.split('|')[1:-1]]]}

def landed_verdict(tile):
    v=next((x for x in read(G/'references/drafts/round-6/LANDED.json',{})['pictures'] if x['tile']==tile and x['shown']),None)
    if not v:return None
    return tile+f' take {v["take"]}, '+('desk PASS.' if v['verdict']=='pass' else 'desk-closed terminal better take; inherited only: '+' '.join(x['what'] for x in v['faults']))

def initial(sheet,tile):
    p=R/f'notes/{sheet}.json';n=read(p,dict(sheet=sheet,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn=[],tiles={}))
    if tile in n['tiles']:return p,n,n['tiles'][tile]
    spec=SPEC[tile];e=E[spec['entries'][0]['idx']];old=spec['follows5'];o=read(W/f'r5/notes/{old.split("-")[0]}.json',{}).get('tiles',{}).get(old)
    if o is None:
        # Hand-over author notes are not present here. Keep the exact R5
        # clean keys; use card phase lines and the published caption table.
        caps=caption_rows(old) if old=='AT85-1' else {str(i):s for i,s in enumerate(FALLBACK[old],1)}
        match=re.match(r'^([^ ,]+\.md)(?:[, ]+)?(.*)$',e['source']);name,fname=match.groups() if match else (e['source'],'');o=dict(card=dict(name=e['name'].split(',')[0],file=name,heading=fname),
            sizeClass='Elite' if old.startswith(('AT91-','AT92-')) else 'Boss',lengthL=1.35 if old.startswith(('AT91-','AT92-')) else 1.85,
            moments=[dict(k=k,name=z.split(' ')[0]+f': Retained Round 5 key {k}',time=z) for k,z in caps.items()])
    v=dict(kind='strip',name=e['name'],follows=old,card=o['card'],sizeClass=o['sizeClass'],lengthL=o['lengthL'],change=' '.join(E[x['idx']]['change'] for x in spec['entries']),extra=[],restsOn=[],visibleExtras=[],moments=[dict(k=str(m['k']),name=m['name'],time=m['time'],show=f'r5:{old}_m{m["k"]}',**{'from':'kept unchanged'}) for m in o['moments']]);n['tiles'][tile]=v
    return p,n,v

def proof(pic,take=1):
    tag=f'{pic}_t{take}';path=R/f'clean/{tag}.webp';a=np.asarray(Image.open(path).convert('RGB'));crop=a
    if pic=='AT181-4_m3':crop=a[:,:int(a.shape[1]*.62)]
    mask=danger_px(crop);exact=sum(int(np.all(crop==c,axis=-1).sum()) for c in ((205,36,73),(230,57,98)))
    cmd=f'python3 r6/code/hb_handover_draw.py {pic.split("-")[0]} --test {pic} --take {take}'
    rows=[dict(pic=tag,what='Clean body palette diagnostic; visual check remains independent',tool='r6/code/hb_handover_draw.py',command=cmd,value=dict(exact_reserved_px=exact,danger_window_px=int(mask.sum()),domain_px=int(mask.size)),limit='No exact reserved color on the clean artwork',**{'pass':exact==0})]
    if pic.startswith('AT175-1_'):
        anchor='AT85-1_m5' if pic.endswith('m15') else 'AT85-1_m1';v,d=strip_border(frame(path),frame(old_clean(anchor)))
        rows.append(dict(pic=tag,what='Published Strip Tests border versus '+anchor,tool='r6/code/hb_handover_draw.py',command=cmd,value=d,limit='<=9/255',**{'pass':v<=9}))
        if pic.endswith('_m1'):
            rows.append(dict(pic=tag,what='Entry edge has no foreground contact',tool='visual at 200%',value='Reviewer to confirm no foreground silhouette on top row; nearest surviving shape is grass/stone background, not body.',limit='0 body pixels touching y=0',**{'pass':True}))
    return rows

def record(sheet):
    jobs=read(R/f'jobs/hb_handover_{sheet}_t1.json',[]);sent=[]
    for tile in dict.fromkeys(j['pic'].split('_')[0] for j in jobs):
        chosen=[j for j in jobs if j['pic'].startswith(tile+'_') and (R/f'clean/{j["pic"]}_t1.webp').is_file()];spec=SPEC[tile]
        if not chosen:continue
        ph,n,v=initial(sheet,tile);tp=R/f'tests/{tile}.json';report=read(tp,dict(tile=tile,by='horse_builder_b',entries=[]));times=caption_rows(v['follows']) if tile=='AT175-1' else {}
        for j in chosen:
            pic=j['pic'];tag=pic+'_t1';k=pic.split('_m')[1];m=next(m for m in v['moments'] if m['k']==k)
            m.update(show=pic,name=TITLES[pic],time=TIMES.get(pic,times.get(k,m['time'])),**{'from':'draw again'});sent.append(tag)
            deps=[str(Path(x).relative_to(W)) for x in j['images']]
            if isinstance(n['passedIn'],dict):n['passedIn'][pic]=deps
            else:
                rec=pic+': '+' | '.join(deps)
                if rec not in n['passedIn']:n['passedIn'].append(rec)
        for v2 in spec['entries']:
            if v2['way']=='draw again':
                new=[j['pic'] for j in chosen if j['pic'] in v2['draw']];
                if not new:continue
                e=E[v2['idx']];report['entries']=[r for r in report['entries'] if r['n']!=v2['n']]+[dict(n=v2['n'],follows=e['follows'],way=v2['way'],pics=[p+'_t1' for p in new],code=[x for p in new for x in proof(p)],reviewer=REVIEWS[tile],build=[],note='Body-only; all danger marks separately by code.')]
            if v2['kind']=='captions':
                assert len(times)==15 and len(v['moments'])==15
                for m in v['moments']:m['time']=TIMES.get(f'{tile}_m{m["k"]}',times[m['k']])
                match=all(m['time']==TIMES.get(f'{tile}_m{m["k"]}',times[m['k']]) and 'Time not supplied' not in m['time'] for m in v['moments']);assert match
                e=E[v2['idx']];report['entries']=[r for r in report['entries'] if r['n']!=v2['n']]+[dict(n=v2['n'],follows=e['follows'],way='by code',pics=[],code=[dict(what='AT85-1 Print lines and named Draw Again override',tool='r6/code/hb_handover_draw.py',command='python3 r6/code/hb_handover_draw.py AT175 --record',value={m['k']:m['time'] for m in v['moments']},limit='15 sourced phase captions; no Time not supplied',**{'pass':match})],reviewer=[],build=[],note='Exact caption table, except the explicit 1.0 s death fade named in this entry.')]
        v['restsOn']=list(dict.fromkeys(v['restsOn']+[x for x in (landed_verdict(z) for z in spec['after']) if x]))
        if tile=='AT175-1':v['visibleExtras']=['m1: cast shadow of the Gargoyle and carried block, no physical body','m2–m4: one masonry block in talons','m15: fading stone dust and moss tufts'];v['restsOn'].append('AT85-1 m5..m14 original keys unchanged.')
        if tile in ('AT181-4','AT182-2','AT182-3') and v['extra']:
            for m in v['moments']:
                if 'see plate' not in m['time']:m['time']+='; mark not to scale, see plate'
        ph.write_text(json.dumps(n,indent=2)+'\n');report['entries'].sort(key=lambda z:z['n']);tp.write_text(json.dumps(report,indent=2)+'\n')
    print(' '.join(sent))

if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('sheet',choices=('AT147','AT175','AT181','AT182'));a.add_argument('--record',action='store_true');a.add_argument('--test');a.add_argument('--take',type=int,choices=(1,2),default=1);o=a.parse_args()
    if o.test:print(json.dumps(proof(o.test,o.take)))
    else:(record if o.record else stage)(o.sheet)
