# A perfect by-code edit (old veteran untouched + synthetic part of the entry's size): does veteran_check pass?
import sys, numpy as np
sys.path.insert(0,'research/round6/tools'); import veteran_check as vc
from PIL import Image, ImageDraw
W='/home/user/workspace/dk_decisions/round7/faults_bodies_c/'
R3='/home/user/workspace/tdr/references/drafts/round-3/clean/Rouge lite Game - Round 3 %s - Clean - 1672x941.png'
def synth(v5, n, rise_L, base_L, where, out):
    im=Image.open(W+f'r5/{v5}.webp').convert('RGBA'); a=np.array(im)[:,:,3]>=128; ys,xs=np.where(a)
    x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); L=max(x1-x0,y1-y0)/1.35   # px per L in this picture
    pad=int(rise_L*L)+20; c=Image.new('RGBA',(im.width,im.height+pad)); c.paste(im,(0,pad)); d=ImageDraw.Draw(c)
    a=np.array(c)[:,:,3]>=128
    for k in range(n):
        cx=int(x0+(x1-x0)*(where[0]+(where[1]-where[0])*(k+.5)/n)); col=np.where(a[:,cx])[0]; top=col.min()   # outline top at this column
        b=base_L*L/2; d.polygon([(cx-b,top+6),(cx+b,top+6),(cx,top-rise_L*L)],fill=(200,220,235,255))
    c.save(W+out); return W+out
for name,v5,plain,n,rise,base,where in [
  ('Jarl 5 shards 0.25 L above head, base 0.10 L','EN93-3',(R3%'EN25')+'@285,4,709,457',5,0.25,0.10,(0.30,0.70)),
  ('Jarl 5 shards 0.40 L, base 0.16 L','EN93-3',(R3%'EN25')+'@285,4,709,457',5,0.40,0.16,(0.25,0.75)),
  ('Wolf 4 spikes 0.15 L above back, base 0.08 L','EN92-3',(R3%'EN22')+'@143,31,703,378',4,0.15,0.08,(0.30,0.62)),
  ('Wolf 4 spikes 0.30 L, base 0.12 L (touching)','EN92-3',(R3%'EN22')+'@143,31,703,378',4,0.30,0.12,(0.30,0.62)),
  ('Champion 2 chimneys 0.25 L above helm, base 0.12 L','EN93-5',(R3%'EN26 take 2')+'@88,23,741,424',2,0.25,0.12,(0.45,0.62))]:
    p=synth(v5,n,rise,base,where,'synth_tmp.png'); d,add,lost,how,part=vc.compare(plain,p)
    P=vc.mask(plain,130)
    print(f"{name}: part {part:.3f} added {add:.3f} lost {lost:.3f} align {how} -> {'PASS' if part>=0.035 and add>=lost else 'FAIL'}; plain area {P.sum()} px, line 0.035 = {0.035*P.sum():.0f} px")
