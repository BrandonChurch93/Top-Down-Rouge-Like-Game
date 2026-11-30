"""Record AT125-2 lantern firsts without silently choosing between the two m3 entries."""
import json

from hb_strip_jobs import W,R,E,SPEC

T='AT125-2'
F='AT34-2'
REST='EN109-1 take 2, the better take, shown with its fault (grey 0.318 under 0.40, camouflage 13.5% over 10%, hook 2.156 L under 2.20 L)'
PICS=[T+'_m3_t1',T+'_m4_t1']
STRIP=[('Tell: Guards are called to one bank','1.20 s plus first-loop extension','r5:AT34-2_m1','kept'),
       ('Transfer: Empty bank becomes approachable','2.00 s neutral clapper window begins','r5:AT34-2_m2_t2','kept, approach mark pending'),
       ('Counter: Empty-bank clapper twists','Hit during 2.00 s neutral window','AT125-2_m3','drawn again; approach mark pending'),
       ('Reaction: Captain folds onto the planted hook','2.00 s earned opening','AT125-2_m4','drawn again')]

def write():
    spec=SPEC[T]['entries']
    draw=E[spec[1]['idx']]
    code=E[spec[0]['idx']]
    assert all((R/f'clean/{pic}.webp').is_file() for pic in PICS)
    p=R/'notes/AT125.json'
    data=json.loads(p.read_text())
    jobs=json.loads((R/'jobs/hb_AT125_t1.json').read_text())
    data['passedIn'][T]=[str(x).removeprefix(str(W)+'/') for x in jobs[0]['images']]
    old=json.loads((W/'r5/notes/AT34.json').read_text())['tiles'][F]
    data['tiles'][T]=dict(kind='strip',name=draw['name'],follows=F,card=old['card'],sizeClass=old['sizeClass'],lengthL=old['lengthL'],
            moments=[dict(k=str(k),name=name,time=time,show=show,**{'from':src}) for k,(name,time,show,src) in enumerate(STRIP,1)],
            extra=[],visibleExtras=['Two existing Bog Drowned guards (EN14-1) on the right bank','Two neutral bell stands'],
            change=code['change']+' '+draw['change'],restsOn=[REST])
    gap='AT125-2: references/ROUND6-strips-AT30-AT69.md, AT125-2 entries 1–2 both replace m3. Entry 1 names the old m3_t2 for the approach overlay; entry 2 redraws m3 to restore the hook lantern. The new body key is delivered separately and awaits a mark-layer ruling; neither published draft should silently displace the other.'
    if gap not in data['planGaps']: data['planGaps'].append(gap)
    p.write_text(json.dumps(data,indent=2)+'\n')

    tpath=R/f'tests/{T}.json'
    t=json.loads(tpath.read_text()) if tpath.exists() else dict(tile=T,by='horse_builder_b',entries=[])
    t['entries']=[q for q in t['entries'] if q['n']!=2]+[dict(n=2,follows=draw['follows'],way=draw['action'],pics=PICS,code=[],
        reviewer=['Compare all four body keys: same visibly green caged ship lantern attached to the held boathook; never a separate floating light.'],build=[],
        note=REST+'. Generated keys reviewed separately from the neutral approach mark.')]
    tpath.write_text(json.dumps(t,indent=2)+'\n')

if __name__=='__main__': write()
