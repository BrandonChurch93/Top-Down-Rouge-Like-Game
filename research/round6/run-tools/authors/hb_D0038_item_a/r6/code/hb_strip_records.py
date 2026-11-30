"""Write first-draw notes, preserving old moments and explicitly pending overlays."""
import argparse
import json
import re

from hb_strip_jobs import E,SPEC,KEY,W,R,G

ELITE_PHASE = {
    'AT20-1': ['Tell 0.90 s','Strike 0.20 s, harmless','Recovery 0.45 s'],
    'AT20-2': ['Tell 0.95 s','Strike 0.16 s','Recovery 0.78 s'],
    'AT20-3': ['Tell 1.15 s, harmless','Strike 0.20 s, arrival','Recovery 0.50 s'],
    'AT20-4': ['Tell 0.85 s','Strike 0.22 s','Recovery 0.58 s'],
}
TIMES = {
    'AT30-2': ['Tell 0.90 s','Stake life up to 4.0 s','Opening 1.40 s - key 1/2','Opening 1.40 s - key 2/2'],
    'AT32-2': ['Tell 0.90 s per lane','Strike 0.30 s, third lunge','Opening 1.00 s'],
    'AT35-2': ['Tell 0.90 s per lane','Strike 0.30 s, third lunge','Opening 1.00 s'],
    'AT51-1': ['Tell 1.30 s','Strike up to 0.65 s, terminal','Recovery 0.86 s'],
    'AT52-1': ['Tell 1.30 s','Strike up to 0.50 s','Recovery 0.85 s, plain'],
    'AT53-3': ['Tell 1.03 s','Strike 0.65 s - S1 at 0.00 to 0.25 s','Strike 0.65 s - S3 at 0.40 to 0.52 s','Recovery 0.72 s'],
    'AT53-4': ['Tell 1.35 s','Strike up to 0.90 s','Recovery 0.75 s'],
    'AT70-3': ['Tell 2.40 s, final 0.80 s rim tick','Strike 0.20 s','Opening 1.80 s, no separate recovery'],
    'AT72-3': ['Tell 2.40 s, final 0.80 s rim tick','Strike 0.20 s','Opening 1.80 s, no separate recovery'],
    'AT73-3': ['Tell 0.90 s','Strike 0.30 s','Recovery 0.50 s'],
    'AT77-3': ['Tell 0.90 s','Strike 0.30 s','Recovery 0.50 s'],
}
INSERT = {'AT123-1': {'1a': ('Strike: First pounce impact','Strike 0.30 s, first lunge'), '1b': ('Strike: Banked second impact','Strike 0.30 s, second lunge')},
          'AT126-1': {'1a': ('Strike: First zigzag impact','Strike 0.30 s, first lunge'), '1b': ('Strike: Canted second impact','Strike 0.30 s, second lunge')},
          'AT141-1': {'1a': ('Strike: Back hoof kicks, crown leads','Strike 0.00 s, opening key')}}
