import sys, numpy as np
sys.path.insert(0,'/home/user/workspace/tdr_r6/research/round6/tools')
import danger_check as dc
from PIL import Image
R3='/home/user/workspace/tdr/references/drafts/round-3/clean/Rouge lite Game - Round 3 %s - Clean - 1672x941.png'
items={'KN1-1_rig':(R3%'KN1')+'@33,233,835,786','KN1_rider':(R3%'KN1')+'@1225,71,1567,408',
 'EN1-1':(R3%'EN1 take 2')+'@74,49,443,485','EN3-1':(R3%'EN3')+'@136,47,498,482',
 'MO15-1':'mo15/m1.png','MO16-1':'/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 MO16-1 - Clean - 1515x1038.webp'}
def onbg(a,bg=(86,110,62)):
    al=a[:,:,3:4]/255.0
    return (a[:,:,:3]*al+np.array(bg)*(1-al)).astype(np.uint8)
for k,p in items.items():
    a=dc.load(p)
    n,h,pct,keep,lab,d=dc.measure(a,[])
    hit=keep&(d<20)
    ys,xs=np.where(hit)
    exact=sum(int((keep&(a[:,:,0]==r)&(a[:,:,1]==g)&(a[:,:,2]==b)).sum()) for r,g,b in [(0xCD,0x24,0x49),(0xE6,0x39,0x62)])
    print('%s body %d window %d share %.3f%% exact-RGB %d  hit bbox x %d-%d y %d-%d  size %dx%d'%(k,n,h,pct,exact,xs.min() if h else -1,xs.max() if h else -1,ys.min() if h else -1,ys.max() if h else -1,a.shape[1],a.shape[0]))
    # rows share: vertical thirds
    H=a.shape[0]
    # mean colour of hit px and median dE
    if h:
        print('   mean RGB of window px', a[:,:,:3][hit].mean(0).round(0), ' median dE to nearest danger %.1f'%np.median(d[hit]))
    # overlay: body dimmed to grey, hit pixels in cyan
    g=onbg(a,(60,60,60)).astype(float)
    grey=g.mean(2,keepdims=True).repeat(3,2)*0.6
    ov=grey.copy(); ov[hit]=(0,255,255)
    pair=np.concatenate([onbg(a,(60,60,60)),ov.astype(np.uint8)],1)
    Image.fromarray(pair).save('%s_window.png'%k)
    # recolour
    r=dc.recolour(a,[])
    Image.fromarray(r.astype(np.uint8),'RGBA').save('%s_recoloured.png'%k)
    n2,h2,pct2,keep2,lab2,d2=dc.measure(r,[])
    ch=(np.abs(r[:,:,:3]-a[:,:,:3]).sum(2)>0)&keep
    de=np.sqrt(((lab2-lab)**2).sum(2))
    from numpy import percentile as P
    print('   recoloured: window %d share %.3f%%; changed px %d (%.2f%% of body); dE76 of changed px: mean %.1f median %.1f p95 %.1f max %.1f'%(h2,pct2,ch.sum(),100*ch.sum()/n,de[ch].mean() if ch.any() else 0,np.median(de[ch]) if ch.any() else 0,P(de[ch],95) if ch.any() else 0,de[ch].max() if ch.any() else 0))
    if ch.any():
        print('   mean RGB before', a[:,:,:3][ch].mean(0).round(0),'after',r[:,:,:3][ch].mean(0).round(0))
        # hue/chroma shift
        C1=np.hypot(lab[...,1],lab[...,2])[ch]; C2=np.hypot(lab2[...,1],lab2[...,2])[ch]
        h1=np.degrees(np.arctan2(lab[...,2],lab[...,1]))[ch]; h2_=np.degrees(np.arctan2(lab2[...,2],lab2[...,1]))[ch]
        print('   chroma mean %.1f -> %.1f ; hue angle mean %.1f -> %.1f deg'%(C1.mean(),C2.mean(),h1.mean(),h2_.mean()))
    # whole-red-area mean dE: mean over cape-ish red pixels (a*>30)
    red=keep&(lab[...,1]>30)
    print('   red-ish px (a*>30) %d (%.1f%% of body); mean dE over them after recolour %.2f'%(red.sum(),100*red.sum()/n,de[red].mean() if red.any() else 0))
    # side by side full size and game size on meadow green
    for bgname,bg in [('green',(86,110,62)),('dark',(40,36,44))]:
        A=Image.fromarray(onbg(a,bg)); B=Image.fromarray(onbg(r,bg))
        full=Image.new('RGB',(A.width*2+20,A.height),bg); full.paste(A,(0,0)); full.paste(B,(A.width+20,0))
        full.save('%s_side_full_%s.png'%(k,bgname))
        # game size: rig height 91 px for mounted, 96 for others
        th=91 if ('rig' in k or 'MO' in k) else 96
        ab=Image.fromarray(a.astype(np.uint8),'RGBA'); bb=Image.fromarray(r.astype(np.uint8),'RGBA')
        bbox=ab.getbbox()
        s=th/(bbox[3]-bbox[1])
        def small(im):
            im=im.crop(bbox); im=im.resize((max(1,round(im.width*s)),th),Image.LANCZOS)
            c=Image.new('RGBA',(im.width+20,th+20),bg+(255,)); c.alpha_composite(im,(10,10)); return c.convert('RGB')
        sa,sb=small(ab),small(bb)
        g1=Image.new('RGB',(sa.width*2,sa.height),bg); g1.paste(sa,(0,0)); g1.paste(sb,(sa.width,0))
        g1.save('%s_side_game_%s_1x.png'%(k,bgname))
        g1.resize((g1.width*4,g1.height*4),Image.NEAREST).save('%s_side_game_%s_4x.png'%(k,bgname))
        # game-size window count and dE
        if bgname=='green':
            def arr(im): 
                im=im.crop(bbox).resize((max(1,round((bbox[2]-bbox[0])*s)),th),Image.LANCZOS); return np.asarray(im).astype(float)
            ga,gb=arr(ab),arr(bb)
            n3,h3,p3,k3,l3,d3=dc.measure(ga,[]); n4,h4,p4,k4,l4,d4=dc.measure(gb,[])
            dd=np.sqrt(((l4-l3)**2).sum(2))[k3]
            print('   at game size (%d px tall): body %d window %d (%.2f%%) -> after recolour window %d (%.2f%%); dE over body mean %.2f, p99 %.1f, max %.1f; px with dE>5: %d, dE>10: %d'%(th,n3,h3,p3,h4,p4,dd.mean(),np.percentile(dd,99),dd.max(),(dd>5).sum(),(dd>10).sum()))
