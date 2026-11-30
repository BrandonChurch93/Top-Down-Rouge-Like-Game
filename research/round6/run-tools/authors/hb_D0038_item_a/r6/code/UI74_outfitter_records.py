"""Read UI74 boxes (independently marked on the shown cleans), write desk records."""
import json, sys
from pathlib import Path
from PIL import Image
from UI74_outfitter_refs import W,R,O,DEV

SHEET='UI74'; BY='horse_builder_b'; DEVICES=('computer','ipad','phone','sideways')
NAMES=('Computer','4:3 iPad','Upright phone','Sideways phone')
SRC=W/'game/references/ROUND6-ENTRIES.json'
PHASE=('Save A: owned Tourney Champion','Save A: unowned Lion Knight and achievement-locked Gravewarden')
LIB=['UI17-1_iron-tab-and-greatsword-detail.png','KN1-1_mounted-rider-detail.png','CO9-1_t2_tourney-guard-detail.png']

def load(p):return json.loads(p.read_text())
def write(p,v):p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def entries(i):
    z=load(SRC); z=z if isinstance(z,list) else z['entries']
    return [e for e in z if e['new']==f'UI74-{i}']

def consume(i,n=1):
    tile=f'UI74-{i}'; ee=entries(i); assert len(ee)==1,ee; e=ee[0]
    note=R/'notes/UI74.json'
    d=load(note) if note.exists() else dict(sheet=SHEET,author=BY,workingPicks=[
        'Save A ownership state is the named fixture. For m2 the unowned Store focus is Lion Knight; scroll to the last 12 catalogue rows by row-major order so Gravewarden is in view. No claim of Brandon choosing that focus.'
    ],planGaps=['The named KN1-1 mounted source itself carried a jousting lance. Use its cropped rider identity only; the Greatsword example is the named UI17-1 swatch and the required weapon is drawn in the rider’s hand.'],passedIn=[],tiles={})
    q=R/f'tests/{tile}.json'
    t=load(q) if q.exists() else dict(tile=tile,by=BY,entries=[dict(n=1,follows=f'UI39-{i}',way='draw again',pics=[],code=[],reviewer=[e['test'],'Exact Save A phase words, no extra price/wallet/button, visible plinth arrows and BACK, and catalogue ordering visibly maintained.'],build=['BACK returns to Loadout and keeps the equipped look; vertical scroll, turn-arrow tap and Equip interactions are build tests, not executed on this raster.'],note='')]); vr=t['entries'][0]
    nn=d['tiles'].setdefault(tile,dict(kind='screen',name=f'Outfitter: {NAMES[i-1]}',follows=f'UI39-{i}',device=DEVICES[i-1],moments=[],extra=[],change='Two Save A states replace the lance with Greatsword, showing both outfitter routes and a dark-iron nameplate.',restsOn=['Round 5 UI39 layout; UI17-1 iron kit and Greatsword shape; KN1-1 rider identity; CO9-1 take 2, shown Tourney Champion body.']))
    for m in (1,2):
        raw=f'{tile}_m{m}_t{n}'; clean=R/f'clean/{raw}.webp'
        if not clean.is_file():continue
        crop=f'{tile}_m{m}_c_t{n}'; crop_path=R/f'clean/{crop}.webp'
        name = crop if crop_path.is_file() else raw
        box=R/f'tests/boxes/{name}.json'; assert box.is_file(),box
        b=load(box); z=b['measured']; controls=[(v['name'],v['pt']) for v in z['touch'] if v['pass'] is False]
        text_missing=[v['name'] for v in z['text'] if v['pass'] is None]
        row=dict(pic=name,what='LR125: shape, all finger-control dimensions and caps of smallest text draws',tool='r6/tools/boxes6.py',command=f'python3 r6/tools/boxes6.py {name}',value=z,limit=e['test'],**{'pass':z['pass'] and not text_missing},note=f'Drawn again; no inherited-under-floor exemption. Below touch floor: {controls}. Text readings unavailable: {text_missing}.')
        if i==3 and name==crop and n==1:
            row['note']+=' The output was 902 × 1744, not 794 × 1981, so the legacy y=130–1852 crop was not applied. Kept the full y axis; took x=[45,857), retaining 812 × 1744 (0.465596). The dismissed side bands contain backdrop only; all controls and their label pixels are inside the retained band.'
        if i==3 and n==2:
            assert name==raw
            row['note']+=' Native generator output 902 × 1744 (0.5172) fails the 0.461 ± 0.005 shape check; a legal horizontal crop would clip framed controls. Lead ruled no canvas extension and no third draw. Both generator takes retained; desk to name terminal choice.'
        if i==2:
            w,h=z['size'];row['value']['ipad_keep_4_3']=abs(w/h-4/3)<.006
            row['pass'] &= row['value']['ipad_keep_4_3']
        vr['pics'].extend(k for k in {raw,name} if k not in vr['pics']);vr['code']=[a for a in vr['code'] if a['pic']!=name]+[row]
        for k in (raw,name):
            if name!=raw and k==name and not any(v.get('pic')==raw.removesuffix(f'_t{n}') for v in nn['extra']):nn['extra'].append(dict(pic=raw.removesuffix(f'_t{n}'),what='Uncropped generator take; phone delivery is the `_c` crop.'))
        if n==1: nn['moments']=[a for a in nn['moments'] if a['k']!=str(m)]+[dict(k=str(m),name=PHASE[m-1],time='Discrete menu state',show=name.removesuffix(f'_t{n}'),**{'from':'Redrawn, then cropped after a safe-band check' if name!=raw else 'Redrawn'})]
        else:
            v=next(a for a in nn['moments'] if a['k']==str(m));v['retakeUnderReview']=name
        ins=[O/f'{tile}_m{m}_placement{"_t2" if n==2 else ""}.png']+[O/p for p in LIB]
        desc=raw+': '+' | '.join(str(p.relative_to(W)) for p in ins)
        if desc not in d['passedIn']:d['passedIn'].append(desc)
        if name==crop:
            crop_desc=crop+': r6/gen/'+raw+'.png only; x=[45,857), full height y=[0,1744); no scaling or redraw.'
            if crop_desc not in d['passedIn']:d['passedIn'].append(crop_desc)
    write(note,d);write(q,t)

if __name__=='__main__':
    for key in sys.argv[1:] or ['1','2','3','4']:
        n,i=(2,int(key[1])) if key.startswith('r') else (1,int(key))
        consume(i,n)
