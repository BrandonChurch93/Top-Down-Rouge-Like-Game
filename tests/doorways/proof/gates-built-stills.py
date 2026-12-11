#!/usr/bin/env python3
"""K1: THE STILLS OF gates-built-sheet.py ARE PICKED HERE. For each gate and window the floors builder's tool (tests/world/
floors/dev/game-still.mjs, unchanged) is run with a stand of another length (--wait) until the still lies as many ticks
after the knight's last hit taken as the scene's shake needs to end from its ceiling (the data and the scene's own
arithmetic; no number of the game is typed here; the waits are the tool's). A folder that holds a FACTS.json is read and
not ridden again. It writes out/work/k1-gates/picked.json, which the sheet's script is handed.
  python3 tests/doorways/proof/gates-built-stills.py"""
import json, subprocess, sys, os, re
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); OUT='out/work/k1-gates'
st=json.load(open(f'{ROOT}/src/data/settings.json')); vw=json.load(open(f'{ROOT}/src/data/views.json'))
def find(o,k):
    if isinstance(o,dict):
        if k in o and isinstance(o[k],dict) and 'value' in o[k]: return o[k]['value']
        for v in o.values():
            r=find(v,k)
            if r is not None: return r
    return None
hz=find(st,'sim_step_hz'); decay=st['camera_shake_decay_s']['value']; safe_s=find(st,'safety_after_hit_s'); tmax=find(vw,'camera_shake_trauma_max')
end=float(re.search(r'endShare:\s*([0-9.]+)',open(f'{ROOT}/src/scenes/level/standin-style.ts').read()).group(1))
dt=(round(decay*1000)*hz+999)//1000; keeps=1-1/dt
n=0; t=tmax
while t>=end: t*=keeps; n+=1
QUIET=n; SAFE=round(safe_s*hz)
print('decay ticks',dt,'trauma max',tmax,'end share',end,'QUIET ticks',QUIET,'safe ticks',SAFE,flush=True)
res={}
for g in ('upper','lower'):
    for w in ('wide','ipad','phoneUpright','phoneSideways'):
        for wait in (1.5,1.0,2.0,0.5,2.5,0.0,3.0,3.5,4.5,5.5,0.25,0.75,1.25,1.75):
            d=f'{OUT}/{g}' if wait==1.5 else f'{OUT}/scan/{g}-{w}-{wait}'
            if not os.path.exists(f'{ROOT}/{d}/FACTS.json'):
                cmd=['node','tests/world/floors/dev/game-still.mjs','--level','LA1.3','--windows',w,'--in','2.4','--wait',str(wait),'--interface','off','--out',d]+(['--lower'] if g=='lower' else [])
                r=subprocess.run(cmd,cwd=ROOT,capture_output=True,text=True)
                if r.returncode!=0: print('FAILED',g,w,wait,r.stderr[-300:]); continue
                ran='RUN NOW'
            else: ran='had'
            ss=[x for x in json.load(open(f'{ROOT}/{d}/FACTS.json'))['stills'] if x['window']==w]
            if len(ss)!=2: print('not whole',d); continue
            s=[x for x in ss if x['interface']][0]
            since=None if s['safetyUntil']==0 else s['tick']-(s['safetyUntil']-SAFE)
            print(g,w,'wait',wait,ran,'tick',s['tick'],'hp',round(s['hp'],1),'since',since,'end',s['end'],s['runEnd'],flush=True)
            if s['runEnd'] is None and s['end']=='reached' and (since is None or since>=QUIET):
                res[f'{g}/{w}']={'wait':wait,'dir':d,'tick':s['tick'],'since':since}; break
        else: print('NO QUIET STILL',g,w)
json.dump({'quiet':QUIET,'safe':SAFE,'picked':res},open(f'{ROOT}/{OUT}/picked.json','w'),indent=1)
print('done')
