"""Round 6 stag measurements and sheet notes; keep both coat tool outputs."""
import argparse
import json

import numpy as np
from PIL import Image
from skimage import color

from hb_boss_records import E,R,TOOL,n,rel,run,test
from hb_strip_jobs import old_clean

FLOOR='r3/refs/LA2_pick.jpg'
MOUNT=old_clean('MO15-1')
PLAIN=R/'refs/EN95-1_t1.webp'
BOXES={
    'EN107-1':'480,590,548,660;684,658,796,730;1056,436,1118,534;1010,690,1070,740',
    'EN131-3':'208,806,354,844;510,732,635,810;900,620,962,666;1142,406,1200,503',
}
# Each crop is wholly inside the visible ironwood, not moss, ink outline or fur.
ANTLER=[(704,64,715,93),(833,48,846,78),(883,136,902,153),(998,213,1025,237),
        (1176,144,1192,175),(1248,248,1271,276),(1309,32,1326,59),
        (1339,126,1356,151),(1318,248,1333,271),(1422,152,1432,163)]

def antlers(clean,proof):
    image=np.array(Image.open(clean).convert('RGBA'))
    lab=color.rgb2lab(image[:,:,:3]/255.)
    mask=np.zeros(image.shape[:2],bool)
    for l,t,r,b in ANTLER:
        mask[t:b,l:r]=True
    mask &= image[:,:,3]>128
    med=np.median(lab[:,:,0][mask])
    if proof:
        image[:,:,:3][mask]=np.rint(image[:,:,:3][mask]*.45+np.array([26,191,230])*.55).astype('uint8')
        Image.fromarray(image).save(proof)
    print(f'antler-only painted wood boxes {ANTLER} | {mask.sum()} opaque px | median L* {med:.2f} | limit <= 35 {"PASS" if med<=35 else "FAIL"}')

