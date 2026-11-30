"""Stage the named Round 6 keys; only entry-named pictures go to the generator."""
import argparse
import json
import re

from hb_tougher_jobs import W,R,G

G5=G/'references/drafts/round-5/clean'
E=json.loads((G/'references/ROUND6-ENTRIES.json').read_text())
SPEC=json.loads((R/'spec/tiles.json').read_text())['tiles']

KEY={
'AT112-2_m6': 'Only S2. Preserve the exact planted boots of image 1. Right hand carries the falchion mid-sweep forward below belt level; from the right hand the thin blade and narrow edge trail sit wholly inside the same cone outline visible in image 1. It must not lie across the chest or point behind. Left arm carries his kite shield. The blade is between the pose in image 1 and the low forward endpoint in image 2.',
'AT112-2_m8': 'Only S4. Same feet and floor registration as image 1. Hold the falchion low in the right hand, cutting edge forward on the right side of the picture. Its tip is in front of and past the left forward knee, not behind the rear boot or above the belt. The left kite shield has swung open away from the body. No active attack mark remains in the follow-through.',
'AT112-2_m9': 'Only R1. Same feet and floor registration as image 1, shoulders settling into recovery. Hold the falchion low in the right hand, almost touching the grass forward of the left knee on the right side of the picture. The left kite shield remains open. The blade does not come back behind him or above his belt. No danger graphics.',
'AT112-3_m11': 'Only R3. At the same planted boots shift his weight forward into a ready low running recovery. LEFT chain fist at waist height, below shoulders; right hand keeps the rod, whistle on cord and wolf-pelt cowl. All three and only three exact Gargoyle Hounds are standing in their three same places from image 1, no circles anywhere. No other people or animals.',
'AT112-4_m7': 'Only S3. Freeze the Houndmaster boots exactly in their image-1 locations. All released spiked collars remain in the far (screen rightmost) half of the original straight lane, around the original endpoint, starting their return. The long chains run from his left gauntlet toward the right, then each visibly curves and loosens in the last half; none passes behind him. Keep rod in his right hand. Do not add an enemy or brand-new marks; the image-1 lane position is the reference for these props.',
'AT121-1_m4': 'Precision edit of image 1 only. Restore TWO hooked angular thorn stakes driven into the floor at the far/right endpoints of the upper and lower shot planes from image 2. Match their exact grounding position to the visible shot endpoints, one upper and one lower; preserve severed dangling vine ends but not the red projectile threads. No third stake. Leave all other pixels including kneeling huntress and bent bow as close as possible to image 1.',
'AT123-1_m1a': 'First strike only. Use image 1 locked three-way track for exact spatial orientation. Move the wolf from its low starting crouch to the first/upper endpoint (the endpoint nearest the top of the frame), its full weight landing on low bent forepaws pointed along the first lane. One continuous body at that endpoint; m2 image 2 is the third/lower lane and is not the pose. No graphic lanes in this new body key.',
'AT123-1_m1b': 'Second strike only. Match image 1 floor bounds and move the wolf onto the middle bearing, nearer image centre vertically than the upper or lower endpoints. At this second landing cant shoulders, hips and tail toward the new bearing, forepaws digging in, body visibly banking, not the old third landing. Exactly one wolf; no graphic lanes in this new body key.',
'AT125-2_m3': 'Only the next key after image 1: the empty-bank clapper on the LEFT physically twists off-axis in its stand while the Bell-Captain remains on the bank. Copy the caged green ship lantern onto the top of his SAME curved boathook, exactly the attachment shown by both inputs. The glass is green, the metal cage distinct, the hook is in his hand throughout. Guard figures stay exactly as in image 1 on the RIGHT bank, same number and spacing; both bell stands, frame and floor remain locked. No approach graphic in the body key; the neutral approach circle is a separate code task. No sweeping waves or new effects.',
'AT125-2_m4': 'Only the following recovery key: the Bell-Captain lowers his head and folds his neck over his held boathook, with the upper back visibly rounded and weight slumped, one hand still gripping the shaft. The SAME caged ship lantern with green glass remains visibly hooked at the top of that boathook, as in both input pictures; put it high and apart from helmet and hands so it reads, not a floating light. Retain both bells, fixed guard figures on the RIGHT bank and locked floor and camera as in image 1. Left clapper has stopped twisting. No floor approach cue or new effect.',
'AT126-1_m1a': 'First strike only. Move the large gilded leech onto the upper end of the upper first zigzag segment in image 1. Bend the tail into a trailing S, head at the upper-right turn about half a body higher in frame than the middle turn; mouth tilted down at first impact, same stripe and girth. Do not use third lower-right endpoint of image 2. No floor mark here.',
'AT126-1_m1b': 'Second strike only. Move the one great leech to the far LEFT turn of the middle zigzag segment in image 1, below the tell and well above the third lane end. Lean its whole cylindrical body laterally and turn maw back across the middle lane, foreshortened compared with image 2. Same stripe and girth, no floor mark here.',
'AT126-1_m3': 'Only open recovery. Same camera and floor as image 1. Translate to the third lane endpoint on the LOWER RIGHT of that path, not back at the origin. At that endpoint the leech coils into a low squashed tight ring, folds its curved body down across itself, mouth expands and visibly takes breath, tail lies slack, original gold stripe unbroken. Broad low compact visibly different outline from a stretched lunge. No attack mark.',
'AT141-1_m1a': 'Only the fully engaged opening strike at the initial lane origin shown in image 1, before any travel across the floor. Rear hoof kicks up and back visibly, front hooves drive while the entire broad antler crown stays low and reaches forward before the shoulders. Retain two hands on the bronze poleaxe. Image 2 shows the separate terminal position with raised fork tips: do not copy it. No danger shape is painted in this image; the mark belongs on its separate reference.',
'AT141-1_m3': 'Only recovery. Match the planted hooves and end-of-charge floor position in image 1. Antlers hook downward as neck settles; show both hands returning the bronze poleaxe HORIZONTALLY ACROSS THE FRONT OF HIS CHEST in a calm two-handed guard. Neither hands, handle nor axe head pulled back. No strike mark, chevrons or arrows in recovery.',
'AT142-1_m3': 'Only recovery, one Warden with exactly TWO arms and exactly TWO gauntlets holding the poleaxe across the front of his chest. Same armor, lowered settled crown, rear hoof has fully stepped clear of the shallow floor split. Retain the two harmless Dire Wolves from the frame and no more, at a loose walking pace. No active lane, no other mark.',
'AT143-2_m4': 'Only recovery. One Mire Baron exactly at the shown location. His unoccupied hand opens relaxed with fingers separate, elbow hangs down. Lay the anchor along his shoulder so the shoulder visibly bears its weight and the chain drapes; not overhead. The water falls away and neither attack mark remains, no red circles or newly added creature.',
'AT160-3_m1': 'Only last tell rim tick. Preserve image-1 floor, framing, body location and original ordinary back sack. Put ONE swollen patterned blast bulb on the floor at the EXACT center of the prior burst ring/bright center in image 1, screen-right, separated from the body. Hold a raised open shielding hand over her eyes, not holding a second bulb. No outlined ring or burst in this clean body key.',
'AT160-3_m3': 'Only recovery after the blast. Leave the prior blast site empty of intact bulbs; subtle settled residue only. Both empty hands bundle slack front straps, not another sack or bulb. Keep the ordinary back sack and whole cap body. No fire or ring is active.',
'AT162-3_m1': 'Only final tell. The Ferryman remains on the left with the pole and ordinary small body jars. Move the ONE tall gold-hooped attack cage from beside him to exactly the center of the pale marked ring visible in image 1, right of center. Ground its base on that floor point, no double or cage on the back. Do not recreate the old marked floor ring in this key.',
'AT162-3_m2': 'Only strike. At the EXACT same center of the former ring in image 1, right of center, break the one planted gold-hooped cage into visible short hoops and separated lid, with one close local burst plume of non-crimson marsh gas and pieces. No intact attack cage anywhere, especially not on the Ferryman; ordinary small body jars and pole remain. No danger ring overlay in this clean key.',
'AT162-3_m3': 'Only recovery. Ferryman remains on left, lowering pole ready. At the exact center of the former ring in image 1, right of center, retain a small localized pile of clearly broken loose cage hoops and lids on the ground, no intact attack cage. Ordinary body jars stay. No burst or ring still active.',
'AT163-3_m3': 'Only recovery. The single chest rests ON and directly contacts the rear saddle deck, supported from below, not carried outward. Drape slack chains in a U curve above the saddle; link visibly to its proper harness. Toad sinks into a stable crouch and looks forward along its old heading. No danger cone. No prop removed except the mark.',
'AT167-3_m2': 'Only strike. Rotate the whole two-runner sled and chest deck sideways out across the rear/left cone footprint; both wolves keep their forward pull down-right on the original bearing, traces remain joined to the harness and are visibly out of line with the diagonal runner axes. Rider keeps one ice axe quietly aboard, not the sweeping part. No coins or diagram cone in this key.',
'AT167-3_m3': 'Only recovery. Square the runners and chest deck back to the two taut connected forward wolf traces. One ice axe stays aboard. Show a small bounded arc of distinct new coins actively dropping from the rear chest just into the adjacent snow; no stationary old pile or repeat ghost. Same camera, rider, two wolves and floor; no danger cone.',
}

