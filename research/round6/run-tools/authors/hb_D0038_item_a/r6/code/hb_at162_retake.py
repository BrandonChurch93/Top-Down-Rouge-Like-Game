"""Stage only the desk-authorized t2 for the three AT162-3 pictures."""
import json
import sys

from hb_strip_jobs import R, W
from hb_strip_geometry import cage_t2

if '--record' in sys.argv:
    path=R/'tests/AT162-3.json'
    t=json.loads(path.read_text())
    t['priorTakes']=t.get('priorTakes',t['entries'])
    t['entries']=[dict(t['priorTakes'][0],pics=[f'AT162-3_m{k}_t2' for k in (1,2,3)],code=cage_t2(),
        note='MEASURED t2 on the same anchor. m3 no longer shows an intact cage. Author sees a second tall intact gold cage on the Ferryman in m1; do not assume the count passed. Desk to tick the independent count. No t3.')]
    path.write_text(json.dumps(t,indent=2)+'\n')
    path=R/'notes/AT162.json'
    notes=json.loads(path.read_text())
    notes['tiles']['AT162-3']['retake']='Desk entry #1: one t2 aimed to lock cage/strike/debris to floor center and clear the duplicate in recovery. Both sets kept.'
    path.write_text(json.dumps(notes,indent=2)+'\n')
    sys.exit(0)

prior = json.loads((R/'jobs/hb_AT162_t1.json').read_text())
keys = {
    'AT162-3_m1': 'Cage upright: put its bottom floor contact point at that exact anchor; its lit hoops and lid project upward from the point, not downward. Exactly one tall metal attack cage, separated from the Ferryman.',
    'AT162-3_m2': 'Strike: the expanding marsh-gas cloud has its foot and brightest origin precisely at the locked floor anchor; low short cage fragments and the detached lid scatter around that point only. The force and cloud rise from the point. No intact cage appears in any part of the frame, including behind either shoulder or on the back.',
    'AT162-3_m3': 'Recovery: the short bent hoops and separate lid lie flat in a compact pile whose center is exactly the locked floor anchor. No glow, standing hoop stack, tall tube, or intact attack cage anywhere. The lowered pole stays, and so do small ordinary ceramic body jars; no jar resembles a large cage. Make his back plainly a ragged uninterrupted coat with no brass apparatus.',
}
jobs = []
for j in prior:
    pic=j['pic']
    if pic not in keys:
        continue
    new = dict(j,take=2,prompt_file=f'r6/prompts/{pic}_t2.txt',filename=f'r6/gen/{pic}_t2')
    p = W/new['prompt_file']
    if not (W/(new['filename']+'.png')).is_file():
        p.write_text(f'''Paint just this single opaque 16:9 game still: Marsh-Gas Ferryman, stronger, Great Barrel. Image 1 is the exact anchor; image 2 is the exact EN66-3 body and ordinary jar reference. Keep image 1's floor, camera, composition and landmarks pixel-stable: tree at upper left, abbey arches upper right, left foreground mossy ruins, bottom right wooden boardwalk. The Ferryman stays on the left with his long pole and small ordinary jars.\nLOCKED FLOOR ANCHOR: use the geometric CENTER OF THE ORIGINAL BIG PINK ELLIPSE on the floor in image 1, neither rim nor its brightest right edge. The floor-contact pixel is horizontally 64% from the left edge and vertically 53% from the TOP edge (for a 1600×900 view use x=1024 y=477). Locate this center BEFORE removing the ellipse. Preserve that exact point. Do not put the contact point lower just to show more prop above it. No pink ellipse or drawn dot remains in the delivered body key.\n{keys[pic]}\nTransparent gas only where described, never a mark, no #CD2449 or #E63962 on any body or prop. Same hand-painted medieval game lighting, clear contours and textures as image 1. No knight, no writing, no labels, one picture only.\n''')
    jobs.append(new)
assert len(jobs)==3
(R/'jobs/hb_AT162_t2.json').write_text(json.dumps(jobs,indent=2)+'\n')