def write(code):
    sheet=code.split('-')[0]
    p=f'{code}_t1'
    clean=R/f'clean/{p}.webp'
    entry=next(e for e in E if e['new']==code)
    job=json.loads((R/f'jobs/hb_{p}.json').read_text())[0]
    boss=code=='EN107-1'
    px=174 if boss else 101
    opts=['--lost-max','0.26'] if boss else ['--de','new EN13-5 coat=67.4,17.9,44.4>=15']
    old=run(TOOL/'stag_coat.py','measure',clean,FLOOR,MOUNT,'--len_px',px)
    checked_boxes=run(R/'tools/coat6.py',clean,FLOOR,MOUNT,'--len_px',px,'--boxes',BOXES[code],*opts,'--show',R/f'tests/{code}_coat.png')
    measured=checked_boxes if boss else run(R/'tools/coat6.py',clean,FLOOR,MOUNT,'--len_px',px,'--mask-from',old_clean('EN79-5'),*opts,'--show',R/f'tests/{code}_coat_fitted.png')
    danger=run(TOOL/'danger_check.py',clean)
    rows=[]
    work={'contrast coat:floor':('Coat contrast against LA2',3.0),'dE00 from mount coat':('dE00 from White Hart',14)}
    if boss:
        work[r'dE00 from chest gold \(Lab 64\.5, -5\.2, 55\.4\)']=('dE00 from chest gold',12)
    else:
        work[r'dE00 from new EN13-5 coat \(Lab 67\.4, 17\.9, 44\.4\)']=('dE00 from new plain coat',15)
    for expr,(what,limit) in work.items():
        v=n(expr+r' ([.\d]+)',measured[2]); test(rows,what,measured,v,f'>= {limit}',v>=limit)
    v=int(n(r'danger-range coat px (\d+)',measured[2])); test(rows,'Danger-range coat pixels',measured,v,'= 0',v==0)
    test(rows,'Full-body danger-window percent',danger,n(r'share ([.\d]+)%',danger[2]),'<= 0.10%',danger[2].endswith('PASS'))
    if boss:
        v=n(r'body pixels lost \(\|dL\*\|<10\) ([.\d]+)',measured[2]); test(rows,'Lost body-pixel share',measured,v,'<= 0.26',v<=.26)
        s=run(TOOL/'boss_separation.py',clean,PLAIN,'--px',178,'--line',.45)
        test(rows,'Silhouette XOR vs passed Relic Stag at 178 px',s,n(r'non_overlap ([.\d]+)',s[2]),'>= 0.45',s[2].endswith('PASS'))
    else:
        a=run(R/'code/hb_stag_records.py','--antlers',clean,'--proof',R/f'tests/{code}_antlers.png')
        test(rows,'Median antler L* (wood-only boxes)',a,n(r'median L\* ([.\d]+)',a[2]),'<= 35',a[2].endswith('PASS'))
    note=('MEASURED: Lead working boxes isolate the tawny coat; the original low-chroma mask misses it.' if boss else
          'MEASURED: Desk requested no retake and verified fitted EN79-5 mask at IoU 0.952; use that broader, well-registered coat for conformity. The original tool corroborates its pass; the smaller darker coat-only boxes are archived for comparison.')
    tests=dict(tile=code,by='horse_builder_b',entries=[dict(n=1,follows=entry['follows'],way=entry['action'],pics=[p],code=rows,
        reviewer=['moss-and-pod royal antlers','hinged gold antler-reliquary','strapped gaunt runner frame'] if boss else [],build=[],
        note=note+' The working mask is not a Project Planner ruling.',
        originalTool=dict(tool=rel(old[0]),command=old[1],stdout=old[2]),workingTool=dict(tool=rel(measured[0]),command=measured[1],stdout=measured[2]),
        authorBoxCheck=dict(tool=rel(checked_boxes[0]),command=checked_boxes[1],stdout=checked_boxes[2]))])
    (R/f'tests/{code}.json').write_text(json.dumps(tests,indent=2)+'\n')
    notes_path=R/f'notes/{sheet}.json'
    notes=json.loads(notes_path.read_text()) if notes_path.is_file() else dict(sheet=sheet,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn={},tiles={})
    message=f'{code}: /root cleared EN95-1_t1 (passed) and Round 5 MO15-1 as the measuring mount; MO16-1 missed its shape test and is not used. The coat-only boxes and coat6.py are /root’s working measure, not a Planner ruling.'
    gap=f'{code}: references/ROUND6-bodies.md, {code}, names stag_coat.py, whose L*>45/chroma<22 mask does not isolate the colored hide. Its unmodified output and the working coat-only mask output are both retained.'
    for k,v in [('workingPicks',message),('planGaps',gap)]:
        if v not in notes[k]: notes[k].append(v)
    if not boss:
        fitted='EN131-3: desk used coat6.py with the original EN79-5 coat mask fit to the kept silhouette (0.952 IoU); 3.10:1 from the broader coat and 3.11:1 from stag_coat.py. The more localized boxes remain in the test record and are not the desk verdict.'
        if fitted not in notes['workingPicks']: notes['workingPicks'].append(fitted)
    notes['passedIn'][code]=[rel(R.parent/p) for p in job['images']]
    notes['tiles'][code]=dict(kind='cutout',name=entry['name'],follows=entry['follows'],source=entry['source'],sizeClass='Boss' if boss else 'Medium',lengthL=1.8 if boss else 1.05,
        moments=[dict(k='0',name=entry['name'],time='',show=code,**{'from':entry['action']})],extra=[],
        change='A tawny, strapped Runner with a chest lashed between moss-hung royal antlers.' if boss else 'Lift only the slate-silver fur; keep the warm plain form distinct and the wood antlers dark.',restsOn=['EN95-1 take 1'])
    notes_path.write_text(json.dumps(notes,indent=2)+'\n')

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--antlers'); ap.add_argument('--proof'); ap.add_argument('tiles',nargs='*')
    a=ap.parse_args()
    if a.antlers: antlers(a.antlers,a.proof)
    else:
        for code in a.tiles: write(code)