def unique(paths):
    paths=list(paths)
    assert len(paths)==1,paths
    return paths[0]

def old_clean(pic):
    return unique(G5.glob(f'Rouge lite Game - Round 5 {pic} - Clean - *.webp'))

def resolve(ref):
    if ref == 'EN48-1 cut-out (LR104: the Round 6 take, tile `EN109-1`, once it has passed)':
        return R/'clean/EN109-1_t2.webp' # lead released the better closed t2
    if m := re.fullmatch(r'(AT\d+-\d+) (m\d+)_t2 clean', ref):
        return old_clean(f'{m[1]}_{m[2]} take 2')
    if m := re.fullmatch(r'(AT\d+-\d+) (m\d+) clean(?: original)?(?: \(.*\))?',ref):
        return old_clean(f'{m[1]}_{m[2]}')
    if m := re.fullmatch(r'(EN\d+-\d+) cut-out',ref):
        png=W/f'r5/refs/cut3/{m[1]}.png'
        return png if png.is_file() else old_clean(m[1])
    if m := re.fullmatch(r'(LA\d+) floor',ref):
        return W/f'r3/refs/{m[1]}_pick.jpg'
    raise ValueError(f'Cannot resolve exact pass-in {ref!r}')

def job(e,pic):
    refs=[resolve(ref) for ref in e['pass_in']]
    assert len(refs)<=5 and all(x.is_file() for x in refs), refs
    p=R/f'prompts/{pic}_t1.txt'
    text = '\n'.join([
        f'Paint one isolated widescreen game pose key from the supplied individual pictures, {e["name"]}. No labels, title, border, keyline panel or collage.',
        'Exact input order: '+'; '.join(f'image {i}: '+('EN109-1 take 2, the retained Drowned Bell-Captain body and hooked green ship lantern' if '`EN109-1`' in ref else ref) for i,ref in enumerate(e['pass_in'],1)),
        KEY[pic],
        'Keep from the entry: '+e['keep'],
        'Opaque 16:9. Use the matching existing fixed three-quarter game camera, same screen placement, size, floor, rock and floor feature registration, crop, brushed-ink rendering and light. Keep all specified gear, no knight, no extra creature or projectile. The body and harmless props carry no #CD2449 or #E63962.',
    ])
    if not (R/f'gen/{pic}_t1.png').is_file():
        p.write_text(text+'\n')
    return dict(pic=pic,take=1,prompt_file=str(p.relative_to(W)),filename=f'r6/gen/{pic}_t1',images=list(map(str,refs)),aspect_ratio='16:9',background='opaque')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('sheets',nargs='+')
    for sheet in p.parse_args().sheets:
        jobs=[]
        for tile,spec in SPEC.items():
            if spec['sheet']!=sheet or (spec['after'] and tile!='AT125-2'):
                continue
            for s in spec['entries']:
                if s['draw']:
                    e=E[s['idx']]
                    assert e['new']==tile and len(s['draw'])==e['pictures'],(e,s)
                    jobs.extend(job(e,pic) for pic in s['draw'])
        assert jobs,sheet
        (R/f'jobs/hb_{sheet}_t1.json').write_text(json.dumps(jobs,indent=2)+'\n')
