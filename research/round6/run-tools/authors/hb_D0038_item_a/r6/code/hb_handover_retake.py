"""One written-fault retake per handover drawing. Never call the generator here."""
import argparse,json
from pathlib import Path
from hb_handover_draw import proof,source
from hb_landed_draw import R,W
from hb_landed_records import read

TASKS={
 'AT175-1_m3':(('AT85-1_m1','cut:EN5-1'), 'wrong-subject: generator first was eight panels. Never supply that first as an image.',
              'Paint ONE arena view of ONE Battlement Gargoyle beating up into a low hover after two beats, inside these same stakes. Stone wings slope upward, distinct from wide descending wings; inhale rather than screech. One chunky squared masonry block held clear of the ground with BOTH hind claws visibly hooked over its top corners, plus its one attached cast shadow. Use the first image as the background itself: same stakes on the left, ruined stone far right, grass texture and fixed camera. Only replace the cast-shadow role with this body beat. Never zoom out. The second image gives the exact Gargoyle and its ONE block, not a new framing.'),
 'AT175-1_m4':(('AT85-1_m1','cut:EN5-1'), 'wrong-subject: generator first was eight panels. Never supply that first as an image.',
              'Paint ONE arena view of ONE Battlement Gargoyle in stable low hover, now screeching with beak WIDE OPEN, throat exposed and neck extended, broad stone wings steady. One squared chipped masonry block held unmistakably between BOTH rear claws: show both grips touching its top corners. Only one winged creature and one cast shadow, no reeds or shattered rocks in flight. Preserve the exact first input’s staked LEFT wall, top-right ruined arches, camera and grass edges. Never pull back to see the near wall. The second image is appearance and carried prop only.'),
 'AT181-4_m3':(('AT91-4_m2','r6:EN145-4','LA5'), 'fails-test: planted staff, hard blue lasers and unreadable follow-through; written entry 2.',
              'Paint a SINGLE Wave 2 RELEASE follow-through. Elevate the right hand and lift the lower butt of her exact double-crescent frost-orb staff visibly off the snow, still in her right grasp. She holds her empty exposed left hand in front of the low sternum, finishing horizontally LOW ACROSS the chest, NOT raised shoulder-high, fingers separate and easy to see; no crystal or spark in that palm or the area over it. Proud upright torso, no crouching to plant the staff. Preserve the exact input 1 snow floor, distance and frame. No painted blue or crimson lasers, rails, beams, lines, floating shards, highlights, or aiming guides anywhere. Exact final two outgoing 0.18 L disks and the five fixed wave headings are separate code, not artwork. Only this pose and the one held staff.'),
 'AT175-1_m1':(('AT85-1_m1',), 'fails-test: border; no foreground body and exact fence registration.',
              'IN-PLACE restoration of the supplied exact key. Remove ONLY the small clipped foreground stone wing fragment touching the top edge, restoring grass or ruin behind that fragment. Do not remove the big dark on-ground shadow of the airborne Gargoyle and its carried block. No gargoyle body anywhere, no stray limb, no wings touching the frame. Do not change the camera or redraw the grass, ruin walls, or angled stakes. All four sides should remain pixel-for-pixel where not covered by the clipped wing. Preserve the left-hand-only stake line and scale; do not reveal a new arena ring. No text, mark or icon: neutral marker reapplied separately.'),
 'AT175-1_m15':(('AT85-1_m5',), 'fails-test: border; no airborne winged-gargoyle ground shadow.',
              'Use the attached EXACT camera and framing. Change ONLY the centre, where the Gargoyle is: erase its whole body, block, hovering wing silhouette and all of its dark cast shadow. Paint back consistent patchy green grass with just a very faint small ground-level cloud of translucent stone dust and a few low moss tufts in that centre footprint; no rocks in flight, dust silhouette, limb, stone heap or figure. Everything in the outer quarter, including paving tiles, distant ruins, stones, grass patches and all corners, remains from the provided image, no crop or reframe.'),
}

def stage(sheet,pics):
    jobs=[]
    for pic in pics:
        assert pic.split('-')[0]==sheet;refs,fault,task=TASKS[pic];files=[source(q) for q in refs];key=pic+'_t2';p=R/f'prompts/{key}.txt'
        assert (R/f'gen/{pic}_t1.png').is_file() and not (R/f'gen/{key}.png').is_file() and not p.is_file()
        p.write_text('A single opaque 16:9 action picture of one single painted moment. Do not lay out frames, thumbnails, repeated characters, tiles, strips, sprites, a before/after view, text or border.\n'+task+'\nNo knight, unlisted extras or text. Body and carried item use neither #CD2449 nor #E63962.\n')
        jobs.append(dict(pic=pic,take=2,prompt_file=str(p.relative_to(W)),filename=f'r6/gen/{key}',images=list(map(str,files)),aspect_ratio='16:9',background='opaque',fault=fault))
    j=R/f'jobs/hb_handover_{sheet}_{"_".join(x.rsplit("_",1)[-1] for x in pics)}_t2.json';assert not j.exists();j.write_text(json.dumps(jobs,indent=2)+'\n');print(j.relative_to(W))

def record(path):
    pictures=[]
    for job in read(path,[]):
        pic=job['pic'];tile=pic.split('_')[0];sh=tile.split('-')[0];key=pic+'_t2';p=R/f'notes/{sh}.json';n=read(p,{});t=n['tiles'][tile];q=R/f'tests/{tile}.json';c=read(q,{});draw=next(e for e in c['entries'] if e['way']=='draw again')
        assert (R/f'clean/{key}.webp').exists()
        if key not in draw['pics']:draw['pics'].append(key)
        draw['code']=[e for e in draw['code'] if e.get('pic')!=key]+proof(pic,2);t.setdefault('writtenRetakes',{})[key]=job['fault'];refs=[str(Path(a).relative_to(W)) for a in job['images']]
        if isinstance(n['passedIn'],dict):n['passedIn'][key]=refs
        else:n['passedIn'].append(key+': '+' | '.join(refs))
        p.write_text(json.dumps(n,indent=2)+'\n');q.write_text(json.dumps(c,indent=2)+'\n');pictures.append(key)
    print(' '.join(pictures))

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--stage');p.add_argument('--pics',nargs='+');p.add_argument('--record',type=Path);a=p.parse_args();record(a.record) if a.record else stage(a.stage,a.pics)
