# Adds to prove_v2.json: every take with --fit-scale, and larger Wolf dummies. Run from this folder.
import sys, json
sys.path.insert(0,'.'); import veteran_check_v2 as v
import prove_v2_defs as D
out=json.load(open('prove_v2.json'))
def rnd(r): return {k:(round(float(x),4) if isinstance(x,float) or hasattr(x,'dtype') else x) for k,x in r.items()}
for e,o,pl,rep in D.J:
    for t in (1,2):
        r=rnd(v.check(pl,D.r6(e,t),f'r5/{o}.webp',replace=rep,fit=True)); out['takes'][f'{e} t{t}']['v2_fit']=r
        print(e,t,{k:r[k] for k in ('part','pieces','lost_old','new','scale','ok')}); sys.stdout.flush()
for name,n,rise,base in [('Wolf, four spikes 0.20 L, root 0.10 L',4,0.20,0.10),('Wolf, four spikes 0.25 L, root 0.10 L',4,0.25,0.10),('Wolf, four spikes 0.20 L, root 0.12 L',4,0.20,0.12)]:
    p,pad=D.synth('EN92-3',n,rise,base,(0.30,0.62),'dummy_tmp.png')
    out['dummy'][name+'; larger than stated']=dict(legacy=D.leg(D.PL['EN92-3'],p),v2=rnd(v.check(D.PL['EN92-3'],p,'r5/EN92-3.webp',jitter=False)),pad=pad); print(name,out['dummy'][name+'; larger than stated']['v2']['part'],out['dummy'][name+'; larger than stated']['v2']['ok'])
json.dump(out,open('prove_v2.json','w'),indent=1,default=float)
