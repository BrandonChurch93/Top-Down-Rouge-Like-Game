"""Marks on named, desk-closed body takes only. Never recolor a body."""
import argparse,json
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage
from hb_elite_handover import rim,rim_widths
from hb_landed_draw import R,W,landed
from hb_landed_records import danger_px,read
from hb_r6_plates import lay6

# Coordinates on 550x310 previews of the exact clean picks. Do not silently
# reuse these traces with another take. Trace is outside photographed edges.
T1={
'AT182-2_m1_t1':[(257,37),(265,37),(265,71),(270,71),(273,55),(280,51),(283,57),(289,52),(292,62),(298,52),(303,60),(303,70),(315,74),(323,80),(329,92),(334,114),(340,144),(334,163),(325,159),(332,179),(338,194),(334,203),(319,203),(311,196),(307,181),(295,174),(288,174),(282,182),(270,175),(267,164),(263,146),(263,174),(273,182),(267,188),(276,198),(270,202),(264,211),(256,214),(250,207),(245,199),(236,198),(240,190),(251,185),(254,177),(253,162),(249,166),(242,173),(231,183),(221,191),(212,188),(214,181),(222,168),(227,156),(231,144),(242,128),(251,127),(252,111),(249,104),(252,91),(242,86),(244,78),(252,70),(255,64)],
'AT182-2_m2_t1':[(260,31),(271,31),(272,55),(286,56),(292,47),(297,46),(301,54),(307,43),(312,48),(317,54),(317,66),(324,70),(331,81),(338,95),(346,115),(359,136),(356,154),(346,156),(335,154),(337,165),(340,177),(347,188),(349,199),(344,207),(333,206),(324,201),(317,185),(309,176),(300,169),(290,176),(280,171),(275,166),(271,153),(269,177),(274,185),(287,186),(295,195),(287,201),(272,204),(270,219),(264,223),(258,216),(255,207),(237,203),(230,197),(239,190),(245,190),(254,180),(260,159),(259,151),(252,151),(249,164),(242,176),(231,183),(220,181),(221,175),(226,162),(240,148),(237,141),(239,132),(249,126),(255,117),(253,104),(255,97),(258,88),(260,83),(254,77),(253,65),(258,57)],
'AT182-2_m3_t1':[(261,99),(271,93),(283,91),(291,94),(296,89),(303,90),(310,94),(310,102),(321,105),(326,111),(325,116),(334,124),(338,143),(342,170),(330,173),(318,168),(322,174),(317,182),(302,182),(293,175),(290,165),(282,176),(272,181),(265,193),(254,204),(244,207),(241,203),(230,208),(225,200),(232,191),(238,184),(242,180),(238,177),(231,183),(221,186),(214,182),(215,176),(223,163),(231,153),(235,145),(242,140),(241,132),(249,123),(254,117),(255,107)],
}

