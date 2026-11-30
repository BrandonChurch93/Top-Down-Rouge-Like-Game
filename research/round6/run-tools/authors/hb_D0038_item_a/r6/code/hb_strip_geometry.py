"""Reproducible scratch-image geometry for numeric tests on the first strip takes.

Point landmarks are annotated from the 1:1-width review montages. They are
not automatic detection. Coordinates below are local to the displayed image
unless explicit silhouette outlines are drawn from the side-by-side montage.
No take is altered; temporary silhouette masks are test inputs only.
"""
import argparse
import json
import math
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

from PIL import Image,ImageDraw

TOOL='game/research/round6/tools/outline_overlap.py'
SELF='r6/code/hb_strip_geometry.py'

def check(what,case,value,limit,passed,tool=SELF,detail=''):
    return dict(what=what,tool=tool,command=f'python3 {SELF} --case {case}',value=value,limit=limit,**{'pass':passed},note=detail)

def xy(values,preview_width):
    return tuple(round(v*1100/preview_width,2) for v in values)

def distances(a,b,preview_width):
    return [round(math.dist(xy(p,preview_width),xy(q,preview_width)),2) for p,q in zip(a,b)]

def cleave():
    tips=[215-6,696-492,1179-978]; centers=[141-6,639-492,1116-978]
    reading={f'm{k}':dict(blade_tip_x=xy((a,),480)[0],body_center_x=xy((b,),480)[0]) for k,a,b in zip((6,8,9),tips,centers)}
    return [check('Tip and centre columns on the 1100 px moments','AT112-2:2',reading,'m8 and m9 tips on the cone side of body centre',all(a>b for a,b in zip(tips[1:],centers[1:])),detail='Hand-labelled points. Cone containment and belt height remain reviewer ticks.')]

def lash():
    old=[(102,192),(163,186)]; new=[(102,190),(163,184)]
    d=distances(old,new,550)
    boots_x=(old[0][0]+old[1][0])/2; lane_tip_x=503-6; collars=[430-6,455-6,466-6]
    return [check('Old vs new boot-sole positions','AT112-4:2',d,'each within 20 px at 1100 px',max(d)<=20,detail='Hand-labelled matching boot soles.'),
            check('Collar columns on the lane side','AT112-4:2',{'boots_x':xy((boots_x,),550)[0],'lane_tip_x':xy((lane_tip_x,),550)[0],'collar_xs':xy(collars,550)},'all collar centres beyond half the lane length',all(x>(boots_x+lane_tip_x)/2 for x in collars))]

def stakes():
    # Read the old shot endpoint star and the new stake foot, rather than each raised stake tip.
    old=[(401,95),(401,153)]; new=[(396,101),(397,166)]
    d=distances(old,new,550)
    pxL=(105*2)/1.85   # old m3 hood apex to boot sole: 105 px on the 550px preview
    return [check('New stake bases relative to old shot endpoints on the registered canvas','AT121-1:1',{'offset_px_1100':d,'offset_L':[round(x/pxL,3) for x in d],'px_per_L_1100':round(pxL,2)},'each offset <= 0.35 L',max(d)/pxL<=0.35,detail='Hand-labelled endpoints, canvas origin aligned. Scale from the standing Huntmistress hood apex to boot sole in old m3 (105 px in the 550-px preview = 1.85 L).')]

def iou():
    outlines=[[(85,144),(89,129),(104,119),(130,117),(145,123),(149,134),(135,144),(115,142),(125,136),(140,134),(139,128),(116,127),(104,138),(107,147),(132,146),(163,141),(190,142),(214,155),(237,175),(268,198),(297,209),(333,220),(357,230),(375,240),(383,250),(384,263),(376,273),(361,273),(346,266),(335,255),(304,249),(276,239),(248,229),(229,220),(206,204),(181,185),(164,175),(137,176),(112,176),(92,167),(86,159)],
              [(878,273),(881,262),(894,251),(902,242),(919,233),(934,228),(950,227),(964,234),(977,243),(990,252),(992,267),(988,281),(976,291),(958,295),(935,294),(919,291),(903,284),(891,279),(893,272),(903,271),(916,276),(942,278),(949,271),(932,264),(915,261),(901,263),(891,272),(892,283),(900,289),(893,289),(881,281)]]
    with TemporaryDirectory() as d:
        paths=[]
        for i,points in enumerate(outlines):
            m=Image.new('RGBA',(1118,338)); ImageDraw.Draw(m).polygon(points,fill=(255,255,255,255)); p=Path(d)/f'{i}.png'; m.save(p); paths.append(str(p))
        out=subprocess.check_output(['python3',TOOL,*paths],text=True)
    val=float(re.search(r'overlap plain ([.\d]+)',out)[1]);
    return [check('Normalized old strike versus new recovery body silhouette IoU','AT126-1:3',val,'< 0.70',val<0.70,TOOL,detail='Hand-traced visible body only, excludes mark, shadows and ground; desk reruns same polygon-mask inputs via this wrapper.')]

def bulb():
    old=(330,165); centre=(332,138); foot=(331,182)
    r=(106.5,58.5)
    def position(p):
        return {'xy_1100':xy(p,550),'from_ring_px_1100':distances([old],[p],550)[0],
                'from_ring_radii':round(math.hypot((p[0]-old[0])/r[0],(p[1]-old[1])/r[1]),3)}
    return [check('Bulb center compared with the locked ring center','AT160-3:1',{'ring_xy_1100':xy(old,550),'ring_ellipse_radii_px_1100':xy(r,550),'visible_bulb_center':position(centre),'projected_set_down_point':position(foot)},'Compare bulb center against the ring center on the mark plate',None,detail='Lead working pick: use the existing AT70-3 m2 ring on the same floor/camera instead of the unnamed plate. Both the visible center and the projected floor contact are shown; the entry supplies no numeric tolerance.')]

def cage():
    old=xy((352,163),550)
    points=[xy((277,150),440), xy((265,146),440), xy((283,129),440)]
    dev=[round(math.dist(old,p),2) for p in points]
    return [check('Cage base, burst base, and debris compared to the same locked ring center','AT162-3:1',{'old_ring_center_1100':old,'cage_burst_debris_xy_1100':points,'offsets_px_1100':dev},'all match the same fixed center',False,detail='Hand-marked centers fixed to the same floor crop. The positions are visibly different; no new numeric tolerance is asserted.')]

def cage_t2():
    old=xy((352,163),550)
    points=[xy((361,198),550),xy((356,174),550),xy((351,163),550)]
    dev=[round(math.dist(old,p),2) for p in points]
    return [check('Cage base, burst base, and debris compared to the same locked ring center','AT162-3:1:t2',{'old_ring_center_1100':old,'cage_burst_debris_xy_1100':points,'offsets_px_1100':dev},'all match the same fixed center',False,detail='Hand-marked t2 landmarks: front rim contact under the cage axis (exclude reflection), luminous floor origin of the plume, and debris-pile center. No new numeric tolerance is asserted.')]

CASES={'AT112-2:2':cleave,'AT112-4:2':lash,'AT121-1:1':stakes,'AT126-1:3':iou,'AT160-3:1':bulb,'AT162-3:1':cage,'AT162-3:1:t2':cage_t2}
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__); ap.add_argument('--case',choices=CASES); ap.add_argument('--out',type=Path); a=ap.parse_args()
    data={key:fn() for key,fn in CASES.items() if not a.case or key==a.case}
    body=json.dumps(data,indent=2)+'\n'
    if a.out: a.out.write_text(body)
    else: print(body,end='')
