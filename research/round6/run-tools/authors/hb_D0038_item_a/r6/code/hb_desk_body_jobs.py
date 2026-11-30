"""Exact desk-closed inputs, one staged generation job per named body picture."""
import argparse,json
from hb_landed_draw import E,R,SPEC,W,landed,old_clean

PASSES={
 'EN118-1':2,'EN119-1':2,'EN121-1':1,'EN123-1':1,
 'EN125-1':2,'EN125-2':2,'EN125-3':2,
}

SPECS={
 'AT161-1_m1a': (('AT71-1_m1','AT71-1_m2 take 2','desk:EN118-1'), 'First dive, at 1.20 s, feet punching into arm one, opposite bank from the retained second bearing. First arm heads toward the up-right part of the X, before the owl banks toward the second, southeast arm shown in image 2. The planted claws and small distinct shadow align on arm one, with tail straight and tucked. Copy the exact chosen owl anatomy from image 3: four separate eyes, both talon guards, and ONE black split-ended deadfall securely clasped by both talons, left grip and right grip clearly identifiable. No hazard mark on the body key.'),
 'AT161-1_m2': (('AT71-1_m1','desk:EN118-1'), 'Second low dive at the established southeast endpoint in the right half of the clearing, not the first arm. Four eyes, both talon guards and ONE exact black split-ended deadfall remain; both talons clearly have their same left and right grip. Both wings carry the low swoop, with the ground contact shadow offset appropriately. The accepted second bearing points down-right to the same corrected perch. Do not paint any mark, ray or ground lane.'),
 'AT161-1_m3': (('AT71-1_m1','desk:EN118-1'), 'Only recovery perch, planted at the same far southeast end of the second arm on the right of the clearing, not the start. Owl steadies, wings settling and partially folded, four eyes, both visible talon guards and both talons still holding SAME one black fork-ended deadfall over the floor at their same left and right grip. Full subject in view; no other body or floor graphic.'),
 'AT163-1_m1a': (('AT73-1_m1','AT73-1_m2','desk:EN119-1'), 'Only the first S4 strike at 1.20 s. Read the first branch of the cross from image 1; start just inside its SW-to-NE arm in correct northeast heading. Needle leading on its first axis, body aligned with it, low ground shadow retained below. Do not pose the old second lower-right strike of image 2. Follow image 3 for all anatomy, parts and colour, keeping both pairs of wings identifiable as they stream rather than inventing another pair. Keep the camera, mire terrain and center fixed. No ground marks or red on the body.'),
 'AT165-1_m1a': (('AT75-1_m1','AT75-1_m2','desk:EN121-1'), 'Only the first S4 strike at 1.20 s. One Great Roc flies low and fast heading up-right toward the opposite end of the FIRST branch of image 1, wings and leading talons sweeping down that straight diagonal before banking toward image 2’s later lower-right endpoint. Same one branch securely gripped, with contact visible under the talons; same body and parts as exact image 3. Sharp low flight, small shadow below, same old LA4 ground and camera. No second bearing in this pose and no painted arrows or ground marks.'),
 'AT167-1_m1a': (('AT77-1_m1','AT77-1_m2','desk:EN123-1'), 'Only the first S4 strike at 1.20 s: from the lower left to the far upper right along the first arm in image 1, one Crag Wyvern Matriarch flies low, braking with its wide wing flare and claws raking forward along the first heading as it nears the far wall. It has not turned into image 2’s lower-right second arm. Copy body parts, webbing tip geometry, markings and carry shape from image 3. Snow and camera locked, small contact shadow, full subject inside frame. No painted lane graphics and no extra actor.'),
 'AT169-1_m1': (('AT79-1_m3','desk:EN125-1','r6:FX11-4_c','r6:FX11-5_c'), 'First tell 1.0 s on LA6. One Ember Wyrm only, body parts and pale chain collars as in image 2. Climb steeply at the southwest start, body and all claws plainly airborne up from one small bounded contact shadow on the LA6 floor. Twin horns remain individually traceable and not merged; tail opposed to the lift. Crop and floor registers and border colours/texture match image 1 exactly. The two mark references are solely for later code overlays: DO NOT paint arrows or any ground hazard.'),
 'AT169-1_m2': (('AT79-1_m3','desk:EN125-1','r6:FX11-4_c','r6:FX11-5_c'), 'Second dive only, 0.55 s on LA6. The same two-horned Wyrm is unmistakably suspended just above the ground in a low raking dive from northwest toward the southeast perch in image 1. Tail and swept-back wings trail the flight; claws forward and raking low, orange chest furnace only, no red danger on body. Exactly retain the zoom, all outer border floor pixels, perspective and stone texture of image 1; do not redraw the walls or rocks. References 3 and 4 tell the later coded marks their style; no floor chevrons, marks or lines in this draw.'),
 'AT169-1_m1a': (('AT79-1_m3','closed:AT169-1_m1','desk:EN125-1','r6:FX11-4_c','r6:FX11-5_c'), 'The first low raking dive, from the southwest start to the northeast arm. Keep the same parts from image 3 and same 16:9 camera, outer frame, floor and border pixels as image 1. Distinct from the high climb in image 2: hold the body and both feet airborne in a shallow dive, wings swept back, claws raking forward, twin horns and orange chest furnace visible. Close small shadow immediately below. Do not paint any lane, outline or chevrons: they are laid after this body is reviewed.'),
 'AT169-2_m2': (('clean:AT169-2_m1_t2','desk:EN125-2'), 'Only the Muster Line strike pose, same Marshal, size, place on floor and camera as image 1. He brings his greatsword STRAIGHT DOWN in front of his chest with one hand, and visibly holds the one burning banner firmly in his OFF hand. Show actual fingers gripping the banner shaft and the cloth and its amber-to-orange flames leaning forward along the march. The crown-helm, mantle, boots, black armour and all attached parts match the closed better floor/body anchor image 1 and the approved stronger cut-out image 2. No rider, guard, ghosts, lane, arrow or warning effects. Remove the old floor hazard remnant from this fresh body key.'),
 'AT169-3_m1': (('AT79-3_m2','desk:EN125-3','r6:FX12-1_m1_c'), 'Only tell 0.90 s. The Ashen Tithe-Rider has EXACTLY TWO arms: left hand grips the tight reins; right hand draws the long chain or long catch-pole. No third hip appendage and no small hand-hook anywhere. The same Hellhound swerves, front paws planted outward, as his ONE iron strongbox slews wide to the rear at full chain stretch. Exact image 2 governs rider, hound, two rows of spikes, gear and armour. No strike sparks, red glyph, cone or path; image 3 is geometry for later code only. Lock the LA6 floor, camera, zoom and outer border pixels to image 1.'),
 'AT169-3_m3': (('AT79-3_m2','desk:EN125-3','r6:FX12-1_m1_c'), 'Only 0.50 s recovery, same camera, zoom, full outer border and LA6 floor as image 1. Explicitly different hound bounding silhouette: stretch the Hellhound in a fresh spring, both rear legs compress then sweep rearward and forepaws reach front as the head and back rise; it is not a frozen copy of image 1. Two arms only on rider; catch-pole slung plainly on the shoulder, no small hand-hook anywhere. One upright chained iron strongbox thumps onto the saddle deck and scatters exactly FIVE separate readable small gold coins into the air just behind. No coins elsewhere, no red mark, chevrons or strike glitter. Image 2 governs the body, spikes and attached parts, image 3 is for other code and must not be drawn here.'),
}

