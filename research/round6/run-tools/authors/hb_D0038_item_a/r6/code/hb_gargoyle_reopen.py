"""One ordinary root-authorized AT175 m1 redraw; preserve old JOIN ledger."""
import argparse,json
import numpy as np
from PIL import Image
from hb_gargoyle_join import sha
from hb_landed_draw import R,W,old_clean
from hb_landed_records import danger_px,frame,read,strip_border

LOGIC='AT175-1_m1';PLAIN=LOGIC+'r_t2';OLD_JOIN=LOGIC+'_t2'
OLD_JOIN_SHA='12a9e37742b7f947e408c3a0d59be0620dd465ba9701596605b1114f64ec8cd6'

def info():
    p=R/f'clean/{PLAIN}.webp';source=old_clean('AT85-1_m1');b=frame(source);a=frame(p);m,details=strip_border(a,b)
    q=np.asarray(Image.open(p).convert('RGB'));v=dict(strip_border=details,source_sha256=sha(source),plain_sha256=sha(p),rejected_join_sha256=sha(R/f'clean/{OLD_JOIN}.webp'),top_48px_changed_vs_base_MAE=float(np.abs(a[:48]-b[:48]).mean()),whole_art_danger_px=int(danger_px(q).sum()))
    assert v['rejected_join_sha256']==OLD_JOIN_SHA
    return v,m<=9

def record(vis):
    value,ok=info();p=R/'tests/AT175-1.json';q=read(p,{});entry=next(e for e in q['entries'] if e['way']=='draw again');pn=R/'notes/AT175.json';notes=read(pn,{});t=notes['tiles']['AT175-1'];assert PLAIN not in entry['pics'];entry['pics'].append(PLAIN)
    # This never touches the original AT175-1_m1_t2 proof or accepted m15.
    entry['code'].append(dict(pic=PLAIN,what='Published Strip Tests border against old AT85-1 m1, ordinary generator take 2 (m1 storage alias)',tool='r6/code/hb_gargoyle_reopen.py',command='python3 r6/code/hb_gargoyle_reopen.py --measure',value=value,limit='<=9/255 border, 0 top-edge body, shadow only, unchanged stake camera',**{'pass':ok and vis=='clear'}))
    entry['reviewer'].append(PLAIN+': '+vis+' (author check, desk decides); exact same m1 moment, not an inserted key.')
    items=t.setdefault('reopenedM1',{});items['ordinaryTake2']=PLAIN;items['rejectedT1BasedJoinKeptUnchanged']=OLD_JOIN;items['authorVisual']=vis
    ref=str(old_clean('AT85-1_m1').relative_to(W));passed=notes['passedIn']
    if isinstance(passed,dict):passed[PLAIN]=[ref]
    else:passed.append(PLAIN+': '+ref)
    p.write_text(json.dumps(q,indent=2)+'\n');pn.write_text(json.dumps(notes,indent=2)+'\n')

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--measure',action='store_true');p.add_argument('--record',choices=('clear','wing-or-floor-fault'));a=p.parse_args()
    if a.measure:print(json.dumps(info()))
    else:record(a.record)
