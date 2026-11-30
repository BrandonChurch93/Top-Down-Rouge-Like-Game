"""Stage one named body key per image call after the referenced R6 marks land."""
import argparse
import json
import subprocess

from hb_strip_jobs import W,R,G,E,SPEC,old_clean

TASKS={
'AT143-1_m3': (('AT53-2_m2','EN60-1'), 'Only recovery at the exact old Baron foot and camera position: bring the RING EYE of his held anchor in FRONT of his face grille, its flukes horizontal, and fold the wet cape inward. Retract the free arm at the elbow, not reaching. Keep the original armour and held real anchor; no active red floor marking, no glowing wave, no extra subjects.'),
'AT144-1_m3': (('AT54-1_m2','EN60-2'), 'Only the return strike at 0.62 s: The Drowned Baron visibly turns his shoulders and torques the shaft of the heavy anchor so its RING EYE physically points toward the existing exposed drain seen in image 1. Grip and sweep unmistakably rotate relative to image 1, no fluke-bite reuse or reaching arm. Keep the drain in exactly the same floor location. No drawn crests, stripes, circles or other hazard layers.'),
'AT160-1_m1a': (('AT70-1_m1','AT70-1_m2','EN64-1'), 'Only the first live entry at time 1.10 s. Match image 1 fixed camera/start/bearing. The giant with the recognizable white split pushes into the ORIGINAL horizontal lane from the LEFT with head and front knuckles in line, the white chest split pulses and woody root feet drive. Not yet at right endpoint or taking the locked second bearing. Floor marks are not to be drawn. No new actor.'),
'AT161-3_m1': (('AT71-3_m3 take 2','r6:EN118-2'), 'Only the 0.90-second held tell of Reliquary Hart. Match image 1 exact LA2 fixed floor, camera and frame; image 2 is the sole anatomy authority. One head-attached antler rack. Plant the lead hoof firmly rather than the running silhouette in image 1. Twist the neck outward and swing the SAME single candle reliquary shrine out to its side away from the rearmost body, with all of its taut load-bearing straps visibly connecting it to the harness. Keep visible candles in that one shrine. This is the charged hold before the shrine swings aft, not a gallop. One body only, no ground marks, no loose extra antlers or an unfastened cart.'),
'AT162-1_m1a': (('AT72-1_m1','AT72-1_m2','EN66-1'), 'Only first horizontal charge entry at time 1.10 s, not the later diagonal of image 2. Same first origin and floor: lead with the bright bell rim on the original horizontal front, pushing a low local water splash; planted/weedy heavy feet drive, stable lowered visor. Same clapper and grip. No floor warning line, no painted danger mark, no second lane.'),
'AT162-1_m3': (('AT72-1_m1','EN66-1'), 'Only rest after the lunge: one Drowned Colossus comes upright, checks and LIFTS the heavy bell with the free wrist; bell is not in contact with the ground. Visor dims, weeds settle above planted feet. Old ordinary non-danger green crack in the bell stays. Keep fixed old arena camera, colours and floor. No circular strike splash, painted lane or other actor.'),
'AT162-2_m1a': (('AT72-2_m1','AT72-2_m2','EN66-2'), 'Only the FIRST release after 1.20 s: exactly six identifiable Hydra-Spawn heads. The FOUR outer mouths visibly emit exactly four small separated acid globs while the two innermost mouths hold shut; outer necks recoil. Keep the same heads, neck roots and floor/camera as inputs. No painted trajectory lines, slot markers or fans; those are overlays. Each harmless in-picture color stays out of reserved crimson.'),
'AT180-1_m1': (('r6:AT112-2_m8','EN92-1','r6:FX12-1_m1_c','LA1'), 'Only tell: from the low left forward position shown in image 1, draw the veteran Ironclad Captain deliberately drawing the right-hand falchion back across his LOW left hip and shield side for a backhand. Not behind rear right leg. Left kite shield swung open. Image 2 governs dark non-crimson cloak/tabard, veteran body and two neutral gold ground rims. Preserve planted boots. Image 3 is a separate geometry reference only; do not paint its danger cone or any red graphics.'),
'AT180-1_m2': (('r6:AT112-2_m8','EN92-1','r6:FX12-1_m1_c','LA1'), 'Only hit: right-hand blade ends its backhand left-to-right LOW toward his right flank. Show this directional end clearly, not a reversed forehand. Open left kite shield, planted boots, same fixed camera/body, dark non-crimson cloak and double neutral ground rims from image 2. Image 3 is a geometry reference only; no danger cone or floor mark on the body key.'),
'AT180-1_m3': (('r6:AT112-2_m8','EN92-1','r6:FX12-1_m1_c','LA1'), 'Only recovery: same veteran Captain visibly unguarded with left kite shield still swung open and the right-hand falchion held LOW toward the forward/flank side, not trailing behind the leg. Copy neutral double gold ground rims and dark cloak from image 2. Match image 1 floor, feet and camera. Do not paint image 3’s hazard or any new graphics.'),
'AT164-1_m1a': (('AT74-1_m1','AT74-1_m2','r6:EN120-1'), 'Paint only the Giant Dune Scorpion first-run entry at 1.10 seconds. On image 1’s fixed LA4 floor and camera, the original left-side horizontal charge starts, rightward exactly along that first heading: lower the trunk and drive two fully visible pincer tips and forebody in a tight low prow. Midbody feet driving, tail arched for balance. Image 2 is strictly a different later diagonal, not this bearing; image 3 is the only authority for the anatomy and colour of the passed replacement body. Keep its dark ochre carapace, serration, legs and curved tail, full silhouette clear of the edges. No painted warning lines, cyan, crimson, arrows or extra creatures.'),
'AT164-1_m3': (('AT74-1_m1','r6:EN120-1'), 'Paint only the Giant Dune Scorpion braking recovery after the second run. Remain on the same LA4 floor and same camera as image 1. Subject and all its physical parts follow image 2. Both pincer tips visibly separate to either side as it checks its slide, claws tilted apart rather than a tight double prow; its fully visible curled tail tip rises clearly ABOVE the dorsal crest, away from the floor, as the legs catch and stop. No forward strike strip, no painted cue, no raised dust in front, no extra creatures or marks. Entire subject in frame.'),
'AT166-1_m1a': (('AT76-1_m1','AT76-1_m2','r6:EN122-1'), 'The picked third image is the sole body authority: Avalanche Ettin with two different heads, the same wrapped club, continuous chain and visible horn roots. Re-create the first horizontal charge at 1.10 s from the left anchor before it banks. Bearded eyes fierce, blind head tucked, club and shoulder driving low to the right inside the original horizontal direction. Images one and two fix camera and floor, not parts. Do not paint lines, warning lane or second bearing.'),
'AT166-1_m3': (('AT76-1_m1','r6:EN122-1'), 'Only post-second-run recovery. Follow the selected second image for both heads, horn roots, chain and same raised club. One heel slides as trunk pulls upright. Both heads are shaken; the club is flung wide ACROSS the body at a visibly different angle, not pointing down the charge. Same snow-covered floor, camera and anatomy. No lane, forward danger, or impact burst.'),
'AT168-1_m1a': (('AT78-1_m1','AT78-1_m2','r6:EN124-1','r6:FX11-2_c'), 'Only the first run’s terminal strike and re-lock at up to 2.10 s, after the horizontal charge started at 1.10 s. LOCK THE WHOLE LA6 CAMERA, ZOOM AND BORDER TEXTURE OF IMAGE 1. Substitute only the exact single subject from image 3, the Basalt Behemoth with its chain-bound DOUBLE basalt column, two basalt pieces with tight continuous chain. Set feet at the RIGHT END of the existing nearly horizontal lane in image 1, driving with a long heavy stride, column angled strongly forward and bearing right. His stop is still on lane one, not already up-right as in image 2. Leave space up-right from his heels for the next diagonal lock. Image 4 is later mask geometry only. No painted danger outline, fill, chevrons or glowing path; the second lane requires a separately placed ground mark, not paint on the pose.'),
'AT168-1_m3': (('AT78-1_m1','AT78-1_m2','r6:EN124-1'), 'Only the 0.90-second braking recovery AFTER the later diagonal second run. Match image 1 fixed LA6 floor, zoom, camera, perimeter and all border pixels; image 3 is sole body and prop authority. Heavy heels grind and stop in low ash, then he straightens with his same chain-bound double basalt column fully upright, planted against the stone as a vertical brake. Two firmly chained basal pieces stay visible. Pale harmless steam vents up from the helm. His hands are braced onto the upright post; no horizontal shoulder impact pose. No forward magma burst, pink/crimson strike pixels, glowing path, or painted warning shapes. Entire one body and entire upright column fit in frame.'),
'AT180-3_m1': (('AT90-3_m2','r6:EN144-2','r6:FX11-2_c','LA2'), 'Only the coiled pre-lunge tell of the chosen Alpha Dire Wolf. Match the frame/floor of image 1, selected image 2 governs the four raised spine spikes clear of fur and the revised body. Broken iron chain and yellow briar blossom stay attached. Right lane endpoint, especially x 760–980 and y 250–390 in an 1100×619 equivalent, is FLAT EMPTY LA2 TURF, no Briar Snags bush or roots. Image 3 is geometry reference only; no painted charge or other ground marks. No extra figures.'),
'AT180-3_m3': (('AT90-3_m2','r6:EN144-2','r6:FX11-2_c','LA2'), 'Only the 0.75 s exhausted final recovery. Same wolf as chosen image 2, four raised spine spikes, broken chain and attached yellow briar blossom. Show a distinctly LOWER head, slack panting jaws without a WIDE ATTACK BITE, shoulders settled, front legs splayed outward, both forepaws fully PLANTED and visible. Beside the finished stop, one separate amber Briar Snags root patch, not a pink ground mark. Same camera and forest floor as image 1. Image 3 is geometry only, no charge overlay or additional figure.'),
'AT180-4_m2': (('AT90-4_m1','AT90-4_m3','AT25-3_m2','r6:EN144-3'), 'One Elder Briar Witch at 0.16 s post-release recoil. Match image 1 woodland floor and camera, image 3 tells the recoil, image 4 governs the veteran twin forked wands, dead-branch crown and pale hair. Both ELBOWS BEND WIDE, both wrists draw back and turn inward, wand tips near/crossing toward her own chest; a distinct post-release reaction, not straight thrust. No attached or continuous beams, no line on the ground, no visual extra. The flying bolts are a separate mark plate.'),
}

