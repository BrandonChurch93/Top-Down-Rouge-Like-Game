import numpy as np, json, sys
from PIL import Image, ImageDraw
from faces import *
from measure_painted import measure, stats
painted=json.load(open('painted_measures.json'))
def render(name,wght,text,size=90):
    f=face(name,size,wght)
    w=int(f.getlength(text,features=FEAT))+40
    im=Image.new('L',(w,size*2),0); ImageDraw.Draw(im).text((20,size//3),text,font=f,fill=255,features=FEAT)
    m=np.asarray(im)>128; s=stats(m); return s[4]
serif_strs=['Begin Run','Blackwood Weald','Greatsword','Whetstone','Level 12','1,284','ROUGELITE']
sans_strs=['Choose your fate','Ride into darkness.','Damage +15%']
res={}
def score(name,wght,strs):
    dw=[];ds=[];rows={}
    for s in strs:
        if name=='Cinzel' and s!='ROUGELITE': continue
        r=measure(render(name,wght,s),s); p=painted[s]
        dw.append(r['w_per_char_over_cap']/p['w_per_char_over_cap']); ds.append(r['cap_over_stem']/p['cap_over_stem']); rows[s]=(r['w_per_char_over_cap'],r['cap_over_stem'],r['thick_over_thin'])
    return float(np.mean(dw)),float(np.mean(ds)),rows
print('SERIF: face weight | width ratio vs painted (1.00 = same) | cap/stem ratio vs painted (>1 = lighter than painted)')
for n in ['Alegreya','Vollkorn','Merriweather','Noto Serif','Source Serif 4','Lora','Crimson Pro','Gelasio','Cinzel']:
    for w in (600,700,800,900):
        try: a,b,rows=score(n,w,serif_strs)
        except Exception as e: print(n,w,'ERR',e); continue
        res[f'{n} {w}']=dict(width_ratio=round(a,3),cap_stem_ratio=round(b,3),rows=rows)
        print(f'{n:15s} {w} | {a:.3f} | {b:.3f} | dist {abs(a-1)+abs(b-1):.3f}')
print('SANS:')
for n in ['Alegreya Sans','Source Sans 3','Noto Sans','Merriweather Sans','Open Sans','Lato']:
    for w in (400,500):
        a,b,rows=score(n,w,sans_strs)
        res[f'{n} {w}']=dict(width_ratio=round(a,3),cap_stem_ratio=round(b,3),rows=rows)
        print(f'{n:17s} {w} | {a:.3f} | {b:.3f} | dist {abs(a-1)+abs(b-1):.3f}')
json.dump(res,open('candidate_measures.json','w'),indent=1)
# font metric facts
from fontTools.ttLib import TTFont