def write(pic,take,refs,action):
    key=f'{pic}_t{take}';assert len(refs)<=5 and all(p.is_file() for p in refs)
    assert not (R/f'gen/{key}.png').exists()
    tile=pic.split('_')[0]; sp=SPEC[tile];entry=next(e for e in sp['entries'] if pic in e['draw']);name=E[entry['idx']]['name']
    prompt=R/f'prompts/{key}.txt'
    prompt.write_text(f'One opaque 16:9, painterly, fixed three-quarter view action-key picture. Subject: {name}.\n'+action+
                      '\nKeep one subject only, no knight, no title, no text, no panel or border. No #CD2449 or #E63962 on any body, equipment or graphic.\n')
    return dict(pic=pic,take=take,prompt_file=str(prompt.relative_to(W)),filename=f'r6/gen/{key}',
                aspect_ratio='16:9',images=list(map(str,refs)),background='opaque')

def ref(code,closed_wyrm):
    if code.startswith('desk:'):
        base=code[5:];t=PASSES[base];assert t,base
        return R/f'clean/{base}_t{t}.webp'
    if code.startswith('r6:'):return landed(code[3:])
    if code.startswith('clean:'):return R/f'clean/{code[6:]}.webp'
    if code.startswith('closed:'):assert closed_wyrm in (1,2);return R/f'clean/{code[7:]}_t{closed_wyrm}.webp'
    return old_clean(code)