for new,old,land in [('AT161-2','AT71-2','plain woodland ground'),('AT165-2','AT75-2','painted sand'),('AT167-2','AT77-2','snow')]:
    for k in range(1,4):
        src=f'{old}_m{k}'+(' take 2' if new=='AT161-2' and k==2 else '')
        what='Erase the two old arrow/lane pieces and all their pale spectral figures and dust, including faint trails at the edge.' if k<3 else 'Erase only the faint painted hazard traces and pale spectral residue at right and below the body.'
        TASKS[f'{new}_m{k}']=((src,), f'PRECISION EDIT OF IMAGE 1, not a redesign. {what} In those local footprints alone restore the matching {land} texture from their immediate surroundings. Preserve the fixed subject, shadow, held items, footprints, vegetation, architecture, camera, crop and all pixels outside the replaced floor patch. Do not repaint the whole floor or body. There must be no new lines, labels, ghosts, creatures, or hazard graphics.')

for k in (1,2,3):
    hazards='both flat pink arrow pieces and their chevrons, and the entire separate row of transparent pale figures below them' if k in (1,2) else 'only the three fading translucent guards on the lower right, including their pale footprints and atmospheric residue'
    TASKS[f'AT163-2_m{k}']=((f'AT73-2_m{k}',),f'From image 1 remove {hazards}. In those footprint areas alone paint back the surrounding dark muddy ground and reed texture. Keep the original Drowned Bell-Captain, his hooked staff and all hanging green bells, his shadow, feet, pose, scale, framing, causeway and arches fixed. Leave every other area unchanged; no new subjects or marks.')
