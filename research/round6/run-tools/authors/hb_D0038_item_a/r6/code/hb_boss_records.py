"""Write the notes and measured checks for the first four unblocked boss takes."""
import json
import argparse
from pathlib import Path
import re
import shlex
import subprocess

from hb_boss_geometry import measure

W = Path('/home/user/workspace')
R = W / 'r6'
G = W / 'game'
TOOL = G / 'research/round6/tools'
E = json.loads((G/'references/ROUND6-ENTRIES.json').read_text())
PARAMS = {
    'EN106-1': dict(land=2, px=178, grey=.40, size=1.85, width=1.15, size_class='Boss', change='Repainted the bowstring to meet the drawing hand, lightened bark and hood values, and used amber-brown dart tips.', review=['zero string segment behind the upper arm']),
    'EN106-2': dict(land=2, px=231, grey=.50, camo=10, regular='EN13-3', size=1.60, width=2.40, size_class='Boss', change='Drew an owl boss with moon-pale face disc, broken-horn tufts, bark talon guards, and a deadfall log.', review=['concave face disc with broken-horn tufts, bark talon guards, and clutched deadfall log']),
    'EN108-1': dict(land=3, px=231, camo=10, regular='EN15-3', size=1.60, width=2.40, size_class='Boss', change='Drew a brood-crowned mosquito queen with a lance proboscis, plum-black sac, pale ash wings, and clasped peat.', review=['spiked thorax crown, lance proboscis, and plum-black sac with clasped peat clot']),
    'EN109-1': dict(land=3, px=222, grey=.40, camo=10, size=1.70, width=2.30, size_class='Boss', change='Swapped the pirate hat and separate lamp for an open pot-helm and one raised boathook with a caged green lantern; added pale salt and barnacles.', review=['rusted open helm, single tall curved boathook, and caged green lantern hung well above head']),
}
RETWO = {
    'EN106-1': 'Retake lightens ash bark and lichen. The two visible string runs still form an angle and disappear behind the arm/chest; the string does not meet the fingers.',
    'EN106-2': 'Retake banks the wings and extends the core, with broader pale silver areas. The span was measured diagonally across the projected tip-to-tip axis because of the bank.',
    'EN108-1': 'Retake broadens the ash wings and abdominal sac and separates values from the mire. Both wings sweep left; the projected separation of the tips cannot establish a physical span in this pose.',
    'EN109-1': 'Retake raises the complete green cage above the helmet and lightens salt-crusted coat areas. The measured relative hook height still falls short at the nominal body height.',
}

def rel(path):
    return str(path.relative_to(W)) if isinstance(path,Path) else str(path)

def run(tool, *args):
    command = ['python3',rel(tool),*map(rel,args)]
    r = subprocess.run(command,cwd=W,text=True,capture_output=True)
    if r.returncode not in (0,1) or r.stderr:
        raise RuntimeError(r.stderr or r.stdout)
    return tool, shlex.join(command), r.stdout.strip()

def test(rows,what,run_record,value,limit,passed):
    tool,command,out = run_record
    rows.append(dict(what=what,tool=rel(tool),command=command,value=value,limit=limit,**{'pass':bool(passed)},stdout=out))

def n(regex,txt):
    return float(re.search(regex,txt)[1])

def records(code,p,take):
    e = next(e for e in E if e['new']==code)
    pic = f'{code}_t{take}'
    clean = R/f'clean/{pic}.webp'
    job = json.loads((R/f'jobs/hb_{pic}.json').read_text())[0]
    rows = []
    body = run(TOOL/'body_value.py',clean,W/f'r3/refs/LA{p["land"]}_pick.jpg','--len_px',p['px'],*(['--body_min',p['grey']] if 'grey' in p else []),*(['--camo_max',p['camo']] if 'camo' in p else []))
    if 'grey' in p:
        value = n(r'body_grey ([.\d]+)',body[2])
        test(rows,'Mean sRGB body grey',body,value,f'>= {p["grey"]}',value>=p['grey'])
    if 'camo' in p:
        value = n(r'camo_de12_pct ([.\d]+)',body[2])
        test(rows,'CIE76 floor camouflage percent',body,value,f'<= {p["camo"]}%',value<=p['camo'])
    danger = run(TOOL/'danger_check.py',clean)
    value = n(r'share ([.\d]+)%',danger[2])
    test(rows,'Body danger-window pixel percent',danger,value,'<= 0.10%',danger[2].endswith('PASS'))
    geom = run(R/'code/hb_boss_geometry.py',clean)
    g = measure(clean)
    if 'regular' in p:
        separation = run(TOOL/'boss_separation.py',clean,W/f'r5/refs/cut3/{p["regular"]}.png','--px',178,'--line',.45)
        test(rows,'Alpha-mask XOR over union',separation,n(r'non_overlap ([.\d]+)',separation[2]),'>= 0.45',separation[2].endswith('PASS'))
        if code=='EN108-1' and take==2:
            test(rows,'Torso and wingspan not substantiated by the swept-wing projection',geom,None,'1.50 to 1.70 L with wingspan 2.30 to 2.50 L',False)
        else:
            test(rows,'Core length L, scaled by the nominal 2.40 L wingspan',geom,g['core_L'],'1.50 to 1.70 L with wingspan 2.30 to 2.50 L',1.50<=g['core_L']<=1.70)
    elif code=='EN106-1':
        value = g['max_perp_px']
        test(rows,'Maximum bowstring centerline orthogonal fit residual (source px)',geom,value,'<= 3 px',value<=3)
    else:
        test(rows,'Boathook crest height L, scaled by nominal 1.70 L crown-to-boot body',geom,g['hook_L'],'2.20 to 2.40 L with body height 1.65 to 1.75 L',2.20<=g['hook_L']<=2.40)
    tests = dict(tile=code,by='horse_builder_b',entries=[dict(n=1,follows=e['follows'],way=e['action'],pics=[pic],code=rows,reviewer=p['review'],build=[],note=f'MEASURED on the delivered take {take}. The landmarks use relative scale; nominal lengths are calibration, not an independent size pass.')])
    path=R/f'tests/{code}.json'
    if take>1:
        old=json.loads(path.read_text())
        tests['priorTakes']=old.get('priorTakes',old['entries'])
    path.write_text(json.dumps(tests,indent=2)+'\n')
    tile = dict(kind='cutout',name=e['name'],follows=e['follows'],source=e['source'],sizeClass=p['size_class'],lengthL=p['size'],moments=[dict(k='0',name=e['name'],time='',show=code,**{'from':e['action']})],extra=[],change=RETWO[code] if take==2 else p['change'],restsOn=[])
    return tile, [rel(Path(path)) for path in job['images']]

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--take',type=int,choices=(1,2),default=1)
    ap.add_argument('sheets',nargs='*',default=['EN106','EN108','EN109'])
    a=ap.parse_args()
    for sheet in a.sheets:
        notes = dict(sheet=sheet,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn=[],tiles={})
        for code, p in PARAMS.items():
            if not code.startswith(sheet+'-'):
                continue
            tile, refs=records(code,p,a.take)
            notes['tiles'][code]=tile
            notes['passedIn'].append(f'{code}_t{a.take}: '+' | '.join(refs))
        (R/f'notes/{sheet}.json').write_text(json.dumps(notes,indent=2)+'\n')
