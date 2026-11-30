import numpy as np, json
from PIL import Image
from scipy import ndimage as ndi
S=1671/1364
src='/home/user/workspace/tdr/references/drafts/round-4/Rouge lite Game - Round 4 UI17-1 - 1671x1033.jpg'
im=Image.open(src).convert('RGB')
# name: (view box x0,y0,x1,y1, mode, text)
items={
 'ROUGELITE':(105,185,565,262,'light','ROUGELITE','serif caps'),
 'Begin Run':(205,378,460,445,'dark','Begin Run','serif'),
 'Armoury':(245,480,420,532,'light','Armoury','serif'),
 'Blackwood Weald':(108,652,560,712,'light','Blackwood Weald','serif'),
 'Greatsword':(668,676,885,728,'light','Greatsword','serif'),
 'Whetstone':(1085,538,1270,584,'light','Whetstone','serif'),
 'Choose your fate':(185,298,490,348,'light','Choose your fate','sans'),
 'Ride into darkness.':(180,730,492,768,'light','Ride into darkness.','sans'),
 'Damage +15%':(680,722,872,762,'light','Damage +15%','sans'),
 '1,284':(1028,724,1118,764,'light','1,284','serif num'),
 'Level 12':(1182,184,1296,222,'light','Level 12','serif'),
 '120 / 150':(886,122,1030,162,'light','120 / 150','serif num'),
}
def stats(mask):
    ys,xs=np.where(mask); 
    if len(xs)==0: return None
    x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    m=mask[y0:y1,x0:x1]
    return x0,y0,x1,y1,m
def runs(row):
    r=[];n=0
    for v in row:
        if v:n+=1
        elif n: r.append(n);n=0
    if n:r.append(n)
    return r
def measure(mask,text):
    # mask trimmed. cap height = height of first glyph component (a capital or digit)
    lab,n=ndi.label(mask)
    objs=ndi.find_objects(lab)
    objs=[o for o in objs if (o[0].stop-o[0].start)*(o[1].stop-o[1].start)>12]
    first=min(objs,key=lambda o:o[1].start)
    cap=first[0].stop-first[0].start; top=first[0].start
    w=mask.shape[1]
    # stems: horizontal runs in rows 30%..70% of the cap band
    rr=[]
    for y in range(int(top+0.3*cap),int(top+0.7*cap)):
        rr+= [r for r in runs(mask[y]) if r<0.45*cap]
    rr=np.array(rr)
    stem=float(np.percentile(rr,75)) if len(rr) else 0   # thick strokes
    thin=float(np.percentile(rr,15)) if len(rr) else 0
    ink=mask[top:top+cap].mean()
    return dict(width=w,cap=cap,w_per_char_over_cap=round(w/len(text)/cap,3),cap_over_stem=round(cap/stem,2),thick_over_thin=round(stem/max(thin,1),2),stem=stem,thin=thin,ink=round(float(ink),3))
if __name__=='__main__':
    out={}
    for k,(x0,y0,x1,y1,mode,text,kind) in items.items():
        c=im.crop((int(x0*S),int(y0*S),int(x1*S),int(y1*S)))
        c.save(f'crops/painted_{k.replace(" ","_").replace("/","-").replace(",","")}.png')
        a=np.asarray(c).astype(float); L=a.max(axis=2)
        if mode=='light': mask=L>150
        else: mask=L<90
        # drop components touching border (ornament lines)
        lab,n=ndi.label(mask)
        for i,o in enumerate(ndi.find_objects(lab),1):
            if o[0].start==0 or o[1].start==0 or o[0].stop==mask.shape[0] or o[1].stop==mask.shape[1]: mask[lab==i]=False
        s=stats(mask); x0_,y0_,x1_,y1_,m=s
        Image.fromarray((m*255).astype('uint8')).save(f'crops/mask_{k.replace(" ","_").replace("/","-").replace(",","")}.png')
        r=measure(m,text); r['kind']=kind; out[k]=r
        print(k,r)
    json.dump(out,open('painted_measures.json','w'),indent=1)