for k in (1,3):
    hazards='both long flat pink arrow pieces and their chevrons on the foreground, and both groups of three white spectral knights along the rear wall' if k==1 else 'only the six faint white knights in two groups near the rear wall from left to right'
    TASKS[f'AT169-2_m{k}']=((f'AT79-2_m{k}',),f'From image 1 remove {hazards}, restoring only their local black-stone ground and wall. Leave the Marshal of Ruin, the hand-carried burning banner, its existing ordinary ember flame, sword, dark armour, foot shadow and their pixel positions as drawn. Camera, framing and all unedited corners and wall details stay fixed. No new figures, graphics, or effects.')

def landed(code):
    d=R/'inputs/horse_builder_b_landings'
    result=subprocess.run(['python3',str(R/'tools/take6.py'),code,str(d),'--repo',str(G)],text=True,capture_output=True,check=True).stdout
    ls=[p for p in d.iterdir() if str(p) in result]
    if len(ls)!=1:raise ValueError((code,result,ls))
    return ls[0]

def arg_path(ref):
    if ref.startswith('r6:'):return landed(ref[3:])
    if ref.startswith('LA'):return W/f'r3/refs/{ref}_pick.jpg'
    return old_clean(ref)

def build(sheet,only=None,phase='landed'):
    z=[]
    archive=json.loads((G/'references/drafts/round-6/LANDED.json').read_text())
    shown={p['tile'] for p in archive['pictures'] if p['shown'] and p.get('reference',True)}
    for pic,(inputs,action) in TASKS.items():
        tile=pic.rsplit('_',1)[0]
        if SPEC[tile]['sheet']!=sheet or (only and tile not in only): continue
        spec=next(s for s in SPEC[tile]['entries'] if pic in s['draw']); e=E[spec['idx']]
        assert not set(spec['after'])-shown,(tile,spec['after'])
        paths=[str(arg_path(ref)) for ref in inputs]
        assert len(paths)<=5
        f=R/f'prompts/{pic}_t1.txt'
        assert not (R/f'gen/{pic}_t1.png').exists()
        opening='Edit only one requested game picture, full-bleed and opaque.' if spec['way']=='edit' else 'Paint one requested opaque full-bleed 16:9 key on this land’s floor.'
        f.write_text('\n'.join([opening,f'Subject: {e["name"]}.',action,'Keep the established painterly in-game three-quarter view. No extra bodies, title, captions or borders; no #CD2449 or #E63962 on any body, clothing, harmless prop or floor cue.'])+'\n')
        z.append(dict(pic=pic,take=1,prompt_file=str(f.relative_to(W)),filename=f'r6/gen/{pic}_t1',images=paths,aspect_ratio='16:9',background='opaque'))
    assert z,sheet
    (R/f'jobs/hb_{phase}_{sheet}_t1.json').write_text(json.dumps(z,indent=2)+'\n')

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('sheets',nargs='+');a.add_argument('--only',nargs='+');a.add_argument('--phase',default='landed');o=a.parse_args()
    for sheet in o.sheets: build(sheet,o.only,o.phase)