def run(pack,pics,retake,closed_wyrm):
    if retake=='AT161':
        jobs=[write('AT161-1_m1a',2,[R/'clean/AT161-1_m1a_t1.webp',R/'clean/EN118-1_t2.webp'],
          'Precision edit the accepted body and camera in image 1, leaving the owl anatomy, four eyes, two talon guards, securely carried black fork-ended branch and the small physical shadow all unchanged. Remove the entire big pale gold glowing X: both diagonal bars, luminous outlines, every chevron and arrowhead plus any ghost streak in those exact marked floor areas. Paint back only natural ordinary LA2 dirt and moss with the same perspective and texture inside those old graphic areas. Never replicate the X or leave any geometric lines on the floor. Preserve the pose and the first-diagonal NWward wing, claws and their shadow exactly as they are. No new mark, lane, extra creature or ornament. Same original canvas and floor framing.')]
    elif retake=='AT168':
        j=json.loads((R/'jobs/hb_third_AT168_t1.json').read_text())[0];assert j['pic']=='AT168-1_m1a'
        # The desk's only fault was border drift. Reuse exact entry-named
        # inputs; image 1, not any generated reinterpretation, is the canvas.
        text=('Precision edit ORIGINAL image 1 on its exact full-width 16:9 pixel canvas. Preserve every floor, rock, wall, ember, paving, banner, light and border pixel OUTSIDE the two small central subject/lane areas. '
              'Do not redraw, shift, regrade, touch up, soften, zoom, crop or restyle the edges. Work only in the middle strip across the original two subject footprints. Remove the painted lane and old standing subject from image 1 on the left; '
              'place the single stronger Basalt Behemoth from image 3 at the RIGHT end of that horizontal lane, heavy ash-skidding stride with the same chain-bound DOUBLE basalt column thrust forward to the right, as the run ends at up to 2.10 seconds. '
              'The image 2 diagonal is later. The image 4 mark and all warning lanes are separate code, not painted here. Preserve all central non-danger floor where possible. This pass changes only the documented floor-lock fault, not the already readable plain right-driving body pose.')
        from pathlib import Path
        jobs=[write(j['pic'],2,[Path(s) for s in j['images']],text)]
    else:jobs=[write(p,1,[ref(r,closed_wyrm) for r in SPECS[p][0]],SPECS[p][1]) for p in pics]
    (R/f'jobs/{pack}.json').write_text(json.dumps(jobs,indent=2)+'\n');print(' '.join(f'{j["pic"]}_t{j["take"]}' for j in jobs))

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('pack');a.add_argument('pics',nargs='*');a.add_argument('--retake',choices=('AT161','AT168'));a.add_argument('--closed-wyrm',type=int,choices=(1,2));o=a.parse_args();run(o.pack,o.pics,o.retake,o.closed_wyrm)
