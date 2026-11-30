"""Authorized #2 blind-order repairs; leave warning, third hit and recovery alone."""
import argparse,json
from pathlib import Path
import numpy as np
from PIL import Image
from hb_landed_draw import R,W,E,SPEC
from hb_landed_records import danger_px,read,strip_border,frame

FIX={
'AT123-1_m1a':'FIRST POUNCE IMPACT, not an approach or idle. From the left-origin crouch in image 1, lunge diagonally toward the first upper-right corner of the chain. Front paws and chest THROW into the first upper-right landing together, muzzle forward and upper-right, rear paws still off the floor, backline visibly stretched with force. Contact point at about 65% of frame width, 40% of height. Do not turn down-left already or look like the final image 2. Do not use any braking pose or long dust wake.',
'AT123-1_m1b':'SECOND POUNCE IMPACT, after the first upper-right landing. The middle segment cuts back diagonally down-left from the first turn. Put the first arriving near forepaw about 43% of width and 65% of height, with the muzzle and chest pointing sharply down-left, not right. Clearly airborne hindquarters and tail whip upper right opposite that turn: cant shoulders and hips unmistakably across the old bearing. Do not slide flat or sit to brake. This is an active leap into the second corner, not image 2’s third strike and not a recovery.',
'AT126-1_m1a':'FIRST POUNCE IMPACT into the near right bend, about 63% of the frame width and 51% of its height. The heavy head and open toothed mouth clearly dive down-right into their contact, neck thrown forward and downward, back stretched in one active bulge, trailing tapered tail suspended upper-left behind it. Show the maw grazing wet soil, not an upright stationary ring or poised coil. This is an explosive uncoiling attack. The next turn is not shown. Remove all previous pale/red lines.',
'AT126-1_m1b':'SECOND POUNCE IMPACT after the first right bend. The middle segment turns back diagonally down-left; put the open maw impacting at about 32% of frame width and 65% of height, unmistakably pointing down-left, with all of the gilded barrel visibly canted and the tail stretched rightward and slightly up from the bank. Different from the upright idle coil and different from the final lower-right strike. The body is stretched by momentum, not a compact ring or asymmetric resting loop. No line or trail on the floor.'}

def stage(tile):
    sheet=tile.split('-')[0];q=read(R/f'jobs/hb_{sheet}_t1.json',[]); jobs=[]
    for j in q:
        pic=j['pic'];
        if not pic.startswith(tile+'_') or pic not in FIX:continue
        key=pic+'_t2';assert not (R/f'gen/{key}.png').exists()
        f=R/f'prompts/{key}.txt';f.write_text('One opaque 16:9 game action picture. Inputs: (1) exact Round 5 initial warning and locked camera/floor, (2) exact Round 5 third strike and endpoints, (3) exact body authority. Only paint the one specified moment and one subject.\n'+FIX[pic]+'\nKeep the exact camera, zoom, floor, relative animal size and body colors of these inputs. There are no drawn ground marks, lines, arrows, words or sheet panels; all overlays are applied separately by code. No unlisted extras, no knight, and no #CD2449 or #E63962 on the body.\n')
        jobs.append(dict(j,take=2,filename=f'r6/gen/{key}',prompt_file=str(f.relative_to(W))))
    assert len(jobs)==2
    (R/f'jobs/hb_{tile}_blind_t2.json').write_text(json.dumps(jobs,indent=2)+'\n');print(' '.join(j['pic']+'_t2' for j in jobs))

def record(tile):
    sheet=tile.split('-')[0];jobs=read(R/f'jobs/hb_{tile}_blind_t2.json',[]);p=R/f'tests/{tile}.json';q=read(p,{});row=next(x for x in q['entries'] if x['n']==2);pn=R/f'notes/{sheet}.json';n=read(pn,{})
    reasons={'AT123-1':'Desk blind #2: both additions must read as successive pounces after the tell and before third hit; second t1 was read as a braking skid.',
             'AT126-1':'Desk blind #2: all three swapped the intended first and second impacts; early coil read idle and thin line read setup. #3 recovery passed 3/3, IoU .24, unchanged.'}
    row['note']=reasons[tile]+' One authorized t2 per added key, both t1s preserved. Marks and fixed anchors not regenerated.'
    n['tiles'][tile]['blindRetake']=row['note']
    for j in jobs:
        pic=j['pic']; key=pic+'_t2';f=R/f'clean/{key}.webp';assert f.is_file()
        vals=strip_border(frame(f),frame(j['images'][0]))[1];a=np.asarray(Image.open(f).convert('RGB'));mask=danger_px(a)
        exact=sum(int(np.all(a==rgb,axis=-1).sum()) for rgb in ((205,36,73),(230,57,98)))
        if key not in row['pics']:row['pics'].append(key)
        row['code']=[z for z in row['code'] if z.get('pic')!=key]+[dict(pic=key,what='Full-frame palette diagnostic only; pose sequencing decided by blind Test', tool='r6/code/hb_chain_blind_retake.py',command=f'python3 r6/code/hb_chain_blind_retake.py {tile} --record',value=dict(exact_reserved_px=exact,danger_window_diagnostic_px=int(mask.sum()),border_diagnostic=vals),limit='No exact reserved colors in clean take; check all body pixels visually',**{'pass':exact==0})]
        refs=[str(Path(x).relative_to(W)) for x in j['images']]
        if isinstance(n['passedIn'],dict):n['passedIn'][key]=refs
        else:n['passedIn'].append(key+': '+' | '.join(refs))
    p.write_text(json.dumps(q,indent=2)+'\n');pn.write_text(json.dumps(n,indent=2)+'\n');print(' '.join(j['pic']+'_t2' for j in jobs))

if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('tile',choices=('AT123-1','AT126-1'));a.add_argument('--record',action='store_true');o=a.parse_args();(record if o.record else stage)(o.tile)