NEW_NAME = {
    'AT112-2_m6': 'S2: Falchion arcs inside the cone', 'AT112-2_m8': 'S4: Blade overshoots low past knee', 'AT112-2_m9': 'R1: Low blade, shield open',
    'AT112-3_m11':'R3: Run stance, chains at waist', 'AT112-4_m7':'S3: Collars start their return', 'AT121-1_m4':'Reaction: Knee down, two severed stakes stand',
    'AT126-1_m3':'Recovery: Coil squashes at third stop', 'AT141-1_m3':'Recovery: Poleaxe returns across chest', 'AT142-1_m3':'Recovery: Two hands return axe across chest',
    'AT143-2_m4':'Recovery: Free hand opens, anchor settles', 'AT160-3_m1':'Tell: Placed bulb swells at the last rim tick', 'AT160-3_m3':'Opening: Empty hands gather slack straps',
    'AT162-3_m1':'Tell: Cage planted on the locked spot', 'AT162-3_m2':'Strike: Cage bursts on the locked spot', 'AT162-3_m3':'Opening: Loose hoops stay as the pole lowers',
    'AT163-3_m3':'Recovery: Chest seated, chains slack', 'AT167-3_m2':'Strike: Sled runners slew across rear cone', 'AT167-3_m3':'Recovery: Runners square up, coins spill',
}
REVIEW = {
    'AT112-2': ['in m6 the blade lies inside the cone\'s outline','in m8 and m9 the blade tip is on the cone side of the body\'s centre line','in none of m6, m8, m9 is the blade raised above the belt'],
    'AT112-3': ['the chain fist is below the shoulder line','zero spawn circles in the picture','three hounds, standing'],
    'AT112-4': ["every collar is on the lane side of the body and beyond half the lane's length from his boots"],
    'AT121-1': [],
    'AT123-1': ['moments 2, 3 and 4 show the body on three different lanes, in order, and that 2 and 3 differ from the old m2'],
    'AT126-1': {2: ['moments 2, 3 and 4 show the body on three different lanes, in order, and that 2 and 3 differ from the old m2'], 3: ['a reviewer shown m2 and m3 without labels says which is the recovery']},
    'AT141-1': {1: ['new key has a kicking rear hoof and lowered advancing crown; m2 has a raised crown and remains at the terminal tips'], 2: ['both hands hold across the chest, and neither axe head nor hands are wound back']},
    'AT142-1': ['Count exactly two gloves and two arms.','the rear hoof clear of the split and the shaft across the chest; mark remains off'],
    'AT143-2': ['open hand, dropped elbow, seated anchor on shoulder, and both attack marks off'],
    'AT160-3': ['Count one placed blast bulb at tell, zero intact placed bulbs after the burst, and no bulb in either hand in recovery.'],
    'AT162-3': ['Count one attack cage in m1 and zero intact attack cages in m2/m3; ordinary body jars and the pole stay.'],
    'AT163-3': ['chest contacts the rear saddle, the chain is no longer a straight stretched line, and the rear danger cone has cleared'],
    'AT167-3': ['Compare sled runner axis against the wolf-team traces: different at strike, aligned again in recovery.','Count one axe, two wolves, traces connected, and a bounded fresh spray visibly leaving the rear chest only in recovery.'],
}
EXTRAS = {'AT112-3':['three EN1-2 Gargoyle Hounds'],'AT112-4':['three spiked collars, on their chain links'],
          'AT142-1':['two harmless Dire Wolves'],'AT160-3':['one placed blast bulb at tell; ordinary back sack'],
          'AT162-3':['one attack cage at tell; cage fragments afterward; ordinary body jars'],
          'AT163-3':['saddle sea-chest'],'AT167-3':['two wolves pulling one sled','coins dropping from the rear chest in recovery']}

def caption(old,k):
    for line in (G/'research/round6/caption-times.md').read_text().splitlines():
        if line.startswith(f'| {old} | m{k} |'):
            return line.split('|')[5].strip()
    if old in ELITE_PHASE:
        i,j,total = (0,k,4) if k<=4 else (1,k-4,4) if k<=8 else (2,k-8,3)
        return f'{ELITE_PHASE[old][i]} - key {j}/{total}'
    return TIMES[old][k-1]

