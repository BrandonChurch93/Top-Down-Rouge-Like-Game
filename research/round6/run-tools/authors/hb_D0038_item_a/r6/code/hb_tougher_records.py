"""Package the tougher-body preflight checks and per-sheet notes."""
import argparse
import json
from pathlib import Path
import re
import shlex
import subprocess

from hb_tougher_jobs import W,R,G
TOOL = G/'research/round6/tools'
ENTRIES = json.loads((G/'references/ROUND6-ENTRIES.json').read_text())
SHOT = {
    'EN130-3_t1': ('344,132,406,165','1042,377,1190,456'),
    'EN134-3_t1': ('397,127,455,158','1085,340,1224,416'),
    'EN136-2_t1': ('321,0,426,39','909,0,1138,107'),
    # Keep the overlap with the casting fingers OUTSIDE the excluded box.
    'EN138-4_t1': ('356,109,432,218','990,283,1198,586'),
}

def rel(path):
    return str(path.relative_to(W)) if isinstance(path,Path) else str(path)

def run(tool,*args):
    command = ['python3',rel(tool),*map(rel,args)]
    r = subprocess.run(command,cwd=W,text=True,capture_output=True)
    if r.returncode not in (0,1):
        raise RuntimeError(r.stderr or r.stdout)
    return rel(tool),shlex.join(command),r.stdout.strip()

def check(what,record,value,limit,passed):
    tool,command,stdout = record
    return dict(what=what,tool=tool,command=command,stdout=stdout,value=value,limit=limit,**{'pass':bool(passed)})

def record(e,job):
    t, take = job['pic'], job['take']
    pic = f'{t}_t{take}'
    p = R/f'clean/{pic}.webp'
    refs = [Path(x) for x in job['images']]
    old = json.loads((W/f'r5/notes/{e["follows"].split("-")[0]}.json').read_text())['tiles'][e['follows']]
    regular,floor = refs[-2:]
    v = run(TOOL/'tougher_check.py',regular,p,floor,'--px',53,'--json')
    base = json.loads(v[2]); alt = '--added-part' in e['test'] and 'union_grey_or_outline_pct >= 38.5%' in e['test']
    r = [check('Phone-scale pair grey / added-part separation',v,base['pair_grey_pct'],'>= 34.6%'+(' or authorized added-part alternative' if alt else ''),base['pair_grey_pct']>=34.6),
         check('Phone-scale floor separation',v,base['floor_sep_pct'],'>= 10.0%',base['floor_sep_pct']>=10.0)]
    reviewer = []
    if base['pose_note']:
        reviewer.append("the pose is the first form's")
    if alt and base['pair_grey_pct']<34.6:
        # Only use this alternative where the art entry actually adds a silhouette part.
        if re.search(r'\badd one\b',e['change'],re.I):
            a = run(TOOL/'tougher_check.py',regular,p,floor,'--px',53,'--added-part','--json')
            am = json.loads(a[2]); val = {k:am[k] for k in ('pair_grey_pct','outline_diff_pct','union_grey_or_outline_pct')}
            limit = 'pair_grey_pct >= 34.6%, or outline_diff_pct >= 12.0% and union_grey_or_outline_pct >= 38.5%'
            r[0] = check(r[0]['what'],a,val,limit,am['pair_grey_pct']>=34.6 or (am['outline_diff_pct']>=12 and am['union_grey_or_outline_pct']>=38.5))
    if 'LR199' in e['test']:
        if take==1:
            box_first,box_tough = SHOT[pic]
        else:
            box_first=SHOT[f'{t}_t1'][0]
            box_tough=json.loads((R/f'tests/boxes/{pic}.json').read_text())['shot']
        sc = run(R/'code/hb_shot_count.py',regular,box_first,p,box_tough)
        counts = json.loads(sc[2])
        r.append(check('Equal-scale reserved danger pixels in the active shot alone',sc,[counts['first']['shot_count'],counts['tougher']['shot_count']],'>= 50% of the original; both at 512 px alpha-bounded long side',counts['gate_pass']))
        d = run(TOOL/'danger_check.py',p,'--exclude',box_tough)
        reviewer.append('the box holds the shot and nothing else')
    else:
        d = run(TOOL/'danger_check.py',p)
    share = float(re.search(r'share ([.\d]+)%',d[2])[1]); r.append(check('Body danger-window pixel percent',d,share,'<= 0.10%',bool(re.search(r'\bPASS\b',d[2]))))
    tests = dict(tile=t,by='horse_builder_b',entries=[dict(n=1,follows=e['follows'],way=e['action'],pics=[pic],code=r,reviewer=reviewer,build=[],note='MEASURED on the delivered WebP. '+base['pose_note'])])
    path=R/f'tests/{t}.json'
    if take>1:
        prior=json.loads(path.read_text())
        tests['priorTakes']=prior.get('priorTakes',prior['entries'])
    path.write_text(json.dumps(tests,indent=2)+'\n')
    tile = dict(kind='cutout',name=e['name'],follows=e['follows'],sizeClass=old['sizeClass'],lengthL=old['lengthL'],moments=[dict(k='0', name=e['name'],time='',show=t,**{'from':e['action']})],extra=[],change=e['change'],restsOn=[],card=old['card'])
    print(pic, ', '.join(f'{c["what"]}: {c["value"]} ({"PASS" if c["pass"] else "FAIL"})' for c in r))
    return tile,[rel(x) for x in refs]

if __name__=='__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--take',type=int,choices=(1,2),default=1)
    ap.add_argument('sheets',nargs='+')
    a=ap.parse_args()
    for sheet in a.sheets:
        path=R/f'notes/{sheet}.json'
        notes = json.loads(path.read_text()) if a.take>1 else dict(sheet=sheet,author='horse_builder_b',workingPicks=[],planGaps=[],passedIn={},tiles={})
        for job in json.loads((R/f'jobs/hb_{sheet}_t{a.take}.json').read_text()):
            e = next(x for x in ENTRIES if x['new']==job['pic'])
            notes['tiles'][e['new']],notes['passedIn'][e['new']] = record(e,job)
            if a.take>1: notes['tiles'][e['new']]['retake']='One authorized take addressing the desk’s named tests. Take 1 retained.'
        path.write_text(json.dumps(notes,indent=2)+'\n')