def overlay(key):
    pic=key.rsplit('_t',1)[0];pic='AT175-1_m1' if pic=='AT175-1_m1r' else pic;tile=pic.rsplit('_m',1)[0];sheet=tile.split('-')[0];rgb=np.asarray(Image.open(R/f'clean/{key}.webp').convert('RGB'));h,w=rgb.shape[:2]
    if tile=='AT175-1':
        assert pic.endswith('_m1');path=landed('FX13-6_m1_c');fx=np.asarray(Image.open(path).convert('RGB'))[341:395,1089:1161]
        # Put the neutral source marker beside the ground shadow, rather
        # than at an unrelated screen edge. The FX13 proof keeps its HUD-safe
        # 18 px inset; this applied scene marker also clears that minimum.
        x=round(w*(.24 if key.endswith('_t1') else .11));y=round(.42*h);out=rgb.copy();out[y:y+54,x:x+72]=fx
        claim=np.zeros((h,w),bool);claim[y:y+54,x:x+72]=True
        diff=np.any(out!=rgb,axis=2);suffix='c';lab='FX13-6 exact opaque neutral source marker, not a damage tell'
        pale=(fx.min(axis=-1)>200);dark=(fx.max(axis=-1)<48);contrast=float(np.percentile(lay6.luminance(fx[pale]),10)+.05)/float(np.percentile(lay6.luminance(fx[dark]),90)+.05)
        stats=dict(marker_box_px=[72,54],scene_xy_px=[x,y],minimum_safe_inset_px=min(x,y,w-x-72,h-y-54),modified_px=int(diff.sum()),outside_changed_px=int((diff&~claim).sum()),crimson_px=int(danger_px(fx).sum()),contrast=round(contrast,3),progress_front=False)
        assert stats['outside_changed_px']==stats['crimson_px']==0 and contrast>=4.5 and stats['minimum_safe_inset_px']>=18
        refs=[key,str(path.relative_to(W))]
    else:
        poly=T1[key];mask=Image.new('1',(w,h));ImageDraw.Draw(mask).polygon([(round(x*w/550),round(y*h/310)) for x,y in poly],fill=1);seg=np.asarray(mask)
        out,claim=rim(rgb,seg,seg);diff=np.any(out!=rgb,axis=2);suffix='c';lab='LR70 and LR202 veteran rim outside the unchanged Judicator art'
        stats=dict(trace_source=key,source_body_changed_px=int((diff&seg).sum()),outside_rim_changed_px=int((diff&~claim).sum()),rim_danger_px=int(danger_px(out[claim]).sum()),edge_colors_and_widths_px=rim_widths(w))
        assert stats['source_body_changed_px']==stats['outside_rim_changed_px']==stats['rim_danger_px']==0
        refs=[key,'game/game-plan/LEAD-RULINGS.md LR70/LR202']
    return pic,tile,sheet,out,lab,stats,refs,suffix

def run(key,verdict,preview):
    pic,tile,sheet,out,lab,stats,refs,suffix=overlay(key);print(json.dumps(stats))
    if preview:
        Image.fromarray(out).resize((700,394)).save(f'/tmp/hb_{key}_overlay.jpg',quality=95);return
    assert verdict in ('pass','better')
    k=pic+'_'+suffix+('_t2' if key=='AT175-1_m1r_t2' else '_t1');dst=R/f'gen/{k}.png';assert not dst.exists();Image.fromarray(out).save(dst)
    cmd=f'python3 r6/code/hb_closed_handover_overlays.py {key} --verdict {verdict}';(R/f'prompts/{k}.txt').write_text('BY CODE\n'+cmd+'\n'+'\n'.join('Input: '+s for s in refs)+'\n')
    p=R/f'notes/{sheet}.json';n=read(p,{});t=n['tiles'][tile];m=next(m for m in t['moments'] if m['k']==pic.rsplit('_m',1)[1]);m.update(show=pic+'_'+suffix,**{'from':'desk-closed body, then by code: '+lab});t['restsOn'].append(key+f' desk {verdict}, code uses those exact pixels.')
    if isinstance(n['passedIn'],dict):n['passedIn'][pic+'_'+suffix]=refs
    else:n['passedIn'].append(pic+'_'+suffix+': '+' | '.join(refs))
    if tile=='AT175-1':
        extra='m1: neutral FX13-6 source marker, no damage or progression'
        if extra not in t['visibleExtras']:t['visibleExtras'].append(extra)
        if key=='AT175-1_m1r_t2':
            t.setdefault('reopenedM1',{}).update(deskPassed=key,finalMarker=k)
            t['restsOn']=[x for x in t['restsOn'] if not x.startswith('AT175-1_m1_t1 desk better')]
    p.write_text(json.dumps(n,indent=2)+'\n');p=R/f'tests/{tile}.json';q=read(p,{});e=next(e for e in q['entries'] if e['way']=='draw again');e['pics'].append(k)
    e['code'].append(dict(pic=k,what=lab,tool='r6/code/hb_closed_handover_overlays.py',command=cmd+' --preview',value=stats,limit='Zero protected or off-mark pixel changes, zero danger on neutral marks',**{'pass':True}));p.write_text(json.dumps(q,indent=2)+'\n');print(k)

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('key');p.add_argument('--verdict',choices=('pass','better'));p.add_argument('--preview',action='store_true');a=p.parse_args();run(a.key,a.verdict,a.preview)