def write_sheet(sheet,geometry):
    jobs=json.loads((R/f'jobs/hb_{sheet}_t1.json').read_text())
    present={j['pic'] for j in jobs if (R/f'clean/{j["pic"]}_t1.webp').is_file()}
    assert len(present)==len(jobs), f'Not clean: {sorted({j["pic"] for j in jobs}-present)}'
    notes=dict(sheet=sheet,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn=[],tiles={})
    if sheet=='AT141':
        notes['planGaps'].append('AT141-1: references/ROUND6-strips-AT30-AT69.md, AT141-1, names a code plate in Test that no entry orders. Lead authorized AT141-1_plate1 as a test companion using the W1 card numbers, after lay6.py arrives.')
    if sheet=='AT160':
        notes['planGaps'].append('AT160-3: references/ROUND6-strips-AT70-AT92.md, AT160-3, refers to a mark plate in Test without naming or ordering it.')
        notes['workingPicks'].append('AT160-3: Lead approved using the kept AT70-3 m2 ring for the bulb-center comparison on the same floor and camera. Report image-space distance and elliptical ring radii, no invented tolerance.')
    for j in jobs:
        notes['passedIn'].append(j['pic']+': '+' | '.join(str(W/p).removeprefix(str(W)+'/') for p in j['images']))
    for tile, spec in SPEC.items():
        if spec['sheet']!=sheet or spec['after']:
            continue
        old_id=spec['follows5']
        old=json.loads((W/f'r5/notes/{old_id.split("-")[0]}.json').read_text())['tiles'][old_id]
        if old_id not in TIMES and old_id not in ELITE_PHASE:
            continue
        changes=[]; tests=[]; extras=[]; captions=[]
        if tile=='AT141-1':
            extras.append(dict(pic='AT141-1_plate1',what='W1 Antler Rush full live front at 0.00 s and terminal raised tips showing the dry notch',status='pending lay6.py'))
        for s in spec['entries']:
            e=E[s['idx']]
            changes.append(e['change'])
            if s['way']=='by code' and 'plate' in e['change'].split(':',1)[0].lower():
                extras.append(dict(pic=f'{tile}_plate1',what=e['change'].split('Moments')[0],status='pending'))
            if 'Added caption under the strip:' in e['change']:
                captions.append(e['change'].split('Added caption under the strip:',1)[1].strip().strip("'."))
            pics=[f'{pic}_t1' for pic in s['draw'] if pic in present]
            if pics:
                reviewer=REVIEW[tile]
                if isinstance(reviewer,dict): reviewer=reviewer[s['n']]
                key=f'{tile}:{s["n"]}'
                code=geometry.get(key,[])
                pending = {'AT141-1:1':'Separate test companion AT141-1_plate1 authorized by lead; waits on lay6.py.',
                           'AT160-3:1':'Comparison uses AT70-3 m2 clean anchor ring by lead working pick.',
                           'AT162-3:1':'Floor-anchor readings are based on displayed source-scale coordinates.'}
                tests.append(dict(n=s['n'],follows=e['follows'],way=s['way'],pics=pics,code=code,reviewer=reviewer,build=[],note=pending.get(key,'')))
        if tests:
            (R/f'tests/{tile}.json').write_text(json.dumps(dict(tile=tile,by='horse_builder_b',entries=tests),indent=2)+'\n')
        moments=[]
        for m in old['moments']:
            k=m['k']; pic=f'{tile}_m{k}'
            tm=caption(old_id,k)
            if (tile=='AT112-1' and k>=3) or (tile=='AT112-4' and k<=6):
                tm += '; mark not to scale, see plate'
            if pic in present:
                way='edit' if tile=='AT121-1' else 'draw again'
                moments.append(dict(k=str(k),name=NEW_NAME.get(pic,m['name']),time=tm,show=pic,**{'from':way}))
            else:
                pending=pic+'_c' in spec['code'] and not extras
                moments.append(dict(k=str(k),name=m['name'],time=tm,show=f'r5:{old_id}_m{k}',**{'from':'kept pending by-code overlay' if pending else 'kept'}))
            for ki,(name,time) in INSERT.get(tile,{}).items():
                if ki[:-1]==str(k) and f'{tile}_m{ki}' in present:
                    moments.append(dict(k=ki,name=name,time=time,show=f'{tile}_m{ki}',**{'from':'new moment'}))
        notes['tiles'][tile]=dict(kind='strip',name=old['name'],follows=old_id,card=old['card'],sizeClass=old['sizeClass'],lengthL=old['lengthL'],moments=moments,extra=extras,visibleExtras=EXTRAS.get(tile,[]),change=' '.join(changes),restsOn=[],captions=captions)
    (R/f'notes/{sheet}.json').write_text(json.dumps(notes,indent=2)+'\n')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('sheets',nargs='+')
    p.add_argument('--geometry',default=str(R/'log/hb_strip_geometry_t1.json'))
    a=p.parse_args()
    from pathlib import Path
    geom=json.loads(Path(a.geometry).read_text()) if Path(a.geometry).is_file() else {}
    for sheet in a.sheets:
        write_sheet(sheet,geom)
