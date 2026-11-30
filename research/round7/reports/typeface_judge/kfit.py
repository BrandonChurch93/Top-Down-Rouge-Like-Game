import re, sys, json, numpy as np
sys.path.insert(0,'.')
from faces import *
from fontTools.ttLib import TTFont
TEXT='/home/user/workspace/tdr_r6/game-plan/GAME-PLAN-text.md'
src=open(TEXT,encoding='utf-8').read()
sec2=src[src.index('## 2. Placeholders'):src.index('## 3.')]
ph={}
for r in sec2.split('\n'):
    m=re.match(r'\| (`\{[a-z_]+\}`(?:, `\{[a-z_]+\}`)*) \| `([^`]*)` \|',r)
    if m:
        for n in re.findall(r'\{([a-z_]+)\}',m.group(1)): ph[n]=m.group(2)
def expand_plural(t,vals):
    while True:
        m=re.search(r'\{([a-z_]+), plural, ',t)
        if not m: return t
        start=m.start(); j=m.end(); depth=1; k=j
        while depth:
            if t[k]=='{':depth+=1
            elif t[k]=='}':depth-=1
            k+=1
        body=t[j:k-1]; forms=re.findall(r'(?:one|other|=\d+) \{([^{}]*)\}',body)
        longest=max((f.replace('#',vals.get(m.group(1),'99')) for f in forms),key=len)
        t=t[:start]+longest+t[k:]
def fill(t):
    t=expand_plural(t,ph); return re.sub(r'\{([a-z_]+)\}',lambda m:ph.get(m.group(1),m.group(0)),t)
rows=[]
for i,r in enumerate(src.split('\n'),1):
    m=re.match(r'\| `([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)` \| `(.*?)` \| [^|]* \| (\d+)/(\d+)/(\d+) \|',r)
    if m: rows.append((i,m.group(1),fill(m.group(2)),int(m.group(3)),int(m.group(4)),int(m.group(5))))
def iscaps(t): return t.upper()==t and any(c.isalpha() for c in t)
def adv(name,wght,t,size=100):
    return face(name,size,wght).getlength(t,features=FEAT)/size
def kvals(name,wght):
    mc=[(adv(name,wght,t),len(t)) for _,_,t,*_ in rows if not iscaps(t)]
    cp=[(adv(name,wght,t),len(t)) for _,_,t,*_ in rows if iscaps(t)]
    return sum(a for a,_ in mc)/sum(n for _,n in mc), sum(a for a,_ in cp)/sum(n for _,n in cp), len(mc), len(cp)
def wrap(name,wght,t,w,f):
    words=t.split(' '); lines=[]; cur=''
    for wd in words:
        trial=(cur+' '+wd).strip()
        if adv(name,wght,trial)*f<=w or not cur: cur=trial
        else: lines.append(cur); cur=wd
    lines.append(cur)
    over=any(adv(name,wght,l)*f>w for l in lines)
    return len(lines),over
def fails(name,wght,scale=1.0,only=None):
    out=[]
    for i,k,t,w,f,l in rows:
        if only and not only(t,f): continue
        n,over=wrap(name,wght,t,w,f*scale)
        if n>l or over: out.append((k,t,w,f,l,n,over))
    return out
if __name__=='__main__':
    print('rows',len(rows),'caps rows',sum(iscaps(r[2]) for r in rows))
    res={}
    for name,ws in [('Alegreya',(700,)),('Vollkorn',(700,)),('Merriweather',(700,900)),('Noto Serif',(700,)),('Source Serif 4',(700,)),('Lora',(700,)),('Cinzel',(700,)),
                    ('Alegreya Sans',(400,500,700)),('Source Sans 3',(400,500,600)),('Noto Sans',(400,500)),('Merriweather Sans',(400,500)),('Open Sans',(400,)),('Lato',(400,))]:
        t=TTFont(F+{'Alegreya':'Alegreya-wght.ttf','Vollkorn':'Vollkorn-wght.ttf','Merriweather':'Merriweather-var.ttf','Noto Serif':'NotoSerif-var.ttf','Source Serif 4':'SourceSerif4-var.ttf','Lora':'Lora-wght.ttf','Cinzel':'Cinzel-wght.ttf','Alegreya Sans':'AlegreyaSans-Regular.ttf','Source Sans 3':'SourceSans3-wght.ttf','Noto Sans':'NotoSans-var.ttf','Merriweather Sans':'MerriweatherSans-wght.ttf','Open Sans':'OpenSans-var.ttf','Lato':'Lato-Regular.ttf'}[name],lazy=True)
        os2=t['OS/2']; upm=t['head'].unitsPerEm
        xh=getattr(os2,'sxHeight',0)/upm; ch=getattr(os2,'sCapHeight',0)/upm
        for w in ws:
            km,kc,nm,nc=kvals(name,w)
            f=face(name,100,w)
            d=[f.getlength(c,features=FEAT) for c in '0123456789']; d0=[f.getlength(c) for c in '0123456789']
            fl=fails(name,w); fl95=[x for x in fails(name,w,1/0.95)]
            res[f'{name} {w}']=dict(k_mixed=round(km,3),k_caps=round(kc,3),xh=round(xh,3),cap=round(ch,3),tab=len(set(round(x,1) for x in d))==1,tab_default=len(set(round(x,1) for x in d0))==1,digit=round(d[0]/100,3),fails=len(fl),fails95=len(fl95))
            print(f'{name:17s} {w} k_mixed {km:.3f} k_caps {kc:.3f} xh {xh:.3f} cap {ch:.3f} digits fixed with tnum {res[f"{name} {w}"]["tab"]} (default {res[f"{name} {w}"]["tab_default"]}) digit adv {d[0]/100:.3f} | strings over room: {len(fl)} at full width, {len(fl95)} at 0.95 width')
    json.dump(res,open('k_measures.json','w'),indent=1)
